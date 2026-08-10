CREATE TABLE public.patrocinadores (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome text NOT NULL DEFAULT '',
  imagem text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  ativo boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 0,
  cliques integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.patrocinadores TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patrocinadores TO authenticated;
GRANT ALL ON public.patrocinadores TO service_role;

ALTER TABLE public.patrocinadores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "patrocinadores ativos sao publicos" ON public.patrocinadores
  FOR SELECT TO anon, authenticated USING (ativo = true);

CREATE POLICY "admins leem todos patrocinadores" ON public.patrocinadores
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admins gerenciam patrocinadores" ON public.patrocinadores
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER touch_patrocinadores_updated_at
  BEFORE UPDATE ON public.patrocinadores
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.registrar_clique_patrocinador(_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  UPDATE public.patrocinadores SET cliques = cliques + 1 WHERE id = _id AND ativo = true;
$$;