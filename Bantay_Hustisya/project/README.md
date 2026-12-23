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

Do not collect real reports before the last migration (`secure_reports`) is applied. Without it, anyone with the public key can read every report.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```
