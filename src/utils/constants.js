export const ROLES = { STUDENT: 'student', FACULTY: 'faculty', ADMIN: 'admin' }

export const ATTENDANCE_THRESHOLDS = {
  OVERALL:      85,
  SUBJECT_WISE: 80,
}

export const RISK_LEVELS = {
  SAFE:     'safe',
  WARNING:  'warning',
  CRITICAL: 'critical',
}

export const SIDEBAR_LINKS = {
  student: [
    { path: '/student/dashboard',    label: 'Dashboard',    icon: 'grid'         },
    { path: '/student/attendance',   label: 'Attendance',   icon: 'check'        },
    { path: '/student/alerts',       label: 'Alerts',       icon: 'bell'         },
    { path: '/student/safe-classes', label: 'Safe Classes', icon: 'shield'       },
    { path: '/student/history',      label: 'History',      icon: 'clock'        },
  ],
  faculty: [
    { path: '/faculty/dashboard',       label: 'Dashboard',       icon: 'grid'        },
    { path: '/faculty/mark-attendance', label: 'Mark Attendance', icon: 'check'       },
    { path: '/faculty/report',          label: 'Reports',         icon: 'bar-chart-2' },
    { path: '/faculty/subjects',        label: 'Subjects',        icon: 'briefcase'   },
  ],
  admin: [
    { path: '/admin/dashboard',  label: 'Dashboard',  icon: 'grid'        },
    { path: '/admin/students',   label: 'Students',   icon: 'users'       },
    { path: '/admin/faculty',    label: 'Faculty',    icon: 'user'        },
    { path: '/admin/timetable',  label: 'Timetable',  icon: 'calendar'    },
    { path: '/admin/subjects',   label: 'Subjects',   icon: 'book'        },
    { path: '/admin/thresholds', label: 'Thresholds', icon: 'sliders'     },
    { path: '/admin/reports',    label: 'Reports',    icon: 'bar-chart-2' },
  ],
}