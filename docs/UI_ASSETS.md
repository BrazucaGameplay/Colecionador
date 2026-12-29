# Contrato de assets da interface

Registro ativo: `src/ui/core/PanelRegistry.js`.

## Painéis

Os painéis ativos não utilizam molduras raster externas. `PanelFrame` fornece a estrutura e os controles compartilhados; cada painel recebe sua composição responsiva por classes CSS. Perfil, Jaula, Casa, Menu, Bestiário, Inventário e Atlas mantêm suas áreas úteis e proporções no CSS, sem carregar as antigas artes vermelhas e douradas.

A Loja permanece como painel HTML de tela cheia sobre o mapa, sem arte de moldura.

## Símbolos de qualidade

- D — `simbolo_qualidade_D.webp`
- C — `simbolo_qualidade_C.webp`
- B — `simbolo_qualidade_B.webp`
- A — `simbolo_qualidade_A.webp`
- S — `simbolo_qualidade_S.webp`

Os símbolos D/C/B/A/S representam exclusivamente a qualidade individual das waifus: Plebeia, Nobre, Dama, Princesa e Rainha. Qualidade não é raridade.

## Raridade e molduras
A classificação única de raridade é Comum, Incomum, Raro, Épico e Lendário. Nas cartas de monstros, a raridade permanece no catálogo, mas o runtime não desenha molduras CSS ou caixas externas. A arte é exibida integralmente; qualquer moldura visual deve estar incorporada ao arquivo original. Boss também não recebe moldura CSS.

Nas cartas de waifus, a moldura de raridade continua incorporada à arte final; o runtime sobrepõe somente o símbolo de qualidade.

## Geometria

Cada carta waifu usa caixa única 2:3 dimensionada pela largura do contexto. A imagem final integral ocupa a caixa com `object-fit: contain`; o símbolo acompanha a largura por container query. Painéis não definem altura nem max-height para a arte.


## Cartas de waifus

- Slime — carta final oficial: `public/assets/cards/waifus/card_slime.webp` (moldura fixa já incorporada).
- `card_slime.webp` é a arte oficial da carta Slime. O catálogo `src/data/waifus/catalog.js` aponta diretamente para esse original; não manter cópias em outros diretórios.
- Não existem molduras selecionadas pela qualidade. O catálogo referencia o arquivo final de cada carta, e o runtime aplica somente o símbolo de qualidade.
