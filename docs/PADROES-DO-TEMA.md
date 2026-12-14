# Padrões do tema — Âme Acessórios Pet

Guia para **qualquer pessoa ou IA** que edite este tema (devs, agências, Claude, Codex, Jules, Cursor…).
Ele existe para o tema continuar consistente, não importa quem mexa. Leia antes de alterar; se descobrir uma
armadilha nova, **acrescente uma linha aqui** (seção 14). Tudo em português do Brasil.

> Resumo em 8 linhas: (1) o repositório é a fonte da verdade; (2) um tema só, nunca editar cópias; (3) nome de seção ≤ 25
> caracteres no padrão "Área · Função"; (4) nada de cor solta — use os tokens; (5) um cartão de produto só, com variações
> por parâmetro; (6) antes de criar uma seção, veja se já existe uma parecida (seção 4); (7) contraste mínimo 4,5:1;
> (8) valide JSON/Liquid e confira no tema de prévia antes de pedir o push.

---

## 1. Antes de começar

- **Um tema só.** O tema da loja é o **"ORIGINAL shopify-theme/main"** (id `160760955095`) e é espelhado neste repositório
  (`main`). Existiram cópias (Tema Bianca, Tema dezembro, "Cópia de ORIGINAL"): **não edite cópias** — mudança em dois
  temas é a principal fonte de retrabalho. Se precisar de variação (Natal, Black), ela entra neste tema, como seção/modelo.
- **A loja também escreve no repositório.** Edições feitas no editor da Shopify viram commits do `shopify[bot]`
  ("Update from Shopify…"). Sempre `git pull --rebase` antes de começar e antes do push. Conflito típico: `settings_data.json`,
  `templates/*.json`, `sections/*-group.json`.
- **Quem faz o deploy é o dono da loja.** Não envie ao tema publicado sem pedir. Se for usar o CLI, **sempre** com o id:
  `shopify theme push --theme 160760955095` (sem `--theme` o CLI pergunta ou usa o último tema e já mandou arquivos para o
  tema errado). Prévia sem publicar: abrir `https://www.ameacessoriospet.com.br/?preview_theme_id=<id>`.
- **Arquivos editados no editor da Shopify vencem o repositório.** O sync do GitHub não sobrescreve um modelo JSON
  (`templates/*.json`) já alterado na loja; se uma configuração nova "não pega", envie o arquivo pelo CLI
  (`--only templates/index.json`) ou ajuste no editor. E o editor **descarta chaves que o schema da seção não conhece**:
  crie o campo no schema **antes** de gravá-lo no modelo.
- **A Home só usa `templates/index.json`.** Variações da Home (Natal, Black, padrão) vivem em `index.json`
  (ativa), `index.black.json` e `index.padrao.json`: para trocar, copie um sobre o `index.json`. Modelo alternativo
  não serve para a Home (serve para produto, coleção e página).
- `config/settings_data.json` guarda os valores do editor (cores, listas). **Não commite valores de teste.**

## 2. Limites da Shopify que já derrubaram o sync

| Regra | O que acontece se quebrar |
|---|---|
| `name` do schema da seção **e dos presets: no máximo 25 caracteres** | "Invalid schema: name is too long (max 25 characters)": o arquivo **não é salvo** na loja |
| Schema e modelos precisam ser **JSON válido** (sem vírgula sobrando) | painel do tema em branco / arquivo recusado |
| `range`: `(max − min) / step` ≤ ~100 e `default` em cima de um passo | erro de schema |
| `{% stylesheet %}` não pode ficar dentro de `{% if %}` | CSS ignorado — use `<style>` na seção |
| `render` e `include` não enxergam variáveis do pai | passe tudo como parâmetro |
| `paginate` aceita no máximo 250 por página | lista cortada |
| Loop em `collection.products` sem `paginate` lê só 50 | produtos faltando |
| `variants(first:100)` e afins truncam | paginar (há produtos com até 816 variantes) |
| Valor inválido em `settings_data.json` (ex.: fonte inexistente) | painel de configurações em branco |

