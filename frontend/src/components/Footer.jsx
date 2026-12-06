import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--navy)',
        color: '#cbd5e1',
        padding: '48px 0 24px',
        marginTop: '64px',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '32px',
            marginBottom: '32px',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '1.2rem',
                marginBottom: '12px',
              }}
            >
              <GraduationCap size={24} color="#60a5fa" />
              <span>EduSphere LMS</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              Empowering students and educators with modern video courses,
              interactive assessments, and real-time progress analytics.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginBottom: '12px', fontSize: '1rem' }}>
              Platform
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
              <Link to="/courses">Browse Courses</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact Support</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', marginBottom: '12px', fontSize: '1rem' }}>
              Get Started
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
              <Link to="/register/student">Student Registration</Link>
              <Link to="/register/teacher">Become an Instructor</Link>
              <Link to="/login">Sign In</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '20px',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: '#94a3b8',
          }}
        >
          © {new Date().getFullYear()} EduSphere Online Learning Management System. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
