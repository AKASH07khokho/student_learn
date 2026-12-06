import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, LogOut, User, LayoutDashboard, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'teacher'
      ? '/teacher/dashboard'
      : '/student/dashboard'

  return (
    <header
      style={{
        background: 'var(--navy)',
        color: '#fff',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 2px 12px rgba(15, 23, 42, 0.15)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
            fontSize: '1.25rem',
            fontFamily: 'Poppins, sans-serif',
          }}
        >
          <GraduationCap size={28} color="#60a5fa" />
          <span>EduSphere</span>
        </Link>

        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
          className="desktop-nav"
        >
          <Link to="/" style={{ color: '#e2e8f0', fontWeight: 500 }}>
            Home
          </Link>
          <Link to="/courses" style={{ color: '#e2e8f0', fontWeight: 500 }}>
            Courses
          </Link>
          <Link to="/about" style={{ color: '#e2e8f0', fontWeight: 500 }}>
            About Us
          </Link>
          <Link to="/contact" style={{ color: '#e2e8f0', fontWeight: 500 }}>
            Contact
          </Link>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to={dashboardPath} className="btn btn-primary btn-sm">
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#e2e8f0',
                  fontSize: '0.9rem',
                }}
              >
                <User size={16} />
                {user.full_name?.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-sm"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                className="btn btn-sm"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}
              >
                Login
              </Link>
              <Link to="/register/student" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          style={{
            display: 'none',
            background: 'transparent',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
          }}
          className="mobile-menu-btn"
          aria-label="Toggle Menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div
          style={{
            background: 'var(--navy-light)',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <Link to="/" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/courses" onClick={() => setOpen(false)}>Courses</Link>
          <Link to="/about" onClick={() => setOpen(false)}>About Us</Link>
          <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
          {user ? (
            <>
              <Link to={dashboardPath} onClick={() => setOpen(false)}>Dashboard</Link>
              <Link to="/profile" onClick={() => setOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register/student" onClick={() => setOpen(false)}>Student Register</Link>
              <Link to="/register/teacher" onClick={() => setOpen(false)}>Teacher Register</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </header>
  )
}
