-- Safe additive migration for dynamic property specifications, protected business settings,
-- property lead capture, and Row Level Security.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Extend land_submissions with structured specs & display metadata
ALTER TABLE IF EXISTS public.land_submissions
  ADD COLUMN IF NOT EXISTS property_code text,
  ADD COLUMN IF NOT EXISTS area_unit text NOT NULL DEFAULT 'sq.ft',
  ADD COLUMN IF NOT EXISTS negotiable boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS availability_status text NOT NULL DEFAULT 'Available',
  ADD COLUMN IF NOT EXISTS map_query text,
  ADD COLUMN IF NOT EXISTS specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS nearby_landmarks jsonb NOT NULL DEFAULT '[]'::jsonb;

-- 2. Protected business contact configuration (Admin Dashboard -> Settings)
CREATE TABLE IF NOT EXISTS public.business_settings (
  id text PRIMARY KEY DEFAULT 'default',
  business_name text NOT NULL DEFAULT 'Aurelle Estates',
  primary_phone text NOT NULL,
  whatsapp_number text NOT NULL,
  email text NOT NULL,
  contact_person_name text NOT NULL DEFAULT 'Senior Advisory Desk',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Authenticated property leads recorded when customers view contact / request visits
CREATE TABLE IF NOT EXISTS public.property_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id text NOT NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  property_id text NOT NULL,
  property_slug text NOT NULL,
  property_title text NOT NULL,
  property_location text NOT NULL,
  property_price text NOT NULL,
  enquiry_type text NOT NULL CHECK (
    enquiry_type IN (
      'Contact Request',
      'Phone Number Viewed',
      'WhatsApp Enquiry',
      'Site Visit Request'
    )
  ),
  status text NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Contacted', 'Scheduled', 'Closed')
  ),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_leads_customer_slug
  ON public.property_leads (customer_id, property_slug, enquiry_type, created_at DESC);

-- 4. Enable Row Level Security
ALTER TABLE IF EXISTS public.land_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.property_leads ENABLE ROW LEVEL SECURITY;

-- Public view exposing ONLY approved active property fields (never customer personal contacts)
CREATE OR REPLACE VIEW public.public_approved_properties AS
SELECT
  id,
  slug,
  title,
  location,
  property_type,
  categories,
  price,
  price_crores,
  area_sq_ft,
  area_unit,
  area_label,
  bedrooms,
  bathrooms,
  images,
  summary,
  description,
  amenities,
  property_code,
  negotiable,
  availability_status,
  map_query,
  specs,
  nearby_landmarks,
  submitted_by,
  created_at,
  updated_at
FROM public.land_submissions
WHERE status = 'approved';

-- RLS Policies
DROP POLICY IF EXISTS "Public read approved properties only" ON public.land_submissions;
CREATE POLICY "Public read approved properties only"
  ON public.land_submissions
  FOR SELECT
  USING (status = 'approved');

DROP POLICY IF EXISTS "Authenticated users read business contact settings" ON public.business_settings;
CREATE POLICY "Authenticated users read business contact settings"
  ON public.business_settings
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users insert own property leads" ON public.property_leads;
CREATE POLICY "Authenticated users insert own property leads"
  ON public.property_leads
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = customer_id);

DROP POLICY IF EXISTS "Authenticated users view own property leads" ON public.property_leads;
CREATE POLICY "Authenticated users view own property leads"
  ON public.property_leads
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = customer_id);
