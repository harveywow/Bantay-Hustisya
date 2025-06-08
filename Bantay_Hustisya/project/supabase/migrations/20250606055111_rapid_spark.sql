/*
  # Fix User Authentication Policies

  1. Changes
    - Add policies to allow users to be created during registration
    - Allow users to read their own profile data
    - Allow admins to manage all user data

  2. Security
    - Enable RLS on users table
    - Restrict access based on user authentication
*/

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Admin can read all users" ON users;

-- Allow users to be created during registration
CREATE POLICY "Enable user registration"
  ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Allow users to read their own data
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Allow users to update their own data
CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow admins to manage all user data
CREATE POLICY "Admins can manage all users"
  ON users
  FOR ALL
  USING (auth.jwt()->>'role' = 'admin');