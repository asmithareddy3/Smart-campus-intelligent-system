import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const SLOTS = [
  { label: '9:00 – 10:00',  start: '09:00', end: '10:00' },
  { label: '10:00 – 11:00', start: '10:00', end: '11:00' },
  { label: 'BREAK',         start: null,    end: null     },
  { label: '12:15 – 1:15',  start: '12:15', end: '13:15' },
  { label: '1:15 – 2:15',   start: '13:15', end: '14:15' },
  { label: '2:15 – 3:15',   start: '14:15', end: '15:15' },
]

const SUBJECT_COLORS = [
  { bg: '#EEEDFE', text: '#3C3489', border: '#AFA9EC' },
  { bg: '#E1F5EE', text: '#085041', border: '#5DCAA5' },
  { bg: '#FAEEDA', text: '#633806', border: '#EF9F27' },
  { bg: '#FAECE7', text: '#712B13', border: '#F0997B' },
  { bg: '#E6F1FB', text: '#0C447C', border: '#85B7EB' },
  { bg: '#EAF3DE', text: '#27500A', border: '#97C459' },
]
const CBCS_COLOR = { bg: '#F3F0FF', text: '#3C3489', border: '#7F77DD' }

const CBCS_CODES = ['SCSB4010', 'SCSB4013', 'SCSB4005']

function generateTimetable(regularSubjects, cbcsGroup) {
  const grid = {}
  DAYS.forEach(d => {
    grid[d] = {}
    SLOTS.forEach(s => { if (s.start) grid[d][s.start] = null })
  })

  // Place CBCS group as one block — pick a random slot, same slot all week (3x/week)
  if (cbcsGroup) {
    const cbcsDays = [...DAYS].sort(() => Math.random() - 0.5).slice(0, cbcsGroup.classes_per_week || 3)
    const availableSlots = SLOTS.filter(s => s.start)
    const cbcsSlot = availableSlots[Math.floor(Math.random() * availableSlots.length)]
    cbcsDays.forEach(day => {
      grid[day][cbcsSlot.start] = { __cbcs: true, subjects: cbcsGroup.subjects, slot: cbcsSlot }
    })
  }

  // Distribute regular subjects
  const expanded = []
  regularSubjects.forEach(sub => {
    for (let i = 0; i < (sub.classes_per_week || 2); i++) expanded.push(sub)
  })
  expanded.sort(() => Math.random() - 0.5)

  const usedFaculty = {}
  DAYS.forEach(d => { usedFaculty[d] = {} })

  for (const sub of expanded) {
    let placed = false
    const dayOrder = [...DAYS].sort(() => Math.random() - 0.5)
    for (const day of dayOrder) {
      if (placed) break
      const slotOrder = SLOTS.filter(s => s.start).sort(() => Math.random() - 0.5)
      for (const slot of slotOrder) {
        if (placed) break
        if (grid[day][slot.start] !== null) continue
        if (usedFaculty[day][slot.start]?.includes(sub.faculty_id)) continue
        const dayCount = Object.values(grid[day]).filter(v => v && !v.__cbcs && v.id === sub.id).length
        if (dayCount > 0) continue
        grid[day][slot.start] = sub
        if (!usedFaculty[day][slot.start]) usedFaculty[day][slot.start] = []
        usedFaculty[day][slot.start].push(sub.faculty_id)
        placed = true
      }
    }
  }
  return grid
}

function detectClashes(grid, subjects) {
  const clashes = []
  DAYS.forEach(day => {
    SLOTS.filter(s => s.start).forEach(slot => {
      const cell = grid[day]?.[slot.start]
      if (!cell || cell.__cbcs) return
      DAYS.forEach(otherDay => {
        if (otherDay === day) return
        const other = grid[otherDay]?.[slot.start]
        if (other && !other.__cbcs && other.faculty_id === cell.faculty_id && other.id !== cell.id) {
          const exists = clashes.find(c => c.day === day && c.slot === slot.start && c.subjectId === cell.id)
          if (!exists) clashes.push({ day, slot: slot.start, subjectId: cell.id })
        }
      })
    })
  })
  return clashes
}

