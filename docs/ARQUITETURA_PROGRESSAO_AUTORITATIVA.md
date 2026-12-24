# Arquitetura de progressão autoritativa (combate no Phaser)

**Decisão:** o Phaser continua responsável por toda a simulação do jogo. O backend protege somente identidade, patrimônio, aquisição e progressão persistente da conta.  
**Estado:** implementado na versão 2.41.224; snapshots filtrados e comandos persistentes protegidos ativos.

## 1. Objetivo

Proteger os dados que não podem ser escolhidos pelo cliente: Gold, inventário, propriedade e qualidade das cartas, sacrifício, presentes e intimidade. Evitar transferir para o servidor sistemas que já funcionam no Phaser e não precisam ser executados remotamente para proteger esses dados.

A arquitetura não exige servidor de movimento, navegação, colisões, IA, ataques, habilidades, projéteis, vida de monstros, animações, câmera ou renderização.

## 2. Responsabilidades

- **Phaser:** mundo, movimentação, combate, IA, vida temporária, efeitos, interface e apresentação. Envia intenções de operações persistentes e recebe resultados confirmados.
- **Worker HTTP:** valida Firebase ID Token, identifica o UID, valida comandos permitidos, aplica regras protegidas e coordena transações.
- **D1:** mantém um único agregado canônico por conta em `player_saves.state_json` e os recibos de idempotência em `player_command_receipts`.

Não criar Durable Object por jogador, tick remoto ou WebSocket para os comandos de progressão. Requisições HTTP autenticadas são suficientes. A infraestrutura `GameSession`/WebSocket adicionada na versão 2.41.222 não faz parte desta arquitetura e não deve receber novas funcionalidades. Ela permanece apenas como infraestrutura já publicada, sem integração no cliente; sua retirada deve ser tratada como limpeza técnica separada, respeitando a migração já aplicada no Cloudflare.

## 3. Limite de autoridade

### Campos controlados pelo servidor

- `inventoryGold` e `inventoryItems`;
- coleção `waifus`, incluindo propriedade, `instanceId`, espécie, qualidade, origem e data de aquisição;
- intimidade por instância, persistida em `waifuIntimacy`;
- `waifuHouseSlots`, porque a alocação na Casa interfere na elegibilidade para sacrifício;
- coleção única e protegida de cartas de skin (`skinCards`);
- estado da garantia de qualidade da próxima carta, incluindo expiração;
- resultados de compra, consumo, presentes, sacrifício e recompensas.

O servidor gera IDs de instância e datas de aquisição. O cliente nunca envia saldo final, quantidade final, qualidade, experiência de intimidade, recompensa ou uma carta pronta para ser adicionada.

### Campos mantidos no cliente

Movimento, posição no mapa, navegação, colisões, IA, ataques, dano, vida temporária, cooldowns de combate, animações, câmera e estado visual continuam no Phaser. Outros campos de conveniência do save podem continuar sendo enviados pelo cliente somente depois de incluídos em uma lista explícita de campos editáveis.

Campos de referência, como cartas equipadas, devem ser validados contra a coleção confirmada antes de serem aceitos ou usados em regras protegidas.

## 4. Limite importante dos drops

O Worker controla a tabela consultada, chance, sorteio, qualidade, itens, Gold, criação da carta e gravação da recompensa. Isso impede o cliente de escolher diretamente o resultado do drop.

Mas, mantendo a morte do monstro exclusivamente no Phaser, o servidor não consegue provar que ela realmente ocorreu. Um cliente modificado ainda pode fabricar uma solicitação de recompensa. IDs únicos e recibos impedem replay do mesmo evento, mas não impedem a criação de novos eventos falsos.

A decisão mínima é manter o combate no cliente e fazer o servidor controlar o conteúdo e a gravação da recompensa, deixando explícita essa limitação. Não declarar os drops totalmente protegidos contra mortes falsas. Eliminar também essa fraude exigiria uma pequena autoridade de validação de dano/morte no servidor; não exige transferir mapa, navegação, IA, renderização ou todo o combate.

## 5. Operações HTTP protegidas

O endpoint `POST /v1/commands` aceita uma lista fechada de operações:

