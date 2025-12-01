-- ====================================
-- ATTENDANCE APP DATABASE SCHEMA
-- ====================================

-- 1. Add role to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student' 
CHECK (role IN ('student', 'docent'));

-- 2. Create classrooms table
CREATE TABLE IF NOT EXISTS classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- 'B01', 'B02', 'B03'
  qr_code TEXT NOT NULL UNIQUE, -- QR code content (random UUID)
  location_lat DECIMAL(10, 8), -- GPS latitude for location verification
  location_lng DECIMAL(11, 8), -- GPS longitude
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Create attendances table
CREATE TABLE IF NOT EXISTS attendances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  check_in_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  check_out_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'checked_in' CHECK (status IN ('checked_in', 'checked_out', 'absent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_attendances_student_id ON attendances(student_id);
CREATE INDEX IF NOT EXISTS idx_attendances_classroom_id ON attendances(classroom_id);
CREATE INDEX IF NOT EXISTS idx_attendances_check_in_time ON attendances(check_in_time);
CREATE INDEX IF NOT EXISTS idx_attendances_status ON attendances(status);

-- 5. Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Create trigger for attendances updated_at
DROP TRIGGER IF EXISTS update_attendances_updated_at ON attendances;
CREATE TRIGGER update_attendances_updated_at
  BEFORE UPDATE ON attendances
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. Insert default classrooms (B01, B02, B03)
INSERT INTO classrooms (name, qr_code, location_lat, location_lng)
VALUES 
  ('B01', 'b01-' || gen_random_uuid()::text, 51.0341, 3.7141), -- Artevelde Hogeschool Gent coordinates
  ('B02', 'b02-' || gen_random_uuid()::text, 51.0341, 3.7141),
  ('B03', 'b03-' || gen_random_uuid()::text, 51.0341, 3.7141)
ON CONFLICT (name) DO NOTHING;

-- 8. Enable Row Level Security (RLS)
ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies for classrooms
-- Everyone can read classrooms
CREATE POLICY "Anyone can view classrooms" 
  ON classrooms FOR SELECT 
  USING (true);

-- Only authenticated users can view their own attendances
CREATE POLICY "Students can view their own attendances" 
  ON attendances FOR SELECT 
  USING (auth.uid() = student_id);

-- Docents can view all attendances
CREATE POLICY "Docents can view all attendances" 
  ON attendances FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'docent'
    )
  );

-- Students can insert their own attendances
CREATE POLICY "Students can create their own attendances" 
  ON attendances FOR INSERT 
  WITH CHECK (auth.uid() = student_id);

-- Students can update their own attendances (for check-out)
CREATE POLICY "Students can update their own attendances" 
  ON attendances FOR UPDATE 
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Docents can update any attendance (mark as absent)
CREATE POLICY "Docents can update any attendance" 
  ON attendances FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'docent'
    )
  );

-- 10. Create view for easy querying
CREATE OR REPLACE VIEW attendance_details AS
SELECT 
  a.id,
  a.student_id,
  p.first_name,
  p.last_name,
  p.role,
  a.classroom_id,
  c.name as classroom_name,
  a.check_in_time,
  a.check_out_time,
  a.status,
  a.created_at,
  a.updated_at,
  EXTRACT(EPOCH FROM (COALESCE(a.check_out_time, NOW()) - a.check_in_time)) / 3600 as duration_hours
FROM attendances a
JOIN profiles p ON a.student_id = p.id
JOIN classrooms c ON a.classroom_id = c.id;

-- 11. Grant access to the view
GRANT SELECT ON attendance_details TO authenticated;

COMMENT ON TABLE classrooms IS 'Stores classroom information with QR codes';
COMMENT ON TABLE attendances IS 'Tracks student check-ins and check-outs';
COMMENT ON COLUMN profiles.role IS 'User role: student (default) or docent';
COMMENT ON COLUMN classrooms.qr_code IS 'Unique QR code content for scanning';
COMMENT ON COLUMN attendances.status IS 'Attendance status: checked_in, checked_out, or absent';
