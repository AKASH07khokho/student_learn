import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { BookOpen, Clock, Users, PlayCircle, Award, CheckCircle } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function CourseDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/courses/${id}`)
      .then((res) => setCourse(res.data.course))
      .catch(() => setError('Course not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setEnrolling(true)
    setError('')
    try {
      await api.post('/enrollments', { course_id: id })
      setMessage('Successfully enrolled! You can now start learning.')
      setCourse((prev) => ({ ...prev, is_enrolled: true }))
    } catch (err) {
      setError(err.response?.data?.error || 'Enrollment failed')
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <div className="container" style={{ padding: '48px 20px' }}>Loading...</div>
  if (!course) return <div className="container" style={{ padding: '48px 20px' }}>Course not found.</div>

  return (
    <div className="container" style={{ padding: '44px 20px' }}>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '28px' }}>
        <div className="grid-2" style={{ gap: 0 }}>
          <img
            src={course.thumbnail}
            alt={course.title}
            style={{ width: '100%', height: '100%', minHeight: '280px', objectFit: 'cover' }}
          />
          <div style={{ padding: '32px' }}>
            <span className="badge badge-blue" style={{ marginBottom: '12px' }}>
              {course.category}
            </span>
            <h1 style={{ fontSize: '1.9rem', marginBottom: '12px' }}>{course.title}</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{course.description}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={16} /> Instructor: <strong>{course.teacher_name}</strong>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={16} /> {course.duration || '4 Weeks'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={16} /> {course.lesson_count} Lessons
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy)' }}>
                {course.price === 0 ? 'Free' : `$${course.price}`}
              </span>
              {course.is_enrolled ? (
                <Link to={`/learn/${course._id}`} className="btn btn-primary">
                  <PlayCircle size={18} /> Continue Learning
                </Link>
              ) : user?.role === 'student' || !user ? (
                <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary">
                  <CheckCircle size={18} /> {enrolling ? 'Enrolling...' : 'Enroll Now'}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Course Curriculum</h3>
          {course.lessons_preview?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No lessons added yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {course.lessons_preview?.map((l) => (
                <div
                  key={l._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'var(--bg)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                    <PlayCircle size={16} color="var(--royal)" /> {l.title}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{l.duration}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Examinations</h3>
          {course.exams?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No examinations scheduled for this course.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {course.exams?.map((ex) => (
                <div
                  key={ex._id}
                  style={{
                    padding: '14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Award size={16} color="var(--purple)" /> {ex.title}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Duration: {ex.duration} mins • Passing: {ex.passing_marks}/{ex.total_marks}
                    </div>
                  </div>
                  {course.is_enrolled && (
                    <Link to={`/exam/${ex._id}`} className="btn btn-accent btn-sm">
                      Take Exam
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
