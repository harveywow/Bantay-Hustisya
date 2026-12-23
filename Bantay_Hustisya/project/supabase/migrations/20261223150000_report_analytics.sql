/*
  # Case history and analytics

  1. Stores the city separately, so reports can be counted by place
  2. Keeps every status change, with an optional message to the citizen
  3. update_report_status() changes a status and records it in one step
  4. track_report() shows the status history to anyone holding the report ID
  5. get_report_analytics() computes the dashboard figures in the database
*/

ALTER TABLE incident_reports ADD COLUMN IF NOT EXISTS city text;
CREATE INDEX IF NOT EXISTS incident_reports_created_at_idx ON incident_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS incident_reports_city_idx ON incident_reports (city);

CREATE TABLE IF NOT EXISTS report_status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id uuid NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  status incident_status NOT NULL,
  note text CHECK (char_length(note) <= 500),
  changed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS report_status_history_report_idx ON report_status_history (report_id, created_at);

-- Keep what is known about reports that already moved on
INSERT INTO report_status_history (report_id, status, created_at)
SELECT r.id, r.status, r.status_updated_at
FROM incident_reports r
WHERE r.status <> 'pending' AND r.status_updated_at IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM report_status_history h WHERE h.report_id = r.id);

-- (SELECT ...) makes Postgres look the role up once per query, not once per row
ALTER TABLE report_status_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON report_status_history FROM anon, authenticated;
GRANT SELECT ON report_status_history TO authenticated;
DROP POLICY IF EXISTS "Officials read history" ON report_status_history;
CREATE POLICY "Officials read history" ON report_status_history
  FOR SELECT TO authenticated
  USING ((SELECT public.current_user_role()) IN ('legal-aid', 'barangay-official', 'admin'));

DROP POLICY IF EXISTS "Officials read reports" ON incident_reports;
CREATE POLICY "Officials read reports" ON incident_reports
  FOR SELECT TO authenticated
  USING ((SELECT public.current_user_role()) IN ('legal-aid', 'barangay-official', 'admin'));

-- Status changes now go through update_report_status() so none skips the history
DROP POLICY IF EXISTS "Officials update reports" ON incident_reports;
REVOKE UPDATE (status) ON incident_reports FROM authenticated;

