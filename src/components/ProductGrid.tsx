import { ProductCard } from "./ProductCard";
import type { AnuncioComImagens } from "@/lib/anuncios";

interface Props {
  anuncios: AnuncioComImagens[];
}

export function ProductGrid({ anuncios }: Props) {
  if (anuncios.length === 0) {
    return (
      <p className="rounded-2xl superficie-vidro p-8 text-center text-muted-foreground">
        Nenhum anúncio encontrado. Tente outra busca ou categoria.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {anuncios.map((a, i) => (
        <ProductCard key={a.id} anuncio={a} index={i} />
      ))}
    </div>
  );
}
