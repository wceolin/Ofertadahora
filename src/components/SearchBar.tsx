import { Search } from "lucide-react";

interface Props {
  valor: string;
  onChange: (v: string) => void;
}

export function SearchBar({ valor, onChange }: Props) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <label htmlFor="busca-produto" className="sr-only">
        Buscar produto
      </label>
      <input
        id="busca-produto"
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar produto..."
        className="h-13 w-full rounded-2xl superficie-vidro pr-4 pl-12 text-base text-foreground shadow-card outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}
