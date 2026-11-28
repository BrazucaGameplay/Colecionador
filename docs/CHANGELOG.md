## 2.13.53 — ajuste do mock do teste de troca de skin (28/11/2026)

- Corrigido o mock do sprite no teste de troca pendente para preservar o encadeamento usado pela API do Phaser em `setOrigin().setScale()`.
- A implementação funcional da troca pendente permanece inalterada.
- Versão PATCH: 2.13.52 → 2.13.53.

## 2.13.52 — correção da troca de skin ao desequipar a Donzela Slime (28/11/2026)

- Causa identificada: ao remover a carta Donzela Slime, a interface solicitava voltar para Skin Original, mas o renderer recusava a troca enquanto uma ação (por exemplo, Combate) estivesse ativa. O retorno era ignorado e a Skin 2 permanecia visualmente equipada.
- Corrigido o renderer para guardar a troca solicitada e aplicá-la automaticamente quando a ação terminar ou for cancelada; a seleção e a persistência não ficam presas na Skin 2.
- Adicionado teste de integração para cobrir a solicitação de troca durante combate e a aplicação após a conclusão da ação.
- A regra de inicialização permanece: Skin 2 exige a carta Donzela Slime equipada; sem ela, o jogo inicia com Skin Original.
- Versão PATCH: 2.13.51 → 2.13.52.

## 2.13.51 — documentação da validação final da Skin 02 (28/11/2026)

- Registrada a confirmação do usuário de que Parado, Corrida, Combate e Morte da Skin 02 foram testadas no Android e estão finalizadas.
- Documentadas as escalas finais: Parado, Corrida e Morte a 50%; Combate a 75% da escala-base.
- Registradas as decisões técnicas e as abordagens descartadas: mapeamento direcional corrigido, uso dos nomes reais dos frames do JSON, remoção de compensação dupla e descarte da normalização por quadro/pivô recalculado.
- Atualizados o estado atual do projeto e o contrato do sistema de skins; nenhuma alteração nos sprites foi feita.
- Versão PATCH: 2.13.50 → 2.13.51.

## 2.13.50 — escala de Combate ajustada para 75% (28/11/2026)

- Ajustada a escala de apresentação da animação Combate da Skin 02 de 70% para 75% da escala-base.
- Parado, Corrida e Morte permaneceram em 50%.
- O mesmo fator é aplicado no início da ação e durante a atualização do renderer.
- Versão PATCH: 2.13.49 → 2.13.50.

## 2.13.49 — escala de Combate ajustada para 70% (28/11/2026)

- Ajustada a escala de Combate de 80% para 70%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.48 → 2.13.49.

## 2.13.48 — escala de Combate ajustada para 80% (28/11/2026)

- Ajustada a escala de Combate de 85% para 80%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.47 → 2.13.48.

## 2.13.47 — primeira redução da escala de Combate (28/11/2026)

- Ajustada a escala de Combate de 100% para 85%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.46 → 2.13.47.

## 2.13.46 — escala inicial reduzida para Parado, Corrida e Morte (28/11/2026)

- Reduzida para 50% da escala-base a exibição das animações Parado, Corrida e Morte da Skin 02, mantendo Combate em 100% como referência.
- A escala é reaplicada nas transições e durante a atualização do sprite; atlas, quadros, pivôs e direções não foram alterados.
- Ajuste experimental solicitado pelo usuário; validar visualmente no Android e recalibrar se necessário.
- Versão PATCH: 2.13.45 → 2.13.46.

## 2.13.45 — teste de integração do mapeamento direcional (28/11/2026)

- O teste de runtime agora verifica os quadros concretos usados nos setores SE e SW, garantindo que o atlas não fique espelhado lateralmente.
- Versão PATCH: 2.13.44 → 2.13.45.

## 2.13.44 — mapeamento explícito das direções Grab3D (28/11/2026)

- Mapeadas as oito direções nominais do Grab3D para os setores usados pelo movimento no mundo, evitando espelhamento lateral entre SE/SW e NE/NW.
- Acrescentado teste do contrato de direção para a sequência de Corrida.
- Versão PATCH: 2.13.43 → 2.13.44.

## 2.13.43 — correção do frame inicial e remoção do ajustador de escala (28/11/2026)

- Corrigido o renderer para iniciar e trocar de skin usando o primeiro frame real da textura, sem presumir nomes internos `d0-f0` que não existem nos atlas Grab3D.
- Removido o módulo de escala de ação que ficou sem uso após padronizar a escala de apresentação.
- Atualizados testes e recap para refletir os quatro atlas novos e a ausência de normalização por quadro.
- Versão PATCH: 2.13.42 → 2.13.43.

## 2.13.42 — integração dos quatro atlas Grab3D da Skin 02 (28/11/2026)

- Substituídos os quatro atlas antigos da Skin 02 pelos exports novos: `parado`, `correndo`, `combate` e `morte`, cada um com PNG e JSON.
- Corrigido o carregador para interpretar a estrutura real do Grab3D: nomes de quadros, retângulos, agrupamentos por direção, FPS e pivô por atlas.
- Removidos escala/pivô por quadro, compensação de multiplicador em ações e os nomes antigos `skin2-idle/running/combat/dying`.
- Mantida a Skin 01 no formato anterior; o carregador reconhece os dois contratos de atlas sem normalizar imagens.
- Atualizados os testes, validador, documentação e cache dos assets.
- Versão PATCH: 2.13.41 → 2.13.42.

## 2.13.41 — correção da escala efetiva das ações da Skin 02 (28/11/2026)

- Corrigida a ampliação dupla em Combate e Morte: os metadados agora compensam o multiplicador 1,35 aplicado pelo renderer durante ações.
- Preservadas as dimensões dos atlas, a ordem das oito direções, os 10 quadros de Combate e Morte, os pivôs individuais e as poses deitadas.
- O validador e o teste de integração verificam a compensação aplicada aos 160 quadros de ação.
- Atualizado o cache dos atlas para impedir reutilização dos metadados antigos.
- Versão PATCH: 2.13.40 → 2.13.41.

## 2.13.40 — integração do registry de normalização da Skin 02 (28/11/2026)

