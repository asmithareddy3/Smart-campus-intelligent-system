import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Icon from './Icon'
import { SIDEBAR_LINKS } from '../../utils/constants'

export default function Sidebar({ collapsed = false }) {
  const { role } = useAuth()
  const links = SIDEBAR_LINKS[role] ?? []

  return (
    <aside style={{
      width: collapsed ? 60 : 220,
      background: 'white',
      borderRight: '1px solid var(--gray-200)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s ease',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      <nav style={{ padding: '12px 8px', flex: 1 }}>
        {links.map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: collapsed ? '10px 0' : '9px 12px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 8,
              marginBottom: 2,
              textDecoration: 'none',
              fontSize: '0.875rem',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--primary)' : 'var(--gray-600)',
              background: isActive ? 'var(--primary-light)' : 'transparent',
              transition: 'all var(--transition)',
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.classList.contains('active'))
                e.currentTarget.style.background = 'var(--gray-50)'
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.classList.contains('active'))
                e.currentTarget.style.background = 'transparent'
            }}
            title={collapsed ? link.label : ''}
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={link.icon}
                  size={18}
                  style={{ flexShrink: 0, color: isActive ? 'var(--primary)' : 'var(--gray-500)' }}
                />
                {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{link.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Role tag at bottom */}
      {!collapsed && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--gray-100)',
          fontSize: '0.6875rem',
          color: 'var(--gray-400)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: 600,
        }}>
          {role} portal
        </div>
      )}
    </aside>
  )
}