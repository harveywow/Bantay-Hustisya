/*
  # Add INSERT policy for incident reports

  1. Changes
    - Add new RLS policy to allow both authenticated and anonymous users to create incident reports
    
  2. Security
    - Allows INSERT operations for:
      a) Authenticated users (their user ID will be stored)
      b) Anonymous reports (no user ID stored)
    - Maintains existing SELECT and UPDATE policies
*/

CREATE POLICY "Anyone can create incident reports"
  ON incident_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if the report is anonymous
    is_anonymous = true
    OR
    -- Or if the authenticated user is the reporter
    (auth.uid() = reporter_id AND is_anonymous = false)
  );

-- Also allow public (unauthenticated) users to create anonymous reports
CREATE POLICY "Public users can create anonymous reports"
  ON incident_reports
  FOR INSERT
  TO public
  WITH CHECK (
    is_anonymous = true
    AND reporter_id IS NULL
  );