import { RISK_LEVELS } from './constants'

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export function formatDateTime(date) {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export function calculatePercentage(present, total) {
  if (!total) return 0
  return Math.round((present / total) * 100)
}

export function getRiskLevel(pct) {
  if (pct >= 90) return RISK_LEVELS.SAFE
  if (pct >= 85) return RISK_LEVELS.WARNING
  return RISK_LEVELS.CRITICAL
}

export function getRiskLabel(pct) {
  if (pct >= 90) return 'Safe'
  if (pct >= 85) return 'Warning'
  return 'Critical'
}

export function getRiskColor(pct) {
  if (pct >= 90) return { bg: '#DEF7EC', text: '#03543F' }
  if (pct >= 85) return { bg: '#FDF6B2', text: '#92400E' }
  return { bg: '#FDE8E8', text: '#9B1C1C' }
}

/** How many more classes a student can miss while staying above threshold */
export function safeClassesToMiss(present, total, threshold = 0.85) {
  const required = Math.ceil(total * threshold)
  const canMiss = present - required
  return Math.max(0, canMiss)
}

/** How many classes needed to reach threshold */
export function classesNeededToReach(present, total, threshold = 0.85) {
  let extra = 0
  while (calculatePercentage(present, total + extra) < threshold * 100) {
    extra++
    present++ // attend all upcoming
  }
  return extra
}

export function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}