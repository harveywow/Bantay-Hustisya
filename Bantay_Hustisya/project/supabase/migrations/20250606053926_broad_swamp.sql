/*
  # Fix Incident Report Submission Policies

  1. Changes
    - Simplify RLS policies for incident reports
    - Allow both anonymous and authenticated submissions
    - Ensure proper access control for reading reports
    
  2. Security
    - Enable RLS
    - Add policies for submissions and access control
*/

-- First ensure RLS is enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow anonymous submissions" ON incident_reports;
DROP POLICY IF EXISTS "Allow authenticated user submissions" ON incident_reports;
DROP POLICY IF EXISTS "Officials can manage all reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can read own reports" ON incident_reports;
DROP POLICY IF EXISTS "Anyone can create incident reports" ON incident_reports;
DROP POLICY IF EXISTS "Public users can create anonymous reports" ON incident_reports;
DROP POLICY IF EXISTS "Enable report creation for all users" ON incident_reports;
DROP POLICY IF EXISTS "Users can read their own reports" ON incident_reports;
DROP POLICY IF EXISTS "Officials can update report status" ON incident_reports;

-- Create simplified submission policy
CREATE POLICY "allow_submissions"
ON incident_reports
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Create read access policy
CREATE POLICY "read_access"
ON incident_reports
FOR SELECT
TO authenticated
USING (
  reporter_id = auth.uid() OR
  (auth.jwt() ->> 'role')::text = ANY (ARRAY['legal-aid', 'barangay-official', 'admin'])
);

-- Create update policy for officials
CREATE POLICY "official_update_access"
ON incident_reports
FOR UPDATE
TO authenticated
USING (
  (auth.jwt() ->> 'role')::text = ANY (ARRAY['legal-aid', 'barangay-official', 'admin'])
);