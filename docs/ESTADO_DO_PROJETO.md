## 2.41.209 — posicionar spawn dentro da área caminhável

- O ponto de aproximação do portal passa a ser validado pela navegação real da ilha.
- Se estiver fora da área caminhável, o jogador nasce na célula livre mais próxima, mantendo a proximidade do portal.
- A inicialização falha com mensagem explícita apenas se não houver área caminhável dentro do raio de busca.

## 2.41.208 — restaurar inicialização dos limites do mundo

- Os limites usados pela câmera voltam a ser calculados durante a inicialização do mundo, sem recriar a camada visual do oceano.
- Corrigida a falha de inicialização que impedia a câmera de iniciar após a remoção da textura marítima.

## 2.41.207 — remover textura do oceano

- Removida a camada visual do oceano e sua textura do preload; a ilha permanece sobre o fundo de nuvens CSS.
- Preservado o cálculo de limites do oceano usado pelo mundo, sem renderizar a textura marítima.

## 2.41.206 — aplicar nuvens atrás do canvas

- A textura de nuvens passa a ser o fundo CSS da página e do container do jogo, visível através do canvas transparente.
- Removida a camada de nuvens do mundo Phaser; o oceano mantém sua textura original e continua sendo desenhado acima do fundo CSS.
- A validação de assets confere a existência e as dimensões 512 × 512 da textura de fundo.

## 2.41.205 — aplicar textura real de nuvens ao fundo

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

- Velocidade-base do jogador duplicada de 220 para 440 unidades por segundo.
- Conversão de exibição ajustada de 75 para 150 unidades por metro, mantendo o valor mostrado em m/s equivalente ao anterior.
- Bônus de velocidade de movimento por ponto de Agilidade reduzido de 0,02 para 0,01.

## 2.41.181 — aumentar o ataque inicial do jogador

- Ataque-base padrão do jogador aumentado de 100 para 150. O valor é aplicado pelo cálculo de atributos-base e não altera os bônus por atributo, waifus ou modificadores temporários.

## 2.41.180 — vender Hécathria na estátua da Cordilheira Nefasta

- O painel da estátua usa a estrutura HTML comum de tela cheia, com controles gerenciados pelo PanelFrame e conteúdo modular em StatueExchangePanel.
- A carta de Hécathria é adquirida por 1.000 Moedas Demoníacas; o saldo é conferido e descontado do inventário persistente.
- A aquisição mantém a rolagem de qualidade existente e a garantia de qualidade máxima, quando ativa. Falha ao salvar reverte a compra e restaura o saldo.

## 2.41.179 — refazer a composição visual do Bestiário

- Removida a moldura vertical ornamental anterior e eliminada a dependência dos botões gráficos antigos neste painel.
- Criado painel temático leve, com fundo escuro, contorno fino, cabeçalho próprio e controles discretos.
- Reorganizadas as três categorias em cartões horizontais de proporção uniforme, mantendo as ilustrações existentes e a navegação atual.

## 2.41.178 — corrigir a moldura e as ilustrações do Bestiário

- Aplicada ao painel do Bestiário a moldura ornamental vertical existente, removendo o acabamento de grades metálicas usado na Jaula.
- Corrigida a apresentação dos banners das categorias: proporção preservada, recorte central das artes para ocultar áreas de moldura/texto das cartas e contraste lateral para os rótulos.

## 2.41.177 — reorganizar a navegação e a galeria do Bestiário

- Substituídas as três opções geométricas por entradas ilustradas com artes existentes de monstro, Boss e waifu, em composição horizontal de códice.
- Redimensionada e centralizada com segurança a grade de cartas do Bestiário, preservando a proporção 2:3 e o scroll quando houver mais conteúdo.

## 2.41.176 — migrar o Bestiário para o painel de tela cheia

- A tela inicial do Bestiário e as categorias Monstros, Boss e Waifus passam a usar o painel HTML de tela cheia, com estrutura escura metálica, cabeçalho e controles de navegação alinhados ao padrão atual.
- Mantidos o catálogo, a galeria compartilhada, os detalhes das cartas e o fluxo de retorno entre categorias.

## 2.41.175 — ampliar a cobertura do oceano no Bosque do Guardião

- Aumentada a margem de cobertura marítima de 1,02× para 1,3× a área necessária ao deslocamento da câmera.
- Evita a exposição do fundo padrão no limite superior do viewport, sem alterar o terreno, a câmera ou os controles.

## 2.41.174 — cadastrar poções de vida e qualidade máxima

- Cadastradas as poções de vida Inferior (250, 50 Gold), Média (500, 500 Gold) e Superior (1.000, 1.000 Gold), usando os quatro assets do último upload.
- Cadastrada a Poção de Qualidade Máxima (100 Gold): a próxima carta adquirida em até 60 segundos recebe qualidade S (Rainha).
- Recarga compartilhada de 5 segundos preservada para todos os consumíveis; o prazo da garantia é persistido em horário absoluto e continua correndo com o jogo fechado.

## 2.41.173 — generalizar consumíveis e efeitos temporários

- Consumíveis declaram efeitos no catálogo; restauração de vida/energia mantém compatibilidade com os itens existentes.
- Estrutura de bônus temporários por atributo com renovação, acumulação configurável e expiração por horário real.
- Efeitos ativos são persistidos com horário absoluto de vencimento; ao reabrir, somente bônus ainda válidos são restaurados.
- Baú, Loja e espaços rápidos reconhecem consumíveis por seus efeitos, sem depender exclusivamente de campos de poção.

## 2.41.172 — normalizar nomes dos assets de poções

- Renomeados os arquivos enviados com sublinhados para o padrão de nomes aceito pelo validador de itens, usando hífens; conteúdo binário preservado.

## 2.41.171 — intensificar cor e brilho da intimidade

- O indicador evolui de rosa/vermelho para dourado conforme o nível aumenta, com saturação, luminosidade e brilho externo progressivos.
- A escala visual cresce gradualmente até o nível 26 e permanece estável acima dele; dados e progressão de intimidade não são alterados.

## 2.41.170 — separar seleção do Altar e intimidade

- No Altar Demoníaco, o marcador de seleção foi movido para a área abaixo da carta, ao lado do contador da pilha.
- O canto superior direito fica livre para o indicador de intimidade compartilhado pelas cartas.

## 2.41.169 — reposicionar indicador de intimidade

- Indicador de intimidade movido para o canto superior direito da carta, em oposição ao símbolo de qualidade; o nome permanece sozinho na inscrição inferior.
- Aumentados a presença visual e o brilho do indicador, com intensidade progressiva conforme o nível da instância.

## 2.41.168 — exibir intimidade na carta

- Cartas de waifu adquiridas exibem coração e nível de intimidade na faixa de inscrição inferior já existente, preservando a área ilustrada e o símbolo de qualidade.
- O nível acompanha os dados individuais da instância; cartas enciclopédicas não recebem o marcador.

## 2.41.167 — atualizar o painel de detalhes da Jaula

- Detalhes da carta usam a identidade visual de metal escuro e estrutura da Jaula, sem moldura ornamental antiga.
- Carta destacada e informações organizadas em área rolável; conteúdo de habilidades e valores mantidos.

## 2.41.166 — atualizar o visual da Jaula

- Painel de tela cheia sem a moldura ornamental antiga, com fundo de metal escuro, barras verticais e reforços que remetem à estrutura de uma jaula.
- Galeria responsiva e navegação mantidas; as artes das cartas continuam sem molduras CSS externas.

## 2.41.165 — padronizar o saldo de Gold na Loja

- Cabeçalho da Loja usa símbolo de moeda e valor numérico, sem rótulo textual ou cápsula decorativa, em alinhamento visual com o Baú.

## 2.41.164 — ajustar o saldo de Gold do Baú

- Cabeçalho usa símbolo de moeda e valor numérico, sem rótulo textual ou cápsula decorativa.

## 2.41.163 — renovar a apresentação do Baú

- Painel limitado a uma área compacta e centralizada, com fundo em camadas, borda dourada discreta e cabeçalho reforçado.
- Grade de itens reorganizada em cinco colunas em telas maiores e quatro no celular, com cartões e quantidades mais legíveis.
- A rolagem continua disponível para inventários extensos; detalhes e uso permanecem na área inferior quando um item é selecionado.

## 2.41.162 — corrigir a área clicável da loja

- A interação cobre a extensão visual completa do asset de 620 × 620 unidades, respeitando a origem inferior central usada pela estrutura.
- A área deixa de ficar abaixo da construção; ativação e aproximação permanecem inalteradas.

## 2.41.161 — área clicável completa do altar

- Toques em qualquer ponto dentro dos limites de 500 × 500 unidades do asset do altar são reconhecidos para abrir o painel ou iniciar a aproximação do jogador.
- A colisão física permanece independente da área de interação.

## 2.41.160 — corrigir o posicionamento da chama no Altar Demoníaco

