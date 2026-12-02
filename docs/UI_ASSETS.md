# Contrato de assets da interface

Registro ativo: `src/ui/core/PanelRegistry.js`.

## Painéis

- `Painel_1440x2160.webp` — Perfil, Jaula e Casa, vertical 2:3.
- `painel_3x2_600x400.webp` — Menu, horizontal 3:2.
- `Meta_3x3_1200x1200.webp` — Bestiário, quadrado 1:1.
- `painel_1200x1200.webp` — Inventário, quadrado 1:1.
- `painel_1200x600.webp` — asset horizontal legado, não utilizado na Casa.

## Símbolos de qualidade

- D — `simbolo_qualidade_D.webp`
- C — `simbolo_qualidade_C.webp`
- B — `simbolo_qualidade_B.webp`
- A — `simbolo_qualidade_A.webp`
- S — `simbolo_qualidade_S.webp`

Os símbolos D/C/B/A/S representam exclusivamente a qualidade individual das waifus: Plebeia, Nobre, Dama, Princesa e Rainha. Qualidade não é raridade.

## Raridade e molduras
A classificação única de raridade é Comum, Incomum, Raro, Épico e Lendário. Nas cartas de monstros, a moldura visual é aplicada pelo runtime conforme a raridade: Bronze = Comum; Prata = Incomum; Ouro = Raro; Esmeralda = Épico; Diamante = Lendário. As molduras são CSS, não substituem nem modificam os arquivos originais. Boss mantém a apresentação atual, sem herdar automaticamente a moldura de monstro.

Nas cartas de waifus, a moldura de raridade continua incorporada à arte final; o runtime sobrepõe somente o símbolo de qualidade.

## Geometria

Cada carta waifu usa caixa única 2:3 dimensionada pela largura do contexto. A imagem final integral ocupa a caixa com `object-fit: contain`; o símbolo acompanha a largura por container query. Painéis não definem altura nem max-height para a arte.


## Cartas de waifus

- Donzela Slime — carta final oficial: `public/assets/cards/waifus/card_slime.png` (moldura fixa já incorporada).
- `card_slime.png` é a única arte da Donzela Slime. O catálogo `src/data/waifus/catalog.js` aponta diretamente para esse original; não manter cópias em outros diretórios.
- Não existem molduras selecionadas pela qualidade. O catálogo referencia o arquivo final de cada carta, e o runtime aplica somente o símbolo de qualidade.