## 3. Nomes

**Seções no editor** (`"name"` do schema, ≤ 25 caracteres): `Área · Função`. Áreas em uso:
`Home`, `Natal`, `Black`, `Coleção`, `Produto`, `Página`, `Ateliê`, `Vitrine`. Exemplos: `Home · Hero (banner)`,
`Natal · Guia por valor`, `Página · Compre por valor`. Sem "(cartão Natal)" e outros penduricalhos: a função é o que importa.

**Arquivos**
- Seção: `sections/<area>-<funcao>.liquid`. Prefixos já usados: `home-` (Home), `dz-` (Natal/dezembro), `bn-` (Black November),
  `atelier-` (Ateliê), `collection-`, `product-`, `cpv-` (Compre por valor).
- Modelo de página: `templates/page.<nome>.json` (ex.: `page.vale-presente.json`). Modelo alternativo de produto/coleção segue a mesma ideia.
- JS/CSS de recurso: `assets/ame-<recurso>.js|css` (ex.: `ame-pdp-passos.js`).
- Classes CSS: prefixo curto da seção (`vp__`, `cpv-`, `dz-`, `bn-`, `atl-`), estilo BEM simples (`bloco__elemento--modificador`).
- Textos de tela, comentários e commits em **PT-BR**. Identificadores já existentes mantêm o nome.

## 4. Seções: não duplicar

Antes de criar uma seção, procure uma que faça o mesmo. **Se só mudam textos ou cores, não crie outra: acrescente a
configuração** (exemplo: a barra de vantagens `home-ad-bar` tem cores editáveis e serve para Home, Natal e Black).

| Função | Seção a usar | Observação |
|---|---|---|
| Barra de vantagens (ícones) | `home-ad-bar` | cores opcionais; ícones: garantia, couro, feito à mão, entrega, parcelamento, WhatsApp, cashback, estrela |
| Banner principal | `home-hero` (carrossel), `home-hero-video`, `dz-topo` (Natal), `bn-hero` (Black) | `dz-topo` e `bn-hero` são quase iguais: candidatas a fusão |
| Vitrine de produtos | `featured-products` (por tag/coleção), `dz-vitrine`, `bn-vitrine`, `dz-valor` (por faixa de valor) | todas usam o cartão padrão |
| Perguntas frequentes | `dz-faq`, `bn-faq`, `collection-faq` | `dz-faq` e `bn-faq` são candidatas a fusão |
| Passo a passo | `dz-passos`, `bn-brinde` | candidatas a fusão |
| Faixas de valor | `dz-valor` (Home de Natal), `compre-por-valor` (página) | mesma lógica |
| Páginas | `vale-presente`, `compre-por-valor`, `compre-por-cor`, `cashback-pagina`, `favoritos`, `rastreamento`, `avaliacoes`, `cadastro`, `login`, `search` | |
| Coleções temáticas | `collection-black-november`, `collection-esquenta-black`, `natal-colecao` | a `collection` é a padrão |
| Ateliê (montador) | `atelier-coleira`, `atelier-kit` | usa `assets/ame-atelier*.js/css` |

Para fundir duas seções: crie o campo novo na que fica, migre as instâncias dos modelos (`templates/*.json`) e **só então**
apague a outra — e peça confirmação ao dono antes de apagar qualquer arquivo.

## 5. Cores e tokens

- **Nenhum hex solto em componente.** Use os tokens de [`snippets/css-variables.liquid`](../snippets/css-variables.liquid)
  (`--color-primary`, `--color-on-background`, `--color-surface…`, `--color-outline-variant`, `--color-header-*`, `--color-gold`…).