CREATE OR REPLACE FUNCTION public.update_report_status(
  p_report_id uuid,
  p_status public.incident_status,
  p_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF public.current_user_role() IS NULL
     OR public.current_user_role() NOT IN ('legal-aid', 'barangay-official', 'admin') THEN
    RAISE EXCEPTION 'Only officials can update reports' USING ERRCODE = '42501';
  END IF;

  UPDATE public.incident_reports SET status = p_status WHERE id = p_report_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Report not found' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.report_status_history (report_id, status, note, changed_by)
  VALUES (p_report_id, p_status, nullif(trim(p_note), ''), auth.uid());
END;
$$;
REVOKE EXECUTE ON FUNCTION public.update_report_status(uuid, public.incident_status, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.update_report_status(uuid, public.incident_status, text) TO authenticated;

DROP FUNCTION IF EXISTS public.get_report_status(uuid);

-- Returns null for an unknown ID. Never returns what the report says.
CREATE OR REPLACE FUNCTION public.track_report(p_report_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'status', r.status,
    'created_at', r.created_at,
    'updates', coalesce((
      SELECT jsonb_agg(jsonb_build_object('status', h.status, 'note', h.note, 'created_at', h.created_at) ORDER BY h.created_at, h.id)
      FROM public.report_status_history h WHERE h.report_id = r.id
    ), '[]'::jsonb)
  )
  FROM public.incident_reports r WHERE r.id = p_report_id
$$;
GRANT EXECUTE ON FUNCTION public.track_report(uuid) TO anon, authenticated;

/*
  Runs with the caller's own access, so a citizen gets figures for their own
  reports only. "Previous" is the period of equal length just before p_from.
  A report is overdue when nobody has reviewed it 3 days after it came in.
  The demo version in src/lib/analytics.ts must give the same results.
*/
CREATE OR REPLACE FUNCTION public.get_report_analytics(
  p_from timestamptz,
  p_to timestamptz,
  p_bucket text,
  p_type public.incident_type DEFAULT NULL,
  p_city text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql STABLE SET search_path = ''
AS $$
WITH scoped AS (
  SELECT r.id, r.type::text AS type, coalesce(r.city, 'Not given') AS city, r.status::text AS status,
    r.is_anonymous, r.created_at, r.incident_date,
    r.status IN ('pending', 'under_review', 'investigating') AS is_open,
    r.status = 'pending' AND r.created_at < p_to - interval '3 days' AS is_overdue,
    (SELECT min(h.created_at) FROM public.report_status_history h WHERE h.report_id = r.id AND h.status <> 'pending') AS reviewed_at,
    (SELECT min(h.created_at) FROM public.report_status_history h WHERE h.report_id = r.id AND h.status = 'resolved') AS resolved_at
  FROM public.incident_reports r
  WHERE (p_type IS NULL OR r.type = p_type)
    AND (p_city IS NULL OR coalesce(r.city, 'Not given') = p_city)
),
cur AS (SELECT * FROM scoped WHERE created_at >= p_from AND created_at < p_to),
prev AS (SELECT * FROM scoped WHERE created_at >= p_from - (p_to - p_from) AND created_at < p_from),
buckets AS (
  SELECT generate_series(
    date_trunc(p_bucket, p_from AT TIME ZONE 'Asia/Manila'),
    (p_to - interval '1 millisecond') AT TIME ZONE 'Asia/Manila',
    ('1 ' || p_bucket)::interval
  ) AS start
),
types AS (
  SELECT type AS key,
    count(*) FILTER (WHERE created_at >= p_from) AS count,
    count(*) FILTER (WHERE created_at < p_from) AS previous
  FROM (SELECT * FROM cur UNION ALL SELECT * FROM prev) both_periods GROUP BY type
),
cities AS (
  SELECT city AS key,
    count(*) FILTER (WHERE created_at >= p_from) AS count,
    count(*) FILTER (WHERE created_at < p_from) AS previous
  FROM (SELECT * FROM cur UNION ALL SELECT * FROM prev) both_periods GROUP BY city
)
SELECT jsonb_build_object(
  'total', (SELECT count(*) FROM cur),
  'previous_total', (SELECT count(*) FROM prev),
  'open', (SELECT count(*) FROM cur WHERE is_open),
  'overdue', (SELECT count(*) FROM cur WHERE is_overdue),
  'anonymous', (SELECT count(*) FROM cur WHERE is_anonymous),
  'hours_to_review', (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM reviewed_at - created_at) / 3600) FROM cur),
  'previous_hours_to_review', (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM reviewed_at - created_at) / 3600) FROM prev),
  'days_to_resolve', (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM resolved_at - created_at) / 86400) FROM cur),
  'previous_days_to_resolve', (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM resolved_at - created_at) / 86400) FROM prev),
  'trend', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'start', to_char(b.start, 'YYYY-MM-DD'),
      'received', (SELECT count(*) FROM cur WHERE date_trunc(p_bucket, cur.created_at AT TIME ZONE 'Asia/Manila') = b.start),
      'resolved', (SELECT count(*) FROM scoped s WHERE s.resolved_at >= p_from AND s.resolved_at < p_to
                   AND date_trunc(p_bucket, s.resolved_at AT TIME ZONE 'Asia/Manila') = b.start)
    ) ORDER BY b.start), '[]'::jsonb) FROM buckets b
  ),
  'by_type', (SELECT coalesce(jsonb_agg(to_jsonb(types) ORDER BY count DESC, key COLLATE "C"), '[]'::jsonb) FROM types),
  'by_city', (SELECT coalesce(jsonb_agg(to_jsonb(cities) ORDER BY count DESC, key COLLATE "C"), '[]'::jsonb) FROM cities),
  'by_status', (
    SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
    FROM (SELECT status, count(*) AS n FROM cur GROUP BY status) s
  ),
  -- weekday 0 is Sunday; block 0 is midnight to 3 AM, in Philippine time
  'by_hour', (
    SELECT coalesce(jsonb_agg(to_jsonb(h) ORDER BY weekday, block), '[]'::jsonb)
    FROM (
      SELECT extract(dow FROM incident_date AT TIME ZONE 'Asia/Manila')::int AS weekday,
        floor(extract(hour FROM incident_date AT TIME ZONE 'Asia/Manila') / 3)::int AS block,
        count(*) AS count
      FROM cur WHERE incident_date IS NOT NULL GROUP BY 1, 2
    ) h
  )
)
$$;
GRANT EXECUTE ON FUNCTION public.get_report_analytics(timestamptz, timestamptz, text, public.incident_type, text) TO authenticated;
