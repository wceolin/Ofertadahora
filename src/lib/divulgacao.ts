import type { Anuncio } from "@/lib/anuncios";

/** Monta o texto pronto para divulgação em grupos de ofertas. */
export function textoDivulgacao(a: Pick<Anuncio, "titulo" | "preco" | "cupom" | "link">) {
  const preco = (a.preco ?? "").trim().replace(/^R\$\s*/i, "");
  const linhas = [`🔥 ${a.titulo}`, ""];
  if (preco) linhas.push(`💰 R$ ${preco} 😱😱`, "");
  if ((a.cupom ?? "").trim()) linhas.push(`🏷️ Cupom: ${a.cupom.trim()}`, "");
  linhas.push(`🔗 ${a.link ?? ""}`);
  return linhas.join("\n");
}
