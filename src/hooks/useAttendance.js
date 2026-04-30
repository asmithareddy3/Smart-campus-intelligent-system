import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../context/AuthContext'

export function useAttendance(studentId = null) {
  const { user } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const targetId = studentId ?? user?.id

  const fetch = useCallback(async () => {
    if (!targetId) { setLoading(false); return }
    try {
      setLoading(true)
      setError(null)

      /* 1. Get student row - use maybeSingle to avoid error if not found */
      const { data: studentRows, error: sErr } = await supabase
        .from('students')
        .select('id, name')
        .eq('user_id', targetId)

      if (sErr) throw sErr
      if (!studentRows || studentRows.length === 0) {
        setData({ studentName: 'Student', subjects: [], overallPct: 0, overallCanMiss: 0, totalPresent: 0, totalClasses: 0, records: [] })
        setLoading(false)
        return
      }

      const studentRow = studentRows[0]
      const sid = studentRow.id

      /* 2. Get all subjects */
      const { data: subjectRows, error: subErr } = await supabase
        .from('subjects')
        .select('id, name, code')
      if (subErr) throw subErr

      const subjectMap = {}
      for (const s of subjectRows) subjectMap[s.id] = s

      /* 3. Get attendance records */
      const { data: records, error: rErr } = await supabase
        .from('attendance_records')
        .select('id, subject_id, date, status')
        .eq('student_id', sid)
        .order('date', { ascending: false })
      if (rErr) throw rErr

      /* 4. Process by subject */
      const bySubject = {}
      for (const r of records) {
        const key = r.subject_id
        if (!bySubject[key]) {
          const sub = subjectMap[key]
          bySubject[key] = {
            name: sub?.name ?? key,
            code: sub?.code ?? '',
            total: 0, present: 0,
          }
        }
        bySubject[key].total++
        if (r.status === 'present') bySubject[key].present++
      }

      const subjects = Object.values(bySubject).map(s => {
        const pct    = s.total ? Math.round((s.present / s.total) * 100) : 0
        const needed = Math.ceil(s.total * 0.80)
        return { ...s, percentage: pct, canMiss: Math.max(0, s.present - needed) }
      })

      const totalPresent   = subjects.reduce((a, s) => a + s.present, 0)
      const totalClasses   = subjects.reduce((a, s) => a + s.total,   0)
      const overallPct     = totalClasses ? Math.round((totalPresent / totalClasses) * 100) : 0
      const needed85       = Math.ceil(totalClasses * 0.85)
      const overallCanMiss = Math.max(0, totalPresent - needed85)

      const enrichedRecords = records.map(r => ({
        ...r,
        subjectName: subjectMap[r.subject_id]?.name ?? r.subject_id,
        subjectCode: subjectMap[r.subject_id]?.code ?? '',
      }))

      setData({
        studentName: studentRow.name,
        subjects,
        overallPct,
        overallCanMiss,
        totalPresent,
        totalClasses,
        records: enrichedRecords,
      })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [targetId])

  useEffect(() => { fetch() }, [fetch])
  return { data, loading, error, refetch: fetch }
}