- O fogo fica ancorado à área da arte da carta e respeita o recorte dessa área; o contador e o espaço entre linhas não participam do posicionamento.

## 2.41.159 — limitar a chama à carta sacrificada

- O overlay recebe posição e dimensões calculadas pela área real da arte; o contador abaixo da carta não entra mais na referência de tamanho.
- A chama ultrapassa discretamente a borda da carta, sem ocupar o espaço das cartas vizinhas.

## 2.41.158 — aprimorar a chama do Altar Demoníaco

- A chama negra não usa mais recorte progressivo: surge abaixo da carta e sobe com as pontas visíveis desde o início.
- Overlay posicionado acima do tile, fora do contêiner interno da arte, evitando corte durante a subida.
- Silhueta refinada com camadas de labaredas, ruído fractal e oscilação lateral.

## 2.41.157 — fogo negro procedural no Altar Demoníaco

- Substituída a camada geométrica por labaredas SVG com ruído fractal animado e deslocamento orgânico; o fogo negro sobe e cobre a carta em aproximadamente 1,2 segundo.
- A carta é ocultada somente após a cobertura completa; não há animação separada de desaparecimento.

## 2.41.156 — aprimorar o fogo do Altar Demoníaco

- O efeito visual usa múltiplas línguas de chama com oscilação contínua de forma e luminosidade durante a queima, preservando a duração e o processamento do sacrifício.

## 2.41.155 — preservar a animação do Altar Demoníaco

- `DemonAltarPanel.refresh()` compara a assinatura da coleção e só reconstrói a galeria quando as pilhas/instâncias mudam. Atualizações de saldo e resumo não destroem os tiles em animação nem reiniciam a rolagem.

## 2.41.154 — normalizar IDs das cartas animadas no altar

- A busca das cartas selecionadas na galeria normaliza os IDs das instâncias, garantindo que a etapa de animação localize as pilhas correspondentes.

## 2.41.153 — prolongar e iniciar explicitamente a queima das cartas

- A animação visual do sacrifício dura 2.600 ms; a galeria confirma o início do estilo antes de aguardar o fim do efeito.
- A transação só é executada após a conclusão visual ou o tempo-limite de segurança de 3.200 ms.

## 2.41.152 — remover a redução da animação do sacrifício

- Removida a regra que reduzia a animação a 1 ms em dispositivos com movimento reduzido.

## 2.41.151 — proteger o processamento do Altar Demoníaco

- O sacrifício não depende exclusivamente dos eventos da animação: existe tempo-limite e o processamento continua mesmo sem tile visual correspondente ou com animação cancelada.
- A seleção fica congelada durante a confirmação, garantindo que as instâncias animadas sejam as mesmas enviadas à transação.
- Erros na camada visual não bloqueiam a lógica do altar; falhas da transação mantêm o rollback e informam a razão disponível.

## 2.41.150 — animação de sacrifício

- Cartas selecionadas são consumidas visualmente por chamas ascendentes antes da execução da transação.
- Em caso de falha na transação, a galeria é reconstruída com as cartas restauradas; a lógica de elegibilidade, recompensa e persistência permanece no DemonAltarSystem.

## 2.41.149 — renovar o visual do Altar Demoníaco

- Painel com identidade ritualística em tons de pedra escura, vermelho e dourado.
- Saldo e recompensa exibem o asset oficial da Moeda Demoníaca com os respectivos valores.
- Preservados seleção, galeria, proporção das cartas e processamento do sacrifício.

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

- O sacrifício reverte coleção, Casa, equipamento e inventário quando a operação ou a persistência falha.
- O processamento é liberado mesmo em exceções; falhas apresentam mensagem recuperável e permitem nova tentativa.
- O sucesso só é informado após a confirmação da gravação do save.

## 2.41.145 — ajustar controles e contadores do Altar Demoníaco

- Removido o botão ornamental de fechar herdado do painel compartilhado; o altar agora possui saída discreta integrada ao cabeçalho.
- Separada a quantidade total da pilha do marcador de cartas selecionadas: total abaixo da arte e seleção no canto superior.

## 2.41.144 — agrupar cartas idênticas no Altar Demoníaco

- Reutilizada a galeria padrão com pilhas agrupadas por waifu, qualidade e nível de intimidade.
- Cada toque seleciona uma unidade da pilha; o marcador mostra quantas cópias daquela pilha foram selecionadas.
- Mantida a recompensa por instância, calculada pela raridade e qualidade.

## 2.41.143 — organizar a interface do Altar Demoníaco

- Reestruturados cabeçalho, saldo, instrução, contador de seleção, galeria e área fixa de confirmação.
- Cartas exibidas em grade de três colunas no celular, preservando a arte 2:3 e sem molduras externas; recompensa e estado da seleção ficam abaixo de cada carta.
- Recompensa total apresentada com texto claro e botão de confirmação descritivo.

## 2.41.142 — criar painel próprio para o Altar Demoníaco

- Removida a moldura ornamental compartilhada; o altar agora usa painel independente de tela cheia, seguindo o padrão visual do Baú.
- Reorganizados cabeçalho, saldo de Moedas Demoníacas, seleção individual das cartas, recompensa prevista e confirmação fixa.
- Mantidos o cálculo de recompensa, os IDs das instâncias sacrificadas e a persistência do inventário.

## 2.41.141 — integrar o Altar Demoníaco

- Adicionada interação por toque ao altar da Base e painel próprio com galeria de cartas disponíveis.
- Cada carta rende 1 + nível da raridade + nível da qualidade em Moedas Demoníacas; Comum/Plebeia rende 1 e Lendária/Rainha rende 9.
- As cartas são removidas da coleção e as moedas adicionadas ao inventário persistente; em falha de gravação, coleção e inventário são restaurados.
- Preservada a oferenda separada da estátua de Hécathria.

## 2.41.140 — cadastrar Moeda Demoníaca

- Corrigido o asset enviado: o arquivo com sufixo automático “(2)” foi adotado como `moeda-demoniaca.webp`, substituindo a imagem anterior de 256 × 256.
- Asset final: WebP 256 × 384, proporção 2:3 e canal alfa; removido o arquivo duplicado com nome inválido.
- Cadastrada Moeda Demoníaca no catálogo de itens, como item acumulável, com o ícone correto.
- A geração da moeda por sacrifício e o painel do altar permanecem pendentes de implementação.

## 2.41.139 — reposicionar o altar na Base

- Movido o altar de sacrifício para a área livre do lado esquerdo do pátio, junto à faixa de grama da borda.
- Preservados tamanho, animação, profundidade e colisão do altar.

## 2.41.138 — adicionar altar animado à Base

- Integrado o altar de sacrifício como estrutura da Base, com spritesheet WebP de 12 quadros em grade 4 × 3 e animação contínua.
- Adicionado carregamento de spritesheets nas estruturas e reprodução declarativa pelo WorldObjectManager.
- Asset movido para a pasta de estruturas da Base; validador confere transparência, dimensões e os 12 quadros.

## 2.41.137 — ampliar a cobertura do oceano na Base e na Masmorra

- Aumentada a margem de cobertura marítima para 1,3× a área necessária ao movimento da câmera, evitando que o fundo padrão apareça nas extremidades do viewport.
- Aplicado o mesmo ajuste à Base e à Masmorra Glacial; terreno, câmera e movimentação permanecem inalterados.

## 2.41.136 — aumentar a vida-base do jogador e de Tharion

- Vida máxima-base do jogador aumentada de 1.000 para 3.000 HP; os bônus de Vitalidade e das passivas permanecem aplicados normalmente.
- Vida máxima-base de Tharion aumentada de 6.000 para 20.000 HP; preservado o escalonamento de 5% por nível acima do nível 1.

## 2.41.135 — manter ícones do Baú dentro dos espaços

- Corrigido o dimensionamento dos elementos de ícone para respeitar os limites internos de cada espaço quadrado.
- Impedida a expansão dos elementos de imagem por suas dimensões intrínsecas; mantida a proporção e o encaixe integral dos ícones.

## 2.41.134 — alinhar a Loja ao visual do Baú

- Aplicado à Loja o mesmo painel amplo de fundo escuro, borda discreta, cabeçalho compacto e botão de fechar do Baú.
- Reorganizados saldo de Gold e produtos em cartões escuros responsivos; no celular, a grade usa duas colunas.
- Preservados catálogo, preços, quantidades, validação de saldo e fluxo de compra.

## 2.41.133 — reorganizar o baú como inventário RPG

- Removida a moldura ornamental do baú e ampliada sua área para ocupar o espaço útil da tela.
- Reorganizados cabeçalho, Gold, grade responsiva de itens, seleção e detalhes em um painel escuro de padrão RPG.
- Preservados catálogo, quantidades, seleção e uso de consumíveis; os demais painéis não foram alterados.

## 2.41.132 — transformar a Onda Xamânica em lâmina circular

