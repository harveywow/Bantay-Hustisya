/*
  # Create Demo Accounts in Supabase

  1. New Data
    - Creates demo user accounts in the users table
    - Includes Joseph Dela Cruz as the citizen demo account
    - Creates barangay official and admin demo accounts
    
  2. Demo Accounts
    - Citizen: Joseph Dela Cruz (citizen@demo.com)
    - Official: Maria Santos (official@demo.com) 
    - Admin: Admin User (admin@demo.com)
*/

-- Insert demo users into the users table
INSERT INTO users (id, email, name, role, created_at) VALUES
  ('00000000-0000-4000-8000-000000000001', 'citizen@demo.com', 'Joseph Dela Cruz', 'citizen', now()),
  ('00000000-0000-4000-8000-000000000002', 'official@demo.com', 'Maria Santos', 'barangay-official', now()),
  ('00000000-0000-4000-8000-000000000003', 'admin@demo.com', 'Admin User', 'admin', now())
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role;

-- Insert some sample incident reports for demo purposes
INSERT INTO incident_reports (id, type, location, description, status, reporter_id, is_anonymous, officer_info, witnesses, created_at) VALUES
  (
    '00000000-0000-4000-8000-000000000011',
    'warrantless_arrest',
    'Barangay Commonwealth, Quezon City',
    'I was arrested without being informed of my rights or the charges against me. The officers did not show any warrant and refused to let me contact a lawyer.',
    'under_review',
    '00000000-0000-4000-8000-000000000001',
    false,
    'Officer Badge #1234, Quezon City Police Station',
    'John Doe (witness), Jane Smith (bystander)',
    now() - interval '2 days'
  ),
  (
    '00000000-0000-4000-8000-000000000012',
    'excessive_force',
    'Barangay Batasan Hills, Quezon City',
    'Police officers used excessive force during a routine checkpoint. I was physically assaulted without provocation.',
    'investigating',
    null,
    true,
    'Two officers from QCPD, no badge numbers visible',
    'Several bystanders present',
    now() - interval '5 days'
  ),
  (
    '00000000-0000-4000-8000-000000000013',
    'harassment',
    'Barangay Holy Spirit, Quezon City',
    'Continuous harassment by local police officers demanding money for protection.',
    'resolved',
    '00000000-0000-4000-8000-000000000001',
    false,
    'Officer Rodriguez, Badge #5678',
    'Store owner next door',
    now() - interval '10 days'
  )
ON CONFLICT (id) DO NOTHING;

-- Insert sample legal aid locations
INSERT INTO legal_aid_locations (id, name, address, coordinates, phone, hours, type, services, rating, review_count, created_at) VALUES
  (
    '00000000-0000-4000-8000-000000000021',
    'Public Attorney''s Office - Quezon City',
    'Hall of Justice, Quezon City Hall Compound, Elliptical Road, Diliman, Quezon City',
    point(121.0503, 14.6519),
    '(02) 8925-2988',
    'Monday to Friday, 8:00 AM - 5:00 PM',
    'government',
    ARRAY['Legal advice', 'Court representation', 'Document preparation', 'Criminal case assistance'],
    4.1,
    184,
    now()
  ),
  (
    '00000000-0000-4000-8000-000000000022',
    'Commission on Human Rights (CHR) - Quezon City',
    'SAAC Building, Commonwealth Avenue, Diliman, Quezon City',
    point(121.0493, 14.6511),
    '(02) 8294-8704',
    'Monday to Friday, 8:00 AM - 5:00 PM',
    'government',
    ARRAY['Human rights violations', 'Police abuse complaints', 'Investigation assistance'],
    4.5,
    203,
    now()
  ),
  (
    '00000000-0000-4000-8000-000000000023',
    'Integrated Bar of the Philippines (IBP) - QC Chapter',
    'IBP Building, Julia Vargas Avenue, Ortigas Center, Pasig City',
    point(121.0614, 14.5842),
    '(02) 8631-3014',
    'Monday to Friday, 9:00 AM - 4:00 PM',
    'ngo',
    ARRAY['Legal aid referrals', 'Free legal consultations', 'Document review'],
    4.0,
    89,
    now()
  )
ON CONFLICT (id) DO NOTHING;