import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Award, CheckCircle, XCircle } from 'lucide-react'
import api from '../api/axios'

export default function ExamResultsPage() {
  const location = useLocation()
  const latestResult = location.state?.latestResult
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/exams/results')
      .then((res) => setResults(res.data.results || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{ padding: '44px 20px', maxWidth: '960px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Examination Results</h1>
        <Link to="/student/dashboard" className="btn btn-outline btn-sm">
          Back to Dashboard
        </Link>
      </div>

      {latestResult && (
        <div
          className="card"
          style={{
            marginBottom: '28px',
            borderLeft: `6px solid ${latestResult.result_status === 'pass' ? 'var(--success)' : 'var(--danger)'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            {latestResult.result_status === 'pass' ? (
              <CheckCircle size={28} color="var(--success)" />
            ) : (
              <XCircle size={28} color="var(--danger)" />
            )}
            <h2>
              {latestResult.exam_title}: {latestResult.result_status === 'pass' ? 'Passed!' : 'Needs Improvement'}
            </h2>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>
            Score: <strong>{latestResult.obtained_marks} / {latestResult.total_marks}</strong> (Passing: {latestResult.passing_marks})
          </p>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={20} color="var(--purple)" /> Examination History
        </h3>
        {loading ? (
          <p>Loading results...</p>
        ) : results.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No examination attempts recorded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Course</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }}>{r.exam_title}</td>
                    <td>{r.course_title}</td>
                    <td>
                      {r.obtained_marks} / {r.total_marks}
                    </td>
                    <td>
                      <span className={`badge ${r.result_status === 'pass' ? 'badge-green' : 'badge-red'}`}>
                        {r.result_status.toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(r.submitted_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
