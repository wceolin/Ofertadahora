import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { resolverImagens } from "@/lib/anuncios";

export interface Patrocinador {
  id: string;
  nome: string;
  imagem: string;
  icone: string;
  link: string;
  ativo: boolean;
  ordem: number;
  cliques: number;
  created_at: string;
}

export type PatrocinadorComImagem = Patrocinador & { imagemUrl: string; iconeUrl: string };

async function comImagem(lista: Patrocinador[]): Promise<PatrocinadorComImagem[]> {
  const mapa = await resolverImagens(lista.flatMap((p) => [p.imagem, p.icone]));
  return lista.map((p) => ({
    ...p,
    imagemUrl: mapa[p.imagem] ?? "",
    iconeUrl: mapa[p.icone] ?? "",
  }));
}

/** Patrocinadores ativos, na ordem definida no painel. */
export function usePatrocinadoresPublicos() {
  return useQuery({
    queryKey: ["patrocinadores", "publicos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patrocinadores")
        .select("*")
        .eq("ativo", true)
        .order("ordem", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return comImagem((data ?? []) as Patrocinador[]);
    },
  });
}

/** Todos os patrocinadores (somente administradores leem os inativos). */
export function usePatrocinadoresAdmin() {
  return useQuery({
    queryKey: ["patrocinadores", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patrocinadores")
        .select("*")
        .order("ordem", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return comImagem((data ?? []) as Patrocinador[]);
    },
  });
}

export async function registrarCliquePatrocinador(id: string) {
  await supabase.rpc("registrar_clique_patrocinador", { _id: id });
}
