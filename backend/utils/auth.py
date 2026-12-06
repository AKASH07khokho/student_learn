from functools import wraps
from datetime import datetime, timedelta, timezone
import jwt
from bson import ObjectId
from flask import request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config
from db import get_db


def hash_password(password: str) -> str:
    return generate_password_hash(password, method="pbkdf2:sha256")


def verify_password(password: str, password_hash: str) -> bool:
    return check_password_hash(password_hash, password)


def generate_token(user_id: str, role: str, email: str) -> str:
    payload = {
        "user_id": str(user_id),
        "role": role,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=Config.JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm="HS256")


def decode_token(token: str):
    return jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])


def token_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authentication token is required"}), 401

        token = auth_header.split(" ", 1)[1].strip()
        try:
            payload = decode_token(token)
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid authentication token"}), 401

        db = get_db()
        try:
            user = db.users.find_one({"_id": ObjectId(payload["user_id"])})
        except Exception:
            return jsonify({"error": "Invalid user identifier"}), 401

        if not user:
            return jsonify({"error": "User not found"}), 401

        if user.get("account_status") == "suspended":
            return jsonify({"error": "Account is suspended. Contact administrator."}), 403

        if user.get("account_status") == "rejected":
            return jsonify({"error": "Account has been rejected."}), 403

        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @token_required
        def wrapper(*args, **kwargs):
            user_role = g.current_user.get("role")
            if user_role not in roles:
                return (
                    jsonify(
                        {
                            "error": f"Access denied. Required role: {', '.join(roles)}"
                        }
                    ),
                    403,
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator
