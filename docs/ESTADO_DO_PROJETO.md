# Harem Paradise — estado atual do projeto

**Atualizado em:** 29/12/2026  
**Repositório:** `BrazucaGameplay/Colecionador`  
**Branch:** `main`

## Produto e tecnologia

**Nome do jogo:** Harem Paradise.

RPG 2D de ação com estética anime. O runtime usa Phaser 4, JavaScript ES modules e Vite. GitHub Pages/PWA permanece como publicação de desenvolvimento e teste, atualizada pela `main`. Cloudflare Pages é a publicação oficial para jogadores no domínio `haremparadise.com.br`, atualizada somente por acionamento manual do workflow após o autor escolher publicar um conjunto acumulado de alterações; o projeto `harem-paradise` também disponibiliza `harem-paradise.pages.dev`. O domínio raiz está associado ao projeto e usa CNAME proxied na zona Cloudflare. Worker + D1 continua sendo o serviço de conta e salvamento de progresso, independente do host do jogo. Capacitor está configurado para Android.

## Estrutura principal

- `src/main.js`: entrada da aplicação e configuração do Phaser.
- `src/scenes/`: cenas Boot, Preload, Game e GameUI.
- `src/core/`: configuração, ciclo de vida, carregamento e resolução do canvas.
- `src/systems/`: câmera, movimento, combate, monstros, progressão, persistência, itens e waifus.
- `src/world/`: catálogo e carregamento de ilhas, terreno, navegação, objetos, colisões e transições.
- `src/data/`: catálogos e definições de conteúdo.
- `src/rendering/`: renderizadores e pipelines visuais.
- `src/ui/`: interface HTML, painéis, componentes e estilos.
- `public/assets/`: artes, terrenos, sprites, áudio e demais recursos.
- `backend/worker/`: API autenticada, persistência D1 e migrações SQL.
- Os recibos de comandos no D1 armazenam somente o resultado da operação; o save completo permanece exclusivamente em `player_saves`, evitando duplicar snapshots em cada recibo.

## Mundo

O catálogo registra sete ilhas disponíveis: Base, Floresta dos Novatos, Cordilheira Nefasta, Pântano dos Olhos, Tundra Boreal, Masmorra Glacial e Bosque do Guardião. A Base é o ponto central de seleção e retorno: seu portal abre o painel de destinos, mapas sem chave retornam diretamente e mapas com chave mantêm a confirmação pelo painel. Na Floresta dos Novatos, o portal associado à Árvore Ancestral tem indicador visível acima da árvore e área de toque ampliada sobre a arte, permitindo iniciar a viagem tocando diretamente no asset. A área também contém uma NPC decorativa de missões, com animação em loop de 12 quadros chutando um boneco de treinamento, dimensionada para ficar ligeiramente maior que a altura visual anterior, mantendo proporção próxima à do protagonista; o fluxo de missões/interação ainda não está conectado.

Uma ilha jogável é montada por vez. `IslandLoader` carrega e libera assets específicos; `WorldBootstrap` prepara terreno, máscara caminhável, objetos e colisões. `WorldNavigation` fornece a validação de movimento e rotas. O fundo de nuvens é aplicado no CSS atrás do canvas Phaser; a antiga textura visual do oceano não é carregada nem renderizada.

## Interface

O painel de teletransporte usa o Atlas dos Mundos com sete portais, mapa compacto e centralizado, seleção de destino e ficha contextual separada. Para destinos bloqueados por chave, as opções USAR CHAVE e VER ANÚNCIO ficam sempre visíveis, empilhadas e com o mesmo tamanho; a opção de chave fica desabilitada e informa a quantidade zero quando não há chave. Os fluxos de acesso existentes são preservados. O Atlas usa o botão padrão de fechar em acabamento azul-escuro e dourado, sem o medalhão vermelho antigo.


O Menu, Vestiário, Ranking, Áudio e Configurações de HUD usam painéis CSS azul-marinho com contorno azul discreto. Os botões de saída seguem o padrão circular azul-escuro com detalhe dourado; não há mais molduras raster vermelhas e douradas nesses painéis. Ranking, controles de áudio e restauração de layout mantêm suas funções; FPS permanece como alternância direta no Menu. O Vestiário organiza as skins possuídas em cartões compactos com arte 2:3, nome, estado e ações Equipar/Desequipar integradas ao acabamento do painel. O estado “EM USO” permanece como texto simples; a galeria rola dentro da janela. Catálogo, propriedade, seleção equipada, carregamento sob demanda dos atlas e persistência permanecem no fluxo existente.

O Álbum é acessível diretamente por um botão fixo na tela principal e também pelo Menu. Suas artes são independentes das cartas usadas no jogo e ficam em `public/assets/album/waifus/`, com catálogo próprio em `src/data/album/waifu-album-catalog.js`. As dez artes cadastradas são liberadas conforme a waifu correspondente é adquirida. O Álbum abre na seleção de capítulos e não exibe artes até que um capítulo seja aberto. O capítulo “Cap 1: Primeiro encontro” reúne todas as artes cadastradas. Dentro do capítulo, as artes 9:16 aparecem em grade compacta sem legendas (três colunas em telas estreitas e quatro em telas maiores); tocar numa arte abre um dialog nativo independente do painel, mantendo a imagem aberta em proporção 9:16 até ser fechada pelo botão X; a atualização periódica da interface não reconstrói a galeria enquanto a imagem está aberta. A rolagem vertical nativa ocorre no contêiner principal de conteúdo do painel, sem scroll aninhado e sem alterar os demais painéis. Os indicadores usam somente dados reais da coleção; as artes e os desbloqueios continuam isolados dos sistemas de cartas e combate.

A HUD de combate permite reposicionar o botão de ataque, três slots de habilidade e três slots de poção com toque longo de 380 ms seguido de arraste. Cada indicador A pertence visualmente ao respectivo slot e acompanha sua posição como parte do mesmo conjunto móvel; não possui posição independente. Os sete controles usam um círculo de contorno único, fundo transparente e tamanho uniforme. Cada posição é salva automaticamente no armazenamento local do navegador em coordenadas proporcionais ao espaço disponível e reaplicada ao redimensionar ou reabrir o jogo; os controles permanecem limitados à tela. O menu principal inclui Configurações de HUD, com a ação Restaurar layout inicial. O reset remove somente as posições personalizadas da HUD e reaplica a disposição padrão da versão publicada. A chave de armazenamento da HUD é versionada para impedir que coordenadas antigas desloquem o novo layout.

O Perfil usa um painel MMORPG sem arte de moldura externa. O cabeçalho mantém retrato compacto, apelido público editável, nível e experiência; o apelido continua validado de 3 a 20 caracteres, único e persistido no Worker/D1, sem integrar o save do jogador. Três abas independentes separam Status (vida, energia e estatísticas derivadas), Atributos (Força, Vitalidade, Agilidade e Poder Interno, com distribuição de pontos) e Equipamentos (três espaços de waifus equipadas, detalhes e bônus). O conteúdo rola dentro do painel, sem campos de edição sobrepostos às páginas. As ações Remover, Detalhes e Equipar usam botões HTML sem molduras de imagem, com acabamento azul-marinho e contorno discreto alinhado às abas. O cabeçalho inclui um botão Sair próprio que fecha o Perfil e retorna ao jogo, sem reutilizar o X compartilhado dos demais painéis. Os slots de habilidade recuperam o acabamento original azul-marinho com moldura dourada dupla, brilho interno e ícones centralizados; o ataque usa aro bronze/dourado animado. Os indicadores automáticos mantêm alvos de toque de 44 px, ancorados pelo centro no canto superior direito de cada slot; o medalhão visível não cobre o centro da arte e acompanha o slot durante o arraste. As artes com moldura/fundo circular usam derivados SVG transparentes e sem moldura interna. Poções, ataque e geometria dos slots não são alterados. O catálogo agora referencia os dez novos ícones PNG das habilidades. A Mordida Congelante da Yuki usa uma animação de oito quadros em PNG RGBA (quatro colunas por duas linhas, quadros de 128 × 128), exibida sobre o alvo sem alterar a mecânica de dano e lentidão. A HUD de combate HTML posiciona ataque, três habilidades e três poções em uma única coluna vertical à esquerda. Os sete controles têm 46 px, fundo transparente e distância uniforme de 10 px entre bordas, calculada a partir do limite do ataque; a coluna respeita as margens seguras do dispositivo. Cada posição continua podendo ser ajustada por toque longo e arraste, com salvamento proporcional automático. Os controles automáticos permanecem acessíveis por alvos de toque de 44 px. O indicador A usa o disco dourado compacto da versão 2.41.323, com letra serifada pequena e área de toque de 44 px.

A Jaula e as telas abertas a partir dela (seleção de cartas e detalhes individuais) usam botões de navegação próprios em azul-marinho, com contorno discreto e detalhes dourados. Sair e Voltar são controles textuais com área de toque mínima de 44 px; não utilizam o medalhão X nem a seta circular antigos. A ação Equipar na seleção também segue o mesmo padrão, sem imagem ornamental. As artes e molduras incorporadas às cartas permanecem intactas. A variável de configuração da navegação compartilhada fica no escopo da criação do painel, evitando erro de referência ao montar qualquer painel com botão Voltar.

A Casa agora usa o mesmo painel MMORPG azul-marinho do Perfil, sem a moldura ilustrada antiga. Sair e Voltar seguem o padrão textual dos demais painéis; o título e a contagem ficam no cabeçalho e as doze posições continuam em grade rolável com cartas 2:3. Os botões de adicionar, substituir, retirar, intimidade e cancelar recebem o acabamento azul-marinho. A implementação de `WaifuHouse`, os slots, a seleção de cartas, as ações, a intimidade, os presentes, a persistência e as regras de disponibilidade permanecem inalterados.

O menu principal oferece acesso à Loja e ao Vestiário e inclui a Central de Mensagens, com conversa privada entre cada conta autenticada e o desenvolvedor. As mensagens são persistidas no D1 e vinculadas ao UID autenticado. A conta Google verificada tec.luan.lisboa@gmail.com possui caixa administrativa para listar conversas e responder; o Worker valida essa autorização. Cada jogador só consulta a própria conversa. A Poção de Qualidade Máxima custa 1.000.000 Gold; seu preço é definido no catálogo compartilhado e validado pelo servidor. Contas novas começam com Novato liberado e equipado. Skin Flamejante (`skin_01`), Skin Slime (`skin_2`) e Lobo Invernal permanecem no catálogo e no Vestiário, mas não podem ser compradas na Loja. A propriedade já registrada em `skinCards` e a skin equipada em `selectedSkinId` são preservadas; formas futuras de obtenção serão definidas posteriormente. As cartas continuam associadas aos atlas já integrados. O Vestiário é o inventário de todas as cartas de skin possuídas, com seleção persistida em `selectedSkinId`; a propriedade única é protegida no servidor em `skinCards`. Os atlas são carregados sob demanda. Waifus não concedem nem controlam skins.

A HUD superior usa uma única composição PNG para perfil, HP e energia. O Phaser desenha os preenchimentos dinâmicos de HP e EN em texturas 4x, usando uma única cor sólida por recurso (vermelho vivo no HP e azul elétrico na EN) e largura proporcional ao valor atual. A área não preenchida permanece transparente para revelar o canal escuro da moldura. Não há gradientes, brilho, sombra ou efeitos adicionais no preenchimento. Os valores usam resolução 4x, tamanho adaptativo e contorno. O retrato da skin é carregado pelo HTML e permanece integrado à abertura da moldura; quando um painel modal é aberto, sua camada fica acima do retrato. Tocar no retrato continua abrindo o Perfil. O layout de ataque, habilidades e poções permanece intocado.

O botão de fechar do anúncio fica sobre o canto superior direito da imagem, com acabamento circular azul e dourado. O anúncio de boas-vindas é aberto pelo botão “Skin Grátis”, posicionado abaixo de “Falar com desenvolvedor”; não aparece automaticamente ao entrar ou atualizar a página. Ele apresenta o acesso “Falar com desenvolvedor” abaixo do Menu e informa a Skin Flamejante como recompensa por dicas, opiniões ou uma saudação. O anúncio usa a arte WebP `assets/ui/loading/images/anuncio_skin_flamejante_768x1152.webp` e pode ser fechado para liberar a interface. O anúncio ocupa uma área menor da tela e o botão de fechar fica sobre o canto superior direito da própria imagem.

