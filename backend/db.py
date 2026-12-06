from datetime import datetime, timezone
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import ServerSelectionTimeoutError
import mongomock
from config import Config

_client = None
_db = None


def get_db():
    """Return the MongoDB database instance, falling back to mongomock if unreachable."""
    global _client, _db
    if _db is not None:
        return _db

    uri = Config.MONGO_URI
    try:
        client = MongoClient(uri, serverSelectionTimeoutMS=2500)
        client.admin.command("ping")
        _client = client
        db_name = uri.rsplit("/", 1)[-1].split("?")[0] or "lms_db"
        _db = client[db_name]
        print(f"[DB] Connected to MongoDB: {db_name}")
    except ServerSelectionTimeoutError:
        print("[DB] MongoDB server not reachable, using in-memory mongomock for development.")
        _client = mongomock.MongoClient()
        _db = _client["lms_db"]

    ensure_indexes(_db)
    return _db


def ensure_indexes(db):
    """Create required indexes and unique constraints."""
    db.users.create_index([("email", ASCENDING)], unique=True)
    db.users.create_index([("role", ASCENDING)])
    db.courses.create_index([("teacher_id", ASCENDING)])
    db.courses.create_index([("category", ASCENDING)])
    db.lessons.create_index([("course_id", ASCENDING), ("lesson_order", ASCENDING)])
    db.enrollments.create_index(
        [("student_id", ASCENDING), ("course_id", ASCENDING)], unique=True
    )
    db.lesson_progress.create_index(
        [("student_id", ASCENDING), ("lesson_id", ASCENDING)], unique=True
    )
    db.exams.create_index([("course_id", ASCENDING)])
    db.exam_results.create_index([("exam_id", ASCENDING), ("student_id", ASCENDING)])
    db.notifications.create_index([("user_id", ASCENDING), ("created_at", DESCENDING)])
    db.categories.create_index([("name", ASCENDING)], unique=True)


def now_utc():
    return datetime.now(timezone.utc)
