# Arquitetura de comandos de progressão

**Estado:** snapshots filtrados por allowlist; comandos de progressão transacionais ativos; recibos idempotentes no D1.  
**Escopo:** inventário, Gold, compras de skins, aquisição e qualidade de cartas, sacrifício, intimidade e alocação na Casa. O combate continua no Phaser. A autorização de ressuscitação por anúncio é uma operação protegida separada.

## Fonte canônica

A conta permanece em `player_saves.state_json`, associada ao UID validado pelo Firebase. O Worker e o D1 são autoridade somente para os campos protegidos. Não criar tabelas paralelas de inventário ou coleção: os domínios compartilham o mesmo agregado e precisam ser atualizados na mesma transação.

Campos protegidos:
- `inventoryGold`, `inventoryItems`;
- `waifus` (propriedade, `instanceId`, espécie, qualidade, origem e aquisição);
- `waifuIntimacy`;
- `waifuHouseSlots` (a alocação afeta a elegibilidade para sacrifício);
- `skinCards` (coleção única e protegida de cartas de skin);
- `guaranteedCardQualityUntil`.

`POST /v1/state` permite ao cliente alterar somente `score`, `player`, `equippedWaifuIds`, `quickPotionSlots`, `quickPotionAutoEnabled`, `activeConsumableEffects`, `selectedSkinId`, `currentIslandId`, `islandPositions` e `islandCoordinateVersions`. A skin selecionada é validada contra `skinCards`, que permanece protegida no servidor.

## Envelope

```json
{
  "commandId": "UUID da operação",
  "type": "waifu.gift",
  "expectedRevision": 12,
  "payload": {
    "instanceId": "ID da carta pertencente à conta",
    "itemId": "ID do presente do catálogo"
  }
}
```

O UID vem exclusivamente do Firebase ID Token. O cliente envia intenção e identificadores permitidos; nunca envia saldo, quantidade final, EXP, qualidade, chance, recompensa, data de aquisição ou estado final.

## Recibos e transação

A migração `0002_create_player_command_receipts.sql` cria `player_command_receipts`, com chave por UID/comando, tipo, hash SHA-256, resposta confirmada e revisão resultante.

Para cada comando:
1. Validar autenticação, tamanho, envelope e campos permitidos.
2. Normalizar o pedido, calcular hash e procurar recibo existente.
3. Se o recibo tiver o mesmo hash, devolver a resposta já confirmada. Se o ID tiver hash diferente, rejeitar.
4. Carregar o agregado e verificar `expectedRevision`.
5. Validar propriedade, catálogo, limites e pré-condições.
6. Calcular a mutação no Worker usando as definições de domínio existentes.
7. Executar atualização condicional de `player_saves` e inserção do recibo na mesma transação D1.
8. Em corrida, reler recibo/revisão; nunca aceitar mutação parcial.
9. Retornar resultado confirmado e revisão/estado canônico.

Não expirar recibos automaticamente: removê-los permitiria reaplicar comandos antigos.

## Comandos permitidos

| Comando | Payload | Regra do servidor |
|---|---|---|
| `inventory.purchase` | `itemId`, `quantity` | preço do catálogo, saldo e concessão dos itens |
| `skin.purchase` | `skinId` | rejeitado enquanto não houver preço de loja definido para a skin |
| `inventory.consume` | `itemId`, `quantity` | propriedade e consumo; ativa a garantia de qualidade quando aplicável |
| `waifu.gift` | `instanceId`, `itemId` | propriedade da carta, item presente, consumo e EXP |
| `waifu.sacrifice` | lista de `instanceId` | disponibilidade na Jaula, fórmula atual do Altar, remoção e crédito |
| `waifu.house.place` | `instanceId`, `slot` | propriedade, unicidade e alocação na Casa |
| `waifu.house.remove` | `slot` | retirada da alocação confirmada |
| `waifu.exchange` | `exchangeId` | preço, consumo de Moedas Demoníacas, aquisição e qualidade |
| `reward.claim` | `eventId`, `sourceType`, `sourceId` | tabela de drop, rolagem, qualidade, cartas de waifu/skin, itens e Gold |

Não expor `card.acquire` como comando livre. O servidor gera `instanceId`, qualidade e `obtainedAt`; a qualidade usa os pesos dos resolvers existentes, sem aceitar sorteio do cliente. A poção de qualidade máxima e sua validade ficam no estado protegido do servidor e são consumidas na próxima aquisição elegível.

## Limite de confiança da recompensa

O Phaser continua detectando mortes. Portanto, uma chamada `reward.claim` originada após um callback local não prova que o monstro foi realmente derrotado. O Worker impede que o cliente escolha o conteúdo ou a qualidade da recompensa e impede o replay do mesmo comando/evento, mas não consegue distinguir uma morte real de uma morte inventada sem validar dano/morte no servidor.

A implementação aceita a declaração de morte do cliente. IDs únicos e recibos impedem replay do mesmo evento, mas um cliente modificado ainda pode criar novos eventos falsos. Isso protege o conteúdo e a persistência concedidos, mas não é prova antifraude do combate. Se a prova de morte for obrigatória, adicionar somente um validador restrito de sequência de dano/vida/morte para entidades recompensáveis; não mover mapa, navegação, IA, câmera ou renderização para o servidor.

## Snapshots e campos protegidos

`POST /v1/state` aplica merge por allowlist. O cliente pode alterar somente `score`, `player`, `equippedWaifuIds`, `quickPotionSlots`, `quickPotionAutoEnabled`, `activeConsumableEffects`, `selectedSkinId`, `currentIslandId`, `islandPositions` e `islandCoordinateVersions`. A skin selecionada é validada contra a coleção protegida `skinCards`.

Inventário, Gold, coleção de waifus e de skins, intimidade, slots da Casa, garantia de qualidade e metadados de autoridade são preservados a partir do D1. A revisão continua condicional; nenhum snapshot pode substituir esses campos.

## Inicialização

Na primeira leitura de uma conta sem a marca `progressionAuthorityVersion`, o Worker inicializa os campos protegidos com defaults definidos pelo servidor e incrementa a revisão. Não importa valores legados de inventário, Gold, coleção, Casa, intimidade ou garantia de qualidade.

## Estado desta arquitetura

O filtro de snapshots e os comandos de progressão estão ativos. A atualização do agregado e os recibos de comando são executados em lote transacional no D1. A infraestrutura Durable Object/WebSocket existente não é necessária para esses comandos HTTP e não deve ser ampliada. Movimento, navegação, colisões, IA, ataques, habilidades, vida de combate, câmera e renderização continuam no Phaser.

## Ressuscitação por anúncio Rewarded

O cliente solicita um anúncio GPT fora da página pela unidade `/23419276833/hp_web_revive`. A interface só oferece a ressuscitação após o evento `rewardedSlotGranted`. Em seguida, envia o comando autenticado `player.revive`, contendo somente um `eventId` UUID. O Worker valida o formato, associa o evento ao UID autenticado e registra um recibo idempotente `revive-ad:<eventId>` na mesma transação D1 que atualiza a revisão. O cliente só executa a ressuscitação após receber `reviveAuthorized: true`.

A confirmação GPT é originada no navegador. O Worker impede reutilização do mesmo evento, mas não valida de forma independente junto ao Google se o anúncio foi efetivamente assistido. A alternativa sem anúncio permanece disponível: aguardar três minutos e retornar pelo fluxo normal do jogo.


## Sessão temporária de convidado

O cliente pode iniciar uma identidade anônima pelo Firebase Authentication (`signInAnonymously`). O UID anônimo é a identidade da sessão e a chave do agregado `player_saves`; o endpoint autenticado `GET /v1/state` cria ou carrega o save no D1. O Worker valida assinatura, emissor, projeto e validade do token Firebase, sem exigir que o provedor seja Google. A persistência da autenticação local permite restaurar a sessão no mesmo navegador. Apagar os dados do navegador ou perder a identidade anônima pode tornar o save inacessível; a sessão temporária não é uma conta recuperável por e-mail. O provedor Anonymous precisa estar habilitado no Firebase Authentication.
