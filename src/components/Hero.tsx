import { motion } from "motion/react";
import logo from "@/assets/logo.png.asset.json";
import { BannerCarousel } from "./BannerCarousel";
import type { PatrocinadorComImagem } from "@/lib/patrocinadores";
import { ORDEM_REDES, useRedes } from "@/lib/redes";

interface Props {
  patrocinadores: PatrocinadorComImagem[];
  contagens: Record<string, number>;
  onSelecionarParceiro: (p: PatrocinadorComImagem) => void;
}

export function Hero({ patrocinadores, contagens, onSelecionarParceiro }: Props) {
  const redes = useRedes();

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-6xl px-4 pt-4 pb-3"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Logotipo Ofertas da Hora"
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-xl bg-card object-cover shadow-card"
          />
          <h1 className="truncate text-base font-extrabold tracking-tight sm:text-lg">
            <span className="texto-gradiente">Ofertas da Hora</span>
          </h1>
        </div>
        <div className="shrink-0">
          <p className="mb-1 text-center text-xs text-muted-foreground">Entre para nossos Grupos</p>
          <ul className="flex shrink-0 gap-1">
            {ORDEM_REDES.map(({ chave, nome, Icone }) => (
              <li key={chave}>
                <a
                  href={redes[chave]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={nome}
                  className="flex size-8 items-center justify-center rounded-full superficie-vidro shadow-card transition-transform duration-200 hover:scale-110"
                >
                  <Icone className="size-4 text-primary" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {patrocinadores.length > 0 && (
        <div className="mt-3">
          <BannerCarousel
            patrocinadores={patrocinadores}
            contagens={contagens}
            onSelecionar={onSelecionarParceiro}
          />
        </div>
      )}
    </motion.section>
  );
}