- Completa o compartilhamento do mapa de escala por quadro entre Preload e Game, para que o renderer receba os 304 fatores de escala carregados dos metadados.
- Ajustados testes numéricos para comparar resultados de ponto flutuante com tolerância, sem enfraquecer as verificações funcionais.
- A versão 2.13.39 revelou duas falhas nos testes de integração; nenhuma publicação ocorreu naquela execução. Esta versão corrige a causa do mapa não compartilhado e os asserts numéricos.
- Versão PATCH: 2.13.39 → 2.13.40.

## 2.13.39 — normalização visual por quadro da Skin 02 (28/11/2026)

- Preservadas as sequências e contagens originais da Skin 02: Parado 8, Corrida 10, Combate 10 e Morte 10 quadros por direção; oito direções em todos os estados.
- Confirmado pelos hashes dos PNGs que os três quadros deitados já pertencem ao atlas Morte; nenhuma pose foi removida, transferida ou reordenada.
- Adicionada normalização de escala visual por quadro nos metadados, baseada no maior lado do limite alfa visível e em referência de 108 px derivada da mediana do atlas Parado.
- Pivôs verticais recalculados pelo limite inferior visível de cada quadro para manter a ancoragem ao chão entre poses.
- O carregador compartilha os metadados de escala por quadro com o renderer; a escala visual é aplicada sobre a escala base e o multiplicador de ação, sem alterar corpo lógico ou colisões.
- Cache dos atlas versionado para forçar o carregamento dos metadados atualizados.
- Validador e testes cobrem escala por quadro, registro das 304 transformações e preservação das quantidades originais.
- Versão PATCH: 2.13.38 → 2.13.39.

## 2.13.38 — atualização do estado e confirmação Android (28/11/2026)

- Corrigido o resumo do painel Waifus para refletir o layout implementado na 2.13.37: duas colunas, cartas com largura máxima fixa de 116 px e rolagem vertical após quatro pilhas.
- Registrada a confirmação física do usuário no Android para o zoom por pinça, repetida na versão 2.13.36.
- Versão PATCH: 2.13.37 → 2.13.38.

## 2.13.37 — rolagem vertical da coleção de waifus (28/11/2026)

- A grade da coleção passa a manter duas colunas com largura máxima fixa de 116 px por carta; a quantidade de pilhas não reduz as ilustrações.
- Removida a herança de duas linhas fracionárias que fazia as primeiras cartas comprimirem quando a coleção crescia; novas linhas usam altura de conteúdo.
- Rolagem vertical nativa habilitada na própria grade com `touch-action: pan-y`, `overscroll-behavior-y: contain` e suporte de rolagem mobile.
- Testes ampliados para cinco qualidades/pilhas e contrato CSS de duas colunas, tamanho estável e rolagem vertical.
- Registrada a confirmação do usuário no Android de que o zoom por pinça continua funcionando.
- Versão PATCH: 2.13.36 → 2.13.37.

## 2.13.36 — consolidação do estado dos retratos (28/11/2026)

- Corrigido o resumo atual do projeto para remover referências históricas a `perfil.png`, `perfil.webp` e às dimensões antigas dos retratos.
- O estado atual registra os dois WebPs `perfilSkin1.webp`, um em cada diretório, com validação compartilhada.
- Versão PATCH: 2.13.35 → 2.13.36.

## 2.13.35 — correção da validação dos retratos WebP (28/11/2026)

- Corrigida a concatenação da mensagem de erro no validador dos retratos WebP das duas skins; a falha da 2.13.34 era sintática no script de validação.
- Versão PATCH: 2.13.34 → 2.13.35.

## 2.13.34 — correção da expectativa do teste de retrato HUD (28/11/2026)

- Corrigida a expectativa do teste de integração do retrato HUD para o novo caminho `skin_01/perfilSkin1.webp`; a falha era uma referência antiga no próprio teste, não no runtime.
- Versão PATCH: 2.13.33 → 2.13.34.

## 2.13.33 — aplicação dos novos retratos das skins (28/11/2026)

- Aplicados os dois novos arquivos WebP enviados pelo usuário: `skin_01/perfilSkin1.webp` e `skin_2/perfilSkin1.webp`.
- Padronizado o basename para `perfilSkin1.webp` nas duas pastas; o catálogo de skins aponta diretamente para cada arquivo.
- Removidos os retratos antigos e os nomes alternativos enviados (`perfil.png`, `perfil.webp`, `perfilskin1.webp`, `perfilskin2.webp`).
- Atualizadas as validações e os testes de catálogo, preload, retrato e integração para exigir o mesmo nome/formato nas duas skins.
- Mantido o componente e o CSS compartilhados; nenhuma exceção ou lógica nova de enquadramento foi criada.
- Versão PATCH: 2.13.32 → 2.13.33.

## 2.13.32 — princípio asset-first e padrão de retratos documentados (28/11/2026)

- Documentado no processo obrigatório que correções devem começar pela causa e priorizar a solução mais simples; corrigir/substituir/padronizar assets antes de criar código, ajustadores ou exceções por item.
- Registrado o padrão técnico dos retratos do Perfil: canvas 1200 × 1575 px, proporção 16:21, WebP com transparência, personagem centralizado, escala visual e margens consistentes.
- A proporção foi calculada a partir do painel vertical 956:1406 e da área de retrato de 74% × 66%, resultando em aproximadamente 0,762.
- Registrada a divergência atual: Skin 01 usa PNG 2288 × 1249 e Skin 02 usa WebP 899 × 1080; ambos usam o mesmo componente, mas não seguem o mesmo padrão de canvas/composição.
- Nenhum asset ou código visual foi alterado nesta versão. A padronização efetiva das imagens permanece como próxima tarefa, após preparação/inspeção dos arquivos.
- Versão PATCH: 2.13.31 → 2.13.32.

## 2.13.31 — preservação do gesto horizontal do Perfil (28/11/2026)

- Revisada a consolidação do CSS do retrato: o gesto horizontal da página Personagem continua com `touch-action: pan-y` no conteúdo e no frame do retrato.
- Corrigido o seletor do indicador de deslize para manter seu posicionamento e estilo independentes do conteúdo do Perfil.
- Acrescentado teste de contrato para proteger os seletores de gesto e impedir regressão no swipe do Perfil.
- Versão PATCH: 2.13.30 → 2.13.31.

