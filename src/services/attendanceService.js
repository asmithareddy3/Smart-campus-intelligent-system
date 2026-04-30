import { supabase } from '../config/supabase'

export async function getStudentAttendance(studentId) {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('*, subjects(name, code)')
    .eq('student_id', studentId)
    .order('date', { ascending: false })
  if (error) throw error
  return data
}

export async function markAttendance(records) {
  const { data, error } = await supabase
    .from('attendance_records')
    .upsert(records, { onConflict: 'student_id,subject_id,date' })
  if (error) throw error
  return data
}

export async function getSubjectAttendance(subjectId, date) {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('*, students(name, registration_number)')
    .eq('subject_id', subjectId)
    .eq('date', date)
  if (error) throw error
  return data
}

export async function getStudentsForSubject(subjectId) {
  const { data, error } = await supabase
    .from('students')
    .select('id, name, registration_number')
    .order('name')
  if (error) throw error
  return data
}

export async function getFacultySubjects(facultyId) {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('faculty_id', facultyId)
  if (error) throw error
  return data
}

export async function getAllStudentsAttendance() {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('*, students(name, registration_number), subjects(name)')
  if (error) throw error
  return data
}

export async function logAlert(alert) {
  const { error } = await supabase.from('alert_logs').insert(alert)
  if (error) console.error('Alert log error:', error)
}