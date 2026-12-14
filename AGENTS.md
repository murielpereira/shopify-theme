# AGENTS.md

Instruções para agentes de IA (Codex, Jules, Copilot, Cursor, Claude e outros) e para devs que editam este tema Shopify.

**Leia [docs/PADROES-DO-TEMA.md](docs/PADROES-DO-TEMA.md) antes de qualquer alteração.** É a fonte única dos padrões:
um tema só, nome de seção ≤ 25 caracteres no formato "Área · Função", cores só por tokens, um cartão de produto
(`snippets/product-card.liquid`), contraste mínimo 4,5:1, validação antes do push.

Arquitetura e armadilhas técnicas: [CLAUDE.md](CLAUDE.md). Paletas e contraste: [config/paletas/LEIA-ME.md](config/paletas/LEIA-ME.md).

Em resumo:
- Idioma: português do Brasil (textos, comentários e commits).
- Não envie ao tema publicado: quem faz o deploy é o dono da loja (`shopify theme push --theme <id>`, nunca sem `--theme`).
- `git pull --rebase` antes de começar: a loja também commita (shopify[bot]).
- Não apague arquivos/seções em uso sem confirmar com o dono.
- Descobriu uma armadilha nova? Acrescente em PADROES-DO-TEMA.md, seção 14.