## Sistemas de jogo

O sistema de Conquistas apresenta dez objetivos permanentes, um para cada waifu do Álbum. A primeira aquisição de cada espécie desbloqueia sua conquista; duplicatas não contam novamente e o desbloqueio permanece mesmo se a carta for sacrificada. O Worker deriva as conquistas a partir da coleção protegida da conta, preservando os registros históricos; o painel é acessado pelo botão CONQUISTAS no Menu e mostra estado e progresso geral. O save usa schema 8.

As recompensas fixas de Gold são centralizadas em `src/data/economy/gold-rewards.js`: monstros concedem 5 vezes os valores anteriores e Bosses concedem 6 vezes os valores anteriores, incluindo Tharion (`northern-gothic-war-chieftain`). A habilidade ativa Regeneração Orca custa 5 de energia.

A energia máxima base do jogador é 30. Cada ponto de Vitalidade e cada ponto de Poder Interno acrescenta +1 à Energia máxima. Cada 10 pontos de Poder Interno acrescentam +1 ponto de recuperação de energia por segundo. Agilidade não altera a Energia máxima; seus demais efeitos permanecem conforme `PlayerAttributeConfig.js`.

O código contém sistemas de jogador, câmera e entrada touch, movimento por destino, combate, monstros e Bosses, habilidades, equipamentos, consumíveis, progressão, waifus, interface e persistência. A câmera usa um único interpolador com modos FOLLOW, MANUAL e RETURN; o arraste suspende o acompanhamento e o comando de destino retoma a centralização suave no jogador. Zoom, pinça, limites do mundo e câmera HUD permanecem independentes. O mundo e a simulação de combate permanecem no Phaser. O controlador de resolução também recupera o canvas ao retornar de uma aba suspensa ou do segundo plano, recalculando o viewport e sincronizando o buffer e as câmeras sem reiniciar a sessão.

A tela de carregamento HTML não exibe o nome do jogo. O progresso usa uma barra fina e transparente na região superior, sem painel retangular ou moldura volumosa, preservando o espaço do tutorial nas ilustrações. Percentual, mensagens e funcionamento do carregamento continuam ligados aos eventos existentes. A tela alterna exclusivamente as três novas ilustrações coletivas em retrato enviadas para `public/assets/ui/loading/images/`, a cada 3 segundos; a arte é preservada inteira com fundo desfocado para preencher o espaço restante em diferentes proporções de tela. As quatro ilustrações anteriores foram removidas. A tela de acesso oferece jogo como convidado por autenticação anônima do Firebase, além de criação de conta e login pelo Google. A sessão temporária recebe um UID Firebase próprio; `GET /v1/state` cria/carrega o agregado no D1 e o progresso é salvo na nuvem enquanto a identidade anônima permanecer disponível no navegador. Ao restaurar a sessão anônima ou Google, o jogo inicia diretamente. A sessão de convidado pode ficar inacessível se os dados do navegador forem apagados; ela não equivale a uma conta Google recuperável. O Worker valida os tokens Firebase sem exigir provedor Google; `GET /v1/account/exists` continua verificando contas Google sem criar progresso. `POST /v1/state` aplica allowlist e preserva no D1 os campos protegidos de inventário, Gold, coleção, qualidade, intimidade e alocação da Casa. `POST /v1/commands` executa as mutações autorizadas com revisão e recibos idempotentes.

## Autoridade de progressão

A qualidade das cartas de waifu é sorteada com Rainha (S) em 0,1%, Princesa (A) em 2%, Dama (B) em 3%, Nobre (C) em 4% e Plebeia (D) em 90,9%; a mesma distribuição vale para drops de monstros, Bosses e troca de Hécathria. A chance de drop de carta permanece em 20%.

A arquitetura definida em `docs/ARQUITETURA_PROGRESSAO_AUTORITATIVA.md` mantém o Phaser responsável pelo mundo e pelo combate. Worker HTTP + D1 protegem inventário/Gold, compras/consumo, presentes/intimidade, sacrifício, alocação na Casa, troca da estátua e drops/qualidade.

