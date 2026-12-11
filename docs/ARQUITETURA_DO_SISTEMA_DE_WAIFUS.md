# Arquitetura do sistema de waifus

**Status:** coleção e equipamento de até três cartas; cada carta usa arte final com moldura fixa incorporada e símbolo de qualidade individual, até uma habilidade ativa, cinco passivas e uma skin. Habilidades ativas podem ser acionadas manualmente pela HUD e automaticamente pelo ciclo de combate quando prontas.

## Regra central
A carta é a única fonte de habilidades, passivas e skin. Não existe catálogo independente de habilidades nem equipamento separado de skills. Toda definição fica em `src/data/waifus/catalog.js`.

## Raridade fixa e função de combate
Cada definição de waifu declara `rarity` (raridade fixa da carta) e pode declarar `role` (função de combate), independentes da qualidade sorteada por aquisição. A escala oficial é Comum, Incomum, Raro, Épico e Lendário. Hécathria é Lendário, Azrathia é Épico e Donzela Slime é Comum. Esses metadados são exibidos no Bestiário; não concedem atributos, habilidades ou passivas automaticamente.

## Identidade visual e qualidade individual
A escala oficial de qualidade é Plebeia, Nobre, Dama, Princesa e Rainha. Os códigos internos D/C/B/A/S continuam identificando, nesta ordem, as cinco qualidades e seus símbolos, mas não são nomes de rank. O catálogo declara `displaySpeciesName` separadamente da qualidade individual sorteada em cada aquisição. A inscrição combina o título oficial da qualidade com o nome da espécie. Exemplos: qualidade Rainha + Slime = “Rainha Slime”; qualidade Dama + Slime = “Dama Slime”. A qualidade é recalculada por instância e não altera a raridade fixa.

## Contrato único de cada carta
- `activeAbility`: zero ou uma habilidade de combate por carta. Define tipo, parâmetros, dano, custo de energia, recarga, alvo e efeitos. O slot da HUD permite acionamento manual; o `CombatResolver` também solicita a próxima habilidade elegível quando o combate automático está ativo.
- `passiveAbilities`: lista de zero a cinco passivas, cada uma com `id`, `name`, `description` e uma definição por `effect`, `effects` ou `modifiers`, conforme o tipo de efeito.
- `skin`: zero ou uma skin concedida pela carta, com `id`, `name`, `description` e `skinId`. Não ocupa slot de habilidade ou passiva.

### Progressão única de intimidade

Todas as habilidades ativas e passivas usam a configuração central em `src/systems/abilities/IntimacyScaling.js`. As cartas declaram somente seus efeitos e valores-base; não possuem coeficientes individuais de intimidade.

- **Dano:** +5% do valor-base por nível acima do nível 1. Abrange dano direto, em área, por projétil e dano contínuo; no dano contínuo, o crescimento é aplicado ao valor de cada tique.
- **Cura:** +5% do valor-base por nível, tanto instantânea quanto contínua.
- **Atributos:** incrementos por status: ataque +0,5; defesa +0,5; penetração +0,5; velocidade de ataque +1 ponto percentual; velocidade de movimento +0,5 ponto percentual; vida máxima +5; energia máxima +1; regeneração de vida +0,1; regeneração de energia +0,1; tenacidade +0,5. Ganho de energia por ativação aumenta +0,1 por nível.
- **Controle:** duração de atordoamento, lentidão e estados aplicados aumenta +2% da duração-base por nível.
- **Proteção:** redução de dano recebido aumenta +5% do valor-base por nível.
- O nível 1 mantém os valores originais. A qualidade multiplica somente o valor-base; os acréscimos de intimidade são iguais entre cartas e independentes da qualidade.
- Recarga, custo de energia, alcance, raio, velocidade de projétil e intensidade percentual de controle não aumentam automaticamente.
- Passivas de atributo são agregadas somente quando a carta está equipada; efeitos condicionais e habilidades ativas usam o mesmo nível da instância. Nenhum bônus é gravado nos atributos permanentes.

## Habilidade ativa manual
`activeAbility` é acionada pelo botão correspondente à carta equipada, por `AbilityRuntime.activate()`, ou pelo ciclo automático via `activateNextReadyAbility()` quando uma habilidade elegível está pronta. Cada uma das três posições de equipamento alimenta o slot correspondente na HUD. O runtime valida alvo, energia e recarga antes de executar efeitos; falha de execução restaura a energia e não inicia a recarga. O autoataque continua sendo o caminho alternativo quando não há habilidade elegível pronta. A descrição da habilidade exibe somente seus parâmetros de combate. Gosma Azul exibe `Dano: 10 | Recarga: 10 s | Energia: 10`. Ruptura Sísmica exibe `Dano: 28 | Área: 3 m | Atordoamento: 1,5 s | Recarga: 12 s | Energia: 25`; seu efeito usa raio de 225 unidades, uma onda de choque visual e aplica dano/atordoamento em monstros e Bosses vivos dentro da área. Regeneração Orca restaura 10 pontos de vida por segundo durante 3 segundos (30 no total), sem custo de energia e com recarga de 15 segundos; é acionada manualmente, não exige alvo e não é consumida pelo autoataque. As descrições das passivas mostram somente os atributos e valores. Uma carta sem habilidade deixa o campo ausente.