- Substituída a faixa contínua por uma lâmina circular de energia que gira e voa da mão armada até a posição do alvo.
- Ampliado o impacto com explosão orgânica maior, onda de choque e mais fragmentos luminosos.
- Mantidos o raio de dano de 1,5 m e o bônus de dano de 75%; sem alteração nos parâmetros de combate.

## 2.41.131 — reforçar as cores da Onda Xamânica

- Aumentada moderadamente a opacidade da onda, da explosão e das partículas ciano, preservando as bordas orgânicas e as animações.
- Mantidos origem, alcance, área de dano e parâmetros de combate.
- Versão PATCH: 2.41.130 → 2.41.131.

## 2.41.130 — substituir formas geométricas da Onda Xamânica

- A onda e a explosão da Globina Xamã passam a usar texturas orgânicas geradas em runtime no Phaser, com transparência, turbulência e variação de borda.
- A animação combina expansão da onda, explosão difusa e partículas luminosas com tweens; não adiciona spritesheets nem assets externos.
- Mantidos origem na mão armada, duração aproximada, raio de dano de 1,5 m e bônus de dano de 75%.
- Versão PATCH: 2.41.129 → 2.41.130.

## 2.41.129 — sincronizar o viewport visual no Android

- O controlador de resolução acompanha eventos de redimensionamento e deslocamento do `visualViewport`.
- Quando a área visível muda no Chrome Android, atualiza as dimensões lógicas do Phaser e o buffer de renderização para evitar canvas com altura desatualizada.
- Versão PATCH: 2.41.128 → 2.41.129.

## 2.41.128 — reduzir ataque-base do Gigante de Gelo Ancião

- Ataque-base reduzido de 150 para 140.
- Mantidos defesa 100, penetração 50, vida máxima 4.500 e demais parâmetros.
- Versão PATCH: 2.41.127 → 2.41.128.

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

- Corrigido o caminho da carta no Bestiário para o arquivo existente `assets/cards/monsters/globin-xama/globin_xama_630x945.webp`.
- Corrigido o teste do catálogo para conferir o caminho real do asset.
- A publicação anterior falhou porque o caminho cadastrado não correspondia ao nome do arquivo versionado.
- Versão PATCH: 2.41.115 → 2.41.116.

## 2.41.115 — integrar a carta do Goblin Xamã ao Bestiário

- Cadastrada a carta existente `assets/cards/monsters/globin-xama/globin_xama.webp` na definição do Goblin Xamã.
- Adicionada descrição enciclopédica objetiva, refletindo os rituais e o ataque à distância com energia roxa já implementados.
- O catálogo de monstros do Bestiário passa a incluir o Goblin Xamã sem alterar atributos, combate, surgimento ou recompensas.
- Versão PATCH: 2.41.114 → 2.41.115.

## 2.41.114 — reposicionar o Guardião da Floresta

- O Guardião da Floresta passa da clareira nordeste para a clareira sudoeste do Bosque do Guardião, no lado oposto à entrada da ilha.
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

- O catálogo usa `pocao-vida.webp` e `pocao-energia.webp` nas poções da loja e do inventário.
- Removidas as artes antigas das duas poções, da chave, do coração congelado e do troféu; permanecem os novos arquivos enviados pelo autor.

## 2.41.89 — corrigir nomes dos assets e aproximar indicador do portal

- Renomeados quatro assets com caracteres não permitidos para nomes ASCII compatíveis com o validador, preservando os blobs originais e seus bytes. O asset `chave.webp` foi mantido sem alteração.
- O indicador mantém o alinhamento horizontal no ponto de referência do portal e passa a usar deslocamento vertical de 110 unidades.

## 2.41.88 — centralizar e aproximar indicador do portal

- Removido o deslocamento horizontal do indicador e reduzido o deslocamento vertical de 330 para 180, posicionando-o no eixo central do portal e mais abaixo, próximo ao arco.

## 2.41.87 — reposicionar indicador do portal na Base

- Deslocado o indicador para baixo e alinhado horizontalmente ao centro visual do portal da Base. O deslocamento é configurado na interação, sem alterar a posição nem a área de interação do portal.

## 2.41.86 — corrigir nome do indicador do portal

- O título do indicador passa a exibir somente “PORTAL”, sem o complemento “DA ÁRVORE ANCESTRAL”.

## 2.41.85 — alinhar validação do marcador do portal

- Atualizada a regra da Base para permitir o marcador textual do portal, sem permitir asset de portal duplicado. A validação continua conferindo a interação e as estruturas originais.

## 2.41.84 — habilitar indicador do portal na Base

- Ativada a exibição do indicador do portal, que estava explicitamente desabilitada na configuração da Base. Mantido o padrão visual dourado e a instrução “TOQUE PARA VIAJAR”.

## 2.41.83 — padronizar indicador visual do portal

- O indicador do portal passa a usar o mesmo padrão visual dourado da loja e das demais construções da Base, preservando os textos “PORTAL” e “TOQUE PARA VIAJAR”.

## 2.41.82 — indicador da loja na Base

- Adicionado à construção da loja o mesmo padrão de indicador usado nas demais construções da Base: título, instrução de toque e brilho pulsante.
- O indicador é destruído corretamente ao descarregar a ilha.

## 2.41.81 — intervalo e animação de recarga das poções

- Corrigido o controle do intervalo para usar exclusivamente o relógio da simulação do jogo.
- O intervalo global de 5 segundos agora é aplicado a qualquer uso de poção, manual ou automático; tentativas durante a espera não consomem itens.
- Os dois slots equipados exibem a animação circular de recarga, reutilizando o indicador visual das habilidades, e ficam temporariamente indisponíveis até o fim do intervalo.

## 2.41.80 — uso automático de poções equipadas

- Cada slot de poção possui ativação automática individual, usando o mesmo botão “A” e os mesmos estados visuais dos slots de habilidade; a configuração é salva.
- Por padrão, o uso automático fica ativado nos dois slots.
- Poção de vida é acionada quando a vida chega a 70% ou menos; poção de energia, quando a energia chega a 30% ou menos.
- O sistema usa no máximo uma poção automática a cada 5 segundos, considerando os slots equipados e o estoque disponível.

## 2.41.79 — remover contador e centralizar o sinal de adição

- Removido o número de unidades exibido sobre o ícone da poção e também dos rótulos/tooltip.
- Slots de poção vazios exibem somente um sinal de “+” centralizado; slots preenchidos não exibem contador.

## 2.41.78 — ajustar acabamento e escala do ícone de poção

- Removido o aro interno adicional dos slots de poção, preservando a moldura externa compartilhada com as habilidades.
- Ícone da poção reduzido para 64% da área do botão e centralizado horizontal e verticalmente.

## 2.41.77 — centralizar ícone das poções nos slots

- Ajustado o enquadramento do ícone da poção dentro do círculo compartilhado com as habilidades, com escala interna de 90%, alinhamento central e pequeno ajuste vertical.
- O componente, a moldura e o tamanho externo do slot permanecem os mesmos das habilidades.

## 2.41.76 — posicionar poções acima das habilidades

- Os dois slots de poção passam a ocupar as duas primeiras posições da mesma coluna vertical dos slots de habilidade.
- Mantido o componente real de habilidade para os slots de poção, sem modelo visual ou alinhamento lateral independente.

## 2.41.75 — reutilizar integralmente os slots de habilidade nas poções

- Removida a implementação visual própria dos slots de poção.
- Os dois espaços agora usam diretamente os mesmos elementos, classes e estilos `html-game-ui__skill-entry`, `html-game-ui__skill-button` e `html-game-ui__skill-icon` dos slots de habilidade; somente o contador de unidades é um indicador adicional.
- Mantidos seleção, substituição, remoção, consumo e persistência das poções.

## 2.41.74 — alinhar slots de poção à HUD de habilidades

- Reorganizados os dois slots de poção para ficarem ao lado da coluna de habilidades, em linha horizontal.
- Slots de poção reutilizam o formato circular, dimensões, moldura dourada e acabamento visual dos botões de habilidade.

## 2.41.73 — adicionar slots rápidos de poção à HUD

- Adicionados dois espaços horizontais de poção junto aos controles de combate; cada espaço abre a seleção das poções que o jogador possui no inventário.
- A escolha de cada espaço é independente e persistida no save; o jogador pode substituir ou remover a poção atribuída.
- A HUD apresenta a arte e a quantidade disponível de cada poção atribuída.

## 2.41.72 — adicionar Poção de Energia à loja

- Cadastrada a Poção de Energia com a arte existente `assets/items/energy-potion.webp`.
- A poção restaura 25 pontos de energia e custa 35 Gold; pode ser comprada, empilhada no inventário e consumida pelo jogador vivo quando houver energia a recuperar.
- O uso utiliza a regeneração de energia e o limite máximo já implementados no Player; a quantidade permanece persistida no inventário.

## 2.41.71 — adicionar Poção de Vida à loja

