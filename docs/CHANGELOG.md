## 2.41.482 — reorganizar e corrigir a rolagem do Menu (02/01/2027)

- Reformulada a estrutura do Menu em coluna, com cabeçalho separado da grade de navegação.
- A grade passa a ter rolagem vertical própria, gesto de toque explícito e contenção do overscroll.
- O painel usa altura limitada pela viewport, sem proporção fixa que empurre opções para fora da moldura; os alvos permanecem com pelo menos 52 px de altura.

## 2.41.481 — adicionar o capítulo Laços de Afeto (01/01/2027)

- Adicionado o capítulo separado “Laços de Afeto”, com as dez artes de intimidade do pack enviado.
- Cada figurinha é liberada ao atingir nível 5 de intimidade com a waifu correspondente; o desbloqueio é permanente e sincronizado pelo Worker.
- O capítulo Primeiro encontro e seus desbloqueios permanecem independentes.

## 2.41.480 — vincular figurinhas do Álbum às conquistas (01/01/2027)

- O Álbum consulta o AchievementManager como fonte única de desbloqueio. Todas as dez figurinhas são exibidas; as bloqueadas ficam em escala de cinza e não abrem, enquanto as conquistadas aparecem coloridas e podem ser ampliadas.
- O progresso do capítulo e a atualização do painel acompanham os IDs permanentes das conquistas, incluindo conquistas retroativas já presentes no save.

## 2.41.479 — identificar as figurinhas desbloqueadas por conquistas (01/01/2027)

- Adicionada a descrição “Figurinhas desbloqueadas pelas conquistas” abaixo do título do Álbum.

## 2.41.478 — preservar a proporção original das artes do Álbum (01/01/2027)

- Removida a proporção fixa 9:16 das miniaturas e da visualização ampliada do Álbum. Cada arte usa suas dimensões intrínsecas, sem esticar, cortar ou assumir a proporção das cartas do jogo.
- Restaurado o CSS compartilhado de cartas ao estado anterior à alteração fora do escopo.

## 2.41.477 — corrigir proporção das cartas de waifu (01/01/2027)

- A grade da coleção de waifus mantém cada carta em 2:3, sem esticar a arte. Os estilos e assets exclusivos do Álbum permanecem independentes.

## 2.41.476 — alinhar a validação do save no Worker (01/01/2027)

- A API agora valida o schema usando a mesma constante do SaveManager; removida a divergência que rejeitava saves schema 8 e bloqueava a sessão após a primeira gravação.
- A normalização do estado no Worker também usa a constante compartilhada, evitando nova divergência entre cliente e servidor.
- A publicação do Worker na Cloudflare permanece manual.

## 2.41.475 — evitar gravação durante a inicialização das conquistas (01/01/2027)

- A reconciliação retroativa das conquistas agora ocorre sem callbacks de gravação ou notificações durante a construção do gerenciador. O save inicial do jogo persiste os desbloqueios depois do bootstrap completo, evitando uma gravação concorrente durante a inicialização.

## 2.41.474 — adicionar sistema de conquistas (01/01/2027)

- Adicionado o painel Conquistas ao menu, com dez objetivos de captura vinculados ao catálogo oficial de waifus.
- O desbloqueio é persistido no agregado da conta pelo Worker, sem aceitar conquistas declaradas pelo cliente.
- Conquistas já elegíveis são reconhecidas para coleções existentes; o progresso é permanente mesmo após sacrifício da carta.
- Incluída notificação discreta de desbloqueio e migração do save para o schema 8.
- O Worker foi atualizado no repositório; a publicação na Cloudflare permanece manual pelo autor.

## 2.41.473 — manter a carta aberta em camada independente (01/01/2027)

- A visualização ampliada usa um `dialog` nativo no top layer do navegador, fora dos contêineres que recortam o painel.
- O toque na carta interrompe a propagação do evento; a visualização permanece aberta até o botão X.
- A imagem mantém proporção 9:16 com largura e altura limitadas ao viewport, sem distorção ou recorte.

## 2.41.472 — manter a imagem ampliada aberta (01/01/2027)

- Corrigido o ciclo de atualização do Álbum: a atualização periódica só reconstrói a galeria quando a coleção realmente muda.
- A visualização ampliada não é removida durante atualizações da interface e permanece aberta até o usuário fechá-la.

## 2.41.471 — corrigir abertura da arte e padronizar proporção 9:16 (01/01/2027)

- A abertura da visualização ampliada deixa de responder a eventos propagados do toque; somente o botão X fecha a arte.
- Miniaturas e visualização ampliada usam proporção 9:16, com dimensionamento integral e sem recorte da imagem.

## 2.41.470 — miniaturas compactas e visualização ampliada (01/01/2027)

- Reduzido o tamanho das artes na grade do Álbum para três colunas em telas estreitas e quatro em telas maiores.
- Ao tocar numa carta, a arte abre em visualização ampliada sobre o painel; toque fora ou no X fecha a visualização.

## 2.41.469 — mover a rolagem para o contêiner principal do Álbum (01/01/2027)

- Removida a rolagem aninhada da área interna.
- O contêiner do conteúdo do painel passa a ser o único responsável pela rolagem vertical, cobrindo cabeçalho, capítulos e galeria.
- Reforçada a permissão de gesto vertical no modal e no contêiner rolável do Álbum.

## 2.41.468 — corrigir a origem do bloqueio de rolagem do Álbum (01/01/2027)

- Identificada a regra `touch-action: manipulation` no contêiner modal, que impedia o gesto vertical antes de chegar à área rolável.
- Aplicada exceção `touch-action: pan-y` somente ao modal do Álbum, preservando o comportamento dos demais painéis e os controles do canvas.
- Corrigida a grade do Álbum para duas linhas explícitas e área de conteúdo com altura limitada e rolagem vertical nativa.

## 2.41.467 — organizar o Álbum por capítulos (01/01/2027)

- O Álbum abre na seleção de capítulos, sem exibir artes diretamente.
- Criado o capítulo “Cap 1: Primeiro encontro”, reunindo todas as artes cadastradas no Álbum.
- As imagens aparecem somente depois de abrir o capítulo; a navegação permite voltar à lista de capítulos.

## 2.41.466 — corrigir rolagem touch do Álbum e remover categoria Todas (01/01/2027)

- Permitida a rolagem nativa de toque na camada do jogo, mantendo o canvas Phaser com `touch-action: none`.
- Ajustado o corpo do Álbum para rolagem vertical dentro da área disponível, sem bloquear o gesto no contêiner pai.
- Removida a categoria Todas; sem filtro selecionado, a grade exibe todas as imagens e os filtros individuais continuam disponíveis.

## 2.41.465 — aplicar a nova estrutura visual do Álbum (01/01/2027)

- Removida do código a navegação antiga por Coleção, Descobertas e Registros, junto com destaque, descrições, contadores e detalhes.
- O painel agora renderiza somente o título, os filtros de raridade e a grade de imagens sem legendas.
- A rolagem vertical fica no corpo do Álbum, com altura limitada ao espaço disponível e gesto de toque nativo.

## 2.41.464 — simplificar o Álbum e corrigir a rolagem (01/01/2027)

- Removidos textos introdutórios, destaques, contadores e legendas das artes; o painel passa a exibir somente o título, categorias de raridade e imagens.
- Corrigida a área rolável com altura definida, rolagem vertical nativa e suporte de toque no Android.
- Mantidas as artes 2:3 e os filtros por raridade.

## 2.41.463 — melhorar a navegação e a leitura do Álbum no celular (01/01/2027)

- Reorganizados os três botões principais em ícone e rótulo empilhados, evitando que símbolos e textos se encostem em telas estreitas.
- Ajustados cabeçalho, indicador de progresso e destaque para reduzir quebras de linha desnecessárias.
- Impedida a quebra do botão de acesso à personagem e ampliados os alvos de toque da navegação.
- Melhorada a rolagem horizontal dos filtros de raridade em telas touch.

## 2.41.462 — reformular o Álbum como grimório de coleção (01/01/2027)

- Substituída a galeria de abas individuais por três áreas funcionais: Coleção, Descobertas e Registros.
- Criado destaque de personagem, filtros por raridade, cartões ornamentais 2:3 e apresentação individual com navegação entre personagens adquiridas.
- Adicionadas silhuetas para personagens ainda não descobertas, sem revelar suas artes antes da aquisição.
- Incluídos indicadores de progresso, quantidade de exemplares e distribuição de descobertas por raridade, usando somente dados já existentes.
- Isolados os estilos em `album.css`; catálogo, desbloqueios e artes exclusivas do Álbum permanecem separados dos sistemas de cartas.

## 2.41.461 — redesenhar a interface do Álbum (01/01/2027)

- Reorganizado o painel com proporções adaptáveis, cabeçalho e botão de fechar reposicionados para não competir com a navegação.
- Padronizadas as abas com alvos de toque, rolagem horizontal discreta e estado selecionado mais legível.
- Refeito o grid de artes em três colunas no retrato e quatro em paisagem, com cartões 2:3, espaçamento consistente e rolagem própria.
- Mantidos o catálogo independente, os desbloqueios por aquisição e as artes originais.

## 2.41.460 — adicionar arte de Azrathia ao Álbum (01/01/2027)

- Integrada a arte enviada na raiz em `public/assets/album/waifus/azrathia.webp`, preservando o arquivo original sem conversão.
- Adicionada Azrathia ao catálogo independente do Álbum; a imagem é liberada conforme a waifu correspondente é adquirida.

## 2.41.459 — integrar artes exclusivas ao Álbum (01/01/2027)

- Movidas as nove artes enviadas na raiz para `public/assets/album/waifus/`, preservando os arquivos originais sem conversão.
- Criado catálogo próprio de artes do Álbum, separado do catálogo de cartas e dos assets usados pelos sistemas de jogo.
- O Álbum mostra somente artes cadastradas nele e continua liberando cada imagem conforme a waifu correspondente é obtida.
- Azrathia ainda não tem uma arte enviada para o Álbum e permanece fora do catálogo até o envio do arquivo.

## 2.41.458 — adicionar acesso direto ao Álbum e consolidar sua nomenclatura (01/01/2027)

- Adicionado à tela principal um botão permanente para abrir o Álbum sem passar pelo Menu.
- Renomeado o painel, módulo, registro e seletores de interface de Galeria para Álbum; o acesso pelo Menu também usa o novo nome.
- Mantidos os filtros por waifu adquirida, as instâncias da coleção e o carregamento sob demanda das imagens.

## 2.41.455 — corrigir dependências vulneráveis do build (31/12/2026)

- Atualizados rimraf, glob, minimatch, path-scurry, brace-expansion e @isaacs/nonrecursive-glob-match no lockfile para versões corrigidas.
- Atualizado o override de minimatch para manter a árvore de dependências compatível com glob 15.
- Mantida a auditoria de dependências do workflow sem exceções.

## 2.41.454 — exigir aceitação individual das missões de Erza (31/12/2026)

- Todas as dez missões agora precisam ser aceitas com Erza na Base antes de iniciar a contagem do objetivo.
- Cada aceitação registra a linha de base do contador; ações anteriores não completam a nova missão.
- O Worker valida a ordem de aceitação e exige missão aceita e objetivo concluído antes de liberar a recompensa.
- O painel diferencia missões não aceitas, em andamento e prontas para resgate.

## 2.41.453 — aproximar recompensas das missões (30/12/2026)

- Removido o indicador geral de progresso da jornada no painel de Erza.
- Cada cartão de missão agora exibe sua própria recompensa de Gold e EXP junto à descrição.

## 2.41.452 — adicionar jornada inicial de dez missões (30/12/2026)

- Adicionada sequência de dez missões de Erza, com metas de combate, coleção, Casa, equipamento, presentes, Loja e consumíveis.
- Progresso acompanhado por operações reais de progressão e recompensas individuais de Gold e EXP.
- O resgate é sequencial e permanece disponível com Erza na Base.

## 2.41.451 — redesenhar o painel de jornada de Erza (30/12/2026)

- Aplicado visual de RPG fantasia com painel azul-marinho opaco, detalhes dourados, cartões de missão e barra de progresso.
- Reorganizadas a apresentação da mentora, a descrição da jornada e a recompensa da primeira etapa, preservando o fluxo funcional existente.
- As etapas posteriores continuam bloqueadas e aguardam integração com eventos de jogo.

## 2.41.450 — organizar a jornada de missões de Erza (30/12/2026)

- Reorganizado o diálogo de Erza como painel de jornada, com a etapa atual em destaque e as próximas etapas bloqueadas.
- Preservada a missão inicial da Floresta dos Novatos e sua recompensa; as etapas seguintes ficam apresentadas como próximas partes do tutorial.

## 2.41.449 — adicionar a primeira missão de Erza (30/12/2026)

- Adicionada a interação com Erza na Base e o diálogo para aceitar, acompanhar e resgatar a missão “Visite a Floresta dos Novatos”.
- A visita é registrada ao entrar na floresta depois de aceitar a missão; a recompensa de 1.000 Gold e 1.000 EXP só pode ser resgatada ao voltar à Base e falar novamente com Erza.
- O Worker mantém o estado da missão e concede a recompensa em uma operação autenticada e idempotente.

## 2.41.448 — organizar os controles da Central de Mensagens (30/12/2026)

- Separado o título das ações no cabeçalho da Central de Mensagens.
- Organizados os botões administrativos em duas colunas e reservado espaço para o botão de fechar.
- Ajustados os controles da versão dos jogadores e os campos de envio para telas móveis.

## 2.41.447 — corrigir pesquisa e leitura da caixa de correio (30/12/2026)

- Corrigida a consulta administrativa de jogadores por apelido ou UID, removendo a expressão inválida que impedia a compilação do Worker.
- O indicador de mensagens não lidas agora consulta a caixa sem marcar mensagens como lidas; a leitura é registrada quando o jogador abre o correio.
- A publicação do Worker passou a exigir acionamento manual, sem deploy automático ou migração remota em pushes na `main`.

## 2.41.446 — adicionar caixa de correio e envio de skins (30/12/2026)

- Adicionada caixa de correio individual com recompensas de skin e resgate autenticado, protegido contra resgates duplicados.
- Incluído no suporte administrativo o envio da Skin Flamejante para qualquer conta cadastrada, pesquisada por apelido ou UID.
- A ativação dos endpoints depende da publicação manual do Worker na Cloudflare.

## 2.41.445 — ajustar intervalo das imagens de carregamento (30/12/2026)

- Aumentado de 1,5 para 3 segundos o intervalo de alternância das imagens da tela de carregamento.

## 2.41.444 — corrigir botão de fechar anúncio (30/12/2026)

- Aplicado posicionamento absoluto ao botão de fechar, no canto superior direito da imagem.
- Substituído o estilo nativo branco por botão circular com acabamento azul e dourado.

## 2.41.443 — abrir anúncio pelo botão Skin Grátis (30/12/2026)

- Removida a abertura automática do anúncio ao iniciar o jogo.
- Adicionado o botão “SKIN GRÁTIS” abaixo de “Falar com desenvolvedor”; ele abre o anúncio da Skin Flamejante.

## 2.41.442 — reduzir anúncio e posicionar botão de saída (30/12/2026)

- Reduzido o tamanho do anúncio de boas-vindas em telas móveis.
- Movido o botão de fechar para o canto superior direito da própria imagem.

## 2.41.441 — exibir anúncio de boas-vindas ao entrar no jogo (30/12/2026)

- Adicionado anúncio modal com instruções para falar com o desenvolvedor e recompensa Skin Flamejante.
- O anúncio aparece em cada entrada no jogo, inclusive após atualizar a página, e pode ser fechado para iniciar a partida.

## 2.41.440 — aumentar escala da Skin Flamejante (30/12/2026)

- Aumentada em 50% a escala da Skin Flamejante em todas as animações, preservando a proporção adicional já aplicada à animação de combate.

## 2.41.439 — corrigir tipografia do botão de contato (30/12/2026)

- Corrigida a especificidade do seletor para que a fonte definida no botão prevaleça sobre a regra global de botões.
- Restaurado tamanho de fonte legível de 7,5 px, mantendo o rótulo em duas linhas dentro da caixa de 76 × 34 px.

## 2.41.438 — reduzir texto do botão de contato (30/12/2026)

- Reduzido o tamanho da fonte do botão “Falar com desenvolvedor” para manter o rótulo completo dentro da caixa.

## 2.41.437 — corrigir texto do botão de contato (30/12/2026)

- Organizado o rótulo em duas linhas, centralizado e contido dentro do botão com as dimensões do Menu.

## 2.41.436 — ajustar botão de contato na tela principal (30/12/2026)

- Redimensionado “Falar com desenvolvedor” para as mesmas dimensões do botão Menu e posicionado logo abaixo dele.

## 2.41.435 — mover contato com desenvolvedor para a tela inicial (30/12/2026)

- Removida a opção administrativa “Caixa de suporte” do menu.
- Mantido “Falar com desenvolvedor” como acesso direto na tela principal do jogo.

## 2.41.434 — corrigir vulnerabilidade da dependência minimatch (30/12/2026)

- Atualizado o override e o lockfile de `minimatch` para 11.0.25, versão corrigida para a vulnerabilidade GHSA-p9q2-3w37-w9wr.
- Mantida a auditoria de dependências obrigatória no workflow de publicação.

## 2.41.433 — implementar a Central de Mensagens (30/12/2026)

- Substituído o atalho de e-mail por uma conversa privada entre jogador e desenvolvedor dentro do jogo.
- Adicionadas mensagens persistidas no D1, histórico por conta, marcação de leitura e limite de 1.000 caracteres.
- Criada caixa administrativa com lista de conversas e respostas, protegida no Worker por e-mail Google verificado.

## 2.41.432 — ajustar recompensas de Gold e custo da Orca (30/12/2026)

- Multiplicadas por 5 as recompensas fixas de Gold dos monstros.
- Multiplicadas por 6 as recompensas fixas de Gold dos Bosses, incluindo Tharion.
- Reduzido de 15 para 5 o custo de energia da habilidade Regeneração Orca.

## 2.41.431 — ocultar temporariamente o pacote promocional (30/12/2026)

- Desativada a exibição do pacote promocional de nível 20 no jogo, preservando sua interface, catálogo e integração de pagamento para reativação futura.

## 2.41.430 — corrigir vulnerabilidade na dependência tar (30/12/2026)

- Atualizado o override de `tar` para a versão 8.2.3, eliminando a versão vulnerável identificada na auditoria de dependências.

## 2.41.429 — facilitar o acesso ao portal da Floresta dos Novatos (29/12/2026)

- Reposicionado o indicador do portal para ficar visível acima da Árvore Ancestral, dentro dos limites do mapa.
- A área de toque agora cobre a arte principal da árvore, facilitando a interação pelo asset.
- Corrigido o texto de orientação para identificar a ação como viagem, em vez de retorno.

## 2.41.428 — simplificar a tela de carregamento (29/12/2026)

- Removido o nome do jogo da tela de carregamento.
- Substituído o painel retangular por uma barra fina e transparente, com texto e percentual discretos acima do trilho de progresso.
- Mantidos o espaço do tutorial nas ilustrações e os eventos existentes de carregamento.

## 2.41.427 — reorganizar título e progresso do carregamento (29/12/2026)

- Refinada a marca Harem Paradise com tipografia serifada mais contida, em caixa de título e menor espaçamento entre letras.
- Movido o painel de progresso para a região superior, abaixo da marca, em formato mais compacto para não cobrir o texto do tutorial incorporado às ilustrações.
- Mantido o posicionamento inferior no modo paisagem e preservados percentual, mensagens e eventos de carregamento.

## 2.41.426 — adaptar identidade e barra de carregamento (29/12/2026)

- Reforçado o destaque tipográfico dourado de Harem Paradise na tela de carregamento, com divisor ornamental discreto.
- A área de progresso passa a usar painel azul-marinho translúcido, contorno dourado e preenchimento dourado mais visível; o percentual e as mensagens mantêm o funcionamento existente.

## 2.41.425 — substituir as artes da tela de carregamento (29/12/2026)

- A tela de carregamento passa a usar somente as três novas ilustrações enviadas: Atlas, Status e Atributos, e Coleção.
- Removidas as quatro imagens anteriores e atualizados o catálogo e a documentação das artes.

## 2.41.424 — remover referências e molduras antigas dos painéis (29/12/2026)

- Removidas as referências ativas às quatro molduras raster vermelhas e douradas no registro, pré-carregador, testes e documentação; eliminado o suporte genérico a imagens de moldura nos painéis.
- Menu, Vestiário, Ranking, Áudio, Configurações de HUD e botões Voltar/fechar passam a usar o acabamento azul-marinho compartilhado.
- Removidos os quatro arquivos antigos de moldura; mantidos os layouts, conteúdos e ações dos painéis.

## 2.41.423 — atualizar o botão de fechar e remover assets antigos sem uso (29/12/2026)

- O botão de fechar do Atlas agora usa o padrão azul-escuro e dourado em CSS, mantendo a ação de saída.
- Removidos o medalhão vermelho antigo, três botões ornamentados sem uso, a moldura horizontal legada e uma cópia duplicada da moldura vertical.
- Retiradas as referências e o pré-carregamento dos assets removidos; preservadas as molduras e botões que continuam ligados a painéis ativos.

## 2.41.422 — restaurar o botão padrão de fechar no Atlas (29/12/2026)

- Restaurado no Atlas dos Mundos o botão padrão de fechar dos painéis, usando o asset circular dourado já adotado pelo projeto e mantendo a ação de sair.

## 2.41.421 — remover o botão herdado e aumentar o dano da Gosma Azul (29/12/2026)

- Removido do Atlas dos Mundos o botão de fechar herdado da moldura compartilhada.
- A habilidade ativa Gosma Azul da carta Slime passa de 300 para 500 de dano-base por impacto.
- Preservados custo, recarga, velocidade do projétil, escalonamento por Poder da Habilidade e passivas da carta.

## 2.41.420 — exibir as duas opções de acesso aos mundos bloqueados (29/12/2026)

- As ações USAR CHAVE e VER ANÚNCIO agora aparecem sempre juntas, em botões empilhados e com dimensões iguais.
- Quando o inventário não possui chaves, o botão informa a quantidade disponível e permanece desabilitado; o anúncio continua disponível.
- Preservada a lógica existente de consumo de chave e confirmação de anúncio.

## 2.41.419 — organizar Atlas dos Mundos para telas móveis (29/12/2026)

- Reduzido o espaço vertical do mapa e centralizada a composição dos portais.
- Reorganizada a ficha do destino para separar imagem, informações e ações.
- Limitadas altura, tipografia e dimensões dos botões de viagem para evitar sobreposição em celulares.
- Ajustados os layouts de telas baixas e orientação paisagem.

## 2.41.418 — redesenhar painel de teletransporte como Atlas dos Mundos (29/12/2026)

- Substituída a lista vertical de destinos por um mapa astral interativo com sete portais selecionáveis.
- A seleção abre uma ficha de destino com descrição, dificuldade, monstros, Bosses, respawn e requisitos de acesso.
- Mantidos os fluxos existentes de viagem, chave e anúncio; a viagem exige ação explícita no botão da ficha.
- O painel usa identidade azul-marinho e celeste em tela cheia, preservando a estrutura compartilhada, o fechamento e o catálogo de ilhas.

## 2.41.417 — recuperar renderização ao retornar ao navegador (29/12/2026)

- O controlador do canvas detecta o retorno da aba à visibilidade e o retorno do navegador ao primeiro plano.
- Após a restauração do layout, recalcula o viewport e sincroniza novamente a escala, o buffer de desenho e as câmeras do Phaser.
- Os listeners e o agendamento de quadros são liberados no encerramento do controlador.

## 2.41.416 — ajustar recuperação de energia pelo Poder Interno (29/12/2026)

- Cada 10 pontos de Poder Interno concedem +1 ponto de recuperação de energia por segundo.

## 2.41.415 — aumentar a regeneração de vida (29/12/2026)

- A recuperação natural inicial do jogador passa de 10 para 50 pontos de vida por segundo.
- A passiva Regeneração Brutal da Orca passa de +8 para +20 pontos de vida por segundo.
- A habilidade ativa Regeneração Orca passa a restaurar 250 pontos de vida por segundo durante 3 segundos.

