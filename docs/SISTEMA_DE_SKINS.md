# Sistema de skins do protagonista

## Contrato de animação

As duas skins selecionáveis fornecem quatro estados: parado (`idle`), correndo (`running`), combate (`combat`) e morte (`dying`). Cada estado usa um atlas PNG e seu JSON correspondente.

A Skin 02 usa os quatro atlas exportados pelo Grab3D Sprite Sheet Generator. Cada atlas mede 4608 × 3072 px, contém células de 384 × 384 px, oito direções e 12 quadros por direção. O FPS é definido pelo próprio export:
- Parado: 12 FPS.
- Correndo: 20 FPS.
- Combate: 8 FPS.
- Morte: 8 FPS.

Os metadados mantêm um pivô único por atlas. Não há escala, pivô ou normalização calculados por quadro, compensação de escala de ação ou exceções visuais no runtime. A escala de apresentação é compartilhada; o pivô do atlas é aplicado ao trocar de estado.

## Arquitetura

- `src/data/characters/CharacterSkinCatalog.js`: catálogo, retrato e quatro arquivos por skin.
- `src/data/characters/CharacterAnimationCatalog.js`: comportamento dos quatro estados.
- `SkinManager.js`: valida assets e controla seleção.
- `CharacterSpriteAssetLoader.js`: carrega os PNGs/JSONs, registra os quadros e cria oito animações direcionais por estado.
- `CharacterSpriteRenderer.js`: apresenta a animação atual com escala base única e pivô definido pelo atlas.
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
    parado.png / .json
    correndo.png / .json
    combate.png / .json
    morte.png / .json
```

Os nomes dos atlas são definidos no catálogo e correspondem aos arquivos presentes. O carregador interpreta diretamente o formato exportado pelo Grab3D; o registro mantém as oito direções e os 12 quadros de cada sequência.

## Seleção e persistência

A skin só pode ser selecionada quando o catálogo a marca como pronta, os quatro estados estão definidos e o runtime confirma que os assets foram carregados. A troca é recusada durante ação protegida. O ID selecionado é salvo no registro existente; saves antigos sem `selectedSkin` usam Skin 01.

## Estado atual

- **Skin 01:** pronta e selecionável; mantém seus quatro atlas anteriores.
- **Skin 02:** quatro atlas Grab3D integrados ao contrato de runtime; seleção e apresentação precisam passar pelos testes automatizados e validação física no Android.
- Retratos das duas skins: WebP (`perfilSkin1.webp` em cada pasta), validados por assinatura RIFF/WEBP.
