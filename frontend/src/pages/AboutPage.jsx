import { ShieldCheck, Users, Target } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="container" style={{ padding: '56px 20px', maxWidth: '960px' }}>
      <h1 style={{ fontSize: '2.25rem', marginBottom: '16px' }}>About EduSphere LMS</h1>
      <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '36px' }}>
        EduSphere is a full-stack Online Learning Management System designed to
        bridge the gap between passionate educators and eager learners through
        accessible video courses, structured assessments, and real-time analytics.
      </p>

      <div className="grid-3">
        <div className="card">
          <Target size={28} color="var(--royal)" style={{ marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>Our Mission</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Deliver high-quality, measurable online education with intuitive tools
            for students, teachers, and administrators.
          </p>
        </div>
        <div className="card">
          <Users size={28} color="var(--purple)" style={{ marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>Role-Based Design</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Dedicated workspaces for Students to learn, Teachers to author
            courses &amp; exams, and Admins to oversee platform health.
          </p>
        </div>
        <div className="card">
          <ShieldCheck size={28} color="var(--success)" style={{ marginBottom: '12px' }} />
          <h3 style={{ marginBottom: '8px' }}>Secure &amp; Reliable</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Powered by JWT authentication, role-based access control, and
            server-side exam evaluation.
          </p>
        </div>
      </div>
    </div>
  )
}
