import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Cupom {
  id: string;
  patrocinador_id: string;
  titulo: string;
  descricao: string;
  codigo: string;
  desconto: string;
  link: string;
  tipo: string;
  expira_em: string | null;
  ativo: boolean;
  created_at: string;
}

export const TIPOS_CUPOM = [
  { value: "cupom", label: "Cupom" },
  { value: "promocao", label: "Promoção" },
] as const;

/** Cupons ativos e válidos, visíveis para qualquer visitante. */
export function useCuponsPublicos() {
  return useQuery({
    queryKey: ["cupons", "publicos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cupons")
        .select("*")
        .eq("ativo", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const agora = Date.now();
      return ((data ?? []) as Cupom[]).filter(
        (c) => !c.expira_em || new Date(c.expira_em).getTime() > agora,
      );
    },
  });
}

/** Todos os cupons (somente administradores leem os inativos). */
export function useCuponsAdmin() {
  return useQuery({
    queryKey: ["cupons", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cupons")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Cupom[];
    },
  });
}

/** Quantos cupons ativos cada parceiro possui. */
export function contarPorParceiro(cupons: Cupom[]): Record<string, number> {
  const mapa: Record<string, number> = {};
  for (const c of cupons) mapa[c.patrocinador_id] = (mapa[c.patrocinador_id] ?? 0) + 1;
  return mapa;
}

/** Tempo relativo curto: "há 8h", "há 3d". */
export function tempoRelativo(iso: string) {
  const min = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return `há ${Math.max(1, min)}min`;
  if (min < 1440) return `há ${Math.floor(min / 60)}h`;
  return `há ${Math.floor(min / 1440)}d`;
}
