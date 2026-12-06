from flask import Blueprint, request, jsonify, g
from db import get_db, now_utc
from utils.auth import token_required, role_required
from utils.serializers import serialize_doc, parse_object_id

lesson_bp = Blueprint("lessons", __name__, url_prefix="/api")


@lesson_bp.route("/lessons/<course_id>", methods=["GET"])
@token_required
def get_course_lessons(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": oid})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    user = g.current_user
    if user["role"] == "student":
        enrolled = db.enrollments.find_one(
            {"student_id": user["_id"], "course_id": oid}
        )
        if not enrolled:
            return jsonify({"error": "You must enroll in this course to view lessons"}), 403
    elif user["role"] == "teacher" and course["teacher_id"] != user["_id"]:
        return jsonify({"error": "Access denied"}), 403

    lessons = list(db.lessons.find({"course_id": oid}).sort("lesson_order", 1))
    progress_map = {}
    if user["role"] == "student":
        for p in db.lesson_progress.find({"student_id": user["_id"], "course_id": oid}):
            progress_map[str(p["lesson_id"])] = p.get("is_completed", False)

    out = []
    for l in lessons:
        item = serialize_doc(l)
        item["is_completed"] = progress_map.get(str(l["_id"]), False)
        out.append(item)

    return jsonify({"lessons": out, "course": serialize_doc(course)}), 200


@lesson_bp.route("/lessons", methods=["POST"])
@role_required("teacher", "admin")
def create_lesson():
    data = request.get_json(silent=True) or {}
    course_id = parse_object_id(data.get("course_id", ""))
    title = (data.get("title") or "").strip()
    video_url = (data.get("video_url") or "").strip()

    if not course_id:
        return jsonify({"error": "Valid course_id is required"}), 400
    if not title:
        return jsonify({"error": "Lesson title is required"}), 400
    if not video_url:
        return jsonify({"error": "Video URL is required"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": course_id})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    if (
        g.current_user["role"] == "teacher"
        and course["teacher_id"] != g.current_user["_id"]
    ):
        return jsonify({"error": "You can only add lessons to your own courses"}), 403

    existing_count = db.lessons.count_documents({"course_id": course_id})
    lesson_doc = {
        "course_id": course_id,
        "title": title,
        "video_url": video_url,
        "duration": (data.get("duration") or "15 min").strip(),
        "lesson_order": int(data.get("lesson_order") or existing_count + 1),
        "materials": data.get("materials") or [],
        "created_at": now_utc(),
    }

    res = db.lessons.insert_one(lesson_doc)
    lesson_doc["_id"] = res.inserted_id
    return (
        jsonify({"message": "Lesson added successfully", "lesson": serialize_doc(lesson_doc)}),
        201,
    )


@lesson_bp.route("/lessons/<lesson_id>", methods=["PUT"])
@role_required("teacher", "admin")
def update_lesson(lesson_id):
    oid = parse_object_id(lesson_id)
    if not oid:
        return jsonify({"error": "Invalid lesson ID"}), 400

    db = get_db()
    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404

    course = db.courses.find_one({"_id": lesson["course_id"]})
    if (
        g.current_user["role"] == "teacher"
        and course
        and course["teacher_id"] != g.current_user["_id"]
    ):
        return jsonify({"error": "Access denied"}), 403

    data = request.get_json(silent=True) or {}
    updates = {}
    for field in ("title", "video_url", "duration"):
        if field in data and data[field] is not None:
            updates[field] = str(data[field]).strip()
    if "lesson_order" in data:
        updates["lesson_order"] = int(data["lesson_order"])
    if "materials" in data:
        updates["materials"] = data["materials"]

    if not updates:
        return jsonify({"error": "No valid fields to update"}), 400

    db.lessons.update_one({"_id": oid}, {"$set": updates})
    updated = db.lessons.find_one({"_id": oid})
    return jsonify({"message": "Lesson updated", "lesson": serialize_doc(updated)}), 200


@lesson_bp.route("/lessons/<lesson_id>", methods=["DELETE"])
@role_required("teacher", "admin")
def delete_lesson(lesson_id):
    oid = parse_object_id(lesson_id)
    if not oid:
        return jsonify({"error": "Invalid lesson ID"}), 400

    db = get_db()
    lesson = db.lessons.find_one({"_id": oid})
    if not lesson:
        return jsonify({"error": "Lesson not found"}), 404

    course = db.courses.find_one({"_id": lesson["course_id"]})
    if (
        g.current_user["role"] == "teacher"
        and course
        and course["teacher_id"] != g.current_user["_id"]
    ):
        return jsonify({"error": "Access denied"}), 403

    db.lessons.delete_one({"_id": oid})
    db.lesson_progress.delete_many({"lesson_id": oid})
    return jsonify({"message": "Lesson deleted"}), 200


@lesson_bp.route("/progress/complete", methods=["POST"])
@role_required("student")
def mark_lesson_complete():
    data = request.get_json(silent=True) or {}
    course_id = parse_object_id(data.get("course_id", ""))
    lesson_id = parse_object_id(data.get("lesson_id", ""))
    is_completed = bool(data.get("is_completed", True))

    if not course_id or not lesson_id:
        return jsonify({"error": "Valid course_id and lesson_id are required"}), 400

    db = get_db()
    db.lesson_progress.update_one(
        {"student_id": g.current_user["_id"], "lesson_id": lesson_id},
        {
            "$set": {
                "student_id": g.current_user["_id"],
                "course_id": course_id,
                "lesson_id": lesson_id,
                "is_completed": is_completed,
                "last_watched_at": now_utc(),
            }
        },
        upsert=True,
    )

    total_lessons = db.lessons.count_documents({"course_id": course_id})
    completed_lessons = db.lesson_progress.count_documents(
        {
            "student_id": g.current_user["_id"],
            "course_id": course_id,
            "is_completed": True,
        }
    )
    pct = round((completed_lessons / total_lessons) * 100) if total_lessons > 0 else 0

    db.enrollments.update_one(
        {"student_id": g.current_user["_id"], "course_id": course_id},
        {
            "$set": {
                "completion_percentage": pct,
                "enrollment_status": "completed" if pct >= 100 else "active",
            }
        },
    )

    return (
        jsonify(
            {
                "message": "Progress updated",
                "completion_percentage": pct,
                "completed_lessons": completed_lessons,
                "total_lessons": total_lessons,
            }
        ),
        200,
    )


@lesson_bp.route("/progress/my-progress", methods=["GET"])
@role_required("student")
def my_progress():
    db = get_db()
    uid = g.current_user["_id"]
    enrollments = list(db.enrollments.find({"student_id": uid}))

    total_lessons = 0
    completed_lessons = 0
    course_performance = []

    for enr in enrollments:
        course = db.courses.find_one({"_id": enr["course_id"]})
        if not course:
            continue
        c_total = db.lessons.count_documents({"course_id": course["_id"]})
        c_done = db.lesson_progress.count_documents(
            {"student_id": uid, "course_id": course["_id"], "is_completed": True}
        )
        total_lessons += c_total
        completed_lessons += c_done
        pct = round((c_done / c_total) * 100) if c_total > 0 else 0
        course_performance.append(
            {
                "course_id": str(course["_id"]),
                "course_title": course["title"],
                "total_lessons": c_total,
                "completed_lessons": c_done,
                "pending_lessons": max(0, c_total - c_done),
                "completion_percentage": pct,
            }
        )

    exam_results = list(db.exam_results.find({"student_id": uid}).sort("submitted_at", -1))
    exam_scores = []
    for er in exam_results:
        exam = db.exams.find_one({"_id": er["exam_id"]})
        exam_scores.append(
            {
                "result_id": str(er["_id"]),
                "exam_id": str(er["exam_id"]),
                "exam_title": exam["title"] if exam else "Examination",
                "obtained_marks": er["obtained_marks"],
                "total_marks": exam["total_marks"] if exam else 100,
                "result_status": er["result_status"],
                "submitted_at": er["submitted_at"].isoformat(),
            }
        )

    recent_progress = list(
        db.lesson_progress.find({"student_id": uid}).sort("last_watched_at", -1).limit(10)
    )
    activities = []
    for rp in recent_progress:
        lesson = db.lessons.find_one({"_id": rp["lesson_id"]})
        course = db.courses.find_one({"_id": rp["course_id"]})
        activities.append(
            {
                "lesson_title": lesson["title"] if lesson else "Lesson",
                "course_title": course["title"] if course else "Course",
                "is_completed": rp.get("is_completed", False),
                "timestamp": rp["last_watched_at"].isoformat(),
            }
        )

    overall_pct = (
        round((completed_lessons / total_lessons) * 100) if total_lessons > 0 else 0
    )

    return (
        jsonify(
            {
                "summary": {
                    "total_courses": len(enrollments),
                    "total_lessons": total_lessons,
                    "completed_lessons": completed_lessons,
                    "pending_lessons": max(0, total_lessons - completed_lessons),
                    "overall_completion_percentage": overall_pct,
                },
                "course_performance": course_performance,
                "exam_scores": exam_scores,
                "recent_activities": activities,
            }
        ),
        200,
    )
