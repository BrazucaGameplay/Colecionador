# Sprites de monstros

Os atlas finais de monstros serão colocados em pastas por espécie:

- `slime/slime-idle.png` + `slime/slime-idle.json`
- `slime/slime-walk.png` + `slime/slime-walk.json`
- `slime/slime-attack.png` + `slime/slime-attack.json`
- `slime/slime-death.png` + `slime/slime-death.json`
- `orc/orc_alert.png` (idle/alert)
- `orc/orc_running.png` (walking)
- `orc/orc_club_attack.png` (attack)
- `orc/orc_dying.png` (death)

Os caminhos são relativos a `public/assets/monsters/`.

O JSON usa o contrato de atlas do projeto (`colecionador.sprite-atlas.v1`),
com `fps`, `pivot` e `frames`. Cada quadro deve informar `frame`,
`direction`, `x`, `y`, `width`, `height`, `pivotX` e `pivotY`.
Os nomes de quadros gerados pelo loader são `d{direction}-f{frame}`.

Depois de enviar os pares PNG/JSON:
1. Ativar `visual.enabled` na definição da espécie.
2. Conferir os nomes dos arquivos em `src/data/monsters/index.js`.
3. Validar pivôs e metadados antes de testar no Android.

## Orc da Clava — spritesheets de origem

Coloque os quatro PNGs recebidos em `public/assets/monsters/orc/` com os nomes listados acima. Cada imagem de origem deve manter a grade de 8 colunas × 4 linhas, com quadros de 384 × 384 px (imagem total 3072 × 1536), canal alfa e fundo transparente. Não redimensione nem recomprima os originais.

Esses arquivos são spritesheets de origem. A integração ao renderer direcional (extração das 4 direções e configuração dos frames/pivôs) ainda será feita depois que os arquivos forem enviados. Por isso `orc.spawnable` e `orc.visual.enabled` permanecem desativados; isso evita monstros invisíveis no jogo. A zona e o limite de população já estão configurados.

Não colocar cartas/ilustrações 2:3 neste diretório como se fossem spritesheets.
O renderer de jogo espera atlas de animação com quadros e pivôs por direção.
