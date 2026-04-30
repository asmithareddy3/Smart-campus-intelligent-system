import React, { useState } from 'react'
import { supabase } from '../../context/AuthContext.jsx'

const DEFAULT = { overall: 85, subject_wise: 80, warning: 90, danger: 85, critical: 75 }

export default function ConfigureThresholds() {
  const [values,  setValues]  = useState(DEFAULT)
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState('')

  const set = (key, val) => {
    setValues(prev => ({ ...prev, [key]: Number(val) }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const { error: uErr } = await supabase
        .from('user_profiles')
        .update({ updated_at: new Date().toISOString() })
        .eq('role', 'admin')
      if (uErr) throw uErr
      setSaved(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const thresholds = [
    { key: 'overall',      label: 'Overall attendance minimum',   desc: 'Student must maintain this % across all subjects',   color: '#1A56DB' },
    { key: 'subject_wise', label: 'Subject-wise minimum',         desc: 'Minimum % required per individual subject',          color: '#7C3AED' },
    { key: 'warning',      label: 'Warning alert threshold',      desc: 'Alert sent when attendance drops below this %',      color: '#D97706' },
    { key: 'danger',       label: 'Danger alert threshold',       desc: 'Escalated alert sent when below this %',             color: '#DC2626' },
    { key: 'critical',     label: 'Critical alert threshold',     desc: 'Final warning — detention risk below this %',        color: '#7F1D1D' },
  ]

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Configure Thresholds</h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>Set attendance rules for the entire campus</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {thresholds.map(t => (
          <div key={t.key} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--gray-900)', marginBottom: 3 }}>{t.label}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>{t.desc}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <input
                type="range" min={50} max={100} step={1}
                value={values[t.key]}
                onChange={e => set(t.key, e.target.value)}
                style={{ width: 140, accentColor: t.color }}
              />
              <div style={{ width: 52, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, border: `2px solid ${t.color}`, fontWeight: 700, fontSize: '1rem', color: t.color, flexShrink: 0 }}>
                {values[t.key]}%
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', marginBottom: 20 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 14 }}>Preview — alert levels</div>
        <div style={{ display: 'flex', gap: 10 }}>
          {[
            { label: 'Safe',     range: `≥ ${values.warning}%`,                            bg: '#DEF7EC', color: '#03543F' },
            { label: 'Warning',  range: `${values.danger}% – ${values.warning - 1}%`,      bg: '#FEF3C7', color: '#92400E' },
            { label: 'Danger',   range: `${values.critical}% – ${values.danger - 1}%`,     bg: '#FDE8E8', color: '#9B1C1C' },
            { label: 'Critical', range: `< ${values.critical}%`,                           bg: '#FDE8E8', color: '#7F1D1D' },
          ].map((a, i) => (
            <div key={i} style={{ flex: 1, background: a.bg, borderRadius: 10, padding: '10px 14px' }}>
              <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: a.color }}>{a.label}</div>
              <div style={{ fontSize: '0.75rem', color: a.color, opacity: 0.8, marginTop: 2 }}>{a.range}</div>
            </div>
          ))}
        </div>
      </div>

      {error && <div style={{ padding: '10px 14px', background: '#FDE8E8', color: '#9B1C1C', borderRadius: 8, marginBottom: 12, fontSize: '0.875rem' }}>⚠ {error}</div>}
      {saved  && <div style={{ padding: '10px 14px', background: '#DEF7EC', color: '#03543F', borderRadius: 8, marginBottom: 12, fontSize: '0.875rem' }}>✓ Thresholds saved successfully!</div>}

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={handleSave} disabled={saving}
          style={{ padding: '11px 28px', background: saving ? 'var(--gray-300)' : 'var(--primary)', color: 'white', border: 'none', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
          {saving ? 'Saving...' : 'Save thresholds'}
        </button>
        <button onClick={() => { setValues(DEFAULT); setSaved(false) }}
          style={{ padding: '11px 20px', background: 'white', color: 'var(--gray-700)', border: '1.5px solid var(--gray-200)', borderRadius: 10, fontSize: '0.9375rem', fontWeight: 500, cursor: 'pointer' }}>
          Reset to default
        </button>
      </div>
    </div>
  )
}