## 2.41.414 — antecipar a recuperação de vida após combate (29/12/2026)

- Reduzido de 5 para 2 segundos o período após a última ação de combate antes de iniciar a recuperação natural de vida.
- Mantidos o valor de recuperação por segundo e a regra de regeneração somente fora de combate.

## 2.41.413 — restaurar vida cheia ao ressuscitar (29/12/2026)

- Após retornar à Base, a vida e a energia são restauradas ao máximo depois da aplicação dos bônus passivos das waifus.
- Corrigido o caso em que a vida era preenchida antes do recálculo dos atributos e podia ficar abaixo do máximo efetivo.

## 2.41.404 — adicionar pacote promocional com Mercado Pago (29/12/2026)

- Oferta única por conta: Skin Lobo Invernal, 1.000 Gold e 200 Moedas Demoníacas por R$ 5,00.
- Checkout via Mercado Pago Orders API, com webhook assinado e confirmação server-to-server antes da entrega.
- Pedido e entrega protegidos por unicidade de conta e atualização idempotente do progresso no D1.
- Ativação comercial depende da configuração dos segredos do Mercado Pago no Worker.

## 2.41.403 — ajustar recompensa de Rainha no Altar Demoníaco (29/12/2026)

- Cartas com qualidade Rainha passam a conceder 50 Moedas Demoníacas ao serem sacrificadas, independentemente da raridade da waifu.
- Aplicada a regra ao cálculo compartilhado pelo cliente e pelo Worker, mantendo a recompensa autoritativa no servidor.

## 2.41.402 — adicionar informações legais (28/12/2026)

- Adicionada ao Menu uma página simples com privacidade, termos de uso, licenças e créditos e solicitação de exclusão de dados.

## 2.41.401 — adicionar contato com suporte ao Menu (28/12/2026)

- Adicionada a opção Falar com Suporte ao Menu principal, com abertura do aplicativo de e-mail padrão.
- O e-mail de destino é gambiarraworks@gmail.com; assunto e modelo de mensagem são preenchidos sem anexar dados da conta ou do dispositivo.
- Reorganizada a grade do Menu para acomodar a nova opção, mantendo áreas de toque mínimas de 44 px.

## 2.41.400 — reduzir chance de qualidade Rainha (28/12/2026)

- A qualidade Rainha (S) passa de 1% para 0,1% entre as cartas obtidas.
- Plebeia (D) passa de 90% para 90,9%; Nobre, Dama e Princesa permanecem em 2%, 3% e 4%.
- Aplicada a mesma distribuição aos drops de monstros, Bosses e à troca de Hécathria; chance de drop de carta permanece em 20%.

## 2.41.399 — recuperar atualização obrigatória (28/12/2026)

- O botão de nova tentativa responde a toque e clique, com proteção contra disparo duplicado.
- A gravação do progresso na nuvem tem tempo limite de 15 segundos; falhas de conexão liberam o fluxo para uma nova tentativa sem reiniciar antes da confirmação.

## 2.41.398 — acesso como convidado (28/12/2026)

- Adicionado o acesso JOGAR COMO CONVIDADO usando identidade anônima do Firebase, sem exigir login Google.
- O Worker continua usando o UID Firebase como chave e cria/carrega o progresso temporário no D1 pelo endpoint autenticado de estado; não foi necessária alteração na API.
- Sessões anônimas restauradas no mesmo navegador entram diretamente no jogo.
- A tela informa que a identidade temporária pode ser perdida quando os dados do navegador são apagados.

## 2.41.397 — presentear waifus em lote (28/12/2026)

- A tela de Intimidade permite selecionar a quantidade de presentes, preencher o total ou usar o saldo máximo e confirmar em uma única ação.
- O comando `waifu.gift` consome a quantidade solicitada e concede a EXP total em uma única atualização no Worker; o cálculo de níveis não percorre presente por presente.
- Removido o envio repetido por pressão contínua, que gerava uma requisição e espera de servidor por unidade.
- Mantidas as verificações básicas de propriedade da carta, validade do presente e saldo, sem adicionar camadas extras antifraude.

## 2.41.396 — atualizar visual do painel da Casa (28/12/2026)

- Substituída a moldura ilustrada da Casa pelo painel MMORPG azul-marinho, com navegação e botões no padrão do Perfil.
- Preservadas a grade de doze posições, as cartas, a seleção, as ações, a intimidade e a persistência; nenhuma regra de `WaifuHouse` foi alterada.

## 2.41.395 — corrigir abertura dos painéis com Voltar (28/12/2026)

- Corrigido o escopo da configuração de navegação compartilhada no `PanelFrame`, que impedia a criação da Jaula, da Casa e de outros painéis com retorno.

## 2.41.394 — adaptar botões da Jaula e telas de waifus (28/12/2026)

- Substituídos o medalhão de saída e a seta circular de retorno da Jaula e dos detalhes da carta por botões textuais azul-marinho.
- Padronizada a ação Equipar da seleção de cartas; mantidos os controles touch com área mínima de 44 px e as artes originais.

## 2.41.393 — padronizar ações e saída do Perfil (28/12/2026)

- Substituídas as molduras antigas dos botões Remover, Detalhes e Equipar por controles HTML no padrão visual do Perfil.
- Adicionado botão Sair próprio no cabeçalho, sem reutilizar o botão X compartilhado.

## 2.41.392 — reorganizar o Perfil em padrão MMORPG (28/12/2026)

- Removida a moldura ornamental do Perfil e substituída por um painel compacto com cabeçalho de identidade.
- Separadas as abas Status, Atributos e Equipamentos; o editor de apelido deixa de ficar sobreposto ao conteúdo.

## 2.41.391 — corrigir nova tentativa da atualização obrigatória (28/12/2026)

- Corrigido o tratamento de erros no fluxo de atualização para que falhas não deixem o botão sem resposta.
- A nova tentativa informa seu estado e pode reenviar o snapshot atual quando a fila de sincronização anterior falha.

## 2.41.390 — reorganizar avisos de derrota e ressuscitação (28/12/2026)

- Reunidos título, ação de anúncio, contagem de retorno automático e mensagens em um painel central responsivo.
- Aplicados fundo escurecido, moldura dourada e hierarquia visual mais clara, sem alterar as regras de ressuscitação.

## 2.41.388 — concluir edição do apelido público no Perfil (28/12/2026)

- Reposicionado o editor para a faixa superior do painel, sem cobrir o retrato do personagem.
- Ajustados os tamanhos do campo e do botão para telas móveis.
- Adicionadas validação imediata, salvamento pela tecla Enter e estados acessíveis de carregamento, sucesso e erro.
- Mantida a unicidade e a persistência do apelido no Worker/D1.

## 2.41.378 — corrigir encaixe do painel de áudio (28/12/2026)

- Reorganizado o painel de áudio em grade compacta para manter título, quatro controles e botão de silenciar dentro da moldura em telas móveis.
- Reservado espaço superior para o botão de fechar e reduzidos espaçamentos e alturas dos controles sem alterar seus valores ou ações.

## 2.41.377 — padronizar saída e painéis das opções do Menu (28/12/2026)

- O Menu, Ranking, Áudio e Configurações de HUD passam a usar o mesmo acabamento vermelho e dourado do Vestiário.
- O botão de saída dessas janelas usa o mesmo medalhão X do Vestiário.
- Reorganizados os conteúdos de Ranking, Áudio e HUD para caber na moldura compartilhada; ações e configurações foram preservadas.
- O controle FPS continua como alternância direta no Menu, sem abrir painel.

## 2.41.376 — criar botão de saída próprio para o Vestiário (28/12/2026)

- O botão de fechar do Vestiário recebe desenho próprio em vermelho e dourado, sem reutilizar a arte de fechar dos outros painéis.
- O indicador “EM USO” volta a ser texto de estado, sem aparência ou comportamento de botão.
- Nenhum outro painel ou ação de skin é alterado.

## 2.41.375 — integrar o indicador de skin equipada ao Menu (28/12/2026)

- Substituído o botão desabilitado “EM USO” por um indicador de estado próprio, com acabamento vermelho e dourado coerente com a moldura do Menu.
- Mantidas as ações Equipar e Desequipar das demais skins.

## 2.41.374 — integrar o Vestiário ao visual do Menu (28/12/2026)

- O Vestiário passa a usar a mesma moldura vermelha e dourada do Menu principal, mantendo o botão de fechar.
- Reorganizadas as skins em cartões compactos com arte 2:3, nome, estado e ações Equipar/Desequipar visualmente integradas ao painel.
- Preservados catálogo, propriedade das skins, seleção equipada, carregamento dos atlas e persistência.

## 2.41.373 — redesenhar o Menu principal (28/12/2026)

- Redesenhada somente a janela principal do Menu com acabamento vermelho e dourado, título e botões com ícones.
- Reorganizadas as opções em duas linhas de acesso a Vestiário/Ranking e Áudio/FPS, com Configurações de HUD em largura total.
- Mantidos os destinos, ações e funcionamento dos cinco comandos; os demais painéis não foram alterados.

## 2.41.372 — restringir a padronização ao Menu (28/12/2026)

- Aplicada a classe de layout padrão somente ao painel Menu, mantendo os demais painéis com suas configurações anteriores.
- Restauradas as configurações originais de Ranking, Vestiário, Áudio e HUD que haviam sido alteradas indevidamente.

## 2.41.371 — padronizar os painéis do Menu (28/12/2026)

- Menu, Áudio, Configurações de HUD, Ranking e Vestiário passam a usar a mesma moldura horizontal 3:2 e a mesma estrutura de painel.
- A galeria do Vestiário permanece rolável dentro da moldura, preservando equipar, desequipar e estado da skin.
- O controle de FPS continua alternando diretamente no Menu; nenhuma função dos painéis foi removida.

## 2.41.370 — aumentar levemente a escala da NPC da Base (28/12/2026)

- Aumentada a altura visual da NPC animada de 220 para 240 unidades do mundo.
- Mantidos os 12 quadros originais, a animação, posição e colisão; nenhum arquivo de arte foi redimensionado.
- Versão PATCH: 2.41.369 → 2.41.370.

## 2.41.368 — adicionar NPC animada à Base (28/12/2026)

- Registrada a spritesheet PNG da NPC da Base (1086 × 362, RGBA), com 12 quadros de 181 × 181 em grade 6 × 2.
- A animação de chute no boneco de treinamento é reproduzida em loop a 8 FPS, em uma única direção.
- Adicionada a NPC como estrutura animada da Base, com ponto de apoio e colisão no mapa.
- O fluxo funcional de missões e recompensas não foi alterado.
- Versão PATCH: 2.41.367 → 2.41.368.

## 2.41.367 — adicionar apelidos públicos e ranking (28/12/2026)

- Cada conta recebe um apelido público aleatório, gerado no servidor e protegido por unicidade no banco.
- O Perfil permite alterar o apelido; a identidade pública fica separada do save e é recuperada em outros dispositivos.
- Adicionado ranking público com posição, apelido e nível. UID, e-mail e save não são expostos.
- Adicionada migração D1 para a tabela de perfis públicos.
- Versão PATCH: 2.41.366 → 2.41.367.

## 2.41.366 — reduzir o tamanho dos recibos de progressão (28/12/2026)

- Recibos novos armazenam somente o resultado da operação, sem duplicar o save completo do jogador.
- A idempotência por comando e evento permanece; replays recuperam o resultado registrado e associam o estado atual carregado de `player_saves`.
- Recibos existentes e dados dos jogadores não são alterados.
- Versão PATCH: 2.41.365 → 2.41.366.

## 2.41.365 — diagnosticar falhas de entrega de anúncios Rewarded (28/12/2026)

- A integração GPT registra no console eventos de solicitação, resposta, renderização, disponibilidade, exibição e concessão de recompensa, com identificador de tentativa.
- Diferencia ausência de preenchimento, formato não suportado, falha de carregamento, ausência de resposta, falha de renderização, timeout e fechamento sem recompensa.
- A tela informa a causa identificada em vez de apresentar a mesma mensagem genérica para todos os erros.
- Os registros ficam somente no dispositivo; não foram adicionados serviços de analytics nem coleta remota.
- Versão PATCH: 2.41.364 → 2.41.365.

## 2.41.364 — manter o mundo ativo durante a espera de ressuscitação (28/12/2026)

- Removida a página opaca de derrota; contador e opção de anúncio ficam sobre o cenário visível.
- A simulação, os spawns, os renderizadores e os ciclos do mundo continuam atualizando enquanto o jogador está morto.
- Monstros e Bosses deixam de selecionar, perseguir ou atacar o jogador morto; conjurações e projéteis direcionados a ele são cancelados.
- Movimento e ações do jogador permanecem bloqueados; o fluxo atual de ressuscitação é executado ao fim do tempo ou após autorização da recompensa.
- Versão PATCH: 2.41.363 → 2.41.364.

## 2.41.363 — iniciar automaticamente a espera para ressuscitar (28/12/2026)

- A contagem de três minutos começa no instante da morte, incluindo o tempo da animação de derrota.
- A opção de anúncio permanece disponível durante toda a contagem; o contador é apenas informativo.
- Se o prazo terminar enquanto um anúncio ou sua autorização estiver em processamento, o retorno aguarda essa resposta para evitar conflito entre os fluxos.
- Versão PATCH: 2.41.362 → 2.41.363.

## 2.41.362 — adicionar ressuscitação por anúncio recompensado (28/12/2026)

- Integrado o formato Rewarded fora da página do Google Publisher Tag usando a unidade `/23419276833/hp_web_revive`.
- Após a morte, o jogador pode optar por assistir ao anúncio; a recompensa recebida é enviada ao Worker e a ressuscitação só ocorre após autorização confirmada.
- Adicionado comando `player.revive` com autenticação Firebase, revisão do agregado e recibo idempotente por evento.
- Mantida a alternativa de aguardar três minutos para ressuscitar sem anúncio.
- A confirmação do evento GPT é recebida no cliente; o Worker registra a autorização, mas não verifica independentemente a visualização junto ao Google.
- Versão PATCH: 2.41.361 → 2.41.362.

## 2.41.360 — retirar skins da Loja e preservar coleções existentes (28/12/2026)

- Removidas da Loja as opções de compra de Skin Flamejante, Skin Slime e Lobo Invernal.
- O catálogo, os assets, a seleção no Vestiário e as cartas já pertencentes às contas permanecem intactos.
- O servidor rejeita compras de skin pelo comando legado enquanto não houver preço de loja; futuras formas de obtenção serão definidas posteriormente.
- Versão PATCH: 2.41.359 → 2.41.360.

## 2.41.358 — alinhar validação do Vigia ao novo intervalo do laser (27/12/2026)

- Corrigida a validação do Vigia do Pântano para aceitar o intervalo aprovado de 1,5 segundo (1.500 ms) do laser.
- Mantidas as verificações de comportamento estacionário, alcance, velocidade do projétil e tempo máximo de voo.
- Corrigida a causa que bloqueou o build da versão 2.41.357.
- Versão PATCH: 2.41.357 → 2.41.358.

## 2.41.357 — ajustar ataques do Sentinela Caído e do Vigia do Pântano (27/12/2026)

- Sentinela Caído: ataque base aumentado de 150 para 165.
- Vigia do Pântano: intervalo do Raio Laser reduzido de 3 segundos para 1,5 segundo (recarga de 1.500 ms).
- Versão PATCH: 2.41.356 → 2.41.357.

## 2.41.356 — adicionar Vigor Escalonado ao Sentinela Caído (27/12/2026)

- Adicionada a passiva Vigor Escalonado: +10 de Vida máxima por nível atual do jogador.
- O bônus é somado à Vida já calculada pelo nível do Boss, preservando os demais atributos; a Vida atual inicial acompanha o novo máximo.
- Impacto Sísmico permanece com 2 segundos de conjuração e 3 segundos de atordoamento.
- Incluído teste de caracterização da soma do bônus sem substituir os atributos resolvidos.
- Versão PATCH: 2.41.355 → 2.41.356.

## 2.41.355 — tornar robusta a recuperação da árvore Git (27/12/2026)

- Documentado como extrair o SHA da árvore diretamente do objeto da branch e, como alternativa, consultar o commit pelo HEAD confirmado.
- Diferenciado SHA de commit, árvore e blob; resposta truncada não pode ser tratada como ausência do dado.
- Exigido registrar o erro real e esgotar as consultas alternativas antes de interromper uma alteração.
- Versão PATCH: 2.41.354 → 2.41.355.

## 2.41.354 — ajustar custos de energia das habilidades de três waifus (27/12/2026)

- Orca: custo da habilidade ativa atualizado para 15 de Energia.
- Globina Xamã: custo da habilidade ativa atualizado para 20 de Energia.
- Diana: custo da habilidade ativa atualizado para 10 de Energia.
- Atualizadas as expectativas do teste de caracterização das habilidades.
- Versão PATCH: 2.41.353 → 2.41.354.

## 2.41.353 — corrigir os ganhos de Energia máxima por atributo (27/12/2026)

- Removido o ganho de Energia máxima da Agilidade.
- Vitalidade passa a conceder +1 de Energia máxima por ponto, em vez de +10.
- Poder Interno mantém +1 de Energia máxima por ponto; energia base permanece 30.
- Corrigida a expectativa do teste para 32 de Energia máxima com um ponto em cada atributo.
- Versão PATCH: 2.41.352 → 2.41.353.

## 2.41.352 — ajustar energia base e ganhos dos atributos (27/12/2026)

- Reduzida a Energia máxima base do jogador de 100 para 30.
- Agilidade concede +1 de Energia máxima por ponto distribuído.
- Poder Interno também concede +1 de Energia máxima por ponto, mantendo seus demais efeitos.
- Versão PATCH: 2.41.351 → 2.41.352.

## 2.41.351 — ajustar preço da Poção de Qualidade Máxima (27/12/2026)

- Atualizado o preço da Poção de Qualidade Máxima de 100 para 1.000.000 Gold na loja.
- Compra continua usando o catálogo compartilhado, validado também pelo servidor.
- Adicionada asserção do novo preço ao teste da loja.
- Versão PATCH: 2.41.350 → 2.41.351.

## 2.41.350 — refazer o preenchimento de HP e EN (27/12/2026)

- Removida a implementação anterior de gradientes, brilho, sombra e marca de extremidade.
- Reconstruído o preenchimento com uma única cor sólida por recurso: vermelho vivo no HP e azul elétrico na EN.
- A largura acompanha diretamente o percentual atual; a área não preenchida permanece transparente para mostrar o canal escuro da moldura.
- Mantidos os valores, cálculos, moldura, perfil e atualização dos recursos.
- Versão PATCH: 2.41.349 → 2.41.350.

## 2.41.349 — intensificar as cores das barras HP e EN (27/12/2026)

- Substituída a paleta desbotada por vermelho mais saturado no HP e azul elétrico na EN.
- Reduzidas as camadas de brilho branco e sombra escura para preservar a intensidade das cores.
- Mantidos o preenchimento proporcional, gradiente estável, recorte, moldura e renderização dos valores.
- Versão PATCH: 2.41.348 → 2.41.349.

## 2.41.348 — reconstruir o preenchimento dinâmico da HUD (27/12/2026)

- Refeito o preenchimento de HP e EN com texturas de alta resolução, gradiente ancorado à largura total do canal e recorte proporcional ao valor atual.
- A extremidade do preenchimento acompanha o percentual sem arredondar indevidamente os dois lados; brilho e sombra internos são recortados ao preenchimento.
- Valores renderizados em resolução 4x, com tamanho adaptativo, contorno e contraste reforçados.
- Texturas reutilizadas e atualizadas somente quando o percentual muda; removidas no encerramento da HUD.
- Preservadas a arte original da moldura, as fontes dos valores, os cálculos de status e os controles da HUD.
- Versão PATCH: 2.41.347 → 2.41.348.

## 2.41.347 — corrigir legibilidade das barras e camada dos modais (27/12/2026)

- Ajustados o início e a largura dos preenchimentos para acompanhar melhor os canais da moldura.
- Valores de HP/EN centralizados e renderizados em resolução 3x, com contorno reforçado para melhorar a nitidez.
- Camada dos painéis modais elevada acima do retrato da HUD, evitando que ele permaneça iluminado ou interativo sobre o fundo escurecido.
- Preservados dados, cálculos, atualização, clique no retrato, habilidades, poções e ataque.
- Versão PATCH: 2.41.346 → 2.41.347.

## 2.41.346 — integrar moldura única do perfil e barras (27/12/2026)

- Integrada a arte enviada `HUD_perfil_hp_energia_1086x362.png` como composição única de perfil, HP e energia.
- Retrato da skin permanece carregado pelo HTML e foi alinhado à abertura da moldura; clique continua abrindo o Perfil.
- Preenchimentos e valores de HP/EN continuam dinâmicos no Phaser; habilidades, poções, ataque e MENU não foram alterados.
- Versão PATCH: 2.41.345 → 2.41.346.

## 2.41.345 — redesenhar o perfil e as barras de status (27/12/2026)

- Aplicada a moldura ilustrada dourada já existente para HP e energia; preenchimentos dinâmicos vermelho e azul permanecem ligados aos valores do jogador.
- Retrato redesenhado como janela arqueada de metal envelhecido, com fundo azul profundo e arte preservada sem recorte.
- Preservados clique para abrir o Perfil, cálculos e atualização dos recursos; habilidades, poções e ataque não foram alterados.
- Versão PATCH: 2.41.344 → 2.41.345.

## 2.41.344 — simplificar o retrato e as barras de status (27/12/2026)

- Removido o formato de brasão e o recorte poligonal do retrato da HUD; aplicada moldura única compacta, preservando a arte inteira.
- Substituídas as barras facetadas por trilhas retas arredondadas em painel escuro translúcido, com rótulos e valores alinhados.
- Preservados dados, cálculos, atualização, clique para abrir o Perfil e controles de combate.
- Versão PATCH: 2.41.343 → 2.41.344.

## 2.41.343 — redesenhar perfil e barras de status (27/12/2026)

- Substituído o cartão retangular do retrato por um brasão vertical integrado à arte do personagem.
- Substituídas as barras HP/EN arredondadas e seu painel por lâminas facetadas metálicas com preenchimentos vermelho e azul.
- Mantidos valores, proporções, atualização, clique para abrir o Perfil e demais interações; habilidades e controles de combate não foram alterados.
- Versão PATCH: 2.41.342 → 2.41.343.

## 2.41.342 — restaurar o layout original das habilidades (27/12/2026)

- Restaurado integralmente o CSS dos controles de combate para a versão existente em 2.41.339, anterior às alterações visuais dos slots.
- Preservados os ajustes do Perfil, das barras HP/energia, do retrato e do MENU; nenhuma mecânica de habilidade foi alterada.
- Versão PATCH: 2.41.341 → 2.41.342.

## 2.41.341 — simplificar os slots de habilidades (27/12/2026)

- Slots de habilidades e poções usam uma única borda circular fina, com interior totalmente transparente.
- Removidos fundos, aros concêntricos, brilhos e pseudo-molduras decorativas dos slots.
- Slot vazio mantém exatamente a mesma moldura e transparência do slot equipado.
- Arte da habilidade permanece dentro do slot; recarga e ativação automática continuam funcionais. O indicador automático deixa de usar medalhão circular.
- Versão PATCH: 2.41.340 → 2.41.341.

## 2.41.340 — refinar acabamento visual da HUD (27/12/2026)

- Retrato recebe moldura metálica em camadas e detalhes de canto, sem alterar arte, dimensões ou interação.
- Slots de habilidades, poções e ataque recebem acabamento de metal e brilho interno mais elaborado, preservando tamanho, posição, arraste, cooldowns e indicadores automáticos.
- Botão MENU recebe moldura ornamental e tipografia serifada, mantendo sua área de toque e ação.
- Barras HP/EN recebem relevo interno, realce de preenchimento e detalhe central no divisor, sem alterar valores ou proporções.
- Versão PATCH: 2.41.339 → 2.41.340.

## 2.41.339 — aprimorar visual da HUD e das barras do Perfil (27/12/2026)

- Atualizado o acabamento da moldura superior de HP e energia, com fundo azul-marinho, contorno metálico e preenchimentos mais definidos.
- Aplicada moldura discreta ao retrato, preservando a arte, o enquadramento e o toque para abrir o Perfil.
- Harmonizadas as barras de vida e energia do Perfil com a identidade visual da HUD.
- Preservados valores, proporções, cálculos, regeneração, consumo e interações.
- Versão PATCH: 2.41.338 → 2.41.339.

