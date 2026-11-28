# Sistema de skins do protagonista

## Contrato de animação

Toda skin selecionável fornece exatamente quatro animações em atlas PNG com
metadados JSON:

| Estado | Identificador | Comportamento |
|---|---|---|
| Parado | `idle` | Loop |
| Correndo | `running` | Loop |
| Combate | `combat` | Ação; retorna à locomoção |
| Morte | `dying` | Ação; mantém a pose final |

Cada atlas contém oito direções (0–7), dimensões dos quadros, FPS, pivôs e escala visual por quadro. A quantidade de quadros é independente por estado; não deve ser forçada a um total comum. O runtime usa spritesheets 2D; GLB/Three.js não são necessários.

## Arquitetura

- `src/data/characters/CharacterSkinCatalog.js`: catálogo, retrato e quatro atlas por skin.
- `src/data/characters/CharacterAnimationCatalog.js`: comportamento dos quatro estados.
- `SkinManager.js`: valida assets e controla seleção.
- `CharacterSpriteAssetLoader.js` e `CharacterSpriteRenderer.js`: carregamento,
  registro das animações e apresentação.
- `Game.js`: conecta seleção, renderer e persistência.
- `HtmlGameUI.js`: exibe retratos e páginas do perfil.

## Estrutura de assets

```text
public/assets/characters/sprites/
  skin_01/
    perfilSkin1.webp
    skin-basicas-idle.png / .json
    skin-basicas-running.png / .json
    skin-batalha-combate_dd.png / .json
    skin-basicas-dead.png / .json
  skin_2/
    perfilSkin1.webp
    skin2-idle.png / .json
    skin2-running.png / .json
    skin2-combat.png / .json
    skin2-dying.png / .json
```

Os nomes dos atlas são obtidos do catálogo; manter catálogo e arquivos
sincronizados. A validação automatizada verifica os metadados e o registro
das animações da Skin 02.

## Normalização visual dos atlas

- Os quatro atlas da Skin 02 mantêm suas sequências e contagens originais: Parado 8, Corrida 10, Combate 10 e Morte 10 quadros por direção, sempre em oito direções.
- Os três quadros deitados estão no atlas `dying` e fazem parte da sequência de morte; não são removidos nem transferidos para Corrida.
- A escala é calculada por quadro a partir do maior lado do limite alfa visível, usando 108 px como dimensão visual de referência baseada na mediana do atlas Parado. Como o renderer aplica multiplicador 1,35 às animações de ação, Combate e Morte armazenam compensação inversa de 1/1,35 nos fatores por quadro; isso evita ampliar duas vezes o personagem e mantém a dimensão visual de referência.
- O pivô vertical é calculado pelo limite inferior visível de cada quadro, mantendo o personagem ancorado ao chão durante a troca de poses.
- `CharacterSpriteAssetLoader` carrega escala e pivô por quadro; `CharacterSpriteRenderer` aplica esses valores à apresentação visual sem alterar corpo lógico, movimento ou colisões.

## Seleção e persistência

A skin só pode ser selecionada quando o catálogo a marca como pronta, as
quatro animações estão definidas e o runtime confirma que os assets foram
carregados. A troca é recusada durante ação protegida. O ID selecionado é
salvo no registro existente; saves antigos sem `selectedSkin` usam Skin 01.

## Estado atual

- **Skin 01:** pronta e selecionável.
- **Skin 02:** pronta e selecionável; atlas com escala e ancoragem visual normalizadas por quadro e compensação do multiplicador de ação aplicada; apresentação final ainda aguarda validação física no Android.
- Retratos das duas skins: WebP (`perfilSkin1.webp` em cada pasta), validados por assinatura RIFF/WEBP. O nome do arquivo é idêntico; o diretório identifica a skin.
