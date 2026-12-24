# Arquitetura de combate autoritativo

**Estado:** Fase A (infraestrutura de sessão) implementada; simulação autoritativa e migração dos domínios de jogo ainda não implementadas.  
**Escopo:** tornar verificáveis as mortes, recompensas, drops, aquisição e qualidade de cartas que alimentam inventário, sacrifício e intimidade.

## 1. Problema atual

O Phaser executa a simulação de gameplay no dispositivo. `GameplaySimulation` coordena movimento, IA, seleção de alvo, ataques e habilidades. `CombatResolver`, `MonsterAIController`, `MonsterManager`, `BossManager`, `BossAbilitySystem` e `AbilityRuntime` alteram o estado lógico local.

Quando `MonsterManager.damage()` confirma uma morte, ele chama `onKill` no cliente. `Game.js` então concede experiência, rola drops, cria cartas e altera inventário. O Worker não recebe a sequência de ações nem mantém vida, posição ou estado dos inimigos. Portanto, não consegue distinguir uma morte real de uma mensagem falsificada.

Um ticket de encontro ou um ID de inimigo não prova uma derrota. A autoridade precisa validar a sequência que levou à morte.

## 2. Arquitetura proposta

Separar autoridade de gameplay da apresentação:

- **Cliente Phaser:** renderiza mundo, animações, HUD e efeitos; envia intenções de movimento, ataque e habilidade; interpola o estado recebido. Não escolhe dano aplicado, vida restante, morte, XP, drops, saldo, itens, cartas ou qualidade.
- **Worker HTTP:** autentica o Firebase ID token, cria/recupera sessão, valida comandos administrativos e coordena persistência D1.
- **Cloudflare Durable Object por sessão de jogo:** mantém estado vivo e ordenado da simulação, executa ticks autoritativos, recebe intenções por WebSocket e publica snapshots/eventos confirmados. O estado da sessão é isolado por UID e ilha/encontro.
- **D1:** permanece a fonte persistente do agregado da conta e dos recibos idempotentes. Recompensas confirmadas são aplicadas ao agregado em transação; o Durable Object não substitui o registro persistente da conta.

A Fase A adiciona o binding `GAME_SESSIONS` e a classe SQLite `GameSession` ao Worker. O endpoint autenticado `POST /v1/session/ticket` cria uma sessão ou emite novo ticket para reconexão, sempre vinculando a sessão ao UID extraído do Firebase. O ticket é aleatório, armazenado somente como hash, expira em 30 segundos e é consumido uma única vez no upgrade WebSocket. O Durable Object persiste a sequência de mensagens, envia snapshot de transporte e permite reconexão com novo ticket. Esta infraestrutura ainda não executa gameplay: comandos de movimento/ataque/habilidade são explicitamente rejeitados com `SIMULATION_NOT_READY`, e nenhum estado de combate ou recompensa é aceito do cliente.

## 3. Contrato da sessão

A sessão é criada pelo Worker após autenticação. O UID vem exclusivamente do token Firebase. O cliente não escolhe UID, atributos efetivos, posição inicial, vida, energia, inimigos, drops ou seed de aleatoriedade.

O servidor inicializa:
- ilha e zona permitidas;
- posição inicial obtida de spawn configurado e validado;
- atributos permanentes derivados dos dados persistidos;
- passivas e habilidades derivadas das cartas efetivamente equipadas e de sua intimidade confirmada;
- vida, energia, cooldowns e estados temporários;
- instâncias de monstros/Boss, níveis, atributos, posições e vida;
- relógio/tick, sequência de eventos e estado aleatório da sessão.

O cliente recebe um snapshot inicial e um identificador opaco de sessão. O identificador não é uma autorização de recompensa fora da sessão autenticada.

## 4. Mensagens permitidas do cliente

O cliente envia intenções, não resultados:

- `move`: destino desejado, limitado pela navegação e velocidade do servidor;
- `target`: identificador de entidade que o cliente deseja selecionar;
- `basic-attack`: intenção de atacar, sujeita a alcance, vida, cooldown e estado do jogador;
- `use-ability`: ID da habilidade equipada e alvo/direção de intenção, sujeito a custo, cooldown, alcance, alvo e efeitos cadastrados;
- `stop`: cancelar intenção de movimento.

Cada mensagem inclui sequência monotônica da sessão. Mensagens repetidas, fora de ordem, grandes demais ou incompatíveis com o estado são rejeitadas. Horário, delta, dano, penetração, vida, energia, cooldown restante, XP, recompensa e resultado de rolagem enviados pelo cliente são ignorados/rejeitados.

## 5. Simulação autoritativa

O servidor deve executar, na mesma ordem lógica do runtime atual:
1. consumir intenções válidas;
2. atualizar efeitos temporários e estados de controle;
3. atualizar IA de monstros e Bosses dentro dos raios configurados;
4. validar movimento e colisões na navegação da ilha;
5. resolver ataques básicos, habilidades, projéteis e efeitos periódicos;
6. aplicar mitigação, escudos, invulnerabilidade, cura, custo de energia e cooldowns;
7. resolver morte uma única vez;
8. conceder XP e emitir evento de recompensa somente após morte confirmada;
9. publicar snapshot/eventos com sequência autoritativa.

