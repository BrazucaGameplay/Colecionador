# Sprites de monstros

Os assets são organizados por espécie em pastas dentro deste diretório.

## Slime
As quatro animações do Slime continuam usando imagens individuais:
- `slime/parado_01.webp` — idle
- `slime/slime_movimento_frame_02_webp.webp` — movimento
- `slime/slime_ataque_frame_02.webp` — ataque
- `slime/slime_morte_frame_02.webp` — morte

## Orc da Clava
Os spritesheets direcionais originais ficam em `orc/`:
- `alert_sheet.png` — idle/alerta
- `running_sheet.png` — corrida
- `sword_slash_sheet.png` — ataque
- `dying_sheet.png` — morte

Cada spritesheet do Orc mede 3072 × 1536 px, com 8 colunas × 4 linhas de quadros de 384 × 384 px. As linhas são registradas como norte, leste, oeste e sul. O loader cria uma animação por direção diretamente do spritesheet, sem exigir arquivos JSON auxiliares.

## Lobo de Gelo

Os sprites de gameplay desta espécie ficam em `lobo-de-gelo/`, separados por espécie. A pasta foi preparada para receber os arquivos direcionais de repouso, corrida e ataque; o cadastro da espécie e sua integração no mapa serão feitos posteriormente.
