# Sistema de skins do protagonista

## Contrato de animação

As quatro skins selecionáveis fornecem quatro estados: parado (`idle`), correndo (`running`), combate (`combat`) e morte (`dying`). Cada estado possui metadados JSON e uma imagem de origem; Novato usa um contact sheet JPEG no estado parado, preparado em memória pelo carregador.

A Skin 02 usa os quatro atlas exportados pelo Grab3D Sprite Sheet Generator. Cada atlas mede 4608 × 3072 px, contém células de 384 × 384 px, oito direções e 12 quadros por direção. O FPS é definido pelo próprio export:
- Parado: 12 FPS.
- Correndo: 20 FPS.
- Combate: 8 FPS.
- Morte: 8 FPS.

Os metadados mantêm um pivô único por atlas. Não há escala, pivô ou normalização calculados por quadro, nem compensação de escala de ação. **A calibração de escala por estado pertence à Skin 02**: Parado, Corrida e Morte usam 50% da escala-base; Combate usa 75%. A Skin 01 preserva 100% da escala-base em todos os estados. O Lobo Invernal usa 85% da escala-base em todas as quatro animações (Parado, Corrida, Combate e Morte). O renderer seleciona a regra pelo ID da skin e a reaplica nas transições e durante a atualização do sprite.

## Arquitetura

- `src/data/characters/CharacterSkinCatalog.js`: catálogo, retrato e quatro arquivos por skin.
- `src/data/characters/CharacterAnimationCatalog.js`: comportamento dos quatro estados.
- `SkinManager.js`: valida os assets e aplica a skin selecionada no Vestiário.
- `CharacterSpriteAssetLoader.js`: carrega sob demanda os assets da skin selecionada e registra os contratos existentes: formato legado da Skin Original (quadros de 128 × 128), Grab3D da Skin 02 (quadros de 384 × 384), Novato (atlas Grab3D/grade com quadros de 256 × 256) e atlas nomeados do Lobo Invernal (quadros em objeto, grupos direcionais explícitos ou derivados dos nomes `dir_<direção>_frame_<índice>`). O contact sheet de parado do Novato é separado e tem o fundo removido em memória; o arquivo original permanece intacto. Cria oito animações direcionais por estado.
- `CharacterSpriteRenderer.js`: apresenta a animação atual com escala base única e pivô definido pelo atlas.
- `Game.js`: conecta coleção independente, seleção, renderer e persistência.
- `HtmlGameUI.js`: exibe retratos e páginas do perfil.
- `ShopPanel.js`: apresenta somente itens e produtos cadastrados; skins não são oferecidas para compra.
- `WardrobePanel.js`: inventário composto somente pelas cartas de skin possuídas; retratos de perfil são exibidos exclusivamente no acesso ao Perfil.

## Estrutura de assets

```text
public/assets/characters/sprites/
  skin-novato/
    parado_8x8_256.json + parado_8x8_contact.jpg
    corrida_8x8_256.png / .json
    novato_combate_8x8_256_nitidez.png / .json
    morte_8x8_256.png / .json
  skin_01/
    perfilSkin1.webp
    skin-basicas-idle.png / .json
    skin-basicas-running.png / .json
    skin-batalha-combate_dd.png / .json
    skin-basicas-dead.png / .json
  skin-lobo/
    lobo-parado-8x8-256.png / .json
    lobo-corrida-8x8-2048.png + runfast-8x8-256-nitidez.json
    lobo-combate-8x8-256.webp / .json
    lobo-morte-8x8.png / .json
  skin_2/
    perfilSkin1.webp
    parado.png / .json
    correndo.png / .json
    combate.png / .json
    morte.png / .json
```

Os nomes dos atlas são definidos no catálogo e correspondem aos arquivos presentes. O carregador identifica o formato Grab3D pelos metadados do export e valida suas oito direções com 12 quadros por sequência. Para a Skin 01, interpreta o formato legado: dimensões de quadro e atlas, quantidade de quadros e direções são lidas do JSON, sem impor as dimensões do Grab3D. Os atlas legados atuais usam quadros de 128 × 128.


