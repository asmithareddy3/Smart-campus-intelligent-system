export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US')
}

export function formatDateTime(date) {
  return new Date(date).toLocaleString('en-US')
}

export function getDaysInRange(startDate, endDate) {
  const days = []
  let current = new Date(startDate)
  while (current <= new Date(endDate)) {
    days.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }
  return days
}
