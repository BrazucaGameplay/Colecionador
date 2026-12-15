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
- **Atributos:** incrementos por status: ataque +3; defesa +3; penetração +1,5; velocidade de ataque +0,1 ponto percentual; velocidade de movimento +1 ponto; vida máxima +15; energia máxima +3; regeneração de vida +0,3; regeneração de energia +0,3; tenacidade +1; Poder da Habilidade +0,1. Ganho de energia por ativação aumenta +0,3 por nível; conversão de dano em energia aumenta +1 ponto percentual por nível.
- **Controle:** duração de atordoamento, lentidão e estados aplicados aumenta +2% da duração-base por nível.
- **Proteção:** redução de dano recebido aumenta +5% do valor-base por nível.
- O nível 1 mantém os valores originais. A qualidade multiplica somente o valor-base; os acréscimos de intimidade são iguais entre cartas e independentes da qualidade.
- Recarga, custo de energia, alcance, raio, velocidade de projétil e intensidade percentual de controle não aumentam automaticamente.
- Passivas de atributo são agregadas somente quando a carta está equipada; efeitos condicionais e habilidades ativas usam o mesmo nível da instância. Nenhum bônus é gravado nos atributos permanentes.

## Habilidade ativa manual e ativação automática
`activeAbility` é acionada pelo botão da carta equipada ou pelo ciclo automático de combate. O botão principal sempre mantém a ativação manual; o pequeno controle `A` em cada slot liga/desliga somente a participação daquela instância no ciclo automático. Novas instâncias começam com ativação automática ligada; a escolha é mantida enquanto a instância permanecer equipada na sessão. Desligar o automático não bloqueia a ativação manual, não altera recarga, energia nem efeitos.

O runtime valida alvo, energia e recarga; falhas restauram a energia e não iniciam a recarga. Habilidades com alvo próprio ou área centrada na protagonista podem ser ativadas sem inimigos presentes. Áreas dinâmicas permanecem ativas pela duração declarada e consultam os inimigos vivos a cada tique; morte ou ausência de um alvo não encerra o campo. A habilidade de cura automática só dispara quando a vida faltante é igual ou superior à cura total prevista pela própria definição escalonada, evitando consumir a recarga quando a cura seria parcialmente desperdiçada. O autoataque permanece como alternativa quando nenhuma habilidade automática elegível é ativada. Os valores atuais das nove cartas e suas passivas estão consolidados na seção “Estado atual e limites”. Todo dano de habilidade, direto ou periódico, usa Poder da Habilidade; cura, controle, custos, recargas e tempos seguem suas próprias regras.

Os efeitos visuais têm um único proprietário por habilidade: efeitos temporizados/periódicos reproduzem e encerram seu próprio VFX; o runtime só cria o VFX genérico quando nenhum executor de efeito já o administra. Isso evita duplicação e efeitos órfãos ancorados em inimigos mortos.

## Skin
`skin` é um vínculo de aparência separado da habilidade de combate. O sistema valida que a carta que concede a skin continua equipada, aplica via `SkinManager` e só confirma/persiste a alternância depois do sucesso do renderer. Ao desequipar a carta, a aparência padrão é restaurada. O estado é salvo exclusivamente em `activeWaifuSkinIds`.
A Donzela Slime mantém Skin 2 no campo `skin`, com ID `slime-skin-transformation`. Gosma Azul permanece independente. Suas passivas atuais são +150 de vida máxima e +15 de defesa. Azrathia concede Ruptura Sísmica e as três passivas derivadas do Sentinela Caído; o ícone WebP é validado no prebuild.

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

Valores de referência: qualidade Plebeia (D), intimidade nível 1 e Poder da Habilidade 1. A qualidade multiplica os valores-base por D 100%, C 110%, B 112%, A 115% e S 120%; dano e cura recebem +5% do valor-base por nível de intimidade acima do nível 1. Poder da Habilidade multiplica todo dano de habilidade, inclusive dano periódico.