`POST /v1/state` aplica allowlist e preserva os campos protegidos. `POST /v1/commands` executa operações com revisão, hash e recibos idempotentes em transações D1. Os resolvers, catálogos e fórmulas atuais são reutilizados para calcular recompensas e qualidade no servidor.

Limite conhecido: o Phaser ainda declara a morte. O servidor impede que o cliente escolha os itens, cartas ou qualidade concedidos e impede replay do mesmo evento, mas não prova que uma morte real ocorreu. A arquitetura não oferece antifraude completa do combate.

A infraestrutura Durable Object SQLite `GameSession`, tickets e WebSocket da versão 2.41.222 foi publicada, mas não é usada pelo cliente e não é necessária para os comandos HTTP. Não expandir essa infraestrutura; sua retirada requer limpeza técnica separada.

## Verificações e publicação

- Há 68 arquivos de teste, incluindo testes unitários, integração e E2E.
- Em cada push na `main`, o workflow executa instalação, auditoria, build e validações de assets e publica somente no GitHub Pages. A Cloudflare Pages não é atualizada automaticamente.
- O workflow `deploy-worker.yml` é acionado somente por execução manual em Actions; pushes na `main` não publicam o Worker nem executam migrações remotas. A migração `0005_create_player_mail.sql` já foi aplicada no D1 remoto; os endpoints de correio aguardam a publicação manual do Worker.
- A publicação Cloudflare é acionada manualmente em Actions → Deploy → Run workflow, selecionando a branch `main`; ela gera um build novo do HEAD atual e publica o projeto `harem-paradise` com `CLOUDFLARE_API_TOKEN`. Assim, acumula as alterações feitas desde a última publicação Cloudflare.
- A verificação automática da Cloudflare confere a versão na URL exclusiva retornada pelo deploy manual; o domínio personalizado `haremparadise.com.br` está associado ao projeto.
- As etapas de testes unitários e E2E no workflow estão desativadas; não considerar a suíte automaticamente executada.
- A validação visual e funcional em dispositivo Android real continua sendo uma conferência separada da publicação web.
- A atualização obrigatória mantém a tentativa de sincronização recuperável: o botão responde a toque e clique, evita disparos duplicados, e as gravações na nuvem encerram após 15 segundos sem resposta para liberar uma nova tentativa. O reinício continua condicionado à confirmação do progresso.

### Ressuscitação por anúncio

Durante a espera de ressuscitação, o cenário permanece visível e a simulação do mundo continua atualizando. O contador de três minutos começa no instante da morte. A tela de derrota apresenta um painel central compacto, com fundo escurecido, moldura dourada, ação principal para anúncio e contagem de retorno automático em hierarquia visual separada; o painel se reorganiza quando o canvas muda de tamanho. Monstros e Bosses não selecionam, perseguem nem atacam o jogador morto; conjurações e projéteis direcionados a ele são cancelados. O jogador permanece sem movimento, ataques ou uso de habilidades. A integração Rewarded registra localmente os eventos GPT de solicitação, resposta, renderização, disponibilidade, exibição e concessão, com motivo específico para ausência de anúncio; esses diagnósticos não são enviados a analytics nem ao servidor. A ressuscitação continua usando o evento `rewardedSlotGranted`, o comando autenticado `player.revive` e a autorização confirmada pelo Worker; ao terminar o prazo, o fluxo atual de retorno é executado. Ao retornar à Base, vida e energia são restauradas aos valores máximos efetivos depois da aplicação dos bônus passivos das waifus. O Worker registra o evento com recibo idempotente por conta; a confirmação de visualização vem do cliente GPT e não é uma validação server-side independente do Google.

## Central de mensagens

O painel Falar com Desenvolvedor permite enviar e consultar mensagens persistidas no D1. A caixa administrativa é restrita no servidor ao e-mail Google verificado configurado em `SUPPORT_ADMIN_EMAIL`. O administrador lista conversas, abre o histórico e responde; cada jogador só lê e envia mensagens vinculadas ao próprio UID. Mensagens têm limite de 1.000 caracteres e a leitura atualiza os indicadores de não lidas. A atualização é manual pelo botão ATUALIZAR, sem conexão em tempo real. O cabeçalho separa o título dos controles: na administração, ENVIAR SKIN e ATUALIZAR ficam em botões lado a lado; na conta do jogador, ATUALIZAR ocupa a coluna direita. O botão de fechar permanece reservado no canto superior direito, sem sobrepor as ações.