## Skin
`skin` é um vínculo de aparência separado da habilidade de combate. O sistema valida que a carta que concede a skin continua equipada, aplica via `SkinManager` e só confirma/persiste a alternância depois do sucesso do renderer. Ao desequipar a carta, a aparência padrão é restaurada. O estado é salvo exclusivamente em `activeWaifuSkinIds`.
A Donzela Slime mantém Skin 2 no campo `skin`, com ID `slime-skin-transformation`. Gosma Azul permanece independente. Suas passivas são +100 de vida máxima e +5 de defesa. Azrathia concede Ruptura Sísmica e as três passivas derivadas do Sentinela Caído; o ícone WebP é validado no prebuild.

## Aplicação das passivas
`PassiveModifierAggregator` agrega os modificadores de atributos declarados nas cartas equipadas; `AbilityRuntime` aplica o resultado por `Player.setWaifuPassiveModifiers()` e executa os efeitos condicionais. `Player.baseStats` mantém os atributos permanentes do save; `Player.stats` contém valores efetivos usados por combate, movimento e regeneração. Equipar/desequipar recalcula os modificadores sem contaminar a progressão permanente.

## Registro canônico das instâncias

`WaifuCollectionStore` (`src/systems/waifus/WaifuCollectionStore.js`) é a fonte única dos dados individuais de cada carta. Cada registro é indexado por `instanceId` e contém a progressão de intimidade. O `waifuId` continua apontando para a definição da espécie no catálogo.

- `get(instanceId)` consulta uma instância; `getAll()` fornece uma lista para leitura; `add`, `update` e `remove` são as operações de escrita.
- Equipamento e Casa guardam somente referências `instanceId`; recebem a coleção do Store para resolver essas referências.
- `WaifuIntimacyManager` é uma fachada sobre o Store, sem mapa próprio de progresso.
- Jaula, Casa, Perfil e combate consultam os mesmos registros; as interfaces não são proprietárias dos dados.
- Alterações são notificadas pelo Store; a integração reconcilia habilidades e agenda a persistência.
- O Store é independente do Phaser e do ciclo de vida das Scenes.

## Aquisição, coleção e equipamento
- Waifus são obtidas exclusivamente por drops de monstros.
- Cada aquisição é uma instância persistida com `instanceId`, `waifuId`, qualidade sorteada, nível, data e espécie de origem. A raridade não é um dado do runtime: já está representada na moldura incorporada à arte final da personagem.
- Cópias são instâncias distintas; `WaifuEquipmentManager` mantém até três instâncias, valida propriedade e impede equipar a mesma espécie duas vezes.
- Os três espaços do Perfil representam cartas; cada carta pode conceder habilidade, passivas e skin.

## Qualidade individual da carta

- **Raridade:** fixa na definição da carta. Escala oficial: Comum, Incomum, Raro, Épico e Lendário.
- **Qualidade:** sorteada uma única vez em cada aquisição. Escala oficial: Plebeia, Nobre, Dama, Princesa e Rainha. Cópias da mesma waifu podem ter qualidades diferentes.
- Os símbolos internos D/C/B/A/S correspondem, nessa ordem, às cinco qualidades; são IDs legados e não nomes de rank.
- A raridade da waifu permanece incorporada à moldura do arquivo final. A raridade também existe como dado no catálogo, mas não altera atributos/passivas automaticamente.
- Qualidade não altera a raridade visual da arte nem os atributos/passivas por si só.

## Casa e armazenamento de instâncias

`WaifuHouseManager` mantém doze posições disponíveis desde o início. Cada posição armazena somente o `instanceId` de uma carta já pertencente à coleção principal; os dados da carta não são copiados. Cópias da mesma espécie podem ocupar posições distintas quando são instâncias diferentes. O manager valida propriedade, unicidade e limites, e oferece adição/substituição, retirada e movimentação/troca. A Casa não altera os três slots de equipamento: coleção, armazenamento e equipamento mantêm referências à mesma instância. As doze referências são persistidas em `waifuHouseSlots`.

Na interface, **Jaula** é o nome do painel de coleção; **Casa** é o painel separado de armazenamento. A Casa reutiliza a moldura e a área útil visual da Jaula, mas tem grade CSS independente da galeria. São doze células próprias em três colunas, cada uma com proporção 2:3 para a carta ou um botão translúcido de adicionar. A rolagem pertence à grade interna da Casa, com contenção de overscroll e gesto vertical por toque. Ações de adicionar, retirar, substituir e mover/trocar manipulam somente referências `instanceId`; não criam cópias de dados da carta nem interferem no equipamento.

**Validação manual:** em 29/11/2026, o usuário confirmou no Android que os conteúdos implementados e a rolagem da Casa funcionam conforme esperado. Essa confirmação registra o aparelho/configuração testados, sem afirmar cobertura de todos os tamanhos de tela.