- Cadastrada a Poção de Vida usando o asset existente `assets/items/health-potion.webp`.
- A poção restaura 250 pontos de vida por uso e custa 50 Gold; pode ser comprada na loja, empilhada no inventário e consumida pelo jogador vivo quando houver vida a recuperar.
- Compras e consumo atualizam o inventário persistente; o uso respeita o limite de vida máxima.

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

- Removido o atalho de inventário do menu. O painel permanece registrado e é acessado pelo baú da Base.
- Removida a camada intermediária de compatibilidade em `HtmlPanel`; o ciclo de vida do painel específico é gerenciado diretamente.
- Limpos estilos sem uso e ajustados os testes automatizados para a nova rota de acesso.
- O inventário continua lendo `ItemInventoryManager`; não houve alteração no formato de save, catálogo, drops ou consumo de presentes.

## 2.41.62 — tornar o baú da Base o acesso oficial ao inventário

- O baú recebe área de toque própria, aproximação automática quando o jogador está distante e indicação visual de interação.
- O painel do inventário foi separado em módulo próprio e consulta o ItemInventoryManager existente, preservando quantidades e salvamento.
- O acesso pelo menu permanece temporariamente disponível; sua remoção fica para a etapa seguinte.

## 2.41.61 — exibir Tharion na descrição da Masmorra Glacial

- A descrição do destino Masmorra Glacial passa a listar Tharion, Carrasco de Gelo, como Boss (máximo de 1), usando a definição oficial do Boss.
- O encontro especial, seu respawn e as regras de combate permanecem inalterados.

## 2.41.60 — ajustar classificação e nome do destino congelado

- Removida a classificação da Base; Floresta e Pântano definidos como Fácil, Cordilheira como Médio, Tundra Boreal e Bosque como Difícil e Masmorra Glacial como Extremo.
- Destino anteriormente chamado Glacial renomeado para Tundra Boreal; ID interno, assets e configuração do mundo preservados.

## 2.41.59 — ocultar informações inexistentes nos destinos

- Linhas de monstros, Boss e respawn aparecem somente quando há dados válidos para exibir.
- Destinos sem encontros não exibem mensagens de ausência nem campos vazios.

## 2.41.58 — alinhar textos de retorno e referências dos destinos

- Textos de carregamento e retorno usam Base e destino, sem o nome anterior.
- Comentários, ferramenta de edição, encontros e documentação dos Bosses alinhados aos nomes Glacial e Bosque do Guardião.
- Teste do catálogo reforçado para impedir que qualquer destino volte a conter “ilha” no nome.

## 2.41.57 — remover “Ilha” dos nomes dos destinos

- Destinos exibidos: Base, Floresta dos Novatos, Cordilheira Nefasta, Pântano dos Olhos, Glacial, Masmorra Glacial e Bosque do Guardião.
- Diretórios de configuração, ícones, terrenos e vegetação renomeados sem alterar os bytes dos assets.
- Catálogo, painel de teletransporte e validadores atualizados; IDs técnicos `island-01` a `island-07` preservados.

## 2.41.56 — adicionar informações aos destinos do teletransporte

- Cada imagem de destino agora é acompanhada pelo nome do local, classificação de dificuldade, população máxima por espécie, quantidade máxima de Bosses e tempos de respawn.
- Quantidades e respawns de monstros e Bosses são lidos dos catálogos e configurações atuais do mundo; destinos sem encontros cadastrados são identificados sem inventar população.
- Adicionado espaçamento e separador ornamental discreto entre os destinos, preservando as imagens panorâmicas sem retângulos externos.

## 2.41.55 — corrigir URL do ícone da Ilha-Base

- Renomeado o arquivo do ícone para `ilha-base-624x156.webp`, removendo `%3F` do caminho público.
- Atualizadas as referências no painel de teletransporte e no validador; os bytes da imagem foram preservados.

## 2.41.54 — usar imagens dos planetas no teletransporte

- As opções do painel de teletransporte exibem somente os ícones panorâmicos correspondentes aos sete destinos, sem cartões, retângulos ou descrições individuais.
- A seleção e o bloqueio do destino atual permanecem funcionais; fora da Ilha-Base, o painel continua mostrando somente o ícone de retorno à base.
- O validador de assets confere a existência e as dimensões 624 × 156 dos sete ícones.

## 2.41.53 — centralizar viagens entre planetas na Ilha-Base

- Ilha-Base definida como planeta central: somente a partir dela o jogador pode escolher e viajar para outros planetas.
- Portais e saídas dos demais planetas retornam diretamente à Ilha-Base; não oferecem rotas entre planetas externos.
- A transição bloqueia também tentativas diretas de viajar de um planeta externo para outro, inclusive por chamadas internas.
- O painel de ilhas, quando aberto fora da base, apresenta somente o retorno à Ilha-Base.

## 2.41.52 — ativar o portal integrado da Ilha-Base

- O portal com cristal azul já incorporado ao terreno passa a aceitar toque e abre o painel de destinos.
- A interação usa uma área de toque e um ponto de aproximação no piso; nenhum asset ou marcador visual adicional é criado sobre a arte original.

## 2.41.51 — tornar a Ilha-Base a primeira ilha e ponto de retorno

- Ilha-Base aparece como destino 01 e permanece identificada internamente como `island-07`, preservando saves, assets e referências existentes.
- A abertura de uma nova sessão inicia na Ilha-Base, no ponto central caminhável; posições salvas não deslocam o nascimento nessa ilha.
- Ao morrer em outra ilha, o jogador retorna à Ilha-Base, no mesmo ponto central, com vida e energia restauradas.

## 2.41.39 — editor de posição e escala visual da Ilha-Base

- Editor temporário ajusta individualmente posição e altura visual das sete estruturas da Ilha-Base, com controles touch-only.
- Rascunho fica no aparelho; exportação fornece `id`, `x`, `y` e `targetHeight` para integração aprovada. O layout publicado e os arquivos de imagem originais não são alterados.

## Estado atual

- A versão identificadora do jogo é definida exclusivamente em `src/core/config/game-version.js` e exibida no canto inferior da tela.
- Vite e GitHub Actions consomem essa mesma fonte; os metadados npm não controlam a versão do jogo.
- O histórico abaixo é apenas registro de alterações anteriores, não uma fonte de versão.

## 2.41.34 — restaurar escala original da loja e da casa

- Restauradas as alturas visuais anteriores de 620 unidades para a loja e a casa, com as colisões originais correspondentes.
- Mantidas as posições, os assets e as demais estruturas da Ilha-Base; removidas do validador as restrições específicas da redução anterior.

## 2.41.31 — remover loja da Ilha-Base

- Removida a loja do layout, do registro de estruturas e das regras específicas do validador.
- Excluído o asset `public/assets/world/islands/Island_base/loja.webp` e preservados o terreno, o baú, a jaula, a área caminhável e o spawn.

## 2.41.30 — corrigir escala e validação da loja da Ilha-Base

- Mantida a altura visual de 1.050 unidades (3×) e corrigido o deslocamento vertical da colisão para -315, com raios 450 × 144.
- Validador sincronizado com a escala e a colisão proporcionais; posição, asset original, baú e jaula preservados.

## 2.41.29 — triplicar a escala da loja da Ilha-Base

- Aumentada a altura de renderização da loja de 350 para 1.050 unidades (3×), preservando a posição e ampliando proporcionalmente sua área de colisão.
- Mantido o asset original sem alterações.

## 2.41.28 — corrigir dimensão registrada da loja da Ilha-Base

- Validador ajustado para a dimensão real do asset `loja.webp`: 556 × 556, WebP com alfa.
- Preservada a posição corrigida dentro da área caminhável (3300, 1450), altura visual 350, colisão e arte original.

## 2.41.27 — corrigir posição da loja na área caminhável da Ilha-Base

- Loja reposicionada para a âncora inferior (3300, 1450), mantendo altura visual 350 e colisão elíptica.
- Ajuste mantém a fundação dentro do polígono caminhável no setor leste, sem alterar terreno, baú, jaula ou spawn.

## 2.41.26 — posicionar loja no leste da Ilha-Base

- Integrado o asset `loja.webp` como estrutura independente, com altura visual de 350 unidades.
- Posicionada no setor leste, âncora inferior (3608, 1598), próxima à faixa de grama interna da borda da ilha.
- Validador atualizado para exigir a loja, o baú e a jaula; demais elementos da Ilha-Base preservados.

## 2.41.25 — remover integralmente a loja da Ilha-Base

- Removidos do layout, configuração e validação o registro, a colisão e a referência da loja.
- Excluído o asset `loja_ilha_base_800px.webp`; a Ilha-Base mantém somente baú e jaula como estruturas independentes.
- Terreno, área caminhável, spawn, baú e jaula preservados.

## 2.41.23 — remover loja e referências de estruturas antigas da Ilha-Base

