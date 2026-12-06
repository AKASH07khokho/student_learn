import re
from flask import Blueprint, request, jsonify, g
from pymongo.errors import DuplicateKeyError
from db import get_db, now_utc
from utils.auth import (
    hash_password,
    verify_password,
    generate_token,
    token_required,
)
from utils.serializers import serialize_doc

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = (data.get("role") or "student").strip().lower()

    if not full_name or len(full_name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters"}), 400
    if not email or not EMAIL_REGEX.match(email):
        return jsonify({"error": "Valid email address is required"}), 400
    if not password or len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if role not in ("student", "teacher"):
        return jsonify({"error": "Role must be either 'student' or 'teacher'"}), 400

    account_status = "active" if role == "student" else "pending"

    user_doc = {
        "full_name": full_name,
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
        "profile_image": data.get("profile_image") or "",
        "bio": (data.get("bio") or "").strip(),
        "specialization": (data.get("specialization") or "").strip(),
        "account_status": account_status,
        "created_at": now_utc(),
    }

    db = get_db()
    try:
        res = db.users.insert_one(user_doc)
    except DuplicateKeyError:
        return jsonify({"error": "An account with this email already exists"}), 409

    user_doc["_id"] = res.inserted_id
    user_data = serialize_doc(user_doc)
    user_data.pop("password_hash", None)

    if role == "teacher":
        return (
            jsonify(
                {
                    "message": "Teacher registration submitted. Your account is pending admin approval.",
                    "user": user_data,
                }
            ),
            201,
        )

    token = generate_token(str(res.inserted_id), role, email)
    return (
        jsonify(
            {
                "message": "Registration successful",
                "token": token,
                "user": user_data,
            }
        ),
        201,
    )


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    db = get_db()
    user = db.users.find_one({"email": email})
    if not user or not verify_password(password, user.get("password_hash", "")):
        return jsonify({"error": "Invalid email or password"}), 401

    status = user.get("account_status", "active")
    if status == "pending":
        return (
            jsonify(
                {
                    "error": "Your teacher account is pending administrator approval."
                }
            ),
            403,
        )
    if status == "rejected":
        return jsonify({"error": "Your account application was rejected."}), 403
    if status == "suspended":
        return jsonify({"error": "Your account has been suspended."}), 403

    token = generate_token(str(user["_id"]), user["role"], user["email"])
    user_data = serialize_doc(user)
    user_data.pop("password_hash", None)

    return jsonify({"message": "Login successful", "token": token, "user": user_data}), 200


@auth_bp.route("/profile", methods=["GET"])
@token_required
def get_profile():
    user_data = serialize_doc(g.current_user)
    user_data.pop("password_hash", None)
    return jsonify({"user": user_data}), 200


@auth_bp.route("/profile", methods=["PUT"])
@token_required
def update_profile():
    data = request.get_json(silent=True) or {}
    updates = {}

    if "full_name" in data:
        name = (data.get("full_name") or "").strip()
        if len(name) < 2:
            return jsonify({"error": "Full name must be at least 2 characters"}), 400
        updates["full_name"] = name

    if "bio" in data:
        updates["bio"] = (data.get("bio") or "").strip()

    if "profile_image" in data:
        updates["profile_image"] = (data.get("profile_image") or "").strip()

    if "specialization" in data:
        updates["specialization"] = (data.get("specialization") or "").strip()

    if data.get("new_password"):
        new_pw = data["new_password"]
        if len(new_pw) < 6:
            return jsonify({"error": "New password must be at least 6 characters"}), 400
        updates["password_hash"] = hash_password(new_pw)

    if not updates:
        return jsonify({"error": "No valid fields provided to update"}), 400

    db = get_db()
    db.users.update_one({"_id": g.current_user["_id"]}, {"$set": updates})
    updated = db.users.find_one({"_id": g.current_user["_id"]})
    user_data = serialize_doc(updated)
    user_data.pop("password_hash", None)
    return jsonify({"message": "Profile updated successfully", "user": user_data}), 200