## 2.41.338 — recuperar a sincronização na tentativa de atualização (27/12/2026)

- Corrigida a tentativa de atualização após uma falha de gravação na nuvem: a fila bloqueada não impede mais uma nova tentativa.
- O botão reutiliza o último estado completo mantido pelo SaveManager e envia uma nova gravação com a revisão atual da conta.
- A sessão só é desbloqueada após confirmação do servidor; conflitos ou novas falhas mantêm o jogo bloqueado e preservam o estado em memória.
- Após a confirmação, o fluxo continua para o recarregamento da versão publicada.
- Versão PATCH: 2.41.337 → 2.41.338.

## 2.41.337 — ampliar e prolongar a animação da Mordida Congelante da Yuki (27/12/2026)

- Aumentada a área visual da animação de 180 × 180 para 240 × 240.
- Reduzida a velocidade de reprodução de 12 para 6 quadros por segundo efetivos, prolongando os oito quadros de aproximadamente 0,67 s para 1,33 s.
- Mantidos os oito quadros originais, a transparência, o acompanhamento do alvo e os efeitos mecânicos da habilidade.
- Versão PATCH: 2.41.336 → 2.41.337.

## 2.41.336 — publicar atualização oficial e exigir atualização dos clientes (27/12/2026)

- Gerado `app-version.json` no build com a versão visível e o SHA do commit publicado.
- Clientes ativos consultam a versão oficial periodicamente e ao retornar à aba do jogo.
- Quando uma versão nova é detectada, a interface bloqueia a interação, grava o estado atual e aguarda a confirmação da sincronização na nuvem antes de reiniciar.
- Se o salvamento não for confirmado, o cliente permanece bloqueado e oferece nova tentativa, sem descartar o progresso.
- O workflow de publicação oficial passa a conferir a versão e o SHA efetivamente servidos pelo domínio após o deploy.
- Versão PATCH: 2.41.335 → 2.41.336.

## 2.41.335 — reduzir e aproximar os controles da HUD (27/12/2026)

- Reduzido o diâmetro dos slots de poções, habilidades e ataque de 46 px para 44 px.
- Reduzido o espaçamento vertical entre os controles de 10 px para 6 px.
- Mantidos os alvos de toque mínimos de 44 px e o botão automático integrado ao slot.
- Versão PATCH: 2.41.334 → 2.41.335.

## 2.41.334 — permitir desequipar poções pelo baú (27/12/2026)

- Ao selecionar uma poção no BAÚ, cada espaço que contém essa mesma poção oferece a ação de desequipar.
- A ação limpa somente o espaço correspondente; a quantidade no inventário não é consumida.
- Os demais espaços continuam oferecendo equipar quando houver unidade disponível.
- Versão PATCH: 2.41.333 → 2.41.334.

## 2.41.333 — corrigir toque nos slots vazios de poção (27/12/2026)

- O toque simples em um slot vazio de poção abre o painel BAÚ no encerramento do gesto.
- A abertura é tratada junto ao ciclo de ponteiro da HUD para não ser cancelada pelo detector de arraste/pressionamento longo.
- Mantidos o arraste dos controles, o uso de poções equipadas e os demais slots.
- Versão PATCH: 2.41.332 → 2.41.333.

## 2.41.332 — abrir o baú pelo slot vazio de poção (27/12/2026)

- Ao tocar em um dos espaços vazios de poção na HUD, o jogo abre diretamente o painel BAÚ.
- Mantido o comportamento dos espaços preenchidos: o toque continua usando a poção equipada.
- Versão PATCH: 2.41.331 → 2.41.332.

## 2.41.331 — reservar unidades de poções por espaço (27/12/2026)

- Cada espaço rápido agora reserva uma unidade disponível do consumível equipado.
- Impedida a duplicação do mesmo item entre espaços quando o inventário não possui unidades suficientes.
- Slots antigos com reservas acima do estoque são reconciliados, preservando os primeiros espaços válidos.
- Seletor de poções e botões do inventário mostram somente unidades ainda disponíveis para equipar.
- Versão PATCH: 2.41.330 → 2.41.331.

## 2.41.330 — liberar o terceiro espaço de poção (27/12/2026)

- Corrigida a validação de índice do equipamento rápido: os três espaços agora aceitam os índices 0, 1 e 2.
- Preservados os fluxos existentes de seleção, remoção, uso e persistência.
- Versão PATCH: 2.41.329 → 2.41.330.

## 2.41.329 — centralizar os ícones das poções (27/12/2026)

- Recuperado o enquadramento próprio das poções: arte com 64% da área do slot, posicionada exatamente no centro.
- Preservados tamanho, posição, moldura, arraste, indicador A e comportamento dos slots.
- Versão PATCH: 2.41.328 → 2.41.329.

## 2.41.328 — recuperar o indicador A compacto (27/12/2026)

- Restaurado o medalhão visual de 19 × 19 px e o posicionamento histórico no canto superior direito de cada slot.
- Preservado o alvo de toque de 44 × 44 px sem ampliar visualmente o indicador.
- Mantidos layout, dimensões, posições, arraste, habilidades, poções e lógica de ativação automática.
- Versão PATCH: 2.41.327 → 2.41.328.

## 2.41.327 — integrar o indicador A ao slot da HUD (27/12/2026)

- Reposicionado o alvo de toque do indicador A para que seu medalhão fique ancorado no canto superior direito da habilidade ou poção.
- O indicador acompanha o slot durante o arraste e não possui posição independente; o centro da arte permanece livre.
- Preservado o alvo de toque de 44 px e a alternância automática.
- Versão PATCH: 2.41.326 → 2.41.327.

## 2.41.326 — restaurar o acabamento original da HUD (27/12/2026)

- Recuperado o acabamento visual anterior à primeira reorganização da HUD: botões circulares azul-marinho com moldura dourada dupla, aro de recarga e ícone de autoataque bronze/dourado animado.
- Restaurado o indicador automático pequeno no canto superior direito, preservando a área de toque mínima de 44 px.
- Mantidos o layout vertical atual, os slots de poção, o reposicionamento por toque e arraste e a lógica de combate.
- Versão PATCH: 2.41.325 → 2.41.326.

## 2.41.325 — restaurar o indicador compacto de automático (27/12/2026)

- Restaurado o desenho do botão A da versão 2.41.323: disco dourado compacto, letra serifada de 12 px e exterior transparente.
- Preservados o alvo de toque de 44 px, a posição, a alternância automática e os estados ligado/desligado.
- Versão PATCH: 2.41.324 → 2.41.325.

## 2.41.324 — restaurar o medalhão do controle automático (27/12/2026)

- O botão "A" de ativação/desativação automática das habilidades e do uso automático das poções recebe o medalhão dourado com centro escuro, anéis metálicos e letra serifada, seguindo a referência visual antiga enviada.
- Mantidos o comportamento de alternância, o alvo de toque de 44 px, a posição e os estados ligado/desligado.
- Versão PATCH: 2.41.323 → 2.41.324.

## 2.41.323 — preencher os slots com os ícones de habilidade (27/12/2026)

- Os ícones das três habilidades passam a ocupar 100% da área interna dos slots, removendo o recuo de 3 px e a redução anterior para 76%.
- Preservados o diâmetro, o contorno, a posição e o espaçamento dos controles; poções e ataque não são afetados.
- Versão PATCH: 2.41.322 → 2.41.323.

## 2.41.322 — integrar novos ícones de habilidade e animação da Yuki (27/12/2026)

- Atualizadas as referências dos dez ícones de habilidade enviados, sem alterar o desenho, a dimensão ou o posicionamento dos slots.
- Integrada a spritesheet transparente de oito quadros da Mordida Congelante da Yuki ao carregamento e ao registro de animações; o efeito acompanha o alvo.
- Incluída validação do PNG da animação (512 × 256, RGBA, oito quadros de 128 × 128).
- Versão PATCH: 2.41.321 → 2.41.322.

## 2.41.321 — padronizar ícones de habilidade sem molduras internas (27/12/2026)

- Slots de habilidade mantêm fundo transparente e passam a usar um único contorno dourado fino.
- Ícones exibidos a 76% do diâmetro, centralizados sem ampliação forçada; removidos fundos e molduras circulares de quatro artes por meio de derivados SVG transparentes.
- Poções, ataque, posição dos controles e indicadores automáticos permanecem inalterados.
- Versão PATCH: 2.41.320 → 2.41.321.

## 2.41.320 — corrigir escala e centralização das artes de habilidade (27/12/2026)

- Os ícones das habilidades agora são posicionados absolutamente no centro do slot e ampliados em 1,6×, recortando as margens transparentes pelo limite circular.
- A alteração afeta somente os ícones das habilidades; posições, dimensões e espaçamento dos slots, poções e ataque permanecem inalterados.
- Versão PATCH: 2.41.319 → 2.41.320.

## 2.41.319 — ajustar o enquadramento dos ícones de habilidade (27/12/2026)

- Ampliados e centralizados os ícones das três habilidades dentro dos slots, usando 120% da área interna para compensar margens transparentes das artes.
- Preservados posição, tamanho, contorno e espaçamento dos slots, além dos indicadores de ativação automática, poções e ataque.
- Versão PATCH: 2.41.318 → 2.41.319.

## 2.41.318 — corrigir a grade de atributos em celulares (27/12/2026)

- A grade de atributos do Perfil passa a usar uma coluna em viewports de até 480 px, mantendo duas colunas em telas maiores.
- Os cartões ganham largura suficiente para exibir nome, valor e controles de ajuste sem sobreposição em celulares.
- Versão PATCH: 2.41.317 → 2.41.318.

## 2.41.317 — corrigir espaçamento e simplificar os círculos da HUD (27/12/2026)

- Corrigido o deslocamento vertical: removido um slot extra dos cálculos, mantendo 10 px entre ataque, habilidades e poções.
- Substituída a moldura dupla preenchida por um único contorno circular com fundo transparente em todos os sete controles.
- Versionada a chave de armazenamento do layout para não reaplicar posições antigas sobre a disposição inicial corrigida.
- Versão PATCH: 2.41.316 → 2.41.317.

## 2.41.316 — adicionar restauração do layout inicial da HUD (27/12/2026)

- Adicionada a opção CONFIGURAÇÕES DE HUD ao menu principal.
- Criado painel próprio com a ação RESTAURAR LAYOUT INICIAL.
- O reset remove as posições personalizadas salvas no navegador e reaplica os posicionamentos padrão definidos pela HUD; não altera habilidades, poções ou demais dados do jogador.
- Versão PATCH: 2.41.315 → 2.41.316.

## 2.41.315 — alinhar os controles da HUD em coluna (27/12/2026)

- Ataque, três habilidades e três poções passam a ocupar uma única coluna vertical à esquerda, seguindo a referência visual aprovada.
- Aplicado espaçamento uniforme de 10 px entre as bordas dos slots, mantendo o tamanho de 46 px e a margem segura da tela.
- Preservados o arraste individual e o salvamento automático das posições.
- Versão PATCH: 2.41.314 → 2.41.315.

## 2.41.314 — uniformizar ataque e expandir HUD para três poções (27/12/2026)

- Botão de ataque convertido para o mesmo componente circular e tamanho dos slots de habilidade, com a mesma mecânica de toque longo, arraste e salvamento.
- Restaurados os slots individuais de poção no mesmo padrão visual e mecânico das habilidades; agora são três.
- Expandidos para três os slots de poções e seus estados automático/manual no jogo, inventário e normalização de progresso no servidor.
- Mantido o reposicionamento direto por toque longo, sem menu de configuração.
- Versão PATCH: 2.41.313 → 2.41.314.

## 2.41.313 — permitir personalização e salvamento da posição dos controles HUD (27/12/2026)

- Ataque, três habilidades e duas poções podem ser movidos individualmente com toque longo e arraste.
- Posições salvas automaticamente por navegador e reaplicadas proporcionalmente em diferentes resoluções e orientações.
- Indicadores de ativação automática acompanham o respectivo slot; o seletor de poções abre junto ao slot selecionado.
- Listeners e temporizadores do arraste são liberados no encerramento da interface.
- Versão PATCH: 2.41.312 → 2.41.313.

## 2.41.312 — reorganizar HUD em meia-lua e normalizar slots de poção (27/12/2026)

- Reestruturada a grade para posicionar o ataque de 72 px na base esquerda e as três habilidades de 46 px em meia-lua compacta à direita.
- Removida a cápsula compartilhada das poções; cada poção voltou a usar um slot circular individual com o mesmo acabamento das habilidades.
- Mantidos os controles manuais/automáticos e os alvos de toque acessíveis.
- Versão PATCH: 2.41.311 → 2.41.312.

## 2.41.311 — reconstruir HUD de combate com grade única (27/12/2026)

- Removidas as camadas antigas e conflitantes de posicionamento dos controles do CSS geral.
- Criado um único componente CSS Grid ancorado à esquerda, com ataque maior e três habilidades próximas em arco.
- Mantidas as poções em cápsula vertical independente acima do grupo de combate, com controles automáticos e alvos de toque preservados.
- Versão PATCH: 2.41.310 → 2.41.311.

## 2.41.299 — reduzir a experiência dos níveis iniciais para 200 EXP (27/12/2026)\n\n- Requisito fixo de 200 EXP por nível do 1 ao 9, acelerando fortemente a chegada ao nível 10.\n- A partir do nível 10, a curva original de 4% por nível volta a ser aplicada, sem alteração da progressão de longo prazo.\n- Versão PATCH: 2.41.298 → 2.41.299.\n\n## 2.41.298 — acelerar a progressão inicial até o nível 10 (27/12/2026)

- Reduzida gradualmente a experiência necessária nos níveis 1 a 9, começando em 50% do requisito anterior e chegando ao valor normal no nível 10.
- Preservada a curva exponencial de crescimento de 4% por nível e mantidos integralmente os requisitos originais a partir do nível 10.
- Versão PATCH: 2.41.297 → 2.41.298.

## 2.41.297 — ajustar proporções e agrupamento dos controles da HUD (27/12/2026)

- Aumentadas a espessura e a legibilidade das barras HP/EN, limitando sua largura para não invadir a área do botão MENU.
- Agrupadas as três habilidades em uma linha inferior e as duas poções em uma linha superior, ambas alinhadas à direita e separadas do ataque básico.
- Aumentados os alvos de toque em telas estreitas para melhorar o uso no celular.
- Versão PATCH: 2.41.296 → 2.41.297.

## 2.41.296 — reorganizar HUD conforme layout de referência (27/12/2026)

- Movido o retrato de perfil para o topo esquerdo e reposicionadas as barras HP/EN ao lado, sem sobreposição.
- Reorganizados poções, habilidades e ataque em uma faixa horizontal na região inferior direita, com dimensões adaptadas a telas estreitas.
- Ajustado o reconhecimento de toque para considerar as áreas reais dos controles HTML; mantida livre a região inferior esquerda.
- Versão PATCH: 2.41.295 → 2.41.296.

## 2.41.295 — corrigir bloqueio de toques na HUD (27/12/2026)

- Corrigida referência à largura do viewport no hit-testing da HUD, que lançava `ReferenceError` durante o primeiro toque e interrompia a entrada de todos os gestos.
- Adicionada caracterização para garantir que o centro do mundo continue interativo e que os controles reposicionados sejam reconhecidos nas laterais corretas.
- Versão PATCH: 2.41.294 → 2.41.295.

## 2.41.294 — redistribuir os controles da HUD (27/12/2026)

- Transferidos habilidades e ataque automático para a lateral direita, com poções rápidas agrupadas à esquerda dos controles de combate.
- Reposicionado o acesso ao Perfil no canto inferior esquerdo; preservados o menu no topo direito e as barras de status no topo esquerdo.
- Ajustada a região de captura de toque para acompanhar os controles reposicionados e respeitar o espaço de interação do mundo.
- Versão PATCH: 2.41.293 → 2.41.294.

## 2.41.293 — reorganizar a HUD de combate (27/12/2026)

- Movido o botão MENU para o lado direito e reposicionado o retrato do Perfil junto à borda inferior.
- Substituída a moldura dupla inferior por barras compactas de HP e energia no topo, com preenchimentos independentes e acabamento minimalista.
- Preservados os valores e cálculos de vida e energia; removido o modelo visual ornamental anterior da HUD.
- Versão PATCH: 2.41.292 → 2.41.293.

## 2.41.292 — incluir Tharion na Resistência Glacial de Thea (27/12/2026)

- Incluído o Boss Tharion (`northern-gothic-war-chieftain`) entre as criaturas afetadas pela redução fixa de 30 pontos da passiva Resistência Glacial.
- Mantidos o dano mínimo recebido em 1 e as três espécies anteriormente cobertas.
- Versão PATCH: 2.41.291 → 2.41.292.

## 2.41.291 — aumentar a Resistência Glacial de Thea (27/12/2026)

- Aumentado de 10 para 30 o dano plano reduzido pela passiva Resistência Glacial contra Lobo Invernal, Golem de Gelo e Gigante de Gelo Ancião.
- Mantido o dano mínimo recebido em 1; demais passivas e habilidades de Thea permanecem inalteradas.
- Versão PATCH: 2.41.290 → 2.41.291.

## 2.41.290 — reduzir a escala do Lobo Invernal (27/12/2026)

- Reduzida em 15% a escala visual do Lobo Invernal nas quatro animações: parado, corrida, combate e morte.
- Preservados os atlas originais, pivôs, FPS, deslocamentos e demais skins.
- Versão PATCH: 2.41.289 → 2.41.290.

## 2.41.289 — separar publicação GitHub e Cloudflare (27/12/2026)

- Cada atualização da `main` continua publicando automaticamente no GitHub Pages.
- A Cloudflare Pages passa a publicar somente quando o autor aciona manualmente `Actions → Deploy → Run workflow` na branch `main`, sempre usando o código mais recente.
- Isso permite acumular alterações no GitHub Pages e enviar o conjunto completo à publicação oficial quando desejado.
- Versão PATCH: 2.41.288 → 2.41.289.

## 2.41.288 — corrigir conferência do deploy Cloudflare (27/12/2026)

- A publicação Cloudflare passou a validar a URL exclusiva retornada pelo Wrangler, em vez do hostname genérico que ainda pode responder com erro durante a propagação.
- A conferência aguarda a disponibilidade do deploy e confirma a versão exibida.
- Versão PATCH: 2.41.287 → 2.41.288.

## 2.41.287 — integrar publicação automática na Cloudflare Pages (26/12/2026)

- Criado o projeto Cloudflare Pages `harem-paradise` e associado o domínio `haremparadise.com.br`.
- O workflow da `main` gera um build independente com base na raiz do domínio e publica na Cloudflare Pages usando o segredo `CLOUDFLARE_API_TOKEN`.
- Mantida a publicação GitHub Pages para desenvolvimento; o Worker + D1 permanece independente.
- Versão PATCH: 2.41.286 → 2.41.287.

## 2.41.275 — preparar publicação independente no domínio oficial (26/12/2026)

- Mantido o GitHub Pages como publicação de desenvolvimento e teste a cada atualização da `main`.
- Preparado o Cloudflare Pages como publicação oficial para jogadores, acionada manualmente para um commit aprovado da `main` e destinada ao domínio `haremparadise.com.br`, após a ativação da zona DNS.
- Preservado o Worker + D1 como serviço independente de conta e salvamento de progresso.

## 2.41.274 — aumentar a vida base do Sentinela Caído (26/12/2026)

- Aumentada a vida base do Sentinela Caído de 2.200 para 5.000.

## 2.41.273 — restaurar seleção de destinos no portal da Base (26/12/2026)

- O portal da Base volta a abrir o painel de destinos; ilhas sem chave continuam retornando diretamente, e ilhas com chave mantêm a confirmação pelo painel.

## 2.41.272 — limitar confirmação de retorno aos mapas com entrada paga (26/12/2026)

- O painel “Retorno à Base” agora aparece somente no Bosque do Guardião e na Masmorra Glacial, que exigem chave de acesso.
- Nos demais mapas, o portal retorna diretamente à Base.

## 2.41.271 — reduzir novamente os indicadores de portal (26/12/2026)

- Reduzida em aproximadamente 17% a escala visual compartilhada dos indicadores, mantendo posição e área de interação.

## 2.41.270 — reduzir discretamente os indicadores de portal (25/12/2026)

- Reduzida em aproximadamente 13% a escala compartilhada dos indicadores, preservando a leitura e o posicionamento atual em todos os mapas.

## 2.41.269 — ajustar escala e posição dos indicadores de portal (25/12/2026)

- Reduzida a escala visual compartilhada dos indicadores em 45%, mantendo legibilidade no zoom mínimo sem competir com o cenário.
- Afastado o indicador da Base das construções; os demais mapas mantêm seus pontos de referência próprios.
- Removida a escala especial do Bosque para manter um único padrão entre mapas.

## 2.41.268 — padronizar indicadores de portal em todos os mapas (25/12/2026)

- Unificada a escala visual dos indicadores, independente do mapa e do zoom da câmera.
- Corrigido o posicionamento: o afastamento configurado agora é aplicado no mundo antes da compensação de escala, evitando que rótulos sejam deslocados para fora da tela.
- Removida a ampliação específica que fazia o indicador da Base destoar dos demais.

## 2.41.267 — manter indicador legível no zoom mínimo (25/12/2026)

- O marcador de retorno compensa dinamicamente o zoom lógico da câmera, mantendo tamanho legível à distância sem ampliar ou cobrir a ponte.
- Ampliada a área de toque; áreas explícitas passam a ter prioridade sobre os limites estreitos do sprite.

## 2.41.266 — ampliar indicador e área de toque da ponte (25/12/2026)

- Aumentada a escala do indicador de retorno e afastado mais para cima da ponte.
- Ampliada a área de interação para abranger a ponte e o próprio indicador, facilitando o toque em telas pequenas.

## 2.41.265 — melhorar indicador e confirmação de retorno dos portais (25/12/2026)

- Reduzido o tamanho do indicador do portal e de seus textos; reposicionado acima da estrutura para não cobrir a ponte.
- Portais de ilhas passam a indicar “RETORNO / TOQUE PARA VOLTAR”.
- O toque no portal em qualquer ilha fora da Base abre o painel “RETORNO À BASE” em vez de viajar imediatamente. A saída exige selecionar a Base no painel.

## 2.41.264 — reorganizar destinos no painel de ilhas (25/12/2026)

- Movido o Bosque do Guardião para logo após a Floresta dos Novatos e antes da Cordilheira Nefasta.
- Atualizada a ordem do catálogo, que é a fonte usada pelo painel de escolha; nenhum requisito de acesso foi alterado.

## 2.41.263 — tornar estruturas inteiras tocáveis (25/12/2026)

- Substituída a detecção por máscara de pixels por uma área retangular baseada nos limites visuais completos do sprite, com tolerância adicional para toque.
- A árvore ancestral pode ser ativada tocando em qualquer ponto de sua estrutura, sem procurar o texto ou uma abertura específica.
- Removida a área artificial isolada do indicador do portal; o mesmo padrão beneficia portais e demais estruturas interativas com sprite.

## 2.41.262 — corrigir a área de toque do portal da Floresta dos Novatos (25/12/2026)

- Criada uma área de toque explícita sobre o indicador visual “PORTAL / TOQUE PARA VIAJAR” da Árvore Ancestral.
- A área do indicador é verificada antes da máscara alfa da árvore, que antes interceptava a interação e deixava o texto sem alvo tocável.
- Mantido o toque na arte da árvore, o alcance de aproximação e o destino da interação.

## 2.41.261 — iniciar no zoom mínimo (25/12/2026)

- Alterado o zoom inicial da câmera de 0,18× para 0,12×, igualando-o ao mínimo permitido.
- Mantido o intervalo de zoom de 0,12× a 0,6× e o comportamento da pinça.
- Versão PATCH: 2.41.260 → 2.41.261.

## 2.41.260 — ampliar o limite de afastamento da câmera (25/12/2026)

- Reduzido o zoom mínimo de 0,18× para 0,12×, permitindo afastar mais a câmera pela pinça.
- Mantido o zoom inicial em 0,18× e o limite de aproximação em 0,6×.
- Versão PATCH: 2.41.259 → 2.41.260.

