import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'

import LoginPage             from './pages/LoginPage.jsx'
import StudentDashboard      from './pages/student/StudentDashboard.jsx'
import ViewAttendance        from './pages/student/ViewAttendance.jsx'
import AlertsPage            from './pages/student/AlertsPage.jsx'
import SafeClassesCalculator from './pages/student/SafeClassesCalculator.jsx'
import AttendanceHistory     from './pages/student/AttendanceHistory.jsx'
import FacultyDashboard      from './pages/faculty/FacultyDashboard.jsx'
import MarkAttendance        from './pages/faculty/MarkAttendance.jsx'
import AttendanceReport      from './pages/faculty/AttendanceReport.jsx'
import ManageSubjects        from './pages/faculty/ManageSubjects.jsx'
import AdminDashboard        from './pages/admin/AdminDashboard.jsx'
import ManageStudents        from './pages/admin/ManageStudents.jsx'
import ManageFaculty         from './pages/admin/ManageFaculty.jsx'
import ManageSubjectsAdmin   from './pages/admin/ManageSubjectsAdmin.jsx'
import ConfigureThresholds   from './pages/admin/ConfigureThresholds.jsx'
import TimetableGenerator    from './pages/admin/TimetableGenerator.jsx'
import AdminReports          from './pages/admin/AdminReports.jsx'

import './styles/index.css'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Student */}
          <Route element={<ProtectedRoute requiredRole="student"><DashboardLayout /></ProtectedRoute>}>
            <Route path="/student/dashboard"    element={<StudentDashboard />} />
            <Route path="/student/attendance"   element={<ViewAttendance />} />
            <Route path="/student/alerts"       element={<AlertsPage />} />
            <Route path="/student/safe-classes" element={<SafeClassesCalculator />} />
            <Route path="/student/history"      element={<AttendanceHistory />} />
            <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
          </Route>

          {/* Faculty */}
          <Route element={<ProtectedRoute requiredRole="faculty"><DashboardLayout /></ProtectedRoute>}>
            <Route path="/faculty/dashboard"       element={<FacultyDashboard />} />
            <Route path="/faculty/mark-attendance" element={<MarkAttendance />} />
            <Route path="/faculty/report"          element={<AttendanceReport />} />
            <Route path="/faculty/subjects"        element={<ManageSubjects />} />
            <Route path="/faculty" element={<Navigate to="/faculty/dashboard" replace />} />
          </Route>

          {/* Admin */}
          <Route element={<ProtectedRoute requiredRole="admin"><DashboardLayout /></ProtectedRoute>}>
            <Route path="/admin/dashboard"   element={<AdminDashboard />} />
            <Route path="/admin/students"    element={<ManageStudents />} />
            <Route path="/admin/faculty"     element={<ManageFaculty />} />
            <Route path="/admin/subjects"    element={<ManageSubjectsAdmin />} />
            <Route path="/admin/timetable"   element={<TimetableGenerator />} />
            <Route path="/admin/thresholds"  element={<ConfigureThresholds />} />
            <Route path="/admin/reports"     element={<AdminReports />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App