import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, BookOpen, Users } from 'lucide-react'
import api from '../api/axios'
import { FALLBACK_COURSES } from '../data/fallbackCourses'

export default function CoursesPage() {
  const [courses, setCourses] = useState(FALLBACK_COURSES)
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [price, setPrice] = useState('all')
  const [loading, setLoading] = useState(true)

  const fetchCourses = () => {
    setLoading(true)
    const params = {}
    if (search.trim()) params.search = search.trim()
    if (category !== 'all') params.category = category
    if (price !== 'all') params.price = price

    api
      .get('/courses', { params })
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    api
      .get('/admin/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchCourses()
  }, [category, price])

  return (
    <div className="container" style={{ padding: '44px 20px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2.1rem', marginBottom: '8px' }}>Explore Courses</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Discover structured video courses and earn certifications.
        </p>
      </div>

      {/* Filters */}
      <div
        className="card"
        style={{
          marginBottom: '28px',
          display: 'flex',
          gap: '14px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: '1 1 260px', position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Search courses by title or topic..."
            style={{ paddingLeft: '38px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCourses()}
          />
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: '180px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: '140px' }}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        >
          <option value="all">All Prices</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>

        <button onClick={fetchCourses} className="btn btn-primary">
          Search
        </button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px' }}>Loading courses...</p>
      ) : courses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
          <h3>No courses found</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Try adjusting your search or filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="card"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <img
                src={course.thumbnail}
                alt={course.title}
                style={{ width: '100%', height: '180px', objectFit: 'cover' }}
              />
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span className="badge badge-blue">{course.category}</span>
                  <span style={{ fontWeight: 700, color: course.price === 0 ? 'var(--success)' : 'var(--navy)' }}>
                    {course.price === 0 ? 'Free' : `$${course.price}`}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{course.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px', flex: 1 }}>
                  {course.description?.slice(0, 100)}...
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Users size={14} /> {course.teacher_name}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <BookOpen size={14} /> {course.lesson_count} Lessons
                  </span>
                </div>
                <Link to={`/courses/${course._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
