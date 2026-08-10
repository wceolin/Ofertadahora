import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const TITULO = "Política de Privacidade | Ofertas da Hora";
const DESC = "Como tratamos dados de navegação e links de afiliados no Ofertas da Hora.";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESC },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/politica-de-privacidade" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/politica-de-privacidade" }],
  }),
  component: Pagina,
});

function Pagina() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <h1 className="text-3xl font-extrabold">Política de Privacidade</h1>
        <p className="text-muted-foreground">
          Não coletamos dados pessoais nesta página. Utilizamos apenas armazenamento local do seu
          navegador para lembrar sua preferência de tema e a contagem de cliques nos produtos.
        </p>
        <p className="text-muted-foreground">
          Ao clicar em um produto você é direcionado ao site do parceiro, que possui política de
          privacidade própria. Podemos receber comissão por compras realizadas, sem custo adicional
          para você.
        </p>
        <p className="text-muted-foreground">Dúvidas? Escreva para contato@ofertasdahora.com.</p>
      </main>
      <Footer />
    </div>
  );
}
