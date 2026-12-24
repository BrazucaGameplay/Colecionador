# Sistema de skins do protagonista

## Contrato de animação

As duas skins selecionáveis fornecem quatro estados: parado (`idle`), correndo (`running`), combate (`combat`) e morte (`dying`). Cada estado usa um atlas PNG e seu JSON correspondente.

A Skin 02 usa os quatro atlas exportados pelo Grab3D Sprite Sheet Generator. Cada atlas mede 4608 × 3072 px, contém células de 384 × 384 px, oito direções e 12 quadros por direção. O FPS é definido pelo próprio export:
- Parado: 12 FPS.
- Correndo: 20 FPS.
- Combate: 8 FPS.
- Morte: 8 FPS.

Os metadados mantêm um pivô único por atlas. Não há escala, pivô ou normalização calculados por quadro, compensação de escala de ação ou exceções visuais no runtime. **A calibração de escala por estado pertence exclusivamente à Skin 02**: Parado, Corrida e Morte usam 50% da escala-base; Combate usa 75%. A Skin 01 preserva 100% da escala-base em todos os estados. O renderer seleciona a regra pelo ID da skin e a reaplica nas transições e durante a atualização do sprite.

## Arquitetura

- `src/data/characters/CharacterSkinCatalog.js`: catálogo, retrato e quatro arquivos por skin.
- `src/data/characters/CharacterAnimationCatalog.js`: comportamento dos quatro estados.
- `SkinManager.js`: valida os assets e aplica a skin selecionada no Vestiário.
- `CharacterSpriteAssetLoader.js`: carrega sob demanda somente os PNGs/JSONs da skin selecionada e registra o contrato de atlas correspondente: formato legado da Skin 01 (dimensões de quadro/atlas declaradas no JSON, atualmente quadros de 128 × 128) e formato Grab3D da Skin 02 (quadros de 384 × 384). Cria oito animações direcionais por estado.
- `CharacterSpriteRenderer.js`: apresenta a animação atual com escala base única e pivô definido pelo atlas.
- `Game.js`: conecta coleção independente, seleção, renderer e persistência.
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

Os nomes dos atlas são definidos no catálogo e correspondem aos arquivos presentes. O carregador identifica o formato Grab3D pelos metadados do export e valida suas oito direções com 12 quadros por sequência. Para a Skin 01, interpreta o formato legado: dimensões de quadro e atlas, quantidade de quadros e direções são lidas do JSON, sem impor as dimensões do Grab3D. Os atlas legados atuais usam quadros de 128 × 128.

## Seleção e persistência

A skin só pode ser selecionada quando a carta pertence à coleção independente, o catálogo a marca como pronta, os quatro estados estão definidos e o runtime confirma que os assets foram carregados. `skinCards` guarda IDs únicos de propriedade no estado protegido do servidor; `selectedSkinId` guarda a carta equipada. Saves antigos são migrados sem perder a Skin 2 quando a transformação antiga estava ativa.

## Estado atual

- **Carregamento:** na inicialização, somente os quatro atlas (PNG + JSON) da skin efetivamente selecionada são baixados. A skin alternativa é carregada sob demanda quando ativada e permanece em cache após a primeira carga.
- **Skin 01:** pronta e selecionável; mantém seus quatro atlas anteriores.
- **Skin 02:** quatro atlas Grab3D integrados ao contrato de runtime; as quatro animações foram validadas e aprovadas pelo usuário em teste físico no Android em 28/11/2026. Correções finalizadas, sem pendência de calibração.
- Retratos das duas skins: WebP (`perfilSkin1.webp` em cada pasta), validados por assinatura RIFF/WEBP.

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
- A Skin 01 é a carta inicial. A Skin 2 é preservada na migração de contas que tinham a transformação antiga ativa.
- Não foi associado um drop específico à Skin 2; a fonte de aquisição deverá ser definida em uma tabela de recompensas autorizada.
