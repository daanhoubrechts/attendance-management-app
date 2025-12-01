-- ====================================
-- QUICK TEST: Create fake check-ins
-- ====================================
-- Dit script maakt test check-ins voor test@test.be
-- Zo kun je direct de calendar functionaliteit testen

-- Eerst: vind de user ID van test@test.be
SELECT u.id, u.email, p.first_name 
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
WHERE u.email = 'test@test.be';

-- Dan: voeg test check-ins toe
INSERT INTO attendances (student_id, classroom_id, status, check_in_time, check_out_time)
SELECT 
  u.id AS student_id,
  c.id AS classroom_id,
  'checked_out' AS status,
  check_in,
  check_out
FROM auth.users u
CROSS JOIN (
  SELECT 
    id,
    name,
    ROW_NUMBER() OVER (ORDER BY name) as rn
  FROM classrooms
) c
CROSS JOIN (VALUES
  -- Check-in vandaag in B01
  (NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour', 1),
  -- Check-in gisteren in B02
  (NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' + INTERVAL '2 hours', 2),
  -- Check-in 2 dagen geleden in B03
  (NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days' + INTERVAL '3 hours', 3)
) AS times(check_in, check_out, classroom_num)
WHERE u.email = 'test@test.be'
  AND c.rn = times.classroom_num;

-- Verifieer je check-ins:
SELECT 
  p.first_name,
  p.last_name,
  c.name AS lokaal,
  a.check_in_time,
  a.check_out_time,
  a.status
FROM attendances a
JOIN profiles p ON a.student_id = p.id
JOIN classrooms c ON a.classroom_id = c.id
JOIN auth.users u ON p.id = u.id
WHERE u.email = 'test@test.be'
ORDER BY a.check_in_time DESC;
