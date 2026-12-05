# Otimização do subsistema de monstros

## Regras de arquitetura

- A entidade lógica pode existir sem corpo de física ou controlador de IA.
- `dormant`, `visual` e `idle` são estados de apresentação estática; não executam IA nem criam corpos Arcade.
- Somente `pursuit` e `combat` entram nas coleções de simulação/alvo.
- O controlador reavalia os estados dos monstros em intervalos de 300 ms e só consulta decisões de comportamento dentro de 35 metros do jogador. A transição de `combat` para `pursuit` usa buffer de 24 unidades além do alcance de ataque, sem alterar o limite geral de perseguição de 20 metros.
- Além de 35 metros, o monstro passa para `dormant`: não recebe decisões de IA, não mantém intenção de movimento e não entra na simulação ativa.
- A perseguição usa um único limite de 20 metros para todas as instâncias: entra em `pursuit` ao alcançar 20 metros e sai ao ultrapassar 20 metros. Não há persistência individual que faça alguns monstros perseguirem mais longe que outros.
- A* e movimento usam a mesma validação da área ocupada pelo ator, incluindo máscara caminhável, raio de colisão e obstáculos por `WorldNavigation`.
- A* mantém um cache de caminhabilidade por raio de colisão; alterações de máscara ou obstáculos invalidam o cache. A reconstrução do caminho usa `push` seguido de `reverse`, sem inserções repetidas no início do array.
- O movimento reutiliza o estado de destino e escolhe o deslizamento em eixo sem criar arrays/objetos temporários por tick; a grade de separação reaproveita buckets.
- Rotas para alvos móveis só são recalculadas após deslocamento acumulado de 48 unidades e intervalo mínimo de 400 ms; uma falha de busca ou bloqueio permite nova tentativa após 500 ms, mesmo sem mudança de célula.
- A animação de caminhada permanece ativa enquanto a rota ainda possui pontos, inclusive nos ticks que apenas consomem pontos já alcançados.
- Não usar Arcade Physics para os monstros enquanto o jogo não depender de colisores, overlap ou resposta física do Arcade.
- Profundidade é recalculada, mas `setDepth` só é chamado se o valor mudou.
- O renderer usa `Image` e só altera textura, visibilidade, posição e profundidade quando o estado/valor realmente muda.
- As coleções de alvos e combatentes são estáveis; consultas por frame não criam arrays ou Sets.
- Spawn usa contagem direta de população; a ocupação considera todas as espécies e zonas do mesmo MonsterManager, evitando sobreposição entre zonas coincidentes.
- Monstros registrados em perseguição usam separação local por grade espacial reutilizável; a correção respeita obstáculos, raio de colisão e zona de spawn, sem adicionar física Arcade.

## Telemetria

O painel de desempenho mostra:
- quantidade total de monstros e ativos;
- perseguidores e combatentes;
- tempo de simulação de IA;
- tempo de culling/visibilidade;
- tempo do spawner.

Os tempos são amostras do custo dentro do update JavaScript da cena. Eles não equivalem ao tempo total de GPU ou ao frame time do navegador.

## Limites preservados

A otimização não altera:
- máximo de 100 Slimes e 20 Orcs na Ilha 1 (120 monstros somados);
- coordenadas e raio da zona de spawn;
- intervalos de respawn;
- alcances de combate, perseguição e desengajamento;
- dano, atributos, recompensa, drops e validação de terreno.

## Próxima validação de desempenho

Comparar no mesmo dispositivo e zoom:
1. 10 monstros próximos;
2. 25 monstros próximos;
3. 50 monstros próximos;
4. câmera afastada mostrando a maior área possível;
5. combate com vários monstros simultaneamente.

Registrar FPS, CPU da cena, tempo de IA, visibilidade, spawn e memória JS. A telemetria interna não substitui uma medição de GPU nem um teste em dispositivo físico.