- O tema tem **modo claro e escuro** (Personalizar → Modo de cores) e o **visual de Natal** (`snippets/tema-natal.liquid`,
  liga em "Tema · Natal" ou só na coleção/produtos com a tag `natal`). Tudo que usa token acompanha os três sozinho.
  Detalhes e scripts: [`config/paletas/LEIA-ME.md`](../config/paletas/LEIA-ME.md).
- Precisa de cor nova? Crie a configuração em `config/settings_schema.json` (grupo certo, com descrição do que ela muda),
  o token em `css-variables.liquid` (claro **e** escuro) e use o token.
- Seção com fundo próprio (verde do Natal, preto da Black) e texto herdado da página dá texto ilegível. Escolha uma:
  1. redefina os tokens **dentro da seção** (`--color-on-background: var(--color-header-link)` etc., como em `.ame-search-overlay`); ou
  2. ofereça cores editáveis (padrão: sem cor = usa o tema), como na barra de vantagens.
- Quando a paleta é clara mas o site está em modo escuro, declare `color-scheme: light` (já feito em `tema-natal.liquid`),
  senão campos, preenchimento automático e barra de rolagem saem escuros.

## 6. Acessibilidade e PageSpeed

- **Contraste WCAG AA: 4,5:1** para texto normal (3:1 para texto grande). Rode `node scripts/contraste.js <paleta>` e
  `node scripts/contraste-css.js <paleta> --base config/paletas/loja-clara.json` depois de mexer em cores.
- Armadilhas que já aconteceram: texto cinza com `opacity`/`rgba` baixo (use token "muted"); dourado claro em fundo creme;
  texto escuro sobre `--color-header-bg` verde (use `--color-header-link`); `<button>` sem `background` (herda cinza do navegador);
  campo com preenchimento automático (`:-webkit-autofill`) cinza; selo/pílula com texto da página sobre fundo do cabeçalho.
- Botões e links só com ícone precisam de `aria-label`; o nome acessível tem de **conter o texto visível** (ponto "1" → `aria-label="1: Nome"`).
- Imagens: sempre `width`/`height` (ou `aspect-ratio`), `loading="lazy"` abaixo da dobra, `fetchpriority="high"` só na imagem
  principal (LCP), `sizes` coerente com a grade real (pedir 900 px para uma célula de 300 px é o erro mais comum), `widths` curtos.
- **CLS:** reserve espaço de tudo que entra depois do carregamento (barras, widgets, blocos de JS). Não empurre conteúdo.
- JS de recurso com `defer`; nada de script bloqueando o `<head>`.
- Medir: PageSpeed (celular) das páginas Home, coleção, produto e kit; metas: LCP < 2,5 s, CLS < 0,1, acessibilidade ≥ 95.

## 7. CSS: onde fica e como não brigar

- **Global** (`assets/critical.css`): só o que serve a várias seções (cartão de produto, botões, cabeçalho, carrinho).
  **Específico** de uma seção: `<style>` dentro do próprio arquivo da seção, com o prefixo da seção.
- **Especificidade:** regras de seção como `.dz img { display:block }` ou `.nt a { color:inherit }` **vencem** regras de uma
  classe só do componente (foi assim que a foto secundária do cartão apareceu no celular e o botão ficou com texto escuro).
  Para componente reutilizável, use seletor de duas classes (`.ame-card .ame-card__img--secondary`) e nunca estilize
  elementos soltos (`img`, `a`, `button`) dentro de uma seção sem prefixo.
- `[hidden]` perde para `display:` de classe: acrescente `.classe[hidden]{display:none}`.
- Mobile primeiro; testar em 375 px, 768 px e desktop. Evite `100vw` (cria rolagem horizontal).
- Animações respeitam `prefers-reduced-motion`.

## 8. Cartão de produto (um só)

[`snippets/product-card.liquid`](../snippets/product-card.liquid) é **o** cartão. Não crie outro markup de cartão. Parâmetros:

| Parâmetro | Valores | Efeito |
|---|---|---|
| `card_product` | produto (obrigatório) | |
| `card_btn_label` | texto | rótulo do botão (padrão "Comprar") |
| `card_estilo` | `''`, `natal`, `black` | só troca cores (tokens) — regras em `critical.css` |
| `card_pagamento` | `''`, `completo`, `resumido` | `resumido` = só "a partir de" + preço; vazio = Configurações do tema → Pix, parcelas e cashback |

Toda seção que lista produtos oferece "Condições de pagamento no cartão" e, quando fizer sentido, "Estilo do cartão".
Exceções com markup próprio (por comportamento diferente): cartão da coleção Black (JavaScript, `snippets/bn-ofertas.liquid`)
e kits da Esquenta Black. Esgotado: `product.available` falso; produtos agrupados por cor (`agrupamento_produto`) são
corrigidos pelo `ame-card-grupo.js`.

## 9. Página de produto (cuidado redobrado)

[`sections/product.liquid`](../sections/product.liquid) tem 4.000+ linhas e muita coisa depende dele. Regras:
- **Preserve os IDs** `#pdp-form`, `#pdp-options-wrap`, `#pdp-price-block`, `#pdp-add-btn-wrap`, `#pdp-img-badge-wrap`: o JS
  troca esses blocos (Section Rendering API) a cada opção escolhida e dispara o evento `pdp:variant-changed`.
- **Passo a passo das opções** (`assets/ame-pdp-passos.js|css`): liga sozinho em produtos com tag `customizacao_pingente*`
  ou `customizacao_raca`, com 2+ opções e que não sejam kit (ou pelo modelo `product.passos`). Só **esconde** elementos
  (classe `is-passo-oculto`), nunca move nós. Bloco "O tamanho certo" em `assets/ame-pdp-tamanho.js` (usa a tabela do Waltz).
- A **ordem exibida** das opções é Cor → Cor do Metal → Tamanho (CSS `order`). **Não reordene as opções dentro da Shopify:**
  Waltz, Tiny e a IA da Nextags leem as variantes por posição (`option1` = Tamanho).
- **Campos personalizados** (raça, comprimento da guia, observações…) vêm do Waltz (metafield `waltz.campos_personalizados`);
  não crie campo fixo no tema. Kit usa a união das tags dos componentes.
- Kits têm assistente próprio (`ame-kit.js`, `snippets/kit-picker.liquid`) e o Ateliê tem o dele; não aplique o passo a passo neles.
- Linha do carrinho: mudou a estrutura (propriedades, selos)? Altere **nos dois lugares**: `snippets/cart-drawer.liquid` e `itemHTML()` em `assets/ame-theme.js`.
- Dinheiro em **centavos (inteiro)**; exibir com `money_without_currency`. Nunca `round` + `replace` de vírgula.

## 10. Integração com o Waltz (painel da loja)

O tema lê dados que o Waltz publica (metafields `waltz.*`: campos personalizados, avisos de frete, vitrine/Pix/cashback,
mais vendidos…) e chama endpoints dele (`/api/tm/widget`, `/api/public/kit/<handle>`). Consequências:
- Recurso que depende de metafield novo: **Waltz primeiro, tema depois** — sem o metafield o tema não renderiza o bloco.
- Nunca apague/esvazie um metafield `waltz.*` sem republicar pelo painel.
- Mudou regra de negócio (tamanho por raça, prazo, cashback)? A regra mora no Waltz; o tema só exibe. Se a mesma conta existe
  no tema (ex.: recomendação de tamanho no Ateliê, no passo a passo e no widget de medidas), **altere nos três e teste**.

## 11. Antes de pedir o push

