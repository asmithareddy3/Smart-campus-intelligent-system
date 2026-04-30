import React from 'react'
import { useFaculty } from '../../hooks/useFaculty.js'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

export default function ManageSubjects() {
  const { faculty, subjects, students, loading, error } = useFaculty()

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>My Subjects</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Subjects assigned to {faculty?.name}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {subjects.length === 0 ? (
          <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '2rem', textAlign: 'center', color: 'var(--gray-400)' }}>
            No subjects assigned yet. Contact admin to assign subjects.
          </div>
        ) : subjects.map((s, i) => (
          <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--gray-900)', marginBottom: 4 }}>{s.name}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                Code: <strong>{s.code}</strong> &nbsp;·&nbsp; {s.classes_per_week} classes/week
              </div>
            </div>
            <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '6px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600 }}>
              {s.classes_per_week}x / week
            </div>
          </div>
        ))}
      </div>

      {/* Students enrolled */}
      <div style={{ marginTop: 24, background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>All Students</h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>{students.length} students</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
              {['#', 'Name', 'Reg. No', 'Email'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td style={{ padding: '12px 16px', color: 'var(--gray-400)', fontSize: '0.8125rem' }}>{i + 1}</td>
                <td style={{ padding: '12px 16px', fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</td>
                <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{s.registration_number}</td>
                <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '0.8125rem' }}>{s.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}