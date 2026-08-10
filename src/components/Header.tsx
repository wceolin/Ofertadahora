import { Link } from "@tanstack/react-router";
import { Moon, Sun, Share2, Link as LinkIcon, Lock, Bell, BellOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTema } from "@/lib/tema";
import { useIsAdmin } from "@/lib/anuncios";
import { useNotificacoes } from "@/lib/push";

export function Header() {
  const { dark, alternar } = useTema();
  const { data } = useIsAdmin();
  const notificacoes = useNotificacoes();

  const compartilhar = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: "Ofertas da Hora", url });
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copiado!");
  };

  const copiar = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link da página copiado!");
  };

  return (
    <header className="sticky top-0 z-40 superficie-vidro">
      <nav className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-2">
        <Link
          to="/"
          className="flex items-center gap-2 truncate text-sm font-extrabold tracking-tight"
        >
          <img
            src="/logo.png"
            alt="Logotipo Ofertas da Hora"
            className="size-7 shrink-0 rounded-lg object-cover shadow-sm"
          />
          <span className="texto-gradiente truncate">Ofertas da Hora</span>
        </Link>
        <div className="flex shrink-0 items-center">
          {notificacoes.disponivel && (
            <Button
              variant="ghost"
              size="icon"
              className="size-10"
              aria-label={
                notificacoes.ativo ? "Desativar alertas de ofertas" : "Ativar alertas de ofertas"
              }
              onClick={async () => {
                try {
                  await notificacoes.alternar();
                  toast.success(notificacoes.ativo ? "Alertas desativados." : "Alertas ativados!");
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Não foi possível ativar.");
                }
              }}
            >
              {notificacoes.ativo ? <BellOff /> : <Bell />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label="Copiar link da página"
            onClick={copiar}
          >
            <LinkIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label="Compartilhar página"
            onClick={compartilhar}
          >
            <Share2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}
            onClick={alternar}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
          {data?.isAdmin && (
            <Button variant="ghost" size="icon" className="size-10" asChild>
              <Link to="/admin" aria-label="Painel administrativo">
                <Lock />
              </Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}