## Contrato dos atlas do Lobo Invernal

- Parado, corrida e combate usam atlas 2048 × 2048 com quadros de 256 × 256. Morte usa atlas 2048 × 2040 com quadros de 256 × 255.
- Cada estado contém oito direções e oito quadros por direção. Combate, corrida e morte usam as sequências declaradas nos JSONs. Parado não declara grupos; o carregador deriva as sequências dos nomes `dir_<direção>_frame_<índice>` conforme a ordem direcional do catálogo.
- FPS-base: parado 6, corrida 12, combate 8 e morte 8. O multiplicador global `ANIMATION_SPEED_MULTIPLIER` permanece aplicado.
- Parado e corrida repetem; combate e morte executam uma vez. O estado de combate retorna à locomoção e a morte mantém o último quadro.
- Os pivôs declarados nos atlas de combate e corrida são preservados. Parado e morte usam o fallback definido no catálogo, sem normalização por quadro.
- A carta e o retrato WebP são assets separados; a carta aparece no Vestiário para contas que a possuem, e o retrato no Perfil.

## Seleção e persistência

A skin só pode ser selecionada quando a carta pertence à coleção independente, o catálogo a marca como pronta, os quatro estados estão definidos e o runtime confirma que os assets foram carregados. `skinCards` guarda IDs únicos de propriedade no estado protegido do servidor; `selectedSkinId` guarda a carta equipada. Novas contas recebem Novato liberado e equipado. Skin Flamejante (`skin_01`), Skin Slime (`skin_2`) e Lobo Invernal permanecem disponíveis no catálogo e no Vestiário, mas não são vendidas na Loja. O comando legado `skin.purchase` é rejeitado pelo servidor enquanto não houver preço de loja definido. A propriedade já registrada em `skinCards` e a seleção em `selectedSkinId` são preservadas. Saves antigos continuam preservando a Skin 2 quando a transformação antiga estava ativa; formas futuras de obtenção serão definidas posteriormente.

## Estado atual

- **Carregamento:** na inicialização, somente os quatro pacotes da skin selecionada são carregados. A skin alternativa é carregada sob demanda quando ativada e permanece em cache após a primeira carga. Para Novato, o estado parado usa o contact sheet JPEG existente, separado em quadros e com fundo removido em memória.
- **Novato:** skin inicial pronta e selecionável; usa quatro estados, com carta e retrato WebP em `public/assets/cards/skin/`.
- **Skin 01 — Skin Flamejante:** pronta e selecionável; mantém os quatro atlas legados e usa a carta `skin-flamejante-690x1035-q90.webp`. Não está à venda na Loja.
- **Skin 02 — Skin Slime:** quatro atlas Grab3D integrados ao contrato de runtime e carta `skin-slime-690x1035-q90.webp`. Não está à venda na Loja. As quatro animações foram validadas e aprovadas pelo usuário em teste físico no Android em 28/11/2026. Correções finalizadas, sem pendência de calibração.
- **Lobo Invernal:** carta `lobo-512x768.webp` e retrato `lobo-perfil-1200x1575.webp`; quatro atlas direcionais 8 × 8. Todas as animações usam 85% da escala-base. FPS-base por estado: parado 6, corrida 12, combate 8 e morte 8; a corrida usa o PNG `lobo-corrida-8x8-2048.png`, o pivô 0,8652 e o FPS declarado no JSON. Parado e corrida repetem; combate e morte executam uma vez. O pivô de 0,8379 é usado como fallback apenas quando o atlas não declara pivô; combate e corrida preservam seus pivôs próprios. Não está à venda na Loja. A conferência visual e funcional no Android ainda é necessária.
- Retratos de perfil da Skin Flamejante e Skin Slime: WebP (`perfilSkin1.webp` em cada pasta), validados por assinatura RIFF/WEBP. Novato usa `novato_perfil.webp` e `novato_carta.webp`, ambos em `public/assets/cards/skin/`. O Vestiário só exibe entradas com `cardAsset` próprio; não reutiliza retratos como cartas.

