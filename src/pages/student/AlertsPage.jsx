import React from 'react'
import { useAttendance } from '../../hooks/useAttendance'
import AlertNotification from '../../components/attendance/AlertNotification'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { ATTENDANCE_THRESHOLDS } from '../../utils/constants'
import { classesNeededToReach } from '../../utils/helpers'

export default function AlertsPage() {
  const { data, loading } = useAttendance()
  if (loading) return <LoadingSpinner fullPage />

  const alerts = []
  const pct    = data?.overallPct ?? 0

  if (pct < ATTENDANCE_THRESHOLDS.OVERALL) {
    const needed = classesNeededToReach(data.totalPresent, data.totalClasses, ATTENDANCE_THRESHOLDS.OVERALL / 100)
    alerts.push({ type: 'critical', title: 'Overall attendance critical', message: `Your attendance is ${pct}%. Attend ${needed} more consecutive classes to cross ${ATTENDANCE_THRESHOLDS.OVERALL}%.` })
  }

  data?.subjects?.forEach(s => {
    if (s.percentage < ATTENDANCE_THRESHOLDS.SUBJECT_WISE) {
      alerts.push({ type: 'critical', title: `${s.name} below 80%`, message: `Current: ${s.percentage}%. You can miss 0 more classes in this subject.` })
    } else if (s.canMiss <= 2) {
      alerts.push({ type: 'warning', title: `${s.name} — low buffer`, message: `You can only miss ${s.canMiss} more class(es) before dropping below 80%.` })
    }
  })

  /* Pattern-based alerts (static for demo) */
  const patterns = [
    { title: 'Frequent absences detected', message: 'You missed 3 out of the last 4 Theory of Computation classes. Consider attending regularly.' },
    { title: 'Consecutive absences', message: 'You were absent for 3 consecutive Machine Learning sessions (Mar 6–10).' },
  ]

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Alerts & Warnings</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Smart notifications based on your attendance patterns</p>
      </div>

      {alerts.length === 0 && pct >= ATTENDANCE_THRESHOLDS.OVERALL ? (
        <AlertNotification type="success" title="All good!" message={`Your overall attendance is ${pct}% — above the required ${ATTENDANCE_THRESHOLDS.OVERALL}%.`} />
      ) : (
        alerts.map((a, i) => <AlertNotification key={i} type={a.type} title={a.title} message={a.message} />)
      )}

      <h2 style={{ fontSize: '1rem', fontWeight: 600, margin: '1.5rem 0 0.75rem' }}>Leave Pattern Analysis</h2>
      {patterns.map((p, i) => (
        <AlertNotification key={i} type="warning" title={p.title} message={p.message} />
      ))}

      <AlertNotification
        type="info"
        title="Counsellor notified"
        message="An automated attendance report was sent to your class counsellor on Mar 10, 2026."
      />
    </div>
  )
}