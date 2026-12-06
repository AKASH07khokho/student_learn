import { useState } from 'react'
import { Mail, MapPin, Phone, Send } from 'lucide-react'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setSent(true)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <div className="container" style={{ padding: '56px 20px', maxWidth: '960px' }}>
      <h1 style={{ fontSize: '2.25rem', marginBottom: '10px' }}>Contact Us</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '36px' }}>
        Have questions about courses, instructor accounts, or enterprise support?
        Reach out to our team.
      </p>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Send us a Message</h3>
          {sent && (
            <div className="alert alert-success">
              Thank you! Your message has been received. Our support team will
              respond shortly.
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              <label className="form-label">Message</label>
              <textarea
                rows="4"
                className="form-control"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3>Support Information</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail color="var(--royal)" />
            <div>
              <div style={{ fontWeight: 600 }}>Email</div>
              <div style={{ color: 'var(--text-muted)' }}>support@edusphere.com</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Phone color="var(--royal)" />
            <div>
              <div style={{ fontWeight: 600 }}>Phone</div>
              <div style={{ color: 'var(--text-muted)' }}>+1 (800) 555-0199</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MapPin color="var(--royal)" />
            <div>
              <div style={{ fontWeight: 600 }}>Headquarters</div>
              <div style={{ color: 'var(--text-muted)' }}>
                100 Innovation Drive, San Francisco, CA
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
