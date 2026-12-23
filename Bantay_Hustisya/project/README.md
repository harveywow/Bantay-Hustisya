# Bantay Hustisya

A justice watch app for Filipinos: know your rights (Alam Mo Ba?), report police misconduct (Taga-Sumbong), and find legal aid (PAO Finder).

## Run it

```sh
npm install
cp .env.example .env   # optional, see below
npm run dev
```

With no Supabase settings the app runs in demo mode: the demo accounts on the login page work, and reports are kept only until the page is reloaded.

## Use a real database

1. Create a Supabase project and apply every file in `supabase/migrations`, in order (`supabase db push`).
2. Put the project URL and anon key in `.env`.
3. New accounts are always citizens. Promote officials from the Supabase SQL editor:
   `update public.users set role = 'barangay-official' where email = '...';`

Do not collect real reports before every migration is applied. Without `secure_reports`, anyone with the public key can read every report.

## Who sees what

- Citizens see their own reports. Anyone with a Report ID can check that report's status and dates on `/track-report`.
- Legal aid, barangay officials and admins see all reports on `/dashboard` and can change only the status.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```
