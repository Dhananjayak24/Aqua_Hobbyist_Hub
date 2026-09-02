-- ============================================================================
-- CONFIGURE PLATFORM SUPER ADMIN (Dakshith - dkulal26@gmail.com)
-- ============================================================================

-- 1. Remove old default placeholder admin record
DELETE FROM public.users WHERE email = 'admin@aquakudla.com';

-- 2. Insert or promote Dakshith to SUPER ADMIN in public.users
INSERT INTO public.users (
  id,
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
ON CONFLICT (id) DO UPDATE SET
  name = 'Dakshith',
  phone = '7795271948',
  email = 'dkulal26@gmail.com',
  role = 'ADMIN',
  status = 'ACTIVE',
  updated_at = NOW();

-- Also ensure any user with email dkulal26@gmail.com is set to ADMIN
UPDATE public.users
SET role = 'ADMIN', status = 'ACTIVE', name = 'Dakshith', phone = '7795271948', updated_at = NOW()
WHERE LOWER(email) = 'dkulal26@gmail.com';
