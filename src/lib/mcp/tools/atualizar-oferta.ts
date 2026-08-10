import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "atualizar_oferta",
  title: "Atualizar oferta",
  description:
    "Atualiza campos de um anúncio existente pelo id. Requer conta de administrador do app.",
  inputSchema: {
    id: z.string().describe("ID da oferta."),
    titulo: z.string().optional(),
    link: z.string().optional(),
    preco: z.string().optional(),
    categoria: z.string().optional(),
    descricao: z.string().optional(),
    cupom: z.string().optional(),
    selo: z.string().optional(),
    destaque: z.boolean().optional(),
    ativo: z.boolean().optional(),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ id, ...campos }, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    const patch = Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== undefined));
    if (Object.keys(patch).length === 0)
      return { content: [{ type: "text", text: "Nenhum campo para atualizar." }], isError: true };

    const { data, error } = await supabaseForUser(ctx)
      .from("anuncios")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { oferta: data },
    };
  },
});
