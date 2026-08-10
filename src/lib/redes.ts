import { useEffect, useState } from "react";
import { Instagram, Send, Music2, MessageCircle } from "lucide-react";

export interface Redes {
  whatsapp: string;
  instagram: string;
  telegram: string;
  tiktok: string;
}

const CHAVE = "ofertas-redes";
const EVENTO = "ofertas-redes-mudou";

export const REDES_PADRAO: Redes = {
  whatsapp:
    "https://wa.me/5567999290033?text=Ol%C3%A1!%20Vi%20as%20ofertas%20na%20sua%20p%C3%A1gina%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.",
  instagram: "https://instagram.com",
  telegram: "https://telegram.org",
  tiktok: "https://tiktok.com",
};

/** Ordem de exibição dos ícones no topo do site. */
export const ORDEM_REDES = [
  { chave: "whatsapp" as const, nome: "WhatsApp", Icone: MessageCircle },
  { chave: "instagram" as const, nome: "Instagram", Icone: Instagram },
  { chave: "telegram" as const, nome: "Telegram", Icone: Send },
  { chave: "tiktok" as const, nome: "TikTok", Icone: Music2 },
];

function ler(): Redes {
  if (typeof window === "undefined") return REDES_PADRAO;
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    return bruto ? { ...REDES_PADRAO, ...(JSON.parse(bruto) as Partial<Redes>) } : REDES_PADRAO;
  } catch {
    return REDES_PADRAO;
  }
}

export function salvarRedes(redes: Redes) {
  window.localStorage.setItem(CHAVE, JSON.stringify(redes));
  window.dispatchEvent(new Event(EVENTO));
}

/** Links das redes sociais, guardados localmente e editáveis no painel. */
export function useRedes() {
  const [redes, setRedes] = useState<Redes>(REDES_PADRAO);

  useEffect(() => {
    const sincronizar = () => setRedes(ler());
    sincronizar();
    window.addEventListener(EVENTO, sincronizar);
    window.addEventListener("storage", sincronizar);
    return () => {
      window.removeEventListener(EVENTO, sincronizar);
      window.removeEventListener("storage", sincronizar);
    };
  }, []);

  return redes;
}
