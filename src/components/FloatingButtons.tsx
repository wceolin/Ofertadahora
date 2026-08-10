import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const WHATSAPP =
  "https://wa.me/5567999290033?text=Ol%C3%A1!%20Vi%20as%20ofertas%20na%20sua%20p%C3%A1gina%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.";

export function FloatingButtons() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisivel(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {visivel && (
          <motion.button
            key="topo"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            type="button"
            aria-label="Voltar ao topo"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex size-12 items-center justify-center rounded-full superficie-vidro shadow-card"
          >
            <ArrowUp className="size-5 text-foreground" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="flex size-14 items-center justify-center rounded-full fundo-gradiente shadow-brilho transition-transform duration-200 hover:scale-105"
      >
        <MessageCircle className="size-6 text-primary-foreground" aria-hidden="true" />
      </a>
    </div>
  );
}
