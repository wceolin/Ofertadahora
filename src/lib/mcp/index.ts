import { auth, defineMcp } from "@lovable.dev/mcp-js";
import atualizarOferta from "./tools/atualizar-oferta";
import criarOferta from "./tools/criar-oferta";
import excluirOferta from "./tools/excluir-oferta";
import listarCupons from "./tools/listar-cupons";
import listarOfertas from "./tools/listar-ofertas";
import listarParceiros from "./tools/listar-parceiros";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "ofertas-da-hora",
  title: "Ofertas da Hora",
  version: "0.1.0",
  instructions:
    "Ferramentas do Ofertas da Hora, um catálogo de ofertas de afiliados. Use listar_ofertas, listar_cupons e listar_parceiros para consultar o catálogo. criar_oferta, atualizar_oferta e excluir_oferta gerenciam anúncios e só funcionam para contas administradoras do app.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listarOfertas,
    criarOferta,
    atualizarOferta,
    excluirOferta,
    listarCupons,
    listarParceiros,
  ],
});