## 2.13.30 — validação Android e simplificação do retrato do Perfil (28/11/2026)

- Usuário confirmou em dispositivo Android que o zoom por pinça foi corrigido, inclusive após o fluxo Perfil → Equipamento → EQUIPAR → seleção; pendência encerrada.
- Removido o ProfileImageFitter, que analisava pixels alfa e calculava dimensões/offsets por JavaScript.
- Consolidada a geometria do retrato em uma única regra CSS; o navegador dimensiona a imagem com object-fit: contain, preservando a proporção e sem corte ou deformação.
- Mantida a arte WebP atual da Skin 02: ela já é um retrato vertical transparente, portanto trocar o arquivo não era necessário para corrigir o mecanismo de encaixe.
- Adicionado teste de contrato para impedir a reintrodução de regras concorrentes ou do ajustador JavaScript.
- Versão PATCH: 2.13.29 → 2.13.30.

## 2.13.29 — atualização do estado e pendência de validação Android (28/11/2026)

- Atualizado o recap integral para registrar o teste físico 2.13.26 e o defeito que persistiu, bem como a necessidade de validar a nova captura nativa em 2.13.29.
- Corrigidas referências antigas à versão de arquitetura e às prioridades Android.
- Versão PATCH: 2.13.28 → 2.13.29.

## 2.13.28 — isolamento da entrada nativa de toque (28/11/2026)

- Eventos de ponteiro pertencentes ao mundo são interrompidos na fase de captura do contêiner, evitando que o Input Manager do Phaser processe apenas parte do ciclo depois que a captura nativa é estabelecida.
- Eventos iniciados sobre painéis HTML continuam propagando normalmente para os controles da interface e são excluídos da entrada do mundo pelo hit-testing.
- Versão PATCH: 2.13.27 → 2.13.28.

## 2.13.27 — captura nativa de ponteiros no contêiner do jogo (28/11/2026)

- Substituída a dependência dos eventos de ponteiro do Phaser por captura de Pointer Events nativos no contêiner DOM do jogo, em fase de captura.
- A captura no contêiner acompanha o ciclo completo dos dedos mesmo quando os eventos começam em elementos HTML sobrepostos ao canvas; a UI modal continua filtrada pelo hit-testing.
- Coordenadas de tela são convertidas para a resolução lógica do Phaser, e a captura de ponteiro é liberada em pointerup, pointercancel e encerramento do controlador.
- Testes de input, bootstrap e integração do fluxo de equipamento foram migrados para simular eventos nativos no contêiner, incluindo ciclos sucessivos de pinça.
- Versão PATCH: 2.13.26 → 2.13.27.

## 2.13.26 — validação do listener de cancelamento (28/11/2026)

- Atualizado o teste de ciclo de vida do GameSystemsBootstrap para contabilizar o novo listener `pointercancel`, mantendo a verificação de remoção de todos os listeners no destroy.
- A falha encontrada na CI era uma expectativa antiga de quatro listeners; o controlador agora registra cinco eventos de ponteiro.
- Versão PATCH: 2.13.25 → 2.13.26.

## 2.13.25 — ajuste do teste de integração do modal (28/11/2026)

- Ajustado o teste de overlay existente para validar a fonte de verdade atual (hit-testing do painel ativo), sem depender da flag persistente removida do TouchInputController.
- A cobertura do fluxo Perfil → Equipamento → EQUIPAR → seleção → retorno permanece e agora usa o mesmo contrato de integração do runtime.
- Versão PATCH: 2.13.24 → 2.13.25.

## 2.13.24 — entrada de toque vinculada ao painel ativo (28/11/2026)

- Removido o estado persistente `inputBlocked` do TouchInputController. A presença do painel HTML ativo passa a ser a fonte única de verdade para filtrar toques por hit-testing; abrir o modal cancela somente gestos iniciados antes da transição.
- Fechar a seleção e retornar ao Perfil, e depois fechar o Perfil, não depende mais de um desbloqueio latched para reativar a pinça. O controlador também descarta explicitamente `pointercancel` para impedir gestos incompletos.
- Acrescentado teste de integração do fluxo real Perfil → Equipamento → EQUIPAR → seleção → retorno/fechamento e teste de cancelamento de ponteiro.
- Versão PATCH: 2.13.23 → 2.13.24.

## 2.13.23 — Bloqueio explícito de input nos modais e proporção do retrato (28/11/2026)

- Corrigida a transição Perfil → Bestiário: toda abertura e substituição de painel bloqueia explicitamente a entrada do mundo e limpa ponteiros/gestos pendentes.
- Fechar o último painel libera a entrada do mundo e limpa novamente o estado de toque; o controlador ignora pointerdown/move/up enquanto o modal está aberto.
- Corrigido o CSS do retrato vertical: `object-fit: fill` foi substituído por `contain`, preservando a proporção intrínseca do WebP (899 × 1080).
- Incluídos testes para abertura, troca e fechamento de modais com nova pinça após retorno ao mundo, além da proporção do retrato.
- Versão PATCH: 2.13.22 → 2.13.23.

## 2.13.22 — Auditoria de referências do retrato WebP (28/11/2026)

- Atualizados os testes de pré-carregamento HTML e do contrato do SkinManager para o retrato WebP da Skin 02.
- Auditoria de referências obsoletas após a substituição do retrato.
- Versão PATCH: 2.13.21 → 2.13.22.

## 2.13.21 — Navegação contextual dos painéis e retrato WebP da Skin 02 (28/11/2026)

- Corrigida a navegação do fluxo Perfil → Equipamento de Cartas → Bestiário: o histórico preserva painel, página e slot, e Voltar restaura o contexto exato.
- A troca entre painéis tornou-se uma substituição atômica do modal, sem emitir fechamento/abertura intermediários para o controlador de toque.
- O controlador de toque cancela gestos quando o modal passa de fechado para aberto, sem reinicializar o estado durante substituições de painel.
- Skin 02 passa a usar perfil.webp; validação de assinatura RIFF/WEBP e remoção do PNG legado do contrato.
- Incluídos testes unitários do histórico contextual e teste de integração do retrato WebP.
- Versão PATCH: 2.13.20 → 2.13.21.

