# Sprites do Boss Guardião da Floresta

Os sprites finais já estão presentes nesta pasta e são usados pelo Boss na Nova Ilha.

## Arquivos integrados

```text
guardiao-da-floresta/
├── idle/
│   └── parado.webp
├── run/
│   ├── cavaleiro_norte_8frames_128_alpha.webp
│   ├── cavaleiro_sul_andando_8frames_128_alpha.webp
│   ├── cavaleiro_leste_8frames_128_alpha.webp
│   └── cavaleiro_oeste_8frames_128_alpha.webp
└── combat/
    └── combate.webp
```

## Contrato dos sprites

- **Repouso:** imagem estática WebP de 128 × 128 px, com transparência alfa.
- **Corrida:** quatro spritesheets direcionais WebP (norte, sul, leste e oeste), cada um com 8 quadros.
- **Combate:** um spritesheet WebP com 8 quadros, usado somente para a direção sul.
- As spritesheets têm 512 × 256 px, organizadas em grade de 4 colunas × 2 linhas, com quadros de 128 × 128 px.
- Quando o Boss atacar enquanto estiver voltado para outra direção, o renderer mantém a animação de combate voltada para o sul. Não há arquivos de combate para as outras direções.
- Os arquivos originais são mantidos sem conversão, recorte ou recompressão.

O Boss usa os atributos-base aprovados do Sentinela Caído: 400 de vida e os demais oito atributos em 1. Seu comportamento atual é ataque básico, sem habilidades especiais cadastradas.