A implementação precisa cobrir todos os caminhos que causam dano ou alteram combate, não apenas o ataque básico: pipeline de dano, habilidades automáticas de waifus, projéteis, áreas, efeitos periódicos, controles, passivas condicionais e habilidades de Boss. Não duplicar fórmulas divergentes: extrair regras puras reutilizáveis ou portar contratos com equivalência explícita.

## 6. Spawn e aleatoriedade

Spawn, nível, atributos derivados, posição e drops são decididos no servidor. O cliente não fornece coordenadas de spawn nem espécie arbitrária. Zonas e definições são carregadas de catálogos confiáveis.

A aleatoriedade de spawn, nível e drops usa fonte do servidor. Uma morte só pode produzir uma recompensa uma vez, vinculada ao ID interno da entidade e à sequência/tick em que a morte foi resolvida. A mesma entidade não pode emitir uma segunda recompensa após reconexão ou repetição de mensagem.

## 7. Persistência e migração

A migração deve ocorrer por domínio, mantendo uma única fonte canônica em `player_saves.state_json`:

1. Persistir estado mínimo de sessão e recibos/eventos confirmados.
2. Ativar sessão autoritativa sem conceder recompensas por callbacks locais.
3. Migrar XP, moedas, itens, drops e cartas para eventos confirmados pelo servidor.
4. Migrar compra e consumo de itens para comandos transacionais.
5. Migrar sacrifício para comando transacional que valida propriedade, disponibilidade na Jaula, cartas alocadas na Casa, fórmula de recompensa, remoção e crédito.
6. Migrar presentes/intimidade para comando transacional que valida carta pertencente à conta, item presente no inventário confirmado, consumo e cálculo de experiência/nível.
7. Alterar `POST /v1/state` para preservar campos protegidos já canônicos no servidor ou rejeitar gravações legadas; nenhum snapshot do cliente poderá sobrescrever inventário, Gold, coleção, qualidade, sacrifício ou intimidade.
8. Só então retirar os caminhos de mutação local desses domínios.

Toda operação persistente usa `commandId`, `expectedRevision`, hash do pedido e recibo idempotente. A atualização do agregado e o recibo devem ocorrer na mesma transação D1.

## 8. Regras de intimidade

A intimidade é propriedade da instância da carta, identificada por `instanceId`. O cliente pode consultar e exibir progresso, mas não pode enviar nível, experiência ou `experienceToNextLevel` como valores de atualização.

O comando de presente aceita somente `instanceId` e `itemId`. O Worker valida:
- a carta existe e pertence ao UID autenticado;
- o item é presente no catálogo do servidor;
- a quantidade confirmada é suficiente;
- a carta não foi removida/sacrificada;
- a experiência do presente é obtida do catálogo, nunca do payload.

Consumo do presente e atualização de intimidade são atômicos. A fórmula de progressão é aplicada no servidor e a resposta contém o progresso confirmado. Repetição com o mesmo `commandId` não consome outro item nem concede outra experiência.

## 9. Compatibilidade e dados antigos

Não será criada uma migração de compatibilidade para saves antigos. A implementação pode adotar o novo formato canônico sem preservar mutações locais legadas. Ainda assim, o estado atual da conta não pode ser aceito como fonte confiável para campos protegidos após a ativação: a inicialização do novo domínio precisa estabelecer valores de servidor e os novos comandos passam a ser a única forma de alterá-los.

## 10. Ordem de implementação

- **Fase A — Infraestrutura de sessão (implementada):** Durable Object SQLite, autenticação Firebase no Worker, tickets de uso único com expiração, WebSocket hibernável, sequenciamento, snapshot de transporte e emissão de novo ticket para reconexão. O protocolo ainda rejeita intenções de gameplay até a Fase B.
- **Fase B — Núcleo determinístico:** estado lógico de jogador/inimigos, relógio fixo, navegação, movimento, IA, dano e morte.
- **Fase C — Conteúdo de combate:** ataques, habilidades, projéteis, efeitos, passivas e Bosses.
- **Fase D — Recompensas:** XP, Gold, drops, cartas e qualidade gerados no servidor.
- **Fase E — Inventário e sacrifício:** compra, consumo, saldo, itens, disponibilidade de cartas e altar.
- **Fase F — Intimidade:** presentes, consumo atômico e progressão da instância.
- **Fase G — Fechamento:** impedir snapshots legados de alterar campos protegidos e remover mutações locais correspondentes.

Nenhuma fase posterior deve ser ativada antes de a fase anterior fornecer uma fonte confiável para os dados que ela consome.

## 11. Critérios para habilitar recompensas

- O servidor controla posição, alcance, cooldown, energia, vida e dano.
- O servidor controla spawn e vida das entidades.
- Todos os caminhos de dano terminam na mesma autoridade.
- Morte e recompensa são eventos únicos e idempotentes.
- Reconnect não reinicia ou duplica encontro/recompensa.
- O cliente não consegue sobrescrever os campos protegidos por `POST /v1/state`.
- A persistência de recompensa e recibo é atômica.

Até esses critérios estarem implementados, `POST /v1/commands` permanece desabilitado para recompensas e intimidade. A existência de recibos ou sessões, isoladamente, não torna a progressão segura.
