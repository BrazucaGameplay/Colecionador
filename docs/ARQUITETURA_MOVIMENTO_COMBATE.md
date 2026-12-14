# Arquitetura de movimentação e combate

## Objetivo

A simulação centraliza movimento e combate em sistemas de domínio independentes da cena Phaser. O Phaser permanece responsável por entrada, câmera, ciclo da cena, efeitos e renderização. A posição lógica das entidades é a fonte única de verdade; não existe corpo Arcade paralelo para os atores.

## Componentes ativos

- GameplayCommandQueue: recebe comandos de toque e os entrega à simulação.
- GameplaySimulation: avança a simulação em passo fixo de 60 Hz, com limite de recuperação por frame.
- MovementIntentResolver: escolhe a intenção por ator; destino manual do jogador tem prioridade sobre perseguição automática.
- NavigationService: encapsula WorldNavigation, valida áreas caminháveis e solicita rotas A*.
- WorldNavigation: valida terreno, raio de colisão e obstáculos; mantém cache de caminhabilidade por raio, invalidado quando máscara ou obstáculos mudam.
- MovementEngine: registra atores, executa rotas, aplica velocidade e respeita obstáculos; usa separação espacial para monstros em perseguição.
- CombatDirector: seleciona alvos e emite intenção de aproximação; não move o jogador diretamente.
- CombatResolver: resolve alcance, cooldown, ataques, dano e ataques de monstros/Bosses.
- MonsterAIController: reavalia estados a cada 300 ms dentro do raio de ativação e emite intenções de perseguição.
- ActorRendererSync: sincroniza estado lógico com sprites, orientação e animações.

## Ordem real da simulação

1. Consumir comandos pendentes.
2. Atualizar o scheduler de efeitos.
3. Atualizar IA comum.
4. Atualizar habilidades e IA de Boss.
5. Selecionar alvo e emitir intenção de aproximação do jogador.
6. Atualizar movimento.
7. Resolver combate e aplicar dano.
8. Atualizar jogador, monstros e Bosses.
9. Sincronizar renderizadores.

## Regras de navegação e movimento

- Jogador e monstros usam o mesmo motor e serviço de navegação.
- A aquisição automática de alvos pela protagonista ocorre até 5 metros (375 unidades); esse limite é independente da perseguição dos monstros, que permanece em 20 metros.
- O jogador recebe destinos por toque; arraste e pinça continuam sob o controlador de entrada e câmera.
- Uma intenção manual substitui a perseguição automática.
- A* e movimento validam a mesma área ocupada pelo ator, considerando raio de colisão, máscara do terreno e obstáculos.
- Ao ajustar um ponto inicial que não seja caminhável, a busca local não pode saltar diagonalmente entre dois bloqueios ortogonais; o destino pode ser ajustado para a célula caminhável mais próxima.
- A caminhabilidade de cada célula é armazenada em cache por raio de colisão; mudanças no terreno ou obstáculos invalidam o cache.
- Rotas para alvos móveis são recalculadas quando o alvo se desloca pelo menos 48 unidades e o intervalo mínimo de 400 ms passou.
- Falha de pathfinding ou bloqueio permite nova tentativa após 500 ms, mesmo sem mudança da célula de destino.
- Deslizamento em parede escolhe o eixo válido que mais aproxima o ator do próximo ponto.
- A caminhada permanece ativa enquanto a rota ainda tem pontos, inclusive quando um tick apenas consome pontos já alcançados.
- Monstros em perseguição usam uma grade espacial para separação local; a força não inclui o jogador e continua sujeita à validação de terreno e colisão. A zona de spawn limita somente a criação das instâncias, não a perseguição.
- O plugin Arcade não controla a posição lógica dos atores.

## Regras de IA e combate

- Perseguição padrão: até 20 metros; ativação visual: até 35 metros.
- A saída de combat usa histerese de 24 unidades além do alcance de ataque, preservando o limite geral de perseguição.
- O Goblin declara alcance de ataque de 10 metros; as demais espécies usam o alcance padrão de 2 metros, salvo configuração específica.
- O diretor decide alvo e aproximação; o resolvedor decide ataques.
- O dano dos ataques básicos usa diretamente `stats.attack` já escalado pelo nível. Projéteis do Guardião do Pântano também usam seu `stats.attack`; o Campo do Pântano usa `damagePerTick` definido na habilidade. Não existe multiplicador global de dano de monstros/Bosses. O balanceamento individual deve ocorrer nos dados de cada espécie ou habilidade.
- Cooldown determina quando o próximo ataque pode ocorrer. A duração visual da animação é a configurada no asset e não é esticada para preencher o cooldown.
- A direção de monstros acompanha o jogador durante o combate, mas fica bloqueada durante a animação de ataque.
- Dano não letal não força o renderer para repouso. A animação de morte é terminal e não pode ser substituída por caminhada/repouso.
- A direção visual do jogador é sincronizada mesmo parado, respeitando ações que bloqueiam mudança direcional.

## Ciclo de vida

GameSystemsBootstrap monta a simulação e seus adaptadores. Game.update avança a simulação, atualiza câmera, marcador e monitor. WorldBootstrap.destroy limpa recursos parcialmente criados; falhas de carregamento/montagem encerram sistemas já inicializados sem gravar progresso incompleto. O shutdown é idempotente.

## Estado da validação

O workflow de publicação executa instalação, auditoria configurada, suíte Node, testes de navegador Playwright, build, verificações de assets, publicação no GitHub Pages e conferência de versão/integridade do SHA publicado. Essa aprovação não equivale a validar o comportamento visual e tátil em Android.

A versão 2.35.101 alinha os testes do Bestiário à ordem do catálogo e à arte final sem inscrição HTML duplicada. A versão 2.35.100 também impede que a correção de um ponto inicial do A* atravesse cantos bloqueados e restaura a escala 6× do Sentinela Caído. A versão 2.35.99 separa a zona de surgimento da perseguição e corrige a camada de chão dos poços da Ilha 4. A validação visual e de desempenho em aparelho Android permanece pendente.
