import React, { createContext, useState, useCallback } from 'react'

export const AttendanceContext = createContext()

export function AttendanceProvider({ children }) {
  const [attendance, setAttendance] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchAttendance = useCallback(async (studentId) => {
    setLoading(true)
    try {
      // Fetch from Supabase
      // TODO: Implement Supabase query
    } catch (error) {
      console.error('Error fetching attendance:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <AttendanceContext.Provider value={{ attendance, setAttendance, loading, fetchAttendance }}>
      {children}
    </AttendanceContext.Provider>
  )
}