# 28/11/2026 — Ciclo de vida dos gestos ao abrir/fechar painéis (2.13.20)

- O controlador de toque expõe `cancelActiveGesture()` para limpar ponteiros e gestos pendentes sem assumir responsabilidades da câmera ou da interface.
- A interface HTML notifica mudanças de visibilidade dos painéis; `GameUI`, como camada de integração, conecta essa transição ao controlador de toque.
- Abrir ou fechar um painel cancela qualquer gesto iniciado antes da transição, evitando ponteiros órfãos e restaurando a pinça após retornar ao mapa.
- Adicionados testes unitários e de integração para cancelamento de gestos e recuperação do zoom após fechar um painel.

# 28/11/2026 — Uma carta equipada por espécie (2.13.19)

- O equipamento agora permite no máximo uma carta por espécie, independentemente da qualidade ou da instância adquirida.
- A regra é aplicada no gerenciador de equipamento, protegendo chamadas da UI, sistemas e saves.
- A seleção no Bestiário oculta espécies já equipadas em outros slots, mas permite substituir a qualidade da espécie no próprio slot.
- Saves antigos com espécies duplicadas são reconciliados mantendo a primeira ocorrência e preservando os demais índices vazios.
- Adicionados testes para duplicidade entre qualidades, troca de qualidade no mesmo slot e reconciliação de saves antigos.
- Versão PATCH 2.13.19; package.json e package-lock.json sincronizados.

# 28/11/2026 — Estrutura definitiva do slot de waifu (2.13.18)

- Reestruturado o layout dos slots de equipamento: o frame interno é agora o único responsável pela geometria da carta e mantém proporção 2:3.
- O frame recebe position: relative, dimensões próprias e overflow hidden; a imagem ocupa o frame com object-fit: contain, sem distorção.
- REMOVER/EQUIPAR fica sobreposto dentro do frame, ancorado ao frame correto.
- O slot externo usa fluxo flex natural e overflow visible; o botão Skin 2 é irmão do frame e fica abaixo dele, sem influenciar o tamanho da arte ou ser cortado.
- Removidos os blocos CSS conflitantes acumulados nas correções anteriores e consolidadas as regras numa única seção.
- Adicionados testes estruturais para hierarquia DOM, frame 2:3, ancoragem dos botões e fluxo independente do controle Skin 2.
- Versão PATCH 2.13.18; package.json e package-lock.json sincronizados.

# 28/11/2026 — Corrigido recorte do botão Skin 2 no slot (2.13.17)

- Corrigido o contêiner do slot da Donzela Slime: o frame da carta mantém proporção 2:3, mas o contêiner externo agora cresce para incluir o botão de Skin 2 abaixo da imagem.
- Removido o recorte por overflow hidden no contêiner externo, que ocultava o botão fora da altura reservada à carta.
- O botão permanece diretamente abaixo da carta, sem descrição ou texto auxiliar.
- Versão PATCH 2.13.17; manifests sincronizados.

# 28/11/2026 — Simplificação da habilidade de Skin 02 (2.13.16)

- Removidos da página de cartas equipadas o nome da habilidade, a descrição e o texto de bônus passivo da Donzela Slime.
- Mantido somente o botão de ativar/desativar a Skin 02, diretamente abaixo da carta.
- O comportamento de ativação, persistência e retorno à Skin 01 permanece inalterado.
- Versão PATCH 2.13.16; manifests sincronizados.

# 28/11/2026 — Habilidade da Donzela Slime controla a Skin 02 (2.13.15)

- A página de cartas equipadas exibe, abaixo da carta Donzela Slime, sua habilidade cadastrada, descrição e informação de bônus passivo.
- Adicionado botão de ativação/desativação da Skin 02 como habilidade vinculada à Donzela Slime equipada.
- Ativar seleciona Skin 02; desativar retorna à Skin Original (Skin 01). A seleção persiste no save existente.
- Se a Donzela Slime for removida, a Skin 02 é desativada e Skin 01 volta a ser selecionada. Saves com Skin 02 mas sem a waifu equipada são normalizados para Skin 01 ao carregar.
- O catálogo atual não declara bônus passivo para a Donzela Slime; a interface informa isso explicitamente em vez de inventar atributos.
- Versão PATCH 2.13.15; manifests sincronizados.

# 28/11/2026 — Carta ocupa integralmente o slot (2.13.14)

- A arte da carta passa a preencher toda a área do slot com posicionamento absoluto e object-fit: contain, mantendo sua proporção original e sem deformação.
- O botão REMOVER é sobreposto à parte inferior da arte; EQUIPAR permanece no mesmo local nos slots vazios.
- Os slots mantêm dimensões responsivas independentes da proporção do conteúdo, e a imagem nunca é esticada para preencher o espaço.
- Versão PATCH 2.13.14; manifests sincronizados.

# 28/11/2026 — Correção responsiva dos três slots de waifu (2.13.13)

- Corrigido o grid do equipamento do Perfil: as três colunas agora têm largura mínima zero e cada slot calcula a altura a partir da largura disponível.
- Mantida a proporção 2:3 das cartas; a altura não força mais o alargamento das colunas nem causa overflow horizontal no Android.
- A versão 2.13.12 teve teste visual confirmado pelo usuário no Android; esta atualização corrige o defeito visual observado nessa validação.
- Versão PATCH 2.13.13, com package.json e package-lock.json sincronizados.

# 28/11/2026 — Fluxo de seleção e slots de cartas no Perfil (2.13.12)

- Removida a lista de cartas disponíveis da página Equipamento; ela mantém exclusivamente três espaços verticais 2:3.
- Cada espaço vazio abre o Bestiário em modo de seleção, limitado às cartas adquiridas e ainda não equipadas.
- A seleção equipa a instância no espaço acionado, salva o progresso e retorna à terceira página do Perfil; espaços ocupados permitem remover a carta.
- Corrigida divergência entre implementação e changelog anterior, que afirmava incorretamente que a lista antiga já havia sido removida.
- Versão PATCH 2.13.12, manifests sincronizados.

# 28/11/2026 — Preservação dos slots ao equipar cartas (2.13.11)

