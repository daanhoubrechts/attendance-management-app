-- Make yourself a docent for testing
-- Replace 'your@email.com' with your actual email address

UPDATE profiles 
SET role = 'docent' 
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'your@email.com'
);

-- Check if it worked
SELECT 
  p.id, 
  p.first_name, 
  p.last_name, 
  u.email, 
  p.role 
FROM profiles p
JOIN auth.users u ON p.id = u.id
WHERE u.email = 'your@email.com';
