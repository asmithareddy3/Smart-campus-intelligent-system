import React from 'react'
import Icon from '../common/Icon.jsx'

const configs = {
  warning:  { bg: '#FFFBEB', border: '#F59E0B', text: '#92400E', icon: 'alert-triangle', iconColor: '#F59E0B' },
  critical: { bg: '#FEF2F2', border: '#EF4444', text: '#991B1B', icon: 'alert-triangle', iconColor: '#EF4444' },
  info:     { bg: '#EFF6FF', border: '#3B82F6', text: '#1E40AF', icon: 'info',            iconColor: '#3B82F6' },
  success:  { bg: '#F0FDF4', border: '#22C55E', text: '#166534', icon: 'check',           iconColor: '#22C55E' },
}

export default function AlertNotification({ type = 'warning', title, message, onDismiss }) {
  const c = configs[type] ?? configs.warning
  return (
    <div style={{
      display: 'flex', gap: 12, padding: '14px 16px',
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: 10, marginBottom: 10,
      animation: 'fadeIn 0.25s ease',
    }}>
      <Icon name={c.icon} size={18} style={{ color: c.iconColor, flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1 }}>
        {title && <div style={{ fontWeight: 600, fontSize: '0.875rem', color: c.text, marginBottom: 2 }}>{title}</div>}
        <div style={{ fontSize: '0.8125rem', color: c.text, lineHeight: 1.5 }}>{message}</div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: c.iconColor, flexShrink: 0, padding: 0,
          display: 'flex', alignItems: 'flex-start',
        }}>
          <Icon name="x" size={14} />
        </button>
      )}
    </div>
  )
}