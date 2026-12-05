# Golem de Gelo — sprites de gameplay

Sprites finais versionados em public/assets/monsters/ice-golem/:

- parado.webp — imagem estática de repouso, 256 × 256 px.
- correndo.webp — spritesheet 2048 × 2048 px, grade 8 × 8, quadros de 256 × 256 px.
- combate.webp — spritesheet 2048 × 2048 px, grade 8 × 8, quadros de 256 × 256 px.

## Orientações usadas no renderer

As oito linhas da folha animada representam oito orientações. O jogo usa as quatro direções cardinais existentes no contrato do renderer:

- Sul: linha 0.
- Leste: linha 2.
- Norte: linha 4.
- Oeste: linha 6.

As linhas diagonais permanecem preservadas no arquivo original, mas não são selecionadas pelo renderer atual. Os arquivos não são recortados, redimensionados ou recomprimidos.

## Animações habilitadas

- Repouso: imagem estática.
- Caminhada: 8 quadros por direção, 12 FPS.
- Ataque: 8 quadros por direção, 12 FPS.
- Morte: não há sprites fornecidos. O renderer mantém a imagem de repouso durante a janela de remoção; nenhuma animação de morte foi simulada.

## Integração pendente

A espécie está cadastrada com atributos provisórios e spawn na Ilha Glacial. A carta original ainda não foi enviada; por isso bestiary.cardAsset permanece null. A espécie não concede experiência nem drops nesta etapa.
