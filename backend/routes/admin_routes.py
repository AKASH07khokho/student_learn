from flask import Blueprint, request, jsonify
from pymongo.errors import DuplicateKeyError
from db import get_db, now_utc
from utils.auth import role_required
from utils.serializers import serialize_doc, parse_object_id

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@admin_bp.route("/dashboard", methods=["GET"])
@role_required("admin")
def admin_dashboard():
    db = get_db()
    total_students = db.users.count_documents({"role": "student"})
    total_teachers = db.users.count_documents({"role": "teacher"})
    pending_teachers = db.users.count_documents(
        {"role": "teacher", "account_status": "pending"}
    )
    total_courses = db.courses.count_documents({})
    total_enrollments = db.enrollments.count_documents({})
    total_exams = db.exams.count_documents({})

    recent_users = list(
        db.users.find({}, {"password_hash": 0}).sort("created_at", -1).limit(6)
    )
    recent_enrollments = list(
        db.enrollments.find().sort("enrolled_at", -1).limit(6)
    )
    activities = []
    for enr in recent_enrollments:
        student = db.users.find_one({"_id": enr["student_id"]})
        course = db.courses.find_one({"_id": enr["course_id"]})
        activities.append(
            {
                "type": "enrollment",
                "description": f"{student['full_name'] if student else 'Student'} enrolled in {course['title'] if course else 'Course'}",
                "timestamp": enr["enrolled_at"].isoformat(),
            }
        )

    return (
        jsonify(
            {
                "stats": {
                    "total_students": total_students,
                    "total_teachers": total_teachers,
                    "pending_teachers": pending_teachers,
                    "total_courses": total_courses,
                    "total_enrollments": total_enrollments,
                    "total_exams": total_exams,
                },
                "recent_users": serialize_doc(recent_users),
                "recent_activities": activities,
            }
        ),
        200,
    )


@admin_bp.route("/users", methods=["GET"])
@role_required("admin")
def list_users():
    db = get_db()
    query = {}
    role = (request.args.get("role") or "").strip().lower()
    status = (request.args.get("status") or "").strip().lower()
    if role and role != "all":
        query["role"] = role
    if status and status != "all":
        query["account_status"] = status

    users = list(db.users.find(query, {"password_hash": 0}).sort("created_at", -1))
    return jsonify({"users": serialize_doc(users)}), 200


@admin_bp.route("/users/<user_id>/status", methods=["PUT"])
@role_required("admin")
def update_user_status(user_id):
    oid = parse_object_id(user_id)
    if not oid:
        return jsonify({"error": "Invalid user ID"}), 400

    data = request.get_json(silent=True) or {}
    status = (data.get("account_status") or "").strip().lower()
    if status not in ("active", "pending", "rejected", "suspended"):
        return (
            jsonify(
                {
                    "error": "account_status must be active, pending, rejected, or suspended"
                }
            ),
            400,
        )

    db = get_db()
    res = db.users.update_one({"_id": oid}, {"$set": {"account_status": status}})
    if res.matched_count == 0:
        return jsonify({"error": "User not found"}), 404

    return jsonify({"message": f"User status updated to {status}"}), 200


@admin_bp.route("/users/<user_id>", methods=["DELETE"])
@role_required("admin")
def delete_user(user_id):
    oid = parse_object_id(user_id)
    if not oid:
        return jsonify({"error": "Invalid user ID"}), 400

    db = get_db()
    user = db.users.find_one({"_id": oid})
    if not user:
        return jsonify({"error": "User not found"}), 404
    if user.get("role") == "admin":
        return jsonify({"error": "Cannot delete admin accounts"}), 403

    db.users.delete_one({"_id": oid})
    return jsonify({"message": "User deleted successfully"}), 200


@admin_bp.route("/analytics", methods=["GET"])
@role_required("admin")
def analytics():
    db = get_db()
    courses = list(db.courses.find())
    course_enrollments = []
    category_counts = {}

    for c in courses:
        cnt = db.enrollments.count_documents({"course_id": c["_id"]})
        course_enrollments.append(
            {
                "name": c["title"][:24] + ("..." if len(c["title"]) > 24 else ""),
                "enrollments": cnt,
            }
        )
        cat = c.get("category", "General")
        category_counts[cat] = category_counts.get(cat, 0) + 1

    exam_results = list(db.exam_results.find())
    passed = sum(1 for r in exam_results if r.get("result_status") == "pass")
    failed = sum(1 for r in exam_results if r.get("result_status") == "fail")

    return (
        jsonify(
            {
                "course_enrollments": course_enrollments,
                "category_distribution": [
                    {"name": k, "value": v} for k, v in category_counts.items()
                ],
                "exam_performance": {
                    "passed": passed,
                    "failed": failed,
                    "total": len(exam_results),
                },
            }
        ),
        200,
    )


@admin_bp.route("/categories", methods=["GET"])
def get_categories():
    db = get_db()
    cats = list(db.categories.find().sort("name", 1))
    return jsonify({"categories": serialize_doc(cats)}), 200


@admin_bp.route("/categories", methods=["POST"])
@role_required("admin")
def create_category():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Category name is required"}), 400
    db = get_db()
    try:
        res = db.categories.insert_one({"name": name, "created_at": now_utc()})
    except DuplicateKeyError:
        return jsonify({"error": "Category already exists"}), 409
    return (
        jsonify(
            {
                "message": "Category created",
                "category": {"_id": str(res.inserted_id), "name": name},
            }
        ),
        201,
    )


@admin_bp.route("/categories/<cat_id>", methods=["DELETE"])
@role_required("admin")
def delete_category(cat_id):
    oid = parse_object_id(cat_id)
    if not oid:
        return jsonify({"error": "Invalid category ID"}), 400
    db = get_db()
    db.categories.delete_one({"_id": oid})
    return jsonify({"message": "Category deleted"}), 200