- Complementada a correção 2.13.10 com preservação de posições vazias no gerenciador e na restauração do save.
- Adicionados testes para equipar diretamente no terceiro espaço e remover uma carta sem deslocar a outra.
- Corrigido o retorno da seleção para abrir a página 3 do Perfil e limpar o histórico de navegação transitório.
- Versão PATCH 2.13.11, com manifests sincronizados.

# 28/11/2026 — Fluxo de equipamento de cartas no Bestiário (2.13.10)

- A página Equipamento do Perfil agora mostra somente três espaços visuais para cartas 2:3; a lista de cartas disponíveis foi removida desse painel.
- EQUIPAR abre o painel vertical do Bestiário em modo de seleção, exibindo somente cartas adquiridas e ainda não equipadas.
- Selecionar uma carta equipa a instância no espaço solicitado, persiste o progresso e retorna ao Perfil na página de equipamento. REMOVER permanece disponível nos espaços ocupados.
- O gerenciador mantém a posição dos três espaços ao equipar/remover, sem deslocar cartas entre slots vazios.
- Adicionado o botão X ao Perfil, preservando Voltar e a navegação por deslize.
- ProfilePanel.js foi mantido após busca por referências: a interface ativa usa HtmlGameUI; remoção não é necessária para esta correção.
- Versão PATCH 2.13.10; package.json e package-lock.json sincronizados.

# 28/11/2026 — Bootstrap de gameplay na camada core/lifecycle (2.13.9)

- Movido `GameSystemsBootstrap` para `src/core/lifecycle/`, alinhando a coordenação de inicialização e encerramento dos sistemas à camada de ciclo de vida.
- Atualizados imports da cena Game, dos sistemas e do teste de integração.
- Atualizada a documentação arquitetural do sistema de waifus para refletir os caminhos vigentes.
- Versão PATCH 2.13.9, lockfile sincronizado.

# 28/11/2026 — Correção dos imports do bootstrap após reorganização (2.13.8)

- Corrigidos os imports de movimento e progressão no `GameSystemsBootstrap` para os novos diretórios de domínio.
- A correção elimina referências aos caminhos antigos que causavam falha na etapa de testes automatizados.
- Versão PATCH 2.13.8 e lockfile sincronizado.

# 28/11/2026 — Catálogos de personagens separados em data (2.13.7)

- Movidos os catálogos de skins e animações do protagonista para `src/data/characters/`, separando definições de personagem do renderer.
- Atualizados os imports do carregador, renderer, SkinManager, interface, pré-carregador e testes.
- Os assets e contratos das duas skins foram preservados; nenhuma animação ou arte foi alterada.
- Versão PATCH 2.13.7, com `package-lock.json` sincronizado.

# 28/11/2026 — Conclusão da separação dos módulos de combate e estilos (2.13.6)

- Movido `CombatSystem.js` para `src/systems/combat/`, alinhando o caminho de runtime aos testes e à estrutura de domínio.
- Movido `html-game-ui.css` para `src/ui/styles/` junto aos estilos de carregamento.
- Removidas as cópias antigas dos caminhos de origem para evitar duas fontes de verdade.
- Corrigida a normalização do caminho de imagens na tela de carregamento após a mudança de diretório.
- Atualizados os imports do bootstrap; versão PATCH 2.13.6 e lockfile sincronizado.

# 28/11/2026 — Organização de core, sistemas e estilos (2.13.5)

- Centralizada a configuração em `src/core/config/`.
- Movidos o carregamento inicial e o pré-carregamento HTML para `src/core/lifecycle/`.
- Separados os sistemas genéricos em `systems/combat/`, `systems/movement/` e `systems/progression/`.
- Centralizados os estilos da interface em `src/ui/styles/`.
- Atualizados imports e testes afetados sem alterar regras de gameplay ou conteúdo visual.
- Versão 2.13.5 (PATCH), com lockfile sincronizado.

# 28/11/2026 — Regularização da correção visual de morte do Slime (2.13.4)

- Regularizado o versionamento das alterações anteriores de asset e renderer, que haviam sido publicadas sem incremento de versão e sem atualização documental.
- Sincronizadas as versões raiz de `package.json` e `package-lock.json` para 2.13.4 (PATCH).
- Registrado o nome canônico `slime_ataque_frame_02.webp`, preservando o conteúdo binário original do asset.
- Registrada a correção do renderer: o estado `death` mantém a imagem estática visível até a remoção programada; não é uma sequência de quadros.
- A troca de imagens estáticas do Slime permanece intencional para idle, attack e death.

# 28/11/2026 — Correção da regressão no teste do equipamento de cartas (2.13.3)\n\n- Atualizada a asserção do teste de UI para localizar o nome da carta pela classe semântica do valor do slot, em vez de depender da posição dos filhos no DOM.\n- A estrutura visual e o comportamento de equipar/remover não foram alterados nesta correção.\n\n# 28/11/2026 — Correção responsiva do equipamento de cartas (2.13.2)\n\n- Reestruturados os três espaços equipados em linhas compactas com nome, habilidade automática e botão de remoção em colunas próprias.\n- A lista de cartas disponíveis começa abaixo dos espaços, possui rolagem interna e botões dimensionados para telas estreitas.\n- Cópias disponíveis da mesma carta e qualidade são agrupadas em uma linha com contador; cada ação equipa uma instância, mantendo a identidade individual no save.\n- Mantidas a moldura, a arte, a navegação do Perfil e as regras do sistema de cartas.\n\n# 28/11/2026 — Correção do teste de ativação de habilidades por carta (2.13.1)

- Corrigido o teste que esperava que o callback de projétil nunca fosse chamado mesmo depois de equipar uma carta.
- A validação agora confirma que não há disparo sem carta equipada e que há exatamente um disparo após equipar a Donzela Slime.
- Nenhuma regra de jogo foi alterada.

# 28/11/2026 — Equipamento de cartas e habilidades automáticas exclusivas das waifus (2.13.0)

