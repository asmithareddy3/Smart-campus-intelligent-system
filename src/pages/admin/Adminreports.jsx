import React, { useState, useEffect } from 'react'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'
import { getInitials } from '../../utils/helpers.js'

export default function AdminReports() {
  const [students,  setStudents]  = useState([])
  const [subjects,  setSubjects]  = useState([])
  const [records,   setRecords]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [sortBy,    setSortBy]    = useState('pct_asc')

  useEffect(() => {
    async function load() {
      try {
        const [{ data: stds }, { data: subs }, { data: recs }] = await Promise.all([
          supabase.from('students').select('id, name, registration_number, email'),
          supabase.from('subjects').select('id, name, code'),
          supabase.from('attendance_records').select('student_id, subject_id, status'),
        ])
        setStudents(stds ?? [])
        setSubjects(subs ?? [])
        setRecords(recs ?? [])
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getStats = (studentId) => {
    const studentRecs = records.filter(r => r.student_id === studentId)
    const total   = studentRecs.length
    const present = studentRecs.filter(r => r.status === 'present').length
    const pct     = total ? Math.round((present / total) * 100) : 0
    return { total, present, pct }
  }

  const getSubjectStats = (studentId) => {
    return subjects.map(sub => {
      const recs    = records.filter(r => r.student_id === studentId && r.subject_id === sub.id)
      const total   = recs.length
      const present = recs.filter(r => r.status === 'present').length
      const pct     = total ? Math.round((present / total) * 100) : null
      return { ...sub, total, present, pct }
    }).filter(s => s.total > 0)
  }

  const riskColor = (pct) => pct >= 85 ? '#059669' : pct >= 75 ? '#D97706' : '#DC2626'
  const riskBg    = (pct) => pct >= 85 ? '#DEF7EC' : pct >= 75 ? '#FEF3C7' : '#FDE8E8'
  const riskLabel = (pct) => pct >= 85 ? 'Safe' : pct >= 75 ? 'Warning' : 'Critical'

  const studentData = students.map(s => ({ ...s, ...getStats(s.id) }))

  const sorted = [...studentData].sort((a, b) => {
    if (sortBy === 'pct_asc')  return a.pct - b.pct
    if (sortBy === 'pct_desc') return b.pct - a.pct
    if (sortBy === 'name')     return a.name.localeCompare(b.name)
    return 0
  })

  const avgPct  = studentData.length ? Math.round(studentData.reduce((a, s) => a + s.pct, 0) / studentData.length) : 0
  const below85 = studentData.filter(s => s.pct < 85).length
  const below75 = studentData.filter(s => s.pct < 75).length
  const [expanded, setExpanded] = useState(null)
  const avatarColors = ['#1A56DB', '#059669', '#7C3AED', '#D97706', '#DC2626', '#0891B2', '#DB2777']

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Attendance Reports</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Campus-wide attendance overview</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Students', value: students.length, color: '#1A56DB' },
          { label: 'Avg Attendance', value: avgPct + '%',    color: avgPct >= 85 ? '#059669' : '#D97706' },
          { label: 'Below 85%',      value: below85,         color: '#DC2626' },
          { label: 'Below 75%',      value: below75,         color: '#7F1D1D' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Student-wise Report</h2>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.8125rem', color: 'var(--gray-700)', background: 'white' }}>
            <option value="pct_asc">Sort: Lowest first</option>
            <option value="pct_desc">Sort: Highest first</option>
            <option value="name">Sort: Name A–Z</option>
          </select>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
              {['Student', 'Reg. No', 'Present/Total', 'Overall %', 'Status', ''].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((s, i) => (
              <React.Fragment key={i}>
                <tr style={{ borderBottom: expanded === s.id ? 'none' : '1px solid var(--gray-100)', background: expanded === s.id ? '#FAFAFA' : 'white' }}
                  onMouseEnter={e => { if (expanded !== s.id) e.currentTarget.style.background = 'var(--gray-50)' }}
                  onMouseLeave={e => { if (expanded !== s.id) e.currentTarget.style.background = 'white' }}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: avatarColors[i % avatarColors.length], color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 600, flexShrink: 0 }}>
                        {getInitials(s.name)}
                      </div>
                      <span style={{ fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>{s.registration_number}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>{s.present}/{s.total}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--gray-100)', minWidth: 60 }}>
                        <div style={{ height: '100%', borderRadius: 3, width: `${s.pct}%`, background: riskColor(s.pct), transition: 'width 0.4s ease' }} />
                      </div>
                      <span style={{ fontWeight: 600, minWidth: 36, fontSize: '0.8125rem' }}>{s.pct}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: riskBg(s.pct), color: riskColor(s.pct) }}>
                      {riskLabel(s.pct)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                      style={{ fontSize: '0.75rem', color: '#534AB7', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                      {expanded === s.id ? 'Hide ▲' : 'Details ▼'}
                    </button>
                  </td>
                </tr>

                {expanded === s.id && (
                  <tr style={{ borderBottom: '1px solid var(--gray-100)' }}>
                    <td colSpan={6} style={{ padding: '0 16px 16px 58px', background: '#FAFAFA' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 8 }}>
                        {getSubjectStats(s.id).map((sub, j) => (
                          <div key={j} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 10, padding: '8px 14px', minWidth: 160 }}>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-800)', marginBottom: 2 }}>{sub.code}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: 6 }}>{sub.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'var(--gray-100)' }}>
                                <div style={{ height: '100%', borderRadius: 3, width: `${sub.pct}%`, background: riskColor(sub.pct) }} />
                              </div>
                              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: riskColor(sub.pct) }}>{sub.pct}%</span>
                            </div>
                          </div>
                        ))}
                        {getSubjectStats(s.id).length === 0 && (
                          <span style={{ fontSize: '0.8125rem', color: 'var(--gray-400)' }}>No attendance records yet.</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}