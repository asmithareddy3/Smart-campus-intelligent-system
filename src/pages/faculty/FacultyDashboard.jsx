import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useFaculty } from '../../hooks/useFaculty.js'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

export default function FacultyDashboard() {
  const navigate = useNavigate()
  const { faculty, subjects, students, loading, error } = useFaculty()

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  const cards = [
    { emoji: '✅', title: 'Mark Attendance',    desc: "Record today's class attendance", path: '/faculty/mark-attendance' },
    { emoji: '📊', title: 'Attendance Reports', desc: 'View class-wise statistics',      path: '/faculty/report'          },
    { emoji: '📚', title: 'My Subjects',        desc: 'View your assigned subjects',     path: '/faculty/subjects'        },
  ]

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Welcome, {faculty?.name ?? 'Faculty'} 👋
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>
          {faculty?.department ?? 'Department of Computer Science'}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'My Subjects', value: subjects.length, color: '#1A56DB' },
          { label: 'Students',    value: students.length, color: '#059669' },
          { label: 'Department',  value: 'CSE',           color: '#7C3AED' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Nav cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 24 }}>
        {cards.map(c => (
          <div key={c.path} onClick={() => navigate(c.path)}
            style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.5rem', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
          >
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>{c.emoji}</div>
            <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--gray-900)', marginBottom: 4 }}>{c.title}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{c.desc}</div>
          </div>
        ))}
      </div>

      {/* Subjects table */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>My Subjects</h2>
        </div>
        {subjects.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)', fontSize: '0.875rem' }}>
            No subjects assigned yet.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
                {['Subject', 'Code', 'Classes/Week'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '0.8125rem', fontFamily: 'monospace' }}>{s.code}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>{s.classes_per_week}x / week</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}