| Comando | Entrada do cliente | Decisão exclusiva do servidor |
|---|---|---|
| `inventory.purchase` | `itemId`, `quantity` | preço do catálogo, saldo e concessão |
| `skin.purchase` | `skinId` | preço do catálogo, saldo, propriedade única e concessão da carta de skin |
| `inventory.consume` | `itemId`, `quantity` | propriedade, consumo e ativação da garantia de qualidade |
| `waifu.gift` | `instanceId`, `itemId` | propriedade, item presente, consumo e EXP de intimidade |
| `waifu.sacrifice` | lista de `instanceId` | elegibilidade, fórmula compartilhada do Altar, remoção e crédito |
| `waifu.house.place` | `instanceId`, `slot` | propriedade, unicidade e alocação na Casa |
| `waifu.house.remove` | `slot` | retirada da alocação confirmada |
| `waifu.exchange` | `exchangeId` | preço compartilhado, consumo de moedas, aquisição e qualidade |
| `reward.claim` | `eventId`, `sourceType`, `sourceId` | tabela autorizada, sorteio, qualidade, cartas de waifu/skin, itens e Gold |

`reward.claim` não aceita `itemId`, `waifuId`, quantidade, Gold, qualidade, chance ou recompensa definidos pelo cliente. Não existe comando público `card.acquire`: a carta é criada internamente pelo processamento de uma recompensa autorizada.

A garantia de qualidade da próxima carta é estado do servidor. O consumo da poção e o início da validade são calculados pelo Worker; a garantia é consumida atomicamente na próxima aquisição elegível, usando o relógio do servidor.

## 6. Transação e idempotência

Cada comando mutável inclui `commandId` (UUID), `expectedRevision`, `type` permitido e `payload` com somente identificadores e parâmetros de intenção aceitos para aquele tipo.

O UID vem exclusivamente do Firebase ID Token validado. O Worker normaliza o pedido e calcula SHA-256. A atualização condicional de `player_saves` e os recibos em `player_command_receipts` são gravados no mesmo lote transacional D1. Uma repetição com o mesmo UID, ID e hash retorna a resposta confirmada; o mesmo ID com conteúdo diferente é rejeitado. Eventos de recompensa também recebem recibo próprio para impedir replay do mesmo `eventId`.

A resposta contém o resultado confirmado e o estado/revisão canônicos. O cliente atualiza os managers de inventário, coleção, intimidade, Casa e garantia a partir desse estado. As regras reutilizam os catálogos, fórmulas e resolvers existentes; não há tabelas de balanceamento duplicadas no Worker.

## 7. Bloqueio dos snapshots

`POST /v1/state` aplica somente o merge da allowlist pertencente ao cliente: `score`, `player`, `equippedWaifuIds`, `quickPotionSlots`, `quickPotionAutoEnabled`, `activeConsumableEffects`, `selectedSkinId`, `currentIslandId`, `islandPositions` e `islandCoordinateVersions`. `skinCards` permanece protegida e só cresce por compras ou recompensas autorizadas.

O servidor preserva `inventoryGold`, `inventoryItems`, `waifus`, `waifuIntimacy`, `waifuHouseSlots`, `skinCards`, `guaranteedCardQualityUntil` e os metadados de autoridade. Referências equipadas são filtradas contra a coleção confirmada e os slots da Casa. O controle de revisão continua condicional.

## 8. Implementação publicada

- O Worker inicializa os campos protegidos com defaults server-side quando a conta ainda não possui `progressionAuthorityVersion`; valores legados desses campos não são importados.
- Compras de itens e skins, consumo, presentes/intimidade, sacrifício, alocação na Casa e troca da estátua usam comandos protegidos.
- Recompensas de monstros e Bosses são sorteadas no Worker com os resolvers existentes; itens, Gold, instâncias e qualidade são concedidos no mesmo agregado.
- A interface aguarda a confirmação do servidor e atualiza os managers com o estado canônico.
- O Phaser continua responsável por movimento, navegação, colisões, IA, ataques, habilidades, vida temporária, câmera e renderização.

## 9. Dados antigos

Não existe migração de compatibilidade dos campos protegidos. Na primeira leitura de uma conta sem `progressionAuthorityVersion`, o servidor inicializa defaults e não importa valores antigos de inventário, Gold, coleção, Casa, intimidade ou garantia.

## 10. Limite de confiança

O Phaser ainda declara a morte que origina `reward.claim`. O servidor protege a tabela, qualidade e persistência da recompensa, mas não comprova que o combate ocorreu legitimamente. Não alegar proteção antifraude completa do combate.
