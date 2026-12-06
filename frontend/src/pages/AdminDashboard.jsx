import { useEffect, useState } from 'react'
import { Users, BookOpen, Award, BarChart3, CheckCircle, XCircle, Layers } from 'lucide-react'
import api from '../api/axios'

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [categories, setCategories] = useState([])
  const [newCategory, setNewCategory] = useState('')
  const [message, setMessage] = useState('')

  const loadAll = () => {
    api.get('/admin/dashboard').then((r) => setDashboard(r.data)).catch(() => {})
    api.get('/admin/analytics').then((r) => setAnalytics(r.data)).catch(() => {})
    api.get('/admin/users').then((r) => setUsers(r.data.users || [])).catch(() => {})
    api.get('/admin/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {})
  }

  useEffect(() => {
    loadAll()
  }, [])

  const updateUserStatus = async (id, status) => {
    await api.put(`/admin/users/${id}/status`, { account_status: status })
    setMessage(`User status updated to ${status}`)
    loadAll()
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    if (!newCategory.trim()) return
    await api.post('/admin/categories', { name: newCategory.trim() })
    setNewCategory('')
    loadAll()
  }

  const stats = dashboard?.stats || {}

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '12px', paddingLeft: '14px' }}>
          Admin Control
        </div>
        <button onClick={() => setTab('overview')} className={`sidebar-link ${tab === 'overview' ? 'active' : ''}`}>
          <BarChart3 size={18} /> Overview &amp; Analytics
        </button>
        <button onClick={() => setTab('users')} className={`sidebar-link ${tab === 'users' ? 'active' : ''}`}>
          <Users size={18} /> Manage Users
        </button>
        <button onClick={() => setTab('categories')} className={`sidebar-link ${tab === 'categories' ? 'active' : ''}`}>
          <Layers size={18} /> Categories
        </button>
      </aside>

      <main className="dashboard-main">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>Admin Analytics Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          Monitor platform growth, approve teacher accounts, and manage categories.
        </p>

        {message && <div className="alert alert-success">{message}</div>}

        {tab === 'overview' && (
          <>
            <div className="grid-4" style={{ marginBottom: '28px' }}>
              <div className="card">
                <Users size={22} color="var(--royal)" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_students || 0}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Students</div>
              </div>
              <div className="card">
                <Users size={22} color="var(--purple)" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_teachers || 0}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  Teachers ({stats.pending_teachers || 0} pending)
                </div>
              </div>
              <div className="card">
                <BookOpen size={22} color="var(--success)" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_courses || 0}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Courses</div>
              </div>
              <div className="card">
                <Award size={22} color="var(--warning)" style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{stats.total_enrollments || 0}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total Enrollments</div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <h3 style={{ marginBottom: '16px' }}>Course Enrollments</h3>
                {(analytics?.course_enrollments || []).map((ce, idx) => (
                  <div key={idx} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '4px' }}>
                      <span>{ce.name}</span>
                      <strong>{ce.enrollments}</strong>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${Math.min(100, ce.enrollments * 20)}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: '16px' }}>Recent Platform Activities</h3>
                {(dashboard?.recent_activities || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No recent activities.</p>
                ) : (
                  (dashboard?.recent_activities || []).map((act, idx) => (
                    <div key={idx} style={{ paddingBottom: '10px', marginBottom: '10px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{act.description}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(act.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'users' && (
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>User Accounts</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                      <td>{u.email}</td>
                      <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                      <td>
                        <span
                          className={`badge ${
                            u.account_status === 'active'
                              ? 'badge-green'
                              : u.account_status === 'pending'
                              ? 'badge-yellow'
                              : 'badge-red'
                          }`}
                        >
                          {u.account_status}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: '8px' }}>
                        {u.account_status !== 'active' && (
                          <button onClick={() => updateUserStatus(u._id, 'active')} className="btn btn-primary btn-sm">
                            <CheckCircle size={14} /> Approve
                          </button>
                        )}
                        {u.role !== 'admin' && u.account_status === 'active' && (
                          <button onClick={() => updateUserStatus(u._id, 'suspended')} className="btn btn-danger btn-sm">
                            <XCircle size={14} /> Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="card" style={{ maxWidth: '560px' }}>
            <h2 style={{ marginBottom: '16px' }}>Course Categories</h2>
            <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                className="form-control"
                placeholder="New category name..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Add</button>
            </form>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {categories.map((c) => (
                <span key={c._id} className="badge badge-blue" style={{ padding: '6px 14px', fontSize: '0.88rem' }}>
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