## 2.41.259 — unificar o acompanhamento da câmera (25/12/2026)

- Centralizado o movimento da câmera em um único interpolador controlado por delta, removendo a alternância entre `startFollow` do Phaser e retorno manual.
- Formalizados os modos FOLLOW, MANUAL e RETURN; o arraste suspende o acompanhamento, e a ordem de movimento retorna à posição do jogador antes de retomar FOLLOW.
- Aumentada a resposta do acompanhamento e acelerada a retomada após arraste, com convergência explícita para eliminar deslocamento residual.
- Preservados zoom, pinça, arraste, limites do mundo, viewport lógico e câmera HUD.
- Incluída cobertura dos estados e da convergência nos testes de câmera.
- Versão PATCH: 2.41.258 → 2.41.259.

## 2.41.258 — unificar o toque das estruturas e portais (25/12/2026)

- As interações passam a validar o pixel opaco do asset renderizado, usando os limites reais do objeto e uma tolerância curta para toque.
- Removidas as áreas manuais como referência principal, incluindo o retângulo excessivo da loja.
- Portais com arte e a árvore ancestral usam o próprio objeto visual como alvo; estruturas sem asset interativo mantêm fallback geométrico.
- Preservados os limites de aproximação e as ações de cada interação.
- Versão PATCH: 2.41.257 → 2.41.258.

## 2.41.257 — reposicionar o portal da Tundra Boreal (25/12/2026)

- Movido o portal da região Glacial para norte, de Y=7998 para Y=7700, afastando-o da borda inferior da ilha.
- Preservados o ponto de aproximação, o alcance de interação, a escala e a arte do portal.
- Versão PATCH: 2.41.256 → 2.41.257.

## 2.41.256 — persistir sacrifícios pelo comando protegido (25/12/2026)

- O Altar Demoníaco passa a executar `waifu.sacrifice` no servidor, que remove as cartas e credita as Moedas Demoníacas na mesma transação.
- Removida a mutação local seguida de snapshot assíncrono, que podia exibir o resultado sem confirmação durável e restaurar cartas após recarregar.
- Incluídos testes do comando autoritativo e da rejeição de cartas alocadas na Casa.
- Versão PATCH: 2.41.255 → 2.41.256.

## 2.41.255 — ampliar as colisões das estruturas da Base (25/12/2026)

- Ajustadas as áreas de bloqueio das oito estruturas da Base para acompanhar melhor a largura de suas fundações visuais.
- Mantida a colisão elíptica e a posição de ancoragem; o jogador continua podendo contornar as estruturas.
- Incluído teste para impedir colisões ausentes ou estreitas demais no layout da Base.
- Versão PATCH: 2.41.254 → 2.41.255.

## 2.41.254 — suavizar trajetórias do personagem (25/12/2026)

- Simplificada a rota calculada em grade por meio de atalhos com linha de visão livre e validação contínua de área caminhável.
- Reduzidas as mudanças frequentes de direção em segmentos curtos, preservando desvios necessários para contornar obstáculos.
- Versão PATCH: 2.41.253 → 2.41.254.

## 2.41.253 — orientar corrida pela rota, não pela separação (25/12/2026)

- A direção visual do jogador passa a seguir o próximo segmento da rota de navegação.
- O desvio lateral usado para evitar sobreposição entre atores deixa de alimentar a orientação da animação, eliminando oscilações artificiais do vetor de movimento.
- Versão PATCH: 2.41.252 → 2.41.253.

## 2.41.252 — estabilizar a direção da animação de corrida (25/12/2026)

- Adicionada margem angular de histerese na seleção das oito direções do personagem.
- Evita alternância rápida entre animações direcionais quando o vetor de movimento oscila próximo à fronteira entre dois sentidos; correção compartilhada por todas as skins.
- Versão PATCH: 2.41.251 → 2.41.252.

## 2.41.251 — reorganizar o Vestiário e incluir desarme de skin (25/12/2026)

- Migrado o Vestiário para o painel de tela cheia usado nas interfaces recentes, com grade rolável e ações explícitas por carta.
- Identificação visível da skin equipada; ação `DESEQUIPAR` retorna ao Novato e persiste `selectedSkinId`.
- Removidos textos descritivos do painel.
- Versão PATCH: 2.41.250 → 2.41.251.

## 2.41.250 — integrar as cartas Skin Flamejante e Skin Slime (25/12/2026)

- Associadas as cartas WebP enviadas aos IDs de skin já existentes: Skin Flamejante (`skin_01`) e Skin Slime (`skin_2`).
- Atualizados os nomes exibidos na Loja e no Vestiário; os atlas de quatro animações já existentes continuam sendo usados.
- As cartas passam a aparecer no Vestiário para contas que já as possuem e podem ser equipadas; a compra única por 10 Gold permanece validada pelo Worker.
- Incluída validação das duas cartas WebP e atualizado o teste da Loja para incluir Lobo Invernal.
- Versão PATCH: 2.41.249 → 2.41.250.

## 2.41.249 — ajustar contato do Lobo Invernal com o chão (25/12/2026)

- Deslocado somente o sprite da animação parado 24 unidades de mundo para baixo, proporcional à escala.
- Mantidas a pose original e a posição da sombra; corrida, combate e morte não foram alterados.
- Versão PATCH: 2.41.248 → 2.41.249.

## 2.41.248 — reduzir a escala visual do personagem (25/12/2026)

- Reduzida em 20% a escala-base do personagem, de 1,35 para 1,08.
- A redução é compartilhada por todas as animações e skins; proporções relativas entre estados são preservadas.
- A sombra acompanha a escala-base pelo cálculo existente.
- Versão PATCH: 2.41.247 → 2.41.248.

## 2.41.247 — aplicar a nova corrida do Lobo Invernal (25/12/2026)

- Ligado o JSON atualizado ao PNG enviado `lobo-corrida-8x8-2048.png`.
- A corrida usa o pivô declarado no novo atlas (0,8652) e 12 FPS, conforme os metadados.
- O validador passa a conferir o arquivo PNG efetivamente utilizado pelo runtime.
- Mantidas as outras três animações, sem alterações.
- Versão PATCH: 2.41.246 → 2.41.247.

## 2.41.246 — ajustar animações e validar os atlas do Lobo Invernal (25/12/2026)

- Definidos FPS-base específicos para parado (6), corrida (5), combate (8) e morte (8), respeitando o multiplicador global do runtime.
- Incluída validação da carta, retrato, dimensões, oito direções e oito quadros por estado nos quatro atlas do Lobo Invernal.
- Corrigida a documentação da estrutura e removido o arquivo residual inválido `8.png`, sem referências no código.
- Versão PATCH: 2.41.245 → 2.41.246.

## 2.41.245 — integrar a skin Lobo Invernal (25/12/2026)

- Cadastrada a carta Lobo Invernal com arte 2:3 e retrato próprios.
- Integrados os atlas enviados para parado, corrida, combate e morte, com sequências direcionais e FPS definidos pelos metadados disponíveis.
- Ampliado o carregador para reconhecer atlas nomeados com frames em objeto e animações direcionais explícitas.
- Lobo Invernal disponível na Loja por 10 Gold e no Vestiário após a aquisição.
- Versão PATCH: 2.41.244 → 2.41.245.

## 2.41.238 — corrigir validação dos assets da skin Novato (24/12/2026)

- Corrigidos os identificadores locais do validador para evitar colisão com as variáveis já usadas na validação da Skin 02.
- Versão PATCH: 2.41.237 → 2.41.238.

## 2.41.237 — integrar a skin Novato e vender as outras cartas (24/12/2026)

- Integrada Novato como skin inicial: novas contas recebem sua carta e começam com ela equipada.
- Ligadas as animações de parado, corrida, combate e morte aos arquivos existentes; o contact sheet de parado é preparado em memória, sem alterar o original.
- Integradas a carta e a imagem de perfil WebP de Novato.
- Loja vende Skin Original e Skin 02 por 10 Gold cada; o Worker valida saldo, preço e propriedade única.
- Vestiário apresenta todas as cartas possuídas, usando a arte da carta e a prévia de perfil.
- Incluída validação dos assets de Novato e Skin 02 no prebuild.
- Versão PATCH: 2.41.236 → 2.41.237.

## 2.41.236 — separar cartas de skin da coleção de waifus (24/12/2026)

- Removida a transformação concedida por waifu e os controles de ativação no Perfil.
- Criada propriedade única de cartas de skin em coleção própria, protegida pelo servidor e independente do equipamento de waifus.
- O Vestiário lista somente cartas possuídas; a seleção é salva em `selectedSkinId`.
- Recompensas autorizadas passam a aceitar cartas de skin únicas (`skin-card`); nenhuma fonte de drop foi inventada.
- Saves antigos preservam a Skin 2 quando a transformação estava ativa na migração.
- Versão PATCH: 2.41.235 → 2.41.236.

## 2.41.235 — adicionar o vestiário ao menu (24/12/2026)

- Adicionada a entrada Vestiário ao menu principal.
- Criado painel próprio com retratos das skins disponíveis, indicação da skin equipada e seleção integrada ao SkinManager.
- A troca carrega os atlas sob demanda e impede conflito com transformação de skin concedida por waifu ativa.
- Versão PATCH: 2.41.234 → 2.41.235.

## 2.41.234 — remover módulos de interface sem consumidores (24/12/2026)

- Removidos seis painéis antigos do sistema Phaser que não possuem importadores nem referências de execução ou testes.
- Removida a moldura Phaser exclusiva desses painéis; os painéis HTML ativos continuam usando `src/ui/frames/PanelFrame.js`.
- Preservados `MenuButton.js` e os painéis HTML atuais, que possuem consumidores ativos.
- Versão PATCH: 2.41.233 → 2.41.234.

## 2.41.233 — limpar arquivos inválidos e alinhar documentação (24/12/2026)

- Removidos cinco arquivos residuais de 1 byte, sem referências no código, catálogos ou validadores.
- Corrigida a documentação da tela de carregamento para refletir a alternância real de 1,5 segundo.
- Corrigida a descrição de segurança da persistência para refletir a allowlist de `POST /v1/state` e os comandos protegidos de `POST /v1/commands`.
- Nenhum módulo de gameplay, asset válido ou infraestrutura remota foi removido.
- Versão PATCH: 2.41.232 → 2.41.233.

## 2.41.232 — acelerar a alternância das artes de carregamento (24/12/2026)

- Reduzido o intervalo entre as quatro artes da tela de carregamento de 3,5 para 1,5 segundo.
- Mantida a transição gradual entre as imagens.
- Versão PATCH: 2.41.231 → 2.41.232.

## 2.41.231 — aprimorar a marca e a alternância das artes de carregamento (24/12/2026)

- Removido o texto promocional genérico da tela de carregamento e da tela inicial.
- Refeito o tratamento tipográfico de Harem Paradise com acabamento dourado, contorno e profundidade, ajustado para telas móveis.
- Reduzido o intervalo de alternância das quatro artes de carregamento de 7 para 3,5 segundos; mantido o efeito de transição.
- Confirmada a presença dos quatro arquivos WebP referenciados pelo catálogo de carregamento.
- Versão PATCH: 2.41.230 → 2.41.231.

## 2.41.230 — atualizar a identidade do jogo para Harem Paradise (24/12/2026)

- Atualizado o nome visível no carregamento, na tela inicial e no título da página para Harem Paradise.
- Atualizado o nome de exibição do aplicativo Android no Capacitor, mantendo o identificador de pacote existente para preservar a identidade técnica da instalação.
- Atualizados README, agente e documentos de arquitetura/estado para refletir o nome oficial.
- O nome do repositório GitHub permanece `Colecionador`; a integração disponível não oferece operação de renomeação do repositório.
- Versão PATCH: 2.41.229 → 2.41.230.

## 2.41.229 — integrar as quatro artes coletivas à tela de carregamento (24/12/2026)

- Substituídas as três artes individuais antigas pelas quatro ilustrações coletivas enviadas para a tela de carregamento.
- Ajustada a composição para preservar a imagem vertical inteira, com fundo desfocado preenchendo o espaço restante em diferentes proporções de tela.
- A rotação agora alterna as quatro artes a cada 7 segundos, com transição suave.
- Removidos os arquivos antigos não utilizados.
- Versão PATCH: 2.41.228 → 2.41.229.

## 2.41.227 — entrar diretamente com sessão Google ativa (24/12/2026)

- A restauração de uma conta Google já cadastrada inicia o jogo diretamente, sem exibir novamente a tela de cadastro e login.
- A entrada apresenta uma saudação breve com o primeiro nome da conta.
- A tela de acesso foi compactada, teve informações redundantes removidas e só aparece quando é necessária uma ação de conta.

## 2.41.226 — criar tela inicial com cadastro e acesso Google (24/12/2026)

- Criada uma tela inicial separada do carregamento do mundo, com ações distintas para criar uma conta e entrar em uma conta existente.
- O cadastro e o acesso usam exclusivamente Google; a API verifica a existência do registro antes de permitir o login ou criar o progresso inicial.
- O jogo só inicia após autenticação e carregamento confirmado do estado da conta na nuvem.

## 2.41.225 — liberar autenticação antes de iniciar o jogo (24/12/2026)

- O painel de conta Google passa a ficar acima da tela de carregamento, permitindo que novos jogadores autentiquem antes da criação do Phaser.
- Mantida a inicialização do jogo somente após autenticação e carregamento confirmado do estado da conta na nuvem.

## 2.41.224 — proteger a progressão no servidor (24/12/2026)

- `POST /v1/state` passou a aceitar somente uma allowlist de campos do cliente e preserva no D1 inventário, Gold, coleção, intimidade, Casa e garantia de qualidade.
- Ativado `POST /v1/commands` com hash, revisão esperada, recibos idempotentes e transações D1 para compras, consumo, presentes, sacrifício, Casa, troca da estátua e recompensas.
- Compras, consumo, presentes/intimidade, sacrifício e alocação da Casa atualizam o cliente somente após confirmação do servidor.
- Drops de monstros e Bosses, Gold, itens, criação das cartas e qualidade passam a ser calculados no Worker usando os catálogos e resolvers existentes.
- Contas sem marca de autoridade recebem defaults protegidos no servidor; nenhum valor antigo desses campos é importado.
- Limite mantido: o Phaser ainda declara a morte; o servidor controla a recompensa, mas não comprova que o combate ocorreu legitimamente.

## 2.41.223 — corrigir a arquitetura de autoridade da progressão (24/12/2026)

- Definido que o Phaser permanece responsável pelo mundo e por toda a simulação de combate; o backend fica restrito a operações persistentes protegidas via HTTP e D1.
- Removida da arquitetura-alvo a exigência de Durable Object, WebSocket, tick, navegação, IA e combate no servidor. A infraestrutura de sessão da versão anterior permanece publicada, mas sem integração no cliente e sem novas funcionalidades planejadas.
- Especificados os campos protegidos, comandos transacionais, recibos idempotentes e bloqueio obrigatório de sobrescrita por snapshots.
- Registrado o limite de confiança dos drops: o servidor pode controlar tabela, recompensa e qualidade, mas não provar uma morte detectada somente no cliente.
- Nenhuma operação de progressão foi migrada nesta atualização; `POST /v1/commands` continua desabilitado e `POST /v1/state` ainda aceita snapshots completos.

## 2.41.222 — implementar infraestrutura de sessão autoritativa (24/12/2026)

- Adicionado o Durable Object SQLite `GameSession` e o binding `GAME_SESSIONS` no Worker.
- Criado o fluxo autenticado de emissão/renovação de ticket vinculado ao UID Firebase; tickets aleatórios são armazenados como hash, expiram em 30 segundos e só podem ser consumidos uma vez.
- Implementado WebSocket hibernável com snapshot de transporte, sequência monotônica e reconexão por novo ticket.
- Intenções de movimento, alvo, ataque e habilidade permanecem bloqueadas com `SIMULATION_NOT_READY`; nenhuma simulação, recompensa ou mutação de progresso foi habilitada.

## 2.41.221 — definir arquitetura de combate autoritativo (24/12/2026)

- Documentada a separação entre simulação autoritativa no servidor e apresentação no Phaser.
- Definida a necessidade de sessão por jogador com Durable Object/WebSocket; a configuração atual do Worker possui somente binding D1.
- Especificados os contratos de movimento, ataque, habilidades, spawn, dano, morte, recompensas e idempotência.
- Definida a migração de inventário, sacrifício e intimidade, incluindo bloqueio de snapshots que tentem sobrescrever campos protegidos.
- Nenhum comando foi habilitado e nenhuma mutação de gameplay foi migrada nesta etapa.

## 2.41.220 — preparar banco para comandos de progressão (24/12/2026)

- Criada a migração D1 `0002` com recibos de comandos por conta, chave de idempotência, hash do pedido, resposta confirmada e revisão resultante.
- Documentado o contrato de comandos e o fluxo transacional para impedir reaplicação e concorrência perdida.
- Mantido `player_saves.state_json` como agregado canônico; nenhuma tabela paralela de inventário ou coleção foi criada.
- Interface, sistemas de gameplay e endpoint de comandos permanecem sem migração nesta etapa.

## 2.41.219 — tornar o progresso dependente da nuvem (24/12/2026)

- O progresso do jogador deixa de ser carregado ou gravado em armazenamento local; o SaveManager passa a manter somente estado transitório em memória.
- A inicialização do jogo exige autenticação Google e carregamento confirmado do estado da conta na API.
- Cada chamada de persistência envia imediatamente um snapshot atualizado à nuvem, sem debounce ou fila offline; falhas de gravação bloqueiam a sessão.
- O preload da skin consulta somente os dados recebidos da nuvem.

## 2.41.218 — proteger o progresso ao sair da conta

- O logout agora aguarda uma sincronização em andamento e tenta enviar o snapshot pendente antes de encerrar a sessão.
- Se a nuvem estiver indisponível, o logout é cancelado e a gravação pendente permanece em memória e no save local; conflitos continuam permitindo sair sem descartar o progresso local.
- A fila de sincronização não agenda novas gravações durante o encerramento da sessão.

## 2.41.217 — corrigir retorno da autenticação Google

- A autenticação prioriza popup para evitar falhas de persistência do fluxo redirect em navegadores móveis; usa redirect como fallback quando o popup é bloqueado ou não suportado.
- O observador de estado é registrado antes da leitura do resultado redirect, e a sessão local do Firebase é definida explicitamente.
- Erros de autenticação e carregamento da conta passam a exibir o código técnico para diagnóstico.

## 2.41.216 — sincronizar progresso com a conta Google

- Liberado o salvamento autenticado do progresso no D1, com controle de revisão para impedir sobrescrita concorrente.
- Integrada a sincronização entre o SaveManager local e a conta Google, preservando uma cópia local antes de restaurar dados da nuvem.
- O progresso local continua disponível sem login; a sincronização é ativada quando a conta Google está conectada.

## 2.41.210 — organizar documentação e arquivos locais

- Reduzido `docs/ESTADO_DO_PROJETO.md` a um resumo do estado atual; histórico e marcos permanecem em `docs/CHANGELOG.md`.
- Atualizado o inventário de arquitetura, sistemas, ilhas e verificações sem tratar testes desativados como executados.
- Ampliado `.gitignore` para dependências, builds, relatórios de teste, logs e arquivos locais de sistema/IDE.

## 2.41.209 — posicionar spawn dentro da área caminhável (23/12/2026)

- O ponto de aproximação do portal passa a ser validado pela navegação real da ilha.
- Se estiver fora da área caminhável, o jogador nasce na célula livre mais próxima, mantendo a proximidade do portal.
- A inicialização falha com mensagem explícita apenas se não houver área caminhável dentro do raio de busca.

## 2.41.208 — restaurar inicialização dos limites do mundo (23/12/2026)

- Os limites usados pela câmera voltam a ser calculados durante a inicialização do mundo, sem recriar a camada visual do oceano.
- Corrigida a falha de inicialização que impedia a câmera de iniciar após a remoção da textura marítima.

## 2.41.207 — remover textura do oceano (23/12/2026)

- Removida a camada visual do oceano e sua textura do preload; a ilha permanece sobre o fundo de nuvens CSS.
- Preservado o cálculo de limites do oceano usado pelo mundo, sem renderizar a textura marítima.

## 2.41.206 — aplicar nuvens atrás do canvas (23/12/2026)

- A textura de nuvens passa a ser o fundo CSS da página e do container do jogo, visível através do canvas transparente.
- Removida a camada de nuvens do mundo Phaser; o oceano mantém sua textura original e continua sendo desenhado acima do fundo CSS.
- A validação de assets confere a existência e as dimensões 512 × 512 da textura de fundo.

## 2.41.205 — aplicar textura real de nuvens ao fundo (23/12/2026)

- Integrada a textura `textura_nuvens_seamless_512.webp` como camada repetida de fundo no Phaser, acima do oceano e abaixo do terreno da ilha.
- A camada acompanha o redimensionamento do viewport, permanece fixa à tela e é removida no encerramento do mundo.
- O preload trata a textura como recurso obrigatório; oceano, câmera, navegação e mecânicas da ilha permanecem inalterados.

## 2.41.204 — reforçar a textura de nuvens

- Refeita a composição CSS com massas de nuvens em diferentes escalas, luz difusa e sombras azuis mais contrastadas; a textura fica claramente perceptível nas faixas externas ao canvas.
- Mantida a renderização estática por gradientes, sem imagens, animações ou JavaScript por frame.

## 2.41.203 — estender o fundo de nuvens à página

- A textura CSS de nuvens passa a ser aplicada também ao `html` e ao `body`, além do container `#game`, cobrindo as áreas externas ao canvas/container sem deixar a cor sólida original aparente.
- Mantida a composição estática por gradientes, sem imagens, animações ou processamento JavaScript por frame.

## 2.41.202 — substituir o fundo escuro por nuvens em CSS

- O canvas do Phaser passa a permitir transparência; o fundo HTML de `#game` exibe camadas estáticas de gradientes radiais e lineares em tons de azul, criando profundidade de nuvens sem imagem externa, animação ou processamento JavaScript por frame.
- A renderização do mundo e do oceano permanece no canvas, acima do fundo CSS. Câmera, movimentação, zoom, colisões e mecânicas do oceano não foram alterados.

## 2.41.201 — fixar o oceano ao viewport

- O oceano deixa de ser um retângulo finito centrado na ilha e passa a ser uma camada de fundo com deslocamento de câmera independente (`scrollFactor 0`).
- A camada é centralizada no viewport e dimensionada para cobrir a tela inteira no menor zoom permitido; o redimensionamento do canvas recalcula sua posição e dimensão pelo viewport lógico atual.
- Os limites de mundo continuam separados para o controle de deslocamento da câmera; não definem mais a área visual do oceano.

## 2.41.200 — alinhar a cobertura do oceano à ilha ativa

- O cálculo dos limites do oceano usa o centro e o raio da geometria da ilha carregada, em vez de reutilizar as coordenadas da ilha inicial nos mapas sem configuração própria de limites.
- A dimensão do oceano é recalculada pelo formato atual do viewport, pelo zoom mínimo de 0,18 e pela margem de deslocamento da câmera, cobrindo o espaço visível ao redor da ilha.

## 2.41.199 — padronizar a adaptação de viewport e cobertura do oceano

- O dimensionamento padrão do oceano agora reserva margem de 1,3× para o viewport e o deslocamento da câmera, inclusive nos mapas que usam os limites padrão; a Tundra Boreal recebe o mesmo fator explícito.
- A camada HTML acompanha eventos de redimensionamento do Phaser e recalcula o layout do retrato e o conteúdo do painel ativo.
- Estilos compartilhados dos painéis passam a ocupar o viewport disponível, respeitar safe areas e limitar dimensões em telas estreitas e em paisagem.

## 2.41.198 — liberar animações junto com os assets da ilha

- O encerramento de uma ilha agora remove as animações globais do Phaser que referenciam suas texturas antes de remover as próprias texturas.
- Corrige a reentrada em mapas: animações antigas não permanecem registradas apontando para quadros de texturas já destruídas, e os novos assets podem registrar seus quadros novamente.

## 2.41.197 — detalhar as etapas da inicialização do jogador