1. `git pull --rebase` (a loja pode ter commitado).
2. **`node scripts/validar-tema.js`** (o CI roda o mesmo e marca o commit como reprovado; ele avisa, mas não impede a Shopify de sincronizar — por isso rode antes): JSON válido, nome de seção/preset ≤ 25 caracteres,
   ids e `range` do schema, tipos de seção dos modelos. Se preferir conferir à mão: todo JSON válido: `node -e "JSON.parse(require('fs').readFileSync('arquivo.json','utf8'))"` (modelos têm um comentário
   `/* … */` no topo — remova antes de parsear). Schemas de seção: confira também o **limite de 25 caracteres**.
3. Liquid sem erro de sintaxe; `shopify theme check` (o CI roda o mesmo).
4. Cores mexidas? Scripts de contraste (seção 6).
5. Editou por script? Confira se não quebrou fim de linha (os arquivos misturam CRLF e LF) e se não gerou vírgula dupla.
6. Conferir no **tema de prévia**, no celular e no computador, nos modos claro/escuro/Natal quando houver cor.
7. Commit em PT-BR, no formato `tipo(área): resumo` (`feat`, `fix`, `chore`, `docs`), uma mudança lógica por commit.
8. Conte ao dono **o que testar depois do push** e o que depende de deploy do Waltz.

## 12. Receitas

**Nova seção**
1. Existe uma parecida? (seção 4) → então acrescente configuração a ela.
2. Arquivo `sections/<area>-<funcao>.liquid`; nome ≤ 25 caracteres, `Área · Função`; `presets` com o mesmo nome.
3. CSS no próprio arquivo, prefixo da seção, tokens de cor, mobile primeiro, imagens com `sizes`/dimensões.
4. Cores opcionais editáveis (em branco = tema). Todo campo do editor com rótulo claro (e `info` quando não for óbvio).
5. Cartões de produto: `render 'product-card'` com os parâmetros da seção 8 — nunca markup novo.
6. Registrar a seção na tabela da seção 4 deste arquivo.

**Nova página** (ex.: "Vale presente"): seção `Página · …` + `templates/page.<nome>.json` com os valores iniciais;
no admin: Páginas → criar → escolher o modelo. O título da página no admin só alimenta URL/SEO se a seção já traz o `<h1>`.

**Novo recurso com JS:** `assets/ame-<recurso>.js`, `defer`, melhoria progressiva (a página funciona sem ele), reagir a
`pdp:variant-changed`/Section Rendering em vez de guardar referência a nós que são recriados, sem estado em variável global solta.

## 13. O que NÃO fazer

- Editar tema-cópia ou editar só no editor da loja sem refletir no repositório.
- Criar outro cartão de produto, outra barra de vantagens, outro FAQ "igual mas com outra cor".
- Hex solto, `!important` para vencer briga de especificidade, `opacity` para "clarear" texto.
- Nome de seção > 25 caracteres; JSON com vírgula dupla; `{% stylesheet %}` dentro de `{% if %}`.
- Reordenar opções de produto na Shopify; mudar IDs do `#pdp-*`; mexer em metafield `waltz.*` à mão.
- Commitar `settings_data.json` com cores de teste, `.env`, ou arquivos de `referencias/`/`nuvemshop/` (gitignorados).
- Apagar arquivo/seção em uso sem confirmar com o dono da loja.

## 14. Armadilhas já vividas (acrescente as suas)

- 04/12/2026 — sync recusou 5 arquivos por nome de seção com mais de 25 caracteres.
- 04/12/2026 — `.dz img { display:block }` revelou a foto secundária do cartão no celular (selector de 1 classe perdeu).
- 04/12/2026 — `settings_data`/modelo salvo no editor antes de existir o campo no schema: o campo foi descartado e a barra ficou bege.
- 30/10/2026 — edição por script com CRLF virou quebra de linha no meio de uma string JS e derrubou todo o script do pingente.
- 15/11/2026 — recomendação de tamanho: peso fora da faixa da fase escolhida não pode cair na faixa errada (filhote 6 kg → adulto).
- Dourado `#9C7A33` sobre creme = 3,6:1 (reprovado); `#806227` = 5,1:1.
