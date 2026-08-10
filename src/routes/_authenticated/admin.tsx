import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { AdminPanel } from "@/components/AdminPanel";

const TITULO = "Painel administrativo | Ofertas da Hora";
const DESC = "Gerencie os anúncios exibidos no Ofertas da Hora.";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="min-h-screen">
      <Header />
      <main className="px-4">
        <AdminPanel />
      </main>
    </div>
  ),
});