- A etapa ampla de criação do jogador foi dividida em pontos específicos: estado do jogador, efeitos consumíveis, renderer, gerenciador de skins, habilidades/restauração das skins, gerenciadores de monstros e chefes.
- A mensagem de falha agora identifica qual operação estava em execução quando a exceção ocorreu, permitindo localizar a origem do erro sem presumir que esteja no renderer.

## 2.41.196 — inicializar o personagem com a skin carregada

- O preload agora carrega a skin padrão e a skin selecionada antes de iniciar a cena Game.
- O renderer cria o sprite diretamente com a skin selecionada, em vez de tentar criar primeiro a skin padrão, que podia não estar carregada. A textura inicial é validada antes da criação do sprite.
- O preload interrompe a inicialização com mensagem explícita se os metadados/animações da skin selecionada não forem registrados.

## 2.41.195 — expor a causa real das falhas de inicialização

- A inicialização da cena Game registra a etapa em execução. Exceções não tratadas passam a exibir a etapa e a mensagem técnica original na tela de carregamento, em vez de uma mensagem genérica.
- O tratamento de falha protege a emissão do erro caso a liberação de recursos também lance uma exceção; ambos os erros permanecem no console.

## 2.41.194 — capturar falhas tardias de inicialização

- A criação assíncrona da cena Game agora possui um limite de erro global. Exceções em etapas posteriores à preparação do ponto de entrada são encaminhadas ao fluxo de falha existente, encerrando o carregamento com mensagem de erro em vez de deixar a tela presa em 99%.
- O erro original permanece no console para diagnóstico; não é convertido em sucesso nem ignorado.

## 2.41.193 — usar o ponto de entrada configurado

- A inicialização deixa de executar uma busca variável na grade caminhável para decidir o nascimento. O jogador passa a nascer diretamente no ponto `approach` definido para o portal da ilha, com validação dos limites do mapa.
- Isso remove a etapa de busca que podia impedir a conclusão do carregamento em entradas posteriores e mantém o spawn em frente ao portal em todas as visitas.

## 2.41.192 — padronizar a inicialização dos mapas

- A grade caminhável passa a ser reconstruída em toda inicialização do mapa, sem recuperar uma versão persistida no IndexedDB. A montagem da navegação e a resolução do ponto de entrada seguem o mesmo fluxo da primeira visita em todas as entradas.

## 2.41.191 — corrigir retorno à Base após morte

- O retorno por morte agora descarrega gravações pendentes antes de alterar o destino, evitando perder ou reaplicar estado de save durante o reinício da cena.
- A transição por morte passa a usar `writeProgress`, persistindo o estado completo com `currentIslandId` na Base e removendo a posição da ilha de origem, alinhada ao fluxo do teletransporte.

## 2.41.190 — permitir equipar a poção de qualidade

- O Inventário agora oferece os espaços rápidos para qualquer consumível utilizável, incluindo a Poção de Qualidade Máxima.
- O uso manual continua pelo toque no espaço equipado; o botão de uso automático permanece disponível somente para consumíveis de restauração de vida ou energia.

## 2.41.189 — separar uso manual e equipamento de poções

- Toque no ícone de poção equipada consome uma unidade manualmente; o botão A continua controlando somente o uso automático.
- Poções de restauração selecionadas no Inventário podem ser equipadas diretamente no espaço rápido 1 ou 2, sem seletor sobre a HUD.
- O inventário identifica o espaço já equipado e impede repetir a mesma seleção.

## 2.41.188 — simplificar a seleção de poções automáticas

- Restaurada a apresentação original dos espaços de poção, removendo os botões laterais EQUIPAR/TROCAR.
- Um toque no próprio espaço abre diretamente a lista para equipar ou substituir a poção; o uso automático permanece controlado pelo botão A.
- A seleção não depende de pressão prolongada nem de eventos de contexto do navegador.

## 2.41.187 — tornar explícita a troca de poções rápidas

- Cada espaço de poção agora apresenta um botão permanente EQUIPAR/TROCAR; selecionar uma poção não depende de toque prolongado nem do evento `contextmenu` do navegador.
- O toque no ícone continua usando a poção equipada, e o controle A mantém a ativação automática independente.
- Ajustada a área de reconhecimento dos controles para incluir o novo botão lateral e reposicionado o seletor.

## 2.41.186 — fixar o nascimento em frente ao portal

- Toda entrada de mapa usa o ponto caminhável `interactions.islandHub.approach` como spawn, inclusive na Base; `config.spawn` permanece como fallback.
- Posições antigas de `islandPositions` deixam de influenciar o nascimento. O jogador sempre reaparece em frente ao portal, independentemente de onde saiu anteriormente.

## 2.41.185 — resetar mapas ao retornar à Base

- Ao sair de uma ilha externa para a Base por teletransporte, a posição anterior dessa ilha é removida do save; ao retornar, o mapa inicia no spawn padrão.
- O retorno à Base por morte aplica a mesma limpeza, preservando posições salvas de outras ilhas e todo o progresso permanente do jogador.

## 2.41.184 — corrigir a detecção do primeiro acesso

- SaveManager reconhece como novo o save que contém somente metadados, inclusive quando Preload o criou antes da cena Game.
- O saldo inicial de 1.000 Gold passa a ser concedido nesse primeiro acesso; saves com progresso permanecem inalterados.

## 2.41.183 — conceder saldo inicial ao novo jogador

- Novos saves recebem 1.000 Gold uma única vez, no primeiro carregamento; saves existentes mantêm o saldo atual.
- O saldo inicial é persistido antes da inicialização do inventário, sem alterar saves corrompidos ou incompatíveis.

## 2.41.182 — ajustar a velocidade de movimento do jogador

- Velocidade-base duplicada (220 → 440); unidade de exibição ajustada (75 → 150) para preservar o valor numérico mostrado.
- Bônus de movimento por ponto de Agilidade reduzido pela metade (0,02 → 0,01).

## 2.41.181 — aumentar o ataque inicial do jogador

- Ataque-base padrão aumentado de 100 para 150; demais atributos e regras de progressão preservados.

## 2.41.180 — vender Hécathria na estátua

- Refatorado o painel da estátua para a estrutura comum de tela cheia, com apresentação própria em tons abissais, carta, preço, saldo e ação de compra.
- Substituída a oferenda de 20 cartas pela compra direta da carta de Hécathria por 1.000 Moedas Demoníacas.
- Implementada transação com débito, aquisição, persistência e reversão do saldo em caso de falha de gravação.

## 2.41.179 — refazer a composição visual do Bestiário

- Substituída a moldura pesada por uma composição escura e compacta, com contorno dourado discreto.
- Removidos do Bestiário os botões ornamentais antigos; voltar e fechar agora usam controles simples integrados ao novo painel.
- Mantidas as imagens e ações das categorias, com layout vertical consistente e responsivo.

## 2.41.178 — corrigir a moldura e as ilustrações do Bestiário

- Substituída a caixa metálica do Bestiário pela moldura ornamental vermelha e dourada já existente no projeto.
- Corrigida a distorção das imagens das categorias e reposicionados os rótulos em área de contraste, sem esticar as artes.

## 2.41.177 — reorganizar a navegação e a galeria do Bestiário

- Reformulada a seleção de categorias com imagens reais já cadastradas no projeto e acabamento visual de códice, sem reutilizar o visual de jaula.
- Ajustada a escala e o alinhamento das cartas na galeria para reduzir o excesso visual e equilibrar o espaço livre em telas móveis.

## 2.41.176 — migrar o Bestiário para o painel de tela cheia

- Substituída a moldura vertical antiga do Bestiário pelo painel de tela cheia no padrão atual da Jaula e da Loja.
- Aplicado o novo layout à seleção inicial de categorias, às galerias de Monstros, Boss e Waifus e à navegação de retorno, preservando os dados e as cartas existentes.

## 2.41.175 — ampliar a cobertura do oceano no Bosque do Guardião

- Aumentado o fator de cobertura marítima do Bosque do Guardião de 1,02 para 1,3, seguindo a correção aplicada à Base e à Masmorra.
- O oceano passa a cobrir uma área maior em relação ao viewport e ao deslocamento permitido da câmera; terreno e controles permanecem inalterados.

## 2.41.174 — cadastrar poções de vida e qualidade máxima

- Cadastradas as poções de vida Inferior, Média e Superior com restauração imediata de 250, 500 e 1.000 pontos e preços de 50, 500 e 1.000 Gold.
- Cadastrada a Poção de Qualidade Máxima por 100 Gold; a próxima carta adquirida em até 60 segundos recebe qualidade S (Rainha), independentemente da origem da aquisição.
- Garantia de qualidade persistida por timestamp absoluto; recarga global de 5 segundos mantida para todos os consumíveis.

## 2.41.173 — generalizar consumíveis e efeitos temporários

- Catálogo declara efeitos de restauração e oferece estrutura para modificadores temporários de atributos.
- Criado gerenciador de efeitos temporários com renovação, acumulação e vencimento em tempo real, inclusive com o jogo fechado.
- Efeitos ativos são gravados no save e restaurados somente enquanto não vencerem.
- Baú, Loja, seleção de consumíveis e espaços rápidos usam a definição de efeitos; uso automático continua restrito à recuperação de recursos.

## 2.41.172 — normalizar nomes dos assets de poções

- Corrigidos os nomes dos assets enviados para o padrão a-z0-9-hífen exigido pelo validador; blobs originais preservados.

## 2.41.171 — intensificar cor e brilho da intimidade

- Reforçada a progressão visual do indicador: níveis baixos usam tons rosa/vermelho e níveis altos avançam para dourado, com brilho e luminosidade crescentes.
- A intensidade visual atinge o limite no nível 26, sem alterar a mecânica de intimidade.

## 2.41.170 — separar seleção do Altar e intimidade

- Movido o seletor de cartas do Altar Demoníaco para a faixa inferior, ao lado da quantidade da pilha.
- Evitada a colisão com o indicador de intimidade no canto superior direito.

## 2.41.169 — reposicionar indicador de intimidade

- O nível de intimidade agora ocupa o canto superior direito da carta, liberando a inscrição inferior para o nome.
- Indicador ampliado e com brilho progressivo conforme o nível de intimidade aumenta.

## 2.41.168 — identificar intimidade diretamente na carta

- Adicionado um marcador compacto de coração e nível na inscrição inferior já integrada à arte da carta, sem cobrir a ilustração nem criar moldura ou placa externa.
- O marcador acompanha o nível individual da instância nas cartas da coleção, equipadas, na Casa e nos detalhes; o Bestiário continua sem dados de instância.

## 2.41.167 — renovar os detalhes da carta na Jaula

- Painel aberto ao selecionar uma carta passa a usar o mesmo visual de jaula, sem a moldura vertical antiga.
- Arte da carta em destaque e dados organizados em área própria com rolagem; identidade, qualidade, intimidade, habilidade ativa e passivas preservadas.
- Layout adaptado para retrato e paisagem.

## 2.41.166 — renovar o painel da Jaula

- Removida a moldura ornamental antiga; a Jaula passa a usar painel independente de tela cheia.
- Aplicada identidade temática de jaula em metal escuro, barras verticais discretas e reforços metálicos, mantendo a galeria e as cartas sem molduras externas.
- Preservados coleção, detalhes, seleção e navegação das cartas.

## 2.41.165 — simplificar a exibição de Gold na Loja

- Removidos o rótulo textual e a cápsula do saldo no cabeçalho.
- Saldo apresentado com o mesmo símbolo de moeda e valor numérico adotados no Baú.

## 2.41.164 — simplificar a exibição de Gold no Baú

- Removido o rótulo textual e o fundo em cápsula do saldo.
- Saldo apresentado com um símbolo de moeda discreto e valor numérico destacado.

## 2.41.163 — reorganizar visualmente o painel do Baú

- Painel com dimensões limitadas e centralizadas, reduzindo a área vazia em telas altas sem limitar a rolagem do inventário.
- Cabeçalho, saldo de Gold, grade de itens, estados selecionados e detalhes receberam hierarquia visual mais consistente.
- Mantidos catálogo, quantidades, seleção e uso de consumíveis.

## 2.41.162 — alinhar a área clicável da loja ao asset

- A área de interação da loja agora cobre o quadrado visual de 620 × 620 unidades, ancorado pelo centro inferior da estrutura.
- O limite superior acompanha o topo do asset e o limite inferior termina na âncora da fundação; a região não fica deslocada para baixo.
- Distância de ativação, ponto de aproximação e colisão física permanecem inalterados.

## 2.41.161 — ampliar a área de toque do Altar Demoníaco

- A área interativa do altar agora corresponde a um retângulo de 500 × 500 unidades, cobrindo a extensão completa do asset animado.
- A colisão física da estrutura e a distância necessária para abrir o painel permanecem inalteradas.

## 2.41.160 — fixar o fogo dentro da carta sacrificada

- O SVG das labaredas agora é anexado diretamente à área da arte, não ao tile que também contém o contador da pilha.
- O overlay ocupa exatamente a área da carta e é recortado pelos seus limites, impedindo que a chama invada a linha seguinte ou cartas vizinhas.

## 2.41.159 — limitar a chama à carta sacrificada

- O tamanho e a posição do SVG agora são calculados a partir da área real da arte da carta, em vez da altura total do tile que também inclui o contador.
- Reduzida a expansão externa da chama e removido o empilhamento elevado do tile, evitando que o fogo invada cartas vizinhas e a linha seguinte.

## 2.41.158 — aprimorar a subida das labaredas negras

- Removido o recorte horizontal que escondia a parte superior da chama no início; o fogo agora sobe com a silhueta completa, partindo de baixo da carta.
- O overlay foi posicionado no tile para não ser cortado pelos limites internos da arte.
- Refinadas as silhuetas com línguas sobrepostas, turbulência fractal mais detalhada e oscilação lateral rápida.

## 2.41.157 — substituir a sobreposição geométrica por fogo negro procedural

- O sacrifício usa um SVG com turbulência fractal animada e deslocamento de textura para deformar organicamente as labaredas negras, com núcleo violeta escuro e fumaça.
- A chama cobre a arte em cerca de 1,2 segundo; a carta só é ocultada depois de ficar totalmente encoberta. Removida a animação independente de desaparecimento da carta.
- Mantida a transação do altar e o mecanismo de segurança da conclusão visual.

## 2.41.156 — dar movimento às chamas do sacrifício

- A queima das cartas recebe línguas de fogo em camadas, variação rápida de largura/inclinação e brilho oscilante para evitar a aparência de uma sobreposição estática.
- Mantidos o tempo total, a sequência de consumo e a estrutura da transação.

## 2.41.155 — preservar a animação do Altar Demoníaco

- A galeria deixa de ser reconstruída a cada atualização da HUD; só é recriada quando a coleção muda, preservando a animação de queima e a posição de rolagem.
- O resumo, saldo e recompensa continuam sendo atualizados sem substituir os elementos animados.

## 2.41.154 — normalizar IDs das cartas animadas no altar

- Corrigido o cruzamento entre instâncias selecionadas e pilhas visuais: os IDs são normalizados como texto antes da busca dos tiles.
- Evita que diferenças de tipo entre IDs impeçam a localização das cartas e façam o altar ignorar a etapa visual.
- Versão PATCH: 2.41.153 → 2.41.154.

## 2.41.153 — prolongar e iniciar explicitamente a queima das cartas

- A sequência de chamas, brasas e desaparecimento passa de 1.180 ms para 2.600 ms, tornando a queima perceptível antes da conversão.
- A galeria força a atualização do estilo após aplicar a classe de queima e aguarda até 3.200 ms como proteção para navegadores sem evento de animação.
- Versão PATCH: 2.41.152 → 2.41.153.

## 2.41.152 — remover a redução da animação do sacrifício

- Removida a regra de movimento reduzido que reduzia as chamas e o desaparecimento das cartas a 1 ms, tornando o efeito invisível em dispositivos com essa preferência ativa.
- Mantida a sequência visual de fogo antes da transação do altar.

- Versão PATCH: 2.41.151 → 2.41.152.

## 2.41.151 — tornar o sacrifício independente da animação

- A transação não fica mais bloqueada aguardando indefinidamente os eventos de animação; há conclusão por evento ou tempo-limite.
- Ausência de cartas visuais correspondentes e cancelamento da animação não impedem a validação e o processamento das instâncias selecionadas.
- A seleção é capturada no início e bloqueada durante a confirmação, evitando que a animação e a transação operem sobre conjuntos diferentes.
- Falhas visuais são registradas e não cancelam a operação de domínio; falhas de transação continuam preservando a mensagem e o rollback.

- Versão PATCH: 2.41.150 → 2.41.151.

## 2.41.150 — animar o sacrifício das cartas

- Ao confirmar o sacrifício, as cartas selecionadas recebem uma animação de fogo que avança da base até o topo, com desaparecimento em brasas.
- O processamento do altar ocorre somente após o término da animação; se a transação falhar, a galeria é reconstruída com as cartas preservadas.
- O botão de saída fica bloqueado durante a sequência para evitar interromper a operação visual.

- Versão PATCH: 2.41.149 → 2.41.150.

## 2.41.149 — renovar o visual do Altar Demoníaco

- Aplicada identidade visual ritualística em pedra escura, com detalhes vermelho-demoníaco e dourado envelhecido.
- Saldo e recompensa agora exibem o ícone oficial de Moeda Demoníaca do inventário, junto à quantidade.
- Reorganizados os destaques de seleção, recompensa e botão de sacrifício sem alterar a mecânica ou a proporção das cartas.

- Versão PATCH: 2.41.148 → 2.41.149.

## 2.41.148 — centralizar as responsabilidades do Altar Demoníaco

- Criado `DemonAltarSystem` como responsável exclusivo por elegibilidade, recompensa, validação, remoção de instâncias e gravação do sacrifício.
- O altar consulta somente as cartas livres retornadas pela Jaula; não usa a coleção inteira como alternativa.
- A remoção em lote passa pelo `WaifuCollectionStore`, preserva os registros individuais e permite restauração na mesma ordem quando a gravação falha.
- A definição de espécies permanece no catálogo; o sacrifício remove somente as instâncias adquiridas. A regra de moedas foi retirada do sistema da estátua.

- Versão PATCH: 2.41.147 → 2.41.148.

## 2.41.147 — eliminar reconciliação redundante no Altar Demoníaco

- O altar só aceita cartas livres, que não ocupam espaços da Casa nem podem estar equipadas; a remoção atualiza a coleção canônica compartilhada diretamente.
- Removidas chamadas redundantes de `setCollection()` que reprocessavam Casa, equipamento, skins e passivas sem mudança nesses sistemas.
- O rollback restaura coleção e inventário sem alterar referências de Casa/equipamento; a gravação continua sendo confirmada antes de informar sucesso.

- Versão PATCH: 2.41.146 → 2.41.147.

## 2.41.146 — proteger o processamento do Altar Demoníaco

- O sacrifício agora reverte coleção, Casa, equipamento e inventário quando a operação ou a persistência falha.
- O estado de processamento é liberado em todos os caminhos; falhas inesperadas exibem uma mensagem recuperável e permitem nova tentativa.
- A confirmação só informa sucesso depois da gravação síncrona do save.

- Versão PATCH: 2.41.145 → 2.41.146.

## 2.41.145 — ajustar controles e contadores do Altar Demoníaco

- Removido o botão ornamental de fechar herdado do painel compartilhado; o altar agora possui saída discreta integrada ao cabeçalho.
- Separada a quantidade total da pilha do marcador de cartas selecionadas: total abaixo da arte e seleção no canto superior.

- Versão PATCH: 2.41.144 → 2.41.145.

## 2.41.144 — agrupar cartas idênticas no Altar Demoníaco

- Reutilizada a galeria padrão com pilhas agrupadas por waifu, qualidade e nível de intimidade.
- Cada toque seleciona uma unidade da pilha; o marcador mostra quantas cópias daquela pilha foram selecionadas.
- Mantida a recompensa por instância, calculada pela raridade e qualidade.

- Versão PATCH: 2.41.143 → 2.41.144.

## 2.41.143 — organizar a interface do Altar Demoníaco

- Reestruturados cabeçalho, saldo, instrução, contador de seleção, galeria e área fixa de confirmação.
- Cartas exibidas em grade de três colunas no celular, preservando a arte 2:3 e sem molduras externas; recompensa e estado da seleção ficam abaixo de cada carta.
- Recompensa total apresentada com texto claro e botão de confirmação descritivo.

- Versão PATCH: 2.41.142 → 2.41.143.

## 2.41.142 — criar painel próprio para o Altar Demoníaco

- Removida a moldura ornamental compartilhada; o altar agora usa painel independente de tela cheia, seguindo o padrão visual do Baú.
- Reorganizados cabeçalho, saldo de Moedas Demoníacas, seleção individual das cartas, recompensa prevista e confirmação fixa.
- Mantidos o cálculo de recompensa, os IDs das instâncias sacrificadas e a persistência do inventário.

- Versão PATCH: 2.41.141 → 2.41.142.

## 2.41.141 — integrar o Altar Demoníaco

- Adicionada interação por toque ao altar da Base e painel próprio com galeria de cartas disponíveis.
- Cada carta rende 1 + nível da raridade + nível da qualidade em Moedas Demoníacas; Comum/Plebeia rende 1 e Lendária/Rainha rende 9.
- As cartas são removidas da coleção e as moedas adicionadas ao inventário persistente; em falha de gravação, coleção e inventário são restaurados.
- Preservada a oferenda separada da estátua de Hécathria.

- Versão PATCH: 2.41.140 → 2.41.141.

## 2.41.140 — cadastrar Moeda Demoníaca

- Adotado o upload `moeda-demoniaca(2).webp` como `public/assets/items/moeda-demoniaca.webp`, substituindo a versão anterior quadrada.
- Removido o arquivo duplicado com sufixo automático inválido para o validador.
- Cadastrado o item Moeda Demoníaca no catálogo, acumulável e com arte WebP 256 × 384, alfa.
- Versão PATCH: 2.41.139 → 2.41.140. O sistema de sacrifício ainda não foi implementado.

## 2.41.139 — reposicionar o altar na Base

- Altar movido para as coordenadas de mundo X=850, Y=1550, aproximando sua base da vegetação da borda esquerda do pátio.
- Preservados spritesheet, animação contínua, escala e colisão.
- Versão PATCH: 2.41.138 → 2.41.139.

## 2.41.138 — adicionar altar animado à Base

- Adicionado o altar de sacrifício à Base, com animação contínua de 12 quadros a 8 FPS e colisão de estrutura.
- Integrado o carregamento e a reprodução de spritesheets WebP pelo fluxo compartilhado de estruturas.
- Asset: 624 × 468 px, alfa, 12 quadros de 156 × 156 px; movido da pasta de itens para a pasta de assets da Base.
- Versão PATCH: 2.41.137 → 2.41.138.

## 2.41.137 — ampliar a cobertura do oceano na Base e na Masmorra

- Aumentado o fator de cobertura marítima de 1,02 para 1,3 nos mapas Base e Masmorra Glacial.
- O TileSprite do oceano passa a cobrir uma área maior em relação ao viewport e ao deslocamento permitido da câmera, sem alterar o terreno nem os controles.
- Versão PATCH: 2.41.136 → 2.41.137.

## 2.41.136 — aumentar a vida-base do jogador e de Tharion

- Jogador: vida máxima-base de 1.000 para 3.000 HP.
- Tharion: vida máxima-base de 6.000 para 20.000 HP, mantendo o escalonamento atual de vida por nível.
- Preservados os demais atributos, habilidades e regras de progressão.
- Versão PATCH: 2.41.135 → 2.41.136.

## 2.41.135 — corrigir o encaixe dos ícones do Baú

- Limitados os elementos de ícone e imagem à área interna de cada espaço quadrado, evitando que as artes ultrapassem os cartões.
- Preservados o tamanho da grade, as quantidades e o comportamento de seleção dos itens.
- Versão exibida: 2.41.134 → 2.41.135.

## 2.41.134 — alinhar a Loja ao visual do Baú

- Substituído o fundo translúcido da Loja pelo painel amplo e opaco do padrão RPG usado no Baú.
- Padronizados cabeçalho, saldo de Gold, cartões de produtos, preços, estados de compra e botão de fechar.
- Grade responsiva com duas colunas em telas móveis; lógica de compra preservada.
- Versão PATCH: 2.41.133 → 2.41.134.

