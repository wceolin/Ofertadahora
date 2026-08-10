ALTER TABLE public.patrocinadores ADD COLUMN IF NOT EXISTS icone text NOT NULL DEFAULT '';
ALTER TABLE public.anuncios ADD COLUMN IF NOT EXISTS patrocinador_id uuid REFERENCES public.patrocinadores(id) ON DELETE SET NULL;

CREATE TABLE public.cupons (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  patrocinador_id uuid NOT NULL REFERENCES public.patrocinadores(id) ON DELETE CASCADE,
  titulo text NOT NULL DEFAULT '',
  descricao text NOT NULL DEFAULT '',
  codigo text NOT NULL DEFAULT '',
  desconto text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  tipo text NOT NULL DEFAULT 'cupom',
  expira_em timestamp with time zone,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.cupons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cupons TO authenticated;
GRANT ALL ON public.cupons TO service_role;

ALTER TABLE public.cupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cupons ativos sao publicos" ON public.cupons
  FOR SELECT TO anon, authenticated
  USING (ativo = true AND (expira_em IS NULL OR expira_em > now()));

CREATE POLICY "admins leem todos cupons" ON public.cupons
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admins gerenciam cupons" ON public.cupons
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX cupons_patrocinador_idx ON public.cupons (patrocinador_id);

CREATE TRIGGER cupons_touch_updated_at BEFORE UPDATE ON public.cupons
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();