import { Link } from "@tanstack/react-router";
import { ORDEM_REDES, useRedes } from "@/lib/redes";

export function Footer() {
  const redes = useRedes();

  return (
    <footer className="mt-14 superficie-vidro">
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 text-center">
        <ul className="flex justify-center gap-3">
          {ORDEM_REDES.map(({ chave, nome, Icone }) => (
            <li key={chave}>
              <a
                href={redes[chave]}

                target="_blank"
                rel="noopener noreferrer"
                aria-label={nome}
                className="flex size-11 items-center justify-center rounded-full bg-card shadow-card transition-transform duration-200 hover:scale-110"
              >
                <Icone className="size-5 text-primary" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium">
          <Link to="/politica-de-privacidade" className="hover:text-primary">
            Política de Privacidade
          </Link>
          <Link to="/termos-de-uso" className="hover:text-primary">
            Termos de Uso
          </Link>
          <a
            href="https://wa.me/5567999290033?text=Ol%C3%A1!%20Vi%20as%20ofertas%20na%20sua%20p%C3%A1gina%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es."
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary"
          >
            Contato
          </a>
        </nav>
        <p className="text-xs text-muted-foreground">
          Não vendemos produtos, apenas garimpamos os melhores descontos nas maiores lojas do
          Brasil. Alguns links podem gerar comissão de afiliado, sem custo extra para você.
        </p>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Ofertas da Hora. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
