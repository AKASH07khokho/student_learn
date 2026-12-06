import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle, Clock, Award } from 'lucide-react'
import api from '../api/axios'

export default function StudentProgressPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/progress/my-progress')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="container" style={{ padding: '48px 20px' }}>Loading progress...</div>
  if (!data) return null

  const { summary, course_performance, exam_scores, recent_activities } = data

  return (
    <div className="container" style={{ padding: '44px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>My Learning Progress</h1>
        <Link to="/student/dashboard" className="btn btn-outline btn-sm">
          Back to Dashboard
        </Link>
      </div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        <div className="card">
          <BookOpen size={24} color="var(--royal)" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{summary.total_lessons}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Lessons</div>
        </div>
        <div className="card">
          <CheckCircle size={24} color="var(--success)" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{summary.completed_lessons}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Completed Lessons</div>
        </div>
        <div className="card">
          <Clock size={24} color="var(--warning)" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{summary.pending_lessons}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Pending Lessons</div>
        </div>
        <div className="card">
          <Award size={24} color="var(--purple)" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{summary.overall_completion_percentage}%</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Overall Completion</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Course-wise Performance</h3>
          {course_performance.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No enrolled courses yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {course_performance.map((cp) => (
                <div key={cp.course_id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: 600, fontSize: '0.92rem' }}>
                    <span>{cp.course_title}</span>
                    <span>{cp.completion_percentage}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${cp.completion_percentage}%` }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {cp.completed_lessons} of {cp.total_lessons} lessons completed
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Recent Learning Activity</h3>
          {recent_activities.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No recent activity.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recent_activities.map((act, idx) => (
                <div key={idx} style={{ paddingBottom: '10px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{act.lesson_title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {act.course_title} • {new Date(act.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
