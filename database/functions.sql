-- Database Functions

-- Calculate Student Attendance Percentage
CREATE OR REPLACE FUNCTION calculate_student_attendance(student_uuid UUID)
RETURNS TABLE(
  overall_percentage NUMERIC,
  subject_count INTEGER,
  total_classes INTEGER,
  present_count INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ROUND(CAST(COUNT(CASE WHEN status = 'present' THEN 1 END) AS NUMERIC) * 100.0 / NULLIF(COUNT(*), 0), 2),
    COUNT(DISTINCT subject_id)::INTEGER,
    COUNT(*)::INTEGER,
    COUNT(CASE WHEN status = 'present' THEN 1 END)::INTEGER
  FROM public.attendance_records
  WHERE student_id = student_uuid;
END;
$$ LANGUAGE plpgsql;

-- Calculate Subject Attendance
CREATE OR REPLACE FUNCTION calculate_subject_attendance(student_uuid UUID, subject_uuid UUID)
RETURNS TABLE(
  percentage NUMERIC,
  total_classes INTEGER,
  present_count INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ROUND(CAST(COUNT(CASE WHEN status = 'present' THEN 1 END) AS NUMERIC) * 100.0 / NULLIF(COUNT(*), 0), 2),
    COUNT(*)::INTEGER,
    COUNT(CASE WHEN status = 'present' THEN 1 END)::INTEGER
  FROM public.attendance_records
  WHERE student_id = student_uuid AND subject_id = subject_uuid;
END;
$$ LANGUAGE plpgsql;

-- Generate Alert if Attendance Low
CREATE OR REPLACE FUNCTION check_and_create_alert()
RETURNS TRIGGER AS $$
DECLARE
  overall_pct NUMERIC;
  subject_pct NUMERIC;
BEGIN
  -- Calculate overall percentage
  SELECT percentage INTO overall_pct
  FROM calculate_student_attendance(NEW.student_id)
  LIMIT 1;
  
  -- Calculate subject percentage
  SELECT percentage INTO subject_pct
  FROM calculate_subject_attendance(NEW.student_id, NEW.subject_id)
  LIMIT 1;
  
  -- Create alert if below threshold
  IF overall_pct < 85 THEN
    INSERT INTO public.alert_logs (student_id, alert_type, percentage, message)
    VALUES (NEW.student_id, 'danger', overall_pct, 'Overall attendance below 85%')
    ON CONFLICT DO NOTHING;
  END IF;
  
  IF subject_pct < 80 THEN
    INSERT INTO public.alert_logs (student_id, subject_id, alert_type, percentage, message)
    VALUES (NEW.student_id, NEW.subject_id, 'warning', subject_pct, 'Subject attendance below 80%')
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for automatic alert generation
CREATE TRIGGER trigger_check_attendance
AFTER INSERT ON public.attendance_records
FOR EACH ROW
EXECUTE FUNCTION check_and_create_alert();