## Arquivos centrais
- `src/systems/waifus/WaifuGiftManager.js`: valida presentes, coordena consumo do inventário e concessão de EXP de intimidade, restaura o item se a progressão falhar e emite o callback de item usado.
- `src/data/waifus/catalog.js`: contrato e dados das cartas.
- `src/systems/waifus/WaifuEquipmentManager.js`: equipamento e persistência.
- `src/systems/waifus/WaifuHouseManager.js`: doze posições de armazenamento e validação de instâncias.
- `src/systems/waifus/WaifuAbilitySystem.js`: habilidades ativas manuais, agregação passiva e controle da skin.
- `src/entities/Player.js`: atributos-base e efetivos.
- `src/ui/HtmlGameUI.js` e `src/ui/cards/CardGallery.js`: coleção de cartas adquiridas e detalhe frente/verso compartilhado com o Bestiário.
- `src/scenes/Game.js`: integração, persistência e aplicação de modificadores.

## Estado atual e limites
- Globina: Adaga Envenenada (8 dano inicial e 2 dano/s por 3 s, recarga de 12 s e custo de 12 energia), Precisão Goblin (+4 penetração) e Agilidade Sombria (+10% velocidade de movimento).
- Donzela Slime: uma habilidade ativa manual (Gosma Azul: 10 dano, 10 energia, 10 s de recarga), duas passivas (+100 vida máxima e +5 defesa) e uma skin (Skin 2).
- Orca: Regeneração Orca (10 de vida/s por 3 s, 30 no total, recarga de 15 s), Regeneração Brutal (+1,5 regeneração de vida/s fora de combate) e Vitalidade Colossal (+150 vida máxima).
- Azrathia: Ruptura Sísmica (28 dano, área de 3 m, atordoamento de 1,5 s, 25 energia e 12 s de recarga), Couraça do Sentinela (+8 defesa), Fúria Ancestral (+15% velocidade de ataque) e Resistência Colossal (+100 vida máxima). A habilidade escala +2 de dano por nível de intimidade; as passivas escalam conforme seus campos `progressão central por atributo`.
- Nenhum bônus passivo fictício ou alteração de balanceamento foi adicionado.
- Yuki (Comum): Mordida Congelante (12 de dano, lentidão de 25% por 2 s, recarga de 10 s e custo de 12 de energia), Instinto Invernal (+5% velocidade de movimento) e Pelagem Espessa (+3 defesa). A lentidão usa o status de controle compartilhado e respeita tenacidade; valores iniciais sujeitos a rebalanceamento.
- Yuki: Mordida Congelante (12 dano, lentidão de 25% por 2 s, recarga 10 s, energia 12), Instinto Invernal (+5% movimento) e Pelagem Espessa (+3 defesa). Diana: Golpe Esmagador (20 dano, recarga 10 s, sem energia), Força Colossal (+5 ataque) e Pele Resistente (+4 defesa). Thea: Pilar de Gelo (24 dano, conjuração 800 ms, recarga 12 s, energia 18), Resistência Glacial (-3 dano recebido de criaturas de gelo, mínimo 1), Força Glacial (+4 ataque) e Vitalidade Invernal (+50 vida máxima).
- Presentes adicionais e evolução de intimidade além da Rosa permanecem pendentes; balanceamento futuro não deve alterar valores funcionais sem decisão específica.
- Slime e Orc possuem tabelas de drop implementadas; Orca é drop do Orc com chance de 20%, e Azrathia permanece como drop do Sentinela Caído.


## Apresentação das habilidades no equipamento do Perfil

Na página Perfil → Cartas Equipadas, os três espaços são posicionados na parte superior da área útil, sem o título redundante “CARTAS EQUIPADAS”. Cada carta equipada possui uma área própria logo abaixo da arte, preenchida somente com o nome e a descrição da habilidade automática e das passivas declaradas no catálogo. A descrição geral da personagem e a descrição da skin não são repetidas nesse espaço. O botão de transformação permanece abaixo da área de habilidades; as ações de equipar/remover e os efeitos de gameplay não são alterados.


## Intimidade por instância (estrutura 2.20.0)
`WaifuIntimacyManager` mantém um único nível de intimidade e sua experiência por `instanceId`, persistidos em `waifuIntimacy`. Não existe um nível separado na carta. A progressão ocorre exclusivamente por EXP concedida por presentes consumidos no inventário; `WaifuGiftManager` coordena o fluxo e cada presente aplica a quantidade definida em `giftExperience`. O nível de intimidade é a fonte única para escalonar habilidades e passivas da instância, sem alterar nível geral do jogador, qualidade ou equipamento.


## Bônus de intimidade e atributos detalhados (2.20.8)
O painel de ações da carta na Casa apresenta a descrição da habilidade ativa e das passivas, valores-base e bônus de intimidade em campos separados. Valores-base são dourados e bônus são azul-claro.

A escala é centralizada em `src/systems/abilities/IntimacyScaling.js` e aplicada a todas as habilidades e passivas conforme as cinco categorias descritas na seção “Progressão única de intimidade”. O dano efetivo é calculado no disparo e as passivas são recalculadas nas estatísticas efetivas do jogador quando a intimidade muda. Os bônus não são gravados nos atributos permanentes.

