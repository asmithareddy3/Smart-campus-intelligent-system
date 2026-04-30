import React from 'react'
import { useAttendance } from '../../hooks/useAttendance'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { ATTENDANCE_THRESHOLDS } from '../../utils/constants'

export default function SafeClassesCalculator() {
  const { data, loading } = useAttendance()
  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Safety Calculator</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>
          How many more classes you can miss while staying above the {ATTENDANCE_THRESHOLDS.SUBJECT_WISE}% subject / {ATTENDANCE_THRESHOLDS.OVERALL}% overall threshold.
        </p>
      </div>

      {/* Overall */}
      <div style={{
        background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14,
        padding: '1.5rem', textAlign: 'center', marginBottom: 16,
      }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Overall (≥{ATTENDANCE_THRESHOLDS.OVERALL}%)
        </div>
        <div style={{ fontSize: '4rem', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--primary)', lineHeight: 1 }}>
          {data?.overallCanMiss ?? 0}
        </div>
        <div style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 6 }}>classes you can still miss</div>
      </div>

      {/* Per subject */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {(data?.subjects ?? []).map((s, i) => {
          const color = s.canMiss === 0 ? '#EF4444' : s.canMiss <= 2 ? '#F59E0B' : '#1A56DB'
          const bg    = s.canMiss === 0 ? '#FEF2F2' : s.canMiss <= 2 ? '#FFFBEB' : '#EFF6FF'
          return (
            <div key={i} style={{
              background: 'white', border: '1px solid var(--gray-200)', borderRadius: 12,
              padding: '1.125rem 1.25rem',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--gray-800)' }}>{s.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 2 }}>
                  {s.code} &nbsp;·&nbsp; {s.present}/{s.total} classes &nbsp;·&nbsp; {s.percentage}%
                </div>
              </div>
              <div style={{
                background: bg, borderRadius: 10,
                padding: '8px 16px', textAlign: 'center', minWidth: 64,
              }}>
                <div style={{ fontSize: '1.625rem', fontWeight: 700, color, lineHeight: 1 }}>{s.canMiss}</div>
                <div style={{ fontSize: '0.625rem', color, marginTop: 1, fontWeight: 500 }}>classes</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}