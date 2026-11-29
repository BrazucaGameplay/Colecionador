# Contrato de assets da interface

Registro ativo: `src/ui/core/PanelRegistry.js`.

## Painéis

- `Painel_1440x2160.webp` — Perfil, Jaula e Casa, vertical 2:3.
- `painel_3x2_600x400.webp` — Menu, horizontal 3:2.
- `Meta_3x3_1200x1200.webp` — Bestiário, quadrado 1:1.
- `painel_1200x1200.webp` — Inventário, quadrado 1:1.
- `painel_1200x600.webp` — asset horizontal legado, não utilizado na Casa.

## Molduras e símbolos

- D — `rank1_moldura.webp` + `simbolo_raridade_D.webp`
- C — `rank2_moldura.webp` + `simbolo_qualidade_C.webp`
- B — `moldura_rank3.webp` + `simbolo_qualidade_B.webp`
- A — `moldura_rank4.webp` + `simbolo_qualidade_A.webp`
- S — `moldura_rank5.webp` + `simbolo_qualidade_S.webp`

Os símbolos representam qualidade, independente da raridade da personagem. Arte, moldura e selo são camadas independentes.

## Geometria

Cada carta waifu usa caixa única 2:3 dimensionada pela largura do contexto. Moldura e arte ocupam o mesmo retângulo com `object-fit: contain`; o selo acompanha a largura por container query. Painéis não definem altura nem max-height para a arte.


## Cartas de waifus

- Donzela Slime — arte oficial ativa: `public/assets/cards/waifus/carta_slime.webp`.
- O catálogo `src/data/waifus/catalog.js` é a fonte única do caminho de cada arte; não usar nomes alternativos ou caminhos antigos.
- Molduras ativas por qualidade: D `rank1_moldura.webp`, C `rank2_moldura.webp`, B `moldura_rank3.webp`, A `moldura_rank4.webp`, S `moldura_rank5.webp`. Os arquivos B/A/S foram atualizados em 29/11/2026 sem alteração dos seus nomes públicos.
