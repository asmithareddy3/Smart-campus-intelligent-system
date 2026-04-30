import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Icon from '../common/Icon.jsx'
import { getInitials } from '../../utils/helpers'

const roleLabels = { admin: 'Administrator', faculty: 'Faculty', student: 'Student' }
const roleColors = { admin: '#6366F1', faculty: '#059669', student: '#1A56DB' }

export default function Header({ onToggleSidebar }) {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const name = user?.user_metadata?.name ?? user?.email ?? ''
  const color = roleColors[role] ?? '#1A56DB'

  return (
    <header style={{ height: 60, background: 'white', borderBottom: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1.5rem', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onToggleSidebar} style={{ background: 'none', border: 'none', padding: 6, borderRadius: 6, cursor: 'pointer', color: 'var(--gray-600)', display: 'flex', alignItems: 'center' }}>
          <Icon name="menu" size={20} />
        </button>
        <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--gray-800)' }}>SmartCampus</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
        <button onClick={() => setMenuOpen(o => !o)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>
            {getInitials(name)}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-800)' }}>{name.split('@')[0]}</div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--gray-500)' }}>{roleLabels[role]}</div>
          </div>
        </button>
        {menuOpen && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 150 }} onClick={() => setMenuOpen(false)} />
            <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: 'white', border: '1px solid var(--gray-200)', borderRadius: 10, minWidth: 180, overflow: 'hidden', zIndex: 200 }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--gray-100)' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{user?.email}</div>
              </div>
              <button onClick={handleLogout} style={{ width: '100%', padding: '10px 14px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--danger)' }}>
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}