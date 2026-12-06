import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Award, Video, ArrowRight, Users, CheckCircle } from 'lucide-react'
import api from '../api/axios'
import { FALLBACK_COURSES } from '../data/fallbackCourses'

export default function HomePage() {
  const [courses, setCourses] = useState(FALLBACK_COURSES.slice(0, 3))

  useEffect(() => {
    api
      .get('/courses')
      .then((res) => {
        if (res.data.courses?.length) {
          setCourses(res.data.courses.slice(0, 3))
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--navy) 0%, #1e3a8a 60%, var(--purple) 100%)',
          color: '#fff',
          padding: '84px 0',
        }}
      >
        <div className="container" style={{ maxWidth: '960px', textAlign: 'center' }}>
          <span
            className="badge"
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: '#e0e7ff',
              marginBottom: '18px',
            }}
          >
            Modern Online Learning Management System
          </span>
          <h1
            style={{
              color: '#fff',
              fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
              marginBottom: '20px',
              fontWeight: 800,
            }}
          >
            Master New Skills with Interactive Courses &amp; Real-Time Analytics
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: '#cbd5e1',
              maxWidth: '680px',
              margin: '0 auto 32px',
            }}
          >
            Learn from expert instructors, watch structured video lessons,
            complete online examinations, and track your academic progress in one
            unified platform.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/courses" className="btn btn-primary" style={{ padding: '13px 28px' }}>
              Explore Courses <ArrowRight size={18} />
            </Link>
            <Link
              to="/register/student"
              className="btn"
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
                padding: '13px 28px',
                border: '1px solid rgba(255,255,255,0.25)',
              }}
            >
              Join as Student
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container" style={{ padding: '64px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>Why Choose EduSphere?</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Built for students, educators, and academic administrators.
          </p>
        </div>
        <div className="grid-3">
          <div className="card">
            <Video size={32} color="var(--royal)" style={{ marginBottom: '14px' }} />
            <h3 style={{ marginBottom: '8px' }}>HD Video Learning</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Stream structured video lessons, download PDF study materials, and
              resume right where you left off.
            </p>
          </div>
          <div className="card">
            <Award size={32} color="var(--purple)" style={{ marginBottom: '14px' }} />
            <h3 style={{ marginBottom: '8px' }}>Online Examinations</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Timed multiple-choice exams with automatic backend grading and
              instant pass/fail results.
            </p>
          </div>
          <div className="card">
            <CheckCircle size={32} color="var(--success)" style={{ marginBottom: '14px' }} />
            <h3 style={{ marginBottom: '8px' }}>Progress Tracking</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Monitor completion percentages, exam scores, and learning history
              from your personal dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section style={{ background: '#fff', padding: '64px 0', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '32px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.85rem' }}>Featured Courses</h2>
              <p style={{ color: 'var(--text-muted)' }}>
                Start learning with our most popular programs
              </p>
            </div>
            <Link to="/courses" className="btn btn-outline">
              View All Courses
            </Link>
          </div>

          <div className="grid-3">
            {courses.map((course) => (
              <div
                key={course._id}
                className="card"
                style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                />
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className="badge badge-blue">{course.category}</span>
                    <span style={{ fontWeight: 700, color: course.price === 0 ? 'var(--success)' : 'var(--navy)' }}>
                      {course.price === 0 ? 'Free' : `$${course.price}`}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{course.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px', flex: 1 }}>
                    {course.description?.slice(0, 95)}...
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Users size={14} /> {course.teacher_name}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <BookOpen size={14} /> {course.lesson_count} Lessons
                    </span>
                  </div>
                  <Link to={`/courses/${course._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
