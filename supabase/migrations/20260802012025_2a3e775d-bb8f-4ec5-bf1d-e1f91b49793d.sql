ALTER TABLE public.anuncios ADD COLUMN IF NOT EXISTS cupom text NOT NULL DEFAULT '';

CREATE TABLE public.push_subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "qualquer um registra o proprio dispositivo"
  ON public.push_subscriptions FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "qualquer um atualiza pelo endpoint"
  ON public.push_subscriptions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "qualquer um remove o proprio dispositivo"
  ON public.push_subscriptions FOR DELETE TO anon, authenticated USING (true);

CREATE POLICY "admins leem dispositivos"
  ON public.push_subscriptions FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER push_subscriptions_touch
  BEFORE UPDATE ON public.push_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();