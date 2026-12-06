import { useEffect, useState } from 'react'
import { BookOpen, PlusCircle, Video, Award, Users, Trash2 } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('courses')
  const [courses, setCourses] = useState([])
  const [results, setResults] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    duration: '4 Weeks',
    price: 0,
    thumbnail: '',
  })

  const [lessonForm, setLessonForm] = useState({
    course_id: '',
    title: '',
    video_url: '',
    duration: '15 min',
    material_name: '',
    material_url: '',
  })

  const [examForm, setExamForm] = useState({
    course_id: '',
    title: '',
    duration: 15,
    passing_marks: 1,
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correct_option: 0,
  })

  const loadData = () => {
    if (!user?._id) return
    api
      .get('/courses', { params: { teacher_id: user._id, include_unpublished: 'true' } })
      .then((res) => {
        const list = res.data.courses || []
        setCourses(list)
        if (list.length > 0 && !lessonForm.course_id) {
          setLessonForm((p) => ({ ...p, course_id: list[0]._id }))
          setExamForm((p) => ({ ...p, course_id: list[0]._id }))
        }
      })
      .catch(() => {})

    api
      .get('/exams/results')
      .then((res) => setResults(res.data.results || []))
      .catch(() => {})
  }

  useEffect(() => {
    loadData()
  }, [user])

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      await api.post('/courses', courseForm)
      setMessage('Course created successfully!')
      setCourseForm({ title: '', description: '', category: 'Web Development', duration: '4 Weeks', price: 0, thumbnail: '' })
      loadData()
      setTab('courses')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create course')
    }
  }

  const handleDeleteCourse = async (id) => {
    try {
      await api.delete(`/courses/${id}`)
      loadData()
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed')
    }
  }

  const handleAddLesson = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      const materials =
        lessonForm.material_url.trim()
          ? [{ name: lessonForm.material_name || 'Study Material.pdf', url: lessonForm.material_url.trim() }]
          : []
      await api.post('/lessons', {
        course_id: lessonForm.course_id,
        title: lessonForm.title,
        video_url: lessonForm.video_url,
        duration: lessonForm.duration,
        materials,
      })
      setMessage('Lesson added successfully!')
      setLessonForm((p) => ({ ...p, title: '', video_url: '', material_name: '', material_url: '' }))
      loadData()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add lesson')
    }
  }

  const handleCreateExam = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      await api.post('/exams', {
        course_id: examForm.course_id,
        title: examForm.title,
        duration: Number(examForm.duration),
        passing_marks: Number(examForm.passing_marks),
        questions: [
          {
            question: examForm.question,
            options: [examForm.opt0, examForm.opt1, examForm.opt2, examForm.opt3],
            correct_option: Number(examForm.correct_option),
            marks: 1,
          },
        ],
      })
      setMessage('Examination created successfully!')
      setExamForm((p) => ({ ...p, title: '', question: '', opt0: '', opt1: '', opt2: '', opt3: '' }))
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create exam')
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '12px', paddingLeft: '14px' }}>
          Teacher Studio
        </div>
        <button onClick={() => setTab('courses')} className={`sidebar-link ${tab === 'courses' ? 'active' : ''}`}>
          <BookOpen size={18} /> My Courses
        </button>
        <button onClick={() => setTab('create-course')} className={`sidebar-link ${tab === 'create-course' ? 'active' : ''}`}>
          <PlusCircle size={18} /> Create Course
        </button>
        <button onClick={() => setTab('add-lesson')} className={`sidebar-link ${tab === 'add-lesson' ? 'active' : ''}`}>
          <Video size={18} /> Add Lesson
        </button>
        <button onClick={() => setTab('create-exam')} className={`sidebar-link ${tab === 'create-exam' ? 'active' : ''}`}>
          <Award size={18} /> Create Exam
        </button>
        <button onClick={() => setTab('results')} className={`sidebar-link ${tab === 'results' ? 'active' : ''}`}>
          <Users size={18} /> Student Results
        </button>
      </aside>

      <main className="dashboard-main">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>Teacher Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          Manage your courses, video lessons, examinations, and student performance.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {tab === 'courses' && (
          <div className="grid-3">
            {courses.map((c) => (
              <div key={c._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <img src={c.thumbnail} alt={c.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                <div style={{ padding: '18px' }}>
                  <span className="badge badge-blue" style={{ marginBottom: '8px' }}>{c.category}</span>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '8px' }}>{c.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    {c.lesson_count} Lessons • {c.enrollment_count} Enrolled
                  </div>
                  <button onClick={() => handleDeleteCourse(c._id)} className="btn btn-danger btn-sm">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'create-course' && (
          <div className="card" style={{ maxWidth: '640px' }}>
            <h2 style={{ marginBottom: '18px' }}>Create New Course</h2>
            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input className="form-control" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows="3" className="form-control" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-control" value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Price ($0 for Free)</label>
                  <input type="number" min="0" step="0.01" className="form-control" value={courseForm.price} onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Thumbnail URL (optional)</label>
                <input className="form-control" placeholder="https://..." value={courseForm.thumbnail} onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Publish Course</button>
            </form>
          </div>
        )}

        {tab === 'add-lesson' && (
          <div className="card" style={{ maxWidth: '640px' }}>
            <h2 style={{ marginBottom: '18px' }}>Add Video Lesson</h2>
            <form onSubmit={handleAddLesson}>
              <div className="form-group">
                <label className="form-label">Select Course</label>
                <select className="form-control" value={lessonForm.course_id} onChange={(e) => setLessonForm({ ...lessonForm, course_id: e.target.value })} required>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Lesson Title</label>
                <input className="form-control" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Video URL (MP4 / WebM)</label>
                <input className="form-control" placeholder="https://..." value={lessonForm.video_url} onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Duration</label>
                <input className="form-control" value={lessonForm.duration} onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">PDF Material URL (optional)</label>
                <input className="form-control" placeholder="https://..." value={lessonForm.material_url} onChange={(e) => setLessonForm({ ...lessonForm, material_url: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Add Lesson</button>
            </form>
          </div>
        )}

        {tab === 'create-exam' && (
          <div className="card" style={{ maxWidth: '640px' }}>
            <h2 style={{ marginBottom: '18px' }}>Create Multiple-Choice Exam</h2>
            <form onSubmit={handleCreateExam}>
              <div className="form-group">
                <label className="form-label">Select Course</label>
                <select className="form-control" value={examForm.course_id} onChange={(e) => setExamForm({ ...examForm, course_id: e.target.value })} required>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Exam Title</label>
                <input className="form-control" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input type="number" className="form-control" value={examForm.duration} onChange={(e) => setExamForm({ ...examForm, duration: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Passing Marks</label>
                  <input type="number" className="form-control" value={examForm.passing_marks} onChange={(e) => setExamForm({ ...examForm, passing_marks: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Question</label>
                <input className="form-control" value={examForm.question} onChange={(e) => setExamForm({ ...examForm, question: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group"><input className="form-control" placeholder="Option A" value={examForm.opt0} onChange={(e) => setExamForm({ ...examForm, opt0: e.target.value })} required /></div>
                <div className="form-group"><input className="form-control" placeholder="Option B" value={examForm.opt1} onChange={(e) => setExamForm({ ...examForm, opt1: e.target.value })} required /></div>
                <div className="form-group"><input className="form-control" placeholder="Option C" value={examForm.opt2} onChange={(e) => setExamForm({ ...examForm, opt2: e.target.value })} required /></div>
                <div className="form-group"><input className="form-control" placeholder="Option D" value={examForm.opt3} onChange={(e) => setExamForm({ ...examForm, opt3: e.target.value })} required /></div>
              </div>
              <div className="form-group">
                <label className="form-label">Correct Option (0=A, 1=B, 2=C, 3=D)</label>
                <select className="form-control" value={examForm.correct_option} onChange={(e) => setExamForm({ ...examForm, correct_option: e.target.value })}>
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary">Create Exam</button>
            </form>
          </div>
        )}

        {tab === 'results' && (
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Student Examination Results</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Exam</th>
                    <th>Course</th>
                    <th>Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r._id}>
                      <td>{r.student_name}</td>
                      <td>{r.exam_title}</td>
                      <td>{r.course_title}</td>
                      <td>{r.obtained_marks} / {r.total_marks}</td>
                      <td>
                        <span className={`badge ${r.result_status === 'pass' ? 'badge-green' : 'badge-red'}`}>
                          {r.result_status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
