-- ============================================================================
-- CONFIGURE PLATFORM SUPER ADMIN (Dakshith - dkulal26@gmail.com)
-- ============================================================================

-- 1. Remove old default placeholder admin record if present
DELETE FROM public.users WHERE email = 'admin@aquakudla.com' OR legacy_id = 'usr_admin_001';

-- 2. Insert or update Dakshith as SUPER ADMIN in public.users
INSERT INTO public.users (
  id,
  legacy_id,
  role,
  name,
  phone,
  phone_verified,
  email,
  email_verified,
  status,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'usr_admin_001',
  'ADMIN',
  'Dakshith',
  '7795271948',
  true,
  'dkulal26@gmail.com',
  true,
  'ACTIVE',
  NOW(),
  NOW()
)
ON CONFLICT (email) DO UPDATE SET
  name = 'Dakshith',
  phone = '7795271948',
  role = 'ADMIN',
  status = 'ACTIVE',
  email_verified = true,
  phone_verified = true,
  updated_at = NOW();

-- 3. Ensure any existing record with dkulal26@gmail.com is promoted to ADMIN
UPDATE public.users
SET role = 'ADMIN', status = 'ACTIVE', name = 'Dakshith', phone = '7795271948', email_verified = true, updated_at = NOW()
WHERE LOWER(email) = 'dkulal26@gmail.com';
