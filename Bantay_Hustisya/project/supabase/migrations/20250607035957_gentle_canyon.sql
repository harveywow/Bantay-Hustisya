/*
  # Disable Row Level Security for all tables

  1. Changes
    - Disable RLS on all tables in the database
    - Drop all existing RLS policies
    - Allow direct access to all tables without policy restrictions

  2. Security
    - Removes all RLS restrictions
    - Tables will be accessible based on standard PostgreSQL permissions
*/

-- Disable RLS on all tables
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE legal_aid_locations DISABLE ROW LEVEL SECURITY;
ALTER TABLE legal_rights_info DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Admin can read all users" ON users;
DROP POLICY IF EXISTS "Enable user registration" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Admins can manage all users" ON users;

-- Drop all existing policies on incident_reports table
DROP POLICY IF EXISTS "submit_reports" ON incident_reports;
DROP POLICY IF EXISTS "read_reports" ON incident_reports;
DROP POLICY IF EXISTS "update_reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can create incident reports" ON incident_reports;
DROP POLICY IF EXISTS "Allow anonymous reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can view own reports and officials can view all" ON incident_reports;
DROP POLICY IF EXISTS "Admins can delete reports" ON incident_reports;
DROP POLICY IF EXISTS "Allow authenticated and anonymous reports" ON incident_reports;
DROP POLICY IF EXISTS "allow_report_submission" ON incident_reports;
DROP POLICY IF EXISTS "allow_report_reading" ON incident_reports;
DROP POLICY IF EXISTS "allow_report_updates" ON incident_reports;
DROP POLICY IF EXISTS "Users can create reports" ON incident_reports;

-- Drop all existing policies on legal_aid_locations table
DROP POLICY IF EXISTS "Anyone can read locations" ON legal_aid_locations;
DROP POLICY IF EXISTS "Officials can manage locations" ON legal_aid_locations;

-- Drop all existing policies on legal_rights_info table
DROP POLICY IF EXISTS "Anyone can read rights info" ON legal_rights_info;
DROP POLICY IF EXISTS "Admin can manage rights info" ON legal_rights_info;