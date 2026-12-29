CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.land_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  location text NOT NULL,
  property_type text NOT NULL,
  categories text[] NOT NULL DEFAULT '{residential-plots}',
  price text NOT NULL,
  price_crores numeric NOT NULL,
  area_sq_ft integer NOT NULL,
  area_label text NOT NULL DEFAULT 'Plot area',
  bedrooms integer,
  bathrooms integer,
  images text[] NOT NULL DEFAULT '{}',
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  amenities text[] NOT NULL DEFAULT '{}',
  submitted_by text NOT NULL CHECK (submitted_by IN ('admin', 'customer')),
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name text,
  customer_phone text,
  customer_email text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX land_submissions_status_idx ON public.land_submissions (status, created_at DESC);
GRANT ALL ON public.customers TO service_role;
GRANT ALL ON public.land_submissions TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.land_submissions ENABLE ROW LEVEL SECURITY;
