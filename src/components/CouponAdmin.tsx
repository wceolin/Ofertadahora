import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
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
import { useCuponsAdmin, TIPOS_CUPOM, type Cupom } from "@/lib/cupons";
import { usePatrocinadoresAdmin } from "@/lib/patrocinadores";

type Form = Omit<Cupom, "id" | "created_at"> & { id?: string };

const vazio: Form = {
  patrocinador_id: "",
  titulo: "",
  descricao: "",
  codigo: "",
  desconto: "",
  link: "",
  tipo: "cupom",
  expira_em: null,
  ativo: true,
};

export function CouponAdmin() {
  const { data: cupons = [], isLoading, refetch } = useCuponsAdmin();
  const { data: parceiros = [] } = usePatrocinadoresAdmin();
  const [form, setForm] = useState<Form | null>(null);
  const [excluir, setExcluir] = useState<string | null>(null);

  const nomeParceiro = (id: string) => parceiros.find((p) => p.id === id)?.nome || "—";

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.patrocinador_id) return toast.error("Selecione o parceiro vinculado.");
    const { id, ...campos } = form;
    const dados = { ...campos, expira_em: campos.expira_em || null };
    const { error } = id
      ? await supabase.from("cupons").update(dados).eq("id", id)
      : await supabase.from("cupons").insert(dados);
    if (error) return toast.error(error.message);
    setForm(null);
    await refetch();
    toast.success("Cupom salvo!");
  };

  const remover = async (id: string) => {
    const { error } = await supabase.from("cupons").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setExcluir(null);
    await refetch();
    toast.success("Cupom excluído.");
  };

  const alternarAtivo = async (id: string, ativo: boolean) => {
    const { error } = await supabase.from("cupons").update({ ativo }).eq("id", id);
    if (error) return toast.error(error.message);
    await refetch();
  };

  return (
    <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">Cupons por parceiro</h2>
        <p className="text-sm text-muted-foreground">
          A contagem exibida no banner do parceiro considera apenas cupons ativos e dentro da
          validade.
        </p>
      </div>

      <Button
        className="h-11 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
        onClick={() => setForm({ ...vazio, patrocinador_id: parceiros[0]?.id ?? "" })}
      >
        <Plus /> Novo cupom
      </Button>

      {form && (
        <form onSubmit={salvar} className="space-y-4 rounded-2xl bg-muted/40 p-4">
          <h3 className="font-bold">{form.id ? "Editar cupom" : "Novo cupom"}</h3>

          <div className="space-y-1.5">
            <Label htmlFor="cup-parceiro">Parceiro vinculado</Label>
            <select
              id="cup-parceiro"
              value={form.patrocinador_id}
              onChange={(e) => setForm({ ...form, patrocinador_id: e.target.value })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Selecione…</option>
              {parceiros.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome || "Sem nome"}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-tipo">Tipo</Label>
            <select
              id="cup-tipo"
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {TIPOS_CUPOM.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-titulo">Título</Label>
            <Input
              id="cup-titulo"
              maxLength={160}
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-desc">Descrição / regras</Label>
            <textarea
              id="cup-desc"
              rows={3}
              maxLength={600}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="w-full rounded-md border border-input bg-background p-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-codigo">Código do cupom</Label>
            <Input
              id="cup-codigo"
              maxLength={80}
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-desconto">Desconto (ex: 10% de desconto ou R$ 50 OFF)</Label>
            <Input
              id="cup-desconto"
              maxLength={80}
              value={form.desconto}
              onChange={(e) => setForm({ ...form, desconto: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-link">Link personalizado (opcional)</Label>
            <Input
              id="cup-link"
              type="url"
              placeholder="https://…"
              maxLength={2000}
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cup-expira">Expira em (opcional)</Label>
            <Input
              id="cup-expira"
              type="date"
              value={form.expira_em ? form.expira_em.slice(0, 10) : ""}
              onChange={(e) => setForm({ ...form, expira_em: e.target.value || null })}
            />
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
        <p className="text-center text-muted-foreground">Carregando cupons…</p>
      ) : (
        <ul className="space-y-3">
          {cupons.map((c) => (
            <li key={c.id} className="space-y-2 rounded-2xl bg-muted/30 p-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{c.titulo || c.codigo}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {nomeParceiro(c.patrocinador_id)} · {c.desconto || "sem desconto"} ·{" "}
                  {c.codigo || "sem código"}
                  {c.expira_em ? ` · até ${new Date(c.expira_em).toLocaleDateString("pt-BR")}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <Switch
                    checked={c.ativo}
                    onCheckedChange={(v) => alternarAtivo(c.id, v)}
                    aria-label={`Ativar cupom ${c.titulo}`}
                  />
                  Ativo
                </label>
                <div className="ml-auto flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-11 min-w-11"
                    aria-label={`Editar cupom ${c.titulo}`}
                    onClick={() => {
                      const { created_at: _c, ...resto } = c;
                      setForm({ ...resto, tipo: resto.tipo || "cupom" });
                    }}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-11 min-w-11"
                    aria-label={`Excluir cupom ${c.titulo}`}
                    onClick={() => setExcluir(c.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={Boolean(excluir)} onOpenChange={(o) => !o && setExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este cupom?</AlertDialogTitle>
            <AlertDialogDescription>
              Ele deixará de aparecer na lista do parceiro. Esta ação não pode ser desfeita.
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
