import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage({ role = 'student' }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    specialization: '',
    bio: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/auth/register', { ...form, role })
      if (role === 'teacher') {
        setSuccess(
          res.data.message ||
            'Teacher registration submitted! Please wait for admin approval.'
        )
        setForm({ full_name: '', email: '', password: '', specialization: '', bio: '' })
      } else {
        login(res.data.token, res.data.user)
        navigate('/student/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '56px 20px', maxWidth: '500px' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span className={`badge ${role === 'teacher' ? 'badge-purple' : 'badge-blue'}`} style={{ marginBottom: '10px' }}>
            {role === 'teacher' ? 'Instructor Application' : 'Student Account'}
          </span>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '6px' }}>
            {role === 'teacher' ? 'Teacher Registration' : 'Student Registration'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {role === 'teacher'
              ? 'Apply to create courses and mentor students.'
              : 'Create your free account and start learning today.'}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 6 chars)</label>
            <input
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {role === 'teacher' && (
            <>
              <div className="form-group">
                <label className="form-label">Specialization</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Web Development, Data Science"
                  value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Short Bio</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
            <UserPlus size={18} /> {loading ? 'Submitting...' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--royal)', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
