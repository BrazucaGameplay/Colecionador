# Sistemas de Boss

As definições de Boss são reutilizáveis e ficam em `src/data/bosses`.
As aparições são independentes e ficam em `src/world/boss-encounters`.

- `BossManager`: ciclo de vida das aparições ativas, sem acoplar a entidade a uma ilha.
- `BossAIController`: IA e ativação somente dentro do raio de combate.
- `BossAbilitySystem`: habilidades específicas de Boss.
- Cada aparição possui `encounterId` próprio e referencia `bossId`; nunca duplica definição, atributos ou assets.
- Estado de derrota/respawn pertence ao encontro e à persistência, não à definição global do Boss.

O catálogo atual registra o Sentinela Caído e seu encontro ativo junto à Caverna de Musgo, na Ilha 2.
A definição, os sprites e a carta usam a identidade `sentinela-caido`.
Não colocar IA de Boss dentro do MonsterManager. Toda inscrição de eventos, timer e recurso
deve ter encerramento explícito.

O `BossAbilitySystem` cria o laser do Vigia como elemento HTML/CSS sobreposto ao canvas. O feixe sai do olho, acompanha a posição atual do jogador, avança até o contato e aplica `stats.attack` uma única vez. O intervalo entre disparos é de 3000 ms. O elemento DOM é removido no impacto, na morte do Boss/jogador ou no encerramento da cena.
