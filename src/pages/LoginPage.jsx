import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Icon from '../components/common/Icon.jsx'

const roles = [
  { value: 'student', label: 'Student',   emoji: '🎓', desc: 'View attendance & alerts' },
  { value: 'faculty', label: 'Faculty',   emoji: '👩‍🏫', desc: 'Mark & manage attendance' },
  { value: 'admin',   label: 'Admin',     emoji: '🛡️', desc: 'System administration' },
]

const roleRedirect = { student: '/student/dashboard', faculty: '/faculty/dashboard', admin: '/admin/dashboard' }

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [selectedRole, setSelectedRole] = useState('student')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const r = await login(email, password)
      navigate(roleRedirect[r] ?? '/student/dashboard')
    } catch (err) {
      setError(err.message ?? 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  /* Demo quick-fill */
  const fillDemo = () => {
    const demos = {
      student: 'student@campus.com',
      faculty: 'faculty@campus.com',
      admin:   'admin@campus.com',
    }
    setEmail(demos[selectedRole])
    setPassword('password123')
  }

  const inputStyle = (focus) => ({
    width: '100%',
    padding: '11px 14px',
    border: `1.5px solid ${focus ? 'var(--primary)' : 'var(--gray-200)'}`,
    borderRadius: 10,
    fontSize: '0.9375rem',
    color: 'var(--gray-900)',
    background: 'white',
    outline: 'none',
    transition: 'border-color 0.15s',
  })

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 50%, #F0FDF4 100%)',
    }}>
      {/* Left panel - branding */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 4rem',
        background: 'var(--primary)',
        position: 'relative',
        overflow: 'hidden',
      }}
        className="login-left-panel"
      >
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', width: 400, height: 400, borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)', top: -100, right: -100,
        }} />
        <div style={{
          position: 'absolute', width: 250, height: 250, borderRadius: '50%',
          background: 'rgba(255,255,255,0.07)', bottom: 40, left: -60,
        }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '3rem', position: 'relative' }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white', letterSpacing: '-0.02em' }}>
            SmartCampus
          </span>
        </div>

        <h1 style={{
          fontSize: '2.25rem',
          fontWeight: 700,
          color: 'white',
          lineHeight: 1.2,
          letterSpacing: '-0.03em',
          marginBottom: '1rem',
          position: 'relative',
        }}>
          Attendance<br />Management<br />System
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', lineHeight: 1.7, position: 'relative', maxWidth: 320 }}>
          Track attendance, receive smart alerts, and stay informed — all in one place.
        </p>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: '2.5rem', position: 'relative' }}>
          {['Real-time attendance tracking', 'Smart warning system', 'Leave pattern detection', 'Automatic counsellor alerts'].map(f => (
            <div key={f} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              color: 'rgba(255,255,255,0.85)', fontSize: '0.875rem',
            }}>
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Icon name="check" size={11} style={{ color: 'white' }} />
              </div>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{
        width: 480,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 3.5rem',
        background: 'white',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.06)',
      }}>
        <h2 style={{ fontSize: '1.625rem', fontWeight: 700, color: 'var(--gray-900)', letterSpacing: '-0.025em', marginBottom: 6 }}>
          Welcome back
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--gray-500)', marginBottom: '1.75rem' }}>
          Sign in to your account to continue
        </p>

        {/* Role selector */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-600)', display: 'block', marginBottom: 8 }}>
            Sign in as
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {roles.map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => setSelectedRole(r.value)}
                style={{
                  padding: '10px 8px',
                  border: `1.5px solid ${selectedRole === r.value ? 'var(--primary)' : 'var(--gray-200)'}`,
                  borderRadius: 10,
                  background: selectedRole === r.value ? 'var(--primary-light)' : 'white',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ fontSize: '1.25rem', marginBottom: 4 }}>{r.emoji}</div>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: selectedRole === r.value ? 600 : 500,
                  color: selectedRole === r.value ? 'var(--primary)' : 'var(--gray-700)',
                }}>
                  {r.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>
              Email address
            </label>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }}>
                <Icon name="mail" size={16} />
              </div>
              <FocusInput
                type="email"
                placeholder="you@campus.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{ paddingLeft: 38 }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }}>
                <Icon name="lock" size={16} />
              </div>
              <FocusInput
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ paddingLeft: 38, paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)',
                  display: 'flex', alignItems: 'center',
                }}
              >
                <Icon name={showPass ? 'eye-off' : 'eye'} size={16} />
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 12px', borderRadius: 8,
              background: 'var(--danger-bg)', color: 'var(--danger-text)',
              fontSize: '0.875rem', marginBottom: '1rem',
            }}>
              <Icon name="alert-triangle" size={15} />
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px',
              background: loading ? 'var(--gray-300)' : 'var(--primary)',
              color: 'white', border: 'none', borderRadius: 10,
              fontSize: '0.9375rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {loading ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                Signing in...
              </>
            ) : `Sign in as ${roles.find(r=>r.value===selectedRole)?.label}`}
          </button>
        </form>

        {/* Demo button */}
        <button
          type="button"
          onClick={fillDemo}
          style={{
            width: '100%', marginTop: 10, padding: '10px',
            background: 'var(--gray-50)', color: 'var(--gray-600)',
            border: '1px solid var(--gray-200)', borderRadius: 10,
            fontSize: '0.8125rem', cursor: 'pointer',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-100)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--gray-50)'}
        >
          Fill demo credentials →
        </button>

        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '2rem' }}>
          Smart Campus Management System v2.4
        </p>
      </div>

      {/* Responsive: hide left panel on small screens */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .login-left-panel { display: none !important; }
        }
      `}</style>
    </div>
  )
}

/* Controlled input with focus styling */
function FocusInput({ style = {}, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      {...props}
      onFocus={e => { setFocused(true); props.onFocus?.(e) }}
      onBlur={e  => { setFocused(false); props.onBlur?.(e) }}
      style={{
        width: '100%',
        padding: '11px 14px',
        border: `1.5px solid ${focused ? 'var(--primary)' : 'var(--gray-200)'}`,
        borderRadius: 10,
        fontSize: '0.9375rem',
        color: 'var(--gray-900)',
        background: 'white',
        outline: 'none',
        transition: 'border-color 0.15s',
        ...style,
      }}
    />
  )
}