- Ilha-Base mantém somente baú e jaula como estruturas independentes; terreno original, portal integrado à arte, área caminhável e spawn permanecem.
- Removidos do layout, configuração, validação e pasta da ilha os assets da loja e arquivos obsoletos; não há estruturas de Casa ou Bestiário ativas na ilha.
- Atualizados os critérios do validador para exigir exatamente baú e jaula.

## 2.41.21 — substituir loja e remover casa da Ilha-Base

- Substituído o asset antigo da loja pelo WebP `loja_ilha_base_isometrica.webp` (1381 × 991, com alfa), com altura visual de 350 unidades.
- Loja posicionada na âncora planejada (1509, 801), com colisão retangular conservadora conforme o plano técnico.
- Removidas do layout, carregamento, validação e pasta da Ilha-Base a casa anterior e a loja antiga; baú, jaula, terreno, área caminhável e spawn preservados.

## 2.41.19 — integrar casa na Ilha-Base

- Registrada a casa `casa_fantasia_ilha_base_512px_q90.webp` (512 × 378, WebP com alfa) como estrutura independente.
- Casa posicionada no piso interno, próxima à faixa de vegetação da muralha e na área indicada pelo jogador: âncora (2350, 1350), altura visual 500 e colisão elíptica própria.
- Loja, baú, jaula, terreno, área caminhável e spawn preservados.

## 2.41.18 — reposicionar a loja no piso interno da Ilha-Base

- Loja deslocada 200 unidades para dentro da ilha, com âncora inferior central em (1320, 820), afastando a fundação da faixa de grama junto à muralha.
- Mantidas escala visual, arte, colisão, baú, jaula, terreno e área caminhável.

## 2.41.17 — aproximar a loja da borda superior da Ilha-Base

- Loja deslocada para fora, em direção à muralha superior, com âncora inferior central em (1320, 620).
- Mantidas escala visual, arte original, colisão, baú, jaula, terreno e área caminhável.

## 2.41.16 — integrar nova loja na Ilha-Base

- Registrada a loja WebP enviada em `public/assets/world/islands/Island_base/loja_fantasia_356px_q90.webp` (356 × 315, com alfa).
- Loja posicionada na faixa interna superior esquerda, próxima à muralha, com âncora inferior central em (1320, 720), altura visual 440 e colisão elíptica própria.
- Baú, jaula, terreno, área caminhável, spawn e portal integrado ao terreno preservados.

## 2.41.15 — remover Casa, loja e Bestiário da Ilha-Base

- Removidos os três objetos do layout ativo, suas referências de carregamento, registros de posicionamento e regras específicas do validador.
- Excluídos os arquivos de imagem finais e versões antigas dessas três construções.
- Terreno original, máscara caminhável, spawn, baú e jaula preservados. A Ilha-Base permanece sem Casa, loja ou Bestiário até novos assets serem preparados.

## 2.41.6 — integrar a Ilha-Base ao catálogo de mundos

- Ilha-Base (island-07) cadastrada como destino disponível, usando o WebP original 1448 × 1086 sem conversão ou recompressão.
- Mundo 4096 × 3072 proporcional à arte; navegação limitada por polígono sobreposto à máscara alfa para excluir muralhas, penhascos e elementos elevados.
- Spawn definido no piso central inferior. Sem árvores, estruturas, monstros ou interação externa nesta etapa; o portal já faz parte da arte do terreno.
- Validador de assets atualizado para conferir dimensões, posicionamento, polígono e escopo inicial da ilha.

## 2.41.5 — tornar objetiva a descrição do Vigia do Pântano

- Descrição do Bestiário substituída por uma informação funcional: Boss estacionário que dispara um raio laser roxo pelo olho a cada 3 segundos.
- Removido o texto narrativo; nome, carta, atributos e mecânica permanecem inalterados.

## 2.41.4 — restaurar a carta do Vigia do Pântano no Bestiário

- Restaurado o asset original `vigia_do_pântano.webp` na pasta de cartas dos Bosses e vinculado ao catálogo do Bestiário.
- A carta antiga do Guardião do Pântano não foi restaurada; o Boss continua identificado como Vigia do Pântano.

## 2.41.3 — corrigir a folha de repouso do Gigante de Gelo Ancião

- O carregador do Boss agora interpreta `spritesheet-frame` como spritesheet, permitindo selecionar o quadro 0 da folha de caminhada em vez de desenhar a folha inteira como uma imagem única.
- Preservados o asset original, as animações direcionais de corrida/combate/morte e os parâmetros do encontro.

## 2.41.2 — remover a carta do Vigia do Bestiário

- O Vigia do Pântano deixa de integrar a galeria de Bosses: definições sem `bestiary.cardAsset` são omitidas do catálogo do Bestiário.
- Removidas do repositório as cartas antigas do Guardião/Vigia do Pântano; o validador de Bosses não exige carta para esse Boss.
- Preservados o Boss jogável, seus sprites de repouso e combate, atributos, laser, encontro, ID legado e dados salvos.

## 2.41.1 — terceira ilha nomeada como Pântano dos Olhos

- O catálogo e a configuração da Ilha 3 exibem Pântano dos Olhos, com descrição alinhada ao terreno pantanoso, às ruínas e à vegetação monstruosa.
- ID técnico `island-03`, caminho interno legado, assets, encontro do Vigia e conexões permanecem inalterados.

## 2.41.0 — laser do Vigia do Pântano

- O Vigia ataca exclusivamente com laser roxo HTML/CSS emitido pelo olho, a cada 3 segundos.
- O feixe acompanha a posição atual do jogador durante o deslocamento; aplica o ataque efetivo do Boss somente ao alcançar o jogador e desaparece após o impacto.
- Nenhum ataque básico ou outra habilidade causa dano ao Vigia.

## 2.40.19 — velocidade da animação do Vigia ajustada

- Repouso: taxa declarada reduzida de 8 para 2 quadros por segundo; com o multiplicador global, a reprodução efetiva fica em 3 quadros por segundo.
- Preservados sprites, número de quadros, loop, pose de combate e comportamento estacionário.

## 2.40.18 — Vigia do Pântano integrado

- O Boss da Ilha 3 agora é o Vigia do Pântano, imóvel; sem ataque básico ou habilidade ativa até a implementação posterior do raio laser.
- Repouso usa spritesheet WebP 512 × 256 (8 quadros de 128 × 128); combate usa imagem estática WebP 128 × 128.
- Assets antigos de corrida, combate, repouso e Campo do Pântano removidos. ID técnico legado preservado para compatibilidade com descoberta, encontro e respawn.
- Carta existente do Bestiário preservada até o envio de uma nova arte.

## 2.40.17 — apresentação dos valores de habilidades

- Painel compartilhado da Jaula e do Perfil: valores originais em dourado-claro e valores escalados em azul-ciano, sem rótulos BASE/ATUAL; ambas as referências permanecem completas.
- Casa: mesmo padrão cromático em sua tela própria; corrigida a apresentação duplicada da habilidade ativa.
- Bestiário e estrutura dos painéis permanecem inalterados.

## 2.40.16 — curva do jogador corrigida para 4%

- EXP necessária para subir de nível cresce 4% por nível (1,04); recompensas de monstros e Bosses continuam crescendo 2% por nível (1,02).
- Saves schema 5 migram para schema 6 ajustando a EXP acumulada para manter o percentual atual da barra na curva 1,04. Migrações anteriores mantêm seus fatores históricos; nível, pontos, atributos e demais dados permanecem preservados, com backup pelo SaveManager.

## 2.40.15 — curvas independentes de experiência

- A experiência necessária para o jogador subir de nível cresce 3% por nível (1,03); as recompensas de monstros e Bosses crescem 2% por nível (1,02).
- Saves schema 4 migram para schema 5 ajustando somente a EXP acumulada para manter o percentual atual da barra na nova curva. Nível, pontos, atributos e demais dados permanecem preservados; SaveManager mantém o backup anterior.

## 2.40.14 — corrigir execução sequencial da migração de experiência

- A variável de save usada pelo migrador agora permite receber o objeto retornado por cada etapa da cadeia de migrações.

## 2.40.13 — escala compacta de experiência

- Progressão do jogador e recompensas de monstros/Bosses usam o mesmo multiplicador de crescimento 1,02 por nível, preservando a proporção de experiência recebida em relação à exigida.
- Saves schema 3 migram para schema 4 convertendo somente a experiência acumulada conforme o nível atual; nível, pontos, atributos e demais dados são preservados. SaveManager mantém o backup anterior antes de persistir a migração.

## 2.40.12 — validador da Ilha Glacial

- Validação de assets atualizada para reconhecer o mundo 6000 × 10800, o centro Y=5400 e a faixa inferior de oceano de 2400 unidades.
- Falha anterior de publicação identificada: regra fixa no validador ainda exigia 6000 × 8400; regra alinhada à configuração vigente.

## 2.40.11 — enquadramento inicial dos mapas e Ilha Glacial

