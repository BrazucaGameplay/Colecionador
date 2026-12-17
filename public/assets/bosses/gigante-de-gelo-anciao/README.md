# Gigante de Gelo Ancião — sprites do Boss

Assets finais já cadastrados em `public/assets/bosses/gigante-de-gelo-anciao/`.

- `corrida_*.png`: quatro direções, 8 quadros de 256 × 256 px.
- `combate_*.png`: quatro direções, 8 quadros de 256 × 256 px.
- `morte_frente.png`: morte frontal, 8 quadros de 256 × 256 px.
- Não há imagem separada de repouso: `corrida_frente.png` é carregado como spritesheet de 8 quadros de 256 × 256; o renderer usa somente o quadro 0, sem gerar ou alterar arte.

O validador `scripts/validate-boss-assets.mjs` confere as dimensões e a transparência dos nove spritesheets.

**Estado:** Boss integrado ao catálogo e encontro ativo na Ilha 4. Carta do Bestiário e conteúdo especial permanecem pendentes.
