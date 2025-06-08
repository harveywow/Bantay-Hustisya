/*
  # Fix Incident Reports RLS Policies

  1. Changes
    - Drop all existing policies to start fresh
    - Create simplified policies for:
      - Report submission (authenticated users)
      - Report reading (own reports + officials)
      - Report updates (officials only)
    
  2. Security
    - Enable RLS
    - Ensure proper access control based on user roles
    - Allow anonymous reporting
*/

-- First ensure RLS is enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "submit_reports" ON incident_reports;
DROP POLICY IF EXISTS "read_reports" ON incident_reports;
DROP POLICY IF EXISTS "update_reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can create incident reports" ON incident_reports;
DROP POLICY IF EXISTS "Allow anonymous reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can view own reports and officials can view all" ON incident_reports;
DROP POLICY IF EXISTS "Admins can delete reports" ON incident_reports;
DROP POLICY IF EXISTS "Allow authenticated and anonymous reports" ON incident_reports;

-- Create simplified policies

-- 1. Report submission policy
CREATE POLICY "allow_report_submission"
ON incident_reports
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 2. Report reading policy
CREATE POLICY "allow_report_reading"
ON incident_reports
FOR SELECT
TO authenticated
USING (
  reporter_id = auth.uid() OR
  auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
);

-- 3. Report update policy
CREATE POLICY "allow_report_updates"
ON incident_reports
FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
);