## 2.41.133 — reorganizar o baú como inventário RPG

- Substituída a moldura ilustrada por um painel amplo com fundo escuro, cabeçalho simples e botão de fechar convencional.
- A grade de itens passa a aproveitar a largura disponível, com espaços individuais, quantidades legíveis e detalhes na base.
- Preservada a lógica de inventário e uso de itens.
- Versão PATCH: 2.41.132 → 2.41.133.

## 2.41.132 — transformar a Onda Xamânica em lâmina circular

- Substituída a faixa contínua por uma lâmina circular de energia que gira e voa da mão armada até a posição do alvo.
- Ampliado o impacto com explosão orgânica maior, onda de choque e mais fragmentos luminosos.
- Mantidos o raio de dano de 1,5 m e o bônus de dano de 75%.
- Versão PATCH: 2.41.131 → 2.41.132.

## 2.41.131 — reforçar as cores da Onda Xamânica

- Aumentada moderadamente a opacidade da onda, da explosão e das partículas ciano, preservando as bordas orgânicas e as animações.
- Versão exibida: 2.41.130 → 2.41.131.

## 2.41.130 — substituir formas geométricas da Onda Xamânica

- A onda e a explosão da Globina Xamã passam a usar texturas orgânicas geradas em runtime no Phaser, com transparência, turbulência e variação de borda.
- A animação combina expansão da onda, explosão difusa e partículas luminosas com tweens, sem spritesheets ou assets externos.
- Versão exibida: 2.41.129 → 2.41.130.

## 2.41.129 — sincronizar o viewport visual no Android

- Adicionado acompanhamento do `visualViewport` para redimensionar o canvas e a escala do Phaser quando a área visível do navegador muda.
- Versão exibida: 2.41.128 → 2.41.129.

## 2.41.128 — reduzir ataque-base do Gigante de Gelo Ancião

- Ataque-base reduzido de 150 para 140, sem alterar os demais atributos ou parâmetros do Boss.
- Versão exibida: 2.41.127 → 2.41.128.

## 2.41.127 — atualizar atributos-base do Gigante de Gelo Ancião

- Ataque-base: 150.
- Defesa-base: 100.
- Penetração-base: 50.
- Vida-base: 4.500.
- Versão PATCH: 2.41.126 → 2.41.127.

## 2.41.126 — corrigir origem da onda e destacar explosão

- A onda passa a partir da mão armada, calculada pela área visível do sprite e pela direção do ataque, em vez do ponto de apoio do jogador.
- Explosão ampliada e reforçada com fragmentos mais largos, contornos luminosos, núcleo branco e duas ondas de choque.
- O aumento é exclusivamente visual; raio de dano de 1,5 m e dano adicional de 75% permanecem inalterados.
- Versão PATCH: 2.41.125 → 2.41.126.

## 2.41.125 — aumentar bônus de alcance da Onda Xamânica

- Aumentado o bônus de alcance de ataque da Globina Xamã de +4 m para +8 m.
- O alcance efetivo durante os 5 segundos do status passa de 6 m para 10 m (2 m base + 8 m de bônus).
- A perseguição automática e o CombatResolver já consultam o mesmo modificador ativo; não foi necessário alterar o cálculo de movimento ou dano.
- Versão PATCH: 2.41.124 → 2.41.125.

## 2.41.123 — transformar a Onda Xamânica em onda ampla de energia

- Substituída a pequena lâmina crescente por uma onda larga e curva, em formato de arco/fan, que parte do jogador e avança na direção do alvo.
- A onda usa preenchimento azul-ciano, bordas luminosas e rastros curvos para reproduzir o golpe amplo da referência; não desenha um círculo completo.
- Ao alcançar o alvo, a frente da onda termina em uma explosão curta de fragmentos de energia localizada no impacto.
- Mantidos alcance adicional de 4 metros, área de dano de 1,5 metro, dano adicional de 75%, duração de 5 segundos, recarga de 10 segundos e custo zero.
- Versão PATCH: 2.41.122 → 2.41.123.

## 2.41.119 — adicionar Globina Xamã

- Cadastrada Globina Xamã como waifu Incomum, usando a carta final existente e drop exclusivo de 20% no Goblin Xamã, com a distribuição de qualidade padrão.
- Adicionadas as passivas Ataque +50 e Penetração +20.
- Implementada a Onda Xamânica: por 5 segundos, ataques básicos ganham 4 metros de alcance e causam uma onda adicional em área de 1,5 metro, com dano equivalente a 75% do ataque. Recarga de 10 segundos e sem custo de energia.
- Versão PATCH: 2.41.118 → 2.41.119.

## 2.41.116 — corrigir o caminho da carta do Goblin Xamã

- Corrigido o caminho cadastrado no Bestiário e no teste para `assets/cards/monsters/globin-xama/globin_xama_630x945.webp`, nome real do arquivo versionado.
- A falha do deploy anterior ocorreu porque o validador tentou abrir um caminho inexistente.
- Versão PATCH: 2.41.115 → 2.41.116.

## 2.41.115 — integrar a carta do Goblin Xamã ao Bestiário

- Vinculada a carta WebP existente do Goblin Xamã à definição da espécie e adicionada sua descrição enciclopédica.
- Atualizado o teste do catálogo para conferir a nova entrada, a descrição e o caminho da carta.
- Preservados atributos, combate, surgimento e recompensas.
- Versão PATCH: 2.41.114 → 2.41.115.

## 2.41.114 — reposicionar o Guardião da Floresta

- Movido o ponto de surgimento do Guardião da Floresta para a clareira sudoeste do Bosque do Guardião, no lado oposto à entrada da ilha.
- Mantidos nível, raio de surgimento, respawn e limite de Bosses vivos.
- Versão PATCH: 2.41.113 → 2.41.114.

## 2.41.113 — exigir Chave para entrar no Bosque do Guardião

- A viagem da Base para o Bosque do Guardião (island-06) passa a exigir e consumir uma unidade do item existente Chave.
- O painel de destinos informa o requisito e a quantidade disponível; a entrada fica desabilitada quando o inventário não possui a Chave.
- A validação e o consumo também ocorrem na transição do mundo; a chave é restaurada se a gravação da transição falhar.
- Mantida a exigência de uma Chave para a Masmorra Glacial. Cada destino consome sua própria unidade ao entrar.
- Versão PATCH: 2.41.112 → 2.41.113.

## 2.41.112 — exigir Chave para entrar na Masmorra Glacial

- A viagem da Base para a Masmorra Glacial (island-05) exige e consome uma unidade do item existente Chave.
- O painel de destinos informa o requisito e a quantidade disponível; a entrada fica desabilitada quando o inventário não possui a Chave.
- A validação e o consumo também ocorrem na transição do mundo, impedindo acesso sem chave por chamadas diretas; a chave é restaurada se a gravação da transição falhar.
- As demais viagens e o retorno à Base permanecem sem custo.
- Versão PATCH: 2.41.111 → 2.41.112.

## 2.41.111 — reduzir o ganho de Poder da Habilidade por Poder Interno

- Reduzido o ganho de Poder da Habilidade por ponto de Poder Interno de 20% para 10%.
- Mantido o ganho de 1 ponto de Recuperação de energia por ponto de Poder Interno.
- Versão PATCH: 2.41.110 → 2.41.111.

## 2.41.109 — isolar completamente o escalonamento de Tharion

- Removida a dependência de Tharion do resolvedor compartilhado; seu encontro próprio calcula a faixa de nível e escala ataque, defesa, penetração e vida máxima em 5% por nível.
- Restaurado o conjunto de atributos escalonados pelo resolvedor compartilhado, sem penetração. Outros Bosses e monstros não recebem a alteração específica de Tharion.
- Mantidos os atributos-base, habilidades, multiplicadores e rotação de Tharion.
- Versão PATCH: 2.41.108 → 2.41.109.

## 2.41.108 — atualizar atributos e escalonamento de Tharion

- Atualizados os atributos-base: ataque 175, vida máxima 5.000, defesa 50 e penetração 40.
- A penetração passa a crescer 5% por nível, junto de ataque, defesa e vida máxima, pelo resolvedor compartilhado de níveis de Boss.
- Mantidos os demais atributos, habilidades, multiplicadores, rotação e regras de encontro.
- Versão PATCH: 2.41.107 → 2.41.108.

## 2.41.107 — escalar habilidades de Tharion pelos atributos

- Habilidades ofensivas passam a calcular o dano como percentual do ATQ atual de Tharion: Glacierfang Cleave 110%, Crystal Axe Execution 145%, Frostfall War Decree 100%, Crown of the Endless Winter 130% e Wolfblood Frost Oath 160%.
- Whitefur Iron Guard concede escudo equivalente a 8% da Vida Máxima atual de Tharion.
- Os valores são calculados no momento da execução e acompanham o escalonamento de atributos por nível; o dano continua sujeito à mitigação normal do alvo.
- Mantidos ordem, alvos, animações, custo de energia, cooldown e duração das habilidades.
- Versão PATCH: 2.41.106 → 2.41.107.

## 2.41.106 — alinhar a documentação do Tharion ao runtime especial

- Corrigidos na documentação os atributos-base e o cooldown individual conforme `definition.js`: vida 3.000 e cooldown 5.000 ms.
- Documentada a diferença entre cooldown individual e intervalo mínimo de retorno da habilidade na rotação de seis etapas.
- Registrados o nível mínimo 40, a faixa aleatória centralizada no nível do jogador (±2) e o escalonamento de 5% por nível para ataque, defesa e vida máxima.
- Corrigida a descrição arquitetural: Tharion permanece fora de `BOSS_DEFINITIONS` e do `BossManager`, mas seu encontro é integrado à cena e ao combate por adaptadores próprios; sua definição é incluída diretamente no Bestiário.
- Nenhum atributo, habilidade, comportamento ou regra de combate foi alterado.
- Versão PATCH: 2.41.105 → 2.41.106.

## 2.41.105 — reduzir ataque-base do Gigante de Gelo Ancião

- Reduzido o ataque-base do Gigante de Gelo Ancião de 175 para 160.
- Mantidos o crescimento de atributos por nível, defesa, vida, velocidade de ataque, habilidades e demais parâmetros do Boss.
- Versão PATCH: 2.41.104 → 2.41.105.

## 2.41.104 — tornar a defesa sensível à força do golpe

- A mitigação passa a considerar a Defesa efetiva após penetração em relação ao dano bruto recebido: Defesa ÷ (Defesa + dano).
- Mantido o limite de 75% de mitigação e o dano mínimo de 1; golpes menores são mitigados proporcionalmente melhor que golpes fortes.
- A mesma regra é compartilhada por jogador e monstros, sem alterar atributos, saves, valores-base de ataque/defesa ou a progressão.
- Adicionados testes automatizados específicos para curva, penetração, limite e entradas inválidas; não executados nesta tarefa.
- Versão PATCH: 2.41.103 → 2.41.104.

## 2.41.98 — adicionar Goblin Xamã ao Pântano dos Olhos

- Adicionada a espécie Goblin Xamã com atributos próprios, experiência e tabela de drop independente, além de uma zona de surgimento exclusiva no Pântano.
- Integrados os quatro spritesheets WebP existentes (ritual, corrida, batalha e morte), com quadros de 156 × 156, oito quadros e quatro direções.
- Implementado ataque à distância com projétil de energia roxa; o dano é aplicado no impacto e utiliza o pipeline compartilhado de combate.
- Mantida a zona e a configuração do Goblin comum sem alterações.
- Versão PATCH: 2.41.97 → 2.41.98.

## 2.41.97 — remover spawn de Orcs do Pântano

- Removida exclusivamente a zona de nascimento dos Orcs do Pântano dos Olhos.
- Mantidos sem alterações o spawn dos Orcs na Floresta dos Novatos e todas as zonas de Goblins, inclusive no Pântano.
- Versão PATCH: 2.41.96 → 2.41.97.

## 2.41.96 — dano verdadeiro no Feixe de Energia do Vigia

- O Feixe de Energia ignora 100% da Defesa do jogador e aplica dano verdadeiro diretamente à Vida, mantendo o pipeline compartilhado de eventos de combate e a proteção temporária de invulnerabilidade.
- A carta do Vigia no Bestiário identifica a habilidade e informa explicitamente a penetração total da Defesa e o dano verdadeiro.
- Versão PATCH: 2.41.95 → 2.41.96.

## 2.41.95 — restaurar o laser progressivo do Vigia

- Restaurada a implementação original do laser HTML/CSS: feixe roxo que avança do olho em direção ao jogador, acompanha seu deslocamento e causa dano somente no impacto.
- Mantidos o alcance de 1.500 unidades, a velocidade do feixe e o intervalo de 3 segundos; o Vigia continua estacionário e sem ataque básico automático.
- Versão PATCH: 2.41.94 → 2.41.95.

## 2.41.94 — reforçar a visibilidade do laser do Vigia

- Ampliadas as três camadas visuais do laser roxo e sua duração de exibição, sem alterar alcance, dano ou intervalo de 3 segundos.
- Versão PATCH: 2.41.93 → 2.41.94.

## 2.41.93 — corrigir ataque do Vigia do Pântano

- Corrigido o ataque básico do Vigia: o Boss estacionário dispara o laser roxo contra o jogador dentro do alcance, causando o dano já definido a cada 3 segundos.
- O ataque respeita o alcance, o intervalo e o estado de atordoamento, e aplica dano pelo pipeline compartilhado.
- Versão PATCH: 2.41.92 → 2.41.93.

## 2.41.92 — integrar itens de Boss e Chave na loja

- Cadastrados Coração de Gelo e Olho como itens sem efeito, com drops garantidos de Tharion e do Vigia do Pântano, respectivamente.
- Cadastrada a Chave na loja por 1.000 Gold.
- Todo Boss derrotado concede um Troféu Boss, incluindo o Vigia do Pântano e Tharion.
- Versão PATCH: 2.41.91 → 2.41.92.

## 2.41.90 — substituir artes antigas dos itens

- Atualizadas as artes da Poção de Vida e da Poção de Energia para os novos WebP enviados em `public/assets/items/`.
- Removidos os cinco arquivos antigos de itens substituídos.

## 2.41.89 — corrigir nomes dos assets e aproximar indicador do portal

- Corrigidos os nomes de quatro assets de itens sem recomprimir ou modificar as imagens; `chave.webp` permanece inalterado.
- Aproximado o indicador do portal pelo ajuste de seu deslocamento vertical relativo ao ponto de ancoragem.

## 2.41.88 — centralizar e aproximar indicador do portal

- Corrigidos os dois eixos do indicador: centralizado horizontalmente e deslocado para baixo, mais próximo do portal.

## 2.41.87 — reposicionar indicador do portal na Base

- Ajustada a posição horizontal e vertical do indicador para ficar centralizado e mais próximo do portal.

## 2.41.86 — corrigir nome do indicador do portal

- Padronizado o título do indicador para “PORTAL”.

## 2.41.85 — alinhar validação do marcador do portal

- O validador passa a exigir o marcador textual habilitado na Base e continua proibindo asset de portal duplicado.

## 2.41.84 — habilitar indicador do portal na Base

- Corrigida a configuração `showPortalMarker` para exibir o indicador dourado do portal na Base.

## 2.41.83 — padronizar indicador visual do portal

- Aplicado ao indicador do portal o círculo dourado pulsante e a tipografia/organização visual usada no indicador da loja, mantendo a instrução de viagem.

## 2.41.82 — indicador da loja na Base

- Adicionado indicador visual “LOJA / TOQUE PARA ABRIR” acima da construção, seguindo o padrão das demais construções da Base.

## 2.41.81 — intervalo e animação de recarga das poções

- Unificado o relógio do intervalo de 5 segundos com o relógio da simulação.
- Aplicado intervalo entre todos os usos de poção, manuais ou automáticos.
- Adicionado indicador circular animado de recarga nos slots, reutilizando o componente das habilidades.

## 2.41.80 — uso automático de poções equipadas

- Adicionado uso automático individual por slot, com botão “A” igual ao das habilidades e estado persistente.
- Limites: vida ≤ 70%; energia ≤ 30%. Intervalo global de 5 segundos entre usos automáticos.

## 2.41.79 — remover contador e centralizar o sinal de adição

- Removido o contador visual de quantidade das poções.
- Adicionado “+” centralizado nos slots vazios; o sinal desaparece quando uma poção é atribuída.

## 2.41.78 — ajustar acabamento e escala do ícone de poção

- Removido o segundo círculo interno dos slots de poção.
- Reduzido e centralizado o ícone da poção dentro do círculo.

## 2.41.77 — centralizar ícone das poções nos slots

- Ajustado o alinhamento e a escala interna da arte da poção para centralizá-la visualmente no círculo.
- Preservado o componente compartilhado dos slots de habilidade.

## 2.41.76 — posicionar poções acima das habilidades

- Corrigida a ordem da HUD: dois slots de poção empilhados verticalmente acima dos três slots de habilidade.
- Os cinco slots compartilham a mesma coluna e o mesmo componente/estilo de habilidade.

## 2.41.75 — reutilizar integralmente os slots de habilidade nas poções

- Eliminado o modelo visual independente dos slots de poção; ambos reutilizam os componentes e estilos reais dos slots de habilidade.
- Mantidos os dois espaços horizontais, o seletor de poções e a quantidade disponível.

## 2.41.74 — alinhar slots de poção à HUD de habilidades

- Corrigido o posicionamento dos slots de poção: ficam lado a lado à coluna vertical de habilidades.
- Aplicado o mesmo padrão circular, tamanho responsivo e moldura dos slots de habilidade.

## 2.41.73 — adicionar slots rápidos de poção à HUD

- Adicionados dois espaços horizontais de poção junto aos controles de combate.
- Cada espaço abre um seletor com as poções de vida e energia disponíveis no inventário; a escolha pode ser substituída ou removida.
- A atribuição dos dois espaços é salva no progresso e a HUD atualiza a quantidade disponível.

## 2.41.72 — adicionar Poção de Energia à loja

- Integrada a arte existente `public/assets/items/energy-potion.webp` no catálogo de itens.
- Definidos restauração de 25 pontos de energia e preço de 35 Gold por unidade.
- A loja apresenta a poção e sua quantidade; o inventário permite comprá-la, empilhá-la e utilizá-la.
- O consumo usa `Player.restoreEnergy`, respeita a energia máxima e não consome o item se a energia já estiver cheia ou o jogador estiver morto.

## 2.41.71 — adicionar Poção de Vida à loja

- Cadastrada a Poção de Vida com a arte WebP já existente em `public/assets/items/health-potion.webp`.
- Definidos cura de 250 pontos de vida e preço de 50 Gold por unidade.
- A loja passa a exibir o produto, o preço e a quantidade possuída, validando o saldo antes da compra.
- O inventário permite consumir a poção; a cura é limitada à vida máxima e não funciona com o jogador morto ou com a vida cheia.
- O saldo Gold e a quantidade de poções continuam integrados ao save existente.

## 2.41.70 — adicionar painel de loja em tela cheia

- A estrutura Loja da Base passa a abrir um painel HTML de tela cheia sobre o mapa, sem a moldura pesada dos painéis tradicionais.
- Criado o módulo visual independente ShopPanel, com saldo de Gold e área de produtos; o catálogo permanece vazio até existirem produtos e preços definidos.
- A interação respeita aproximação automática e bloqueio de toque já usados pelas demais estruturas.

## 2.41.69 — adicionar Gold como moeda do jogo

- Adicionada uma única moeda persistente, Gold, acumulada automaticamente ao derrotar monstros e Bosses.
- Recompensas fixas por espécie: Slime 5, Goblin 10, Orc 15, Lobo Invernal 25 e Gigante de Gelo 40 Gold.
- Recompensas de Boss: Sentinela Caído 250, Vigia do Pântano 400, Guardião da Floresta 500, Gigante de Gelo Ancião 1.000 e Northern Gothic War Chieftain 1.500 Gold.
- O saldo é salvo em inventoryGold, separado dos itens empilháveis, e exibido no topo do inventário.
- Saves existentes começam com 0 Gold sem migração destrutiva; a estrutura atual de itens e presentes permanece preservada.

## 2.41.68 — reorganizar as opções do menu

- Removida a opção Ilhas do menu.
- Mantidas as opções Áudio e FPS, agora exibidas dentro dos botões gráficos já utilizados pelo menu.
- O FPS mantém sua alternância de ativação e indicação de estado.

## 2.41.67 — transferir o acesso ao Bestiário para a Base

- A estrutura Bestiário da Base passa a abrir o painel de registros; o asset existente é mantido.
- Adicionado indicador de toque acima da estrutura, área de interação ampla e aproximação automática.
- Removida a opção Bestiário do menu; o acesso ocorre pela estrutura no mundo.

## 2.41.66 — transferir o acesso à Jaula para a Base

- A jaula central da Base passa a abrir o painel de waifus; as jaulas laterais permanecem decorativas.
- Adicionado indicador de toque sobre a jaula central e área de interação ampla, com aproximação automática.
- Removida a opção Jaula do menu; o acesso ocorre pela estrutura no mundo.

## 2.41.65 — destacar e ampliar a interação da Casa

- Adicionado acima da estrutura um indicador maior com a instrução “TOQUE PARA ENTRAR”.
- Ampliada a área de toque da Casa de 190 × 175 para 320 × 270 e ajustados o alcance e o ponto de aproximação.
- Removida a opção Casa do menu; o acesso permanece pela estrutura clicável na Base.

## 2.41.64 — tornar a Casa uma interação do mundo

- A estrutura Casa na Base recebe área de toque própria e aproximação automática; ao alcançar o ponto de interação, abre o painel da Casa.
- A opção Casa do menu fecha o menu e direciona o jogador até a estrutura, usando a mesma interação do mundo.
- Mantidos o painel, a gestão de waifus e os dados persistidos existentes.

## 2.41.63 — remover o inventário do menu e limpar referências antigas

- O menu deixa de oferecer acesso ao inventário; o painel continua registrado e é aberto pelo baú da Base.
- Removida a ponte de propriedades e métodos de inventário de `HtmlPanel`; o módulo `InventoryPanel` passa a ser instanciado e atualizado diretamente.
- Atualizados os testes de interface e removidos seletores CSS sem elementos correspondentes.
- Consultoria: inventário atual é uma lista de itens empilháveis com consulta de descrição; o uso de presentes continua concentrado na Casa.

## 2.41.62 — tornar o baú da Base o acesso oficial ao inventário

- Integrado o baú como interação do mundo, com indicação visual e deslocamento até o ponto de aproximação.
- Extraída a interface do inventário para `src/ui/panels/InventoryPanel.js`, mantendo a leitura do inventário persistente atual.
- Mantido o botão do menu nesta etapa, conforme a sequência definida para removê-lo posteriormente.

## 2.41.61 — exibir Tharion na descrição da Masmorra Glacial

- Adicionado Tharion, Carrasco de Gelo, à linha de Boss da Masmorra Glacial no seletor de destinos, com limite de 1.
- Nenhuma alteração no encontro, no combate ou no respawn.

## 2.41.60 — ajustar classificação e nome do destino congelado

- Removida a classificação da Base e aplicadas as dificuldades aprovadas aos seis destinos externos.
- Renomeado Glacial para Tundra Boreal no catálogo e na configuração, preservando o ID interno e os assets.

## 2.41.59 — ocultar informações inexistentes nos destinos

- Removidas as linhas de monstros, Boss e respawn quando não há dados válidos; informações existentes continuam sendo exibidas.

## 2.41.58 — alinhar textos e referências dos destinos

- Atualizados os textos de carregamento/retorno, ferramenta de edição, comentários e referências dos Bosses para os nomes atuais.
- Adicionada uma asserção no teste do catálogo para impedir “ilha” nos nomes dos destinos.

## 2.41.57 — remover “Ilha” dos nomes dos destinos

- Renomeados os destinos para Base, Floresta dos Novatos, Cordilheira Nefasta, Pântano dos Olhos, Glacial, Masmorra Glacial e Bosque do Guardião.
- Renomeados diretórios de configuração, ícones panorâmicos e assets de terreno/vegetação; referências do catálogo, painel e validadores atualizadas.
- IDs internos dos destinos preservados para manter compatibilidade com saves e transições.

## 2.41.56 — detalhar destinos do teletransporte

