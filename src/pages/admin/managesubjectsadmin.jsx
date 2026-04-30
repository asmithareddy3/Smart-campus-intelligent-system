import React, { useState, useEffect } from 'react'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

export default function ManageSubjectsAdmin() {
  const [subjects, setSubjects] = useState([])
  const [faculty,  setFaculty]  = useState([])
  const [classes,  setClasses]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('all')
  const [error,    setError]    = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [{ data: subs }, { data: fac }, { data: cls }] = await Promise.all([
          supabase.from('subjects').select('id, name, code, faculty_id, class_id, classes_per_week').order('name'),
          supabase.from('faculty').select('id, name'),
          supabase.from('classes').select('id, name, section'),
        ])
        setSubjects(subs ?? [])
        setFaculty(fac ?? [])
        setClasses(cls ?? [])
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getFaculty = (id) => faculty.find(f => f.id === id)
  const getClass   = (id) => classes.find(c => c.id === id)

  const deduped = subjects.filter((s, idx, arr) => arr.findIndex(x => x.code === s.code) === idx)

  const filtered = deduped.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.code.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || s.class_id === filter
    return matchSearch && matchFilter
  })

  const subjectColors = ['#EEEDFE', '#E1F5EE', '#FAEEDA', '#FAECE7', '#E6F1FB', '#EAF3DE', '#FBEAF0']
  const textColors    = ['#3C3489', '#085041', '#633806', '#712B13', '#0C447C', '#27500A', '#72243E']

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Manage Subjects</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>{deduped.length} subjects across all classes</p>
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by name or code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-800)', outline: 'none' }}
          />
          <select value={filter} onChange={e => setFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-700)', background: 'white' }}>
            <option value="all">All classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} · {c.section}</option>)}
          </select>
          <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>{filtered.length} results</div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
              {['#', 'Subject', 'Code', 'Faculty', 'Class', 'Classes/Week'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)' }}>No subjects found.</td></tr>
            ) : filtered.map((s, i) => {
              const fac = getFaculty(s.faculty_id)
              const cls = getClass(s.class_id)
              const bg  = subjectColors[i % subjectColors.length]
              const tc  = textColors[i % textColors.length]
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={{ padding: '12px 16px', color: 'var(--gray-400)', fontSize: '0.8125rem' }}>{i + 1}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: bg, color: tc }}>{s.code}</span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)', fontSize: '0.8125rem' }}>{fac?.name ?? <span style={{ color: 'var(--gray-400)' }}>Unassigned</span>}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '0.8125rem' }}>{cls ? `${cls.name} · ${cls.section}` : '—'}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>{s.classes_per_week}x / week</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}