- Criado catálogo único de waifus como fonte exclusiva de habilidades ativas e atributos passivos.
- Removida a dependência da interface de catálogo/gerenciador genérico de habilidades; o Perfil agora equipa cartas possuídas em três espaços.
- Criados WaifuEquipmentManager e WaifuAbilitySystem, com validação de propriedade, persistência, compatibilidade de saves antigos e cooldown independente por instância.
- A Donzela Slime declara Gosma Azul: projétil automático de 10 de dano e recarga de 10 segundos. Nenhum bônus passivo foi presumido.
- O combate dispara habilidades equipadas automaticamente ao executar um ataque válido contra alvo vivo.
- Adicionados testes de equipamento, limites, persistência lógica, cooldown e ativação.
- Presentes, evolução de nível e passivas ainda aguardam definição/implementação.

# 28/11/2026 — Pilhas de cartas idênticas no bestiário de waifus (2.12.5)\n\n- A coleção agrupa cópias da mesma waifu com a mesma qualidade em uma única pilha.\n- Cartas de qualidades diferentes não são agrupadas, preservando a identidade individual da classificação obtida.\n- O contador da pilha é sobreposto à miniatura sem moldura, sem fundo e sem alterar o tamanho da arte.\n- A quantidade é recalculada a partir dos registros persistidos da coleção; nenhuma carta é removida ou fundida no save.\n\n# 28/11/2026 — Painel de Waifus responsivo no padrão do Bestiário (2.12.4)\n\n- Removida do painel de Waifus a arte horizontal `perfil_moldura_fundo_vermelho.webp`.\n- Aplicada a mesma moldura vertical do Bestiário: `painel_vertical_900x1350_transparente.webp`, com proporção 2:3 e mesma área interna.\n- As cartas mantêm dimensões estáveis (largura máxima 116 px, altura máxima 150 px, proporção 2:3), sem moldura individual ou corte; a grade se adapta ao espaço e rola verticalmente.\n- Corrigida a atualização da coleção para preservar os elementos quando não há mudança nos registros, evitando limpar a galeria em atualizações repetidas.\n\n# 28/11/2026 — Otimização de atualização da galeria de waifus (2.12.3)\n\n- A galeria compara a coleção adquirida antes de reconstruir os elementos visuais, evitando recriar as imagens a cada ciclo de atualização da HUD.\n- Mantida a grade 3 × 2, a arte original sem moldura individual e o visual compartilhado do painel.\n\n# 28/11/2026 — Painel de coleção de waifus (2.12.2)\n\n- O painel Waifus passa a listar as cartas realmente adquiridas no save.\n- Integrada a arte existente `public/assets/cards/waifus/carta.slime.webp` à entrada `slime-maiden`.\n- Grade responsiva fixa em três colunas e duas linhas visíveis; coleções maiores podem rolar verticalmente.\n- As ilustrações são exibidas integralmente com `object-fit: contain`, sem moldura individual, borda, fundo ou texto sobre a imagem.\n- O painel mantém a moldura larga e os controles visuais compartilhados dos demais painéis.\n\n# 28/11/2026 — Pasta de artes originais das waifus (2.12.1)\n\n- Criada `public/assets/images/waifus/` como destino das ilustrações originais das cartas.\n- Documentados nomes estáveis, formatos aceitos, proporção vertical 2:3, preservação integral da arte e cadastro explícito em `cardAsset`.\n- Nenhuma imagem provisória ou personagem novo foi adicionado.\n\n# 28/11/2026 — Tabelas de drop por espécie e aquisição da Donzela Slime (2.12.0)

- Criada uma tabela isolada por espécie; cada monstro consulta exclusivamente a própria lista, sem herdar drops de outra espécie.
- Slime concede a carta Donzela Slime com 20% de chance por morte.
- Quando a carta cai, a qualidade é sorteada uma única vez: Rainha 1%, Princesa 2%, Dama 3%, Nobre 4% e Plebeia 90%.
- A coleção salva cada aquisição com qualidade permanente, nível inicial 1, data e espécie de origem; saves antigos continuam válidos e recebem uma coleção vazia quando ainda não possuem esse campo.
- Criados testes de limites, probabilidades, tabela inexistente e quantidade de rolagens.
- Somente Slime possui tabela preenchida porque continua sendo a única espécie registrada no catálogo. Outras espécies receberão listas próprias ao serem cadastradas.

# 28/11/2026 — Correção documental e validação da fundação de waifus (2.11.1)

- Corrigida a formatação das linhas do estado do projeto, que estavam gravadas como caracteres literais `\\n`.
- Confirmada a coerência entre a versão do `package.json` e as duas declarações de versão raiz do `package-lock.json`.
- Revisados os módulos de classificação, catálogo vazio, tabela de drops vazia e testes da classificação.
- A execução de CI ainda precisa confirmar testes e build antes da publicação.

# 28/11/2026 — Fundação do sistema de waifus (2.11.0)\n\n- Definidas classificações oficiais: raridades fixas Comum, Rara, Épica, Lendária e Mítica; qualidades imutáveis Plebeia, Nobre, Dama, Princesa e Rainha.\n- Criados módulos isolados para classificação, catálogo vazio e tabelas de drop vazias. Waifus só poderão ser obtidas por drops de monstros; chances permanecem sem definição.\n- Reservadas pastas para cinco molduras de raridade distintas e cinco selos pequenos de qualidade, aguardando os assets finais do usuário.\n- Documentada a composição em camadas, preservando as artes originais sem moldura e sem gerar 25 versões combinadas.\n- Nenhum personagem, monstro, atributo, taxa de drop ou asset visual provisório foi inventado. Painel e runtime continuam pendentes.\n\n## 28/11/2026 — Navegação por arrasto bidirecional no Perfil (2.10.36)

- O Perfil mantém o botão inferior Voltar na primeira tela, para retornar ao jogo.
- Removido o botão X/Sair somente do painel Perfil; os demais painéis mantêm seus controles atuais.
- Adicionadas apenas duas setas discretas (esquerda/direita) como indicação visual de que as telas podem ser percorridas por arrasto, sem texto de instrução.
- O gesto horizontal usa `touch-action: pan-y`, permitindo capturar o movimento lateral sem bloquear a rolagem vertical do navegador.
- A captura do ponteiro durante o gesto melhora a continuidade quando o dedo ultrapassa a área inicial.
- Arrastar para a esquerda avança Personagem → Status → Skills; arrastar para a direita retorna Skills → Status → Personagem.
- Testes cobrem a ausência do X, as duas setas, o botão Voltar na primeira tela e o retorno por arrasto em ambas as etapas.

