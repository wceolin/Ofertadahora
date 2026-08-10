import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { naoAutenticado, supabaseForUser } from "../supabase";

export default defineTool({
  name: "criar_oferta",
  title: "Criar oferta",
  description:
    "Cria um novo anúncio/oferta. Requer conta de administrador do app; caso contrário o banco recusa.",
  inputSchema: {
    titulo: z.string().describe("Título da oferta."),
    link: z.string().describe("Link de afiliado (URL completa)."),
    preco: z.string().optional().describe("Preço exibido, ex: R$ 99,90."),
    categoria: z.string().optional().describe("Categoria, ex: Tecnologia."),
    descricao: z.string().optional(),
    cupom: z.string().optional().describe("Código de cupom exibido no card."),
    selo: z.string().optional().describe("Selo: Oferta, Mais vendido, Promoção ou Novo."),
    destaque: z.boolean().optional().describe("Se aparece no carrossel de destaques."),
    ativo: z.boolean().optional().describe("Padrão true."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) return naoAutenticado();
    const { data, error } = await supabaseForUser(ctx)
      .from("anuncios")
      .insert({
        titulo: input.titulo,
        link: input.link,
        preco: input.preco ?? "",
        categoria: input.categoria ?? "",
        descricao: input.descricao ?? "",
        cupom: input.cupom ?? "",
        selo: input.selo ?? "",
        destaque: input.destaque ?? false,
        ativo: input.ativo ?? true,
      })
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { oferta: data },
    };
  },
});
