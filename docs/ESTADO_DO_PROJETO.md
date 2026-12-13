# Estado atual do projeto

**Projeto:** Conquistador de Waifu's  
**Repositório:** [BrazucaGameplay/Colecionador](https://github.com/BrazucaGameplay/Colecionador)  
**Publicação:** versão e integridade SHA-256 são confirmadas pelo workflow `Deploy` associado ao SHA exato; consultar a execução mais recente para identificar a versão efetivamente publicada.  
**Última versão confirmada no Android:** 2.27.0 (02/12/2026)  
**Última alteração registrada:** 2.39.21 (recalibração do ataque dos monstros comuns para combate em hordas)  
**Atualizado em:** 13/12/2026 — versão 2.39.24 corrige a aplicação de Poder da Habilidade no dano periódico de alvo único e sincroniza as descrições das passivas; versão 2.39.23 rebalanceia habilidades ativas e passivas das oito waifus; versão 2.39.22 reduz o crescimento de defesa dos monstros comuns para 1% por nível, preservando vida em 5%, ataque comum em 1% e crescimento dos Bosses em 5%; versão 2.39.21 define os atributos iniciais do jogador, a progressão de XP e 100 EXP para Slime nível 1; versão 2.39.13 centraliza a progressão de intimidade em cinco categorias; versão 2.39.12 ajusta o uso imediato e contínuo dos presentes na Casa → Intimidade; versão 2.39.10 reorganiza a Casa → Intimidade em áreas de carta/progresso, bônus/efeitos e presentes; versão 2.39.9 integra o Colar de Diamantes como drop garantido de todos os Bosses e presente de 10 EXP de intimidade; todas as cinco espécies cadastradas concedem Rosa com 30% de chance; versão 2.39.8 organiza os assets de itens, substitui o emoji da rosa pela arte WebP e ajusta a grade do inventário e o painel de presentes; versão 2.39.7 posiciona os rótulos pelo limite visível real dos sprites; versão 2.39.5 unifica o posicionamento e a identificação visual de monstros e Bosses; versão 2.39.4 corrige a apresentação dos níveis de monstros e Bosses no mapa; versão 2.39.2 exibe o nível dos monstros acima dos sprites e ao lado do nome dos Bosses no mapa; versão 2.39.1 preenche XP-base e níveis de todos os monstros e Bosses; versão 2.39.0 implementa níveis dinâmicos de monstros e XP proporcional ao nível; versão 2.38.4 corrige a estrutura de habilidades e efeitos; versão 2.38.3 corrige a documentação técnica do sistema de habilidades, passivas e combate; versão 2.38.2 atualiza a caracterização das oito waifus e remove o parâmetro obsoleto `allowDormant`; versão 2.38.1 amplia em 50% a animação do Pilar de Gelo e adiciona seu ícone ao slot; versão 2.38.0 integra Pilar de Gelo, Resistência Glacial, Força Glacial e Vitalidade Invernal à Thea; versão 2.37.1 simplifica as descrições de Yuki e Diana, removendo referências à protagonista e elementos de história; versão 2.37.0 integra as habilidades de Diana; versão 2.36.0 integra Mordida Congelante (12 de dano, lentidão de 25% por 2 s, 12 de energia e recarga de 10 s), Instinto Invernal (+5% de velocidade de movimento) e Pelagem Espessa (+3 de defesa) à Yuki; versão 2.35.136 cadastra Yuki (Comum), Diana (Incomum) e Thea (Raro), integrando seus drops e a categoria Waifus do Bestiário; versão 2.35.135 amplia a colisão dos quatro pinheiros nevados para cobrir a maior parte da projeção visual; versão 2.35.134 ajusta a geometria física inicial dos pinheiros; versão 2.35.133 alinha a colisão dos cinco arbustos à área visual completa, explicita os raios físicos das demais estruturas e remove o aumento global temporário do raio do jogador; os poços de gelo continuam caminháveis; versão 2.35.132 amplia as áreas físicas dos cinco arbustos secos e aumenta o raio de ocupação do jogador para impedir que atravesse a vegetação, mantendo os poços de gelo caminháveis; versão 2.35.131 amplia as áreas de colisão das estruturas da Ilha Glacial em 50% e adiciona colisões aos cinco arbustos secos; a versão 2.35.130 inicializa o renderer do Lobo Invernal pela textura direcional existente, preserva a escala visual 3× e permite aplicar dano a monstros vivos mesmo quando a IA está em modo dormant; a versão 2.35.129 remove uma posição vazia entre as zonas de spawn da Ilha Glacial, evitando erro durante a criação do MonsterManager; a seleção da ilha volta a respeitar o destino salvo/selecionado, mantendo a Ilha 1 como destino padrão de novos jogos. A versão 2.35.128 havia definido temporariamente a Ilha 1 como destino de inicialização; a versão 2.35.127 incorpora os dois assets da HUD ao carregamento principal, eliminando a etapa de carregamento independente após a montagem do mundo; falhas em assets obrigatórios agora são informadas sem deixar a inicialização silenciosamente incompleta; a versão 2.35.126 triplica a escala do Lobo Invernal e unifica o surgimento dos Gigantes de Gelo em uma área aleatória por toda a ilha; a versão 2.35.125 corrige a ancoragem visual e a distribuição aleatória do Lobo Invernal; a versão 2.35.124 integra o Lobo Invernal à Ilha Glacial; a versão 2.35.123 prepara suas pastas de assets; a versão 2.35.122 remove a decoração animada de esqueleto rejeitada e restaura o layout anterior da Ilha Glacial; as versões 2.35.118 a 2.35.121 registram historicamente a inclusão e os ajustes revertidos; a versão 2.35.117 substitui a carta do Boss Gigante de Gelo Ancião pelo arquivo `gigante_de_gelo_anciao.webp` e remove a imagem antiga do repositório. A versão 2.35.116 integrou a carta WebP ao Bestiário e ao validador de assets. A versão 2.35.115 aproxima o nome e a barra de vida do limite superior do sprite, sem alterar escala, colisão ou combate. A versão 2.35.114 remove avisos redundantes de validação Android. A versão 2.35.113 reconstrói as regras normativas do agente. A versão 2.35.112 renomeia a espécie comum Golem de Gelo para Gigante de Gelo, preservando o ID técnico `ice-golem`, as animações, zonas de spawn e o Boss Gigante de Gelo Ancião. A versão 2.35.111 amplia a detecção automática de alvos do jogador de 5 m (375 unidades) para 10 m (750 unidades) de 5 m (375 unidades) para 10 m (750 unidades), sem alterar o alcance de ataque de 2 m nem a perseguição dos monstros de 20 m. A versão 2.35.110 define velocidade-base de 180 u/s para monstros e 200 u/s para Bosses, preservando multiplicadores individuais. A versão 2.35.109 corrige duas vírgulas ausentes na configuração das animações de monstros, que impediam o build. A versão 2.35.108 duplica a escala visual do Gigante de Gelo Ancião e aplica multiplicador global de 1,5× ao FPS das animações de sprites do jogo. Ataques e mortes animados têm suas janelas visuais sincronizadas com a nova velocidade. A versão 2.35.107 corrige a escala dos spritesheets do Golem de Gelo, calculando a caixa visual pelo quadro 128 × 128. A versão 2.35.106 posiciona o nome e a barra de vida do Boss em relação ao limite superior real do sprite, mantendo o HUD ancorado durante o movimento. A versão 2.35.105 corrige a chave duplicada no workflow de publicação. A versão 2.35.104 remove o mapeamento antigo de quatro direções do Golem de Gelo e integra quatro spritesheets WebP independentes de 128 × 128 px por quadro, com oito direções e transparência alfa. A versão 2.35.101 alinha as expectativas dos testes à ordem real do catálogo e confirma que cartas de monstros não recebem inscrições HTML duplicadas sobre a arte. A versão 2.35.100 corrige o ajuste do ponto inicial do A* para não atravessar cantos bloqueados ao procurar uma célula caminhável e restaura a escala 6× aprovada do Sentinela Caído. A versão 2.35.99 remove o limite de zona de surgimento durante perseguição, torna os poços da Ilha 4 decoração de chão sem colisão, usa o evento nativo UNLOCKED do Phaser para iniciar áudio após interação e habilita testes Node/Playwright em cada push para main. A versão 2.35.98 corrige a expressão de caminho do validador de sprites e permite validar estados estáticos que compartilham a spritesheet de caminhada. A versão 2.35.97 corrige o validador de sprites de monstros para reconhecer estados estáticos que reutilizam uma spritesheet já declarada, validando origem, dimensões, quantidade de quadros e linhas direcionais. A versão 2.35.96 corrige os documentos de arquitetura de monstros/Bosses e movimento/combate com a implementação atual, corrigindo espécies, limites, ordem de simulação e regras de navegação/animação. A versão 2.35.94 centraliza a limpeza após falhas de carregamento da ilha, montagem do mundo ou inicialização dos sistemas de gameplay; impede flush de progresso incompleto e torna o shutdown idempotente. A versão 2.35.93 adiciona cache de caminhabilidade por raio com invalidação por alterações de terreno/obstáculos, reduz o custo da reconstrução de rotas e elimina alocações temporárias no deslizamento por eixo; a grade de bloqueio não consultada deixou de ser reconstruída. A versão 2.35.92 impede surgimento sobreposto entre espécies de zonas coincidentes e aplica separação espacial aos monstros em perseguição, preservando a navegação e as zonas de spawn. A versão 2.35.91 protege a animação terminal de morte contra substituição por repouso/caminhada, evita que dano não letal interrompa a locomoção, atualiza a orientação de monstros e protagonista durante combate e mantém a duração configurada da animação de ataque independente do cooldown. A versão 2.35.90 estabiliza as transições combate/perseguição com buffer de saída de 24 unidades, alinha a validação do A* à área real de colisão, limita o recálculo de rotas a 400 ms e deslocamentos acumulados de 48 unidades, reexecuta buscas falhas após 500 ms e mantém a animação de caminhada durante o consumo de pontos da rota. A versão 2.35.75 atualiza as cartas WebP de Slime, Orc, Goblin e Golem de Gelo, remove a inscrição HTML das cartas de monstros e preserva a apresentação das waifus. A versão 2.35.72 cadastra o Gigante de Gelo Ancião na Ilha 4, com ponto sorteado em área caminhável, repouso estático sul, corrida e combate direcionais e morte sul. Personagem, nome e barra de vida usam escala 2×. Carta, habilidades, drops e XP permanecem pendentes. A versão 2.35.70 integra a animação de morte do Golem de Gelo, eleva sua vida máxima para 600 e a população máxima da zona para 40; o usuário informou teste e validação no Android. A carta original continua pendente e não há drops nem recompensa de experiência configurados. A versão 2.35.69 corrige o validador de atlas direcionais; a versão 2.35.68 cadastrou a espécie e integrou repouso, caminhada e ataque. A versão 2.35.66 havia preparado a pasta antes da confirmação da espécie. A versão 2.35.65 fixa minimatch em 11.0.10 por override, corrigindo a dependência transitiva usada por glob e removendo a versão 11.0.9 vulnerável do lockfile. A versão 2.35.64 aplica as 30 coordenadas fornecidas para as estruturas e o portal da Ilha Glacial. A versão 2.35.63 disponibiliza o editor temporário de posicionamento exclusivamente na Ilha Glacial (Ilha 4), com seleção e arraste das estruturas e do portal, rascunho local e cópia das coordenadas por ID. A versão 2.35.61 amplia o portal animado em 2,5× e os cinco poços de gelo em 2×, ajustando suas colisões proporcionalmente. A versão 2.35.59 mantém o mundo 6000 × 8400, com 2400 unidades de oceano ao norte; o terreno original 6000 × 6000 permanece em Y=2400, e a Dungeon ocupa a faixa oceânica superior. Posições salvas antigas da Ilha 4 recebem migração única.   execução 2.34.18 (commit `ad588e5`) confirmou 325/325 testes Node, 6/6 testes Playwright, auditoria, build, validações de sprites/assets e publicação íntegra; `WaifuCollectionStore` centraliza os registros individuais por `instanceId`; `AbilityRuntime` controla slots, alvos, custo de energia e recarga; os efeitos ativos usam handlers registrados. O Decreto da Ruína da Hécathria causa 3 de dano por segundo durante 8 segundos em área de 450 unidades, com recarga de 10 segundos; a cada tique reavalia os inimigos vivos no raio: quem entra recebe os próximos tiques e quem sai deixa de receber dano. Usa o runtime periódico genérico e o halo rúnico dourado Protective Blessing em loop, centrado e acompanhando a protagonista durante os 8 segundos. Marca da Condenação concede +1 de dano contra alvos afetados pelo efeito. A lógica exclusiva de marcas, acúmulos e explosão foi removida. A Casa apresenta o dano contínuo do Decreto da Ruína a partir de `damagePerTick`/`tickIntervalMs`, incluindo raio, duração, recarga e energia; passivas declaradas por `modifiers` exibem seus modificadores condicionais sem recorrer a atributos inexistentes. A Jaula apresenta a descrição narrativa da Hécathria e os efeitos das passivas que não modificam atributos diretos. O Bestiário de monstros, Boss e waifus exibe descrições enciclopédicas separadas dos valores de combate; a galeria de waifus ativa explicitamente esse modo de apresentação. O sistema de números de dano exibe o dano efetivamente aplicado sobre jogador, monstros e Bosses; o texto foi ampliado de 28 px para 56 px, com contorno proporcional de 12 px. O renderer do Orc interpreta corretamente os quatro spritesheets 4-way: alerta/parado, corrida, ataque e morte, usando as quatro linhas direcionais da textura correspondente. A escala de mundo é de 75 unidades por metro; o alcance do jogador permanece em 2 metros (150 unidades), e o Goblin ataca a até 10 metros (750 unidades). O ataque do Goblin lança uma adaga vetorial desenhada pelo Phaser, que gira em direção ao jogador e é removida ao concluir o voo. Globina está cadastrada como waifu Comum: Adaga Envenenada (8 de dano inicial e 2/s por 3 s; recarga 12 s; custo 12 energia), Precisão Goblin (+4 penetração) e Agilidade Sombria (+10% velocidade de movimento); sua carta JPEG 2:3 é validada sem conversão e pode cair do Goblin com 20% de chance. A terceira ilha (`island-03`, Nova Ilha) usa dois terrenos WebP RGBA: a área principal original e a extensão norte `ilha3_parte2.webp`, conectada pela passagem estreita. O mundo tem 3.072 × 4.472 unidades; o terreno principal e suas 15 estruturas decorativas mantêm escala e posições relativas, com deslocamento vertical de 1.400 unidades para abrir espaço à extensão. A navegação combina as máscaras alfa dos dois terrenos, e a posição salva antiga da Ilha 3 é migrada uma única vez. A planta de mandíbulas foi removida da configuração e do carregamento. Todas as instâncias decorativas usam alturas visuais individuais entre 200 e 380 unidades para variar a escala. O portal de pedra usa a mesma escala visual configurada para o portal da Ilha 2. O portal de pedra está carregado e configurado como ponto de interação para abrir o seletor de destinos; o acesso ao seletor também está disponível pelo menu principal. Áudio regional próprio continua pendente.

## Drops e presentes

- **Rosa:** todas as cinco espécies de monstros cadastradas (Slime, Orc, Goblin, Lobo Invernal e Gigante de Gelo) têm 30% de chance de conceder uma Rosa por morte.
- **Colar de Diamantes:** todo Boss derrotado concede 1 Colar (100% de chance). O item é empilhável, persistido no inventário e concede 10 EXP de intimidade quando usado como presente.
- **Casa:** os dois presentes aparecem com suas artes, quantidades e ganho de EXP individual.

## Ilha Glacial

- **Carta integrada:** arte WebP do Boss Gigante de Gelo Ancião cadastrada no Bestiário e exibida na galeria de Bosses. O arquivo original `gigante_de_gelo_anciao.webp` é usado sem conversão ou edição; o nome oficial do catálogo permanece “Gigante de Gelo Ancião”.
- **Ajustado:** escala visual do Gigante de Gelo Ancião duplicada; sombra e posicionamento do HUD acompanham o tamanho. O nome fica a 24 unidades e a barra de vida a 8 unidades do limite superior calculado do sprite, mantendo 16 unidades entre a base do nome e o início da barra. Colisão preservada.
- **Animações:** FPS de todas as animações de sprites multiplicado por 1,5, incluindo protagonista, monstros, Bosses, efeitos de habilidades e portais.

- **Implementado:** mundo 6000 × 8400, terreno 6000 × 6000 em Y=2400, Dungeon na faixa oceânica norte e 29 estruturas independentes.
- **Implementado:** cinco poços de gelo com altura visual de 460 unidades, sem colisão e renderizados na camada de chão, abaixo do jogador e dos monstros.
- **Corrigido na 2.35.135:** os quatro pinheiros nevados usam elipses que cobrem 96% da altura visual em largura e 84% em altura, ancoradas na base; posições, escala e caminhos permanecem inalterados.
- **Corrigido na 2.35.131:** colisões das estruturas ampliadas em 50%; os cinco arbustos secos também bloqueiam a passagem. Os poços de gelo continuam sem colisão.
- **Implementado:** portal de retorno com spritesheet de nove quadros e interação para abrir a seleção de ilhas.
- **Implementado:** Gigante de Gelo com zona de spawn e perseguição baseada no raio de IA, sem confinamento à zona de surgimento.
- **Integrado no código:** repouso, caminhada, combate e morte do Gigante de Gelo em folhas próprias 8 × 8, quadros 128 × 128 px e oito direções; a escala é aplicada diretamente ao quadro, sem ser recalculada usando o atlas completo.
- **Corrigido na 2.35.129:** as zonas de spawn do Gigante de Gelo e do Lobo Invernal são entradas contíguas válidas; a posição vazia que interrompia o primeiro ciclo do MonsterSpawner foi removida. A inicialização respeita a ilha salva/selecionada, com Ilha 1 como fallback para novos jogos.
- **Implementado na 2.35.126:** Lobo Invernal com escala visual 3×, mantendo ancoragem e colisão; seus 30 indivíduos continuam surgindo em posições aleatórias caminháveis pela Ilha Glacial. Os Gigantes de Gelo deixam as oito zonas fixas e passam a usar uma área ampla única, com até 40 indivíduos, posições aleatórias caminháveis por toda a ilha e respawn de 15 segundos. A configuração anterior do Lobo e as animações do Gigante permanecem preservadas.
- **Carregamento na 2.35.127:** os assets de menu e moldura da HUD agora são carregados junto aos recursos principais antes da inicialização da cena de jogo; a cena GameUI não inicia um segundo carregador independente. Falhas de download de assets obrigatórios são reportadas no painel de carregamento.
- **Pendente:** revisão visual de passagens, escala, animações e desempenho no Android; áudio regional exclusivo ainda não cadastrado.

> Este documento descreve somente o estado atual. Decisões e marcos históricos ficam nos documentos especializados e em [CHANGELOG.md](CHANGELOG.md).
## Classificação das cartas

- **Implementado no catálogo e combate:** raridades Comum, Incomum, Raro, Épico e Lendário; qualidades de waifu Plebeia, Nobre, Dama, Princesa e Rainha. Raridade é fixa por carta; qualidade é sorteada por aquisição. D/C/B/A/S identificam as qualidades Plebeia, Nobre, Dama, Princesa e Rainha. Os multiplicadores 100%, 110%, 112%, 115% e 120% são aplicados aos valores-base das habilidades ativas e passivas na execução do combate; bônus de intimidade é somado separadamente e a raridade não altera os valores.
- **Implementado:** Slime, Globina e Yuki estão como Comum; Orca e Diana como Incomum; Thea como Raro; Azrathia como Épico; Hécathria como Lendário; Donzela Slime como waifu Comum.
- **Implementado:** cartas de monstros e Boss são exibidas sem molduras CSS ou caixas retangulares externas. As cartas de monstros usam as artes WebP integrais, com nome incorporado à própria imagem e sem inscrição HTML sobreposta. A raridade permanece definida no catálogo. Waifus mantêm suas inscrições e camadas específicas.

## 1. Produto e plataforma

- **Implementado:** RPG de ação 2D com Phaser 4, JavaScript ES Modules e Vite.
- **Implementado no catálogo e combate:** Hécathria possui Decreto da Ruína (45 de dano/s durante 8 s em área de 450 unidades, recarga 10 s e custo 30 de energia); Pacto Infernal concede 2 de energia por golpe recebido; Marca da Condenação concede +15 de dano contra inimigos sob o Decreto; Herança Abissal concede +5 de dano por eliminação, até +25, durante 6 s. Dano periódico também escala com Poder da Habilidade.
- **Implementado:** aplicação web/PWA configurada para GitHub Pages.
- **Implementado, aguardando validação final no Android:** o canvas mantém o buffer físico limitado a DPR 2, enquanto gameplay, HUD e gestos usam coordenadas lógicas em pixels CSS. `CameraController` concentra a tradução entre o viewport físico exigido pelo renderizador Phaser e a API lógica entregue à entrada; a câmera de tela ancora o zoom no canto superior esquerdo, sem compensação manual de scroll. `CanvasResolutionController` é o único proprietário dos eventos de redimensionamento e publica dimensões lógicas e proporção física para as cenas. Em DPR 2, o custo de preenchimento do canvas pode chegar a aproximadamente quatro vezes o número de pixels.
- **Parcial:** Capacitor 8 está declarado e preparado para empacotamento Android.
- **Validado pelo usuário no Android:** versão 2.27.0, incluindo a interação da estátua da Ilha 2 (02/12/2026).  
- **Pendente:** geração/validação de APK instalável e publicação na Google Play.

## 2. Mundo e conteúdo

- **Implementado:** quatro ilhas selecionáveis: Floresta dos Novatos (`island-01`, 4096 × 4096), Cordilheira Nefasta (`island-02`, 3072 × 3072), Nova Ilha (`island-03`, mundo 3072 × 4472) e Ilha Glacial (`island-04`, mundo 6000 × 6000). Cada uma possui configuração independente e somente a ilha ativa é carregada como terreno.
- **Implementado (2.35.52):** Ilha Glacial usa `public/assets/world/islands/island-04/terrain.webp`, WebP com alfa real de 1500 × 1500, dimensionado para o mundo 6000 × 6000. A área visual do oceano e os limites de câmera usam o centro (3000, 3000), respeitam as dimensões reais do mundo e mantêm margem oceânica de 240 unidades por lado; a área vertical considera o viewport no zoom mínimo para não expor bordas vazias. O terreno original permanece intacto, com spawn central e sem estruturas, portal, monstros, spawns ou áudio regional próprios. A navegação continua derivada do canal alfa.
- **Parcial (2.35.54):** protótipo procedural na Ilha Glacial com quatro paredes formando um recinto quadrado de 720 × 720 unidades. As paredes compartilham espessura de 56 unidades e altura visual de 66, com faces frontais extrudadas, juntas de pedra e tampos azulados com detalhes de gelo; as colisões retangulares correspondem à planta das quatro laterais. Ainda não possui portão, interior navegável validado, acabamento artístico final ou validação Android.
- **Implementado:** o Cordilheira Nefasta usa o terreno WebP RGBA enviado, com máscara caminhável derivada do alfa, spawn próprio e o asset final `portal_pedra_525.webp`. O portal está configurado em (1672, 2372), com escala visual 1,1088 (redução adicional de 25% sobre 1,4784); a aproximação usa o ponto (1672, 2572) e abre o painel de seleção de ilhas. O portal provisório desenhado por formas foi removido. O asset é carregado e liberado junto com os demais recursos exclusivos da ilha.
- **Implementado:** layout final do Cordilheira Nefasta com montanha (1616, 864), caverna (1960, 936), portal de pedra funcional (1672, 2372), portal demoníaco (464, 1369), árvore seca (669, 1188) e estátua de mago (1454, 1488), altura-alvo 941. As colisões da montanha e da caverna acompanham suas âncoras; a interação e a aproximação do portal de pedra acompanham a nova posição. O editor temporário foi removido após a aprovação das coordenadas.
- **Implementado:** sete estruturas visuais estáticas na Cordilheira: montanha rochosa (altura-alvo 1200, posição 1616/864), caverna musgosa (425, 1960/936), portal demoníaco (500, 464/1369), três árvores secas (384, em 669/1188, 2450/1550 e 1040/2130) e estátua de mago com arte HQ `estatua_hq_1024x1536.webp` (941, 1454/1488). O portal de pedra funcional é renderizado separadamente em 1672/2372, com escala visual 1,1088. Moinho, torre do mago, forja e fonte de potes continuam fora da configuração ativa.
- **Implementado na 2.35.63:** editor temporário de posicionamento exclusivo da Ilha Glacial (`island-04`), ativado por `?layoutEditor=1`. Permite selecionar e arrastar as estruturas registradas e o portal animado, copiar coordenadas por ID e manter rascunho local sem alterar o layout definitivo ou o save. O arraste da câmera continua disponível em áreas vazias; os comandos de movimento do jogador ficam bloqueados enquanto o editor está ativo. A validação visual e tátil no Android permanece pendente.
- **Histórico:** o editor foi originalmente introduzido para a Ilha 2 e depois adaptado à Nova Ilha; a implementação atual unifica os dois layouts. Permite selecionar e arrastar as 15 estruturas e o portal, copiar coordenadas por ID e manter rascunho local sem alterar o layout definitivo ou o save. Arraste da câmera em áreas vazias permanece disponível; comandos de movimento do jogador ficam bloqueados enquanto o editor está ativo. Validação visual e tátil no Android pendente.
- **Implementado:** Nova Ilha (`island-03`) usa `src/world/map-layout/island-03.js` para posicionar 15 instâncias de oito WebP decorativos 256 × 256 com transparência. Cada instância declara seu próprio `targetHeight` entre 200 e 380 unidades para variar a escala; os oito assets usados são carregados e liberados junto com a ilha ativa. As coordenadas finais das 15 estruturas foram aplicadas na versão 2.35.8; na versão 2.35.10, cada decoração recebe uma colisão retangular correspondente à área visual completa do asset renderizado, calculada a partir de `targetHeight` e da âncora inferior. A navegação testa a interseção real entre o personagem e os 15 retângulos, mantendo as colisões elípticas preexistentes nas outras ilhas. O portal de retorno está em (1621, 1671), com aproximação em (1621, 1871); ambos foram deslocados 300 unidades para a esquerda para liberar o acesso pelo lado direito.
- **Parcial:** vegetação e áudio regional próprio da Cordilheira continuam pendentes.
- **Implementado:** carregamento do mundo, colisões, profundidade, zonas de spawn e gerenciamento de monstros permanecem disponíveis conforme os dados declarados por ilha.
- **Implementado, aguardando validação funcional no Android:** Orc da Clava com quatro spritesheets direcionais integrados (alerta, corrida, ataque e morte), 8 quadros por direção e 4 direções. A ordem correta das linhas é sul/frente, oeste/perfil à esquerda, leste/perfil à direita e norte/costas. Spawn habilitado na Floresta dos Novatos (`island-01`), limitado a 20 Orcs vivos além dos até 100 Slimes, e na área principal da Nova Ilha (`island-03`), limitado a 30 Orcs vivos. A ilha isolada ao norte não possui spawn de monstros comuns. Atributos provisórios: 35 HP, ataque 8, defesa 1, velocidade-base 65, velocidade de movimento 0,85, ataque por segundo 0,8 e 45 XP. Os spritesheets foram conferidos em 3072 × 1536 px, com quadros de 384 × 384 px.
- **Experimento visual ativo:** mipmaps pausados somente nas três texturas de árvores da Floresta dos Novatos (`treeMipmapsEnabled: false`); a preparação POT, as margens estendidas e o pipeline continuam intactos. O Pântano e qualquer ilha sem essa opção preservam o comportamento anterior. A decisão de manter ou reativar mipmaps depende da comparação visual no Android.
- **Implementado:** o painel de seleção é acessado pela oca da Árvore Ancestral na ilha inicial, pelo portal no Cordilheira Nefasta e pela opção “Viajar entre ilhas” no menu principal. Destinos futuros continuam em cinza.
- **Implementado:** terreno, vegetação, somente as espécies de monstros usadas nos spawns e áudio comum/regional necessário são carregados sob demanda e liberados no shutdown. Protagonista, UI e oceano permanecem compartilhados.
- **Impacto esperado:** evita manter texturas de terrenos, vegetação, monstros e ambientes de ilhas inativas na memória. O terreno 3072 × 3072 da Cordilheira ocupa aproximadamente 36 MiB quando decodificado como textura RGBA; as cinco estruturas visuais e o portal funcional acrescentam cinco texturas WebP de uso exclusivo da Ilha 2, além dos arquivos WebP e das estruturas temporárias da máscara de navegação. FPS não deve sofrer atualização adicional por ilha inativa, pois ela não instancia entidades nem executa IA. Medição de memória/FPS e validação de toque continuam pendentes no Android.
- **Implementado:** save registra a ilha atual e a posição de retorno por ilha.
- **Implementado:** `WorldTransition` valida o destino, salva a posição da ilha atual, exibe a tela de carregamento e reinicia a cena `Game`, que libera os recursos exclusivos da ilha anterior antes de carregar a configuração ativa. A ida e o retorno entre as duas ilhas estão configurados pelo painel. **Pendente:** validação ponta a ponta no Android e medição de memória/FPS.
- **Parcial:** a persistência por ilha cobre a posição de retorno. O estado individual de conteúdo — por exemplo, monstros derrotados, baús e objetos coletados — ainda não foi implementado.

## 3. Gameplay

### Inventário e presentes (2.39.8)

- **Implementado:** os assets de itens ficam em `public/assets/items/`; a rosa é cadastrada em `src/data/items/catalog.js` com a arte `assets/items/rose.webp`. O colar de diamantes foi organizado como asset, mas permanece sem cadastro de item ou efeito de gameplay.
- **Corrigido:** inventário apresenta as pilhas em uma grade responsiva com espaço 2:3 calculado por item e quantidade sobreposta como indicador discreto. A intimidade reutiliza a mesma arte da rosa e não envolve a área de presentes em uma caixa retangular.
- **Preservado:** IDs persistidos, drops, empilhamento, consumo, experiência e progressão de intimidade não foram alterados.


### Transformação da Skin 2 (2.39.7)

- **Corrigido:** a ativação e a restauração da transformação da Donzela Slime solicitam o carregamento sob demanda dos atlas e metadados da Skin 2. Quando o carregamento termina, a reconciliação pendente aplica a aparência e confirma o estado salvo/ativo. A Skin Original permanece como aparência padrão; animações, escalas e regras de combate não foram alteradas.

### Identificação de níveis no mapa (2.39.6)

- **Implementado:** a posição dos níveis dos monstros e do HUD dos Bosses considera o limite superior efetivamente visível da arte, descontando as margens transparentes dos quadros. A medição é feita uma vez por textura, considerando todos os quadros para impedir que o rótulo oscile durante a animação, e reutilizada pelos renderizadores. O nível dos monstros permanece em 48 px e cor creme, com distância de 12 unidades de mundo; nome e nível dos Bosses permanecem em uma única linha vermelha, com a barra de vida abaixo do texto. A posição é recalculada quando a textura/estado direcional muda e quando a entidade se move. Regra compartilhada para as ilhas com monstros e Bosses; sem alterações em XP, níveis, atributos, spawn ou balanceamento.

### Níveis e experiência de monstros e Bosses (2.39.1)

- **Implementado:** todas as espécies têm XP-base: Slime 25, Orc 45, Goblin 45, Lobo Invernal 120 e Gigante de Gelo 300. Cada aparição recebe nível individual; Ilha 1 usa níveis 1–5, Ilha 3 usa 10–20 e Ilha 4 parte do nível 20 sem teto.
- **Implementado:** todos os Bosses têm nível-base e XP-base: Sentinela Caído nível 15 / XP 300, Guardião do Pântano nível 25 / XP 700 e Gigante de Gelo Ancião nível 40 / XP 1.200. Os níveis podem escalar acima da base conforme o nível do jogador, sem teto artificial.
- **Implementado:** o XP concedido é calculado ao nascer como `XP-base × nível efetivo` e entregue uma única vez na morte. Vida máxima, ataque e defesa crescem 5% por nível acima do nível 1; os demais parâmetros permanecem conforme a espécie.
- **Valores iniciais de progressão:** números preenchidos para manter todas as recompensas e encontros funcionais; podem ser ajustados posteriormente durante o balanceamento.


- **Implementado:** a estátua do mago na Ilha 2 abre a oferenda ao tocar na área de interação e se aproximar. Cada ciclo exige 20 cartas, com progresso parcial persistido entre sessões; ao completar o ciclo, concede uma Hécathria com qualidade sorteada pelas faixas S 1%, A 2%, B 3%, C 4% e D 90%, e reinicia o progresso para uma nova troca ilimitada. A qualidade é aplicada à carta real da coleção, sem ser exibida na arte de prévia. O painel mantém a carta em tamanho reduzido e separado do título, usa tipografia serifada de leitura, recompensa e progresso em níveis visuais distintos; o indicador inferior exibe somente a versão SemVer, sem hash do commit. A confirmação ocorre na Jaula após selecionar uma ou várias instâncias. Casa/equipamento são reconciliados e a gravação é imediata, com rollback em falha.


- **Implementado:** entrada por toque/destino, arraste de câmera e zoom por pinça; não há joystick virtual.
- **Implementado na `main`:** simulação central de passo fixo, motor de movimento compartilhado, navegação A*, direção/resolução de combate e IA de monstros.
- **Implementado:** Slime como espécie registrada e primeira entrada do bestiário, usando exclusivamente `assets/cards/monsters/slime/slime.jpg`; drop da carta Donzela Slime (20%) e drop independente da Rosa (30%), com coleção e inventário persistentes. A arte da Donzela Slime já incorpora a moldura fixa da personagem; cada aquisição sorteia somente qualidade Plebeia, Nobre, Dama, Princesa ou Rainha (IDs internos D/C/B/A/S).
- **Implementado:** Orc da Clava cadastrado na categoria Monstros do Bestiário usando `assets/cards/monsters/orc/orc.jpg`. A carta utiliza o asset final `orc.jpg`. A carta está vinculada à definição de Orc já existente, preservando spawn, atributos e comportamento de combate.
- **Implementado (2.35.90):** Golem de Gelo com repouso, caminhada, ataque e morte em WebP; as direções cardinais usam sul/frente na linha 0, leste na 2, norte/costas na 4 e oeste na 6; o repouso usa o primeiro quadro da linha correspondente da folha de caminhada. A perseguição permanece limitada a 20 metros, com buffer de 24 unidades para sair do combate. O A* e o movimento validam a mesma área de colisão; rotas móveis são atualizadas a cada 400 ms quando o alvo se desloca 48 unidades, com nova tentativa após 500 ms de falha. A validação visual final permanece pendente no Android. Vida máxima 600 e população máxima de 40 na zona da Ilha Glacial. O usuário confirmou teste e validação no Android após a integração inicial. A carta original permanece pendente (cardAsset: null); XP e drops não estão configurados.
- **Implementado:** equipamento de até três cartas, sem duplicar espécie nos espaços.
- **Implementado:** Casa com doze espaços disponíveis desde o início; cada posição referencia uma instância individual da coleção, permite cópias distintas da mesma waifu, substituição e reorganização, sem duplicar ou remover a carta da coleção. Na seleção para adicionar, cópias visualmente idênticas (mesma waifu, qualidade, nível e intimidade) são agrupadas em pilhas com quantidade; cada toque adiciona uma unidade e mantém as demais na pilha. A tela de detalhes da Casa é somente leitura: consulta catálogo, qualidade e intimidade da instância para apresentar descrições e valores declarados, sem aplicar efeitos nem alterar atributos do jogador, equipamento, combate ou save.
- **Implementado:** cada carta usa arte final com moldura fixa incorporada, qualidade individual por aquisição e inscrição visual na faixa bronze com nome e nível de intimidade; a qualidade Rainha da Slime exibe “Rainha Slime”. A intimidade é o único nível da carta e é lida do progresso individual da instância. Os valores-base das habilidades e passivas recebem o multiplicador da qualidade (D 100%, C 110%, B 112%, A 115%, S 120%); o bônus de intimidade é aplicado separadamente. Ambos os cálculos alimentam os valores efetivos do combate. Cada carta também possui uma habilidade ativa, até cinco passivas e uma skin. As habilidades ativas equipadas são acionadas automaticamente com prioridade sobre o autoataque ao selecionar um alvo de combate, respeitando recarga e energia; os botões da HUD continuam permitindo acionamento manual. O projétil visual da Gosma Azul usa raio de 14 unidades. Donzela Slime concede Gosma Azul (300 de dano, custo de 10 de energia e recarga de 10 segundos), passivas Vitalidade Gelatinosa (+150 vida máxima) e Defesa Natural (+15 defesa), e Skin 2 alternável. A habilidade não dispara nem inicia recarga sem energia suficiente.
- **Implementado:** Skin 1 como aparência padrão; sua animação de combate é exibida a 160% da escala-base. Skin 2 como forma derivada do estado ativo da habilidade. Desequipar a carta encerra a forma após a Skin 1 ser aplicada.
- **Implementado:** Bestiário com categorias Monstros, Boss e Waifus; galeria reutiliza o layout vertical compartilhado das interfaces de cartas, centraliza as cartas disponíveis e preserva a proporção 2:3. O verso das cartas apresenta descrições gerais e textos enciclopédicos das habilidades e passivas, sem expor atributos, valores de balanceamento, custos, alcance, duração ou recarga aplicados no combate. Os textos enciclopédicos são independentes das descrições operacionais dos catálogos. Azrathia está cadastrada na categoria Waifus usando `azrathia.webp`, com raridade fixa Épico (É), descrição geral própria e quatro habilidades inspiradas no Sentinela Caído: Ruptura Sísmica, Couraça do Sentinela, Fúria Ancestral e Resistência Colossal. Orca está cadastrada na categoria Waifus com a arte original `ogra.webp`, raridade fixa Incomum e descrição geral própria. Concede Regeneração Orca (cura 90 de vida por segundo durante 3 segundos, total de 270, recarga de 15 segundos, sem custo de energia), com ícone próprio e efeito visual dourado discreto de 16 quadros reproduzido sobre a protagonista; Regeneração Brutal (+1,5 de regeneração de vida por segundo, aplicada pela regeneração normal fora de combate) e Vitalidade Colossal (+150 de vida máxima). Não possui skin cadastrada.  O retorno interno é feito pela navegação de categorias e pelo botão Voltar restaurado. A enciclopédia de waifus consulta o catálogo completo. Yuki (Comum) está integrada com Mordida Congelante (260 de dano, lentidão de 25% por 2 s, recarga de 10 s e custo de 12 de energia), Instinto Invernal (+10% de velocidade de movimento) e Pelagem Espessa (+12 de defesa). Diana (Incomum), obtida pelo drop do Gigante de Gelo, está integrada com Golpe Esmagador (380 de dano a um alvo, sem custo de energia e recarga de 10 s), Força Colossal (+20 de ataque) e Pele Resistente (+15 de defesa). Thea (Raro) está integrada com Pilar de Gelo (420 de dano, conjuração de 800 ms, recarga de 12 s e custo de 18 de energia), com animação ampliada para 330 × 390 unidades; Resistência Glacial reduz em 15 o dano recebido das espécies Lobo Invernal, Gigante de Gelo e Gigante de Gelo Ancião, com mínimo de 1; Força Glacial concede +20 de ataque e Vitalidade Invernal +150 de vida máxima. **Parcial:** descoberta e histórico persistente de encontros ainda não estão completos.
- **Implementado:** agregação e aplicação de passivas flat/percentuais, com escalonamento por qualidade e intimidade; Donzela Slime concede +150 de vida máxima e +15 de defesa; Orca concede +5 de regeneração de vida/s e +200 de vida máxima; Azrathia concede +20 de defesa, +15% de velocidade de ataque e +200 de vida máxima; Globina concede +20 de penetração e +10% de movimento; Yuki +10% de movimento e +12 de defesa; Diana +20 de ataque e +15 de defesa; Thea reduz em 15 o dano recebido de criaturas de gelo, além de +20 de ataque e +150 de vida máxima; Hécathria concede +2 de energia por golpe recebido, +15 de dano contra alvos sob o Decreto e +5 de dano por eliminação, até +25.
- **Implementado:** Ruptura Sísmica, habilidade ativa de Azrathia, causa 180 de dano em área de 3 m e atordoa inimigos por 1,5 s; consome 25 de energia, conjuração de 650 ms e recarga de 12 s. O dano escala com qualidade, intimidade (+5% do valor-base por nível acima do primeiro) e Poder da Habilidade. O atordoamento interrompe movimento, ataques e preparação de habilidades de monstros/Bosses.
- **Implementado:** Rosa como presente consumível; cada unidade concedida a uma waifu na Casa adiciona 1 EXP de intimidade à instância selecionada. A intimidade é o nível único da carta. Inventário lista somente itens possuídos; a lista mostra apenas o ícone e a quantidade, e a seleção abre descrição e botão de uso para escolher a waifu da Casa. A intimidade progride por presentes; não existe mecânica de interação.
- **Implementado:** drop de Azrathia pelo Sentinela Caído, Orca pelo Orc, Yuki pelo Lobo Invernal, Diana pelo Gigante de Gelo e Thea pelo Boss Gigante de Gelo Ancião; cada carta possui chance de 20% e sorteia qualidade individual pelos pesos Rainha 1%, Princesa 2%, Dama 3%, Nobre 4% e Plebeia 90%. Cada aquisição registra a origem correspondente.
- **Implementado:** Boss Sentinela Caído na Ilha 2 com Impacto Sísmico (raio 3 m, preparação de 2 s, stun de 3 s e recarga de 8 s), indicador circular vermelho, e Fúria (+50% de velocidade de ataque abaixo de 40% de vida). **Implementado na versão 2.35.24:** Guardião da Floresta na ilha isolada ao norte da Nova Ilha, com 400 de vida, demais atributos em 1 e ataque básico; usa repouso estático 128 × 128, corrida de 8 quadros em quatro direções e combate de 8 quadros somente para sul. Respawn próprio de 10 segundos. No mapa, o renderer apresenta o nome Sentinela Caído em fonte de 32 px e uma barra de HP de 220 × 18 unidades logo abaixo, com contorno reforçado; a escala ampliada prioriza a leitura em enquadramentos distantes e ambos acompanham o Boss, atualizam a vida e somem junto com a entidade fora da câmera. Durante o stun do protagonista, o renderer mantém a animação Parado; não há animação exclusiva de atordoamento nos assets/catálogo atuais. Validação visual no Android desta HUD pendente.
- **Planejado:** outros presentes, evolução adicional das waifus, definição/balanceamento dos efeitos passivos das demais cartas e outras espécies.

## 4. Áudio

- **Implementado:** `AudioManager` e `AudioSettings` centralizam reprodução, volumes independentes e persistência em `localStorage`.
- **Implementado:** o desbloqueio usa o fluxo nativo do Phaser Sound Manager. Enquanto `sound.locked` estiver ativo, loops regionais e efeitos contínuos ficam pendentes; o evento `UNLOCKED` inicia os sons solicitados. O navegador exige uma interação do usuário antes de permitir áudio audível; não se tenta contornar essa política.
- **Implementado:** catálogo central em `src/data/audio/` e carregamento sob demanda. O ambiente regional roda em loop independente das trilhas de combate; trilhas de Boss e combate podem tocar em camada separada.
- **Implementado:** painel ÁUDIO acessível pelo Menu, com controles de volume e silenciamento.
- **Implementado:** efeito em loop `player.footsteps`, usando `corrida_floresta_loop_mobile.ogg`; toca enquanto o jogador se move e para ao interromper o movimento ou morrer. O volume segue o canal de efeitos.
- **Implementado:** ambiente `floresta_ambiente_loop_6s_mobile.ogg` registrado para `island-01` e reutilizado por `island-02` por meio de entradas regionais independentes no catálogo. Ambas as regiões usam loop contínuo e volume-base 49,5% no canal Música. O ambiente permanece durante exploração, corrida, combate e abertura dos painéis HTML. Cada instância é liberada na troca de região/shutdown.

## 5. Arquitetura

- **Implementado:** Phaser 4.2.1, Vite 8.3.8, Node/npm conforme engines e lockfile, Capacitor 8.6.2.
- **Implementado:** cenas Boot, Preload, Menu, Game e GameUI.
- **Implementado:** sistemas separados para mundo, navegação, câmera, input, progressão, monstros, itens/inventário, waifus, persistência e renderização. `CameraController` expõe dimensões, zoom, scroll e conversão de ponto em coordenadas lógicas; a tradução para o viewport físico do Phaser fica isolada nessa fronteira. O redimensionamento físico é centralizado em `CanvasResolutionController`.
- **Implementado na branch `refactor/gameplay-simulation-architecture`:** `GameplaySimulation`, `GameplayCommandQueue`, `MovementIntentResolver`, `NavigationService`, `MovementEngine`, `CombatDirector`, `CombatResolver`, `MonsterAIController` e `ActorRendererSync` substituem a movimentação e o combate anteriores. O jogador não usa mais um corpo Arcade como fonte de posição; a posição lógica é a fonte única. CI aprovado; validação Android pendente.
- **Implementado:** `WaifuHouseManager` mantém doze referências `instanceId`, valida propriedade e unicidade, reconcilia referências inválidas e notifica a persistência. ItemInventoryManager valida IDs do catálogo, empilha quantidades e persiste itens; WaifuGiftManager valida e consome presentes, concede EXP à instância via WaifuIntimacyManager e reverte o consumo se a progressão falhar; Game.js apenas integra o sistema e encaminha o evento de item usado. Não existe nível separado no objeto da carta. A interface HTML possui registro central de painéis e estrutura reutilizável de moldura; a Casa usa uma grade CSS própria, isolada das regras da galeria genérica.
- **Implementado:** `AbilityRuntime` controla os slots, alvos, custo, recarga e aplicação das passivas das cartas equipadas; o adaptador da cena executa os efeitos específicos de Phaser. `WaifuAbilitySystem` agora trata exclusivamente a sincronização da skin após `syncAppearance()`; `SkinManager` valida/aplica a seleção; `CharacterSpriteRenderer` troca atlas preservando a ação corrente.
- **Parcial — núcleo unificado de habilidades:** `DamagePipeline`, `StatusSystem`, `EffectRegistry`, `TargetingResolver`, `PassiveModifierAggregator` e `AbilityRuntime` funcionam sem dependência direta de Phaser. `AbilityRuntime` controla as quatro habilidades ativas e todas as passivas. `WaifuAbilitySystem` foi reduzido à sincronização de skins; o `Game.js` ainda executa os efeitos visuais e as operações específicas de área por meio do adaptador `scene-ability`.
- **Implementado:** `CombatEventBus` e `CombatEventPipeline` centralizam eventos de dano; `DamagePipeline` aplica modificadores; `EffectScheduler` executa efeitos periódicos; `StatusSystem` gerencia estados. As oito habilidades ativas estão balanceadas na escala de referência: Slime 300; Globina 180 + 40/s por 3 s; Yuki 260; Diana 380; Orca cura 90/s por 3 s; Thea 420; Azrathia 180 em área; Hécathria 45/s por 8 s em área. Todo dano de habilidade, direto ou periódico, é multiplicado por Poder da Habilidade. Qualidade e intimidade aplicam seus multiplicadores centrais. Custos, recargas, áreas, controle e tempos de execução permanecem preservados.
- **Implementado:** `Player.baseStats` mantém atributos permanentes; `Player.stats` contém valores efetivos após passivas. Desequipar remove bônus sem alterar pontos distribuídos.
- **Implementado:** progressão por quatro atributos evolutivos (Força, Vitalidade, Agilidade e Poder Interno), separados dos dez status derivados. Os coeficientes iniciais estão configurados na fonte central de atributos. Poder da Habilidade inicia em 1.0 (100%) e multiplica o dano das habilidades ativas. Três pontos são concedidos por nível.
- **Implementado:** `CharacterSpriteAssetLoader` registra os atlas legados da Skin 1 conforme dimensões declaradas nos JSONs (128 × 128) e os atlas Grab3D da Skin 2 conforme seu contrato (384 × 384), sem misturar os formatos.
- **Implementado:** `CharacterSpriteRenderer` mantém a escala-base da Skin 1 em idle, corrida e morte e duplica a escala durante combate; a Skin 2 mantém seus fatores calibrados (50%/75%), tanto nas transições quanto no ciclo de atualização.
- **Implementado:** uma constante `DEFAULT_CHARACTER_SKIN` define a aparência básica. O catálogo da Donzela Slime declara `kind: 'form'` e apenas `skinId`.
- **Implementado:** monitoramento de exceções PostHog; autocapture, pageviews automáticos e gravação de sessões permanecem desativados.

## 6. Assets

## Golem de Gelo — preparação dos sprites (2.35.67)

- **Preparado:** pasta `public/assets/monsters/ice-golem/` com README indicando os arquivos de idle, walk e attack e os pares JSON correspondentes.
- **Recebido para caminhada:** spritesheet 2048 × 2048 px, grade 8 × 8, quadros 256 × 256 px e oito orientações.
- **Pendente:** upload dos PNGs/JSON pelo usuário; conferir suporte às oito orientações no renderer. A espécie ainda não está no catálogo e não é carregada pelo jogo.


- **Implementado:** cartas de waifu cadastradas no catálogo: Slime (`card_slime.webp`), Orca (`ogra.webp`), Azrathia (`azrathia.webp`) e Hécathria (`Hécathria.webp`), esta última obtida inicialmente pela troca de 20 cartas quaisquer na estátua da Ilha 2; Hécathria ainda não possui habilidade ativa, passivas ou skin. Azrathia possui raridade fixa Épico (É), função Tank mantida temporariamente, ícone da habilidade ativa `azrathia-seismic-impact.webp`, uma habilidade ativa e três passivas derivadas do Sentinela Caído; a descrição geral da personagem e a skin ainda não foram cadastradas.
- **Implementado:** duas skins de protagonista em `public/assets/characters/sprites/skin_01` e `skin_2`, cada uma com atlas PNG/JSON para parado, corrida, combate e morte.
- **Implementado:** Skin 1 preserva atlas legados com quadros de 128 × 128; Skin 2 usa atlas Grab3D de 4608 × 3072, com quadros de 384 × 384, oito direções e 12 quadros por direção. O carregador trata os formatos separadamente.
- **Implementado e validado anteriormente em Android:** quatro animações da Skin 2, oito direções e 12 quadros por direção; essa validação de arte/animação não substitui a validação da nova integração da habilidade.
- **Implementado:** escala da Skin 2 isolada por ID da skin; Skin 1 preserva sua escala-base sem os multiplicadores da Skin 2. Testes de regressão adicionados; validação visual final no Android ainda depende de aparelho.
- **Implementado:** retratos WebP `perfilSkin1.webp` nas duas pastas de skin.
- **Integrado:** sprites finais do Sentinela Caído em `public/assets/bosses/sentinela-caido/`: repouso estático 68×68 (uma pose compartilhada), renderizado em escala 6×, corrida com 8 quadros e combate com 16 quadros, ambos em quatro direções. O mapeamento seleciona norte/sul/leste/oeste conforme o vetor de movimento, sem inversão. O encontro está ativo a leste da Caverna de Musgo (Ilha 2), com uma instância e respawn de 10 segundos, persistido entre saídas da ilha e recargas do jogo. O Boss ativa IA ao entrar no raio de 750 unidades (10 m), persegue com a animação de corrida e usa ataque básico ao alcançar o jogador; vida máxima configurada em 400; Tenacidade 70 e os demais oito atributos continuam em 1. Validação visual/funcional no Android pendente.
- **Implementado:** terreno do Cordilheira Nefasta em `public/assets/world/islands/island-02/terrain.webp` (3072 × 3072, WebP com alfa) e terreno da Nova Ilha em `public/assets/world/islands/island-03/ilha_pantano_sem_arvores_3072x3072_q95.webp` (3072 × 3072, WebP com alfa). Ambos são carregados sob demanda e liberados ao sair da ilha; a transparência alimenta a máscara caminhável. A Nova Ilha inicia sem decoração, monstros, áudio regional ou interações próprias.
- **Implementado nesta versão:** nova carta final da Donzela Slime (`card_slime.png`), já com a moldura fixa da raridade incorporada e referenciada pelo catálogo.
- **Implementado:** os símbolos D/C/B/A/S representam exclusivamente a qualidade individual das waifus. Cartas de monstros não recebem moldura CSS adicional; raridade e qualidade permanecem como dados separados no catálogo. A moldura das waifus continua incorporada à arte final.
- **Atualizado nesta versão:** arquivo binário da nova carta final da Donzela Slime enviado pelo usuário; os símbolos de qualidade existentes foram preservados e o símbolo D foi renomeado para `simbolo_qualidade_D.webp`.

## Coleção de waifus — registro central (2.34.1)

- **Implementado:** `WaifuCollectionStore` é a fonte única dos registros individuais, indexados por `instanceId`. A intimidade passou a integrar o próprio registro da carta.
- **Implementado:** aquisições por drops de monstros e Boss entram no Store; equipamento e Casa continuam trabalhando com referências às instâncias da coleção.
- **Implementado:** `WaifuIntimacyManager` atua como fachada sobre o Store, sem manter mapa independente de progresso.
- **Implementado:** alterações no Store notificam a integração do jogo, que reconcilia habilidades e agenda a persistência.
- **Implementado:** o Store não depende do Phaser.

## 6. Interface e experiência mobile

- **Implementado:** HUD Phaser e interface HTML/CSS para Perfil, menu, coleção, bestiário e equipamento. A HUD de combate inclui três botões de habilidade vinculados aos slots equipados, agora com dimensões compactas e área de toque mínima de 44 px; o autoataque usa ícone de espada de RPG com animação, sem números ou letras; as habilidades mostram a recarga por um aro dourado que avança continuamente, sem contagem numérica. `PanelRegistry.js` centraliza moldura, rótulo acessível, classes e área útil; `PanelFrame.js` cria a estrutura comum; `GridLayout.js` normaliza as regras da grade compartilhada. As cartas de waifu exibem a arte final com moldura incorporada e somente o símbolo de qualidade na coleção, detalhe, seleção de equipamento, Casa e Perfil; monstros/Boss permanecem sem essas camadas. A grade da coleção mostra apenas as cartas, sem nomes ou retângulos externos; cartas de monstros também usam somente a moldura presente na própria arte, sem moldura CSS adicional. Botões retangulares não recebem caixas, bordas ou sombras externas. A moldura `Painel_1440x2160.webp` (1440 × 2160, proporção 2:3), exibido integralmente sem modo de mistura. A área da grade usa inset 15% 10% 16%, três colunas e linhas automáticas dimensionadas pelo conteúdo; o alinhamento começa no topo e a rolagem vertical interna permite acessar todas as cartas sem cortar a primeira fileira. Cada carta é dimensionada pela largura e preserva a proporção 2:3. Contadores de 22 px ficam abaixo de cada carta em texto simples com tipografia herdada. Os botões mantêm o nome apenas no atributo acessível `aria-label`. Jaula e Bestiário usam o mesmo componente de galeria e detalhe.
- **Implementado:** Perfil com páginas Personagem, Status e Equipamento de Cartas; seleção de carta adquirida pelo Bestiário. O Bestiário possui tela inicial com categorias Monstros, Boss e Waifus; a carta do Sentinela Caído está conectada ao Boss já ativo na Ilha 2, com descrição no verso e gesto compartilhado de virar a carta. A enciclopédia de Waifus lista o catálogo completo, independentemente das aquisições.
- **Implementado:** as inscrições HTML de nome permanecem exclusivas das cartas de waifu; as cartas de monstros exibem o nome incorporado à arte, sem sobreposição. Na Jaula, a qualidade da instância aparece antes do nome (Plebeia, Nobre, Dama, Princesa ou Rainha); a carta Slime permanece na coleção e no Bestiário, sem o prefixo “Donzela”. O nível de intimidade não é impresso na carta; sua nova apresentação será definida em alteração posterior.
- **Implementado na 2.22.2:** botões da HUD com moldura circular metálica, ícones específicos por habilidade e indicador de recarga em aro; Gosma Azul usa ícone vetorial próprio em vez do retrato da carta. Autoataque exibe somente o ícone vetorial de espadas com animação CSS, sem números ou letras; a recarga permanece no aro circular. Validação visual Android pendente.
- **Implementado na 2.32.13:** no Perfil → Equipamento de Cartas, cada carta equipada apresenta os botões `REMOVER` e `DETALHES` abaixo da arte. `DETALHES` abre uma área de largura integral com habilidade ativa e passivas, descrições legíveis e rolagem própria; `VOLTAR` retorna às três cartas. O controle da Transformação Slime permanece separado. A validação visual e tátil desta alteração no Android está pendente. **Corrigido na 2.32.14:** as três cartas passam a alinhar pelo topo; o controle adicional de habilidade não desloca verticalmente apenas a carta que o contém. Validação visual Android pendente.
- **Implementado:** o botão mantém o mesmo elemento e listener durante as atualizações periódicas da HUD; texto curto (`LIGADO`/`DESLIGADO`), estado acessível e bloqueio por morte são atualizados sem desmontá-lo.
- **Validado pelo usuário no Android:** aplicação e remoção das passivas da carta ao equipar/desequipar (aprovação comunicada em 29/11/2026).

### Arquitetura atual dos painéis

- **Implementado:** `HtmlGameUI` continua como ponto de entrada e gerenciador da camada HTML, preservando a integração com Phaser e o histórico de navegação.
- **Implementado na 2.20.29:** a seleção de cartas e o Inventário preservam seus elementos DOM entre atualizações periódicas; quantidades, seleção e estados acessíveis são atualizados somente quando mudam. Os controles do Perfil também evitam escritas redundantes. Testes automatizados cobrem a identidade dos nós durante o refresh; validação visual no Android ainda depende do aparelho.
- **Implementado:** painel Casa apresenta doze posições responsivas em três colunas, seleção de instâncias individuais, adição, retirada, substituição e movimentação/troca entre posições.
- **Implementado na interface:** ao lado do nível de intimidade nos detalhes da carta na Casa, o botão `?` abre um painel separado com duas tabelas completas de progressão: habilidade ativa e habilidades passivas, com valores nos níveis 1, 5, 10, 15 e 20.
- **Implementado:** a grade da Casa reutiliza a moldura vertical `Painel_1440x2160.webp` e a área útil visual da Jaula, com grade CSS própria e independente da galeria. Cada célula preserva proporção 2:3 e os cards ficam diretamente sobre a área interna, sem retângulos individuais de fundo/borda. A rolagem vertical é nativa, delimitada ao conteúdo, com `overscroll-behavior-y: contain`, `overflow-anchor: none`, `touch-action: pan-y` e inércia para toque.
- **Implementado:** `src/ui/core/PanelRegistry.js` é a fonte única de configuração para os seis painéis atualmente registrados: Perfil, Menu, Bestiário, Jaula, Inventário e Casa.
- **Implementado:** `src/ui/frames/PanelFrame.js` gera a estrutura visual compartilhada (arte da moldura, fechar, voltar e área de conteúdo). O conteúdo e as regras de domínio permanecem nos painéis existentes.
- **Implementado:** o painel `statue-exchange` reutiliza a moldura vertical e `createWaifuCardArt`; `StatueExchangePanel.js` e `statue-exchange.css` mantêm a apresentação da troca separada do gerenciador geral de interface.
- **Implementado:** `src/ui/layout/GridLayout.js` normaliza largura mínima, quantidade máxima de colunas e espaçamento; `CardGallery` aplica as regras à galeria compartilhada.
- **Implementado:** CSS Grid e container queries ajustam a coleção de três para duas/uma coluna quando a área interna é estreita. O arranjo de cartas não exige coordenadas individuais. No Bestiário, a grade centraliza as cartas e mantém a proporção 2:3; a seleção inicial oferece Monstros, Boss e Waifus.
- **Auditado:** removidos estilos da antiga galeria de waifus, do contador antigo e de uma classe de painel da Casa não atribuída; eliminados offsets antigos do Perfil que eram neutralizados pelo layout atual. Overrides ativos de tipografia, cores e espaçamento foram preservados.
- **Preservado:** cartas waifu são exibidas como imagens finais integrais com raridade incorporada; somente o símbolo de qualidade é uma camada HTML adicional. Nine Slice não foi aplicado.
- **Não adotado:** nenhuma dependência externa de UI foi adicionada. O layout usa recursos nativos do navegador, já compatíveis com a camada HTML atual.
- **Validado na versão 2.16.3:** `npm ci`, `npm audit --audit-level=low`, `npm test`, `npm run build`, verificações de atlas/sprites e conferência de integridade dos arquivos publicados no GitHub Pages concluídos com sucesso.
- **Validado pelo usuário no Android (29/11/2026):** Jaula e Casa; seleção e apresentação de cartas, ações da Casa e rolagem contínua da grade sem retorno espontâneo. A validação registrada corresponde ao aparelho e à configuração testados pelo usuário; outras dimensões/orientações não foram declaradas como testadas.

## 7. Build e publicação

- **Implementado:** scripts npm de teste e build Vite; workflow GitHub Actions para validação, testes, build e publicação no GitHub Pages.
- **Implementado:** cada push na `main` valida a consistência entre `package.json` e lockfile, instala dependências, executa `npm audit`, `npm test`, Playwright/Chromium, build Vite e verificações de assets no código-fonte e no `dist`; somente depois publica no GitHub Pages e confere a versão exibida e a integridade SHA-256 dos arquivos publicados.
- **Regra de confirmação:** o estado de cada atualização deve ser confirmado pelo workflow associado ao SHA exato do commit. Um commit sem execução concluída com sucesso não deve ser tratado como publicado.
- **Pendente:** build Android/APK e validação de instalação.

## 8. Privacidade e dados

- **Implementado no código:** PostHog recebe chave/host por variáveis de ambiente; autocapture, pageviews automáticos e gravação de sessões estão desativados; exceções não tratadas e rejeições de Promise são capturadas.
- **Auditoria externa:** o projeto PostHog conectado à sessão foi consultado e retornou `anonymize_ips: false`. Isso indica que o projeto não está configurado para descartar IPs dos eventos. Não foi possível confirmar que o projeto conectado é exatamente o destino configurado em `VITE_POSTHOG_KEY`, pois o segredo local não é versionado.
- **Risco pendente:** conferir o projeto associado à chave de produção e decidir/configurar o descarte de IP. Também é necessário avaliar base legal, transparência/aviso de privacidade, retenção, transferência internacional e atendimento aos direitos dos titulares. A configuração técnica isolada não comprova conformidade com a LGPD.

## 9. Próximas prioridades

1. Revisar a configuração de descarte de IP no projeto PostHog realmente usado pela produção e concluir a avaliação LGPD.
2. Gerar e validar APK antes da publicação na Google Play.
3. Completar bestiário persistente, conteúdo de monstros/Boss, presentes, evolução e definir valores de passivas para as demais cartas.
4. Planejar novas ilhas somente com assets e critérios de transição aprovados.

## Documentos relacionados

- [Arquitetura de movimentação e combate](ARQUITETURA_MOVIMENTO_COMBATE.md) — simulação central, intenções, navegação, movimento, combate e IA.

- [Arquitetura do sistema de interface](ARQUITETURA_DO_SISTEMA_DE_INTERFACE.md) — registro de painéis, molduras reutilizáveis, grades automáticas e contrato de cartas.

- [Sistema de skins](SISTEMA_DE_SKINS.md) — contratos de atlas, forma e sincronização da aparência.
- [Arquitetura do sistema de waifus](ARQUITETURA_DO_SISTEMA_DE_WAIFUS.md) — coleção, equipamento e habilidades.
- [Arquitetura de monstros e Boss](ARQUITETURA_MONSTROS_E_BOSSES.md) — contratos de conteúdo e combate.
- [Arquitetura do mundo por ilhas](ARQUITETURA_DO_MUNDO_POR_ILHAS.md) — direção de expansão.
- [Agente.md](../agente.md) — única fonte de regras e comandos operacionais.
- [Changelog](CHANGELOG.md) — histórico de alterações.

## 9. Interface e experiência mobile — Perfil

- **Implementado:** a página de status separa os quatro atributos distribuíveis dos dez status derivados. Os status derivados são agrupados em Ofensivo, Defensivo e Recursos e Mobilidade.
- **Implementado:** a página usa fluxo vertical, valores alinhados e rolagem interna para acomodar telas Android menores sem sobreposição com a moldura.
- **Mantido:** coeficientes, progressão, valores derivados e passivas não foram alterados.

## 10. Perfil — identidade visual e recursos vitais

- **Implementado:** página de Status com barras dinâmicas de Vida e Energia, valores atuais/máximos e preenchimento proporcional aos recursos do jogador.
- **Implementado:** hierarquia tipográfica serifada para títulos e valores, acabamento ornamental e divisórias discretas, preservando a moldura original e a legibilidade em telas móveis.
- **Mantido:** os quatro atributos evolutivos, dez status derivados, coeficientes e regras de progressão.

## 11. Identidade visual global da interface

- **Implementado:** paleta Ouro Real aplicada à interface HTML: ouro #F5D58A em títulos/categorias, marfim #E8DCC8 em textos, branco quente #FFF0C9 em valores, lilás #C9A7F5 em Poder da Habilidade, vermelho em Vida e azul em Energia, com divisórias em ouro envelhecido #A77A3D.
- **Implementado:** Almendra em títulos e cabeçalhos; Cormorant Garamond em textos, atributos, descrições e valores. Fontes carregadas via Google Fonts, com fallbacks serifados se o serviço estiver indisponível.
- **Mantido:** molduras, layout, regras de gameplay e cálculos.

## 12. Legibilidade das descrições e auditoria de cores

- **Implementado:** descrições gerais de cartas, habilidades, equipamentos e painéis informativos em Cormorant Garamond, 14–16 px, cor marfim #E8DCC8 e entrelinha 1.5.
- **Implementado:** descrições compactas de habilidades equipadas em 10–12 px para respeitar a largura reduzida de cada slot.
- **Verificado visualmente no Android (captura enviada):** títulos/categorias dourados #F5D58A, textos marfim, valores branco quente #FFF0C9, Poder da Habilidade lilás #C9A7F5, Vida vermelha e Energia azul.
- **Mantido:** fontes Almendra e Cormorant Garamond, layout e regras de gameplay.


## Intimidade e evolução de atributos (2.20.8)
- **Implementado:** painel de detalhes com descrição de habilidade ativa/passivas e separação entre valores-base e bônus de intimidade.
- **Implementado:** Donzela Slime recebe +1 dano, +5 vida máxima e +0,5 defesa por nível acima do nível 1. Bônus ativos no combate e nas estatísticas efetivas; nível 1 preserva os valores-base.
- **Implementado:** subir intimidade recalcula as passivas equipadas sem contaminar atributos permanentes.


## Correção da janela de detalhes da Casa (2.20.9)
- **Corrigido:** erro de compatibilidade DOM que interrompia a renderização do painel após a inserção da habilidade ativa.
- **Validado por teste:** a janela exibe habilidade, duas passivas, metadados de recarga/energia e botões de ação.


## 7. Testes automatizados

- **Última execução confirmada (2.34.18, commit `ad588e5`):** `npm test` passou com 325/325 testes, zero falhas e zero testes ignorados.
- **Playwright/Chromium:** 6/6 testes passaram, cobrindo inicialização em três viewports, controles de combate, início de combate sob CPU limitada e rolagem da Jaula.
- **Qualidade e build:** `npm audit`, build Vite, verificação da versão, âncoras dos sprites, atlas de monstros, spritesheets do protagonista e atlas Skin 02 passaram.
- **Publicação:** o workflow confirmou o deploy no GitHub Pages e verificou a versão publicada e a integridade dos arquivos pelo manifesto SHA-256.
- **Workflow:** cada push na `main` executa testes Node e Chromium antes do build e do deploy. Pull requests e execução manual continuam usando o job de validação.
- **Histórico:** execuções antigas com `failure` ou `cancelled` permanecem encerradas no histórico; não reativam testes. Somente um novo evento de workflow inicia uma execução.
- **Pendente:** validação visual e tátil no Android para mudanças de viewport, gestos, rolagem ou comportamento específico do WebView. Aprovação do CI não substitui teste no aparelho.

## 13. Política e alcance dos testes — versão 2.20.16

- **Regra permanente:** os testes cobrem a camada afetada pela mudança, não apenas a interface. A validação considera lógica de domínio, integração entre sistemas, navegador/UI, mundo/assets, persistência, build e Android real conforme o escopo.
- **Cobertura Node identificada no repositório:** há arquivos de teste dedicados a combate, atributos, input touch, câmera, monstros, ativação e drops, inventário, equipamento e Casa de waifus, intimidade, navegação/obstáculos do mundo, objetos do mundo, salvamento, bestiário, skins e estrutura de cartas, além de interface e layout.
- **Cobertura de navegador:** Playwright executa 6 smoke tests Chromium em três viewports (360×800, 390×844 e 768×1024), verificando inicialização, canvas, loading, dimensões, erros JavaScript, controles, combate e rolagem da Jaula.
- **Limite conhecido:** os smoke tests Playwright atuais não percorrem todos os painéis, botões e fluxos de gameplay; tampouco simulam integralmente uma sessão Android/WebView. A existência de testes por sistema não significa cobertura exaustiva de todas as regras e combinações.
- **Validação Android:** mudanças que afetem gestos, toque, rolagem, viewport ou comportamento específico do WebView devem permanecer marcadas como pendentes até serem verificadas no aparelho. Uma publicação bem-sucedida não equivale a aprovação manual no Android.
- **Cobertura atual:** a matriz de testes e os critérios operacionais estão centralizados em [Agente.md](../agente.md).


## Bosses — estrutura de reutilização (2.24.33)

- **Integrado na versão 2.35.24:** Guardião da Floresta cadastrado em `src/data/bosses/guardiao-da-floresta.js`, com encontro em `src/world/boss-encounters/island-03-forest-guardian.js`. O ponto de nascimento está na ilha isolada ao norte da Nova Ilha (coordenadas configuradas em 1900, 400). Os sprites originais WebP são carregados somente na Ilha 3.


- O catálogo global registra a definição do Sentinela Caído separada de suas aparições.
- O primeiro encontro está associado à caverna do Cordilheira Nefasta por IDs estáveis; permanece desabilitado até aprovação do ponto de spawn e entrega dos assets finais.
- Uma mesma definição `bossId` pode ser referenciada por vários `encounterId`, inclusive em ilhas e dungeons diferentes. Estado de derrota/respawn pertence a cada encontro.
- Contrato visual do Sentinela Caído: quatro direções; repouso estático; corrida e combate animados. O Guardião da Floresta usa quatro direções na corrida, repouso estático compartilhado e combate exclusivamente para sul. A animação de combate usa fallback para sul independentemente da direção do Boss. IA desligada fora do raio de combate.
- A estrutura de dados e seus testes estão implementados; entidade Phaser, IA, combate, spawn, renderização e validação Android ainda não estão implementados.


## Guardião da Cordilheira — combate à distância
- Ataque básico Orbe verde: nuvem de energia composta por elipses em tons variados, brilhos e partículas móveis, com rotação e pulsação durante a carga. O efeito é removido após o disparo, atordoamento, derrota ou encerramento do sistema. Projétil e dano usam os atributos existentes.
- Alcance de combate/ataque: 1.500 unidades (20 metros). Campo da Cordilheira: raio de 700 unidades e ativação até 1.500 unidades.


## Gigante de Gelo Ancião — Ilha Glacial (2.35.74)

- **Integrado no código:** Boss cadastrado no catálogo global e encontro ativo na Ilha 4, limitado a uma instância por vez.
- **Atributos:** 1.000 de vida máxima; ataque 35, defesa 25, penetração 12, velocidade de ataque 0,9, movimento 0,8, energia máxima 100, regeneração de vida 2, regeneração de energia 1 e tenacidade 80. Usa ataque corpo a corpo básico.
- **Nascimento:** posição sorteada em raio de 2.200 unidades a partir da área central da ilha; cada tentativa exige área caminhável e livre. Reaparecimento configurado para 120 segundos.
- **Animações:** quatro direções de corrida e combate, morte frontal e repouso pelo quadro inicial da corrida frontal. Cada spritesheet mede 2048 × 256 px e contém oito quadros de 256 × 256 px.
- **Pendente:** carta de Bestiário, habilidades especiais, drops/experiência e validação visual/tátil no Android.


## Casa — painel de intimidade (2.39.10)

- **Implementado:** topo com carta, nível e progresso; área central com passivas, status afetados, valores-base e bônus acumulados conforme os dados reais da carta; presentes organizados na parte inferior.
- **Implementado:** selecionar um presente revela sua descrição e o botão `USAR`; a ação não aparece antes da seleção. Nomes e quantidades usam tipografia compacta.
- **Regra de exibição:** efeitos sem coeficiente de progressão por intimidade são identificados como fixos. O painel não inventa bônus ausentes do catálogo; Hécathria apresenta os efeitos cadastrados de suas passivas sem afirmar aumentos de atributos inexistentes.


## Presentes da Casa — interação (2.39.11)

- O primeiro toque seleciona o presente e mostra `USAR` sobre o próprio item; o segundo toque no mesmo item consome uma unidade e concede sua EXP de intimidade.
- Não há descrição nem botão separado fora do item. Tocar em outro presente troca a seleção; itens sem estoque ficam desabilitados.


## Presentes da Casa — uso imediato e contínuo (2.39.12)

- Um toque consome uma unidade imediatamente. Manter pressionado repete o consumo a cada 180 ms após um intervalo inicial de 420 ms; soltar interrompe a repetição.
- A quantidade e a barra de progresso são atualizadas durante o uso. A repetição termina automaticamente quando o estoque acaba ou o painel é fechado.


## Progressão unificada de intimidade (2.39.13)

- **Implementado:** todas as habilidades ativas e passivas escalam por cinco categorias centralizadas em `src/systems/abilities/IntimacyScaling.js`: dano, cura, atributos, controle e proteção.
- **Dano e cura:** +5% do valor-base por nível acima do nível 1; aplica-se também a cada tique de dano/cura contínuos.
- **Atributos:** ataque +0,5; defesa +0,5; penetração +0,5; velocidade de ataque +1 p.p.; movimento +0,5 p.p.; vida máxima +5; energia máxima +1; regenerações +0,1; tenacidade +0,5. Ganho de energia por ativação: +0,1 por nível.
- **Controle:** duração +2% da duração-base por nível. **Proteção:** redução de dano recebido +5% do valor-base por nível.
- **Qualidade multiplica somente os valores-base; o crescimento da intimidade não recebe multiplicador de qualidade. Nível 1 preserva os valores-base.**
- Coeficientes individuais removidos do catálogo; a Casa e a tela informativa usam a configuração central.


## Balanceamento inicial do jogador e progressão (2.39.14)

- **Nível 1:** vida máxima 1.000; energia máxima 100; ataque 100; defesa 100; penetração 0; regeneração de vida 10/s. Os quatro atributos distribuíveis (Força, Vitalidade, Agilidade e Poder Interno) começam em zero.
- **Velocidades:** ataque-base 1,00 ataque/s; movimento-base 220 unidades/s, exibido na ficha como 2,93 m/s usando a escala de 75 unidades por metro.
- **Experiência:** o requisito para avançar do nível N é 1.000 × 3^(N−1): 1.000, 3.000, 9.000, 27.000…
- **Slime:** recompensa-base 100 EXP; o sistema existente continua multiplicando a recompensa pelo nível efetivo do monstro.
- **Persistência:** schema 2 migra saves anteriores preservando a proporção da vida atual diante da nova vida máxima-base; SaveManager preserva o save anterior em backup antes de persistir a migração.


## Reset global de saves (2.39.15)

- **Implementado:** na primeira inicialização da versão 2.39.15, o SaveManager apaga o save principal, o backup e os arquivos de recuperação com prefixo da chave `colecionador-save-v1` no armazenamento local do navegador/WebView.
- **Novo estado:** cria um save vazio no schema 3; nível, EXP, atributos, inventário, coleção e intimidade de waifus, equipamentos, posições de ilhas e demais dados persistidos recomeçam do padrão inicial.
- **Controle de execução:** um marcador local impede repetir o reset em cada abertura posterior.
- **Alcance:** a operação ocorre individualmente em cada dispositivo quando o jogador abre a versão publicada; não existe um banco central de saves de jogadores para apagar remotamente.
- **Irreversibilidade:** os dados locais anteriores e seus backups associados são removidos deliberadamente, conforme solicitação explícita do autor.


## Balanceamento de monstros e progressão (2.39.16)

- **Atributos do jogador mantidos:** Força +2 ataque/+1 penetração; Vitalidade +1 defesa/+10 vida máxima/+0,5 regeneração de vida/+5 energia máxima; Agilidade +1 ataque/+5% velocidade de ataque/+3% movimento; Poder Interno +0,1 poder de habilidade/+0,5 regeneração de energia. Permanecem 3 pontos distribuíveis por nível.
- **EXP de monstros:** recompensa-base × 2^(nível−1): nível 1 = 100, nível 2 = 200, nível 3 = 400, nível 4 = 800, nível 5 = 1.600 e nível 10 = 51.200 para uma base de 100. A fórmula de EXP exigida do jogador continua 1.000 × 3^(nível−1).
- **Marcos de dificuldade configurados:** Ilha 1, monstros níveis 1–5; Ilha 2, Sentinela Caído nível 10; Ilha 3, Guardião da Floresta nível 20 (Orcs comuns continuam na faixa 10–20); Ilha 4, Lobo Invernal, Gigante de Gelo e Boss nível 35.
- **Escalonamento de atributos:** ataque, defesa e vida máxima de monstros/Boss continuam crescendo 5% por nível acima do nível 1; os atributos-base foram elevados para refletir a defesa e o ataque iniciais reais do jogador.
- **Ilha 5:** ainda não existe no catálogo e não foi criada nesta alteração.


## Balanceamento do Gigante de Gelo Ancião (2.39.18)

- Removida a exigência artificial de 1.000 de vida-base do validador de assets. O validador continua conferindo os arquivos e a estrutura visual do Boss.
- Vida-base ajustada para 3.000; no encontro de nível 35, o escalonamento linear de 5% por nível produz 8.100 de vida efetiva. Para comparação, o Gigante de Gelo comum de nível 35 possui 7.020 de vida.
- Ataque efetivo do Boss no nível 35: 486; defesa efetiva: 148,5. A progressão do jogador, a fórmula de EXP e os demais atributos do Boss permanecem inalterados.



## Balanceamento geral de atributos, monstros e Bosses (2.39.19)

- **Atributos por ponto:** Força +10 ataque e +2 penetração; Vitalidade +5 defesa, +50 vida máxima, +2 regeneração de vida/s e +10 energia máxima; Agilidade +2 ataque, +0,015 ataque/s e +2% movimento; Poder Interno +0,2 poder de habilidade e +1 regeneração de energia/s.
- **Monstros comuns:** Slime 350 vida/110 ataque/45 defesa; Orc 700/145/65; Goblin 500/120/50; Lobo Invernal 1.000/125/40; Gigante de Gelo 2.800/145/65.
- **Bosses:** Sentinela Caído 2.200 vida/150 ataque/75 defesa; Guardião do Pântano 3.000/160/85; Gigante de Gelo Ancião 4.000/175/95. O escalonamento por nível existente continua aplicado.
- **Alcance:** Goblin passa de 10 m para 2 m, alinhado ao combate corpo a corpo.
- **Preservado:** velocidades de ataque dos monstros e Bosses, cooldowns, tempos e animações de ataque, habilidades, níveis e fórmula de escalonamento.


## Balanceamento de ataque e defesa dos monstros comuns (2.39.22)

- Ataque-base: Slime 125, Goblin 135, Lobo Invernal 145, Orc 155 e Gigante de Gelo 175.
- Ataque e defesa dos monstros comuns crescem 1% por nível; vida cresce 5% por nível.
- No nível 35, o multiplicador de defesa comum passa a 1,34×, em vez de 2,70×; o multiplicador de vida permanece em 2,70×.
- Contra 100 de ataque e 0 de penetração, no nível 35 a defesa das espécies comuns fica abaixo de 100 (Slime 60,3; Goblin 67; Lobo Invernal 53,6; Orc e Gigante de Gelo 87,1), permitindo dano básico positivo.
- Bosses preservam crescimento de 5% por nível em ataque, defesa e vida.
- Preservados atributos-base, velocidades de ataque, animações, tempos, cooldowns, habilidades, níveis, população, XP e respawn.
