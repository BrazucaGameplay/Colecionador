# Contrato de assets da interface

As artes finais da HUD e dos painéis são consumidas pela interface HTML/CSS e pela cena Phaser. O registro de molduras ativo está em `src/ui/core/PanelRegistry.js`.

## Painéis
- `public/assets/ui/panels/painel_vertical_900x1350_transparente.webp` — moldura vertical (956 × 1406 px).
- `public/assets/ui/panels/perfil_moldura_fundo_vermelho.webp` — moldura horizontal (1383 × 947 px), reutilizada nos painéis largos ainda sem arte exclusiva.
- `public/assets/ui/panels/menu_principal_moldura_completa.svg` — moldura do menu principal.
- `public/assets/ui/panels/Meta_AI_painel_vermelho_dourado_1440x2160_20261129_115246.webp` — moldura exclusiva da coleção de waifus (1440 × 2160, 2:3, fundo preto opaco).

## Botões
- `public/assets/ui/buttons/botao_menu_400x100_transparente.webp` — MENU da HUD (400 × 100 px).
- `public/assets/ui/buttons/botao_sem_ornamento_central_200x100.webp` — compacto (200 × 100 px).
- `public/assets/ui/buttons/botao_sem_ornamento_central_300x100.webp` — intermediário (300 × 100 px).
- `public/assets/ui/buttons/botao_sem_ornamento_central_400x100.webp` — navegação (400 × 100 px).

## HUD
- `public/assets/ui/hud/moldura_hp_energia_sem_barras_600px.webp` — moldura de HP e energia (600 × 201 px).

Os assets não compartilham necessariamente o mesmo formato ou canal alfa: verificar cada arquivo individualmente. A coleção usa o WebP opaco com composição `screen`; as outras molduras devem preservar o modo de composição definido pelo respectivo componente. Molduras são ajustadas mantendo sua proporção; valores e rótulos continuam como elementos independentes.


## Painel da coleção de waifus
- `public/assets/ui/panels/Meta_AI_painel_vermelho_dourado_1440x2160_20261129_115246.webp` — moldura vertical da coleção (1440 × 2160, proporção 2:3, fundo preto opaco).
- A moldura é aplicada integralmente e usa `mix-blend-mode: screen` para neutralizar o fundo preto externo. Não cortar, dividir em nove partes ou recomprimir esse asset.
- O cadastro visual fica em `src/ui/core/PanelRegistry.js`; a área útil é definida em `contentInsets` e aplicada pela estrutura comum `src/ui/frames/PanelFrame.js`.
- Cartas usam `src/rendering/cards/WaifuCardLayers.js`: arte original, moldura da qualidade e selo são camadas independentes. Manter a arte individual e sua proporção 2:3.
- O arranjo da coleção usa CSS Grid e as regras centralizadas em `src/ui/layout/GridLayout.js`; a grade mantém três colunas em telas com área suficiente e reduz para duas/uma em contêineres estreitos.
- Não utilizar Nine Slice nas molduras completas de cartas: preservar os ornamentos com a imagem integral. Nine Slice pode ser considerado para painéis retangulares e botões preparados para esse tipo de corte.