- Adicionados nome, dificuldade, máximos de monstros e Bosses e tempos de respawn abaixo de cada imagem.
- Dados de população e respawn são derivados das configurações reais de spawn e dos encontros Boss.
- Criado espaçamento entre destinos e separador discreto, mantendo as imagens sem molduras ou cartões.

## 2.41.55 — corrigir URL do ícone da Ilha-Base

- Corrigido o caminho público do ícone da Ilha-Base para um nome sem codificação de caractere reservado.
- Mantidos os bytes e as dimensões originais do WebP; painel e validador usam o novo caminho.

## 2.41.54 — usar imagens dos planetas no teletransporte

- Substituídas as opções em cartões do painel de teletransporte por imagens panorâmicas clicáveis, sem retângulos ou descrições individuais.
- Mantidos a ordem dos destinos, a navegação e o retorno obrigatório à Ilha-Base.
- Validação de existência e dimensões 624 × 156 adicionada para os sete ícones.

## 2.41.53 — centralizar viagens entre planetas na Ilha-Base

- Ilha-Base funciona como planeta central e único ponto de partida para os demais planetas.
- Os portais/saídas dos outros planetas retornam à Ilha-Base, sem permitir viagens diretas entre eles.
- A regra é aplicada na interação, no painel e na camada de transição para impedir desvios por chamadas internas.

## 2.41.52 — ativar o portal integrado da Ilha-Base

- Ativada a interação no portal com cristal azul incorporado ao terreno da Ilha-Base.
- O toque no portal direciona o jogador ao ponto de aproximação e abre o painel de destinos ao alcançar o alcance de interação.
- O marcador adicional do sistema de portais fica oculto nessa ilha para preservar a arte original, sem duplicar o portal visual.

## 2.41.51 — organizar o catálogo de ilhas e centralizar o retorno do jogador

- Ilha-Base promovida à primeira posição do catálogo sem renumerar seu ID técnico `island-07` nem os IDs das demais ilhas.
- Novas sessões iniciam na Ilha-Base; transições internas continuam respeitando o destino registrado na cena.
- Spawn da Ilha-Base centralizado em (2048, 1536), com ajuste automático para o ponto caminhável mais próximo.
- Morte em outras ilhas retorna à Ilha-Base, restaurando vida e energia e preservando os demais dados do jogador.

## 2.41.40 — tornar o editor da Ilha-Base utilizável em telas móveis

- O painel de controles agora pode ser ocultado, liberando a área inteira do mapa; um botão compacto permite reabri-lo.
- Tocar e arrastar diretamente sobre qualquer estrutura seleciona e move o asset, sem exigir seleção prévia na lista.
- O painel aberto tem altura limitada e rolagem interna; o arraste em áreas vazias continua disponível para movimentar a câmera.

## 2.41.39 — permitir ajustar posição e tamanho dos assets da Ilha-Base

- Editor da Ilha-Base permite mover individualmente baú, três jaulas, Bestiário, loja e casa, além de ajustar a altura visual em passos de 10 unidades.
- Rascunho local preserva posição e altura; exportação inclui `id`, `x`, `y` e `targetHeight` para integração no layout. Assets originais e layout publicado permanecem intactos.

## 2.41.38 — disponibilizar editor temporário da Ilha-Base

- Reutilizado o editor de posicionamento por toque, agora habilitado na Ilha-Base para baú, jaulas, Bestiário, loja e casa.
- O editor salva rascunho somente no aparelho e permite copiar as coordenadas para integração no layout; não altera os assets originais nem publica posições automaticamente.

## 2.41.37 — atualizar estruturas da Ilha-Base

- Substituída a jaula antiga por três instâncias do novo asset `jaula2_256px.webp`.
- Adicionado o asset do Bestiário como estrutura independente na ilha.
- Preservados o baú, a loja, a casa e o terreno; removida a referência e o arquivo da jaula antiga.

## 2.41.36 — centralizar a versão exibida no jogo

- Criada uma única fonte de versão em `src/core/config/game-version.js`.
- Canto inferior da tela, Vite e verificações de publicação consomem a mesma constante.
- Removida a versão de jogo dos metadados npm e da tela de carregamento; o workflow não exige sincronização de versões npm.

## 2.41.35 — restaurar integridade do repositório

- Recuperados os arquivos removidos acidentalmente na operação anterior, incluindo configuração, documentação, código e assets.
- Preservada a restauração das dimensões originais da loja e da casa.
- Sincronizados os campos de versão de package.json e package-lock.json.

## 2.41.34 — restaurar escala original da loja e da casa

- Restauradas as alturas visuais anteriores de 620 unidades para a loja e a casa, com as colisões originais correspondentes.
- Mantidas as posições, os assets e as demais estruturas da Ilha-Base; removidas do validador as restrições específicas da redução anterior.

## 2.41.31 — remover loja da Ilha-Base

- Removida a instância da loja, sua colisão, o registro do asset e a validação específica de posição/escala.
- Excluído `public/assets/world/islands/Island_base/loja.webp`; baú, jaula e demais elementos da ilha preservados.

## 2.41.30 — corrigir escala e validação da loja da Ilha-Base

- Corrigido o validador para aceitar a altura visual de 1.050 unidades e a colisão proporcional (deslocamento -315; raios 450 × 144).
- Mantida a posição (3300, 1450) e o asset original sem alterações.

## 2.41.29 — triplicar a escala da loja da Ilha-Base

- Aumentada a altura de renderização da loja de 350 para 1.050 unidades (3×), preservando a posição e ampliando proporcionalmente sua área de colisão.
- Mantido o asset original sem alterações.

## 2.41.28 — corrigir dimensão registrada da loja da Ilha-Base (17/12/2026)

- Corrigida a dimensão esperada no validador de 555 × 555 para 556 × 556, conforme o cabeçalho real do WebP versionado.
- Mantida a posição dentro do polígono caminhável, sem modificar o asset original ou demais estruturas.

## 2.41.27 — corrigir posição da loja na área caminhável da Ilha-Base (17/12/2026)

- Corrigida a âncora inferior da loja de (3608, 1598) para (3300, 1450), mantendo altura visual 350 e colisão elíptica.
- A posição anterior falhava no validador por ficar fora do polígono caminhável; a nova coordenada mantém a base dentro da área permitida.
- Asset original, baú, jaula, terreno, área caminhável e spawn preservados.

## 2.41.26 — posicionar loja no leste da Ilha-Base (17/12/2026)

- Integrado `loja.webp` (555 × 555, WebP com alfa) ao carregamento da Ilha-Base.
- Âncora inferior (3608, 1598), altura visual 350 e colisão elíptica ajustada à base da construção.
- Loja posicionada junto à grama interna do setor leste; baú, jaula, terreno, área caminhável e spawn preservados.

## 2.41.25 — remover integralmente a loja da Ilha-Base (16/12/2026)

- Removidos do layout, configuração e validador o registro, a colisão e a referência da loja.
- Excluído `loja_ilha_base_800px.webp` do repositório; Ilha-Base volta a exigir somente baú e jaula.
- Preservados terreno, área caminhável, spawn, baú e jaula; Casa e Bestiário seguem fora do layout ativo.

## 2.41.23 — remover loja e referências de estruturas antigas da Ilha-Base (16/12/2026)

- Removida a loja da Ilha-Base do layout e do registro de assets.
- Validador ajustado para aceitar exclusivamente baú e jaula como estruturas independentes da ilha.
- Excluídos o WebP da loja, o arquivo residual inválido e o plano de estruturas obsoleto; terreno, baú, jaula, área caminhável e spawn preservados.
- Casa e Bestiário permanecem ausentes do layout ativo; painéis e sistemas globais não foram alterados.

## 2.41.22 — corrigir critérios de geração dos assets da Ilha-Base (16/12/2026)

- Revisado o plano de estruturas com validação geométrica da câmera e da orientação, sem tratar yaw não comprovado como exato.
- Definidas proporções arquitetônicas obrigatórias da porta, paredes e altura total em relação à caixa visível do protagonista.
- Tornada obrigatória a composição em escala 1:1 sobre o terreno e a aprovação da fundação, afastamento da grama e alinhamento à malha antes da integração.
- Registradas as falhas da tentativa anterior e os critérios para impedir repetição.

## 2.41.21 — substituir loja e remover casa da Ilha-Base (16/12/2026)

- Substituído o asset anterior pelo WebP `loja_ilha_base_isometrica.webp` (1381 × 991, com alfa), na âncora (1509, 801) e altura visual 350.
- Aplicada colisão retangular conservadora definida no plano técnico.
- Removidas do runtime e do repositório a loja antiga e a casa anterior, incluindo assets, referências e validações específicas.
- Preservados baú, jaula, terreno, área caminhável e spawn.

## 2.41.19 — integrar casa na Ilha-Base (16/12/2026)

- Integrado o asset `casa_fantasia_ilha_base_512px_q90.webp` (512 × 378, WebP com alfa) ao carregamento da Ilha-Base.
- Casa posicionada na área interna indicada pelo jogador, próxima à vegetação da muralha, com altura visual de 500 unidades e colisão elíptica.
- Atualizados o cache de assets e o validador para reconhecer as quatro estruturas da Ilha-Base.

## 2.41.18 — reposicionar a loja no piso interno da Ilha-Base (16/12/2026)

- Ajustada a posição da loja de (1320, 620) para (1320, 820), levando a fundação para dentro do piso de pedra e afastando-a da grama da muralha.
- Preservados asset, escala, colisão e demais elementos da ilha.

## 2.41.17 — aproximar a loja da borda superior da Ilha-Base (16/12/2026)

- Ajustada a posição da loja de (1320, 720) para (1320, 620), aproximando a construção da muralha superior.
- Preservados asset, escala, colisão e demais elementos da Ilha-Base.

## 2.41.16 — integrar nova loja na Ilha-Base (16/12/2026)

- Integrado o asset `loja_fantasia_356px_q90.webp` (356 × 315, WebP com alfa) ao carregamento da Ilha-Base.
- Construção posicionada junto à faixa interna da muralha superior esquerda, com altura visual de 440 unidades e colisão compatível com a fundação.
- Preservados terreno, área caminhável, spawn, baú e jaula.

## 2.41.15 — limpar as três construções da Ilha-Base (16/12/2026)

- Removidos do runtime o layout, as referências e as regras de validação da Casa, loja e Bestiário.
- Excluídos os arquivos de imagem finais e versões antigas dessas três construções.
- Preservados terreno, área caminhável, spawn, baú e jaula.

## 2.41.14 — aplicar loja curva na Ilha-Base (16/12/2026)

- Ativado o novo WebP curvo da loja, com 1767 × 777 px e canal alfa.
- Âncora inferior central em (1300, 900), altura 440 e largura proporcional de 1000 unidades; construção assentada no piso, com fachada voltada à praça.
- Colisão e validador atualizados; demais estruturas e terreno preservados.

## 2.41.13 — aplicar Casa e Bestiário na Ilha-Base (16/12/2026)

- Ativadas as duas construções com assets WebP enviados, posicionamento planejado e colisões próprias.
- Bestiário substituído pela arte final de 500 px; loja, baú, jaula e terreno preservados.
- Validador ampliado para conferir os novos assets, dimensões, âncoras e colisões.

## 2.41.12 — planejar Casa e Bestiário na faixa superior da Ilha-Base (16/12/2026)

- Registradas em arquivo separado as âncoras, escala, afastamento da muralha, tangente local e orientação das entradas para as duas estruturas.
- Nenhum asset binário foi adicionado e o layout ativo da Ilha-Base permanece inalterado; os dados serão ativados após o upload dos WebP finais.

## 2.41.11 — corrigir âncora do Bestiário na faixa caminhável (16/12/2026)

- Mantida a altura original de 500 unidades da Loja e do Bestiário, com colisões compatíveis com a base de pedra.
- Âncora do Bestiário fixada em Y=960, dentro da faixa caminhável junto à muralha; Loja permanece em Y=720.
- Preservados os assets, o terreno, o baú, a jaula, a câmera e os controles.

## 2.41.10 — restaurar escala e encaixar as estruturas da Ilha-Base na muralha (16/12/2026)

- Restaurada a altura original de 500 unidades da Loja e do Bestiário, com colisões compatíveis com a base de pedra de cada construção.
- Ajustada a posição do Bestiário para acompanhar a linha da muralha superior; mantida a posição da Loja.
- Preservados os assets, o terreno, o baú, a jaula, a câmera e os controles.

## 2.41.8 — aproximar loja e Bestiário da muralha da Ilha-Base (16/12/2026)

- Reposicionadas as duas estruturas na faixa interna da muralha superior, sem alterar os assets ou as demais estruturas.

## 2.41.7 — aplicar estruturas independentes na Ilha-Base (16/12/2026)

- Integrados os assets WebP da loja, Bestiário, baú e jaula ao carregamento da Ilha-Base.
- Criado layout próprio com âncoras, escalas, profundidade e colisões individuais; o terreno original e sua máscara caminhável permanecem inalterados.
- Validador atualizado para conferir os quatro assets, dimensões, canal alfa, posições dentro da área caminhável e colisões.

## 2.41.5 — tornar objetiva a descrição do Vigia do Pântano (16/12/2026)

- A descrição do Bestiário agora informa diretamente o comportamento real do Boss: estacionário, com disparo de raio laser roxo pelo olho a cada 3 segundos.
- Removido o texto narrativo sem alterar combate, parâmetros ou asset.

## 2.41.4 — restaurar a carta do Vigia do Pântano no Bestiário (16/12/2026)

- Restaurado o arquivo original `public/assets/cards/bosses/vigia_do_pântano.webp`, recuperado do histórico do repositório.
- O catálogo volta a exibir o Vigia por meio de `bestiary.cardAsset`; a carta antiga do Guardião permanece removida.

## 2.41.3 — corrigir a folha de repouso do Gigante de Gelo Ancião (16/12/2026)

- Corrigido o carregamento do estado `spritesheet-frame`: o asset de repouso é carregado com dimensões de quadro 256 × 256 e exibe somente o quadro selecionado, sem renderizar os oito quadros lado a lado.
- Mantidos o asset original e os estados de corrida, combate e morte.

## 2.41.2 — remover a carta do Vigia do Bestiário (16/12/2026)

- O catálogo de Bosses do Bestiário agora inclui somente definições com `bestiary.cardAsset`; o Vigia do Pântano permanece jogável, mas não aparece na galeria.
- Excluídas as cartas antigas do Guardião/Vigia do Pântano da pasta de cartas dos Bosses.
- Removida a exigência de carta no validador do Boss estacionário; sprites, laser, atributos e encontro foram preservados.

## 2.41.1 — renomear a terceira ilha para Pântano dos Olhos (16/12/2026)

- Substituído o nome provisório Nova Ilha por Pântano dos Olhos no catálogo e na configuração da ilha 3.
- Atualizada a descrição exibida e as referências técnicas ativas, preservando a identidade do encontro do Vigia do Pântano.
- Mantidos o ID `island-03`, os caminhos dos assets, as posições, as conexões e os dados persistidos.

## 2.41.0 — implementar laser HTML do Vigia do Pântano (16/12/2026)

- Adicionado laser roxo emitido pelo olho, com um disparo a cada 3 segundos.
- Feixe HTML/CSS cresce a partir do olho e acompanha a posição atual do jogador; dano de `stats.attack` aplicado somente no contato.
- Laser é a única forma de dano do Vigia; sem ataque básico, projéteis antigos ou habilidades de área.
- Elemento HTML tem limpeza explícita em impacto, morte, cancelamento e encerramento da cena.

## 2.40.19 — desacelerar a animação de repouso do Vigia do Pântano (16/12/2026)

- Reduzida a taxa declarada da spritesheet de repouso de 8 para 2 quadros por segundo (3 quadros por segundo após o multiplicador global de animação).
- Mantidos os oito quadros, a repetição contínua, a imagem estática de combate e todos os parâmetros do Boss.

## 2.40.18 — substituir o Guardião pelo Vigia do Pântano (16/12/2026)

- O Boss da Ilha 3 passa a ser o Vigia do Pântano, estacionário e sem ataque/habilidade ativa nesta etapa; o raio laser fica para implementação posterior.
- Integradas as imagens enviadas: repouso em spritesheet 4 × 2 (8 quadros de 128 × 128) e pose estática de combate 128 × 128.
- Removidos os sprites antigos de corrida, combate, repouso e Campo do Pântano; mantido o ID técnico legado para preservar encontro, descoberta e respawn salvos.
- Renderizador, carregador e validador agora aceitam spritesheet de repouso e imagem estática de combate.
- A carta do Bestiário existente foi preservada porque nenhuma carta nova foi enviada.

## 2.40.17 — organizar valores das habilidades nas cartas (16/12/2026)

- Jaula e Perfil: painel compartilhado mantém todos os valores originais e escalados, sem os rótulos BASE/ATUAL; a identificação visual é feita por dourado-claro e azul-ciano.
- Casa: aplica a mesma hierarquia cromática na tela própria, mantém os dois conjuntos completos e remove a duplicação da habilidade ativa.
- Bestiário, estrutura dos painéis, navegação, dados e regras de progressão não foram alterados.

## 2.40.16 — corrigir crescimento da EXP necessária para 4% por nível (16/12/2026)

- Corrigido o multiplicador do jogador de 1,03 para 1,04, conforme o valor solicitado: a EXP necessária cresce 4% por nível.
- Recompensas de monstros e Bosses permanecem em 1,02 (2% por nível).
- Save schema 6 converte a EXP acumulada dos saves schema 5 de 1,03 para 1,04, preservando o percentual da barra, nível, pontos, atributos e demais dados. Migrações antigas mantêm suas taxas históricas e o backup existente.

## 2.40.15 — separar crescimento de EXP do jogador e dos monstros (16/12/2026)

- Experiência necessária por nível do jogador cresce 3% por nível (1,03); recompensas de monstros e Bosses crescem 2% por nível (1,02).
- Save schema 5 converte a EXP acumulada dos saves schema 4 para a nova curva do jogador, preservando o percentual da barra, o nível, pontos, atributos e demais dados. A migração sequencial mantém o backup anterior.

## 2.40.14 — corrigir atribuição durante migração do save (16/12/2026)

- Corrigida a variável de trabalho da migração para permitir a substituição do objeto retornado por cada etapa sequencial, preservando o fluxo do schema 3 para 4.

## 2.40.13 — reduzir a escala numérica da experiência sem alterar o ritmo de progressão (16/12/2026)

- Curva compartilhada de experiência alterada de multiplicador 2 para 1,02 por nível, aplicada igualmente à experiência necessária e às recompensas de monstros/Bosses; a proporção de recompensas por nível permanece igual.
- Save schema 4 converte a experiência acumulada dos saves schema 3 para a nova escala, preservando nível e percentual de progresso. A migração permanece centralizada no SaveManager e usa o backup existente.

## 2.40.12 — alinhar validador à nova área oceânica da Ilha Glacial (16/12/2026)

- Atualizada a validação da Ilha Glacial para o mundo 6000 × 10800, centro Y=5400 e 2400 unidades de oceano abaixo do terreno.
- Corrigida a causa da falha de publicação: o validador ainda exigia a dimensão anterior de 6000 × 8400.

## 2.40.11 — corrigir enquadramento inicial dos mapas e centralizar a Ilha Glacial (16/12/2026)

- A câmera inicial passa a usar as dimensões reais do canvas e recalcula os limites do oceano antes do primeiro enquadramento, evitando áreas sem fundo ao entrar no mapa ou atualizar a página.
- A Ilha Glacial passa a ter 2400 unidades de oceano abaixo e acima do terreno, com o centro geométrico alinhado ao centro do mundo.
- Mantidos terreno, estruturas, portal, spawn e posições persistidas da ilha.

## 2.40.10 — organizar painéis de detalhes das waifus (16/12/2026)

- Painel compartilhado de Perfil e Jaula: identidade, qualidade, intimidade e seções de habilidade com hierarquia visual própria.
- Rótulos BASE/ATUAL separados dos valores; efeitos longos divididos em linhas e valores inalterados não repetidos.
- Painel específico da Casa preserva progresso e ações próprias, mas passa a exibir os mesmos dados mecânicos estruturados sem fallbacks narrativos.
- Ajustados contraste, tipografia, espaçamento e responsividade dos valores de habilidades.

## 2.40.9 — remover textos narrativos e padronizar efeitos das waifus (16/12/2026)

- Removidos do catálogo os textos narrativos de personagens e habilidades, incluindo campos de flavor, descrições livres e resumos textuais redundantes.
- Painéis de cartas e progressão de intimidade exibem somente nomes e efeitos mecânicos derivados dos dados estruturados.
- Padronizadas as unidades de regeneração por segundo e corrigidos os valores-base/atuais das passivas especiais com escala de qualidade e intimidade.
- Indicada a dependência de Poder da Habilidade nos efeitos de dano que usam multiplicador, evitando apresentar o valor como dano final fixo.

## 2.40.8 — alinhar composição do painel da Casa ao padrão (16/12/2026)

- Substituída a grade assimétrica por composição horizontal: carta à esquerda e detalhes à direita, como no painel padrão.
- Aumentado moderadamente o tamanho responsivo da carta, preservando a proporção 2:3.
- Mantida a rolagem independente das informações e as ações fixas no rodapé.
- Preservadas as ações e toda a lógica de cartas, habilidades e intimidade.

## 2.40.7 — remover descrições narrativas do painel da Casa (16/12/2026)

- Removidas a descrição geral da waifu e as descrições narrativas das habilidades.
- Mantidos nomes, qualidade, progressão de intimidade e resumos dos efeitos mecânicos.
- Eliminada a duplicação da descrição geral que aparecia duas vezes.

## 2.40.6 — exibir apresentação narrativa da waifu (16/12/2026)

- Incluída a descrição geral da waifu no cabeçalho reorganizado da Casa, antes da progressão de intimidade e das habilidades.

## 2.40.5 — reorganizar painel de ações da Casa (16/12/2026)

- Substituídos os cartões de qualidade/intimidade por identificação textual da qualidade e progresso compacto.
- Habilidade ativa e passivas agora têm hierarquia própria, descrição narrativa visível e apresentação sem cartões; a descrição geral da waifu também é exibida.
- Ações agrupadas no rodapé com áreas de toque consistentes; lógica de inventário e progressão preservada.

## 2.40.4 — corrigir painel da Casa (16/12/2026)

- Corrigida a ordem de declaração de `formatNumber()` antes do primeiro uso na montagem do selo de intimidade. O erro de inicialização impedia a renderização do painel de ações.
- Correção restrita à ordem da declaração; sem mudanças estruturais ou na persistência.

## 2.40.3 — refinar painel da Casa e remover movimentação de espaços (16/12/2026)

- Removidos o cabeçalho "ESPAÇO N", o botão de ajuda e a ação MOVER.
- Qualidade e intimidade receberam apresentação visual própria; Rainha ganha selo dourado de destaque e a intimidade exibe progresso de EXP.
- Excluída a lógica de movimentação/troca de espaços do painel e de WaifuHouseManager, além dos estilos exclusivos dessa função.
- Preservadas as ações de substituir, retirar e consultar intimidade; os textos explicativos da progressão continuam no código como referência interna.

## 2.40.2 — especializar o painel de ações da Casa (16/12/2026)

- A Casa deixa de abrir o painel compartilhado de detalhes; a arte no painel de ações passa a ser apenas visual.
- Exibidas separadamente a qualidade e a intimidade da instância, mantendo habilidade ativa e passivas escalonadas.
- Ativadas as ações de substituir carta e mover/trocar espaços que já possuíam seus fluxos próprios, ao lado de retirar carta e consultar intimidade.
- O painel compartilhado continua atendendo ao Perfil e à Jaula. Nenhuma regra de domínio, instância ou persistência foi alterada.

## 2.40.1 — unificar Jaula e Casa no mesmo inventário (16/12/2026)

- A coleção principal permanece como fonte única das instâncias; a Casa registra apenas os IDs alocados em seus espaços.
- A galeria da Jaula agora lista somente cartas não alocadas na Casa. Ao colocar uma carta na Casa, ela deixa de aparecer na Jaula; ao retirá-la, volta a ficar disponível.
- A seleção da Casa, a oferenda da estátua e a contagem de cartas disponíveis passam a consultar a mesma regra centralizada em `WaifuHouseManager.getAvailableCards()`.
- Mantidos qualidade, intimidade, IDs, equipamentos e estrutura de save existentes; nenhuma migração de save é necessária.

