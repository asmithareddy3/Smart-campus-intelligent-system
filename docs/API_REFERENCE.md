# API Reference

## Authentication

### Sign Up
```javascript
const { data, error } = await supabase.auth.signUp({
  email: 'student@campus.com',
  password: 'password123',
  options: {
    data: { role: 'student' }
  }
})
```

### Sign In
```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'student@campus.com',
  password: 'password123'
})
```

### Sign Out
```javascript
const { error } = await supabase.auth.signOut()
```

## Database Queries

### Get Student Attendance
```javascript
const { data, error } = await supabase
  .from('attendance_records')
  .select('*')
  .eq('student_id', studentId)
  .gte('date', startDate)
```

### Mark Attendance
```javascript
const { data, error } = await supabase
  .from('attendance_records')
  .insert([
    {
      student_id: id,
      subject_id: subjectId,
      date: new Date(),
      status: 'present'
    }
  ])
```

### Get Subject Report
```javascript
const { data, error } = await supabase
  .from('attendance_records')
  .select('*')
  .eq('subject_id', subjectId)
  .eq('date', date)
```

### Create Alert
```javascript
const { data, error } = await supabase
  .from('alert_logs')
  .insert([
    {
      student_id: studentId,
      subject_id: subjectId,
      alert_type: 'warning',
      percentage: 78,
      message: 'Attendance below 80%'
    }
  ])
```

## Real-time Subscriptions

### Listen to Attendance Updates
```javascript
supabase
  .channel('attendance-changes')
  .on(
    'postgres_changes',
    { 
      event: 'INSERT',
      schema: 'public',
      table: 'attendance_records',
      filter: `student_id=eq.${studentId}`
    },
    (payload) => {
      console.log('New attendance:', payload.new)
    }
  )
  .subscribe()
```

## Error Handling

```javascript
try {
  const { data, error } = await supabase
    .from('students')
    .select('*')
  
  if (error) throw error
  
  // Process data
} catch (error) {
  console.error('Error:', error.message)
}
```

## Common Patterns

### Query with Filters
```javascript
let query = supabase.from('attendance_records').select('*')

if (startDate) {
  query = query.gte('date', startDate)
}

if (endDate) {
  query = query.lte('date', endDate)
}

const { data, error } = await query
```

### Batch Insert
```javascript
const records = [
  { student_id: 1, subject_id: 1, date: today, status: 'present' },
  { student_id: 2, subject_id: 1, date: today, status: 'absent' },
]

const { data, error } = await supabase
  .from('attendance_records')
  .insert(records)
```

### Update Data
```javascript
const { data, error } = await supabase
  .from('students')
  .update({ email: 'newemail@campus.com' })
  .eq('id', studentId)
```

### Delete Data
```javascript
const { error } = await supabase
  .from('alert_logs')
  .delete()
  .eq('id', alertId)
```
