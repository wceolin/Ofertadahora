import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SearchBar } from "@/components/SearchBar";
import { Categories } from "@/components/Categories";
import { ProductGrid } from "@/components/ProductGrid";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { Footer } from "@/components/Footer";
import { FloatingButtons } from "@/components/FloatingButtons";
import { CouponsDialog } from "@/components/CouponsDialog";
import { CATEGORIAS, useAnunciosPublicos } from "@/lib/anuncios";
import { usePatrocinadoresPublicos, type PatrocinadorComImagem } from "@/lib/patrocinadores";
import { contarPorParceiro, useCuponsPublicos } from "@/lib/cupons";

const TITULO = "Ofertas da Hora | Ofertas e produtos selecionados";
const DESC =
  "Curadoria diária de ofertas em tecnologia, casa, beleza, moda e mais. Clique e aproveite os melhores preços.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESC },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Ofertas da Hora",
          description: DESC,
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: anuncios = [], isLoading } = useAnunciosPublicos();
  const { data: patrocinadores = [] } = usePatrocinadoresPublicos();
  const { data: cupons = [] } = useCuponsPublicos();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [parceiro, setParceiro] = useState<PatrocinadorComImagem | null>(null);

  const contagens = useMemo(() => contarPorParceiro(cupons), [cupons]);

  const porBusca = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return anuncios.filter(
      (a) =>
        termo === "" ||
        a.titulo.toLowerCase().includes(termo) ||
        a.categoria.toLowerCase().includes(termo),
    );
  }, [anuncios, busca]);

  const filtrados = useMemo(
    () => porBusca.filter((a) => categoria === "Todas" || a.categoria === categoria),
    [porBusca, categoria],
  );

  const destaques = useMemo(() => porBusca.filter((a) => a.destaque), [porBusca]);

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero
          patrocinadores={patrocinadores}
          contagens={contagens}
          onSelecionarParceiro={setParceiro}
        />

        <div className="mx-auto max-w-6xl space-y-8 px-4 pb-6">
          <SearchBar valor={busca} onChange={setBusca} />

          {destaques.length > 0 && (
            <section aria-labelledby="destaques">
              <motion.h2
                id="destaques"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-4 text-xl font-extrabold"
              >
                🔥 Anúncios em destaque
              </motion.h2>
              <FeaturedCarousel anuncios={destaques} />
            </section>
          )}

          <section aria-labelledby="todos" className="space-y-4">
            <h2 id="todos" className="text-xl font-extrabold">
              Todas as Ofertas
            </h2>
            <Categories categorias={[...CATEGORIAS]} ativa={categoria} onSelect={setCategoria} />
            {isLoading ? (
              <p className="rounded-2xl superficie-vidro p-8 text-center text-muted-foreground">
                Carregando anúncios…
              </p>
            ) : (
              <ProductGrid anuncios={filtrados} />
            )}
          </section>
        </div>
      </main>
      <Footer />
      <FloatingButtons />
      <CouponsDialog
        parceiro={parceiro}
        cupons={cupons.filter((c) => c.patrocinador_id === parceiro?.id)}
        onClose={() => setParceiro(null)}
      />
    </div>
  );
}
