import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const TITULO = "Termos de Uso | Ofertas da Hora";
const DESC = "Condições de uso da página de ofertas e links de afiliados do Ofertas da Hora.";

export const Route = createFileRoute("/termos-de-uso")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESC },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/termos-de-uso" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/termos-de-uso" }],
  }),
  component: Pagina,
});

function Pagina() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <h1 className="text-3xl font-extrabold">Termos de Uso</h1>
        <p className="text-muted-foreground">
          Os produtos exibidos são indicações de terceiros. Preços e disponibilidade podem mudar a
          qualquer momento e são de responsabilidade das lojas parceiras.
        </p>
        <p className="text-muted-foreground">
          Não realizamos vendas, entregas ou trocas. Qualquer atendimento sobre pedidos deve ser
          feito diretamente com a loja onde a compra foi concluída.
        </p>
        <p className="text-muted-foreground">
          Ao continuar navegando você concorda com estes termos.
        </p>
      </main>
      <Footer />
    </div>
  );
}
