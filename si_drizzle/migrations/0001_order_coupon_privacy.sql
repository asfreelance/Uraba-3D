ALTER TABLE public.orders
  ADD COLUMN coupon_code text,
  ADD COLUMN discount_cop integer NOT NULL DEFAULT 0,
  ADD COLUMN privacy_accepted_at timestamptz;