export default function TimetableGenerator() {
  const [classes,       setClasses]       = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [subjects,      setSubjects]      = useState([])
  const [faculty,       setFaculty]       = useState([])
  const [rooms,         setRooms]         = useState([])
  const [grid,          setGrid]          = useState(null)
  const [clashes,       setClashes]       = useState([])
  const [colorMap,      setColorMap]      = useState({})
  const [loading,       setLoading]       = useState(false)
  const [saving,        setSaving]        = useState(false)
  const [saved,         setSaved]         = useState(false)
  const [error,         setError]         = useState('')
  const [editCell,      setEditCell]      = useState(null)

  useEffect(() => {
    async function load() {
      const [{ data: cls }, { data: fac }, { data: rm }] = await Promise.all([
        supabase.from('classes').select('id, name, section, semester, academic_year'),
        supabase.from('faculty').select('id, name'),
        supabase.from('rooms').select('id, number, type'),
      ])
      setClasses(cls ?? [])
      setFaculty(fac ?? [])
      setRooms(rm ?? [])
      if (cls?.length) setSelectedClass(cls[0].id)
    }
    load()
  }, [])

  useEffect(() => {
    if (!selectedClass) return
    async function loadSubjects() {
      setLoading(true)
      const { data } = await supabase
        .from('subjects')
        .select('id, name, code, classes_per_week, faculty_id')
        .eq('class_id', selectedClass)
      const enriched = (data ?? []).map(s => ({
        ...s,
        faculty: faculty.find(f => f.id === s.faculty_id) ?? null,
      }))
      setSubjects(enriched)
      const map = {}
      enriched.filter(s => !CBCS_CODES.includes(s.code)).forEach((s, i) => {
        map[s.id] = SUBJECT_COLORS[i % SUBJECT_COLORS.length]
      })
      setColorMap(map)
      setGrid(null)
      setClashes([])
      setLoading(false)
    }
    loadSubjects()
  }, [selectedClass, faculty])

  const cbcsSubjects    = subjects.filter(s => CBCS_CODES.includes(s.code))
  const regularSubjects = subjects.filter(s => !CBCS_CODES.includes(s.code))

  const cbcsGroup = cbcsSubjects.length > 0 ? {
    subjects: cbcsSubjects,
    classes_per_week: 3,
  } : null

  const handleGenerate = useCallback(() => {
    if (!subjects.length) { setError('No subjects found for this class.'); return }
    setError('')
    setSaved(false)
    const newGrid = generateTimetable(regularSubjects, cbcsGroup)
    setGrid(newGrid)
    setClashes(detectClashes(newGrid, regularSubjects))
  }, [subjects, regularSubjects, cbcsGroup])

  const handleCellClick = (day, slotStart) => {
    if (!grid) return
    const cell = grid[day]?.[slotStart]
    if (cell?.__cbcs) return
    setEditCell({ day, slotStart })
  }

  const handleReassign = (subjectId) => {
    if (!editCell) return
    const { day, slotStart } = editCell
    const sub = subjectId ? regularSubjects.find(s => s.id === subjectId) : null
    const newGrid = { ...grid, [day]: { ...grid[day], [slotStart]: sub ?? null } }
    setGrid(newGrid)
    setClashes(detectClashes(newGrid, regularSubjects))
    setEditCell(null)
    setSaved(false)
  }

  const handlePublish = async () => {
    if (!grid || !selectedClass) return
    setSaving(true)
    setError('')
    try {
      await supabase.from('timetable_slots').delete().eq('class_id', selectedClass)
      const defaultRoom  = rooms.find(r => r.type === 'theory')?.id ?? null
      const rows = []
      DAYS.forEach(day => {
        SLOTS.filter(s => s.start).forEach(slot => {
          const cell = grid[day]?.[slot.start]
          if (!cell) return
          if (cell.__cbcs) {
            cell.subjects.forEach(sub => {
              rows.push({ class_id: selectedClass, subject_id: sub.id, faculty_id: sub.faculty_id, room_id: defaultRoom, day, start_time: slot.start, end_time: slot.end, is_cbcs: true })
            })
          } else {
            rows.push({ class_id: selectedClass, subject_id: cell.id, faculty_id: cell.faculty_id, room_id: defaultRoom, day, start_time: slot.start, end_time: slot.end, is_cbcs: false })
          }
        })
      })
      const { error: insErr } = await supabase.from('timetable_slots').insert(rows)
      if (insErr) throw insErr
      await supabase.from('classes').update({ is_published: true }).eq('id', selectedClass)
      setSaved(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const selectedClassObj = classes.find(c => c.id === selectedClass)
  const unassigned = grid
    ? DAYS.flatMap(d => SLOTS.filter(s => s.start).map(s => grid[d]?.[s.start])).filter(v => v === null).length
    : 0

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Timetable Generator</h1>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>
            {selectedClassObj ? `${selectedClassObj.name} · Section ${selectedClassObj.section} · Sem ${selectedClassObj.semester}` : 'Select a class to begin'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {grid && <>
            {saved && <span style={{ fontSize: '0.8125rem', color: '#059669', fontWeight: 600 }}>✓ Published</span>}
            <button onClick={handleGenerate}
              style={{ padding: '8px 16px', borderRadius: 8, border: '1.5px solid var(--gray-200)', background: 'white', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}>
              Regenerate
            </button>
            <button onClick={handlePublish} disabled={saving || clashes.length > 0}
              style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: clashes.length > 0 ? 'var(--gray-300)' : '#534AB7', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: clashes.length > 0 ? 'not-allowed' : 'pointer' }}>
              {saving ? 'Publishing...' : clashes.length > 0 ? 'Fix clashes to publish' : 'Publish timetable'}
            </button>
          </>}
        </div>
      </div>

      {/* Controls */}
      <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '1.25rem 1.5rem', marginBottom: 16, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 5 }}>Class</div>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid var(--gray-200)', fontSize: '0.875rem', minWidth: 260, background: 'white', color: 'var(--gray-800)' }}>
            {classes.length === 0 && <option>No classes found</option>}
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} · {c.section} · Sem {c.semester} · {c.academic_year}</option>)}
          </select>
        </div>
        <button onClick={handleGenerate} disabled={loading || !subjects.length}
          style={{ padding: '9px 22px', borderRadius: 8, border: 'none', background: '#534AB7', color: 'white', fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer' }}>
          Generate timetable
        </button>
      </div>

      {/* Stats */}
      {grid && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Subjects',     value: regularSubjects.length, color: '#534AB7' },
            { label: 'CBCS Electives', value: cbcsSubjects.length,  color: '#7F77DD' },
            { label: 'Clashes',      value: clashes.length,         color: clashes.length ? '#DC2626' : '#059669' },
            { label: 'Unassigned',   value: unassigned,             color: unassigned ? '#D97706' : '#059669' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 12, padding: '1rem 1.25rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {clashes.length > 0 && (
        <div style={{ background: '#FDE8E8', border: '1px solid #F09595', borderRadius: 10, padding: '10px 16px', marginBottom: 14, fontSize: '0.875rem', color: '#9B1C1C' }}>
          <span style={{ fontWeight: 600 }}>⚠ {clashes.length} clash{clashes.length > 1 ? 'es' : ''} detected</span>
          <span style={{ color: '#C81E1E' }}> — click the red-bordered slot to reassign</span>
        </div>
      )}
      {error && <div style={{ background: '#FDE8E8', borderRadius: 10, padding: '10px 16px', marginBottom: 14, fontSize: '0.875rem', color: '#9B1C1C' }}>⚠ {error}</div>}
      {loading && <LoadingSpinner />}

      {/* Main panel */}
      {grid && !loading && (
        <div style={{ display: 'flex', gap: 14 }}>

          {/* Subject panel */}
          <div style={{ width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                {editCell ? 'Select to reassign' : 'Subjects'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {editCell && (
                  <div onClick={() => handleReassign(null)}
                    style={{ padding: '7px 10px', borderRadius: 7, border: '1.5px dashed var(--gray-300)', fontSize: '0.8125rem', color: 'var(--gray-500)', cursor: 'pointer', textAlign: 'center' }}>
                    Clear slot
                  </div>
                )}

                {/* Regular subjects */}
                {regularSubjects.map(s => {
                  const c = colorMap[s.id] ?? SUBJECT_COLORS[0]
                  return (
                    <div key={s.id} onClick={() => editCell ? handleReassign(s.id) : null}
                      style={{ padding: '7px 10px', borderRadius: 7, background: c.bg, border: `1.5px solid ${c.border}`, cursor: editCell ? 'pointer' : 'default' }}
                      onMouseEnter={e => { if (editCell) e.currentTarget.style.opacity = '0.75' }}
                      onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
                    >
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: c.text }}>{s.name}</div>
                      <div style={{ fontSize: '0.7rem', color: c.text, opacity: 0.75, marginTop: 2 }}>{s.faculty?.name ?? '—'}</div>
                      <div style={{ fontSize: '0.7rem', color: c.text, opacity: 0.6, marginTop: 1 }}>{s.classes_per_week}x/week</div>
                    </div>
                  )
                })}

                {/* CBCS merged card */}
                {cbcsSubjects.length > 0 && (
                  <div style={{ padding: '8px 10px', borderRadius: 7, background: CBCS_COLOR.bg, border: `1.5px solid ${CBCS_COLOR.border}` }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: CBCS_COLOR.text, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>CBCS Electives</div>
                    {cbcsSubjects.map((s, i) => (
                      <div key={s.id} style={{ marginBottom: i < cbcsSubjects.length - 1 ? 6 : 0, paddingBottom: i < cbcsSubjects.length - 1 ? 6 : 0, borderBottom: i < cbcsSubjects.length - 1 ? `1px solid ${CBCS_COLOR.border}` : 'none' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: CBCS_COLOR.text }}>{s.code}</div>
                        <div style={{ fontSize: '0.7rem', color: CBCS_COLOR.text, opacity: 0.8 }}>{s.name}</div>
                        <div style={{ fontSize: '0.65rem', color: CBCS_COLOR.text, opacity: 0.65, marginTop: 1 }}>{s.faculty?.name ?? '—'}</div>
                      </div>
                    ))}
                    <div style={{ fontSize: '0.65rem', color: CBCS_COLOR.text, opacity: 0.6, marginTop: 6 }}>Same slot · 3x/week · parallel rooms</div>
                  </div>
                )}
              </div>
            </div>
            {editCell && (
              <button onClick={() => setEditCell(null)}
                style={{ padding: '8px', borderRadius: 8, border: '1.5px solid var(--gray-200)', background: 'white', fontSize: '0.8125rem', color: 'var(--gray-600)', cursor: 'pointer' }}>
                Cancel
              </button>
            )}
          </div>

          {/* Grid */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, overflow: 'hidden', minWidth: 600 }}>
              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(5,1fr)', background: 'var(--gray-50)', borderBottom: '2px solid var(--gray-100)' }}>
                <div style={{ padding: '10px 8px' }} />
                {DAYS.map(d => (
                  <div key={d} style={{ padding: '10px 8px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.05em', borderLeft: '1px solid var(--gray-100)' }}>
                    {d.slice(0, 3)}
                  </div>
                ))}
              </div>

              {/* Rows */}
              {SLOTS.map((slot, si) => {
                const isBreak = !slot.start
                return (
                  <div key={si} style={{ display: 'grid', gridTemplateColumns: '80px repeat(5,1fr)', borderTop: '1px solid var(--gray-100)', background: isBreak ? 'var(--gray-50)' : 'white' }}>
                    <div style={{ padding: '8px 6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', color: 'var(--gray-400)', textAlign: 'center', lineHeight: 1.4, borderRight: '1px solid var(--gray-100)' }}>
                      {isBreak ? 'Lunch' : slot.label.replace(' – ', '\n')}
                    </div>
                    {DAYS.map(day => {
                      if (isBreak) return <div key={day} style={{ borderLeft: '1px solid var(--gray-100)', background: 'var(--gray-50)' }} />
                      const cell = grid[day]?.[slot.start]
                      const isEditing = editCell?.day === day && editCell?.slotStart === slot.start

                      // CBCS merged cell
                      if (cell?.__cbcs) {
                        return (
                          <div key={day} style={{ borderLeft: '1px solid var(--gray-100)', padding: 4, minHeight: 68 }}>
                            <div style={{ borderRadius: 6, padding: '5px 7px', height: '100%', background: CBCS_COLOR.bg, border: `1.5px solid ${CBCS_COLOR.border}` }}>
                              <div style={{ fontSize: '0.6rem', fontWeight: 700, color: CBCS_COLOR.text, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>CBCS</div>
                              {cell.subjects.map((s, i) => (
                                <div key={s.id} style={{ fontSize: '0.6rem', color: CBCS_COLOR.text, opacity: 0.85, lineHeight: 1.3 }}>
                                  {s.code}{i < cell.subjects.length - 1 ? ' ·' : ''}
                                </div>
                              ))}
                              <div style={{ fontSize: '0.6rem', color: CBCS_COLOR.text, opacity: 0.55, marginTop: 2 }}>parallel rooms</div>
                            </div>
                          </div>
                        )
                      }

                      // Regular cell
                      const c = cell ? (colorMap[cell.id] ?? SUBJECT_COLORS[0]) : null
                      const isClash = clashes.some(cl => cl.day === day && cl.slot === slot.start)
                      return (
                        <div key={day}
                          onClick={() => handleCellClick(day, slot.start)}
                          style={{ borderLeft: '1px solid var(--gray-100)', padding: 4, minHeight: 58, cursor: 'pointer', background: isEditing ? '#F5F3FF' : 'white', transition: 'background 0.15s' }}
                          onMouseEnter={e => { if (!isEditing) e.currentTarget.style.background = 'var(--gray-50)' }}
                          onMouseLeave={e => { if (!isEditing) e.currentTarget.style.background = 'white' }}
                        >
                          {cell ? (
                            <div style={{ borderRadius: 6, padding: '5px 7px', height: '100%', background: c.bg, border: `1.5px solid ${isClash ? '#E24B4A' : c.border}`, position: 'relative' }}>
                              {isClash && <div style={{ position: 'absolute', top: 3, right: 3, width: 7, height: 7, borderRadius: '50%', background: '#E24B4A' }} />}
                              <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: c.text, lineHeight: 1.3 }}>{cell.name}</div>
                              <div style={{ fontSize: '0.625rem', color: c.text, opacity: 0.75, marginTop: 2 }}>{cell.faculty?.name ?? '—'}</div>
                            </div>
                          ) : (
                            <div style={{ borderRadius: 6, height: '100%', border: '1.5px dashed var(--gray-200)', minHeight: 48 }} />
                          )}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
              {regularSubjects.map(s => {
                const c = colorMap[s.id] ?? SUBJECT_COLORS[0]
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--gray-600)' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: c.bg, border: `1.5px solid ${c.border}` }} />
                    {s.code}
                  </div>
                )
              })}
              {cbcsSubjects.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: CBCS_COLOR.text }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: CBCS_COLOR.bg, border: `1.5px solid ${CBCS_COLOR.border}` }} />
                  CBCS ({cbcsSubjects.map(s => s.code).join(' · ')})
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--gray-600)' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#E24B4A' }} />
                Clash
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!grid && !loading && (
        <div style={{ background: 'white', border: '1px solid var(--gray-200)', borderRadius: 14, padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>📅</div>
          <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--gray-800)', marginBottom: 8 }}>No timetable generated yet</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: 20 }}>Select a class and click Generate timetable</div>
          <button onClick={handleGenerate} disabled={!subjects.length}
            style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: '#534AB7', color: 'white', fontSize: '0.9375rem', fontWeight: 600, cursor: 'pointer' }}>
            Generate timetable
          </button>
        </div>
      )}
    </div>
  )
}