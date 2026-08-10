# Linkfluence Hub

# Prompt para o Lovable

Crie uma aplicação web moderna para funcionar como uma página de divulgação de links de afiliados, semelhante a um Linktree premium, porém com foco em conversão de cliques.

## Objetivo

A página deve ser totalmente responsiva, priorizando a experiência em smartphones, mas funcionando perfeitamente em tablets e desktops.

O design deve transmitir modernidade, confiança e incentivar o usuário a clicar nos produtos.

## Tecnologias

- React

- Next.js

- TypeScript

- Tailwind CSS

- Framer Motion para animações

- Lucide React para ícones

## Layout

Criar um layout limpo e elegante contendo:

- Foto de perfil no topo.

- Nome da marca.

- Pequena descrição.

- Botões para redes sociais.

- Campo de pesquisa para localizar produtos.

- Categorias de produtos.

- Lista dinâmica de cards.

## Cards dos produtos

Cada card deve conter:

- Foto do produto.

- Nome.

- Pequena descrição.

- Etiqueta opcional:

  - 🔥 Oferta

  - ⭐ Mais vendido

  - 💥 Promoção

  - 🆕 Novo

- Preço opcional.

- Botão grande:

  "Ver Oferta"

Ao clicar no botão, abrir o link do afiliado em nova aba.

## Organização

Os produtos devem ficar armazenados em um único arquivo JSON (ou banco simples) com esta estrutura:

```json
{
  "id": 1,

  "nome": "Produto",

  "descricao": "Descrição curta",

  "categoria": "Tecnologia",

  "imagem": "/produtos/produto.jpg",

  "link": "https://...",

  "preco": "R$ 199,90",

  "destaque": "Oferta"
}
```

Toda a página deve ser alimentada automaticamente por esse arquivo.

Assim, para adicionar novos produtos basta inserir um novo objeto no JSON, sem alterar o código da interface.

## Categorias

Adicionar filtros por categoria.

Exemplo:

- Tecnologia

- Casa

- Saúde

- Beleza

- Moda

- Livros

- Ferramentas

Ao selecionar uma categoria, os cards devem ser filtrados instantaneamente.

## Busca

Adicionar uma busca em tempo real que filtre pelo nome do produto.

## Visual

Utilizar cores vibrantes sem exageros.

Sugestão:

- Fundo com degradê suave.

- Cards brancos.

- Cantos arredondados.

- Sombras modernas.

- Efeito Glassmorphism leve.

- Botões com gradiente.

Adicionar animações suaves:

- Fade In

- Hover

- Scale

- Scroll Animation

## Conversão

Destacar alguns produtos com selo:

- Mais Vendido

- Oferta Relâmpago

- Imperdível

Esses cards devem receber um brilho discreto.

## Experiência Mobile

A página deve ser pensada primeiro para celular.

Botões grandes.

Fonte legível.

Espaçamento confortável.

Rolagem fluida.

Cards em coluna.

## Recursos extras

Adicionar:

- Botão flutuante do WhatsApp.

- Botão "Voltar ao topo".

- Modo claro e escuro.

- Compartilhar página.

- Copiar link.

- Contador opcional de cliques.

- Lazy Loading das imagens.

## SEO

Implementar:

- Meta tags.

- Open Graph.

- Twitter Cards.

- Sitemap.

- Robots.

- URLs amigáveis.

## Performance

O site deve atingir notas altas no Google Lighthouse:

- Performance acima de 95.

- Acessibilidade acima de 95.

- SEO acima de 95.

## Administração

Criar uma área administrativa protegida por senha simples.

Nela deve ser possível:

- Adicionar produto.

- Editar produto.

- Excluir produto.

- Alterar foto.

- Alterar link.

- Alterar categoria.

- Alterar preço.

- Alterar selo.

Sem necessidade de editar código.

Os dados podem ficar inicialmente em um JSON local, mas o projeto deve estar preparado para futura integração com Supabase ou Firebase.

## Visual dos cards

Cada card deve apresentar:

- Imagem grande.

- Nome em destaque.

- Descrição.

- Categoria.

- Preço.

- Badge de promoção.

- Botão "Ver Oferta".

Ao passar o mouse (desktop) ou tocar (mobile), aplicar animações suaves.

## Página inicial

Adicionar uma seção de destaque com:

"🔥 Ofertas selecionadas especialmente para você."

Logo abaixo, exibir os produtos em destaque.

Depois, listar todas as categorias.

Em seguida, mostrar todos os produtos.

## Rodapé

Inserir:

- Direitos autorais.

- Links para Política de Privacidade.

- Termos de Uso.

- Contato.

- Ícones das redes sociais.

## Código

Gerar código organizado e reutilizável.

Separar componentes em:

- Header

- Hero

- Categories

- SearchBar

- ProductCard

- ProductGrid

- Footer

- FloatingButtons

- AdminPanel

Criar componentes reutilizáveis.

Utilizar boas práticas de React.

## Objetivo final

O resultado deve ser uma página extremamente rápida, bonita, intuitiva e otimizada para conversão, permitindo que qualquer pessoa adicione novos links de afiliados facilmente por meio do painel administrativo, sem precisar modificar o código-fonte.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ofertasdahora.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/10896b5f-74d3-4150-af42-9705e9a6c3ff).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
