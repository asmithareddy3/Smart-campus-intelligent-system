import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../context/AuthContext'

export function useFaculty() {
  const { user } = useAuth()
  const [faculty,  setFaculty]  = useState(null)
  const [subjects, setSubjects] = useState([])
  const [students, setStudents] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const fetch = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError(null)

      const { data: fRows, error: fErr } = await supabase
        .from('faculty')
        .select('id, name, email, department')
        .eq('user_id', user.id)
      if (fErr) throw fErr
      if (!fRows || fRows.length === 0) throw new Error('Faculty profile not found')
      const fRow = fRows[0]
      setFaculty(fRow)

      const { data: subs, error: subErr } = await supabase
        .from('subjects')
        .select('id, name, code, classes_per_week')
        .eq('faculty_id', fRow.id)
      if (subErr) throw subErr
      setSubjects(subs ?? [])

      const { data: stds, error: stErr } = await supabase
        .from('students')
        .select('id, name, registration_number, email')
        .order('name')
      if (stErr) throw stErr
      setStudents(stds ?? [])

    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => { fetch() }, [fetch])
  return { faculty, subjects, students, loading, error, refetch: fetch }
}