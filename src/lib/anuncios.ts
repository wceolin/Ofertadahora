import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Anuncio {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  preco: string;
  localizacao: string;
  link: string;
  selo: string;
  cupom: string;
  imagens: string[];
  ativo: boolean;
  destaque: boolean;
  cliques: number;
  patrocinador_id: string | null;
  created_at: string;
}

export type AnuncioComImagens = Anuncio & { imagensUrl: string[] };

export const CATEGORIAS = [
  "Tecnologia",
  "Casa",
  "Saúde",
  "Beleza",
  "Moda",
  "Livros",
  "Ferramentas",
] as const;

export const SELOS = [
  { value: "", label: "Sem selo" },
  { value: "Oferta", label: "🔥 Oferta" },
  { value: "Mais vendido", label: "⭐ Mais vendido" },
  { value: "Promoção", label: "💥 Promoção" },
  { value: "Novo", label: "🆕 Novo" },
];

export const seloLabel = (selo?: string) =>
  SELOS.find((s) => s.value === selo && s.value !== "")?.label ?? null;

const BUCKET = "anuncios";

/** Gera URLs exibíveis para caminhos do storage (o bucket é privado). */
export async function resolverImagens(caminhos: string[]): Promise<Record<string, string>> {
  const mapa: Record<string, string> = {};
  const paraAssinar: string[] = [];

  for (const c of caminhos) {
    if (!c) continue;
    if (/^https?:\/\//.test(c) || c.startsWith("/")) mapa[c] = c;
    else paraAssinar.push(c);
  }

  if (paraAssinar.length > 0) {
    const { data } = await supabase.storage
      .from(BUCKET)
      .createSignedUrls([...new Set(paraAssinar)], 60 * 60 * 24);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) mapa[item.path] = item.signedUrl;
    }
  }

  return mapa;
}

async function comImagens(lista: Anuncio[]): Promise<AnuncioComImagens[]> {
  const mapa = await resolverImagens(lista.flatMap((a) => a.imagens ?? []));
  return lista.map((a) => ({
    ...a,
    imagensUrl: (a.imagens ?? []).map((c) => mapa[c]).filter(Boolean),
  }));
}

/** Anúncios ativos, do mais recente para o mais antigo. */
export function useAnunciosPublicos() {
  return useQuery({
    queryKey: ["anuncios", "publicos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anuncios")
        .select("*")
        .eq("ativo", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return comImagens((data ?? []) as Anuncio[]);
    },
  });
}

/** Todos os anúncios (apenas administradores conseguem ler os inativos). */
export function useAnunciosAdmin() {
  return useQuery({
    queryKey: ["anuncios", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anuncios")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return comImagens((data ?? []) as Anuncio[]);
    },
  });
}

export function useIsAdmin() {
  return useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) return { user: null, isAdmin: false };
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      return { user, isAdmin: Boolean(data) };
    },
  });
}

export async function registrarClique(id: string) {
  await supabase.rpc("registrar_clique", { _id: id });
}
