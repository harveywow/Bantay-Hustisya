/*
  # Report tracking and official status updates

  1. Records when a report's status last changed
  2. Lets anyone holding a report ID read its status and dates, and nothing else
  3. Limits officials to changing the status, so testimony cannot be edited
  4. Lets officials see the name and email of people who chose to identify themselves
*/

ALTER TABLE incident_reports ADD COLUMN IF NOT EXISTS status_updated_at timestamptz;

CREATE OR REPLACE FUNCTION public.set_status_updated_at()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.status_updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_status_updated_at_trigger ON incident_reports;
CREATE TRIGGER set_status_updated_at_trigger
  BEFORE UPDATE ON incident_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_status_updated_at();

-- SECURITY DEFINER because anonymous reporters cannot read the table
CREATE OR REPLACE FUNCTION public.get_report_status(report_id uuid)
RETURNS TABLE (status public.incident_status, created_at timestamptz, status_updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT r.status, r.created_at, r.status_updated_at
  FROM public.incident_reports r WHERE r.id = report_id
$$;
GRANT EXECUTE ON FUNCTION public.get_report_status(uuid) TO anon, authenticated;

REVOKE UPDATE ON incident_reports FROM anon, authenticated;
GRANT UPDATE (status) ON incident_reports TO authenticated;

DROP POLICY IF EXISTS "Officials read identified reporters" ON users;
CREATE POLICY "Officials read identified reporters" ON users
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('legal-aid', 'barangay-official', 'admin')
    AND EXISTS (
      SELECT 1 FROM incident_reports r
      WHERE r.reporter_id = users.id AND NOT r.is_anonymous
    )
  );