A Caixa de Correio permite ao administrador pesquisar contas cadastradas por apelido ou UID e enviar recompensas de skin. O jogador consulta suas próprias mensagens e resgata a skin pelo comando autenticado `skin.mail.claim`, com validação de propriedade e prevenção de resgate duplicado no servidor. O indicador de não lidas não altera o estado das mensagens; elas são marcadas como lidas quando a caixa é aberta. A interface e os endpoints estão publicados e ativos no Worker da Cloudflare.

## Organização e manutenção

- Este arquivo descreve somente o estado atual. Não acumular entradas de versão aqui.
- O histórico de alterações pertence a `docs/CHANGELOG.md`.
- Contratos técnicos e decisões permanentes ficam nos documentos de arquitetura específicos.
- Não remover módulos, assets ou testes sem rastrear consumidores e verificar os fluxos afetados.

## Identidade pública e ranking\n\nCada conta autenticada possui um perfil público separado de `player_saves`, vinculado internamente ao UID. O Worker gera um apelido inicial aleatório e aplica unicidade no banco; o jogador pode alterá-lo pelo Perfil. O endpoint público de ranking retorna somente posição, apelido e nível, sem UID, e-mail ou conteúdo do save.\n\n## Persistência e conta

- O progresso é carregado exclusivamente da API autenticada e mantido em memória durante a sessão; o SaveManager não usa armazenamento local.
- `POST /v1/state` aplica allowlist para campos do cliente e preserva no D1 inventário, Gold, coleção, intimidade, Casa e garantia de qualidade.
- `POST /v1/commands` protege compras, consumo, presentes/intimidade, sacrifício, Casa, troca da estátua e recompensas; atualização do agregado e recibos são transacionais.
- `player_saves.state_json` permanece o agregado canônico. A migração 0002 fornece recibos por conta/comando e IDs de eventos de recompensa.
- Drops, itens, Gold, cartas e qualidade são calculados no Worker com os catálogos, fórmulas e resolvers existentes. A declaração de morte continua no cliente, portanto a origem do evento não é antifraude.


A entrega de presentes na tela de Intimidade agora permite selecionar uma quantidade e confirmar o envio em lote. O cliente envia uma única operação `waifu.gift` com a quantidade escolhida; o Worker consome o total de itens e concede a experiência multiplicada em uma única atualização do progresso. O cálculo de níveis usa divisão e resto, evitando repetição por presente. A tela mantém o saldo disponível atualizado e não repete solicitações por pressão contínua. O comando conserva somente as verificações necessárias de carta pertencente à conta, item válido e saldo suficiente, além do recibo idempotente e da revisão do save.


## Missões e NPCs

Erza está posicionada na Base e abre o painel Jornada ao ser tocada. A jornada inicial contém dez missões sequenciais: visitar a Floresta dos Novatos; derrotar 5 e depois 10 monstros; obter uma carta waifu; colocá-la na Casa; equipá-la; enviar um presente; comprar um item; consumir um item; e derrotar um Boss. Cada etapa precisa ser aceita individualmente com Erza na Base antes de começar a contar seu objetivo. A aceitação registra o contador atual como linha de base, impedindo que ações anteriores sejam aproveitadas; depois do objetivo, o jogador retorna à Base para resgatar a recompensa. O Worker valida a ordem, a aceitação e o progresso antes de conceder Gold, EXP e, na última etapa, Moedas Demoníacas. O catálogo está em `src/data/quests/catalog.js`, o painel em `src/ui/panels/QuestDialoguePanel.js` e as regras autoritativas em `backend/worker/src/progression.js`.

O painel Jornada de Erza mantém o acabamento próprio em azul-marinho opaco, contorno dourado, cabeçalho de mentora e cartões de etapas, com rolagem interna para telas menores. Cada etapa identifica se está bloqueada, não aceita, em andamento, pronta ou concluída.