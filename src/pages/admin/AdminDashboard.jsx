import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const [students, faculty, subjects, alerts] = await Promise.all([
          supabase.from('students').select('id', { count: 'exact', head: true }),
          supabase.from('faculty').select('id',  { count: 'exact', head: true }),
          supabase.from('subjects').select('code'),
          supabase.from('alert_logs').select('id', { count: 'exact', head: true }).eq('alert_type', 'critical'),
        ])

        const uniqueSubjects = new Set((subjects.data ?? []).map(s => s.code)).size

        setStats({
          students: students.count ?? 0,
          faculty:  faculty.count  ?? 0,
          subjects: uniqueSubjects,
          critical: alerts.count   ?? 0,
        })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const cards = [
    { label: 'Total Students',  value: stats?.students ?? '—', color: '#1A56DB' },
    { label: 'Faculty',         value: stats?.faculty  ?? '—', color: '#059669' },
    { label: 'Active Subjects', value: stats?.subjects ?? '—', color: '#7C3AED' },
    { label: 'Critical (<85%)', value: stats?.critical ?? '—', color: '#DC2626' },
  ]

  const modules = [
    { emoji: '👥', title: 'Manage Students',    desc: 'View, add, edit students',        path: '/admin/students'   },
    { emoji: '🏫', title: 'Manage Faculty',      desc: 'View and assign faculty',         path: '/admin/faculty'    },
    { emoji: '📅', title: 'Timetable Generator',desc: 'Generate & publish timetables',   path: '/admin/timetable'  },
    { emoji: '📚', title: 'Manage Subjects',     desc: 'Add subjects, assign faculty',    path: '/admin/subjects'   },
    { emoji: '⚙️',  title: 'Thresholds',         desc: 'Configure attendance rules',      path: '/admin/thresholds' },
    { emoji: '📊', title: 'Reports',             desc: 'Campus-wide analytics & exports', path: '/admin/reports'    },
  ]

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Admin Dashboard</h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginTop: 2 }}>SmartCampus Management System</p>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
          {cards.map((s, i) => (
            <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
        {modules.map(m => (
          <div key={m.path} onClick={() => navigate(m.path)}
            style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
          >
            <div style={{ fontSize: '1.75rem', marginBottom: 10 }}>{m.emoji}</div>
            <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--gray-900)', marginBottom: 3 }}>{m.title}</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>{m.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>System Status</h2>
        </div>
        <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[
            { label: 'Attendance Tracking', sub: 'Recording attendance in real-time'          },
            { label: 'Alert System',        sub: 'Email alerts active for threshold breaches' },
            { label: 'Database',            sub: 'Supabase — all tables operational'          },
          ].map((item, i, arr) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#059669', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--gray-800)' }}>{item.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 1 }}>{item.sub}</div>
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', background: '#DEF7EC', padding: '3px 10px', borderRadius: 999 }}>Active</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}