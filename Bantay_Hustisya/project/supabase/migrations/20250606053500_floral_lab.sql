/*
  # Fix Incident Reports Schema and Policies

  1. Changes
    - Add missing indexes for performance
    - Update RLS policies for better security
    - Add trigger for status updates

  2. Security
    - Ensure proper RLS policies for report submission
    - Add policy for anonymous reports
*/

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS incident_reports_reporter_id_idx ON incident_reports(reporter_id);
CREATE INDEX IF NOT EXISTS incident_reports_type_idx ON incident_reports(type);
CREATE INDEX IF NOT EXISTS incident_reports_status_idx ON incident_reports(status);

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Anyone can create reports" ON incident_reports;
DROP POLICY IF EXISTS "Users can read own reports" ON incident_reports;
DROP POLICY IF EXISTS "Officials can update reports" ON incident_reports;

-- Create more specific policies
CREATE POLICY "Enable report creation for all users" ON incident_reports
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can read their own reports" ON incident_reports
  FOR SELECT TO authenticated
  USING (
    reporter_id = auth.uid() OR
    auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
  );

CREATE POLICY "Officials can update report status" ON incident_reports
  FOR UPDATE TO authenticated
  USING (auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin'))
  WITH CHECK (auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin'));

-- Function to validate report data
CREATE OR REPLACE FUNCTION validate_incident_report()
RETURNS TRIGGER AS $$
BEGIN
  -- Ensure required fields are present
  IF NEW.type IS NULL OR NEW.location IS NULL OR NEW.description IS NULL THEN
    RAISE EXCEPTION 'Missing required fields';
  END IF;
  
  -- Set default status if not provided
  IF NEW.status IS NULL THEN
    NEW.status := 'pending';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for validation
DROP TRIGGER IF EXISTS validate_incident_report_trigger ON incident_reports;
CREATE TRIGGER validate_incident_report_trigger
  BEFORE INSERT OR UPDATE ON incident_reports
  FOR EACH ROW
  EXECUTE FUNCTION validate_incident_report();