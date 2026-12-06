from db import get_db, now_utc
from utils.auth import hash_password


def seed_initial_data():
    """Seed initial admin, demo teacher, demo student, categories, courses, lessons, and exams if empty."""
    db = get_db()
    if db.users.count_documents({}) > 0:
        return

    print("[SEED] Seeding initial LMS data...")

    # Categories
    categories = [
        "Web Development",
        "Data Science",
        "Cloud Computing",
        "UI/UX Design",
        "Cybersecurity",
        "Artificial Intelligence",
    ]
    for cat in categories:
        db.categories.update_one(
            {"name": cat}, {"$setOnInsert": {"name": cat, "created_at": now_utc()}}, upsert=True
        )

    # Users
    admin_id = db.users.insert_one(
        {
            "full_name": "Platform Administrator",
            "email": "admin@edusphere.com",
            "password_hash": hash_password("Admin@123"),
            "role": "admin",
            "profile_image": "",
            "bio": "System Administrator for EduSphere LMS",
            "account_status": "active",
            "created_at": now_utc(),
        }
    ).inserted_id

    teacher_id = db.users.insert_one(
        {
            "full_name": "Dr. Elena Vance",
            "email": "teacher@edusphere.com",
            "password_hash": hash_password("Teacher@123"),
            "role": "teacher",
            "profile_image": "",
            "bio": "Senior Software Architect & Full-Stack Educator with 12+ years of experience.",
            "specialization": "Full-Stack Web & Cloud Architecture",
            "account_status": "active",
            "created_at": now_utc(),
        }
    ).inserted_id

    student_id = db.users.insert_one(
        {
            "full_name": "Alex Rivera",
            "email": "student@edusphere.com",
            "password_hash": hash_password("Student@123"),
            "role": "student",
            "profile_image": "",
            "bio": "Computer Science undergraduate passionate about web engineering.",
            "account_status": "active",
            "created_at": now_utc(),
        }
    ).inserted_id

    # Courses
    c1_id = db.courses.insert_one(
        {
            "title": "Modern React & Full-Stack Architecture",
            "description": "Master React 18, hooks, routing, state management, and REST API integration with Python Flask and MongoDB.",
            "thumbnail": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80",
            "category": "Web Development",
            "teacher_id": teacher_id,
            "duration": "6 Weeks",
            "price": 0,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    c2_id = db.courses.insert_one(
        {
            "title": "Python Data Science & Machine Learning",
            "description": "Learn data analysis, visualization, and predictive modeling using Python, Pandas, and Scikit-Learn.",
            "thumbnail": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80",
            "category": "Data Science",
            "teacher_id": teacher_id,
            "duration": "8 Weeks",
            "price": 49.99,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    c3_id = db.courses.insert_one(
        {
            "title": "UI/UX Design Systems & Prototyping",
            "description": "Design clean, accessible, and scalable user interfaces with modern typography, color theory, and component systems.",
            "thumbnail": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&auto=format&fit=crop&q=80",
            "category": "UI/UX Design",
            "teacher_id": teacher_id,
            "duration": "4 Weeks",
            "price": 0,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    c4_id = db.courses.insert_one(
        {
            "title": "Cloud Computing & AWS Fundamentals",
            "description": "Learn cloud architecture, EC2, S3, serverless computing, and deploying scalable web applications.",
            "thumbnail": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
            "category": "Cloud Computing",
            "teacher_id": teacher_id,
            "duration": "5 Weeks",
            "price": 0,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    c5_id = db.courses.insert_one(
        {
            "title": "Cybersecurity & Ethical Hacking Basics",
            "description": "Understand network security, OWASP Top 10 vulnerabilities, encryption, and defensive security practices.",
            "thumbnail": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80",
            "category": "Cybersecurity",
            "teacher_id": teacher_id,
            "duration": "6 Weeks",
            "price": 39.99,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    c6_id = db.courses.insert_one(
        {
            "title": "Generative AI & Prompt Engineering",
            "description": "Build intelligent applications using large language models, embeddings, and modern AI workflows.",
            "thumbnail": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80",
            "category": "Artificial Intelligence",
            "teacher_id": teacher_id,
            "duration": "4 Weeks",
            "price": 0,
            "is_published": True,
            "created_at": now_utc(),
        }
    ).inserted_id

    # Lessons for Course 1
    lessons_c1 = [
        {
            "course_id": c1_id,
            "title": "1. Introduction to Modern React & Vite",
            "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            "duration": "12 min",
            "lesson_order": 1,
            "materials": [
                {"name": "React_Architecture_Slides.pdf", "url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"}
            ],
            "created_at": now_utc(),
        },
        {
            "course_id": c1_id,
            "title": "2. Component Composition & Hooks",
            "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            "duration": "18 min",
            "lesson_order": 2,
            "materials": [
                {"name": "Hooks_Cheatsheet.pdf", "url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"}
            ],
            "created_at": now_utc(),
        },
        {
            "course_id": c1_id,
            "title": "3. Connecting React to Flask REST APIs",
            "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
            "duration": "22 min",
            "lesson_order": 3,
            "materials": [],
            "created_at": now_utc(),
        },
    ]
    inserted_lessons = db.lessons.insert_many(lessons_c1).inserted_ids

    # Lessons for Course 2 & 3
    db.lessons.insert_many(
        [
            {
                "course_id": c2_id,
                "title": "1. Python & Pandas Foundations",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
                "duration": "20 min",
                "lesson_order": 1,
                "materials": [],
                "created_at": now_utc(),
            },
            {
                "course_id": c3_id,
                "title": "1. Design Tokens & Typography",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
                "duration": "15 min",
                "lesson_order": 1,
                "materials": [],
                "created_at": now_utc(),
            },
            {
                "course_id": c4_id,
                "title": "1. Introduction to Cloud Infrastructure",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                "duration": "16 min",
                "lesson_order": 1,
                "materials": [],
                "created_at": now_utc(),
            },
            {
                "course_id": c4_id,
                "title": "2. Serverless & Object Storage",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                "duration": "19 min",
                "lesson_order": 2,
                "materials": [],
                "created_at": now_utc(),
            },
            {
                "course_id": c5_id,
                "title": "1. Network Security & Threat Modeling",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
                "duration": "21 min",
                "lesson_order": 1,
                "materials": [],
                "created_at": now_utc(),
            },
            {
                "course_id": c6_id,
                "title": "1. LLM Foundations & Prompt Patterns",
                "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
                "duration": "17 min",
                "lesson_order": 1,
                "materials": [],
                "created_at": now_utc(),
            },
        ]
    )

    # Exam for Course 1
    db.exams.insert_one(
        {
            "course_id": c1_id,
            "teacher_id": teacher_id,
            "title": "React & Full-Stack Fundamentals Exam",
            "duration": 10,
            "passing_marks": 2,
            "total_marks": 3,
            "questions": [
                {
                    "id": "1",
                    "question": "Which hook is used to manage side effects in functional React components?",
                    "options": ["useState", "useEffect", "useRef", "useMemo"],
                    "correct_option": 1,
                    "marks": 1,
                },
                {
                    "id": "2",
                    "question": "Which HTTP status code indicates a resource was successfully created?",
                    "options": ["200 OK", "201 Created", "400 Bad Request", "401 Unauthorized"],
                    "correct_option": 1,
                    "marks": 1,
                },
                {
                    "id": "3",
                    "question": "What does JWT stand for in web authentication?",
                    "options": [
                        "Java Web Token",
                        "JSON Web Token",
                        "JavaScript Wire Transfer",
                        "Joined Web Trust",
                    ],
                    "correct_option": 1,
                    "marks": 1,
                },
            ],
            "created_at": now_utc(),
        }
    )

    # Enroll demo student in Course 1
    db.enrollments.insert_one(
        {
            "student_id": student_id,
            "course_id": c1_id,
            "enrolled_at": now_utc(),
            "completion_percentage": 33,
            "enrollment_status": "active",
        }
    )
    db.lesson_progress.insert_one(
        {
            "student_id": student_id,
            "course_id": c1_id,
            "lesson_id": inserted_lessons[0],
            "is_completed": True,
            "last_watched_at": now_utc(),
        }
    )
    print("[SEED] Initial data seeded successfully.")
