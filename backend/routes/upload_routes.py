import os
import uuid
from flask import Blueprint, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from config import Config
from utils.auth import token_required

upload_bp = Blueprint("upload", __name__, url_prefix="/api")


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in Config.ALLOWED_EXTENSIONS
    )


@upload_bp.route("/upload", methods=["POST"])
@token_required
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "No file part in request"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400
    if not allowed_file(file.filename):
        return jsonify({"error": "File type not allowed"}), 400

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    ext = file.filename.rsplit(".", 1)[1].lower()
    safe_name = f"{uuid.uuid4().hex}_{secure_filename(file.filename)}"
    if not safe_name.endswith(f".{ext}"):
        safe_name = f"{safe_name}.{ext}"

    save_path = os.path.join(Config.UPLOAD_FOLDER, safe_name)
    file.save(save_path)

    return (
        jsonify(
            {
                "message": "File uploaded successfully",
                "url": f"/api/uploads/{safe_name}",
                "filename": file.filename,
            }
        ),
        201,
    )


@upload_bp.route("/uploads/<filename>", methods=["GET"])
def serve_upload(filename):
    return send_from_directory(Config.UPLOAD_FOLDER, filename)
