CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'nuevo',
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  department text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  address_notes text,
  items jsonb NOT NULL,
  display_currency text NOT NULL DEFAULT 'COP',
  subtotal_cop integer NOT NULL,
  shipping_cop integer NOT NULL,
  total_cop integer NOT NULL
);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'nuevo',
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  city text,
  project_type text NOT NULL,
  material text,
  quantity integer NOT NULL DEFAULT 1,
  size text,
  description text NOT NULL,
  source text NOT NULL DEFAULT 'cotizar'
);
CREATE INDEX quote_requests_created_at_idx ON public.quote_requests (created_at DESC);
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;