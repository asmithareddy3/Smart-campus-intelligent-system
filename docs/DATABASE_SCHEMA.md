# Database Schema

## Tables

### users (managed by Supabase Auth)
- id: uuid (primary key)
- email: text
- role: text (admin, faculty, student)
- created_at: timestamp

### students
- id: uuid (primary key)
- user_id: uuid (foreign key to auth.users)
- registration_number: text (unique)
- name: text
- email: text
- class_id: uuid
- created_at: timestamp

### faculty
- id: uuid (primary key)
- user_id: uuid (foreign key to auth.users)
- name: text
- email: text
- department: text
- created_at: timestamp

### subjects
- id: uuid (primary key)
- name: text
- faculty_id: uuid
- class_id: uuid
- classes_per_week: integer
- created_at: timestamp

### attendance_records
- id: uuid (primary key)
- student_id: uuid (foreign key)
- subject_id: uuid (foreign key)
- date: date
- status: text (present/absent)
- created_at: timestamp

### alert_logs
- id: uuid (primary key)
- student_id: uuid (foreign key)
- subject_id: uuid (foreign key)
- alert_type: text
- percentage: numeric
- message: text
- sent_at: timestamp
- created_at: timestamp
