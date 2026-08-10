import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Upload, LinkIcon } from "lucide-react";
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
import { resolverImagens } from "@/lib/anuncios";
import { usePatrocinadoresAdmin, type Patrocinador } from "@/lib/patrocinadores";

type Form = {
  id?: string;
  nome: string;
  imagem: string;
  icone: string;
  link: string;
  ativo: boolean;
  ordem: number;
};

const vazio: Form = { nome: "", imagem: "", icone: "", link: "", ativo: true, ordem: 0 };

export function SponsorAdmin() {
  const { data: patrocinadores = [], isLoading, refetch } = usePatrocinadoresAdmin();
  const [form, setForm] = useState<Form | null>(null);
  const [preview, setPreview] = useState("");
  const [previewIcone, setPreviewIcone] = useState("");
  const [excluir, setExcluir] = useState<string | null>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const iconeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (form?.imagem) {
      resolverImagens([form.imagem]).then((m) => setPreview(m[form.imagem] ?? ""));
    } else {
      setPreview("");
    }
  }, [form?.imagem]);

  useEffect(() => {
    if (form?.icone) {
      resolverImagens([form.icone]).then((m) => setPreviewIcone(m[form.icone] ?? ""));
    } else {
      setPreviewIcone("");
    }
  }, [form?.icone]);

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id, ...campos } = form;
    const { error } = id
      ? await supabase.from("patrocinadores").update(campos).eq("id", id)
      : await supabase.from("patrocinadores").insert(campos);
    if (error) return toast.error(error.message);
    setForm(null);
    await refetch();
    toast.success("Patrocinador salvo!");
  };

  const remover = async (id: string) => {
    const { error } = await supabase.from("patrocinadores").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setExcluir(null);
    await refetch();
    toast.success("Patrocinador excluído.");
  };

  const alternarAtivo = async (id: string, ativo: boolean) => {
    const { error } = await supabase.from("patrocinadores").update({ ativo }).eq("id", id);
    if (error) return toast.error(error.message);
    await refetch();
  };

  const enviarArquivo = async (arquivos: FileList | null, destino: "imagem" | "icone") => {
    const arquivo = arquivos?.[0];
    if (!arquivo || !form) return;
    if (arquivo.size > 5 * 1024 * 1024) return toast.error("A imagem passa de 5MB.");
    const ext = arquivo.name.split(".").pop() ?? "png";
    const caminho = `patrocinadores/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("anuncios").upload(caminho, arquivo);
    if (error) return toast.error(error.message);
    setForm({ ...form, [destino]: caminho });
    toast.success(destino === "icone" ? "Ícone enviado." : "Logo enviada.");
  };

  return (
    <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">Patrocinadores (carrossel do topo)</h2>
        <p className="text-sm text-muted-foreground">
          Logos exibidas no carrossel do cabeçalho. Cada logo leva ao link informado.
        </p>
      </div>

      <Button
        className="h-11 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
        onClick={() => setForm({ ...vazio, ordem: patrocinadores.length })}
      >
        <Plus /> Novo patrocinador
      </Button>

      {form && (
        <form onSubmit={salvar} className="space-y-4 rounded-2xl bg-muted/40 p-4">
          <h3 className="font-bold">{form.id ? "Editar patrocinador" : "Novo patrocinador"}</h3>
          <div className="space-y-1.5">
            <Label htmlFor="pat-nome">Nome</Label>
            <Input
              id="pat-nome"
              maxLength={120}
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pat-link">Link de redirecionamento</Label>
            <Input
              id="pat-link"
              type="url"
              placeholder="https://…"
              maxLength={2000}
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pat-ordem">Ordem de exibição</Label>
            <Input
              id="pat-ordem"
              type="number"
              value={form.ordem}
              onChange={(e) => setForm({ ...form, ordem: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pat-logo">Banner (imagem grande do carrossel)</Label>
            <input
              id="pat-logo"
              ref={arquivoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => enviarArquivo(e.target.files, "imagem")}
            />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-2xl"
                onClick={() => arquivoRef.current?.click()}
              >
                <Upload /> Enviar banner
              </Button>
              {preview && (
                <img
                  src={preview}
                  alt=""
                  className="h-11 w-24 rounded-lg bg-background object-contain p-1"
                />
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pat-icone">Ícone pequeno (selo quadrado nos anúncios)</Label>
            <input
              id="pat-icone"
              ref={iconeRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => enviarArquivo(e.target.files, "icone")}
            />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-2xl"
                onClick={() => iconeRef.current?.click()}
              >
                <Upload /> Enviar ícone
              </Button>
              {previewIcone && (
                <img
                  src={previewIcone}
                  alt=""
                  className="size-11 rounded-lg bg-background object-cover p-0.5"
                />
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <Switch checked={form.ativo} onCheckedChange={(v) => setForm({ ...form, ativo: v })} />
            Ativo
          </label>
          <div className="flex gap-2">
            <Button
              type="submit"
              className="h-11 flex-1 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
            >
              Salvar
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-2xl"
              onClick={() => setForm(null)}
            >
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-center text-muted-foreground">Carregando patrocinadores…</p>
      ) : (
        <ul className="space-y-3">
          {patrocinadores.map((p: Patrocinador & { imagemUrl: string }) => (
            <li
              key={p.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-muted/30 p-3"
            >
              <div className="grid h-12 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-background">
                {p.imagemUrl && (
                  <img
                    src={p.imagemUrl}
                    alt=""
                    loading="lazy"
                    className="max-h-full max-w-full object-contain p-1"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.nome || "Sem nome"}</p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <LinkIcon className="size-3 shrink-0" aria-hidden="true" />
                  {p.link || "sem link"} · {p.cliques} cliques
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium">
                    <Switch
                      checked={p.ativo}
                      onCheckedChange={(v) => alternarAtivo(p.id, v)}
                      aria-label={`Ativar ${p.nome}`}
                    />
                    Ativo
                  </label>
                  <div className="ml-auto flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-11 min-w-11"
                      aria-label={`Editar ${p.nome}`}
                      onClick={() =>
                        setForm({
                          id: p.id,
                          nome: p.nome,
                          imagem: p.imagem,
                          icone: p.icone ?? "",
                          link: p.link,

                          ativo: p.ativo,
                          ordem: p.ordem,
                        })
                      }
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-11 min-w-11"
                      aria-label={`Excluir ${p.nome}`}
                      onClick={() => setExcluir(p.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={Boolean(excluir)} onOpenChange={(o) => !o && setExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este patrocinador?</AlertDialogTitle>
            <AlertDialogDescription>
              A logo deixará de aparecer no carrossel do topo. Esta ação não pode ser desfeita.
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
    </section>
  );
}