## 28/11/2026 — Substituição da moldura incompleta do menu (2.10.35)

- A inspeção do asset raster original `perfil_moldura_fundo_vermelho.webp` confirmou que sua base gráfica estava incompleta; o CSS não poderia reconstruir os trechos ausentes.
- Adicionado `menu_principal_moldura_completa.svg`, um asset vetorial dedicado ao menu, com trilho inferior contínuo, dois cantos inferiores ornamentados e brasão central inferior.
- O menu principal passa a usar o novo SVG; Perfil, Bestiário e demais painéis continuam usando seus assets atuais.
- O SVG mantém o viewBox 1383 × 947, preservando o contrato de proporção e o posicionamento relativo dos controles.
- Teste de comportamento verifica que o menu carrega o asset correto. A validação visual final depende de nova captura no Android.

## 28/11/2026 — Reformulação responsiva do menu principal para Android (2.10.34)

- O menu recebe um modificador de layout próprio, com largura e altura limitadas à área útil e margens de segurança do viewport móvel.
- A arte da moldura do menu é exibida com `object-fit: contain`, preservando a proporção e evitando recortes por preenchimento forçado.
- Os quatro botões permanecem em grade 2×2, com área de conteúdo e respiro inferior mais consistentes.
- O controle FPS deixa de usar a placa horizontal larga; passa a ser uma cápsula compacta na região inferior esquerda, sem ocupar a área central do botão global de voltar.
- O FPS informa visualmente quando está ligado e mantém o mesmo comportamento de alternância.
- Testes verificam o modificador exclusivo do menu e o controle FPS compacto. A validação final do enquadramento continua dependendo de nova captura no Android.

## 28/11/2026 — Correção de sintaxe CSS para liberar o build (2.10.33)

- Removido seletor CSS incompleto que restou ao excluir regras antigas de navegação.
- Nenhuma alteração visual adicional: a correção apenas restaura a validade do CSS para o pipeline de produção.
- Os 117 testes automatizados passaram na execução 2.10.32; build e publicação serão revalidados nesta versão.

## 28/11/2026 — Controles globais e correção definitiva do posicionamento do bestiário (2.10.32)

- Corrigida a causa raiz do desalinhamento: `CardGallery` não substitui mais a classe do host posicionado; a galeria é renderizada como filha do contêiner estrutural.
- Padronizados o X no canto superior direito e o botão circular inferior em todos os painéis, com a mesma posição, dimensão e acabamento.
- Removidos os controles locais de navegação do perfil e o botão interno de retorno da carta; a navegação contextual usa o controle global.
- O perfil mantém Personagem, Status e Skills com gestos horizontais: deslizar para a esquerda avança e para a direita retorna; o botão inferior volta à página anterior ou ao menu.
- No bestiário, o botão inferior alterna Monstros/Boss e retorna da carta para a grade.
- Testes cobrem host estrutural, controles compartilhados, troca de categoria, retorno da carta e navegação por gesto.

## 28/11/2026 — Correção estrutural do painel do bestiário (2.10.31)

- Corrigido o posicionamento da galeria usando a área interna da moldura como referência; a grade fica contida e centralizada no painel.
- Removidos do DOM as abas superiores Monstros/Boss e o título Bestiário.
- Adicionada seta inferior com transição horizontal para alternar entre Monstros e Boss e seta inversa para retornar.
- Mantida a proporção integral das cartas, grade de três colunas por duas linhas visíveis, rotação da carta e botão X.
- Testes verificam ausência dos elementos removidos e navegação pelas categorias.

## 28/11/2026 — Slime como piloto do fluxo de cartas (2.10.29)

- Slime declara sua carta oficial no catálogo (`bestiary.cardAsset`).
- Criado componente HTML compartilhado `CardGallery`, dirigido pelas definições registradas, com abas Monstros/Boss, visualização integral e navegação arte/status.
- O bestiário exibe somente Slime, pois é a única espécie cadastrada. As outras dez cartas continuam arquivadas e não são carregadas nem registradas.
- Consolidado em `docs/PROCESSO_ADICIONAR_MONSTRO.md` o procedimento obrigatório em cinco etapas: carta original na pasta da espécie; definição no catálogo; caminho em `bestiary.cardAsset`; atributos e dados reais; testes e validação.
- A documentação de arquitetura e estado do projeto aponta para esse procedimento como fonte única, evitando instruções duplicadas ou divergentes.
- Adicionado teste para garantir que a presença de outras imagens não aumenta automaticamente o catálogo.

## 28/11/2026 — Painel adaptativo e cartas com verso de status (2.10.30)\n\n- Bestiário passa a usar a moldura vertical existente para ampliar a área útil em telas mobile, mantendo as cartas originais intactas.\n- Grade responsiva com três colunas e pelo menos duas linhas visíveis; listas maiores continuam roláveis.\n- Toque na carta abre a visualização no mesmo painel; tocar nela gira a carta para mostrar os nove status reais no verso. Removida a etapa separada “Ver status”.\n- Mantidos abas Monstros/Boss, retorno à grade e botão X.\n- Testes de UI cobrem moldura, seleção, rotação, status e retorno.\n\n# Changelog

## 27/11/2026 — Organização das 11 cartas JPG de monstros

- Confirmados 11 arquivos de cartas: Bear, Cyclops, Eagle, Goblin, Monkey, Ogre, Rat, Slime, Snake, Spider e Wolf.
- Reorganizados em diretórios individuais, um por espécie, como `card.jpg`.
- Os blobs originais foram reutilizados diretamente no Git tree: nenhuma imagem foi recomprimida, convertida ou editada.
- Documentação ajustada para preservar extensão/formato original (`card.<ext>`), sem exigir conversão para PNG.

## 28/11/2026 — Regra de animação opcional por espécie (2.10.28)

