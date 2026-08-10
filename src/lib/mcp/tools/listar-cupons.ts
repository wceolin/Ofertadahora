import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "listar_cupons",
  title: "Listar cupons",
  description: "Lista os cupons e promoções cadastrados, opcionalmente de um parceiro específico.",
  inputSchema: {
    patrocinador_id: z.string().optional().describe("Filtra cupons de um parceiro."),
    apenas_ativos: z.boolean().optional().describe("Padrão true."),
    limite: z.number().int().optional().describe("Máximo retornado (padrão 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ patrocinador_id, apenas_ativos, limite }, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    const max = Math.min(Math.max(limite ?? 20, 1), 100);
    let query = supabaseForUser(ctx)
      .from("cupons")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(max);
    if (apenas_ativos !== false) query = query.eq("ativo", true);
    if (patrocinador_id) query = query.eq("patrocinador_id", patrocinador_id);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { cupons: data ?? [] },
    };
  },
});
