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
- `SkinManager.js`: valida os assets e aplica a skin solicitada pelo sistema de habilidades; não concede nem controla a habilidade.
- `CharacterSpriteAssetLoader.js`: carrega sob demanda somente os PNGs/JSONs da skin selecionada e registra o contrato de atlas correspondente: formato legado da Skin 01 (dimensões de quadro/atlas declaradas no JSON, atualmente quadros de 128 × 128) e formato Grab3D da Skin 02 (quadros de 384 × 384). Cria oito animações direcionais por estado.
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

Os nomes dos atlas são definidos no catálogo e correspondem aos arquivos presentes. O carregador identifica o formato Grab3D pelos metadados do export e valida suas oito direções com 12 quadros por sequência. Para a Skin 01, interpreta o formato legado: dimensões de quadro e atlas, quantidade de quadros e direções são lidas do JSON, sem impor as dimensões do Grab3D. Os atlas legados atuais usam quadros de 128 × 128.

## Seleção e persistência

A skin só pode ser selecionada quando o catálogo a marca como pronta, os quatro estados estão definidos e o runtime confirma que os assets foram carregados. A troca é recusada durante ação protegida. O ID selecionado é salvo no registro existente; saves antigos sem `selectedSkin` usam Skin 01.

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


## Integração da Skin 2 como habilidade de forma da Donzela Slime

- O catálogo `src/data/waifus/catalog.js` declara a Skin 2 no campo exclusivo `skin` da Donzela Slime, com ID `slime-skin-transformation` e `skinId: 'skin_2'`. Skin não ocupa o slot da habilidade ativa nem das passivas.
- `DEFAULT_CHARACTER_SKIN`, em `src/data/characters/CharacterSkinCatalog.js`, é a única fonte da aparência básica. `CharacterSpriteRenderer`, `SkinManager` e `WaifuAbilitySystem` usam essa constante.
- `WaifuAbilitySystem.getDesiredSkin()` deriva a aparência das skins ativas que continuam concedidas por cartas equipadas. `toggleSkin`, `reconcileEquipment` e `restoreSkins` passam pelo mesmo ponto de aplicação: `syncAppearance()`.
- A transição é confirmada em duas fases: o sistema calcula a aparência pretendida, solicita a aplicação ao `SkinManager`/renderer e só então confirma o conjunto de skins e notifica a persistência. Recusa ou exceção não altera o estado confirmado.
- Se um atlas ainda não estiver disponível durante a restauração, os IDs salvos permanecem em memória e não são sobrescritos. O sistema mantém uma sincronização pendente e tenta novamente após o carregamento; a carta ausente do equipamento só é removida do estado persistido depois que a Skin 1 for aplicada.
- O botão é bloqueado quando o protagonista está morto. O renderer preserva a ação lógica ativa, inclusive `dying`, ao trocar o atlas; o bloqueio impede que o jogador inicie uma transformação durante a morte.
- O único controle de ativação fica abaixo da carta que concede a habilidade de forma em Perfil → Cartas Equipadas e usa o nome declarado em `ability.name`. Não existe atalho de transformação na HUD.
- Não há cooldown para a transformação: ela permanece ativa até o jogador desativá-la manualmente ou a carta deixar de estar equipada.
- A habilidade automática Gosma Azul permanece independente, com projétil, dano e cooldown próprios. A UI não seleciona skins diretamente.

## Correção de troca durante ações contínuas — 2.13.57

A troca de skin não fica mais enfileirada enquanto o protagonista executa uma ação. Isso era incorreto para animações em loop, como Combate: sem evento de conclusão, a skin pendente podia permanecer indefinidamente. O renderer agora troca o atlas e reinicia a mesma ação na skin de destino, preservando o estado lógico da ação e seu token. Ao alternar manualmente, o retorno à Skin 1 não depende de interromper ou terminar o combate.
