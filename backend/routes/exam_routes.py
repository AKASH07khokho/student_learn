from flask import Blueprint, request, jsonify, g
from db import get_db, now_utc
from utils.auth import token_required, role_required
from utils.serializers import serialize_doc, parse_object_id

exam_bp = Blueprint("exams", __name__, url_prefix="/api/exams")


@exam_bp.route("", methods=["POST"])
@role_required("teacher", "admin")
def create_exam():
    data = request.get_json(silent=True) or {}
    course_id = parse_object_id(data.get("course_id", ""))
    title = (data.get("title") or "").strip()
    questions = data.get("questions") or []

    if not course_id:
        return jsonify({"error": "Valid course_id is required"}), 400
    if not title:
        return jsonify({"error": "Exam title is required"}), 400
    if not isinstance(questions, list) or len(questions) == 0:
        return jsonify({"error": "At least one question is required"}), 400

    db = get_db()
    course = db.courses.find_one({"_id": course_id})
    if not course:
        return jsonify({"error": "Course not found"}), 404

    if (
        g.current_user["role"] == "teacher"
        and course["teacher_id"] != g.current_user["_id"]
    ):
        return jsonify({"error": "You can only create exams for your own courses"}), 403

    validated_questions = []
    for idx, q in enumerate(questions):
        q_text = (q.get("question") or "").strip()
        options = q.get("options") or []
        correct = q.get("correct_option")
        marks = int(q.get("marks") or 1)
        if not q_text or len(options) != 4 or correct not in (0, 1, 2, 3):
            return (
                jsonify(
                    {
                        "error": f"Question {idx + 1} must have text, 4 options, and correct_option (0-3)"
                    }
                ),
                400,
            )
        validated_questions.append(
            {
                "id": str(idx + 1),
                "question": q_text,
                "options": [str(o).strip() for o in options],
                "correct_option": int(correct),
                "marks": marks,
            }
        )

    total_marks = sum(q["marks"] for q in validated_questions)
    passing_marks = int(data.get("passing_marks") or max(1, round(total_marks * 0.5)))
    duration = int(data.get("duration") or 15)

    exam_doc = {
        "course_id": course_id,
        "teacher_id": g.current_user["_id"],
        "title": title,
        "duration": duration,
        "passing_marks": passing_marks,
        "total_marks": total_marks,
        "questions": validated_questions,
        "created_at": now_utc(),
    }

    res = db.exams.insert_one(exam_doc)
    exam_doc["_id"] = res.inserted_id
    return jsonify({"message": "Exam created successfully", "exam": serialize_doc(exam_doc)}), 201


@exam_bp.route("/course/<course_id>", methods=["GET"])
@token_required
def list_course_exams(course_id):
    oid = parse_object_id(course_id)
    if not oid:
        return jsonify({"error": "Invalid course ID"}), 400

    db = get_db()
    projection = {"questions.correct_option": 0} if g.current_user["role"] == "student" else None
    exams = list(db.exams.find({"course_id": oid}, projection).sort("created_at", -1))
    return jsonify({"exams": serialize_doc(exams)}), 200


@exam_bp.route("/results", methods=["GET"])
@token_required
def get_exam_results():
    db = get_db()
    user = g.current_user

    if user["role"] == "student":
        results = list(
            db.exam_results.find({"student_id": user["_id"]}).sort("submitted_at", -1)
        )
    elif user["role"] == "teacher":
        teacher_courses = [c["_id"] for c in db.courses.find({"teacher_id": user["_id"]})]
        teacher_exams = [e["_id"] for e in db.exams.find({"course_id": {"$in": teacher_courses}})]
        results = list(
            db.exam_results.find({"exam_id": {"$in": teacher_exams}}).sort("submitted_at", -1)
        )
    else:
        results = list(db.exam_results.find().sort("submitted_at", -1))

    out = []
    for r in results:
        exam = db.exams.find_one({"_id": r["exam_id"]})
        student = db.users.find_one({"_id": r["student_id"]})
        course = db.courses.find_one({"_id": exam["course_id"]}) if exam else None
        item = serialize_doc(r)
        item["exam_title"] = exam["title"] if exam else "Examination"
        item["total_marks"] = exam["total_marks"] if exam else 0
        item["passing_marks"] = exam["passing_marks"] if exam else 0
        item["course_title"] = course["title"] if course else "Course"
        item["student_name"] = student["full_name"] if student else "Student"
        out.append(item)

    return jsonify({"results": out}), 200


@exam_bp.route("/<exam_id>", methods=["GET"])
@token_required
def get_exam(exam_id):
    oid = parse_object_id(exam_id)
    if not oid:
        return jsonify({"error": "Invalid exam ID"}), 400

    db = get_db()
    exam = db.exams.find_one({"_id": oid})
    if not exam:
        return jsonify({"error": "Exam not found"}), 404

    if g.current_user["role"] == "student":
        enrolled = db.enrollments.find_one(
            {"student_id": g.current_user["_id"], "course_id": exam["course_id"]}
        )
        if not enrolled:
            return jsonify({"error": "You must enroll in the course to take this exam"}), 403
        # Never expose correct_option to students
        for q in exam.get("questions", []):
            q.pop("correct_option", None)

    return jsonify({"exam": serialize_doc(exam)}), 200


@exam_bp.route("/<exam_id>/submit", methods=["POST"])
@role_required("student")
def submit_exam(exam_id):
    oid = parse_object_id(exam_id)
    if not oid:
        return jsonify({"error": "Invalid exam ID"}), 400

    db = get_db()
    exam = db.exams.find_one({"_id": oid})
    if not exam:
        return jsonify({"error": "Exam not found"}), 404

    enrolled = db.enrollments.find_one(
        {"student_id": g.current_user["_id"], "course_id": exam["course_id"]}
    )
    if not enrolled:
        return jsonify({"error": "You are not enrolled in this course"}), 403

    data = request.get_json(silent=True) or {}
    submitted_answers = data.get("answers") or {}

    obtained_marks = 0
    for q in exam.get("questions", []):
        qid = str(q["id"])
        selected = submitted_answers.get(qid)
        if selected is not None and int(selected) == int(q["correct_option"]):
            obtained_marks += int(q.get("marks", 1))

    result_status = "pass" if obtained_marks >= exam.get("passing_marks", 1) else "fail"

    result_doc = {
        "exam_id": oid,
        "student_id": g.current_user["_id"],
        "answers": submitted_answers,
        "obtained_marks": obtained_marks,
        "result_status": result_status,
        "submitted_at": now_utc(),
    }

    res = db.exam_results.insert_one(result_doc)
    result_doc["_id"] = res.inserted_id
    out = serialize_doc(result_doc)
    out["total_marks"] = exam["total_marks"]
    out["passing_marks"] = exam["passing_marks"]
    out["exam_title"] = exam["title"]

    return jsonify({"message": "Exam submitted successfully", "result": out}), 201
