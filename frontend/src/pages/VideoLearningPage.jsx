import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle, Circle, ChevronLeft, ChevronRight, FileText, ArrowLeft } from 'lucide-react'
import api from '../api/axios'

export default function VideoLearningPage() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completionPct, setCompletionPct] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/lessons/${courseId}`)
      .then((res) => {
        const list = res.data.lessons || []
        setCourse(res.data.course)
        setLessons(list)
        const done = list.filter((l) => l.is_completed).length
        setCompletionPct(list.length > 0 ? Math.round((done / list.length) * 100) : 0)
        // Resume from first uncompleted lesson
        const firstPending = list.findIndex((l) => !l.is_completed)
        if (firstPending !== -1) setCurrentIndex(firstPending)
      })
      .catch((err) => setError(err.response?.data?.error || 'Unable to load lessons'))
      .finally(() => setLoading(false))
  }, [courseId])

  const currentLesson = lessons[currentIndex]

  const toggleComplete = async (lesson) => {
    const nextState = !lesson.is_completed
    try {
      const res = await api.post('/progress/complete', {
        course_id: courseId,
        lesson_id: lesson._id,
        is_completed: nextState,
      })
      setLessons((prev) =>
        prev.map((l) => (l._id === lesson._id ? { ...l, is_completed: nextState } : l))
      )
      setCompletionPct(res.data.completion_percentage)
    } catch {
      // ignore
    }
  }

  if (loading) return <div className="container" style={{ padding: '48px 20px' }}>Loading lessons...</div>
  if (error) return <div className="container" style={{ padding: '48px 20px' }}><div className="alert alert-error">{error}</div></div>

  return (
    <div className="container" style={{ padding: '28px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <Link to="/student/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--royal)', fontWeight: 600, marginBottom: '6px' }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 style={{ fontSize: '1.6rem' }}>{course?.title}</h1>
        </div>
        <div style={{ minWidth: '220px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px', fontWeight: 600 }}>
            <span>Course Progress</span>
            <span>{completionPct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>
        </div>
      </div>

      {lessons.length === 0 ? (
        <div className="card">No lessons available in this course yet.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: '24px' }}>
          <div>
            <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '20px' }}>
              <video
                key={currentLesson?.video_url}
                controls
                style={{ width: '100%', maxHeight: '460px', background: '#000', display: 'block' }}
                src={currentLesson?.video_url}
              />
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <h2>{currentLesson?.title}</h2>
                  <button
                    onClick={() => toggleComplete(currentLesson)}
                    className={`btn ${currentLesson?.is_completed ? 'btn-outline' : 'btn-primary'}`}
                  >
                    {currentLesson?.is_completed ? (
                      <>
                        <CheckCircle size={18} color="var(--success)" /> Completed
                      </>
                    ) : (
                      <>
                        <Circle size={18} /> Mark as Completed
                      </>
                    )}
                  </button>
                </div>

                {currentLesson?.materials?.length > 0 && (
                  <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
                    <h4 style={{ marginBottom: '8px', fontSize: '0.95rem' }}>Learning Materials</h4>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {currentLesson.materials.map((m, i) => (
                        <a
                          key={i}
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                        >
                          <FileText size={15} /> {m.name || 'Download PDF'}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button
                className="btn btn-outline"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={18} /> Previous Lesson
              </button>
              <button
                className="btn btn-primary"
                disabled={currentIndex === lessons.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(lessons.length - 1, i + 1))}
              >
                Next Lesson <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '14px', fontSize: '1.05rem' }}>
              Lessons ({lessons.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {lessons.map((l, idx) => (
                <button
                  key={l._id}
                  onClick={() => setCurrentIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    borderRadius: '8px',
                    border: idx === currentIndex ? '1.5px solid var(--royal)' : '1px solid var(--border)',
                    background: idx === currentIndex ? '#eff6ff' : '#fff',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  {l.is_completed ? (
                    <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--navy)' }}>
                      {l.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{l.duration}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
