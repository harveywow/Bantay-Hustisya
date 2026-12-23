# Bantay Hustisya

A justice watch app for Filipinos: know your rights (Alam Mo Ba?), report police misconduct (Taga-Sumbong), and find legal aid (PAO Finder).

## Run it

```sh
npm install
cp .env.example .env   # optional, see below
npm run dev
```

With no Supabase settings the app runs in demo mode: the demo accounts on the login page work, and the sample reports, plus any you add, are kept only until the page is reloaded.

## Use a real database

1. Create a Supabase project and apply every file in `supabase/migrations`, in order (`supabase db push`).
2. Put the project URL and anon key in `.env`.
3. New accounts are always citizens. Promote officials from the Supabase SQL editor:
   `update public.users set role = 'barangay-official' where email = '...';`

Do not collect real reports before every migration is applied. Without `secure_reports`, anyone with the public key can read every report.

## Who sees what

- Citizens see their own reports. Anyone with a Report ID can check that report's status and dates on `/track-report`.
- Legal aid, barangay officials and admins see all reports on `/dashboard`. They can change the status and add a message for the citizen, but not edit the report. Every change is kept in `report_status_history`.

## Analytics

The dashboard figures come from the database function `get_report_analytics()`. Demo mode uses the same rules in `src/lib/analytics.ts`, so change both together.

- **Overdue:** no review 3 days after the report came in.
- **Rising:** at least 3 reports, and at least double the previous period.
- **Typical wait:** the median, so one very slow case does not distort it.
- Days and hours are in Philippine time.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```
