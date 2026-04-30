import React from 'react'

const variants = {
  safe:     { background: '#DEF7EC', color: '#03543F' },
  warning:  { background: '#FDF6B2', color: '#92400E' },
  critical: { background: '#FDE8E8', color: '#9B1C1C' },
  info:     { background: '#E1EFFE', color: '#1E429F' },
  default:  { background: '#F3F4F6', color: '#374151' },
  primary:  { background: '#EEF2FF', color: '#3730A3' },
}

export default function Badge({ children, variant = 'default', className = '', style = {} }) {
  const v = variants[variant] ?? variants.default
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.03em',
        whiteSpace: 'nowrap',
        ...v,
        ...style,
      }}
    >
      {children}
    </span>
  )
}