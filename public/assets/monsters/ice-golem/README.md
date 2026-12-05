# Golem de Gelo — sprites de gameplay

Sprites finais em public/assets/monsters/ice-golem/:

- parado.webp — repouso estático, 256 × 256 px.
- correndo.webp — spritesheet 2048 × 2048 px, grade 8 × 8, quadros de 256 × 256 px.
- combate.webp — spritesheet 2048 × 2048 px, grade 8 × 8, quadros de 256 × 256 px.
- morte.webp — spritesheet 2048 × 2048 px, grade 8 × 8, quadros de 256 × 256 px.

## Orientações

As folhas animadas preservam oito orientações. O renderer seleciona as quatro direções cardinais:

- Norte: linha 0.
- Leste: linha 2.
- Sul: linha 4.
- Oeste: linha 6.

As quatro linhas diagonais permanecem preservadas no asset, mas não são consumidas pelo renderer atual. Os arquivos originais não foram recortados, redimensionados ou recomprimidos.

## Animações integradas

- Repouso: imagem estática.
- Caminhada: 8 quadros por direção, 12 FPS.
- Ataque: 8 quadros por direção, 12 FPS.
- Morte: 8 quadros por direção, 12 FPS, reprodução única; duração configurada de 667 ms.

## Configuração atual

- Vida máxima: 600.
- População máxima da zona da Ilha Glacial: 40.
- Atributos restantes permanecem conforme o cadastro existente.
- A carta do Bestiário continua pendente (cardAsset: null).
- XP e drops continuam sem configuração.
