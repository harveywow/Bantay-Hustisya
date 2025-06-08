/*
  # Fix Incident Reports RLS Policies

  1. Changes
    - Drop existing policies to avoid conflicts
    - Create simplified policies for incident report submissions
    - Allow both authenticated and anonymous submissions
    - Maintain read access control

  2. Security
    - Enable RLS
    - Set up basic submission and read policies
    - Ensure officials can manage reports
*/

-- First ensure RLS is enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "allow_submissions" ON incident_reports;
DROP POLICY IF EXISTS "read_access" ON incident_reports;
DROP POLICY IF EXISTS "official_update_access" ON incident_reports;

-- Create basic submission policy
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