- A câmera inicial usa o tamanho lógico real do canvas e atualiza os limites do oceano antes do primeiro enquadramento.
- Ilha Glacial: mundo de 6000 × 10800; terreno permanece em Y=2400 com 6000 × 6000; centro do mundo e da ilha alinhados em Y=5400, com faixa oceânica inferior de 2400 unidades.
- Mantidos os posicionamentos de estruturas, portal, spawn e posições salvas do jogador.

## 2.40.10 — organização visual dos painéis de waifus

- Perfil e Jaula continuam usando a rota compartilhada de detalhes, com identidade e efeitos BASE/ATUAL organizados em linhas legíveis.
- Casa mantém seu painel de ações próprio, com progresso de intimidade e controles exclusivos; efeitos são derivados dos dados estruturados e comparam BASE/ATUAL.
- Melhorada a hierarquia tipográfica e o contraste dos valores, com ajustes para telas estreitas e baixas.

## 2.40.9 — descrições exclusivamente mecânicas

- Catálogo de waifus sem textos narrativos ou campos textuais de descrição; permanecem nomes, efeitos, parâmetros e dados de progressão.
- Painéis apresentam valores operacionais gerados a partir dos efeitos cadastrados, com unidades padronizadas e comparação BASE/ATUAL.
- Passivas especiais preservam os dados de combate e refletem os modificadores de qualidade/intimidade na apresentação.
- Nenhuma alteração nas regras de combate, inventário ou persistência.

## 2.40.8 — alinhar dinâmica visual do painel da Casa

- A composição agora segue o painel padrão: carta à esquerda, informações à direita, rolagem independente e ações no rodapé.
- Carta ligeiramente ampliada de forma responsiva, sem alterar o asset nem sua proporção.
- Nenhuma alteração funcional no inventário, habilidades, intimidade ou ações.

## 2.40.7 — painel da Casa sem descrições narrativas

- Removidas a descrição da waifu e as descrições textuais das habilidades.
- Mantidos nomes, qualidade, intimidade e efeitos mecânicos das habilidades.
- Corrigida a exibição duplicada da descrição da waifu.

## 2.40.6 — completar apresentação narrativa da Casa

- A descrição geral da waifu é exibida junto à identidade no painel de ações, antes da intimidade e das habilidades.

## 2.40.5 — reorganizar painel de ações da Casa

- Removidos os cartões visuais de qualidade e intimidade. A qualidade aparece como texto ornamental junto ao nome; a intimidade usa uma barra compacta.
- Reorganizadas habilidade ativa e passivas em seções sem cartões, com descrição narrativa, efeitos e divisórias sutis. A descrição geral da waifu também aparece no painel.
- Ações de substituir, retirar e consultar intimidade agrupadas no rodapé.
- Nenhuma alteração no inventário compartilhado, nas instâncias, no cálculo dos efeitos ou na persistência.

## 2.40.4 — corrigir abertura do painel de ações da Casa

- Corrigida a ordem de inicialização de `formatNumber()` em `renderHouseActions()`. A função era chamada para montar o progresso de intimidade antes de sua declaração, interrompendo a renderização do painel.
- Nenhuma alteração na estrutura da Casa, no inventário, nas ações, nos dados das cartas ou na persistência.

## 2.40.3 — refinar apresentação e simplificar ações da Casa

- Removido o rótulo de número do espaço na tela de ações e o botão de ajuda "?".
- A qualidade passou a ser apresentada em selo visual por categoria, com acabamento dourado especial para Rainha; a intimidade agora mostra nível e barra de progresso de EXP.
- Removida a ação MOVER e toda a lógica associada de seleção/troca de espaços, inclusive o método não utilizado do gerenciador e seus estilos.
- Mantidas as ações de substituir, retirar e consultar intimidade, além dos dados explicativos de progressão preservados no código como referência interna.

## 2.40.2 — especializar ações e detalhes da Casa

- A Casa deixa de encaminhar a arte da carta e o botão de detalhes para o painel compartilhado. O toque na carta da grade abre somente a tela de ações própria da Casa.
- O painel da Casa identifica separadamente qualidade e nível de intimidade, e mantém os efeitos da habilidade ativa e das passivas calculados para a instância.
- Restaurada a ação própria de substituir carta, além de retirar carta e abrir a progressão de intimidade.
- O painel compartilhado permanece destinado ao Perfil e à Jaula; coleção, IDs, cálculos e persistência não foram alterados.

## 2.40.1 — inventário compartilhado entre Jaula e Casa

- Jaula e Casa exibem áreas diferentes do mesmo inventário canônico. As instâncias continuam armazenadas uma única vez na coleção; os espaços da Casa guardam apenas referências `instanceId`.
- A Jaula lista apenas cartas livres. Cartas colocadas na Casa deixam de aparecer na Jaula; ao retirar da Casa, retornam à Jaula.
- A seleção da Casa, a oferenda da estátua e a contagem de cartas livres usam `WaifuHouseManager.getAvailableCards()` como consulta comum.
- A persistência atual de `waifus` e `waifuHouseSlots` já representa esse modelo; não foi alterado o schema nem exigida migração.

## 2.40.0 — painel compartilhado de detalhes das cartas

- `WaifuCardDetailsPanel` é a apresentação única dos detalhes completos de uma instância de waifu.
- Perfil abre o painel ao tocar na arte equipada ou em DETALHES; Jaula abre ao tocar em uma carta da coleção; A Casa mantém uma tela própria de ações e detalhes funcionais, sem abrir essa rota compartilhada.
- Perfil e Jaula utilizam a mesma moldura, descrição, habilidade ativa, passivas e separação BASE/ATUAL. A navegação de retorno restaura o painel anterior.
- Na Jaula, a carta exibida é resolvida a partir de uma instância real da pilha selecionada, preservando sua qualidade e nível de intimidade.

## 2.39.121 — diferenciação visual dos status da carta

- Habilidades ativas e passivas no painel de detalhes apresentam valores BASE em dourado e valores ATUAIS em azul-ciano.
- Os valores atuais continuam sendo calculados pelos sistemas existentes de qualidade e intimidade; a mudança é apenas de apresentação.

## 2.39.120 — painel independente de detalhes da carta

- O botão DETALHES do equipamento abre um painel registrado e independente, com a composição de carta e informações baseada na tela de ações da Casa.
- A arte original mantém proporção 2:3; descrição, habilidade ativa, passivas, qualidade e intimidade são apresentadas em uma área própria com rolagem.
- A navegação de retorno preserva a página de equipamento do Perfil. A implementação anterior de overlay foi removida.

## 2.39.119 — corrigir a apresentação dos detalhes das cartas no Perfil

- O detalhe ampliado agora utiliza o contexto CSS e o contêiner de galeria da Jaula. Frente e verso ocupam a mesma carta 2:3; o verso fica oculto até o gesto de virar, com o fundo e a tipografia do painel.
- O resumo dos status passivos permanece na página inicial do equipamento.

## 2.39.118 — detalhes ampliados das cartas no Perfil

- A página inicial do equipamento mantém a exibição atual dos status passivos recebidos pelas cartas equipadas.
- DETALHES abre a apresentação ampliada compartilhada com a galeria: frente da carta, verso com descrição, habilidade ativa e passivas calculadas para a qualidade e intimidade da instância. VOLTAR fecha a apresentação e restaura a página de status.

## 2.39.117 — ajustar os controles do Perfil e da Jaula

- O Perfil não exibe botões externos de fechar ou voltar; a navegação entre personagem, status e equipamento permanece disponível.
- A Jaula exibe o botão voltar centralizado na margem inferior da moldura, preservando a área de cartas.

## 2.39.116 — corrigir espaços vazios no equipamento do Perfil

- A lista posicional de até três cartas pode conter espaços vazios entre cartas equipadas. O agregador de passivas agora ignora esses espaços, permitindo reconstruir e abrir o Perfil após remover uma carta sem deslocar as demais.

## 2.39.115 — corrigir interação de abertura do Perfil

- Toques iniciados em elementos da interface HTML deixam de ser registrados pelo controlador global de gestos; isso evita que a captura de `pointerup` suprima o `click` do retrato e de outros controles.
- O painel do Perfil oferece voltar/fechar explícitos e conserva a navegação entre personagem, status e equipamento.

## 2.39.114 — correção de sintaxe da interface

- Corrigido o fechamento de bloco excedente em `HtmlPanel.js`, necessário para compilar a interface do Perfil.

## 2.39.113 — detalhes individuais e toque no Perfil

- O equipamento do Perfil mantém o resumo agregado como visão inicial e oferece DETALHES em cada carta para consultar seus efeitos passivos individuais, escalados por qualidade e intimidade.
- A seleção individual é preservada enquanto a instância continuar equipada; ao removê-la, a interface retorna ao resumo agregado.
- A área de toque do retrato do Perfil é identificada pela posição real do botão no viewport.

