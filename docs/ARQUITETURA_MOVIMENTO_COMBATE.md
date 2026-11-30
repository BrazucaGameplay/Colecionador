# Arquitetura de movimentação e combate

## Objetivo

Substituir a movimentação e o combate acoplados por uma simulação central, com regras de domínio independentes da cena Phaser. A nova arquitetura usa um único motor cinemático para jogador e monstros; o Phaser permanece responsável por cena, entrada, câmera, animações e renderização.

## Componentes

- `GameplayCommandQueue`: recebe comandos de toque e os entrega à simulação.
- `GameplaySimulation`: executa o ciclo de gameplay em passo fixo de 60 Hz, com limite de recuperação por frame.
- `MovementIntentResolver`: escolhe uma intenção por ator. Movimento manual tem prioridade sobre perseguição automática; a IA dos monstros usa prioridade própria.
- `NavigationService`: encapsula a navegação do mundo, valida áreas caminháveis e solicita rotas A*.
- `MovementEngine`: registra atores, calcula/acompanhada rotas, aplica velocidade, respeita obstáculos, terreno e zona de origem.
- `CombatDirector`: seleciona alvos e solicita aproximação por intenção. Não move o jogador diretamente.
- `CombatResolver`: resolve alcance, cooldown, ataques, dano e ataques dos monstros.
- `MonsterAIController`: atualiza estados dos monstros e emite intenções de perseguição no intervalo de decisão.
- `ActorRendererSync`: sincroniza estado lógico com sprites e animações.

## Ordem de simulação

1. Consumir comandos pendentes.
2. Atualizar decisões de IA dos monstros.
3. Selecionar alvo e emitir intenção de aproximação do jogador.
4. Resolver e executar movimento de todos os atores.
5. Resolver ataques e aplicar dano.
6. Atualizar recursos, spawner e ciclo de vida dos monstros.
7. Sincronizar renderizadores.

## Regras de movimento

- O estado lógico do ator é a fonte única de posição.
- Jogador e monstros usam o mesmo motor e o mesmo serviço de navegação.
- O jogador recebe destinos por toque; arraste e pinça continuam sob o controlador de entrada e câmera.
- Uma intenção manual substitui a perseguição automática.
- Monstros em perseguição usam A* e respeitam obstáculos e a zona de surgimento.
- Rotas sem solução não são recalculadas em todos os frames; o alvo do jogador pode ser temporariamente descartado para selecionar outro.
- O plugin Arcade foi removido da configuração do Phaser. A posição lógica do ator é a única fonte de verdade; não existe corpo físico paralelo.

## Regras de combate

- O diretor de combate decide alvo e aproximação; o resolvedor decide ataques.
- Jogador e monstros atacam por alcance e cooldown no mesmo ciclo fixo.
- A morte e a aplicação de dano continuam nas entidades/gerenciador de monstros.
- A movimentação automática nunca sobrepõe um destino manual.

## Ciclo de vida

`GameSystemsBootstrap` monta a simulação e os adaptadores. `Game.update` apenas avança a simulação, atualiza câmera, marcador e monitor. O encerramento da cena destrói a simulação, listeners de toque e recursos associados.

## Estado da migração

Implementação estrutural realizada na branch `refactor/gameplay-simulation-architecture`, baseada na `main` em `ac5df0146bfc2f5738e33fb8a0fed97e4068007b`. Os testes foram atualizados para os novos contratos, mas ainda não foram executados conforme a sequência solicitada. Build, CI, publicação e validação Android também permanecem pendentes. A implementação não deve ser considerada validada até concluir essas etapas.