- **Slime — Gosma Azul:** 300 de dano; recarga 10 s; custo 10 de energia. Passivas: +50 de vida máxima e +5 de defesa.
- **Globina — Adaga Envenenada:** 180 de dano no impacto +40 de dano/s por 3 s (300 de dano-base total); recarga 12 s; custo 12 de energia. Passivas: +8 de penetração e +5% de velocidade de movimento.
- **Yuki — Mordida Congelante:** 260 de dano e lentidão de 25% por 2 s; recarga 10 s; custo 12 de energia. Passivas: +5% de velocidade de movimento e +5 de defesa.
- **Diana — Golpe Esmagador:** 380 de dano; recarga 10 s; sem custo de energia. Passivas: +8 de ataque e +5 de defesa.
- **Orca — Regeneração Orca:** cura 90 de vida/s por 3 s (270 no total); recarga 15 s; sem custo de energia. Passivas: +2 de regeneração de vida/s e +50 de vida máxima.
- **Thea — Pilar de Gelo:** 420 de dano após conjuração de 800 ms; recarga 12 s; custo 18 de energia. Passivas: reduz em 8 o dano recebido de criaturas de gelo (mínimo 1), +8 de ataque e +50 de vida máxima.
- **Azrathia — Ruptura Sísmica:** 180 de dano em área de 3 m e atordoamento de 1,5 s; conjuração de 650 ms; recarga 12 s; custo 25 de energia. Passivas: +5 de defesa, +8% de velocidade de ataque e +50 de vida máxima.
- **Hécathria — Decreto da Ruína:** 45 de dano/s por 8 s (360 por inimigo que permaneça na área); raio 450; recarga 10 s; custo 30 de energia. Passivas: +2 de energia por golpe recebido; +15 de dano contra inimigos sob o Decreto; +5 de dano por eliminação, até +25, durante 6 s.
- **Sylvaria — Orbe Perseguidor:** cinco impactos de 180 de dano cada; o projétil persegue os inimigos e prioriza cinco alvos distintos. Se houver menos de cinco alvos vivos, repete os impactos nos alvos disponíveis; dano escalonado por Poder da Habilidade e intimidade. Recarga 10 s; custo 25 de energia. Passivas: +25 de ataque; restaura 50 de vida por eliminação; +5 de defesa.

Os bônus percentuais de movimento e velocidade de ataque foram recalibrados para a escala-base atual do jogador. Controle, custos, recargas, alcance, raio, velocidade de projétil e tempos de conjuração não são multiplicados pela qualidade nem acelerados pela intimidade.

## Apresentação das habilidades no equipamento do Perfil

Na página Perfil → Cartas Equipadas, os três espaços são posicionados na parte superior da área útil, sem o título redundante “CARTAS EQUIPADAS”. Cada carta equipada possui uma área própria logo abaixo da arte, preenchida somente com o nome e a descrição da habilidade automática e das passivas declaradas no catálogo. A descrição geral da personagem e a descrição da skin não são repetidas nesse espaço. O botão de transformação permanece abaixo da área de habilidades; as ações de equipar/remover e os efeitos de gameplay não são alterados.


## Intimidade por instância (estrutura 2.20.0)
`WaifuIntimacyManager` mantém um único nível de intimidade e sua experiência por `instanceId`, persistidos em `waifuIntimacy`. Não existe um nível separado na carta. A progressão ocorre exclusivamente por EXP concedida por presentes consumidos no inventário; `WaifuGiftManager` coordena o fluxo e cada presente aplica a quantidade definida em `giftExperience`. O nível de intimidade é a fonte única para escalonar habilidades e passivas da instância, sem alterar nível geral do jogador, qualidade ou equipamento.


## Bônus de intimidade e atributos detalhados (2.20.8)
O painel de ações da carta na Casa apresenta a descrição da habilidade ativa e das passivas, valores-base e bônus de intimidade em campos separados. Valores-base são dourados e bônus são azul-claro.

A escala é centralizada em `src/systems/abilities/IntimacyScaling.js` e aplicada a todas as habilidades e passivas conforme as cinco categorias descritas na seção “Progressão única de intimidade”. O dano efetivo é calculado no disparo e as passivas são recalculadas nas estatísticas efetivas do jogador quando a intimidade muda. Os bônus não são gravados nos atributos permanentes.

