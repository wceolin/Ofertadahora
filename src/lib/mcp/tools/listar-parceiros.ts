import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "listar_parceiros",
  title: "Listar parceiros",
  description: "Lista os parceiros/patrocinadores cadastrados, com id, nome, link e cliques.",
  inputSchema: {
    apenas_ativos: z.boolean().optional().describe("Padrão true."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ apenas_ativos }, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    let query = supabaseForUser(ctx)
      .from("patrocinadores")
      .select("*")
      .order("created_at", { ascending: false });
    if (apenas_ativos !== false) query = query.eq("ativo", true);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { parceiros: data ?? [] },
    };
  },
});
