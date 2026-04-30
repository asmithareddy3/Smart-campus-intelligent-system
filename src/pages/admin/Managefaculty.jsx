import React, { useState, useEffect } from 'react'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'
import { getInitials } from '../../utils/helpers.js'

export default function ManageFaculty() {
  const [faculty,  setFaculty]  = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [error,    setError]    = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const [{ data: fac, error: fErr }, { data: subs, error: sErr }] = await Promise.all([
          supabase.from('faculty').select('id, name, email, department, user_id').order('name'),
          supabase.from('subjects').select('id, name, code, faculty_id'),
        ])
        if (fErr) throw fErr
        if (sErr) throw sErr
        setFaculty(fac ?? [])
        setSubjects(subs ?? [])
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = faculty.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.email.toLowerCase().includes(search.toLowerCase()) ||
    (f.department ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const getSubjectsForFaculty = (id) => {
    const seen = new Set()
    return subjects.filter(s => {
      if (s.faculty_id !== id) return false
      if (seen.has(s.code)) return false
      seen.add(s.code)
      return true
    })
  }
  const avatarColors = ['#1A56DB', '#059669', '#7C3AED', '#D97706', '#DC2626', '#0891B2', '#DB2777']

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Manage Faculty</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>{faculty.length} faculty members</p>
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search by name, email or department..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-800)', outline: 'none' }}
          />
          <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>{filtered.length} results</div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
              {['#', 'Faculty', 'Email', 'Department', 'Subjects', 'Auth'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)' }}>No faculty found.</td></tr>
            ) : filtered.map((f, i) => {
              const subs = getSubjectsForFaculty(f.id)
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={{ padding: '12px 16px', color: 'var(--gray-400)', fontSize: '0.8125rem' }}>{i + 1}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: avatarColors[i % avatarColors.length], color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 600, flexShrink: 0 }}>
                        {getInitials(f.name)}
                      </div>
                      <span style={{ fontWeight: 500, color: 'var(--gray-800)' }}>{f.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '0.8125rem' }}>{f.email}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)', fontSize: '0.8125rem' }}>{f.department ?? '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {subs.length === 0 ? (
                        <span style={{ color: 'var(--gray-400)', fontSize: '0.8125rem' }}>—</span>
                      ) : subs.map((s, j) => (
                        <span key={j} style={{ fontSize: '0.7rem', fontWeight: 500, padding: '2px 8px', borderRadius: 999, background: '#EEEDFE', color: '#3C3489' }}>{s.code}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {f.user_id ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', background: '#DEF7EC', padding: '3px 10px', borderRadius: 999 }}>Linked</span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#DC2626', background: '#FDE8E8', padding: '3px 10px', borderRadius: 999 }}>Not linked</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}