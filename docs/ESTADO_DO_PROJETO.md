# Estado atual do projeto

**Projeto:** Conquistador de Waifu's  
**Repositório:** [BrazucaGameplay/Colecionador](https://github.com/BrazucaGameplay/Colecionador)  
**Branch de referência:** `main`  
**Versão do código-base consultado:** 2.13.60
**Atualizado em:** 28/11/2026 (integração de monitoramento PostHog)

> Este documento descreve o estado presente. O histórico de mudanças fica em [CHANGELOG.md](CHANGELOG.md); decisões especializadas e contratos ficam nos documentos próprios. O código e os testes da `main` prevalecem sobre descrições antigas.

## Atualização 2.13.60 — monitoramento de erros PostHog

- **Implementado:** SDK posthog-js inicializado em `src/main.js` por meio de `src/monitoring/posthog.js`.
- **Captura habilitada:** erros JavaScript não tratados e rejeições de Promises não tratadas.
- **Privacidade:** autocapture de cliques, pageviews, erros de console e gravação de sessões permanecem desativados.
- **Configuração:** `VITE_POSTHOG_KEY` e `VITE_POSTHOG_HOST`; `.env.local` permanece local e ignorado pelo Git.
- **Preservado:** todos os sistemas de gameplay, incluindo spawn (`maxAlive: 100`), respawn e distribuição.
- **Validação:** testes e build executados no Codespace; confirmação final após esta atualização ainda pendente.

## Atualização 2.13.59 — transição atômica da transformação Slime

- **Implementado:** a alteração do equipamento agora reconcilia primeiro as habilidades manuais. Quando a Donzela Slime deixa de estar equipada, o sistema encerra a transformação, solicita Skin 1 e persiste o estado final em uma única transição.
- **Implementado:** a atualização visual da interface deixou de ocorrer dentro do callback de aplicação da skin. O WaifuAbilitySystem notifica a interface somente depois de confirmar a transição visual e atualizar o estado da habilidade.
- **Testes:** reforçada a ordem observável das transições: aplicação de Skin 2 antes da notificação de habilidade ativa; aplicação de Skin 1 antes da notificação de habilidade inativa.
- **Preservado:** Skin 1 como aparência padrão; Skin 2 somente como efeito da habilidade manual slime-skin-transformation; botão no espaço da carta equipada; ausência de cooldown; retorno automático à Skin 1 ao desequipar/remover a carta.
- **Preservado:** Gosma Azul automática, com projétil de 10 de dano e cooldown de 10 segundos; regras originais de spawn (maxAlive: 100), intervalos e distribuição.
- **Limite de validação:** a integração automatizada e o build devem ser confirmados pelo workflow deste commit. A validação visual final em Android depende de execução no aparelho.

### Recap integral do jogo — versão 2.13.60

1. **Produto e plataforma**
   - Implementado: RPG de ação 2D com Phaser 4, Vite e publicação web/PWA via GitHub Pages.
   - Parcial: Capacitor está declarado e preparado no projeto.
   - Planejado/pendente: APK instalado e publicação na Google Play ainda dependem de geração e validação Android.

2. **Mundo e conteúdo**
   - Implementado: uma ilha jogável, com terreno, navegação e carregamento do mundo.
   - Parcial: expansão do mundo preparada por arquitetura, sem segunda ilha jogável.
   - Planejado: novas ilhas, portais, pontes e transições entre ilhas.

3. **Gameplay**
   - Implementado: movimento por toque/destino, câmera com arraste e zoom por pinça, combate de ação, progressão, Slimes, drops, coleção e equipamento de até três cartas.
   - Implementado: Skin 1 padrão e transformação manual para Skin 2 concedida pela Donzela Slime; habilidade automática Gosma Azul separada.
   - Parcial: bestiário apresenta a carta Slime, mas descoberta e histórico persistente de encontros ainda não estão completos.
   - Planejado: presentes, evolução das waifus, passivas com valores aprovados, novas espécies e Boss.

4. **Arquitetura**
   - Implementado: Phaser 4.2.1, JavaScript ES Modules, Vite, cenas Boot/Preload/Game/GameUI e sistemas separados de movimento, combate, progressão, monstros, waifus, persistência e renderização.
   - Implementado: monitoramento de erros PostHog, sem gravação de sessões ou autocapture de cliques. WaifuAbilitySystem é dono do estado da habilidade manual; SkinManager aplica a skin solicitada; CharacterSpriteRenderer apresenta atlas e animações.
   - Parcial: algumas estruturas de Boss, bestiário e expansão permanecem apenas preparadas.

5. **Assets**
   - Implementado: assets de personagem PNG/JSON em public/assets/characters/sprites/skin_01 e skin_2; assets de monstros em public/assets/monsters; mundo e interface em public/assets.
   - Preservado: nenhum sprite, atlas, retrato ou asset de monstro foi modificado nesta atualização.

6. **Interface e experiência mobile**
   - Implementado: interface HTML sobre a cena Phaser, painéis de Perfil, cartas equipadas, coleção, HUD e controles touch-only.
   - Implementado: o botão da transformação fica no espaço da carta que concede a habilidade.
   - Pendente de validação: conferir no Android a ativação, desativação, reabertura do Perfil e desequipamento durante movimento e combate.

7. **Build e publicação**
   - Implementado: scripts npm de teste e build Vite, integração PostHog configurada por variáveis de ambiente; workflow GitHub Actions valida, testa, gera build e publica GitHub Pages.
   - Pendente de confirmação: execução do workflow referente exatamente ao commit 2.13.59.

8. **Pendências e riscos**
   - Validar o fluxo visual da transformação em aparelho Android.
   - Gerar e validar APK antes de qualquer publicação na Play Store.
   - Prosseguir com novos conteúdos somente após assets e contratos correspondentes estarem disponíveis e validados.

## Atualização 2.13.58 — regras de spawn preservadas

- **Código confirmado:** `src/world/spawn-layout/island-01.js` mantém `maxAlive: 100`; raio 2010; spawnIntervalMs, respawnMs e retryMs de 1000 ms. A configuração de spawn não foi modificada.
- **Correção desta revisão:** os testes automatizados voltaram a validar a população máxima original de 100 slimes, removendo a expectativa incorreta de sete introduzida na versão anterior.
- **Regra de trabalho:** densidade visual/renderização deve ser investigada no pipeline de renderização/instanciação de sprites, sem alterar spawn, quantidade máxima, respawn ou distribuição sem solicitação explícita.
- **Validação pendente:** executar o workflow correspondente à versão 2.13.58.

## Atualização 2.13.57 — população de slimes e troca de skin corrigidas

- **Implementado:** população global da ilha limitada a sete slimes vivos. O limite anterior de 100 permitia que o spawner preenchesse a tela com monstros repetidos.
- **Implementado:** troca entre Skin 1 e Skin 2 é imediata mesmo durante ações contínuas; o renderer troca o atlas mantendo a ação atual, em vez de aguardar um evento de conclusão que pode nunca ocorrer em animações em loop.
- **Testes de regressão:** limite de sete slimes e troca de skin durante ação contínua.
- **Ainda precisa de validação física:** conferir a densidade visual e alternar Skin 2/1 no Android durante movimento e combate.

## Atualização 2.13.56 — transformação Skin 2 integrada às habilidades da Donzela Slime

- **Implementado no código:** Skin 1 é sempre a aparência básica e padrão. Skin 2 é efeito da habilidade manual `slime-skin-transformation` declarada no catálogo da Donzela Slime.
- **Implementado no código:** o botão existente no espaço da carta alterna a habilidade sem cooldown; ela permanece ativa até desativação manual.
- **Implementado no código:** o estado da habilidade é persistido em `activeWaifuAbilityIds` e restaurado somente se a Donzela Slime continuar equipada.
- **Implementado no código:** desequipar ou remover da coleção a carta que concede a transformação encerra o efeito e solicita a Skin 1. A interface apenas encaminha o comando; o sistema de habilidades é dono da regra.
- **Preservado:** Gosma Azul continua sendo uma habilidade automática separada, com projétil de 10 de dano e cooldown de 10 segundos.
- **Removido:** seleção independente de Skin 2 no Perfil e dependência do campo cosmético legado `selectedSkin`.
- **Testes adicionados:** ativação/desativação sem cooldown, restauração do save, bloqueio quando a carta não está equipada e retorno à Skin 1 após alteração de equipamento/coleção.
- **Ainda precisa de validação:** fluxo visual no Android, incluindo ativar, desativar, fechar/reabrir Perfil, reiniciar o jogo com transformação ativa e desequipar a Slime durante a transformação.
- **Build/publicação:** versão 2.13.56; resultado do workflow deve ser confirmado para o commit final desta alteração.

## Atualização 2.13.51 — documentação da conclusão das animações da Skin 02

- **Implementado e validado pelo usuário no Android:** as quatro animações da Skin 02 — Parado, Corrida, Combate e Morte — estão finalizadas; a validação física foi concluída e o usuário confirmou que as correções estão encerradas.
- **Escala final no renderer:** Parado, Corrida e Morte usam 50% da escala-base; Combate usa 75%. A escala é aplicada tanto ao iniciar a ação quanto no ciclo de atualização, evitando divergência entre o início e a manutenção do estado.
- **Preservado:** PNG/JSON originais dos quatro atlas, quadros, FPS, pivôs por atlas, oito direções, corpo lógico, colisões e Skin 01. Nenhuma alteração nos sprites foi necessária nesta etapa de calibração.
- **Decisões consolidadas:** manter os atlas originais sem normalização por quadro; corrigir o mapeamento direcional e usar nomes reais dos frames do JSON; aplicar somente fatores de escala simples por estado no renderer; ajustar por tentativa e erro com validação visual no Android.
- **Erros e abordagens descartadas registrados em [SISTEMA_DE_SKINS.md](SISTEMA_DE_SKINS.md):** mapeamento incorreto de direções, pressuposição de nome fixo de frame, multiplicação/compensação dupla de escala e tentativa excessivamente complexa de normalização por quadro/pivô. Essas abordagens não fazem parte da solução final.
- **Estado da validação:** teste físico Android confirmado pelo usuário. Não há pendência de calibração das animações da Skin 02.
- **Produto/plataforma:** RPG de ação 2D em Phaser 4/Vite, publicado como web/PWA no GitHub Pages; Capacitor está declarado, mas APK/Play Store não estão publicados.
- **Mundo/gameplay:** uma ilha jogável com movimento por toque, câmera arrastável, zoom por pinça, combate de ação, Slimes, progressão e HUD; expansão para outras ilhas permanece planejada.
- **Personagem/assets:** duas skins, quatro estados e oito direções; Skin 02 usa quatro atlas Grab3D com 12 quadros por direção. Waifus equipáveis, habilidade automática e transformação manual da Donzela Slime estão integradas; presentes, evolução e passivas ainda não.
- **Arquitetura/UI:** cenas Boot, Preload, Menu, Game e GameUI; sistemas separados de mundo, câmera, input, combate, progressão, persistência e waifus; interface híbrida Phaser + HTML/CSS.
- **Build/publicação:** versão do código-base atualizada para 2.13.51; esta alteração é documental. O estado de publicação deve ser confirmado pelo workflow correspondente ao commit desta versão.

## Atualização 2.13.28 — captura de toque independente do Phaser

A entrada de toque deixou de depender do Input Manager do Phaser. `TouchInputController` recebe Pointer Events nativos no contêiner `#game`, em fase de captura, antes que handlers dos painéis HTML interrompam a propagação. O painel ativo continua bloqueando interações do mundo por hit-testing. Eventos de ponteiros do mundo também são interrompidos na fase de captura para impedir processamento duplicado pelo Input Manager do Phaser. A captura é liberada em `pointerup`, `pointercancel` e `destroy`. O usuário confirmou em teste físico no Android que a pinça continua funcional após o fluxo Perfil → Equipamento → EQUIPAR → seleção; a confirmação foi repetida na versão 2.13.36 em 28/11/2026 e a pendência de zoom foi encerrada.

## Resumo executivo

### Stack
- **Runtime:** JavaScript ES modules, Phaser 4 (`^4.2.1`).
- **Build/dev:** Vite (`^8.3.8`), Node.js 26.13.1, npm 11.20.0.
- **Distribuição:** PWA/web em GitHub Pages; Capacitor 8.6.2 declarado para Android. O usuário confirmou fisicamente na 2.13.29 e repetiu a validação na 2.13.36 que o zoom por pinça permanece funcional após abrir e fechar o painel de seleção; APK/Play Store não foram declarados publicados.
- **Renderização:** jogo 2D com spritesheets PNG/JSON; interface híbrida Phaser + HTML/CSS. Não há runtime GLB/Three.js.

### O que existe
- Cenas Boot, Preload, Menu, Game e GameUI.
- Uma ilha circular jogável de 4096 × 4096, terreno em imagem única, oceano, vegetação e objetos independentes.
- Navegação por máscara alfa pré-calculada, grade caminhável e cache IndexedDB; obstáculos e spawn de monstros.
- Controles exclusivamente por toque: toque define destino, arraste move a câmera e pinça altera o zoom. Zoom atual: mínimo 0.2×, inicial 0.4×, máximo 0.6×. O controlador captura Pointer Events nativos na fase de captura do contêiner DOM do jogo, converte coordenadas para a escala lógica do Phaser e usa hit-testing do painel HTML ativo para filtrar gestos; captura e ponteiros são liberados em pointerup, pointercancel e destroy.
- Player lógico, adaptador de corpo, renderização 2D, quatro animações por skin e oito direções.
- Skin 01 e Skin 02 com quatro estados de animação em atlas PNG/JSON e oito direções. A Skin 02 usa os quatro exports Grab3D (`parado`, `correndo`, `combate`, `morte`), cada um com 12 quadros por direção, células 384 × 384 e pivô único por atlas; o runtime não aplica normalização nem escala por quadro. As duas skins usam retrato WebP com o mesmo nome `perfilSkin1.webp` em suas respectivas pastas; o catálogo e o preloader usam o caminho específico de cada diretório.
- Combate de ação, ataque automático do jogador, combate dos monstros, progressão, experiência, níveis, atributos, vida e energia. Habilidades automáticas e manuais são fornecidas exclusivamente pelas cartas de waifu equipadas.
- SaveManager, WorldBootstrap, CameraController e GameSystemsBootstrap separados. Configuração central em `src/core/config/`; carregamento e pré-carregadores em `src/core/lifecycle/`.
- HUD e painéis HTML. O Perfil tem três páginas: Personagem, Status e Equipamento de Cartas; a navegação entre painéis preserva a chave, página e slot de origem, e a substituição de um painel por outro é atômica; o painel ativo filtra toques do mundo por hit-testing, enquanto o controlador cancela gestos que atravessam a abertura do modal; o retrato usa um componente compartilhado; a inspeção confirmou que os arquivos atuais têm canvases diferentes. A correção visual deve padronizar os assets no padrão documentado, sem criar exceções por skin. A tela de equipamento mostra exclusivamente três espaços verticais de cartas 2:3, sem lista paralela. Cada espaço vazio abre o Bestiário em modo de seleção de instâncias adquiridas ainda não equipadas; escolher uma carta equipa no espaço solicitado, salva e retorna ao Perfil. REMOVER permanece nos espaços ocupados. O Perfil possui X, Voltar e navegação por deslize. O menu principal usa uma moldura vetorial SVG dedicada, com borda inferior contínua e ornamentos completos; o layout responsivo preserva a proporção e mantém o controle FPS compacto fora do eixo central do botão global inferior.
- CI executa auditoria de dependências, testes, build e verificações de assets/versão.

### Sistema de waifus e drops — primeira aquisição funcional (2.12.0)

- Criadas classificações centrais de raridade fixa (Comum, Rara, Épica, Lendária, Mítica) e qualidade fixa na aquisição (Plebeia, Nobre, Dama, Princesa, Rainha).
- Criados pontos de entrada separados para catálogo e tabelas de drop. A tabela do Slime concede a carta Donzela Slime com 20% de chance; as demais espécies ainda não estão cadastradas.
- Reservados diretórios para cinco molduras de raridade e cinco selos de qualidade, sem assets provisórios.
- A coleção usa `public/assets/cards/waifus/carta.slime.webp` como arte original da Donzela Slime. O catálogo `src/data/waifus/catalog.js` é a fonte única das habilidades e passivas. `WaifuEquipmentManager` equipa até três instâncias possuídas e persiste seus IDs; `WaifuAbilitySystem` dispara as habilidades no ciclo do ataque automático, com cooldown individual por instância. O painel Waifus exibe as cartas efetivamente adquiridas em grade de duas colunas, com largura máxima fixa de 116 px por carta e novas linhas roláveis verticalmente após quatro pilhas, sem moldura individual, borda ou texto sobre a ilustração; a moldura do painel segue o padrão largo já usado pela interface. A galeria agrupa cópias da mesma waifu e qualidade em pilhas com contador; qualidades diferentes permanecem separadas. A galeria só reconstrói o DOM quando a composição ou quantidade das pilhas muda. O painel de Waifus usa a mesma arte vertical `painel_vertical_900x1350_transparente.webp` e a mesma proporção/área de conteúdo do Bestiário; as cartas usam dimensões constantes (largura máxima 116 px, altura máxima 150 px, proporção 2:3) e a grade se adapta com rolagem.
- A origem principal das ilustrações de waifus continua no repositório separado. A integração de equipamento, habilidade automática e transformação manual está implementada; presentes, evolução de nível e passivas ainda não foram implementados.
- Documento de referência: [Arquitetura do sistema de waifus](ARQUITETURA_DO_SISTEMA_DE_WAIFUS.md).

## Atualização 2.13.23 — bloqueio de input dos modais e proporção do retrato

- O histórico dos painéis passa a guardar o contexto completo (painel, página e slot), permitindo que Voltar restaure o Equipamento de Cartas em vez de reiniciar o Perfil.
- A substituição de painel continua atômica, mas cada abertura/troca agora informa explicitamente ao TouchInputController que a entrada do mundo está bloqueada; o fechamento libera o mundo e limpa os ponteiros novamente.
- O controlador ignora pointerdown/move/up enquanto qualquer modal estiver aberto, impedindo gestos iniciados no painel de contaminarem a próxima pinça.
- O catálogo das duas skins aponta para `perfilSkin1.webp` dentro da pasta correspondente. O validador confirma a assinatura RIFF/WEBP dos dois arquivos; o Perfil mantém um único componente e o mesmo encaixe CSS compartilhado.
- A validação automatizada de comportamento do histórico cobre restauração da página e do slot. Os testes de pré-carregamento e de contrato do SkinManager também apontam para o retrato WebP.

## Atualização 2.13.24 — fluxo de seleção e retomada do zoom

- O bloqueio do mundo deixou de depender de uma flag persistente no TouchInputController. A camada HTML informa se existe painel ativo e o hit-testing filtra os toques sobre a interface; a abertura cancela apenas gestos já iniciados.
- O fluxo Perfil → Equipamento de Cartas → botão EQUIPAR → seleção → retorno ao Perfil foi coberto por teste de integração, incluindo o fechamento completo e uma nova pinça.
- `pointercancel` agora descarta todos os ponteiros/gestos para que cancelamentos do navegador não deixem uma pinça incompleta.

## O que falta ou não está confirmado
- Valores passivos da Donzela Slime ainda não foram definidos; seu campo permanece vazio, sem bônus inventados. Apenas a habilidade ativa Gosma Azul está cadastrada (projétil, dano 10, recarga 10 s).
- Sistemas de vínculos, presentes, inventário visual completo e casa. O catálogo do bestiário usa Slime como primeira entrada e a galeria HTML compartilhada está integrada; descoberta persistente e conteúdo Boss ainda faltam. As outras dez cartas estão apenas arquivadas, sem registro de criatura.
- Catálogo/carregador de ilhas, conexões, pontes, portais e transições entre ilhas.
- Preparar/substituir os retratos de todas as skins no padrão 1200 × 1575 px (16:21), WebP com transparência, composição centralizada e escala visual consistente; validar visualmente no Android. Zoom por pinça já validado pelo usuário.
- Build nativo/APK, instalação e publicação na Play Store.
- 

## Direção aprovada e vigente

- Princípio de simplicidade: resolver primeiro na origem do conteúdo/asset quando isso for suficiente; não criar código, camadas ou exceções para evitar uma simples troca/padronização de arquivo. Consultar as seções 8 e 9 de `PROCESSO_OBRIGATORIO_DE_ATUALIZACAO.md`.

- RPG de ação 2D com estética anime ilustrada; não usar pixel art.
- Phaser 4 permanece como motor. A profundidade visual pode usar composição 2.5D/isométrica com assets 2D; não há decisão de migrar para motor 3D.
- Mundo expansível por ilhas independentes, com **uma ilha jogável carregada por vez**. Pontes/portais e transições são direção aprovada, ainda não implementada.
- Controles mobile por toque: tap-to-move, arraste de câmera e pinch zoom. Não adicionar joystick virtual nem controles de teclado.
- Personagem e monstros usam assets 2D finais. GLB/Three.js não fazem parte do runtime.
- Cada skin utilizável fornece quatro estados (idle, running, combat, dying), com oito direções.
- O painel Perfil mantém Personagem, Status e Equipamento de Cartas, com navegação por deslize, botão Voltar e X. O equipamento usa três slots e seleção de cartas possuídas no Bestiário.
- O repositório antigo `BrazucaGameplay/CONQUISTADOR-` é referência visual limitada a cartas/ilustrações de waifus e monstros; não é base de código nem fonte de assets ambientais.

## Arquitetura atual

A estrutura 2.13.42 separa configuração (`core/config`), carregamento (`core/lifecycle`), combate, movimento e progressão (`systems/combat`, `systems/movement`, `systems/progression`) e estilos (`ui/styles`). Os estilos HTML da interface e da tela de carregamento estão ambos em `ui/styles/`. Sistemas especializados de monstros, câmera, input, persistência e waifus permanecem em subpastas próprias. Os assets existentes foram preservados.

| Área | Implementação atual |
|---|---|
| Inicialização | `src/main.js`, cenas Boot/Preload/Menu/Game/GameUI |
| Mundo | `src/world/WorldBootstrap.js`, `WorldNavigation.js`, layout e managers de objetos, profundidade e colisão |
| Câmera/input | `CameraController.js`, `TouchInputController.js` |
| Personagem | `Player.js`, `PlayerBodyAdapter.js`, `CharacterSpriteRenderer.js`, `SkinManager.js` |
| Gameplay | `systems/movement`, `systems/combat`, `systems/progression`, `systems/monsters`; catálogo de Boss/bestiário preparado |
| Persistência | `src/systems/persistence/SaveManager.js`; chave legada `colecionador-save-v1` preservada |
| UI | `GameUI.js`, `HtmlGameUI.js`, CSS da interface, HUD Phaser e CSS nativo do retrato do Perfil |
| Assets | `public/assets/`; catálogos em `src/data/` e implementação de renderização em `src/rendering/`, validadores em `scripts/` |

## Critérios para declarar algo concluído

- **Implementado:** existe no código da branch.
- **Testado:** comportamento coberto por teste automatizado ou verificação indicada.
- **Publicado:** workflow do commit exato concluiu com sucesso e a publicação foi confirmada.
- **Validado em Android:** executado em dispositivo real. Build web ou CI não substitui essa validação.

Não inferir conclusão visual, Android ou publicação a partir da existência do código.

## Próximas prioridades

1. Validar no Android a escala, ancoragem e sequência visual da Skin 02 nas transições Parado → Corrida → Combate → Morte; a quantidade original de quadros foi preservada.
2. Substituir testes frágeis baseados em leitura de código por testes de comportamento nos contratos relevantes.
3. Gerar e validar o APK nativo antes de qualquer publicação na Play Store.
4. Planejar a segunda ilha somente após critérios e assets aprovados para a primeira transição.
5. Completar as integrações de waifus, inventário, bestiário e drops conforme o design aprovado.

## Conteúdo hostil

- Monstros comuns: Slime é a única espécie atualmente registrada; é uma bola azul simples e não necessita animação direcional. Seu renderer usa imagens estáticas separadas para idle, attack e death, trocando a textura conforme o estado; não há reprodução de sequência de quadros para o Slime. O asset de ataque tem nome canônico `slime_ataque_frame_02.webp`. A imagem de morte permanece visível durante a janela configurada de 600 ms antes da remoção da entidade. O sistema de spawn, perseguição simples e combate básico já existe. Outras espécies poderão ter animações próprias ou usar imagens estáticas.
- Boss: catálogo vazio preparado; entidades, IA, habilidades e renderização 8-way ainda não implementados.
- Bestiário: galeria HTML com host de posicionamento separado do componente de galeria, grade responsiva, botão global inferior para alternar Monstros/Boss ou voltar da carta, X global para fechar, carta integral do Slime e rotação frente/verso no mesmo painel; descoberta e persistência ainda pendentes. Outras dez imagens permanecem arquivadas e fora do catálogo.
- Raios atuais preservados: ataque 2 m, perseguição 10 m, ocioso 30 m, ativação 50 m.
- Processo obrigatório para qualquer espécie nova: [PROCESSO_ADICIONAR_MONSTRO.md](PROCESSO_ADICIONAR_MONSTRO.md).
- Detalhes e contratos: [Arquitetura de monstros e Boss](ARQUITETURA_MONSTROS_E_BOSSES.md).

## Documentos relacionados

- [Processo oficial para adicionar um monstro](PROCESSO_ADICIONAR_MONSTRO.md) — sequência obrigatória de asset, catálogo, `bestiary.cardAsset`, dados reais, testes e validação.
- [Arquitetura de monstros e Boss](ARQUITETURA_MONSTROS_E_BOSSES.md) — contratos de conteúdo, status, atividade, IA, assets e bestiário.
- [Arquitetura de cartas HTML](ARQUITETURA_CARTAS_HTML.md) — apresentação compartilhada e integridade das cartas.
- [Arquitetura do mundo por ilhas](ARQUITETURA_DO_MUNDO_POR_ILHAS.md) — decisão e plano de transição entre ilhas.
- [Sistema de skins](SISTEMA_DE_SKINS.md) — contrato de atlas e seleção.
- [Plano de arquitetura e desenvolvimento](PLANO_ARQUITETURA_E_DESENVOLVIMENTO.txt) — princípios técnicos, sem duplicar o estado atual.
- [Processo obrigatório de atualização](PROCESSO_OBRIGATORIO_DE_ATUALIZACAO.md) — versionamento, auditoria e publicação.
- [Changelog](CHANGELOG.md) — marcos históricos consolidados.
