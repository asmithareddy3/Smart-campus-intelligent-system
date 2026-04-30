import React, { useState, useEffect } from 'react'
import { useFaculty } from '../../hooks/useFaculty.js'
import { supabase } from '../../context/AuthContext.jsx'
import Badge from '../../components/common/Badge.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'
import { getRiskLevel, getRiskLabel, getInitials } from '../../utils/helpers'

const avatarColor = (pct) => pct >= 85 ? '#059669' : pct >= 75 ? '#D97706' : '#DC2626'

export default function AttendanceReport() {
  const { subjects, students, loading: facultyLoading } = useFaculty()
  const [selectedSubject, setSelectedSubject] = useState('')
  const [report,   setReport]   = useState([])
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    if (subjects.length > 0 && !selectedSubject) setSelectedSubject(subjects[0].id)
  }, [subjects])

  useEffect(() => {
    if (!selectedSubject) return
    fetchReport(selectedSubject)
  }, [selectedSubject, students])

  const fetchReport = async (subjectId) => {
    try {
      setLoading(true)
      setError(null)

      const { data: records, error: rErr } = await supabase
        .from('attendance_records')
        .select('student_id, status')
        .eq('subject_id', subjectId)
      if (rErr) throw rErr

      /* Group by student */
      const byStudent = {}
      for (const r of records) {
        if (!byStudent[r.student_id]) byStudent[r.student_id] = { total: 0, present: 0 }
        byStudent[r.student_id].total++
        if (r.status === 'present') byStudent[r.student_id].present++
      }

      const result = students.map(s => {
        const rec = byStudent[s.id] ?? { total: 0, present: 0 }
        const pct = rec.total ? Math.round((rec.present / rec.total) * 100) : 0
        return { ...s, total: rec.total, present: rec.present, pct }
      }).sort((a, b) => a.pct - b.pct)

      setReport(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (facultyLoading) return <LoadingSpinner fullPage />

  const avgPct  = report.length ? Math.round(report.reduce((a, s) => a + s.pct, 0) / report.length) : 0
  const below85 = report.filter(s => s.pct < 85).length
  const below80 = report.filter(s => s.pct < 80).length

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Attendance Report</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Student-wise attendance per subject</p>
      </div>

      {/* Subject selector */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', marginBottom: 16 }}>
        <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>Select Subject</label>
        <select
          value={selectedSubject}
          onChange={e => setSelectedSubject(e.target.value)}
          style={{ width: '100%', maxWidth: 400, padding: '9px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-800)', background: 'white' }}
        >
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
        </select>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Students', value: report.length,   color: 'var(--gray-900)' },
          { label: 'Avg Attendance', value: avgPct + '%',    color: avgPct >= 85 ? '#059669' : '#D97706' },
          { label: 'Below 85%',      value: below85,         color: '#DC2626' },
          { label: 'Below 80%',      value: below80,         color: '#DC2626' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Student-wise Attendance</h2>
        </div>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}><LoadingSpinner /></div>
        ) : error ? (
          <div style={{ padding: '1rem', color: 'var(--danger)' }}>Error: {error}</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
                {['Student', 'Reg. No', 'Present/Total', 'Attendance', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: avatarColor(s.pct), color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 600, flexShrink: 0 }}>
                        {getInitials(s.name)}
                      </div>
                      <span style={{ fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{s.registration_number}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>{s.present}/{s.total}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--gray-100)', minWidth: 80 }}>
                        <div style={{ height: '100%', borderRadius: 3, width: `${s.pct}%`, background: avatarColor(s.pct), transition: 'width 0.4s ease' }} />
                      </div>
                      <span style={{ fontWeight: 600, minWidth: 38, fontSize: '0.8125rem' }}>{s.pct}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <Badge variant={getRiskLevel(s.pct)}>{getRiskLabel(s.pct)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}