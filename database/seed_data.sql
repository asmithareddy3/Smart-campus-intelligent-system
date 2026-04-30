-- Seed dummy data for testing

-- Insert test users (these should be created via Supabase Auth UI)
-- For testing, use:
-- admin@campus.com / password123
-- faculty@campus.com / password123
-- student@campus.com / password123

-- Insert faculty
INSERT INTO public.faculty (name, email, department)
VALUES 
  ('Dr. John Smith', 'john@campus.com', 'Computer Science'),
  ('Prof. Sarah Johnson', 'sarah@campus.com', 'Mathematics');

-- Insert subjects
INSERT INTO public.subjects (name, faculty_id, classes_per_week)
SELECT 'Data Structures', id, 3 FROM public.faculty WHERE email = 'john@campus.com'
UNION ALL
SELECT 'Web Development', id, 4 FROM public.faculty WHERE email = 'john@campus.com'
UNION ALL
SELECT 'Calculus', id, 3 FROM public.faculty WHERE email = 'sarah@campus.com';

-- Insert sample attendance (run after inserting students)
-- This would be done programmatically
