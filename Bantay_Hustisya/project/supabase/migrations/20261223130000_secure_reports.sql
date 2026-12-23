/*
  # Secure reports and profiles

  An earlier migration turned Row Level Security off, so anyone holding the
  public anon key could read, change or delete every report and profile.

  1. Turns RLS back on for all tables and recreates the policies
  2. Reads roles from public.users. The old policies read them from the JWT,
     whose "role" is always "authenticated", so they never matched an official
  3. Creates a citizen profile for each new account, and stops people from
     choosing or changing their own role
  4. Stores when the incident happened

  Roles that were set while RLS was off cannot be trusted. Review them after applying:
    select email, role from public.users where role <> 'citizen';
*/

ALTER TABLE incident_reports ADD COLUMN IF NOT EXISTS incident_date timestamptz;

-- SECURITY DEFINER so that policies on users can call it without recursion
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT role FROM public.users WHERE id = auth.uid() $$;

-- Remove whatever policies exist on these tables
DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('users', 'incident_reports', 'legal_aid_locations', 'legal_rights_info')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_aid_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_rights_info ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Read own profile" ON users
  FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Admins read all profiles" ON users
  FOR SELECT TO authenticated USING (public.current_user_role() = 'admin');
CREATE POLICY "Create own citizen profile" ON users
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid() AND role = 'citizen');
CREATE POLICY "Update own profile" ON users
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
REVOKE UPDATE ON users FROM anon, authenticated;
GRANT UPDATE (name) ON users TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email), 'citizen')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Reports
CREATE POLICY "Submit reports" ON incident_reports
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND (
      (is_anonymous AND reporter_id IS NULL)
      OR (NOT is_anonymous AND reporter_id = auth.uid())
    )
  );
CREATE POLICY "Read own reports" ON incident_reports
  FOR SELECT TO authenticated USING (reporter_id = auth.uid());
CREATE POLICY "Officials read reports" ON incident_reports
  FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('legal-aid', 'barangay-official', 'admin'));
CREATE POLICY "Officials update reports" ON incident_reports
  FOR UPDATE TO authenticated
  USING (public.current_user_role() IN ('legal-aid', 'barangay-official', 'admin'));
CREATE POLICY "Admins delete reports" ON incident_reports
  FOR DELETE TO authenticated USING (public.current_user_role() = 'admin');

-- Without this the view runs as its owner and skips the policies above
ALTER VIEW incident_reports_with_reporter SET (security_invoker = true);

-- Public information
CREATE POLICY "Anyone reads locations" ON legal_aid_locations
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Legal aid and admins manage locations" ON legal_aid_locations
  FOR ALL TO authenticated USING (public.current_user_role() IN ('legal-aid', 'admin'));
CREATE POLICY "Anyone reads rights info" ON legal_rights_info
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage rights info" ON legal_rights_info
  FOR ALL TO authenticated USING (public.current_user_role() = 'admin');