## 2.39.112 — resumo dos bônus das cartas equipadas

- A área inferior do equipamento no Perfil exibe os bônus passivos atuais em uma lista única, somando modificadores de atributos equivalentes entre as cartas equipadas.
- Efeitos condicionais de combate permanecem listados separadamente pela condição de ativação; nomes de waifus e de passivas não são exibidos.

## 2.39.111 — layout e detalhes das passivas no Perfil

- Cartas e status das passivas ocupam regiões separadas em fluxo vertical, sem sobreposição.
- Cada carta possui botão DETALHES para filtrar seus valores passivos; a área também permite retornar à visão conjunta.
- Os valores exibidos continuam considerando qualidade e intimidade individuais.

## 2.39.110 — compatibilidade dos status passivos e telas baixas

- Efeitos de atributos cadastrados diretamente em `passive.effect` são exibidos com os valores escalados por qualidade e intimidade.
- O layout responsivo reserva a área inferior para os status das passivas em viewports de pouca altura.

## 2.39.109 — passivas das cartas equipadas no Perfil

- O equipamento mantém as três cartas na parte superior e apresenta abaixo delas os valores efetivos das passivas de cada instância equipada.
- Os valores consideram qualidade e intimidade individuais; a área não exibe descrições narrativas nem habilidades ativas.
- Remoção de cartas e alternância de skins permanecem disponíveis.

## 2.39.108 — corrigir a estrutura vertical dos status do Perfil

- As grades de status derivados deixam de herdar cinco linhas fixas por grupo e passam a dimensionar as linhas conforme a quantidade real de itens.
- A página retorna ao topo ao ser aberta, mantendo a rolagem vertical disponível para alcançar todo o conteúdo.
- Valores, cálculos, ordem dos status e regras de progressão permanecem inalterados.

## 2.39.107 — corrigir espaçamento vertical dos status do Perfil

- Alinhamento superior explícito da página e altura intrínseca nos grupos de status para impedir distribuição vertical do espaço livre.
- Os grupos mantêm sua ordem, conteúdo e valores.

## 2.39.106 — compactar os grupos de status do Perfil

- A página de status usa empilhamento compacto para os grupos ofensivo, defensivo e recursos/mobilidade, sem grandes espaços vazios entre eles.
- Ordem, valores e cálculos dos status permanecem inalterados.

## 2.39.105 — exibição objetiva dos efeitos das habilidades

- Nos detalhes de cartas da Jaula, Perfil e Casa, e na progressão de intimidade, as habilidades exibem somente o nome e o efeito objetivo.
- Removidos textos narrativos e rótulos redundantes da apresentação; cálculos por qualidade e intimidade de cada instância permanecem preservados.
- Definições de catálogo, valores, IDs e regras de combate não foram alterados.

## 2.39.104 — valores atuais das cartas equipadas no Perfil

- O botão de detalhes de cada carta equipada consulta a intimidade pelo `instanceId` e aplica a qualidade individual da cópia.
- Habilidade ativa e passivas exibem seus parâmetros atuais escalonados; cartas da mesma espécie podem apresentar valores diferentes conforme qualidade e intimidade.
- Nenhuma definição de catálogo, ID, regra de combate ou dado persistido foi alterado.

## 2.39.103 — calibrar ataque, defesa e velocidade de ataque por intimidade

- Por nível acima do nível 1: ataque +3; defesa +3; velocidade de ataque +0,1 ponto percentual.
- A velocidade de ataque é um multiplicador percentual do status-base do jogador. As passivas das até três cartas equipadas são somadas; o nível de intimidade é consultado individualmente por `instanceId`.
- A intimidade continua exigindo 100 EXP por nível, recebida somente por presentes consumidos (Rosa: 1 EXP; Colar de Diamantes: 10 EXP). Nenhum bônus é gravado nos atributos permanentes.
- Demais coeficientes de intimidade permanecem inalterados.

## 2.39.102 — reforçar atributos ganhos por intimidade

- Os bônus por nível acima do nível 1 agora são: ataque +1,5; defesa +1,5; penetração +1,5; velocidade de ataque +1,5; velocidade de movimento +1; vida máxima +15; energia máxima +3; regeneração de vida +0,3; regeneração de energia +0,3; tenacidade +1; Poder da Habilidade +0,1.
- Efeitos de ganho de energia recebem +0,3 por nível; efeitos de conversão de dano em energia recebem +1 ponto percentual por nível.
- Permanecem inalterados dano e cura (+5% por nível), controle (+2% da duração-base por nível) e proteção (+5% da redução-base por nível).
- Os valores continuam escalonados por instância de carta; qualidade permanece aplicada aos valores-base.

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

- O ícone da habilidade agora reutiliza diretamente o mesmo SVG empregado pelo efeito visual do projétil no combate, garantindo identidade visual entre HUD e animação.
- Corrigidos o nome e os textos de Sylvaria para descrever um projétil de energia teleguiado, sem referência a flechas.
- Preservados o efeito visual do combate, a escala, a perseguição, os cinco impactos, o dano e os custos.
- Versão PATCH: 2.39.92 → 2.39.93.

## 2.39.92 — ampliar a Flecha Perseguidora e redesenhar seu ícone (15/12/2026)

- A escala visual do projétil no combate foi ampliada de 192 × 48 para 288 × 72, mantendo a proporção, a trajetória e os impactos.
- O ícone da habilidade foi redesenhado como uma flecha vegetal diagonal, com haste, ponta e penas traseiras claramente definidas, removendo a silhueta que lembrava um peixe.
- Versão PATCH: 2.39.91 → 2.39.92.

## 2.39.91 — fazer a Flecha Perseguidora atravessar os inimigos (15/12/2026)

- O projétil mantém o deslocamento ao cruzar o ponto de impacto, atravessa o alvo e seleciona o próximo inimigo que esteja à frente de sua trajetória.
- A seleção deixa de escolher alvos atrás do projétil, evitando a inversão brusca que produzia o efeito visual de ricochete/retorno. Quando não há outro alvo à frente, a flecha segue brevemente na direção atual antes de desaparecer.
- Mantida a quantidade máxima de cinco impactos; sem alvos à frente, a trajetória termina sem retornar para atingir inimigos que ficaram para trás.
- Versão PATCH: 2.39.90 → 2.39.91.

## 2.39.90 — corrigir a verificação do SVG da Flecha Perseguidora (15/12/2026)

- Corrigida a condição do validador para reconhecer a abertura do SVG sem interpretar incorretamente o espaço após a tag.
- O asset vetorial, sua composição visual e a integração no combate permanecem inalterados.
- Versão PATCH: 2.39.89 → 2.39.90.

## 2.39.89 — substituir a flecha geométrica pelo efeito de energia da referência 5 (15/12/2026)

- O projétil de Sylvaria passa a usar um SVG vetorial de energia vegetal, com fitas entrelaçadas, núcleo luminoso, transparência e brilho suave, inspirado na quinta referência visual escolhida.
- A textura é carregada no preload e validada pelo prebuild; a perseguição, orientação, escala visual aproximada de 3× e cinco impactos permanecem no runtime existente.
- Versão PATCH: 2.39.88 → 2.39.89.

## 2.39.88 — ampliar a escala da Flecha Perseguidora (15/12/2026)

- A flecha teleguiada de Sylvaria passa a ser renderizada em escala 3×, mantendo a perseguição, orientação e os cinco impactos.
- Versão PATCH: 2.39.87 → 2.39.88.

## 2.39.87 — corrigir o projétil de Sylvaria para flecha (15/12/2026)

- O projétil encadeado deixa de ser desenhado como esfera: agora tem haste, ponta e penas traseiras, com acabamento de energia vegetal.
- A flecha gira para acompanhar a direção real de perseguição do alvo, mantendo a busca sequencial e os cinco impactos.
- Nome e descrições da habilidade foram ajustados para Flecha Perseguidora.
- Versão PATCH: 2.39.86 → 2.39.87.

## 2.39.86 — adicionar ícone SVG do Orbe Perseguidor (15/12/2026)

- Criado o ícone vetorial da flecha verde com folhas e brilho, em SVG transparente, para o botão de habilidade da Sylvaria na HUD HTML.
- O catálogo da habilidade aponta para o novo asset; a interface existente carrega o SVG pelo campo `iconAsset`.
- Versão PATCH: 2.39.85 → 2.39.86.

## 2.39.85 — substituir a habilidade ativa de Sylvaria por projétil encadeado (15/12/2026)

- A habilidade Armadilha de Raízes foi substituída pelo Orbe Perseguidor: projétil de energia natural controlado pelo Phaser, que persegue alvos em movimento e aplica cinco impactos de 180 de dano.
- Os impactos priorizam inimigos distintos; quando há menos de cinco alvos vivos, os impactos restantes voltam aos alvos disponíveis. Cada impacto usa o pipeline de dano de habilidade e Poder da Habilidade.
- Preservados o custo de 25 de energia, a recarga de 10 segundos e as três passivas existentes de Sylvaria.
- Versão PATCH: 2.39.84 → 2.39.85.