## Decisões finais da Skin 02

- Preservar os quatro atlas Grab3D originais (PNG + JSON); não redimensionar, recortar, recomprimir ou redesenhar os sprites para corrigir a diferença de tamanho aparente entre estados.
- Manter 8 direções e 12 quadros por direção em cada atlas, usando o mapeamento explícito de direções do export Grab3D.
- Usar os nomes reais dos quadros fornecidos pelo JSON. Não presumir que exista um frame com nome fixo como `d0-f0`.
- Manter um pivô por atlas. Não calcular pivô ou escala por quadro no runtime.
- Escalas finais de apresentação: Parado 50%, Corrida 50%, Morte 50% e Combate 75% da escala-base. Os fatores são aplicados no início da ação e mantidos no ciclo de atualização do renderer.
- A calibração foi feita de forma incremental por tentativa e erro e encerrada somente após confirmação visual no Android pelo usuário.

## Erros encontrados e abordagens descartadas

1. **Mapeamento direcional incorreto:** a associação inicial dos setores do Grab3D com as direções do jogo provocava orientação/espelhamento incorreto em direções laterais e diagonais. A correção foi explicitar e testar o mapeamento das oito direções, incluindo os pares SE/SW e NE/NW.
2. **Nome de frame presumido:** o renderer inicialmente assumia um identificador como `d0-f0`, que não correspondia necessariamente ao nome real exportado. A correção passou a selecionar o primeiro frame real da textura/atlas.
3. **Escala aplicada em duplicidade:** houve compensações entre metadados e multiplicadores de ação que ampliavam indevidamente Combate/Morte. A solução final removeu a compensação dupla e usa fatores simples por estado.
4. **Normalização por quadro e pivôs recalculados:** foi tentada uma solução complexa com metadados de escala/pivô para cada quadro (incluindo registry compartilhado). Essa abordagem gerou manutenção e falhas de integração sem ser necessária para o resultado desejado. Foi descartada; os atlas originais e pivôs por atlas foram preservados.
5. **Calibração visual sem confirmação física:** os fatores de escala foram ajustados em etapas. Os valores intermediários não devem ser tratados como configuração final. O estado final é 50% para Parado/Corrida/Morte e 75% para Combate, confirmado no Android.

**Regra para futuras alterações:** não reintroduzir normalização por quadro, exceções por frame ou compensações de escala sem um defeito reproduzível que exija isso. Primeiro verificar o atlas e seu JSON, corrigir o mapeamento/seleção do frame e fazer o menor ajuste de escala necessário. Qualquer nova calibração deve ser validada no Android antes de ser considerada concluída.


## Coleção independente de cartas de skin

- `CharacterSkinCatalog.js` define as cartas disponíveis e seus retratos.
- `skinCards` é a coleção única, protegida pelo Worker e separada de `waifus`.
- `selectedSkinId` identifica a carta equipada; trocar ou remover uma waifu não altera essa seleção.
- O Worker aceita o tipo de recompensa `skin-card` e concede cada `skinId` uma única vez.
- Novato é a carta inicial. Nenhuma skin alternativa está à venda na Loja. O comando legado `skin.purchase` é rejeitado pelo Worker enquanto não houver preço de loja definido. A propriedade já registrada permanece protegida em `skinCards`, e o Worker continua aceitando concessões únicas pelo tipo de recompensa `skin-card`. A Skin 2 é preservada na migração de contas que tinham a transformação antiga ativa.
- Ainda não foi definida uma forma de obtenção para as skins alternativas. Qualquer recompensa futura deverá ser definida em uma tabela de recompensas autorizada.
