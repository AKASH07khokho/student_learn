import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle, Clock, PlayCircle, Award, TrendingUp } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/enrollments/my-courses'), api.get('/progress/my-progress')])
      .then(([cRes, pRes]) => {
        setCourses(cRes.data.courses || [])
        setProgress(pRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const completedCount = courses.filter((c) => c.completion_percentage >= 100).length
  const ongoingCount = courses.length - completedCount

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '12px', paddingLeft: '14px' }}>
          Student Portal
        </div>
        <Link to="/student/dashboard" className="sidebar-link active">
          <BookOpen size={18} /> My Courses
        </Link>
        <Link to="/student/progress" className="sidebar-link">
          <TrendingUp size={18} /> Learning Progress
        </Link>
        <Link to="/exam-results" className="sidebar-link">
          <Award size={18} /> Exam Results
        </Link>
        <Link to="/courses" className="sidebar-link">
          <PlayCircle size={18} /> Browse Catalog
        </Link>
      </aside>

      <main className="dashboard-main">
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '6px' }}>
            Welcome back, {user?.full_name}!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Track your enrolled courses, continue learning, and review your exam scores.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          <div className="card">
            <BookOpen size={22} color="var(--royal)" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{courses.length}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Enrolled</div>
          </div>
          <div className="card">
            <CheckCircle size={22} color="var(--success)" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{completedCount}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Completed Courses</div>
          </div>
          <div className="card">
            <Clock size={22} color="var(--warning)" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{ongoingCount}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Ongoing Courses</div>
          </div>
          <div className="card">
            <Award size={22} color="var(--purple)" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>
              {progress?.summary?.overall_completion_percentage || 0}%
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Overall Progress</div>
          </div>
        </div>

        {/* Continue Learning */}
        <h2 style={{ fontSize: '1.35rem', marginBottom: '16px' }}>Continue Learning</h2>
        {loading ? (
          <p>Loading your courses...</p>
        ) : courses.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <h3 style={{ marginBottom: '8px' }}>You have not enrolled in any courses yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
              Explore our catalog and start learning today.
            </p>
            <Link to="/courses" className="btn btn-primary">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid-3">
            {courses.map((c) => (
              <div key={c._id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <img src={c.thumbnail} alt={c.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '6px' }}>{c.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    Instructor: {c.teacher_name}
                  </p>
                  <div style={{ marginTop: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px' }}>
                      <span>Progress</span>
                      <span>{c.completion_percentage}%</span>
                    </div>
                    <div className="progress-track" style={{ marginBottom: '14px' }}>
                      <div className="progress-fill" style={{ width: `${c.completion_percentage}%` }} />
                    </div>
                    <Link to={`/learn/${c._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                      <PlayCircle size={16} /> Continue
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
