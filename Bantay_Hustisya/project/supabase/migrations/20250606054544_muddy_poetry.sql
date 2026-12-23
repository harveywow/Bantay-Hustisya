/*
  # Add RLS policies for incident reports

  1. Changes
    - Add INSERT policy to allow authenticated users to create reports
    - Add INSERT policy to allow anonymous reports
    - Modify existing SELECT policy to allow users to view their own reports
    - Add DELETE policy to allow admins to remove reports

  2. Security
    - Enable RLS on incident_reports table (if not already enabled)
    - Add policies for authenticated and anonymous users
    - Ensure proper access control based on user roles
*/

-- Enable RLS if not already enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to create reports
CREATE POLICY "Users can create reports"
  ON incident_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if user is identified (reporter_id matches auth.uid)
    -- OR if report is anonymous (is_anonymous = true)
    (reporter_id = auth.uid() AND NOT is_anonymous)
    OR is_anonymous = true
  );

-- Allow anonymous reports
DROP POLICY IF EXISTS "Allow anonymous reports" ON incident_reports;
CREATE POLICY "Allow anonymous reports"
  ON incident_reports
  FOR INSERT
  TO anon
  WITH CHECK (is_anonymous = true);

-- Allow users to view their own reports and officials to view all
CREATE POLICY "Users can view own reports and officials can view all"
  ON incident_reports
  FOR SELECT
  TO authenticated
  USING (
    reporter_id = auth.uid()
    OR (auth.jwt()->>'role')::text = ANY (ARRAY['legal-aid', 'barangay-official', 'admin'])
  );

-- Allow admins to delete reports
CREATE POLICY "Admins can delete reports"
  ON incident_reports
  FOR DELETE
  TO authenticated
  USING ((auth.jwt()->>'role')::text = 'admin');