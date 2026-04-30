import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getFacultySubjects, getStudentsForSubject, markAttendance } from '../../services/attendanceService'
import LoadingSpinner from '../common/LoadingSpinner'
import AlertNotification from './AlertNotification'

export default function AttendanceForm() {
  const { user } = useAuth()
  const [subjects,   setSubjects]   = useState([])
  const [students,   setStudents]   = useState([])
  const [subjectId,  setSubjectId]  = useState('')
  const [date,       setDate]       = useState(new Date().toISOString().split('T')[0])
  const [marks,      setMarks]      = useState({})  // { studentId: 'present'|'absent' }
  const [loading,    setLoading]    = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message,    setMessage]    = useState(null)

  /* fetch subjects on mount */
  useEffect(() => {
    getFacultySubjects(user?.id).then(setSubjects).catch(console.error)
  }, [user])

  /* fetch students when subject changes */
  useEffect(() => {
    if (!subjectId) { setStudents([]); setMarks({}); return }
    setLoading(true)
    getStudentsForSubject(subjectId)
      .then(list => {
        setStudents(list)
        const init = {}
        list.forEach(s => { init[s.id] = 'present' })
        setMarks(init)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [subjectId])

  const toggle = (id) => setMarks(m => ({ ...m, [id]: m[id] === 'present' ? 'absent' : 'present' }))
  const markAll = (status) => setMarks(m => Object.fromEntries(Object.keys(m).map(k => [k, status])))

  const presentCount = Object.values(marks).filter(v => v === 'present').length

  const handleSubmit = async () => {
    if (!subjectId || !students.length) return
    setSubmitting(true)
    setMessage(null)
    try {
      const records = students.map(s => ({
        student_id: s.id, subject_id: subjectId,
        date, status: marks[s.id] ?? 'absent',
      }))
      await markAttendance(records)
      setMessage({ type: 'success', text: 'Attendance submitted successfully!' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      {/* Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div>
          <label style={labelStyle}>Subject</label>
          <select style={selectStyle} value={subjectId} onChange={e => setSubjectId(e.target.value)}>
            <option value="">Select subject...</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input type="date" style={selectStyle} value={date} onChange={e => setDate(e.target.value)} />
        </div>
      </div>

      {/* Summary bar */}
      {students.length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', background: 'var(--gray-50)', borderRadius: 8, marginBottom: 14,
        }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
            <strong style={{ color: 'var(--gray-900)' }}>{presentCount}/{students.length}</strong> present
            &nbsp;·&nbsp;
            <strong style={{ color: '#EF4444' }}>{students.length - presentCount}</strong> absent
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => markAll('present')} style={quickBtnStyle('#10B981')}>All Present</button>
            <button onClick={() => markAll('absent')}  style={quickBtnStyle('#EF4444')}>All Absent</button>
          </div>
        </div>
      )}

      {/* Student list */}
      {loading ? <LoadingSpinner fullPage /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {students.map(s => {
            const isPresent = marks[s.id] === 'present'
            return (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${isPresent ? '#D1FAE5' : '#FEE2E2'}`,
                background: isPresent ? '#F0FDF4' : '#FEF2F2',
                transition: 'all 0.15s',
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: isPresent ? '#10B981' : '#EF4444',
                  color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 600, flexShrink: 0,
                }}>
                  {s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{s.registration_number}</div>
                </div>
                <button
                  onClick={() => toggle(s.id)}
                  style={{
                    padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                    fontWeight: 600, fontSize: '0.75rem',
                    background: isPresent ? '#10B981' : '#EF4444',
                    color: 'white', transition: 'all 0.15s',
                  }}
                >
                  {isPresent ? 'P' : 'A'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Message */}
      {message && (
        <div style={{ marginTop: 14 }}>
          <AlertNotification
            type={message.type === 'success' ? 'success' : 'critical'}
            message={message.text}
          />
        </div>
      )}

      {/* Submit */}
      {students.length > 0 && (
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: '100%', marginTop: 14, padding: '12px',
            background: submitting ? 'var(--gray-300)' : 'var(--primary)',
            color: 'white', border: 'none', borderRadius: 10,
            fontSize: '0.9375rem', fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Submitting...' : 'Submit Attendance'}
        </button>
      )}
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-600)', marginBottom: 6 }
const selectStyle = {
  width: '100%', padding: '9px 12px', border: '1px solid var(--gray-200)',
  borderRadius: 8, fontSize: '0.875rem', color: 'var(--gray-800)',
  background: 'white', outline: 'none',
}
const quickBtnStyle = (color) => ({
  padding: '4px 10px', border: `1px solid ${color}`,
  borderRadius: 6, background: 'white', color, fontSize: '0.75rem',
  fontWeight: 600, cursor: 'pointer',
})