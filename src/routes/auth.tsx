import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { garantirAdminPrincipal } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TITULO = "Entrar | Ofertas da Hora";
const DESC = "Acesse sua conta para gerenciar os anúncios do Ofertas da Hora.";

function destinoSeguro(next: string | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { next?: string } =>
    typeof s.next === "string" ? { next: s.next } : {},

  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const proximo = destinoSeguro(next);
  const voltar = () => {
    if (proximo) window.location.href = proximo;
    else navigate({ to: "/", replace: true });
  };
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        void garantirAdminPrincipal().catch(() => {});
        voltar();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, proximo]);

  const submeter = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    try {
      if (modo === "criar") {
        const { error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            emailRedirectTo: proximo
              ? `${window.location.origin}${proximo}`
              : window.location.origin,
          },
        });
        if (error) throw error;
        toast.success("Conta criada! Confira seu e-mail para confirmar o acesso.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        await garantirAdminPrincipal().catch(() => {});
        voltar();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível continuar.");
    } finally {
      setCarregando(false);
    }
  };

  const google = async () => {
    setCarregando(true);
    try {
      const redirectTo = proximo ? `${window.location.origin}${proximo}` : window.location.origin;
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      toast.error(
        "Para ativar o login com Google, configure as chaves do Google OAuth (Client ID / Secret) no painel do Supabase em Authentication > Providers > Google.",
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm space-y-5 rounded-3xl bg-card p-6 shadow-card">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-extrabold texto-gradiente">Ofertas da Hora</h1>
          <p className="text-sm text-muted-foreground">
            {modo === "entrar" ? "Entre na sua conta" : "Crie sua conta"}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-12 w-full rounded-2xl font-semibold"
          onClick={google}
        >
          Continuar com Google
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={submeter} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              type="password"
              required
              minLength={6}
              maxLength={72}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            />
          </div>
          <Button
            type="submit"
            disabled={carregando}
            className="h-12 w-full rounded-2xl fundo-gradiente font-bold text-primary-foreground"
          >
            {modo === "entrar" ? "Entrar" : "Criar conta"}
          </Button>
        </form>

        <button
          type="button"
          className="w-full text-sm text-muted-foreground underline"
          onClick={() => setModo(modo === "entrar" ? "criar" : "entrar")}
        >
          {modo === "entrar" ? "Não tem conta? Criar agora" : "Já tenho uma conta"}
        </button>

        <Link to="/" className="block text-center text-sm text-muted-foreground">
          Voltar para a home
        </Link>
      </div>
    </main>
  );
}
