import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ORDEM_REDES, salvarRedes, useRedes, type Redes } from "@/lib/redes";

export function SocialAdmin() {
  const redes = useRedes();
  const [form, setForm] = useState<Redes>(redes);

  useEffect(() => setForm(redes), [redes]);

  return (
    <section className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">Links dos grupos e redes</h2>
        <p className="text-sm text-muted-foreground">
          Define para onde os ícones do topo do site redirecionam.
        </p>
      </div>

      {ORDEM_REDES.map(({ chave, nome }) => (
        <div key={chave} className="space-y-1.5">
          <Label htmlFor={`rede-${chave}`}>{nome}</Label>
          <Input
            id={`rede-${chave}`}
            type="url"
            placeholder="https://…"
            maxLength={2000}
            value={form[chave]}
            onChange={(e) => setForm({ ...form, [chave]: e.target.value })}
          />
        </div>
      ))}

      <Button
        type="button"
        className="h-11 rounded-2xl fundo-gradiente font-bold text-primary-foreground"
        onClick={() => {
          salvarRedes(form);
          toast.success("Links atualizados!");
        }}
      >
        Salvar links
      </Button>
    </section>
  );
}