## 2.39.84 — cadastrar as três passivas de Sylvaria (15/12/2026)

- Sylvaria recebe Essência Ancestral (+25 de ataque), Vitalidade da Floresta (restaura 50 de vida por eliminação) e Casca Ancestral (+5 de defesa).
- A cura por eliminação usa o evento de abate do combate e o executor de cura existente; valor escalonado pela qualidade e intimidade da carta.
- O catálogo e seu validador passam a aceitar cura como efeito de passiva condicional.
- Versão PATCH: 2.39.83 → 2.39.84.

## 2.39.83 — ampliar a esfera durante a conjuração (15/12/2026)

- A esfera formada acima da cabeça do Guardião da Floresta passa a pulsar em escala 1,6×, mantendo o mesmo tamanho visual do projétil após o lançamento.
- Versão PATCH: 2.39.82 → 2.39.83.

## 2.39.82 — escala e posição da esfera de energia do Guardião da Floresta (15/12/2026)

- A esfera teleguiada passa a usar escala 1,6× após o lançamento, com colisão ajustada ao tamanho visual.
- A esfera de conjuração fica acima da cabeça do Boss, centralizada horizontalmente e ordenada à frente do sprite pelo WorldDepthManager.
- Durante a perseguição, a profundidade acompanha a posição vertical do projétil.
- Versão PATCH: 2.39.81 → 2.39.82.

## 2.39.81 — concluir ciclo de vida do projétil teleguiado (15/12/2026)

- A colisão considera a distância percorrida no passo de simulação, evitando que o projétil atravesse o jogador em velocidades maiores.
- A morte do jogador encerra imediatamente projéteis ativos e conjurações pendentes, sem aplicação tardia de dano.
- Versão PATCH: 2.39.80 → 2.39.81.

## 2.39.80 — projétil teleguiado do Guardião da Floresta (15/12/2026)

- Substituído o efeito antigo do ataque básico por uma esfera de energia natural com núcleo luminoso, camadas externas e partículas orbitais.
- Durante a conjuração, a esfera se forma diante do Boss; após o lançamento, sua posição é atualizada a cada passo da simulação para perseguir o jogador.
- A colisão é verificada pela distância entre o projétil e o jogador. O dano básico usa o pipeline compartilhado e só é solicitado após o impacto.
- O projétil não causa dano se expirar, se o jogador morrer/renascer ou se o Boss for removido/morrer antes do impacto.
- Preservados os atributos, alcance, cadência, tempo de preparação e a Emboscada de Raízes sem alterações.
- Versão PATCH: 2.39.79 → 2.39.80.

## 2.39.79 — vincular Sylvaria ao drop do Guardião da Floresta (15/12/2026)

- Adicionada Sylvaria à tabela `boss:guardiao-da-floresta`, usando o ID já existente no catálogo de waifus e a carta oficial cadastrada.
- Ao derrotar o Guardião da Floresta, o resolvedor passa a rolar a obtenção de Sylvaria com 20% de chance e qualidade conforme os pesos compartilhados das demais recompensas de Boss.
- Mantido o fluxo existente de aquisição, coleção, equipamento, Casa e persistência; nenhum sistema de carta de Boss foi criado.
- Versão PATCH: 2.39.78 → 2.39.79.

## Exibir descrições completas das habilidades nas cartas de Boss (2.39.78)

- O verso das cartas do Bestiário passa a permitir rolagem vertical, mantendo acessíveis a descrição geral, as habilidades e as passivas em telas móveis.
- O Gigante de Gelo Ancião recebeu a descrição enciclopédica de seu golpe corpo a corpo, exibida como Ataque Básico.
- As seis habilidades de Tharion e as habilidades/passiva dos demais Bosses permanecem vinculadas aos textos enciclopédicos já cadastrados.
- Nenhum parâmetro, efeito ou comportamento de combate foi alterado.
- Versão PATCH: 2.39.77 → 2.39.78.

## Aprimorar descrições enciclopédicas dos Bosses (2.39.77)

- O Sentinela Caído agora é apresentado como antigo protetor da Caverna de Musgo, com o Impacto Sísmico e a Fúria refletidos em sua narrativa.
- O Guardião do Pântano recebeu uma identidade ligada às águas turvas ao norte da Nova Ilha e ao Campo do Pântano.
- O Guardião da Floresta passou a destacar a defesa da vegetação na clareira nordeste da Ilha do Bosque e a Emboscada de Raízes.
- O Gigante de Gelo Ancião recebeu uma descrição compatível com sua presença colossal e seu combate corpo a corpo na Ilha Glacial.
- Nenhum atributo, habilidade, efeito, balanceamento, asset ou encontro foi alterado.
- Versão PATCH: 2.39.76 → 2.39.77.

## Integrar cartas do Lobo de Gelo e do Guardião da Floresta; corrigir Sylvaria (2.39.74)

- A carta do Lobo de Gelo foi conectada à espécie existente `lobo-invernal`, mantendo seus atributos, comportamento, experiência e drops. O nome exibido no Bestiário é Lobo de Gelo; a descrição registra apenas sua agilidade e a investida já representada no conjunto de animações.
- A carta existente do Guardião da Floresta foi conectada ao registro de Boss, e a validação de assets passou a exigir a carta WebP correspondente.
- A descrição de Sylvaria no catálogo de waifus foi alinhada à habilidade Armadilha de Raízes: a armadilha causa dano e enraizamento em inimigos presentes ou que entrem na área.
- Nenhum atributo, drop, efeito ou habilidade foi alterado.
- Versão PATCH: 2.39.73 → 2.39.74.

## Integrar Sylvaria e sua Armadilha de Raízes (2.39.73)

- Sylvaria foi cadastrada com raridade Raro e sua carta existente `assets/cards/waifus/sylvaria.webp`.
- A Armadilha de Raízes fixa o campo na posição do alvo no lançamento por 3 segundos. Inimigos presentes ou que entrarem recebem 180 de dano uma única vez por armadilha e Enraizamento por até 3 segundos.
- A habilidade tem raio de 180 unidades, custo de 25 de energia e recarga de 10 segundos. Não inclui animação nem ícone.
- Passivas e origem de obtenção da carta não foram definidas nesta alteração; não foram inventadas.
- Versão PATCH: 2.39.72 → 2.39.73.

## Corrigir a propriedade da lentidão de raízes (2.39.72)

- A velocidade reduzida da Emboscada de Raízes passa a ser controlada diretamente pelo ciclo de vida da área, com um modificador exclusivo por instância de Boss.
- Ao sair do raio efetivo, encerrar a área ou destruir o sistema, o modificador exclusivo é removido diretamente do Player; o status permanece apenas como registro de controle e não altera a velocidade por callbacks compartilhados.
- A lentidão de Yuki e demais modificadores independentes permanecem sob seus próprios identificadores.
- Versão PATCH: 2.39.71 → 2.39.72.

## Corrigir a saída da Lentidão de Raízes (2.39.71)

- A posição do jogador passa a ser verificada após a atualização do movimento em cada passo da simulação, removendo a lentidão no mesmo passo em que ele cruza o limite do raio efetivo.
- O acompanhamento da área ativa fica independente da atualização de IA/vida do Boss; uma habilidade já lançada mantém seu ciclo até o fim da duração.
- Preservados o raio reduzido de aproximadamente 583,33 unidades, a redução de velocidade de 50%, o raio visual/dano de 700 unidades e os demais modificadores de movimento.
- Versão PATCH: 2.39.70 → 2.39.71.

## Ajustar o raio da Lentidão de Raízes (2.39.70)

- A área de lentidão da Emboscada de Raízes foi reduzida em 1/6: de 700 para aproximadamente 583,33 unidades.
- O raio de lentidão permanece centrado na posição central da animação; o tamanho visual da animação e o raio do dano periódico permanecem em 700 unidades.
- Versão PATCH: 2.39.69 → 2.39.70.

## Correção da lentidão de movimento (2.39.69)

- Corrigido o status de lentidão para usar modificadores multiplicativos de velocidade no Player, sem atribuir diretamente à propriedade calculada `speed`.
- Os modificadores coexistem com atributos e passivas e são removidos individualmente ao sair da área ou encerrar o status.
- Corrigida também a lentidão de Yuki, que utilizava a mesma atribuição incompatível.
- A Emboscada de Raízes mantém a redução de 50%.
- Versão PATCH: 2.39.68 → 2.39.69.



## Recuperação da integridade do repositório — 2.41.35

- Restaurada a estrutura completa de arquivos a partir da última árvore íntegra, preservando a restauração da escala original da loja e da casa.
- Corrigida a sincronização da versão raiz do package-lock.json.
- Recuperação aplicada sem reescrever o histórico; o commit de recuperação mantém o estado anterior como pai.
