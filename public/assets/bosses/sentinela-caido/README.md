# Sprites do Boss Sentinela Caído

Diretório oficial dos sprites do Boss Sentinela Caído. Esta identidade é independente dos monstros comuns e não possui relação com o Ogro comum da Ilha 1.

Arquivos finais:

- `idle/parado.png`: imagem estática 68 × 68, reutilizada como pose de repouso nas quatro direções.
- `run/correndo_norte.png`, `correndo_sul.png`, `correndo_leste.png`, `correndo_oeste.png`: spritesheets horizontais, 8 quadros de 68 × 68.
- `combat/combate_norte.png`, `combate_sul.png`, `combate_leste.png`, `combate_oeste.png`: spritesheets horizontais, 16 quadros de 68 × 68.

A definição do Boss usa o ID `sentinela-caido`, localizado em `src/data/bosses/sentinela-caido.js`.
O catálogo, encontro da Ilha 2, carregador, animações e validador referenciam essa mesma identidade.