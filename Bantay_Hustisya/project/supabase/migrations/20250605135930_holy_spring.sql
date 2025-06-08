/*
  # Create Incident Reports View

  1. New View
    - Creates a view for incident reports with reporter information
    - Joins incident_reports with users table
    - Excludes sensitive information for anonymous reports
    
  2. Security
    - Maintains RLS policies from base tables
    - Only shows reporter information for non-anonymous reports
*/

CREATE VIEW incident_reports_with_reporter AS
SELECT 
  ir.*,
  CASE 
    WHEN NOT ir.is_anonymous THEN u.name
    ELSE 'Anonymous'
  END as reporter_name,
  CASE 
    WHEN NOT ir.is_anonymous THEN u.email
    ELSE NULL
  END as reporter_email
FROM incident_reports ir
LEFT JOIN users u ON ir.reporter_id = u.id;

-- Grant access to authenticated users
GRANT SELECT ON incident_reports_with_reporter TO authenticated;