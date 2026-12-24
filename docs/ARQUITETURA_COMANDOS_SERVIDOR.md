# Arquitetura de comandos de progressão

**Estado:** estrutura de banco preparada; comandos ainda não habilitados.  
**Escopo:** intimidade, sacrifício, inventário e aquisição/drop/qualidade de cartas.

## Fonte canônica

A conta permanece armazenada em `player_saves.state_json`, vinculada ao UID autenticado do Firebase. A revisão da linha é a versão concorrente do agregado. Nesta etapa não há normalização duplicada de inventário ou coleção em tabelas paralelas: os quatro sistemas compartilham dados da mesma conta e precisam ser atualizados na mesma transação.

O cliente envia intenção e identificadores, nunca um snapshot, saldo final, quantidade final, experiência calculada, recompensa ou qualidade escolhida. O Worker deriva os resultados usando catálogos e regras confiáveis do servidor.

## Envelope de comando

Contrato planejado para `POST /v1/commands`:

```json
{
  "commandId": "UUID gerado para uma operação",
  "type": "waifu.gift",
  "expectedRevision": 12,
  "payload": {
    "instanceId": "ID da instância pertencente à conta",
    "itemId": "ID do presente do catálogo"
  }
}
```

Campos obrigatórios:
- `commandId`: chave de idempotência única por conta.
- `type`: identificador de um comando permitido por lista explícita do Worker.
- `expectedRevision`: revisão que o cliente leu.
- `payload`: somente os identificadores e parâmetros de intenção permitidos para aquele comando.

O UID é obtido exclusivamente do token Firebase verificado. UID, recompensa, propriedade, qualidade, experiência ou revisão resultante enviados no payload não são confiáveis.

## Registro de idempotência

A migração `0002_create_player_command_receipts.sql` cria `player_command_receipts`:
- chave primária composta por `uid, command_id`;
- tipo do comando e hash SHA-256 do pedido normalizado;
- resposta JSON confirmada e revisão resultante;
- data de criação;
- chave estrangeira para `player_saves`.

Uma repetição com o mesmo UID, ID e hash retorna a resposta já registrada sem reaplicar a operação. Reutilizar o mesmo ID com conteúdo diferente deve ser rejeitado. A tabela não tem expiração automática: apagar recibos reabriria a possibilidade de repetir uma operação antiga.

## Transação de comando

Para cada comando mutável, o Worker deverá:
1. Verificar token, envelope, tamanho e lista permitida de campos.
2. Calcular o hash do pedido normalizado e procurar um recibo existente.
3. Carregar o agregado da conta e conferir `expectedRevision`.
4. Validar propriedade, disponibilidade, catálogo, limites e pré-condições no servidor.
5. Calcular a mutação integralmente no Worker.
6. Executar em um único `DB.batch()` a atualização condicional de `player_saves` (revisão esperada) e a inserção do recibo vinculada à revisão efetivamente gravada.
7. Confirmar que ambas as instruções afetaram exatamente uma linha. Em conflito ou corrida, não aceitar a mutação; reler recibo/revisão para distinguir repetição de conflito.
8. Retornar apenas o resultado e o estado/revisão confirmados.

A atualização condicional e o recibo precisam ser atômicos. Nunca gravar o recibo antes de garantir que a atualização do agregado ocorreu na mesma transação.

## Catálogo de comandos planejado

| Comando | Entrada de intenção | Regra exclusiva do servidor |
|---|---|---|
| `inventory.purchase` | itemId, quantity | preço, saldo e concessão dos itens |
| `inventory.consume` | itemId, quantity | propriedade, efeitos válidos e consumo |
| `waifu.gift` | instanceId, itemId | propriedade da carta, tipo do presente, consumo e experiência de intimidade |
| `waifu.sacrifice` | lista de instanceIds | disponibilidade na Jaula, recompensa, remoção e crédito |
| `reward.claim` | referência autorizada da recompensa | origem e elegibilidade da recompensa |
| `card.acquire` | somente contexto interno validado | elegibilidade, tabela de drop, qualidade e criação da instância |

`card.acquire` não deve ser exposto como comando livre ao cliente. Um cliente não pode declarar que matou um monstro ou chefe e receber uma recompensa com base apenas nessa declaração. A autorização de encontros/recompensas precisa ser definida e implementada antes de migrar os drops.

## Limites desta etapa

- O endpoint atual `POST /v1/state` continua ativo temporariamente para não interromper o cliente ainda não migrado.
- `POST /v1/commands` continua desabilitado; a criação da tabela não significa que comandos estejam implementados.
- Nenhum painel, fluxo de interface ou sistema de gameplay foi alterado.
- O snapshot legado não deve ser considerado seguro. A retirada dele ocorrerá somente quando os fluxos de escrita tiverem sido migrados e confirmados.
- Não foi criada tabela paralela de inventário/cartas: evitar duas fontes canônicas e transações divididas.
