import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Eye,
  LogOut,
  BarChart3,
  Upload,
  Star,
  GripVertical,
  X,
  Bell,
  ClipboardCopy,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { definirPapelAdmin, listarAdmins } from "@/lib/admin.functions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SponsorAdmin } from "@/components/SponsorAdmin";
import { CouponAdmin } from "@/components/CouponAdmin";
import { SocialAdmin } from "@/components/SocialAdmin";
import { usePatrocinadoresAdmin } from "@/lib/patrocinadores";
import { enviarNotificacaoPush } from "@/lib/push.functions";
import { textoDivulgacao } from "@/lib/divulgacao";
import {
  CATEGORIAS,
  SELOS,
  resolverImagens,
  useAnunciosAdmin,
  useIsAdmin,
  type Anuncio,
} from "@/lib/anuncios";

type Form = Omit<Anuncio, "id" | "created_at" | "cliques"> & { id?: string };

const vazio: Form = {
  titulo: "",
  descricao: "",
  categoria: CATEGORIAS[0],
  preco: "",
  localizacao: "",
  link: "",
  selo: "",
  cupom: "",
  imagens: [],
  ativo: true,
  destaque: false,
  patrocinador_id: null,
};

export function AdminPanel() {
  const { data: perfil, isLoading: carregandoPerfil } = useIsAdmin();
  const { data: anuncios = [], isLoading, refetch } = useAnunciosAdmin();
  const { data: parceiros = [] } = usePatrocinadoresAdmin();

  const queryClient = useQueryClient();

  const [form, setForm] = useState<Form | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [excluir, setExcluir] = useState<string | null>(null);
  const [novoAdmin, setNovoAdmin] = useState("");
  const [admins, setAdmins] = useState<{ id: string; email: string }[]>([]);
  const arrastando = useRef<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const abrirForm = (dados: Form) => {
    setForm(dados);
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  useEffect(() => {
    if (perfil?.isAdmin) {
      listarAdmins()
        .then(setAdmins)
        .catch(() => {});
    }
  }, [perfil?.isAdmin]);

  useEffect(() => {
    if (form?.imagens?.length) {
      resolverImagens(form.imagens).then((m) => setPreviews((p) => ({ ...p, ...m })));
    }
  }, [form?.imagens]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return anuncios.filter(
      (a) =>
        (categoria === "Todas" || a.categoria === categoria) &&
        (status === "Todos" ||
          (status === "Ativo" && a.ativo) ||
          (status === "Inativo" && !a.ativo) ||
          (status === "Destaque" && a.destaque)) &&
        (termo === "" ||
          a.titulo.toLowerCase().includes(termo) ||
          a.categoria.toLowerCase().includes(termo)),
    );
  }, [anuncios, busca, categoria, status]);

  if (carregandoPerfil) {
    return <p className="py-16 text-center text-muted-foreground">Carregando…</p>;
  }

  if (!perfil?.isAdmin) {
    return (
      <div className="mx-auto mt-16 max-w-md space-y-3 rounded-3xl bg-card p-6 text-center shadow-card">
        <h1 className="text-xl font-bold">Acesso restrito</h1>
        <p className="text-sm text-muted-foreground">Esta área é exclusiva para administradores.</p>
      </div>
    );
  }

  const atualizar = async () => {
    await refetch();
    await queryClient.invalidateQueries({ queryKey: ["anuncios"] });
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id, ...resto } = form as Form & { updated_at?: string };
    const { updated_at: _ua, ...campos } = resto;
    const { error } = id
      ? await supabase.from("anuncios").update(campos).eq("id", id)
      : await supabase.from("anuncios").insert(campos);
    if (error) return toast.error(error.message);
    setForm(null);
    await atualizar();
    toast.success("Anúncio salvo!");
  };

  const remover = async (id: string) => {
    const { error } = await supabase.from("anuncios").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setExcluir(null);
    await atualizar();
    toast.success("Anúncio excluído.");
  };

  const duplicar = async (id: string) => {
    const original = anuncios.find((a) => a.id === id);
    if (!original) return;
    const { id: _i, created_at: _c, cliques: _cl, imagensUrl: _u, ...campos } = original;
    const { error } = await supabase
      .from("anuncios")
      .insert({ ...campos, titulo: `${campos.titulo} (cópia)`, ativo: false });
    if (error) return toast.error(error.message);
    await atualizar();
    toast.success("Anúncio duplicado (inativo).");
  };

  const alternarCampo = async (id: string, campo: "ativo" | "destaque", valor: boolean) => {
    const { error } = await supabase
      .from("anuncios")
      .update(campo === "ativo" ? { ativo: valor } : { destaque: valor })
      .eq("id", id);
    if (error) return toast.error(error.message);
    await atualizar();
  };

  const enviarImagens = async (arquivos: FileList | null) => {
    if (!arquivos || !form) return;
    const caminhos: string[] = [];
    for (const arquivo of Array.from(arquivos)) {
      if (arquivo.size > 5 * 1024 * 1024) {
        toast.error(`${arquivo.name} passa de 5MB.`);
        continue;
      }
      const ext = arquivo.name.split(".").pop() ?? "jpg";
      const caminho = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("anuncios").upload(caminho, arquivo);
      if (error) {
        toast.error(error.message);
        continue;
      }
      caminhos.push(caminho);
    }
    if (caminhos.length) {
      setForm({ ...form, imagens: [...form.imagens, ...caminhos] });
      toast.success("Imagens enviadas.");
    }
  };

  const reordenar = (destino: number) => {
    const origem = arrastando.current;
    if (origem === null || !form || origem === destino) return;
    const lista = [...form.imagens];
    const [item] = lista.splice(origem, 1);
    lista.splice(destino, 0, item);
    arrastando.current = null;
    setForm({ ...form, imagens: lista });
  };

  const campo = (id: keyof Form, label: string, tipo: "text" | "url" = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={String(id)}>{label}</Label>
      <Input
        id={String(id)}
        type={tipo}
        maxLength={tipo === "url" ? 2000 : 200}
        value={(form?.[id] as string) ?? ""}
        onChange={(e) => setForm({ ...(form as Form), [id]: e.target.value })}
      />
    </div>
  );

  const gerirAdmin = async (admin: boolean) => {
    try {
      await definirPapelAdmin({ data: { email: novoAdmin, admin } });
      setNovoAdmin("");
      setAdmins(await listarAdmins());
      toast.success(admin ? "Administrador adicionado." : "Acesso removido.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar.");
    }
  };

  const notificar = async (a: (typeof anuncios)[number]) => {
    try {
      const corpo = [a.preco, a.cupom ? `Cupom: ${a.cupom}` : ""].filter(Boolean).join(" · ");
      const r = await enviarNotificacaoPush({
        data: {
          titulo: `🔥 ${a.titulo}`,
          corpo,
          url: a.link || "/",
          ...(a.imagensUrl[0] ? { imagem: a.imagensUrl[0] } : {}),
        },
      });
      toast.success(
        r.total === 0
          ? "Nenhum dispositivo inscrito ainda."
          : `Notificação enviada para ${r.enviados} de ${r.total} dispositivos.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível enviar a notificação.");
    }
  };

  const copiarTexto = async (a: (typeof anuncios)[number]) => {
    try {
      await navigator.clipboard.writeText(textoDivulgacao(a));
      toast.success("Texto copiado para a área de transferência!");
    } catch {
      toast.error("Não foi possível copiar o texto.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 py-8">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">Painel de anúncios</h1>
          <p className="truncate text-sm text-muted-foreground">
            {anuncios.length} anúncios · {perfil.user?.email}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11 shrink-0"
          aria-label="Sair da conta"
          onClick={async () => {
            await queryClient.cancelQueries();
            queryClient.clear();
            await supabase.auth.signOut();
            window.location.href = "/auth";
          }}
        >
          <LogOut />
        </Button>
      </header>

      <Tabs defaultValue="anuncios" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 rounded-2xl">
          <TabsTrigger value="anuncios">Anúncios</TabsTrigger>
          <TabsTrigger value="parceiros">Parceiros</TabsTrigger>
          <TabsTrigger value="cupons">Cupons</TabsTrigger>
          <TabsTrigger value="config">Config.</TabsTrigger>
        </TabsList>

        <TabsContent value="anuncios" className="space-y-6">
          <Button
            className="h-12 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
            onClick={() => abrirForm({ ...vazio })}
          >
            <Plus /> Novo anúncio
          </Button>

          {form && (
            <form
              ref={formRef}
              onSubmit={salvar}
              className="space-y-4 rounded-3xl bg-card p-5 shadow-card"
            >
              <h2 className="text-lg font-bold">{form.id ? "Editar anúncio" : "Novo anúncio"}</h2>
              {campo("titulo", "Título")}
              <div className="space-y-1.5">
                <Label htmlFor="descricao">Descrição</Label>
                <textarea
                  id="descricao"
                  rows={3}
                  maxLength={1000}
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  className="w-full rounded-md border border-input bg-background p-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="categoria">Categoria</Label>
                <select
                  id="categoria"
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              {campo("preco", "Preço (ex: R$ 199,90)")}
              {campo("localizacao", "Localização")}
              {campo("link", "Link de afiliado", "url")}
              <div className="space-y-1.5">
                <Label htmlFor="selo">Selo</Label>
                <select
                  id="selo"
                  value={form.selo}
                  onChange={(e) => setForm({ ...form, selo: e.target.value })}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {SELOS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              {campo("cupom", "Cupom de desconto (opcional)")}
              <div className="space-y-1.5">
                <Label htmlFor="parceiro">Parceiro vinculado (selo na imagem)</Label>
                <select
                  id="parceiro"
                  value={form.patrocinador_id ?? ""}
                  onChange={(e) => setForm({ ...form, patrocinador_id: e.target.value || null })}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">Sem parceiro</option>
                  {parceiros.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome || "Sem nome"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imagens">
                  Imagens (arraste para reordenar · a 1ª é a principal)
                </Label>
                <input
                  id="imagens"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => enviarImagens(e.target.files)}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-2xl"
                  onClick={() => document.getElementById("imagens")?.click()}
                >
                  <Upload /> Enviar imagens
                </Button>
                <ul className="flex flex-wrap gap-3">
                  {form.imagens.map((caminho, i) => (
                    <li
                      key={caminho}
                      draggable
                      onDragStart={() => (arrastando.current = i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => reordenar(i)}
                      className="relative size-24 overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      {previews[caminho] && (
                        <img src={previews[caminho]} alt="" className="size-full object-cover" />
                      )}
                      <GripVertical className="absolute top-1 left-1 size-4 text-white drop-shadow" />
                      {i === 0 && (
                        <span className="absolute right-1 bottom-1 rounded-full fundo-gradiente px-2 text-[10px] font-bold text-primary-foreground">
                          Principal
                        </span>
                      )}
                      {i !== 0 && (
                        <button
                          type="button"
                          aria-label="Definir como principal"
                          className="absolute right-1 bottom-1 rounded-full bg-background/90 p-1"
                          onClick={() =>
                            setForm({
                              ...form,
                              imagens: [caminho, ...form.imagens.filter((c) => c !== caminho)],
                            })
                          }
                        >
                          <Star className="size-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Remover imagem"
                        className="absolute top-1 right-1 rounded-full bg-background/90 p-1"
                        onClick={() =>
                          setForm({ ...form, imagens: form.imagens.filter((c) => c !== caminho) })
                        }
                      >
                        <X className="size-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Switch
                    checked={form.ativo}
                    onCheckedChange={(v) => setForm({ ...form, ativo: v })}
                  />
                  Ativo
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <Switch
                    checked={form.destaque}
                    onCheckedChange={(v) => setForm({ ...form, destaque: v })}
                  />
                  Destaque
                </label>
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="h-12 flex-1 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
                >
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 rounded-2xl"
                  onClick={() => setForm(null)}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-3 rounded-3xl bg-card p-4 shadow-card">
            <Input
              placeholder="Pesquisar anúncio…"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Filtrar por categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {["Todas", ...CATEGORIAS].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Filtrar por status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {["Todos", "Ativo", "Inativo", "Destaque"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground">Carregando anúncios…</p>
          ) : (
            <ul className="space-y-3">
              {filtrados.map((a) => (
                <li key={a.id} className="space-y-3 rounded-2xl bg-card p-3 shadow-card">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                    <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {a.imagensUrl[0] && (
                        <img
                          src={a.imagensUrl[0]}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{a.titulo}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {a.categoria} · {a.preco || "sem preço"} · {a.ativo ? "Ativo" : "Inativo"}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <BarChart3 className="size-3" aria-hidden="true" /> {a.cliques} cliques
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <Switch
                        checked={a.ativo}
                        onCheckedChange={(v) => alternarCampo(a.id, "ativo", v)}
                      />
                      Ativo
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <Switch
                        checked={a.destaque}
                        onCheckedChange={(v) => alternarCampo(a.id, "destaque", v)}
                      />
                      Destaque
                    </label>
                    <div className="ml-auto flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Visualizar ${a.titulo}`}
                        asChild
                      >
                        <a href={a.link || "/"} target="_blank" rel="noopener noreferrer">
                          <Eye />
                        </a>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Enviar notificação de ${a.titulo}`}
                        onClick={() => notificar(a)}
                      >
                        <Bell />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Copiar texto de divulgação de ${a.titulo}`}
                        onClick={() => copiarTexto(a)}
                      >
                        <ClipboardCopy />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Duplicar ${a.titulo}`}
                        onClick={() => duplicar(a.id)}
                      >
                        <Copy />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Editar ${a.titulo}`}
                        onClick={() => {
                          const { created_at: _c, cliques: _cl, imagensUrl: _u, ...resto } = a;
                          abrirForm({ ...resto, imagens: resto.imagens ?? [] });
                        }}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11"
                        aria-label={`Excluir ${a.titulo}`}
                        onClick={() => setExcluir(a.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="parceiros" className="space-y-6">
          <SponsorAdmin />
        </TabsContent>

        <TabsContent value="cupons" className="space-y-6">
          <CouponAdmin />
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <SocialAdmin />

          <section className="space-y-3 rounded-3xl bg-card p-5 shadow-card">
            <h2 className="text-lg font-bold">Permissões de acesso</h2>
            <p className="text-sm text-muted-foreground">
              Administradores atuais: {admins.map((a) => a.email).join(", ") || "—"}
            </p>
            <Input
              type="email"
              placeholder="email@exemplo.com"
              value={novoAdmin}
              onChange={(e) => setNovoAdmin(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                className="h-11 flex-1 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
                onClick={() => gerirAdmin(true)}
              >
                Tornar administrador
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-2xl"
                onClick={() => gerirAdmin(false)}
              >
                Remover
              </Button>
            </div>
          </section>
        </TabsContent>
      </Tabs>

      <AlertDialog open={Boolean(excluir)} onOpenChange={(o) => !o && setExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este anúncio?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O anúncio será removido definitivamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => excluir && remover(excluir)}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
