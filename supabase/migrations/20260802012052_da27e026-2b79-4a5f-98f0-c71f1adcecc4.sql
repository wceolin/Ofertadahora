DROP POLICY IF EXISTS "qualquer um registra o proprio dispositivo" ON public.push_subscriptions;
DROP POLICY IF EXISTS "qualquer um atualiza pelo endpoint" ON public.push_subscriptions;
DROP POLICY IF EXISTS "qualquer um remove o proprio dispositivo" ON public.push_subscriptions;

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.push_subscriptions FROM authenticated;

CREATE OR REPLACE FUNCTION public.salvar_push_subscription(
  _endpoint text, _p256dh text, _auth text, _user_agent text DEFAULT ''
) RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  INSERT INTO public.push_subscriptions (endpoint, p256dh, auth, user_agent)
  VALUES (_endpoint, _p256dh, _auth, coalesce(_user_agent, ''))
  ON CONFLICT (endpoint) DO UPDATE
    SET p256dh = excluded.p256dh, auth = excluded.auth, user_agent = excluded.user_agent, updated_at = now();
$$;

CREATE OR REPLACE FUNCTION public.remover_push_subscription(_endpoint text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  DELETE FROM public.push_subscriptions WHERE endpoint = _endpoint;
$$;