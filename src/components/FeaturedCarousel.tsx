import { ProductCard } from "./ProductCard";
import type { AnuncioComImagens } from "@/lib/anuncios";
import { useScrollHorizontal } from "@/lib/scroll-horizontal";

interface Props {
  anuncios: AnuncioComImagens[];
}

export function FeaturedCarousel({ anuncios }: Props) {
  const ref = useScrollHorizontal<HTMLDivElement>();
  if (anuncios.length === 0) return null;

  return (
    <div
      ref={ref}
      className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max snap-x snap-mandatory gap-3">
        {anuncios.map((a, i) => (
          <li key={a.id} className="w-[62vw] max-w-[230px] shrink-0 snap-start sm:w-56">
            <ProductCard anuncio={a} index={i} compacto />
          </li>
        ))}
      </ul>
    </div>
  );
}
