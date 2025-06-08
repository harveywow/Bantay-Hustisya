/*
  # Add INSERT policy for incident reports

  1. Changes
    - Add RLS policy to allow authenticated users to create incident reports
    - Add RLS policy to allow anonymous reports (when is_anonymous is true)
  
  2. Security
    - Maintains existing RLS policies for SELECT and UPDATE
    - Ensures reports can only be created by authenticated users or as anonymous reports
*/

-- Allow authenticated users to create incident reports
CREATE POLICY "Users can create incident reports"
  ON incident_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if user is authenticated and either:
    -- 1. The report is linked to their user ID
    -- 2. The report is marked as anonymous
    (auth.uid() = reporter_id) OR (is_anonymous = true)
  );

-- Allow anonymous reports
CREATE POLICY "Allow anonymous reports"
  ON incident_reports
  FOR INSERT
  TO anon
  WITH CHECK (
    -- Only allow anonymous reports
    is_anonymous = true
  );