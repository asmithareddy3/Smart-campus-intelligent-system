/* ViewAttendance.jsx */
import React from 'react'
import { useAttendance } from '../../hooks/useAttendance'
import AttendanceTable from '../../components/attendance/AttendanceTable'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function ViewAttendance() {
  const { data, loading, error } = useAttendance()
  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <p style={{ color: 'var(--danger)' }}>Error: {error}</p>
  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>My Attendance</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Subject-wise breakdown</p>
      </div>
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <AttendanceTable data={data?.subjects ?? []} />
      </div>
    </div>
  )
}