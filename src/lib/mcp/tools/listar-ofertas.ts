import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "listar_ofertas",
  title: "Listar ofertas",
  description:
    "Lista os anúncios/ofertas do Ofertas da Hora, com filtro opcional por categoria, texto e status.",
  inputSchema: {
    categoria: z.string().optional().describe("Filtra por categoria exata, ex: Tecnologia."),
    busca: z.string().optional().describe("Texto buscado no título da oferta."),
    apenas_ativas: z.boolean().optional().describe("Padrão true: retorna só ofertas ativas."),
    limite: z.number().int().optional().describe("Máximo de ofertas retornadas (padrão 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ categoria, busca, apenas_ativas, limite }, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    const max = Math.min(Math.max(limite ?? 20, 1), 100);
    let query = supabaseForUser(ctx)
      .from("anuncios")
      .select(
        "id,titulo,descricao,categoria,preco,link,cupom,selo,ativo,destaque,cliques,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(max);

    if (apenas_ativas !== false) query = query.eq("ativo", true);
    if (categoria) query = query.eq("categoria", categoria);
    if (busca) query = query.ilike("titulo", `%${busca}%`);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { ofertas: data ?? [] },
    };
  },
});
