# Frozen Warden — sprites de gameplay

Pasta reservada aos sprites finais do Frozen Warden. A carta ilustrada do monstro deve permanecer em `public/assets/cards/monsters/frozen-warden/`.

## Arquivos previstos

- `frozen-warden-idle.png` e `frozen-warden-idle.json`: quadro estático voltado para sul.
- `frozen-warden-walk.png` e `frozen-warden-walk.json`: animação de caminhada.
- `frozen-warden-attack.png` e `frozen-warden-attack.json`: animação de combate.

Os pares PNG/JSON devem seguir o schema `colecionador.sprite-atlas.v1` descrito em `docs/GUIA_DE_SPRITES_DE_MONSTROS.md`. Não adicionar animação de morte nem arquivos de direções que não existam na arte aprovada.

## Caminhada recebida

A folha de caminhada apresentada tem grade de 8 colunas × 8 linhas, com quadros de 256 × 256 px (2048 × 2048 px no total). As linhas representam as oito orientações presentes na imagem. Preservar a arte original; não recortar, redimensionar ou recomprimir.

## Estado

Esta pasta contém apenas as instruções de integração. Os arquivos binários PNG ainda precisam ser enviados pelo usuário ao GitHub; não há sprites de gameplay nesta pasta até esse envio. Depois do upload, conferir o mapeamento das oito orientações no renderer antes de habilitar o visual no catálogo.
