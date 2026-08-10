CREATE EXTENSION IF NOT EXISTS pg_cron;

CREATE OR REPLACE FUNCTION public.limpar_conteudo_antigo()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.anuncios
  WHERE destaque = false
    AND created_at < now() - interval '15 days';

  DELETE FROM public.cupons
  WHERE created_at < now() - interval '7 days';
END;
$$;

REVOKE ALL ON FUNCTION public.limpar_conteudo_antigo() FROM PUBLIC, anon, authenticated;

SELECT cron.schedule(
  'limpar-conteudo-antigo',
  '0 4 * * *',
  $$SELECT public.limpar_conteudo_antigo();$$
);