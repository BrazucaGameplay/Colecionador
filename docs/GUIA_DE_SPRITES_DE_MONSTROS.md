# Guia de sprites de monstros — Colecionador

## Localização

Os recursos de cada espécie ficam em uma pasta própria, separada da pasta da carta:

- Slime: `public/assets/monsters/slime/`
- Orc: `public/assets/monsters/orc/`
- Goblin: `public/assets/monsters/globin/` (nome da pasta existente, preservado).

A definição da espécie está em `src/data/monsters/index.js`. Não colocar
sprites de monstros dentro da pasta do protagonista ou dos assets do mundo.

## Pacotes da primeira espécie

| Estado | PNG | JSON |
|---|---|---|
| Repouso | `slime-idle.png` | `slime-idle.json` |
| Movimento | `slime-walk.png` | `slime-walk.json` |
| Ataque | `slime-attack.png` | `slime-attack.json` |
| Morte | `slime-death.png` | `slime-death.json` |

Os nomes e caminhos são relativos a `public/assets/monsters/slime/`.
Cada pacote é carregado separadamente, como ocorre com os atlas do protagonista.

## Contrato JSON

Usar o schema `colecionador.sprite-atlas.v1`, seguindo os metadados
já presentes em `public/assets/characters/sprites/skin_01/`.

Campos necessários:
- `fps`: quadros por segundo.
- `frameSize`: largura e altura de cada quadro.
- `frameCount`: total de quadros.
- `directionCount`: quantidade de direções.
- `atlas`: dimensões e organização do atlas.
- `pivot`: pivô de referência.
- `frames`: lista com `frame`, `direction`, `x`, `y`, `width`,
  `height`, `pivotX` e `pivotY`.

O renderer gera nomes internos `d{direction}-f{frame}`. Os quadros devem
estar ordenados por direção e índice; a direção 0 precisa existir.
O pivô deve apontar para o contato real do monstro com o chão, e pode variar
por quadro para impedir que o personagem flutue durante a animação.

## Como integrar quando os sprites estiverem prontos

1. Enviar os pares PNG/JSON para a pasta da espécie.
2. Conferir os nomes e caminhos em `src/data/monsters/index.js`.
3. Definir `visual.enabled: true`.
4. Ajustar os quadros de idle, walking, attack e death conforme os nomes
   efetivamente presentes no JSON.
5. Executar `npm test` e `npm run build`.
6. Confirmar no Android escala, pivô, leitura das animações e profundidade.

O workflow valida a existência dos assets e as dimensões dos spritesheets habilitados. As folhas podem ser arquivos separados por direção, com oito quadros horizontais; a imagem de repouso pode ser estática.
Enquanto `visual.enabled` for false, o jogo não requisita arquivos ausentes
nem cria círculos ou outras imagens temporárias.

## Regras visuais

- Preferir PNG com transparência.
- Manter proporção consistente entre os quadros de uma mesma espécie.
- Não inserir nome, moldura ou texto no spritesheet.
- Não usar carta ilustrada 2:3 como spritesheet de gameplay.
- Manter o ponto de apoio coerente com a perspectiva e com o chão da ilha.


## WebP em atlas multidirecional

A validação aceita WebP e confere dimensões, organização das células, linhas direcionais e, quando declarado, canal alfa. O Gigante de Gelo usa quatro folhas independentes — `parado.webp`, `correndo.webp`, `combate.webp` e `morte.webp` — cada uma com 1024 × 1024 px, 8 colunas × 8 linhas e quadros de 128 × 128 px, sem margem ou espaçamento entre células.

A ordem das linhas é compartilhada pelos quatro estados:
- linha 0: sul (frente);
- linha 1: sudeste;
- linha 2: leste (perfil);
- linha 3: nordeste;
- linha 4: norte (costas);
- linha 5: noroeste;
- linha 6: oeste (perfil);
- linha 7: sudoeste.

Cada linha contém oito quadros sequenciais. Repouso, caminhada, ataque e morte têm animações próprias; o renderer escolhe a linha conforme o vetor de orientação do monstro. O mapeamento cardinal continua sendo usado como fallback pelas espécies cujas folhas oferecem somente quatro direções.


## Lobo Invernal — folhas direcionais WebP

O Lobo Invernal usa arquivos independentes por estado e direção, em
`public/assets/monsters/lobo-de-gelo/`. Cada arquivo é uma tira horizontal
de 11 quadros de 128 × 128 px, com transparência alfa, sem margem ou
espaçamento entre quadros.

| Estado no jogo | Prefixo dos arquivos | Loop |
|---|---|---|
| Parado | `Idle_<direção>.webp` | Sim |
| Correndo | `Running_<direção>.webp` | Sim |
| Combate | `Frost_Lunge_<direção>.webp` | Não |

Cada estado possui quatro arquivos: `south`, `west`, `east` e `north`.
Não combinar essas folhas em um atlas 8 × 8 nem reutilizar a escala ou o
mapeamento de quadros do Gigante de Gelo. O cadastro usa diretamente
`directionFiles`, `frameWidth: 128`, `frameHeight: 128` e
`frameCount: 11`.
