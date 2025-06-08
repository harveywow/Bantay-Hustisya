/*
  # Add RLS policies for incident reports

  1. Changes
    - Add RLS policies for incident_reports table to allow:
      - Anonymous submissions (is_anonymous = true)
      - Authenticated user submissions
      - Officials to manage all reports
  
  2. Security
    - Enable RLS on incident_reports table
    - Add policies for:
      - Anonymous report submission
      - Authenticated user report submission
      - Official report management
*/

-- First ensure RLS is enabled
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;

-- Allow anonymous submissions
CREATE POLICY "Allow anonymous submissions"
ON incident_reports
FOR INSERT
TO public
WITH CHECK (
  is_anonymous = true
  AND reporter_id IS NULL
);

-- Allow authenticated users to submit reports
CREATE POLICY "Allow authenticated user submissions"
ON incident_reports
FOR INSERT
TO authenticated
WITH CHECK (
  (is_anonymous = true AND reporter_id IS NULL) OR
  (is_anonymous = false AND reporter_id = auth.uid())
);

-- Allow officials to manage all reports
CREATE POLICY "Officials can manage all reports"
ON incident_reports
FOR ALL
TO authenticated
USING (
  (auth.jwt() ->> 'role')::text = ANY (ARRAY['legal-aid', 'barangay-official', 'admin'])
);

-- Allow users to read their own reports
CREATE POLICY "Users can read own reports"
ON incident_reports
FOR SELECT
TO authenticated
USING (
  reporter_id = auth.uid() OR
  (auth.jwt() ->> 'role')::text = ANY (ARRAY['legal-aid', 'barangay-official', 'admin'])
);