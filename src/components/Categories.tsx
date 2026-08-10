import { cn } from "@/lib/utils";

interface Props {
  categorias: string[];
  ativa: string;
  onSelect: (c: string) => void;
}

export function Categories({ categorias, ativa, onSelect }: Props) {
  const itens = ["Todas", ...categorias];
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1">
      <ul className="flex w-max gap-2">
        {itens.map((c) => (
          <li key={c}>
            <button
              type="button"
              onClick={() => onSelect(c)}
              aria-pressed={ativa === c}
              className={cn(
                "min-h-11 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-all duration-200",
                ativa === c
                  ? "fundo-gradiente text-primary-foreground shadow-card"
                  : "superficie-vidro text-foreground hover:scale-[1.03]",
              )}
            >
              {c}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
