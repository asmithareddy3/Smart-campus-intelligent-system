import React, { useState } from 'react'
import { useFaculty } from '../../hooks/useFaculty.js'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

export default function MarkAttendance() {
  const { subjects, students, loading, error } = useFaculty()
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedDate,    setSelectedDate]    = useState(new Date().toISOString().split('T')[0])
  const [attendance,      setAttendance]      = useState({}) // { studentId: 'present'|'absent' }
  const [saving,          setSaving]          = useState(false)
  const [saved,           setSaved]           = useState(false)
  const [saveError,       setSaveError]       = useState('')

  if (loading) return <LoadingSpinner fullPage />
  if (error)   return <div style={{ padding: 24, color: 'var(--danger)' }}>Error: {error}</div>

  const toggleStudent = (id, status) => {
    setAttendance(prev => ({ ...prev, [id]: status }))
    setSaved(false)
  }

  const markAll = (status) => {
    const all = {}
    students.forEach(s => { all[s.id] = status })
    setAttendance(all)
    setSaved(false)
  }

  const presentCount = Object.values(attendance).filter(v => v === 'present').length
  const absentCount  = Object.values(attendance).filter(v => v === 'absent').length

  const handleSubmit = async () => {
    if (!selectedSubject) { setSaveError('Please select a subject.'); return }
    if (Object.keys(attendance).length === 0) { setSaveError('Please mark at least one student.'); return }
    setSaving(true)
    setSaveError('')
    try {
      const records = Object.entries(attendance).map(([student_id, status]) => ({
        student_id,
        subject_id: selectedSubject,
        date: selectedDate,
        status,
        updated_at: new Date().toISOString(),
      }))

      const { error: upsertErr } = await supabase
        .from('attendance_records')
        .upsert(records, { onConflict: 'student_id,subject_id,date' })

      if (upsertErr) throw upsertErr
      setSaved(true)
    } catch (e) {
      setSaveError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const btnStyle = (active, color) => ({
    padding: '5px 14px', borderRadius: 999, border: `1.5px solid ${active ? color : 'var(--gray-200)'}`,
    background: active ? color : 'white', color: active ? 'white' : 'var(--gray-500)',
    cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 500, transition: 'all 0.15s',
  })

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Mark Attendance</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Select subject and date, then mark each student.</p>
      </div>

      {/* Controls */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>Subject</label>
          <select
            value={selectedSubject}
            onChange={e => { setSelectedSubject(e.target.value); setAttendance({}); setSaved(false) }}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-800)', background: 'white', cursor: 'pointer' }}
          >
            <option value="">— Select subject —</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => { setSelectedDate(e.target.value); setSaved(false) }}
            style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', color: 'var(--gray-800)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => markAll('present')} style={{ padding: '9px 16px', borderRadius: 8, border: 'none', background: '#DEF7EC', color: '#03543F', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}>
            ✓ All Present
          </button>
          <button onClick={() => markAll('absent')} style={{ padding: '9px 16px', borderRadius: 8, border: 'none', background: '#FDE8E8', color: '#9B1C1C', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}>
            ✗ All Absent
          </button>
        </div>
      </div>

      {/* Live counter */}
      {Object.keys(attendance).length > 0 && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <div style={{ background: '#DEF7EC', color: '#03543F', padding: '6px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600 }}>✓ {presentCount} Present</div>
          <div style={{ background: '#FDE8E8', color: '#9B1C1C', padding: '6px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600 }}>✗ {absentCount} Absent</div>
        </div>
      )}

      {/* Students list */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden', marginBottom: 16 }}>
        {students.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-400)' }}>No students found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
                {['Student', 'Reg. No', 'Mark'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '0.75rem', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => {
                const status = attendance[s.id]
                return (
                  <tr key={i} style={{ borderBottom: '1px solid var(--gray-100)', background: status === 'present' ? '#F0FDF4' : status === 'absent' ? '#FFF5F5' : 'white' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 500, color: 'var(--gray-800)' }}>{s.name}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{s.registration_number}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => toggleStudent(s.id, 'present')} style={btnStyle(status === 'present', '#059669')}>✓ Present</button>
                        <button onClick={() => toggleStudent(s.id, 'absent')}  style={btnStyle(status === 'absent',  '#DC2626')}>✗ Absent</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Error / success */}
      {saveError && <div style={{ padding: '10px 14px', background: '#FDE8E8', color: '#9B1C1C', borderRadius: 8, marginBottom: 12, fontSize: '0.875rem' }}>⚠ {saveError}</div>}
      {saved     && <div style={{ padding: '10px 14px', background: '#DEF7EC', color: '#03543F', borderRadius: 8, marginBottom: 12, fontSize: '0.875rem' }}>✓ Attendance saved successfully!</div>}

      <button
        onClick={handleSubmit}
        disabled={saving}
        style={{ padding: '12px 28px', background: saving ? 'var(--gray-300)' : 'var(--primary)', color: 'white', border: 'none', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}
      >
        {saving ? 'Saving...' : 'Save Attendance'}
      </button>
    </div>
  )
}