import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAttendance } from '../../hooks/useAttendance'
import AttendanceTable from '../../components/attendance/AttendanceTable.jsx'
import AlertNotification from '../../components/attendance/AlertNotification.jsx'
import Badge from '../../components/common/Badge.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'
import { getRiskLevel, getRiskLabel, classesNeededToReach } from '../../utils/helpers'
import { ATTENDANCE_THRESHOLDS } from '../../utils/constants'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { data, loading, error } = useAttendance()
  const navigate = useNavigate()

  /* Use name from students table, fallback to auth metadata, then email */
  const name = data?.studentName
    ?? user?.user_metadata?.name
    ?? user?.email?.split('@')[0]
    ?? 'Student'

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  const pct  = data?.overallPct ?? 0
  const risk = getRiskLevel(pct)

  const needed = data
    ? classesNeededToReach(data.totalPresent, data.totalClasses, ATTENDANCE_THRESHOLDS.OVERALL / 100)
    : 0

  const alerts = []
  if (pct < ATTENDANCE_THRESHOLDS.OVERALL) {
    alerts.push({ type: 'critical', title: 'Overall attendance critical', message: `Your overall attendance is ${pct}%. Attend ${needed} more classes to reach ${ATTENDANCE_THRESHOLDS.OVERALL}%.` })
  } else if (pct < 90) {
    alerts.push({ type: 'warning', title: 'Attendance warning', message: `You can only miss ${data.overallCanMiss} more class(es) before dropping below ${ATTENDANCE_THRESHOLDS.OVERALL}%.` })
  }
  data?.subjects?.forEach(s => {
    if (s.percentage < ATTENDANCE_THRESHOLDS.SUBJECT_WISE) {
      alerts.push({ type: 'warning', title: `${s.name} below 80%`, message: `Current: ${s.percentage}%. You need to attend more classes.` })
    }
  })

  const barColor = pct >= 85 ? '#10B981' : pct >= 75 ? '#F59E0B' : '#EF4444'

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--gray-900)' }}>
          Hello, {name} 👋
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Here's your attendance overview</p>
      </div>

      {alerts.map((a, i) => (
        <AlertNotification key={i} type={a.type} title={a.title} message={a.message} />
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Overall</div>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: barColor, lineHeight: 1, marginBottom: 8 }}>{pct}%</div>
          <div style={{ height: 6, borderRadius: 3, background: 'var(--gray-100)', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 3, width: `${pct}%`, background: barColor, transition: 'width 0.6s ease' }} />
          </div>
          <Badge variant={risk} style={{ marginTop: 8 }}>{getRiskLabel(pct)}</Badge>
        </div>

        <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Can miss</div>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--primary)', lineHeight: 1 }}>{data?.overallCanMiss ?? 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 6 }}>more classes overall</div>
        </div>

        <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Subjects</div>
          <div style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--gray-900)', lineHeight: 1 }}>{data?.subjects?.length ?? 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: 6 }}>enrolled</div>
        </div>
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Subject-wise Attendance</h2>
          <button
            onClick={() => navigate('/student/attendance')}
            style={{ fontSize: '0.8125rem', color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}
          >
            View details →
          </button>
        </div>
        <AttendanceTable data={data?.subjects ?? []} />
      </div>
    </div>
  )
}