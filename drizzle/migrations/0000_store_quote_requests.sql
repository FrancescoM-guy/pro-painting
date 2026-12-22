CREATE TABLE public.quote_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL,
 email text NOT NULL,
 phone text NOT NULL,
 message text NOT NULL,
 source_page text NOT NULL DEFAULT '/',
 is_spam boolean NOT NULL DEFAULT false,
 owner_notified boolean NOT NULL DEFAULT false,
 notification_reason text
);
GRANT ALL ON public.quote_requests TO service_role;
REVOKE ALL ON public.quote_requests FROM anon, authenticated;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX quote_requests_created_at_idx ON public.quote_requests (created_at DESC);