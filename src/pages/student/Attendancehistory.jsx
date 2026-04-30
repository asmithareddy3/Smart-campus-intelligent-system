import React, { useState } from 'react'
import { useAttendance } from '../../hooks/useAttendance'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate } from '../../utils/helpers'

const filters = ['All', 'Present', 'Absent']

export default function AttendanceHistory() {
  const { data, loading } = useAttendance()
  const [filter, setFilter] = useState('All')

  if (loading) return <LoadingSpinner fullPage />

  const records = (data?.records ?? []).filter(r => {
    if (filter === 'Present') return r.status === 'present'
    if (filter === 'Absent')  return r.status === 'absent'
    return true
  })

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Attendance History</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Full log of your class attendance</p>
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: 999, border: 'none', cursor: 'pointer',
              fontSize: '0.8125rem', fontWeight: 500,
              background: filter === f ? 'var(--primary)' : 'white',
              color: filter === f ? 'white' : 'var(--gray-600)',
              border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--gray-200)'}`,
              transition: 'all 0.15s',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        {records.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)', fontSize: '0.875rem' }}>
            No records found.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--gray-100)', background: 'var(--gray-50)' }}>
                {['Date', 'Subject', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                  <td style={{ padding: '11px 16px', color: 'var(--gray-600)', fontSize: '0.8125rem' }}>
                    {formatDate(r.date)}
                  </td>
                  <td style={{ padding: '11px 16px', fontWeight: 500, color: 'var(--gray-800)' }}>
                    {r.subjectName ?? r.subjects?.name ?? r.subject_id}
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '3px 10px', borderRadius: 999,
                      fontSize: '0.75rem', fontWeight: 600,
                      background: r.status === 'present' ? '#DEF7EC' : '#FDE8E8',
                      color: r.status === 'present' ? '#03543F' : '#9B1C1C',
                    }}>
                      {r.status === 'present' ? '✓ Present' : '✗ Absent'}
                    </span>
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