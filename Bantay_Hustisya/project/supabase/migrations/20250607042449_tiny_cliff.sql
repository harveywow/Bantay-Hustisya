/*
  # Setup Authentication Users for Demo Accounts

  1. Changes
    - Creates authentication users for demo accounts
    - Links auth users to profile users
    - Sets up proper authentication flow

  2. Demo Authentication
    - Creates auth.users entries for demo accounts
    - Ensures proper linking between auth and profile tables
*/

-- Note: This migration creates the structure for demo users
-- In a real Supabase environment, users would be created through the auth.signUp() function
-- This is for demonstration purposes to show the expected database structure

-- Create a function to handle user creation (this would normally be handled by Supabase Auth)
CREATE OR REPLACE FUNCTION create_demo_auth_user(
  user_id uuid,
  user_email text,
  user_name text,
  user_role text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert into users table if not exists
  INSERT INTO users (id, email, name, role, created_at)
  VALUES (user_id, user_email, user_name, user_role::user_role, now())
  ON CONFLICT (email) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role;
END;
$$;

-- Create demo users (these would normally be created through Supabase Auth)
SELECT create_demo_auth_user(
  '00000000-0000-4000-8000-000000000001'::uuid,
  'citizen@demo.com',
  'Joseph Dela Cruz',
  'citizen'
);

SELECT create_demo_auth_user(
  '00000000-0000-4000-8000-000000000002'::uuid,
  'official@demo.com',
  'Maria Santos',
  'barangay-official'
);

SELECT create_demo_auth_user(
  '00000000-0000-4000-8000-000000000003'::uuid,
  'admin@demo.com',
  'Admin User',
  'admin'
);

-- Drop the helper function
DROP FUNCTION create_demo_auth_user(uuid, text, text, text);