- Registrado que a animação de monstros comuns é opcional e definida individualmente por espécie; monstros sem animação usam imagem estática.
- Slime é a única espécie atualmente registrada. Por ser uma bola azul simples, não precisa de animação direcional nem de novos sprites de movimento neste estágio.
- Mantida a possibilidade de outras espécies receberem animações próprias; não exigir atlas animado para todas.
- Corrigida a documentação para não tratar quatro direções como requisito obrigatório de toda espécie comum. Quando uma espécie animada precisar de direções, o contrato comum previsto permanece 4-way; Boss permanece 8-way.

## 28/11/2026 — Estrutura de monstros, Boss e bestiário (2.10.27)

- Registrada a arquitetura de conteúdo hostil: espécies comuns reutilizáveis e Boss únicos, com contratos separados.
- Documentado o contrato compartilhado de nove atributos baseado em `DEFAULT_PLAYER_STATS`, preservando os raios atuais de atividade.
- Criado catálogo vazio de Boss e projeção de bestiário em duas categorias, alimentada pelos catálogos de conteúdo.
- Reservados diretórios para IA/combate de Boss, persistência do bestiário, renderização e UI, sem criar entidades ou assets fictícios.
- Adicionados testes comportamentais para a separação dos catálogos e unicidade por definição.
- IA de Boss, animações direcionais, descoberta persistente, cartas e interface continuam como trabalho futuro.

## 28/11/2026 — Documentação e testes de comportamento (2.10.26)

- `ESTADO_DO_PROJETO.md` reduzido a um resumo atual de stack, implementação, pendências e direção vigente; o histórico foi consolidado neste arquivo.
- Plano arquitetural, contrato de skins, README e processo de atualização alinhados às decisões e à estrutura atuais.
- Testes de UI, carregamento, câmera, persistência, mundo e bootstrap migrados de inspeção de strings para interação com componentes e sistemas reais/harnesses.
- Extraída a política pura de limites do oceano e escala de ação para permitir testes de comportamento.
- Corrigida divergência herdada no lockfile: `node_modules/yauzl` volta à versão real 2.10.0; versão do projeto sincronizada em 2.10.26.
- Workflow de deploy passou a exigir o lockfile versionado e executar `npm ci`, sem gerar lockfile temporário.

Histórico consolidado do repositório `BrazucaGameplay/Colecionador`. Registra marcos que explicam a evolução do projeto; não é uma segunda especificação do estado atual. Para o que existe hoje, consulte [ESTADO_DO_PROJETO.md](ESTADO_DO_PROJETO.md).

## 28/11/2026 — Interface de perfil e adaptação de retratos (2.10.18–2.10.25)

- Perfil HTML reorganizado em três páginas: Personagem, Status e Skills.
- Navegação lateral e botão X restaurados; o perfil preserva moldura e enquadramento responsivo.
- Criado o adaptador `ProfileImageFitter`, que considera dimensões intrínsecas e limites alfa visíveis, redimensiona com o frame e libera o observador ao fechar.
- Status conectado aos dados reais do Player e à alocação de atributos.
- A tela Skills apresenta três slots e consome uma interface opcional de catálogo/equipamento; sem gerenciador real, informa que não há habilidades cadastradas.
- Testes foram ajustados após mudanças de interface; esta sequência motivou a substituição de testes de strings por testes de comportamento.

## 27/11/2026 — Modularização, retratos e UI HTML (2.6.x–2.10.x)

- Extraídos WorldBootstrap, CameraController, SaveManager e GameSystemsBootstrap de responsabilidades antes concentradas em Game.
- Mantidos movimento por toque, follow suave, zoom fracionário e câmera HUD independente.
- Introduzida tela de carregamento HTML com progresso ligado ao loader e pré-carregamento/decodificação das imagens obrigatórias da UI.
- Painéis e retratos migrados para HTML/CSS; mundo e HUD de status continuam no Phaser.
- Retratos de skins migrados de WebP para PNG; ajustes de filtro, escala, enquadramento e atualização idempotente.
- Skin 02 passou a registrar quatro atlas reais, cada um com oito direções, e a ser selecionável após validação.
- Ajustes de CI corrigiram expectativas de testes que ainda apontavam para responsabilidades antigas após extrações.

## 26/11/2026 — Ilha inicial, renderização e desempenho (2.4.x–2.6.x)

- Consolidada uma ilha circular de 4096 × 4096 com terreno em imagem única, oceano e vegetação como objetos independentes.
- Navegação derivada da máscara alfa, grade pré-calculada, cache versionado no IndexedDB e validação do layout de árvores no build.
- Criados managers de objetos, profundidade e colisão; layout da floresta e área de nascimento refinados.
- Spawn, ativação, perseguição e combate dos monstros separados e escalonados para reduzir trabalho por frame.
- Foram experimentadas abordagens de terreno, oceano e zoom. A implementação vigente é a descrita no estado atual; tentativas substituídas não são requisitos.

## 25/11/2026 — Base de gameplay e arquitetura

- Direção de mundo por ilhas independentes aprovada: uma ilha ativa por vez, com futuras conexões por pontes/portais.
- Controles definidos como toque para destino, arraste para câmera e pinch para zoom; joystick e teclado foram descartados.
- Personagem lógico separado da apresentação visual; animação 2D em quatro estados e oito direções.
- Estrutura de monstros, combate, progressão, atributos e status evoluiu para sistemas independentes.
- Decisões iniciais sobre GLB/Three.js foram posteriormente substituídas pela direção 2D; não representam o runtime atual.

## 24/11/2026 — Registro inicial

- Definidos Phaser 4, Vite, GitHub Pages e Capacitor como stack do projeto.
- Estabelecida a separação entre implementação nova no Colecionador e referência visual limitada do repositório original.

## Direções substituídas (não reintroduzir sem nova aprovação)

- Mundo contínuo/continente ou várias ilhas jogáveis carregadas simultaneamente: substituído por ilhas independentes, uma ativa por vez.
- Joystick virtual e teclado: substituídos por controles exclusivamente por toque.
- Personagem GLB/renderer 3D no runtime: abandonado; o jogo usa spritesheets 2D.
- Renderizadores antigos, shaders e composições de terreno experimentais: não são contratos de arquitetura; consultar o código atual.
- Zooms temporários testados durante ajustes: substituídos pelos limites vigentes registrados em `ESTADO_DO_PROJETO.md`.
- Retratos WebP das skins: substituídos por PNG.
