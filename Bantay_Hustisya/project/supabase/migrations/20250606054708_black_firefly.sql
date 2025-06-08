/*
  # Add INSERT policy for incident reports

  1. Changes
    - Add INSERT policy to allow both authenticated and anonymous reports
    - Policy allows:
      - Authenticated users to create reports with their user ID
      - Anonymous reports with no user ID
  
  2. Security
    - Maintains existing RLS policies
    - Adds secure INSERT policy that validates reporter_id
*/

CREATE POLICY "Allow authenticated and anonymous reports"
  ON incident_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (is_anonymous = true AND reporter_id IS NULL) OR
    (is_anonymous = false AND reporter_id = auth.uid())
  );