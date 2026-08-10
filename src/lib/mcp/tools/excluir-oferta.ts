import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "excluir_oferta",
  title: "Excluir oferta",
  description: "Exclui definitivamente um anúncio pelo id. Requer conta de administrador do app.",
  inputSchema: { id: z.string().describe("ID da oferta a excluir.") },
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  handler: async ({ id }, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    const { error } = await supabaseForUser(ctx).from("anuncios").delete().eq("id", id);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return { content: [{ type: "text", text: `Oferta ${id} excluída.` }] };
  },
});
