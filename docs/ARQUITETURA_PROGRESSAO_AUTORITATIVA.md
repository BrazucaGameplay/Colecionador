# Arquitetura de progressão autoritativa (combate no Phaser)

**Decisão:** o Phaser continua responsável por toda a simulação do jogo. O backend protege somente identidade, patrimônio, aquisição e progressão persistente da conta.  
**Estado:** arquitetura corrigida; implementação dos comandos e bloqueio dos snapshots ainda pendentes.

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
- estado da garantia de qualidade da próxima carta, incluindo expiração;
- resultados de compra, consumo, presentes, sacrifício e recompensas.

O servidor gera IDs de instância e datas de aquisição. O cliente nunca envia saldo final, quantidade final, qualidade, experiência de intimidade, recompensa ou uma carta pronta para ser adicionada.

### Campos mantidos no cliente

Movimento, posição no mapa, navegação, colisões, IA, ataques, dano, vida temporária, cooldowns de combate, animações, câmera e estado visual continuam no Phaser. Outros campos de conveniência do save podem continuar sendo enviados pelo cliente somente depois de incluídos em uma lista explícita de campos editáveis.

Campos de referência, como cartas equipadas, devem ser validados contra a coleção confirmada antes de serem aceitos ou usados em regras protegidas.

## 4. Limite importante dos drops

O Worker pode controlar integralmente a tabela consultada, chance, sorteio, qualidade, itens, Gold, criação da carta e gravação da recompensa. Isso impede o cliente de escolher diretamente o resultado do drop.

Mas, mantendo a morte do monstro exclusivamente no Phaser, o servidor não consegue provar que ela realmente ocorreu. Um cliente modificado ainda poderia fabricar uma solicitação de recompensa. ID único, recibo e limite de frequência impedem repetição e abuso simples, mas não provam uma morte legítima.

A decisão mínima é manter o combate no cliente e fazer o servidor controlar o conteúdo e a gravação da recompensa, deixando explícita essa limitação. Não declarar os drops totalmente protegidos contra mortes falsas. Eliminar também essa fraude exigiria uma pequena autoridade de validação de dano/morte no servidor; não exige transferir mapa, navegação, IA, renderização ou todo o combate. Essa extensão só deve ser adicionada se a proteção contra mortes fabricadas for requisito, e seu escopo deve permanecer restrito à validação da recompensa.

## 5. Operações HTTP protegidas

Usar `POST /v1/commands` com lista fechada de tipos:

| Comando | Entrada do cliente | Decisão exclusiva do servidor |
|---|---|---|
| `inventory.purchase` | `itemId`, `quantity` | preço do catálogo, saldo e concessão |
| `inventory.consume` | `itemId`, `quantity` | propriedade, elegibilidade e consumo |
| `waifu.gift` | `instanceId`, `itemId` | propriedade, item presente, consumo e EXP de intimidade |
| `waifu.sacrifice` | lista de `instanceId` | disponibilidade, regra de recompensa, remoção e crédito |
| `reward.claim` | referência mínima do evento de morte | tabela autorizada, sorteio, qualidade e concessão |

`reward.claim` não aceita `itemId`, `waifuId`, quantidade, Gold, qualidade, chance ou recompensa definidos pelo cliente. Não existe comando público `card.acquire`: a carta é criada internamente pelo processamento de uma recompensa autorizada.

A garantia de qualidade da próxima carta é estado do servidor. O consumo da poção, início da validade e uso na próxima aquisição devem ser atômicos com a recompensa, usando o relógio do servidor.

## 6. Transação e idempotência

Cada comando mutável inclui:

- `commandId`: UUID único por operação;
- `expectedRevision`: revisão do agregado lido pelo cliente;
- `type`: tipo permitido;
- `payload`: somente identificadores e parâmetros de intenção aceitos para aquele tipo.

O UID vem exclusivamente do Firebase ID Token validado. O Worker normaliza o pedido e calcula seu SHA-256. Na mesma transação D1, deve atualizar condicionalmente `player_saves` e inserir `player_command_receipts`. Uma repetição com o mesmo UID, ID e hash retorna a resposta já confirmada; o mesmo ID com conteúdo diferente é rejeitado. Em conflito de revisão, nenhuma mutação parcial é aceita.

A resposta contém o resultado confirmado e a revisão/estado canônico necessários para atualizar a interface. A lógica de regras deve reutilizar os catálogos existentes de itens, waifus, drops e economia; não manter tabelas de balanceamento duplicadas no Worker.

## 7. Bloqueio dos snapshots

Atualmente, `POST /v1/state` aceita um snapshot completo enviado pelo cliente. Isso permite sobrescrever campos que deveriam ser protegidos, mesmo com autenticação e controle de revisão.

Antes de habilitar qualquer comando, alterar essa rota para fazer merge somente de uma lista explícita de campos pertencentes ao cliente, preservando no banco todos os campos controlados pelo servidor. Nunca aceitar do snapshot os campos protegidos listados na seção 3. A revisão deve continuar sendo verificada de forma condicional.

O cliente pode continuar enviando seu estado de apresentação e progresso não protegido, mas não pode substituir inventário, Gold, coleção, qualidade, intimidade, alocação da Casa ou garantia de qualidade. Não criar uma segunda fonte canônica em tabelas separadas.

## 8. Ordem de implementação

1. **Delimitar o agregado:** identificar todos os campos gravados por `Game.js` e classificá-los como servidor, cliente ou referência validada. Definir os defaults do domínio protegido; não importar valores protegidos de saves antigos.
2. **Proteger o snapshot:** aplicar merge por allowlist em `POST /v1/state`. Este bloqueio precisa entrar antes de habilitar novos comandos.
3. **Infraestrutura de comandos:** implementar envelope, allowlist, hash, recibo, controle de revisão e transação D1. Reutilizar a migração `0002_create_player_command_receipts.sql`.
4. **Inventário e sacrifício:** migrar compras, consumo, saldo, presentes/itens e sacrifício para comandos. Validar propriedade, quantidade, cartas alocadas na Casa e fórmula atual do Altar.
5. **Intimidade:** migrar presente, consumo e progressão da instância para uma única operação atômica. A EXP vem do catálogo do servidor; o cliente envia apenas `instanceId` e `itemId`.
6. **Drops e qualidade:** portar/reutilizar as tabelas atuais no Worker, fazer os sorteios no servidor, criar instâncias e creditar itens/Gold em transação. Documentar e limitar a lacuna de prova da morte descrita na seção 4.
7. **Retirar mutações locais:** após cada domínio passar a receber respostas confirmadas, remover sua escrita local e impedir que callbacks/snapshots sobrescrevam o resultado do servidor.

Não implementar simulação completa, navegação ou IA remota como etapa obrigatória. Não habilitar um domínio antes de o snapshot deixar de poder sobrescrevê-lo.

## 9. Dados antigos

Não criar migração de compatibilidade para saves antigos. Na ativação do novo domínio, os campos protegidos devem ser inicializados segundo os defaults definidos pelo servidor; valores legados enviados pelo cliente não serão tratados como autoridade.

## 10. Critérios de conclusão

- O cliente não escolhe nem sobrescreve Gold, itens, propriedade de cartas, qualidade, intimidade ou resultado de sacrifício.
- Presentes e sacrifício validam propriedade e pré-condições no servidor.
- Consumo e progressão de intimidade são atômicos e idempotentes.
- Drops, qualidade e criação de cartas são calculados no servidor.
- Snapshots preservam todos os campos protegidos.
- Recibos e atualização do agregado são atômicos.
- A limitação de confiança na declaração de morte é explícita; não alegar validação antifraude completa do combate.
- Phaser continua executando o mundo e o combate sem depender de sessão WebSocket.
