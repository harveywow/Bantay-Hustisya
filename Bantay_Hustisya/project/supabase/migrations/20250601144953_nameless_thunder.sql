/*
  # Initial Schema Setup for Bantay Hustisya

  1. New Tables
    - `users` - User accounts and profiles
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `name` (text)
      - `role` (enum: citizen, legal-aid, barangay-official, admin)
      - `created_at` (timestamp)
      
    - `incident_reports` - Police misconduct reports
      - `id` (uuid, primary key)
      - `type` (enum for different incident types)
      - `location` (text)
      - `description` (text)
      - `status` (enum: pending, under_review, investigating, resolved, referred)
      - `reporter_id` (uuid, foreign key to users)
      - `is_anonymous` (boolean)
      - `created_at` (timestamp)
      
    - `legal_aid_locations` - PAO offices and legal aid centers
      - `id` (uuid, primary key)
      - `name` (text)
      - `address` (text)
      - `coordinates` (point)
      - `phone` (text)
      - `hours` (text)
      - `type` (enum: government, ngo, barangay)
      - `services` (text[])
      - `created_at` (timestamp)
      
    - `legal_rights_info` - Legal rights information and FAQs
      - `id` (uuid, primary key)
      - `question` (text)
      - `answer_en` (text)
      - `answer_fil` (text)
      - `category` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Set up access policies for each user role
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('citizen', 'legal-aid', 'barangay-official', 'admin');
CREATE TYPE incident_type AS ENUM (
  'warrantless_arrest',
  'warrantless_search',
  'excessive_force',
  'illegal_detention',
  'harassment',
  'extortion',
  'planting_evidence',
  'other'
);
CREATE TYPE incident_status AS ENUM ('pending', 'under_review', 'investigating', 'resolved', 'referred');
CREATE TYPE location_type AS ENUM ('government', 'ngo', 'barangay');

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role user_role NOT NULL DEFAULT 'citizen',
  created_at timestamptz DEFAULT now()
);

-- Create incident reports table
CREATE TABLE IF NOT EXISTS incident_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type incident_type NOT NULL,
  location text NOT NULL,
  description text NOT NULL,
  status incident_status NOT NULL DEFAULT 'pending',
  reporter_id uuid REFERENCES users(id),
  is_anonymous boolean NOT NULL DEFAULT true,
  evidence_urls text[],
  officer_info text,
  witnesses text,
  created_at timestamptz DEFAULT now()
);

-- Create legal aid locations table
CREATE TABLE IF NOT EXISTS legal_aid_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  coordinates point NOT NULL,
  phone text,
  hours text,
  type location_type NOT NULL,
  services text[] NOT NULL,
  rating numeric(3,2) DEFAULT 0,
  review_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create legal rights info table
CREATE TABLE IF NOT EXISTS legal_rights_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer_en text NOT NULL,
  answer_fil text NOT NULL,
  category text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_aid_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_rights_info ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read own data" ON users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admin can read all users" ON users
  FOR SELECT TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin');

-- Incident reports policies
CREATE POLICY "Anyone can create reports" ON incident_reports
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can read own reports" ON incident_reports
  FOR SELECT TO authenticated
  USING (
    reporter_id = auth.uid() OR
    auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin')
  );

CREATE POLICY "Officials can update reports" ON incident_reports
  FOR UPDATE TO authenticated
  USING (auth.jwt() ->> 'role' IN ('legal-aid', 'barangay-official', 'admin'));

-- Legal aid locations policies
CREATE POLICY "Anyone can read locations" ON legal_aid_locations
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Officials can manage locations" ON legal_aid_locations
  FOR ALL TO authenticated
  USING (auth.jwt() ->> 'role' IN ('legal-aid', 'admin'));

-- Legal rights info policies
CREATE POLICY "Anyone can read rights info" ON legal_rights_info
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admin can manage rights info" ON legal_rights_info
  FOR ALL TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin');