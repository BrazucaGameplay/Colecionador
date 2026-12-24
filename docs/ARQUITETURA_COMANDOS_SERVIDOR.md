# Arquitetura de comandos de progressão

**Estado:** tabela de recibos preparada; endpoint de comandos desabilitado; snapshots completos ainda aceitos.  
**Escopo:** inventário, Gold, aquisição e qualidade de cartas, sacrifício e intimidade. O combate continua no Phaser.

## Fonte canônica

A conta permanece em `player_saves.state_json`, associada ao UID validado pelo Firebase. O Worker e o D1 são autoridade somente para os campos protegidos. Não criar tabelas paralelas de inventário ou coleção: os domínios compartilham o mesmo agregado e precisam ser atualizados na mesma transação.

Campos protegidos previstos:
- `inventoryGold`, `inventoryItems`;
- `waifus` (propriedade, `instanceId`, espécie, qualidade, origem e aquisição);
- `waifuIntimacy`;
- `waifuHouseSlots` (a alocação afeta a elegibilidade para sacrifício);
- `guaranteedCardQualityUntil`.

A lista definitiva deve ser conferida contra todos os campos gravados pelo cliente antes da implementação do filtro de snapshots. Referências como cartas equipadas devem ser validadas contra a coleção confirmada.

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
| `inventory.consume` | `itemId`, `quantity` | propriedade, elegibilidade e consumo |
| `waifu.gift` | `instanceId`, `itemId` | propriedade da carta, item presente, consumo e EXP |
| `waifu.sacrifice` | lista de `instanceId` | disponibilidade na coleção/Casa, fórmula atual do Altar, remoção e crédito |
| `reward.claim` | identificador único do evento e origem permitida | tabela de drop, rolagem, qualidade, criação da carta, itens e Gold |

Não expor `card.acquire` como comando livre. O servidor gera `instanceId`, qualidade e `obtainedAt`; a qualidade usa os pesos da tabela correspondente, sem aceitar sorteio do cliente. A poção de qualidade máxima e sua validade ficam no estado protegido do servidor e são consumidas na próxima aquisição elegível.

## Limite de confiança da recompensa

O Phaser continua detectando mortes. Portanto, uma chamada `reward.claim` originada após um callback local não prova que o monstro foi realmente derrotado. O Worker consegue impedir que o cliente escolha a recompensa ou a qualidade e consegue impedir repetição do mesmo evento, mas não consegue distinguir uma morte real de uma morte inventada sem validar dano/morte no servidor.

A implementação mínima pode aceitar a declaração de morte, usar IDs únicos, recibos e limites de frequência e deixar essa limitação explícita. Isso protege a integridade do conteúdo concedido, mas não é prova antifraude do combate. Se a prova de morte for obrigatória, adicionar somente um validador restrito de sequência de dano/vida/morte para as entidades recompensáveis; não mover mapa, navegação, IA, câmera ou renderização para o servidor.

## Snapshots e campos protegidos

Hoje `POST /v1/state` aceita um snapshot completo. Antes de ativar comandos, a rota deve preservar os campos protegidos do banco e aplicar somente um merge de campos explicitamente permitidos ao cliente. A revisão continua condicional. Nenhum snapshot pode substituir inventário, Gold, coleção, qualidade, intimidade, slots da Casa ou garantia de qualidade.

Não ativar um comando enquanto o snapshot ainda puder sobrescrever seu resultado. Depois que cada domínio receber confirmação do servidor, remover as mutações locais correspondentes.

## Ordem

1. Auditar todos os campos persistidos e definir allowlist de campos do cliente.
2. Bloquear sobrescrita de campos protegidos em `POST /v1/state`.
3. Implementar o executor transacional e os recibos.
4. Migrar inventário, compras, consumo e sacrifício.
5. Migrar presentes e intimidade.
6. Migrar rolagem de drops, qualidade, aquisição de cartas, itens e Gold.
7. Remover mutações locais desses domínios e sincronizar a interface pelas respostas confirmadas.

Não migrar valores de saves antigos para o novo domínio protegido. Os defaults e a inicialização serão definidos pelo servidor.

## Estado desta arquitetura

A infraestrutura Durable Object/WebSocket existente não é necessária para esses comandos HTTP e não deve ser ampliada. O endpoint `POST /v1/commands` permanece desabilitado até que o filtro de snapshots, os comandos e as transações estejam implementados.