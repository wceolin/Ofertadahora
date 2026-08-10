import { motion } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { registrarClique, seloLabel, type AnuncioComImagens } from "@/lib/anuncios";
import { usePatrocinadoresPublicos } from "@/lib/patrocinadores";
import { cn } from "@/lib/utils";

interface Props {
  anuncio: AnuncioComImagens;
  index?: number;
  /** Versão reduzida usada no carrossel de destaques. */
  compacto?: boolean;
}

export function ProductCard({ anuncio, index = 0, compacto = false }: Props) {
  const selo = seloLabel(anuncio.selo);
  const capa = anuncio.imagensUrl[0];
  const { data: parceiros = [] } = usePatrocinadoresPublicos();
  const parceiro = anuncio.patrocinador_id
    ? parceiros.find((p) => p.id === anuncio.patrocinador_id)
    : undefined;
  const icone = parceiro?.iconeUrl;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-card transition-shadow duration-300",
        selo && "shadow-brilho",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-muted",
          compacto ? "aspect-[16/9]" : "aspect-[4/3]",
        )}
      >
        {capa && (
          <img
            src={capa}
            alt={anuncio.titulo}
            loading="lazy"
            decoding="async"
            width={768}
            height={576}
            className="size-full object-cover transition-transform duration-500 hover:scale-105"
          />
        )}
        {selo && (
          <span className="absolute top-2 left-2 rounded-full fundo-gradiente px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground shadow-card">
            {selo}
          </span>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col", compacto ? "gap-1 p-3" : "gap-1.5 p-3.5")}>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
            {anuncio.categoria}
          </span>
          {anuncio.cupom?.trim() && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold tracking-wide text-foreground">
              🏷️ {anuncio.cupom.trim()}
            </span>
          )}
        </div>
        <h3 className={cn("leading-snug font-bold", compacto ? "text-sm" : "text-sm sm:text-base")}>
          {anuncio.titulo}
        </h3>
        {!compacto && (
          <p className="line-clamp-2 text-xs text-muted-foreground">{anuncio.descricao}</p>
        )}
        {anuncio.localizacao && !compacto && (
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <MapPin className="size-3 shrink-0" aria-hidden="true" /> {anuncio.localizacao}
          </p>
        )}
        {(anuncio.preco || icone) && (
          <div
            className={cn(
              "flex items-center justify-between gap-2",
              compacto ? "text-base" : "text-lg sm:text-xl",
            )}
          >
            <p className="truncate font-extrabold texto-gradiente">{anuncio.preco}</p>
            {icone && (
              <img
                src={icone}
                alt={parceiro?.nome ? `Oferta na ${parceiro.nome}` : "Parceiro"}
                loading="lazy"
                className="h-[1em] w-auto shrink-0 rounded object-contain"
              />
            )}
          </div>
        )}

        <Button
          asChild
          className={cn(
            "mt-auto w-full rounded-xl fundo-gradiente font-bold text-primary-foreground hover:opacity-90",
            compacto ? "h-9 text-xs" : "h-10 text-sm",
          )}
        >
          <a
            href={anuncio.link || "#"}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => void registrarClique(anuncio.id)}
          >
            Ver Oferta
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </motion.article>
  );
}
