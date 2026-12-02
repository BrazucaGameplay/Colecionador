# Sistemas de Boss

As definições de Boss são reutilizáveis e ficam em `src/data/bosses`.
As aparições são independentes e ficam em `src/world/boss-encounters`.

- `BossManager`: futuro ciclo de vida das aparições ativas, sem acoplar a entidade a uma ilha.
- `BossAIController`: futura IA e ativação somente dentro do raio de combate.
- `BossAbilitySystem`: futuro sistema de habilidades; não habilitar até existir design aprovado.
- Cada aparição possui `encounterId` próprio e referencia `bossId`; nunca duplica definição, atributos ou assets.
- Estado de derrota/respawn pertence ao encontro e à persistência, não à definição global do Boss.

O catálogo atual registra o Ogro e o primeiro ponto planejado na caverna do Pântano das Brumas.
Esse encontro permanece desabilitado até receber ponto de spawn aprovado e assets finais.
Não colocar IA de Boss dentro do MonsterManager. Toda inscrição de eventos, timer e recurso
deve ter encerramento explícito.
