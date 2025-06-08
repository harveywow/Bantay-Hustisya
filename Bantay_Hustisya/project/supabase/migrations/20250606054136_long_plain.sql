/*
  # Fix Incident Reports RLS Policies

  1. Changes
    - Drop all existing policies to start fresh
    - Create simple, permissive policies for submissions and access
    - Enable RLS on the table
    
  2. Security
    - Allow any authenticated user to submit reports
    - Allow users to read their own reports
    - Allow officials to read and update all reports
*/

-- First ensure RLS is enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "allow_submissions" ON incident_reports;
DROP POLICY IF EXISTS "read_access" ON incident_reports;
DROP POLICY IF EXISTS "official_update_access" ON incident_reports;

-- Simple submission policy - any authenticated user can submit
CREATE POLICY "submit_reports"
ON incident_reports FOR INSERT
TO authenticated
WITH CHECK (true);

-- Read access policy - users can read their own, officials can read all
CREATE POLICY "read_reports"
ON incident_reports FOR SELECT
TO authenticated
USING (
  reporter_id = auth.uid() OR
  auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
);

-- Update policy - only officials can update
CREATE POLICY "update_reports"
ON incident_reports FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
);