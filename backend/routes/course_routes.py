from flask import Blueprint, request, jsonify, g
from db import get_db, now_utc
from utils.auth import role_required, decode_token
from utils.serializers import serialize_doc, parse_object_id

course_bp = Blueprint("courses", __name__, url_prefix="/api/courses")


def _get_optional_user(db):
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    try:
        payload = decode_token(auth_header.split(" ", 1)[1].strip())
        oid = parse_object_id(payload.get("user_id"))
        return db.users.find_one({"_id": oid}) if oid else None
    except Exception:
        return None


@course_bp.route("", methods=["GET"])
def list_courses():
    db = get_db()
    query = {}

    category = (request.args.get("category") or "").strip()
    search = (request.args.get("search") or "").strip()
    teacher_id = (request.args.get("teacher_id") or "").strip()
    price_filter = (request.args.get("price") or "").strip().lower()
    include_unpublished = request.args.get("include_unpublished") == "true"

    if not include_unpublished:
        query["is_published"] = True
    if category and category.lower() != "all":
        query["category"] = category
    if teacher_id:
        oid = parse_object_id(teacher_id)
        if oid:
            query["teacher_id"] = oid
    if price_filter == "free":
        query["price"] = 0
    elif price_filter == "paid":
        query["price"] = {"$gt": 0}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"category": {"$regex": search, "$options": "i"}},
        ]

    courses = list(db.courses.find(query).sort("created_at", -1))
    result = []
    for c in courses:
        teacher = db.users.find_one({"_id": c.get("teacher_id")})
        lesson_count = db.lessons.count_documents({"course_id": c["_id"]})
        enrollment_count = db.enrollments.count_documents({"course_id": c["_id"]})
        item = serialize_doc(c)
        item["teacher_name"] = teacher["full_name"] if teacher else "Instructor"
        item["lesson_count"] = lesson_count
        item["enrollment_count"] = enrollment_count
        result.append(item)

    return jsonify({"courses": result}), 200


@course_bp.route("/<course_id>", methods=["GET"])
def get_course(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": oid})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    teacher = db.users.find_one({"_id": course.get("teacher_id")})
    lessons = list(db.lessons.find({"course_id": oid}).sort("lesson_order", 1))
    exams = list(db.exams.find({"course_id": oid}, {"questions.correct_option": 0}))
    enrollment_count = db.enrollments.count_documents({"course_id": oid})

    user = _get_optional_user(db)
    is_enrolled = False
    if user:
        is_enrolled = (
            db.enrollments.find_one({"student_id": user["_id"], "course_id": oid})
            is not None
        )

    course_data = serialize_doc(course)
    course_data["teacher_name"] = teacher["full_name"] if teacher else "Instructor"
    course_data["teacher_bio"] = teacher.get("bio", "") if teacher else ""
    course_data["lesson_count"] = len(lessons)
    course_data["enrollment_count"] = enrollment_count
    course_data["is_enrolled"] = is_enrolled
    course_data["lessons_preview"] = [
        {"_id": str(l["_id"]), "title": l["title"], "duration": l.get("duration", "10 min"), "lesson_order": l.get("lesson_order", 1)}
        for l in lessons
    ]
    course_data["exams"] = serialize_doc(exams)

    return jsonify({"course": course_data}), 200


@course_bp.route("", methods=["POST"])
@role_required("teacher", "admin")
def create_course():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    category = (data.get("category") or "General").strip()

    if not title or len(title) < 3:
        return jsonify({"error": "Course title must be at least 3 characters"}), 400
    if not description or len(description) < 10:
        return jsonify({"error": "Course description must be at least 10 characters"}), 400

    try:
        price = float(data.get("price", 0))
        if price < 0:
            price = 0
    except (TypeError, ValueError):
        return jsonify({"error": "Price must be a valid number"}), 400

    course_doc = {
        "title": title,
        "description": description,
        "thumbnail": (data.get("thumbnail") or "").strip()
        or "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80",
        "category": category,
        "teacher_id": g.current_user["_id"],
        "duration": (data.get("duration") or "4 Weeks").strip(),
        "price": price,
        "is_published": bool(data.get("is_published", True)),
        "created_at": now_utc(),
    }

    db = get_db()
    res = db.courses.insert_one(course_doc)
    course_doc["_id"] = res.inserted_id
    return jsonify({"message": "Course created successfully", "course": serialize_doc(course_doc)}), 201


@course_bp.route("/<course_id>", methods=["PUT"])
@role_required("teacher", "admin")
def update_course(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": oid})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    if g.current_user["role"] == "teacher" and course["teacher_id"] != g.current_user["_id"]:
        return jsonify({"error": "You can only update your own courses"}), 403

    data = request.get_json(silent=True) or {}
    updates = {}
    for field in ("title", "description", "thumbnail", "category", "duration"):
        if field in data and data[field] is not None:
            updates[field] = str(data[field]).strip()
    if "price" in data:
        try:
            updates["price"] = max(0.0, float(data["price"]))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid price"}), 400
    if "is_published" in data:
        updates["is_published"] = bool(data["is_published"])

    if not updates:
        return jsonify({"error": "No valid fields to update"}), 400

    db.courses.update_one({"_id": oid}, {"$set": updates})
    updated = db.courses.find_one({"_id": oid})
    return jsonify({"message": "Course updated successfully", "course": serialize_doc(updated)}), 200


@course_bp.route("/<course_id>", methods=["DELETE"])
@role_required("teacher", "admin")
def delete_course(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": oid})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    if g.current_user["role"] == "teacher" and course["teacher_id"] != g.current_user["_id"]:
        return jsonify({"error": "You can only delete your own courses"}), 403

    db.courses.delete_one({"_id": oid})
    db.lessons.delete_many({"course_id": oid})
    db.enrollments.delete_many({"course_id": oid})
    db.lesson_progress.delete_many({"course_id": oid})
    db.exams.delete_many({"course_id": oid})
    return jsonify({"message": "Course deleted successfully"}), 200
