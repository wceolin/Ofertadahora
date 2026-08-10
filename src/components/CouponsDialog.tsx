import { useState } from "react";
import { Ticket, Check } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { tempoRelativo, type Cupom } from "@/lib/cupons";
import { registrarCliquePatrocinador, type PatrocinadorComImagem } from "@/lib/patrocinadores";
import { cn } from "@/lib/utils";

interface Props {
  parceiro: PatrocinadorComImagem | null;
  cupons: Cupom[];
  onClose: () => void;
}

const ABAS = [
  { value: "cupom", label: "Cupons" },
  { value: "promocao", label: "Promoções" },
];

export function CouponsDialog({ parceiro, cupons, onClose }: Props) {
  const [aba, setAba] = useState("cupom");
  const [revelados, setRevelados] = useState<Record<string, boolean>>({});

  const lista = cupons.filter((c) => (c.tipo || "cupom") === aba);
  const logo = parceiro?.iconeUrl || parceiro?.imagemUrl || "";

  const pegarCupom = async (c: Cupom) => {
    try {
      await navigator.clipboard.writeText(c.codigo);
      toast.success("Código copiado com sucesso!");
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
    setRevelados((r) => ({ ...r, [c.id]: true }));
    if (parceiro) void registrarCliquePatrocinador(parceiro.id);
    const destino = c.link || parceiro?.link;
    if (destino) window.open(destino, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={Boolean(parceiro)} onOpenChange={(aberto) => !aberto && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {logo && (
              <img
                src={logo}
                alt=""
                className="size-11 shrink-0 rounded-xl bg-muted object-cover"
              />
            )}
            <div className="min-w-0 text-left">
              <DialogTitle className="truncate">{parceiro?.nome || "Parceiro"}</DialogTitle>
              <DialogDescription>
                {cupons.length} {cupons.length === 1 ? "oferta ativa" : "ofertas ativas"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex gap-2 border-b border-border">
          {ABAS.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => setAba(a.value)}
              className={cn(
                "-mb-px border-b-2 px-3 pb-2 text-sm font-bold transition-colors",
                aba === a.value
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>

        {lista.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhum item nesta aba por enquanto.
          </p>
        ) : (
          <ul className="space-y-3">
            {lista.map((c) => {
              const revelado = revelados[c.id];
              const sufixo = c.codigo.slice(-3) || "•••";
              return (
                <li key={c.id} className="space-y-2 rounded-2xl bg-card p-3 shadow-card">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    {logo && (
                      <img
                        src={logo}
                        alt=""
                        loading="lazy"
                        className="size-10 shrink-0 rounded-lg bg-muted object-cover"
                      />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-bold">{c.titulo || parceiro?.nome}</p>
                      {c.desconto && (
                        <p className="text-base font-extrabold texto-gradiente">{c.desconto}</p>
                      )}
                      {c.descricao && (
                        <p className="text-xs text-muted-foreground">{c.descricao}</p>
                      )}
                      <p className="text-[11px] text-muted-foreground">
                        {tempoRelativo(c.created_at)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => pegarCupom(c)}
                    className="relative flex h-11 w-full items-center justify-center overflow-hidden rounded-xl fundo-gradiente text-sm font-bold text-primary-foreground"
                  >
                    {revelado ? (
                      <span className="flex items-center gap-2 px-4 tracking-wider">
                        <Check className="size-4" aria-hidden="true" /> {c.codigo || "Sem código"}
                      </span>
                    ) : (
                      <>
                        <span className="flex items-center gap-2 pr-16">
                          <Ticket className="size-4" aria-hidden="true" /> Ver cupom
                        </span>
                        <span className="absolute top-0 right-0 flex h-full items-center border-l border-dashed border-primary-foreground/60 bg-background/85 px-3 text-xs font-bold tracking-widest text-foreground blur-[2px]">
                          {sufixo}
                        </span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
