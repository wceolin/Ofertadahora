import { Ticket } from "lucide-react";
import type { PatrocinadorComImagem } from "@/lib/patrocinadores";
import { useScrollHorizontal } from "@/lib/scroll-horizontal";

interface Props {
  patrocinadores: PatrocinadorComImagem[];
  /** Quantidade de cupons ativos por parceiro. */
  contagens: Record<string, number>;
  onSelecionar: (p: PatrocinadorComImagem) => void;
}

/** Carrossel de logos: no desktop cabem 6 logos na tela, com espaçamento dinâmico. */
export function BannerCarousel({ patrocinadores, contagens, onSelecionar }: Props) {
  const slides = patrocinadores.filter((p) => p.imagemUrl).slice(0, 12);
  const ref = useScrollHorizontal<HTMLDivElement>();
  if (slides.length === 0) return null;

  return (
    <div
      ref={ref}
      className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Patrocinadores"
    >
      <ul className="flex w-max snap-x snap-mandatory gap-3 sm:gap-[clamp(0.5rem,1.2vw,1.25rem)]">
        {slides.map((p) => {
          const total = contagens[p.id] ?? 0;
          return (
            <li
              key={p.id}
              className="w-[53vw] max-w-[12.1rem] shrink-0 snap-start sm:w-[calc((min(100vw,72rem)-2rem-5*clamp(0.5rem,1.2vw,1.25rem))/6)]"
            >
              <button
                type="button"
                onClick={() => onSelecionar(p)}
                aria-label={`Ver cupons de ${p.nome || "parceiro"}`}
                className="group relative flex h-[5.5rem] w-full items-center justify-center overflow-hidden rounded-2xl bg-card shadow-card sm:h-[6.6rem]"
              >
                <img
                  src={p.imagemUrl}
                  alt={p.nome || "Patrocinador"}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {total > 0 && (
                  <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-card/95 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-foreground shadow-card">
                    <Ticket className="size-3 text-primary" aria-hidden="true" />
                    {total} {total === 1 ? "Cupom" : "Cupons"}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
