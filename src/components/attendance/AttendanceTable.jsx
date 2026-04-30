import React from 'react'
import Badge from '../common/Badge.jsx'
import { getRiskLevel, getRiskLabel } from '../../utils/helpers'

export default function AttendanceTable({ data = [] }) {
  if (!data.length) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-400)', fontSize: '0.875rem' }}>
        No attendance data available.
      </div>
    )
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--gray-100)' }}>
            {['Subject', 'Total', 'Present', 'Absent', 'Percentage', 'Status'].map(h => (
              <th key={h} style={{
                padding: '10px 12px', textAlign: 'left',
                fontWeight: 600, fontSize: '0.75rem',
                color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((s, i) => {
            const risk = getRiskLevel(s.percentage)
            return (
              <tr key={i} style={{
                borderBottom: '1px solid var(--gray-100)',
                transition: 'background 0.1s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '12px 12px' }}>
                  <div style={{ fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</div>
                  {s.code && <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 1 }}>{s.code}</div>}
                </td>
                <td style={{ padding: '12px 12px', color: 'var(--gray-600)' }}>{s.total}</td>
                <td style={{ padding: '12px 12px', color: 'var(--success)', fontWeight: 500 }}>{s.present}</td>
                <td style={{ padding: '12px 12px', color: s.total - s.present > 0 ? 'var(--danger)' : 'var(--gray-400)', fontWeight: 500 }}>
                  {s.total - s.present}
                </td>
                <td style={{ padding: '12px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--gray-100)', minWidth: 60 }}>
                      <div style={{
                        height: '100%', borderRadius: 3,
                        width: `${s.percentage}%`,
                        background: s.percentage >= 80 ? '#10B981' : s.percentage >= 70 ? '#F59E0B' : '#EF4444',
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                    <span style={{ fontWeight: 600, color: 'var(--gray-800)', minWidth: 38 }}>{s.percentage}%</span>
                  </div>
                </td>
                <td style={{ padding: '12px 12px' }}>
                  <Badge variant={risk}>{getRiskLabel(s.percentage)}</Badge>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}