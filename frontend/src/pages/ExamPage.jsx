import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock, ChevronLeft, ChevronRight, Send } from 'lucide-react'
import api from '../api/axios'

export default function ExamPage() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [answers, setAnswers] = useState({})
  const [currentQ, setCurrentQ] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/exams/${examId}`)
      .then((res) => {
        const ex = res.data.exam
        setExam(ex)
        setSecondsLeft((ex.duration || 15) * 60)
      })
      .catch((err) => setError(err.response?.data?.error || 'Unable to load exam'))
      .finally(() => setLoading(false))
  }, [examId])

  useEffect(() => {
    if (!exam || secondsLeft <= 0) return
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer)
          handleSubmit()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [exam])

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      const res = await api.post(`/exams/${examId}/submit`, { answers })
      navigate('/exam-results', { state: { latestResult: res.data.result } })
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed')
      setSubmitting(false)
    }
  }

  if (loading) return <div className="container" style={{ padding: '48px 20px' }}>Loading exam...</div>
  if (error) return <div className="container" style={{ padding: '48px 20px' }}><div className="alert alert-error">{error}</div></div>
  if (!exam) return null

  const questions = exam.questions || []
  const q = questions[currentQ]
  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '820px' }}>
      <div className="card" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>{exam.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Question {currentQ + 1} of {questions.length} • Passing Marks: {exam.passing_marks}/{exam.total_marks}
          </p>
        </div>
        <div className="badge badge-purple" style={{ fontSize: '1rem', padding: '8px 14px', gap: '6px' }}>
          <Clock size={18} /> {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
      </div>

      {q && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '18px', fontSize: '1.15rem' }}>
            {currentQ + 1}. {q.question}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx
              return (
                <label
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '8px',
                    border: selected ? '2px solid var(--royal)' : '1.5px solid var(--border)',
                    background: selected ? '#eff6ff' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={selected}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  />
                  <span>{opt}</span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          className="btn btn-outline"
          disabled={currentQ === 0}
          onClick={() => setCurrentQ((i) => Math.max(0, i - 1))}
        >
          <ChevronLeft size={18} /> Previous
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            className="btn btn-primary"
            onClick={() => setCurrentQ((i) => Math.min(questions.length - 1, i + 1))}
          >
            Next <ChevronRight size={18} />
          </button>
        ) : (
          <button
            className="btn btn-accent"
            disabled={submitting}
            onClick={handleSubmit}
          >
            <Send size={18} /> {submitting ? 'Submitting...' : 'Submit Examination'}
          </button>
        )}
      </div>
    </div>
  )
}