## 2.40.0 — compartilhar detalhes das cartas entre Perfil, Jaula e Casa (16/12/2026)

- Perfil, Jaula e Casa passam a abrir a mesma rota e o mesmo painel de detalhes da instância da waifu.
- Na Jaula, tocar na carta abre diretamente os detalhes; pilhas resolvem uma instância real da coleção para preservar qualidade e intimidade individuais.
- No Perfil e na Casa, tocar na arte ou usar DETALHES abre o painel compartilhado. A apresentação BASE/ATUAL permanece centralizada, sem duplicação por contexto.
- O retorno usa o histórico de painéis para restaurar o local de origem.

## 2.39.121 — diferenciar status-base e status atuais (16/12/2026)

- No painel de detalhes da carta, habilidades ativas e passivas agora identificam explicitamente BASE e ATUAL.
- Valores-base usam dourado; valores atuais, já escalados por qualidade e intimidade, usam azul-ciano. Os cálculos de combate e progressão permanecem inalterados.

## 2.39.120 — abrir detalhes da carta em painel independente (15/12/2026)

- DETALHES no equipamento abre um painel próprio com a mesma moldura e navegação da Casa.
- A arte 2:3 fica ao lado da descrição, habilidade ativa e passivas escaladas pela qualidade e intimidade; o retorno restaura o equipamento do Perfil.
- Removida a camada sobreposta e o fluxo de galeria/flip usado na tentativa anterior.

## 2.39.119 — alinhar detalhes do Perfil à estrutura da Jaula (15/12/2026)

- Corrigido o detalhe ampliado das cartas equipadas: a galeria passa a usar o mesmo escopo visual e o mesmo contêiner de galeria da Jaula, ativando o posicionamento 2:3, o verso oculto até virar e o efeito de flip.
- Mantidos o resumo de status na página inicial, os dados da carta e o botão VOLTAR.

## 2.39.118 — abrir detalhes ampliados das cartas equipadas (15/12/2026)

- Mantido o resumo dos status passivos na página inicial do equipamento do Perfil.
- O botão DETALHES abre a carta selecionada ampliada, com frente/verso, gesto de virar e descrições de habilidade ativa e passivas escaladas pela qualidade e intimidade. O botão VOLTAR retorna ao resumo anterior.

## 2.39.117 — ajustar os controles do Perfil e da Jaula (15/12/2026)

- Removidos os botões de fechar e voltar do Perfil; a navegação entre suas páginas permanece pelos gestos e controles internos.
- Habilitado o botão voltar na Jaula, usando a posição inferior central já definida para esse painel.

## 2.39.116 — corrigir espaços vazios no equipamento do Perfil (16/12/2026)

- O agregador de passivas ignora espaços vazios na lista posicional de cartas equipadas. Remover uma carta de um espaço anterior não causa mais acesso a `waifuId` de `null` durante a montagem do Perfil.

## 2.39.115 — corrigir a abertura e o fechamento do Perfil (16/12/2026)

- A captura global de ponteiros ignora eventos originados na camada HTML antes de registrar o gesto, preservando a geração do evento `click` dos controles do Perfil e demais painéis.
- O Perfil passa a oferecer controles explícitos de voltar e fechar, mantendo a navegação entre suas páginas.

## 2.39.114 — corrigir fechamento da visualização de passivas (16/12/2026)

- Corrigido o fechamento excedente introduzido ao restaurar a visualização individual das passivas, que impedia a compilação da interface.

## 2.39.113 — restaurar detalhes das cartas e corrigir toque no Perfil (15/12/2026)

- Restaurado o botão DETALHES em cada carta equipada; a visualização individual das passivas convive com o resumo agregado.
- A seleção individual permanece durante atualizações de intimidade/equipamento enquanto a mesma instância continuar equipada; ao removê-la, o painel retorna ao resumo geral.
- A detecção de toque do retrato do Perfil considera a área real do botão no viewport, em vez de depender apenas de coordenadas estimadas.

## 2.39.112 — resumir bônus atuais das cartas equipadas (15/12/2026)

- O Perfil agora apresenta uma lista única dos atributos passivos somados das cartas equipadas, sem nomes de personagens ou de passivas.
- Efeitos condicionais de energia por dano recebido, dano contra inimigos marcados e dano por eliminação continuam identificados pela condição, sem agrupar personagens.
- Removidos os botões de detalhes individuais; o resumo acompanha o conjunto de cartas equipado.

## 2.39.111 — corrigir sobreposição das passivas e restaurar detalhes por carta (15/12/2026)

- O equipamento do Perfil passou a usar fluxo vertical para separar estruturalmente as cartas da área de status, eliminando o posicionamento absoluto que causava sobreposição.
- Restaurado o botão DETALHES em cada carta; ele filtra a área inferior para as passivas daquela waifu, com ação para voltar à visão de todas as cartas.
- Mantida a exibição dos valores efetivos das passivas, sem descrições narrativas.

## 2.39.110 — corrigir leitura dos atributos passivos e ajuste em telas baixas (15/12/2026)

- A leitura das passivas agora reconhece também os efeitos de atributo cadastrados sem o campo explícito `type`, aplicando a escala de qualidade e intimidade.
- O espaço das cartas e o painel de status mantêm posições separadas também em viewports com pouca altura.

## 2.39.109 — exibir passivas das waifus equipadas no Perfil (15/12/2026)

- Cartas equipadas foram reposicionadas na parte superior do painel e o botão individual de detalhes foi substituído por uma área permanente abaixo delas.
- A nova área lista os nomes das passivas e somente seus valores efetivos, escalados pela qualidade e intimidade de cada instância; textos narrativos e descrições foram omitidos.
- Ações de remover cartas e alternar skins foram preservadas.

## 2.39.108 — corrigir dimensionamento da grade e posição inicial dos status do Perfil (15/12/2026)

- Removida a herança de cinco linhas fixas da grade de cada grupo; cada grupo agora cria somente as linhas necessárias para seus próprios status.
- Ao entrar na página de status, a rolagem retorna ao início, evitando abrir no meio do conteúdo após navegação anterior.
- Preservados a ordem, os valores, os cálculos e a organização dos status.

## 2.39.107 — corrigir espaçamento vertical dos status do Perfil (15/12/2026)

- A página de status passa a alinhar o conteúdo desde o topo e os grupos ofensivo, defensivo e recursos/mobilidade passam a ocupar somente a altura de seus próprios itens.
- Removido o espaçamento vertical extra aplicado em telas baixas; valores e ordem dos status permanecem inalterados.

## 2.39.106 — compactar os grupos de status do Perfil (15/12/2026)

- Removido o espaço vertical excessivo entre os grupos de status; os grupos agora ficam empilhados em sequência, mantendo a separação visual discreta.
- Mantidos os valores, a ordem e a organização dos status.

## 2.39.105 — simplificar descrições das habilidades (15/12/2026)

- Galeria de cartas, detalhes do Perfil, Casa e painel de intimidade passam a exibir somente o nome da habilidade e seu efeito objetivo, sem textos narrativos ou categorias redundantes.
- Mantidos os valores calculados pela qualidade e intimidade da instância; catálogo, efeitos e regras de combate não foram alterados.

## 2.39.104 — exibir valores reais das cartas equipadas no Perfil (15/12/2026)

- Os detalhes de cada carta equipada passam a calcular a habilidade ativa e as passivas com a qualidade e o nível de intimidade da própria instância, consultado por `instanceId`.
- Incluídos os valores atuais de atributos e efeitos condicionais suportados pelos dados da carta, sem alterar catálogo, IDs, regras de combate ou persistência.
- Versão PATCH: 2.39.103 → 2.39.104.

## 2.39.103 — reforçar ataque e defesa e restringir velocidade de ataque por intimidade (15/12/2026)

- Ataque e defesa das passivas crescem +3 por nível de intimidade acima do nível 1.
- Velocidade de ataque cresce somente +0,1 ponto percentual por nível; o bônus é aditivo ao percentual da passiva e aplicado após agregação das cartas equipadas.
- Atualizados o painel de progressão e a documentação de integração.
- Versão PATCH: 2.39.102 → 2.39.103.

## 2.39.102 — fortalecer o crescimento de atributos por intimidade (15/12/2026)

- Aumentados os ganhos por nível de intimidade para ataque, defesa, penetração, velocidade de ataque e movimento, vida e energia máximas, regenerações, tenacidade e Poder da Habilidade.
- Energia recebida por efeitos de ganho de energia passa a crescer +0,3 por nível; conversão de dano em energia recebe +1 ponto percentual por nível.
- Mantidos dano e cura em +5% por nível, controle em +2% da duração-base e proteção em +5% da redução-base.
- Atualizada a tabela informativa da progressão para refletir todos os valores.
- Versão PATCH: 2.39.101 → 2.39.102.

## 2.39.101 — exibir valores atuais das instâncias nos detalhes da Casa (15/12/2026)

- O painel de detalhes das cartas armazenadas na Casa passa a apresentar os parâmetros atuais da habilidade ativa, escalonados pela qualidade e intimidade da própria instância.
- Valores numéricos das passivas, incluindo modificadores condicionais, ganho de energia, atributos e durações de controle, passam a refletir os mesmos escalonadores utilizados pelo combate.
- Mantidos os valores-base e bônus separados na tela específica de progressão de intimidade; nenhuma definição de catálogo, raridade, ID ou dado persistido foi alterado.
- Versão PATCH: 2.39.100 → 2.39.101.

## 2.39.100 — exibir valores atuais de cada instância na Jaula (15/12/2026)

- O verso das cartas da Jaula calcula os valores da habilidade ativa e das passivas com a qualidade e a intimidade registradas na aquisição.
- O cálculo reutiliza os escalonadores do combate para manter a mesma regra de qualidade e progressão por instância.
- A enciclopédia do Bestiário continua exibindo os valores-base; raridade e IDs das cartas não são alterados.
- Versão PATCH: 2.39.99 → 2.39.100.

## 2.39.99 — priorizar habilidade ativa no verso das cartas de waifu (15/12/2026)

- Removido o bloco informativo de qualidade Plebeia, intimidade nível 1 e Poder da Habilidade 1 do verso das cartas no Bestiário.
- Reordenado o conteúdo: habilidade ativa primeiro, com destaque visual próprio; passivas abaixo.
- Mantidos os efeitos e valores de combate das habilidades e passivas, sem alterar catálogo, IDs ou instâncias.
- Versão PATCH: 2.39.98 → 2.39.99.

## 2.39.98 — exibir valores-base completos das waifus no Bestiário (15/12/2026)

- O verso das cartas de waifu no Bestiário passa a apresentar efeitos e valores-base derivados exclusivamente do catálogo, usando qualidade Plebeia, intimidade nível 1 e Poder da Habilidade 1.
- As descrições incluem dano, cura, efeitos contínuos, quantidade de impactos, controle, área, conjuração, recarga, custo e valores das passivas condicionais quando declarados nos dados.
- A galeria mantém os IDs canônicos das definições do catálogo; a apresentação não cria, substitui ou deriva IDs de cartas.
- Versão PATCH: 2.39.97 → 2.39.98.

## 2.39.97 — aumentar levemente a escala do projétil de Sylvaria (15/12/2026)

- Aumentado o núcleo visual do projétil de 132 × 33 para 150 × 38, mantendo sua proporção e origem.
- Ampliadas proporcionalmente as três camadas da trilha curva para preservar a leitura visual do efeito.
- Mantidos movimento, perseguição, colisões e parâmetros de combate.
- Versão PATCH: 2.39.96 → 2.39.97.

## 2.39.96 — fazer a cauda de energia acompanhar as curvas de Sylvaria (15/12/2026)

- Separado o núcleo visual do projétil de uma trilha dinâmica desenhada a partir das posições recentes do voo.
- A trilha mantém o percurso anterior em camadas de brilho e acompanha as mudanças de direção, formando curvas visíveis em vez de uma cauda rígida que apenas gira com a imagem.
- Preservados aquisição e perseguição de alvos, cinco impactos, dano, custo e recarga.
- Versão PATCH: 2.39.95 → 2.39.96.

## 2.39.95 — evitar varreduras repetidas durante a perseguição de Sylvaria (15/12/2026)

- Corrigida a reacquisição de alvos: quando o projétil fica sem alvo, agora faz uma única busca e encerra o voo se não houver inimigos válidos, em vez de varrer a lista duas vezes a cada frame durante até 8 segundos.
- A busca por novos alvos continua ocorrendo após cada impacto ou quando o alvo atual deixa de ser válido; a perseguição curva e o raio de 1.200 unidades foram preservados.
- Corrigido o cálculo de projeção do segmento percorrido para usar a distância do passo, mantendo a verificação de impacto proporcional à velocidade.
- Mantidos cinco impactos máximos, dano, pipeline, custo e recarga.
- Versão PATCH: 2.39.94 → 2.39.95.

## 2.39.94 — ampliar a busca e permitir curvas no projétil de Sylvaria (15/12/2026)

- A aquisição de alvos agora considera inimigos vivos em um raio de 1.200 unidades ao redor do projétil, sem exigir que estejam à frente da trajetória.
- A direção muda progressivamente durante a perseguição, permitindo curvas suaves e reacquisição de alvos após cada impacto.
- Removido o encerramento prematuro após 120 unidades sem alvo; o projétil pode continuar buscando alvos durante até 8 segundos, respeitando o limite de cinco impactos.
- Mantidos dano por impacto, pipeline de habilidade, escala visual, custo, recarga e passivas.
- Versão PATCH: 2.39.93 → 2.39.94.

## 2.39.93 — alinhar o ícone de Sylvaria ao projétil de energia (15/12/2026)

- O ícone da habilidade passa a apontar para o mesmo arquivo SVG usado no projétil renderizado no combate; não existe mais uma ilustração separada de flecha.
- Nome e descrições atualizados para Projétil Perseguidor, refletindo a habilidade como projétil de energia natural.
- Mantidos comportamento, escala, trajetória, dano, custo e recarga.
- Versão PATCH: 2.39.92 → 2.39.93.

## 2.39.92 — ampliar a Flecha Perseguidora e redesenhar seu ícone (15/12/2026)

- Aumentada em 50% a dimensão visual do projétil no combate, de 192 × 48 para 288 × 72, sem alterar a lógica de perseguição ou dano.
- Redesenhado o ícone SVG para comunicar claramente uma flecha vegetal, com haste, ponta e penas traseiras reconhecíveis.
- Versão PATCH: 2.39.91 → 2.39.92.

## 2.39.91 — corrigir a trajetória perfurante da Flecha Perseguidora (15/12/2026)

- A flecha agora atravessa cada inimigo atingido e procura o próximo alvo à frente, sem voltar para trás por causa da ordem da lista de entidades.
- Preservados velocidade, dano por impacto, efeitos de impacto e limite de cinco acertos; ao não encontrar mais alvos à frente, o projétil segue adiante e termina.
- Versão PATCH: 2.39.90 → 2.39.91.

## 2.39.90 — corrigir o validador do SVG de Sylvaria (15/12/2026)

- Ajustada a verificação da tag inicial do SVG para validar corretamente o asset da Flecha Perseguidora no prebuild.
- Nenhuma alteração visual ou de combate.
- Versão PATCH: 2.39.89 → 2.39.90.

## 2.39.89 — aplicar o visual de energia da referência 5 à Flecha Perseguidora (15/12/2026)

- Substituída a seta geométrica por uma composição SVG orgânica com rastros verdes entrelaçados, núcleo luminoso e filtros de brilho, usando a quinta referência aprovada.
- Integrada ao preload do jogo e ao validador de VFX; preservados o direcionamento, a escala de 3×, a perseguição e os cinco impactos.
- Versão PATCH: 2.39.88 → 2.39.89.

## 2.39.88 — ampliar a escala da Flecha Perseguidora (15/12/2026)

- Aumentada para 3× a escala visual do projétil de Sylvaria, sem alterar velocidade, seleção de alvos ou dano.
- Versão PATCH: 2.39.87 → 2.39.88.

## 2.39.87 — substituir o orbe de Sylvaria por flecha teleguiada (15/12/2026)

- Substituída a esfera verde do projétil encadeado por uma flecha vegetal com haste luminosa, ponta definida e penas traseiras.
- A orientação visual acompanha a trajetória até cada alvo; os cinco impactos e a seleção sequencial de inimigos foram preservados.
- Renomeada a habilidade exibida para Flecha Perseguidora.
- Versão PATCH: 2.39.86 → 2.39.87.

## 2.39.86 — criar e integrar ícone do Orbe Perseguidor (15/12/2026)

- Adicionado o ícone vetorial SVG da flecha verde de folhas, com fundo transparente e brilho verde-limão.
- Vinculado o asset à habilidade Orbe Perseguidor de Sylvaria pelo catálogo; exibido no botão HTML da HUD existente.
- Versão PATCH: 2.39.85 → 2.39.86.

## 2.39.85 — implementar o Orbe Perseguidor de Sylvaria (15/12/2026)

- Substituída a Armadilha de Raízes por um projétil de energia natural renderizado no mundo Phaser, com perseguição contínua do alvo.
- O projétil realiza cinco impactos em sequência, priorizando alvos distintos e repetindo nos alvos vivos disponíveis quando houver menos de cinco.
- Cada impacto aplica 180 de dano de habilidade por meio do pipeline compartilhado, mantendo custo de 25 de energia, recarga de 10 segundos e passivas de Sylvaria.
- Versão PATCH: 2.39.84 → 2.39.85.

## 2.39.84 — cadastrar as três passivas de Sylvaria (15/12/2026)

- Cadastradas Essência Ancestral (+25 de ataque), Vitalidade da Floresta (50 de vida restaurada por eliminação) e Casca Ancestral (+5 de defesa).
- Vitalidade da Floresta é executada pelo evento de eliminação, com escala de qualidade e intimidade aplicada pelo runtime compartilhado.
- Estendido o validador de passivas para aceitar o efeito de cura.
- Versão PATCH: 2.39.83 → 2.39.84.

## 2.39.83 — ampliar a esfera durante a conjuração (15/12/2026)

- A esfera de energia acima da cabeça do Guardião da Floresta passa a usar escala 1,6× durante a preparação, com a pulsação preservada.
- Versão PATCH: 2.39.82 → 2.39.83.

## 2.39.82 — ampliar e reposicionar a esfera de energia do Guardião da Floresta (15/12/2026)

- A esfera que persegue o jogador recebe escala visual 1,6× e raio de colisão proporcional ao novo tamanho.
- Durante a conjuração, a esfera fica centralizada acima da cabeça do Guardião da Floresta e usa a profundidade de primeiro plano relativa ao ponto de apoio do Boss.
- Durante o voo, a profundidade do projétil acompanha sua coordenada Y pelo WorldDepthManager.
- Versão PATCH: 2.39.81 → 2.39.82.

## 2.39.81 — finalizar colisão e limpeza do projétil teleguiado (15/12/2026)

- Corrigida a detecção de impacto para considerar o deslocamento do projétil no passo atual da simulação, evitando atravessar o jogador entre atualizações.
- Projéteis e esferas em conjuração são removidos imediatamente quando o jogador morre; o dano continua restrito à colisão confirmada.
- Versão PATCH: 2.39.80 → 2.39.81.

## 2.39.80 — substituir o ataque básico do Guardião da Floresta por projétil teleguiado (15/12/2026)

- O ataque básico do Guardião da Floresta agora conjura uma esfera de energia natural que se desloca continuamente em direção à posição atual do jogador.
- O projétil atualiza sua trajetória durante a simulação, verifica colisão espacial e só aplica o dano do ataque básico quando atinge o jogador.
- Projéteis que expiram, perdem seu alvo válido ou pertencem a um Boss removido são destruídos sem causar dano.
- A Emboscada de Raízes, seus efeitos, duração, área, dano periódico e lentidão permanecem inalterados.
- Versão PATCH: 2.39.79 → 2.39.80.

## 2.39.79 — vincular Sylvaria ao drop do Guardião da Floresta (15/12/2026)

- Adicionada Sylvaria à tabela `boss:guardiao-da-floresta`, usando o ID já existente no catálogo de waifus e a carta oficial cadastrada.
- Ao derrotar o Guardião da Floresta, o resolvedor passa a rolar a obtenção de Sylvaria com 20% de chance e qualidade conforme os pesos compartilhados das demais recompensas de Boss.
- Mantido o fluxo existente de aquisição, coleção, equipamento, Casa e persistência; nenhum sistema de carta de Boss foi criado.
- Versão PATCH: 2.39.78 → 2.39.79.

## 2.39.78 — exibir descrições das habilidades nas cartas de Boss (15/12/2026)

- Corrigida a rolagem do verso das cartas do Bestiário para permitir ler a descrição completa e todas as seções de habilidades em telas móveis.
- Adicionada a descrição enciclopédica do ataque básico do Gigante de Gelo Ancião e sua exibição como Ataque Básico.
- Mantidas as habilidades, passivas, parâmetros de combate e o runtime independente de Tharion.

## 2.39.77 — aprimorar descrições dos Bosses do catálogo (15/12/2026)

- Reescritas as descrições enciclopédicas do Sentinela Caído, Guardião do Pântano, Guardião da Floresta e Gigante de Gelo Ancião, diferenciando suas identidades e refletindo os comportamentos já cadastrados.
- Preservados habilidades, atributos, parâmetros de combate, assets e encontros.

## 2.39.76 — cadastrar descrições enciclopédicas das habilidades de Tharion (15/12/2026)

- Adicionadas descrições narrativas em português às seis habilidades de Tharion, alinhadas aos alvos e efeitos definidos na ficha.
- Mantidos intactos os parâmetros de combate, a rotação e o runtime independente do Boss.

## 2.39.75 — integrar Tharion ao Bestiário e criar HUD próprio (15/12/2026)

- Registrada a carta de Tharion, Carrasco de Gelo, no Bestiário por metadados próprios, sem incluí-lo no catálogo comum de spawn.
- Atualizado o nome exibido e adicionado HUD independente com nível e barra de HP vinculada à vida real do Boss.
- Preservados o runtime, o controlador, o renderer e o encontro dedicados da Masmorra Glacial.

## 2.39.74 — integrar cartas do Bestiário e corrigir a descrição de Sylvaria (15/12/2026)

- Registrada a carta Lobo de Gelo na espécie existente Lobo Invernal, sem duplicar a definição de monstro nem alterar seu balanceamento.
- Conectada a carta existente do Guardião da Floresta ao registro de Boss e incluída na validação obrigatória de carta.
- Corrigida a descrição de Sylvaria para corresponder ao funcionamento da Armadilha de Raízes.

## 2.39.73 — integrar a Armadilha de Raízes de Sylvaria (15/12/2026)

- Cadastrada Sylvaria como Raro e implementada a Armadilha de Raízes como área persistente fixa, com verificação periódica de novos inimigos e aplicação única de dano por alvo.
- Adicionado o status genérico Enraizamento, que impede movimento sem bloquear ataques; armadilhas são canceladas ao remover a carta equipada.
- Parâmetros: raio 180, campo 3 s, dano 180, enraizamento até 3 s, energia 25 e recarga 10 s. Animação e ícone permanecem para etapa posterior.

## 2.39.72 — tornar a remoção da Lentidão de Raízes determinística (15/12/2026)

- Transferida a propriedade do modificador de velocidade da Lentidão de Raízes para o ciclo de vida da área no BossAbilitySystem.
- Cada área controla seu próprio modificador no Player; a saída do raio, o fim da duração e a destruição removem diretamente esse identificador.
- O status root-vines-slow deixa de aplicar velocidade por callbacks compartilhados. A lentidão de Yuki e outros modificadores seguem independentes.
- Versão PATCH: 2.39.71 → 2.39.72.

## 2.39.71 — corrigir a saída da Lentidão de Raízes (15/12/2026)

- Movida a verificação espacial da lentidão para depois da atualização de movimento, removendo o modificador no mesmo passo em que o jogador cruza o raio efetivo.
- A verificação da área ativa não depende da atualização de IA do Boss; o campo lançado mantém sua duração mesmo após a morte ou remoção do Boss.
- Preservados os parâmetros da habilidade e a composição multiplicativa dos modificadores de velocidade.
- Versão PATCH: 2.39.70 → 2.39.71.

