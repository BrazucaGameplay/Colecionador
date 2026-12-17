# Ilha Glacial — assets

Este diretório é reservado aos arquivos finais da Ilha Glacial (futura `island-04`).

## Terreno principal

Envie a imagem completa do terreno para este caminho, mantendo exatamente o nome:

`public/assets/world/islands/island-04/terrain.webp`

Requisitos já definidos para o arquivo:

- WebP com canal alfa real (transparência fora da silhueta da ilha).
- Resolução de 1500 × 1500 pixels.
- Uma única imagem de terreno, sem estruturas fixas, árvores ou objetos decorativos incorporados.
- Preservar o arquivo final aprovado; não recomprimir nem redimensionar durante a integração.

## Organização futura

Elementos independentes — portais, construções, cavernas, árvores e decoração — serão adicionados em arquivos separados somente quando existirem assets finais aprovados. Não misture esses elementos em `terrain.webp`.

A pasta de configuração em `src/world/islands/ilha-glacial/`, o cadastro no `IslandCatalog` e a integração no carregador serão criados depois que o terreno for enviado e inspecionado. Até lá, esta ilha não deve aparecer como destino jogável.
