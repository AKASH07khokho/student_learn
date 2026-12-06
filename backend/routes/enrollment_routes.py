from flask import Blueprint, request, jsonify, g
from pymongo.errors import DuplicateKeyError
from db import get_db, now_utc
from utils.auth import role_required
from utils.serializers import serialize_doc, parse_object_id

enrollment_bp = Blueprint("enrollments", __name__, url_prefix="/api/enrollments")


@enrollment_bp.route("", methods=["POST"])
@role_required("student")
def enroll_course():
    data = request.get_json(silent=True) or {}
    course_id = parse_object_id(data.get("course_id", ""))
    if not course_id:
        return jsonify({"error": "Valid course_id is required"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": course_id})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    enrollment_doc = {
        "student_id": g.current_user["_id"],
        "course_id": course_id,
        "enrolled_at": now_utc(),
        "completion_percentage": 0,
        "enrollment_status": "active",
    }

    try:
        res = db.enrollments.insert_one(enrollment_doc)
    except DuplicateKeyError:
        return jsonify({"error": "You are already enrolled in this course"}), 409

    enrollment_doc["_id"] = res.inserted_id
    db.notifications.insert_one(
        {
            "user_id": g.current_user["_id"],
            "title": "Course Enrolled",
            "message": f"You have successfully enrolled in {course['title']}.",
            "is_read": False,
            "created_at": now_utc(),
        }
    )
    return (
        jsonify(
            {
                "message": "Enrolled successfully",
                "enrollment": serialize_doc(enrollment_doc),
            }
        ),
        201,
    )


@enrollment_bp.route("/my-courses", methods=["GET"])
@role_required("student")
def my_courses():
    db = get_db()
    enrollments = list(
        db.enrollments.find({"student_id": g.current_user["_id"]}).sort(
            "enrolled_at", -1
        )
    )

    courses_out = []
    for enr in enrollments:
        course = db.courses.find_one({"_id": enr["course_id"]})
        if not course:
            continue
        teacher = db.users.find_one({"_id": course.get("teacher_id")})
        total_lessons = db.lessons.count_documents({"course_id": course["_id"]})
        completed_lessons = db.lesson_progress.count_documents(
            {
                "student_id": g.current_user["_id"],
                "course_id": course["_id"],
                "is_completed": True,
            }
        )
        pct = (
            round((completed_lessons / total_lessons) * 100)
            if total_lessons > 0
            else enr.get("completion_percentage", 0)
        )
        if pct != enr.get("completion_percentage", 0):
            db.enrollments.update_one(
                {"_id": enr["_id"]},
                {
                    "$set": {
                        "completion_percentage": pct,
                        "enrollment_status": "completed" if pct >= 100 else "active",
                    }
                },
            )

        last_progress = db.lesson_progress.find_one(
            {"student_id": g.current_user["_id"], "course_id": course["_id"]},
            sort=[("last_watched_at", -1)],
        )

        item = serialize_doc(course)
        item["teacher_name"] = teacher["full_name"] if teacher else "Instructor"
        item["completion_percentage"] = pct
        item["total_lessons"] = total_lessons
        item["completed_lessons"] = completed_lessons
        item["enrollment_status"] = "completed" if pct >= 100 else "active"
        item["enrolled_at"] = enr["enrolled_at"].isoformat()
        item["last_lesson_id"] = (
            str(last_progress["lesson_id"]) if last_progress else None
        )
        courses_out.append(item)

    return jsonify({"courses": courses_out}), 200


@enrollment_bp.route("/course/<course_id>", methods=["GET"])
@role_required("teacher", "admin")
def course_enrollments(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": oid})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    if (
        g.current_user["role"] == "teacher"
        and course["teacher_id"] != g.current_user["_id"]
    ):
        return jsonify({"error": "Access denied"}), 403

    enrollments = list(db.enrollments.find({"course_id": oid}))
    students_out = []
    for enr in enrollments:
        student = db.users.find_one({"_id": enr["student_id"]})
        if not student:
            continue
        students_out.append(
            {
                "enrollment_id": str(enr["_id"]),
                "student_id": str(student["_id"]),
                "full_name": student["full_name"],
                "email": student["email"],
                "completion_percentage": enr.get("completion_percentage", 0),
                "enrollment_status": enr.get("enrollment_status", "active"),
                "enrolled_at": enr["enrolled_at"].isoformat(),
            }
        )

    return jsonify({"students": students_out}), 200
