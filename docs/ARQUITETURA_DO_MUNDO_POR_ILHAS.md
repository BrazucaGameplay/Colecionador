# Arquitetura do mundo por ilhas

**Projeto:** Conquistador de Waifu's  
**Status:** sete ilhas cadastradas e carregadas isoladamente. A Base é a primeira do catálogo e o ponto inicial/de retorno; seu ID interno permanece `island-07` para preservar saves e referências. Usa o terreno WebP original 1448 × 1086, mundo 4096 × 3072, navegação restrita ao piso interno e spawn central em (2048, 1536), ajustado à célula caminhável mais próxima. O portal com cristal azul, incorporado ao terreno, possui área de interação que abre o painel de destinos; não recebe arte ou marcador sobreposto. Baú, jaulas, Bestiário, loja e Casa são estruturas independentes conforme o layout ativo; a loja abre um painel HTML de tela cheia sobre o mapa e aguarda cadastro de produtos e preços. Árvores e spawns de monstros não estão cadastrados na Base. A Ilha 5 (`island-05`, Masmorra Glacial) mantém o terreno WebP alfa original; as demais ilhas e a regra de uma ilha jogável por vez permanecem preservadas. Revisão visual e de desempenho no Android continua pendente.
**Data:** 16/12/2026  
**Branch de referência:** main

## 1. Decisão de produto

O mundo do jogo será formado por ilhas pequenas e independentes. O jogo manterá **somente uma ilha carregada como área jogável por vez**. O jogador poderá sair de uma ilha por uma ponte ou portal; a transição descarrega a ilha anterior e carrega a ilha de destino. O espaço fora da plataforma da ilha será representado visualmente por céu e nuvens.

Não será construído um continente contínuo nem um mundo aberto gigantesco. O conteúdo será expandido pela criação de novas ilhas.

## 2. Direção visual

A direção visual aprovada é um mundo 2D com composição de profundidade/2.5D: volumes, relevo, sombras, iluminação e perspectiva isométrica construídos com assets e recursos 2D do Phaser 4. Isso não autoriza migrar o runtime para um motor 3D. GLB/Three.js foram abandonados no jogo; qualquer mudança dessa decisão exige nova aprovação explícita e protótipo técnico comparativo.

A ilha deve parecer um ambiente tridimensional construído, e não uma simples imagem plana com objetos colados. Entretanto, o terreno e os objetos podem continuar sendo assets 2D renderizados com perspectiva e iluminação coerentes.

## 3. Unidade de carregamento

Cada ilha é uma unidade independente de conteúdo e memória. Em execução normal:

- uma ilha ativa e seus recursos de jogo;
- jogador e estado global necessário;
- interface e sistemas compartilhados;
- céu/nuvens como cenário de fundo leve;
- nenhuma outra ilha montada simultaneamente como mundo jogável.

Os dados de outras ilhas podem permanecer em pequenos registros de configuração, mas seus assets e entidades não devem ser carregados até serem necessários.

## 4. Composição de uma ilha

Uma ilha poderá conter:

1. **Terreno:** forma, superfície, bordas, penhascos e áreas caminháveis.
2. **Decoração:** árvores, pedras, vegetação, construções e elementos ambientais.
3. **Entidades:** monstros, NPCs, objetos interativos e jogador.
4. **Navegação:** limites caminháveis, obstáculos e rotas locais.
5. **Conexões:** entradas e saídas por ponte ou portal.
6. **Ambiente:** céu, nuvens, iluminação, efeitos e ambientação sonora.
7. **Estado persistente:** monstros derrotados, objetos coletados, baús, progresso e posição de retorno, conforme o design de cada ilha.

Os elementos decorativos e entidades devem ser independentes do terreno quando isso permitir movimentação, colisão, animação ou interação própria. A área caminhável deve ser definida por dados de navegação, não inferida cegamente de toda a transparência visual da arte.

## 5. Transições entre planetas

A Base é o planeta central e o único ponto de conexão para os demais planetas. Cada ilha cadastrada representa um planeta independente. O jogador só pode sair da Base para escolher outro planeta; não existem viagens diretas entre dois planetas externos. Em qualquer planeta externo, seu portal ou saída permite somente o retorno à Base. Ao retornar, o jogador pode escolher outro destino a partir do portal da base.

Pontes e portais são pontos de conexão, não carregadores de dois mundos completos.

Fluxo pretendido:

1. Na Base, o jogador alcança e ativa o portal central para abrir a seleção de planetas. Em um planeta externo, alcança e ativa sua saída para retornar diretamente à Base.
2. O jogo valida a direção permitida (Base → planeta externo ou planeta externo → Base) e registra o estado/posição de retorno do planeta atual.
3. A transição apresenta um efeito visual adequado (por exemplo, câmera, fade ou passagem pela ponte).
4. A ilha atual encerra entidades, colisões, navegação, listeners e recursos específicos.
5. O carregador obtém a configuração e os assets da ilha de destino.
6. A nova ilha é montada e sua navegação fica pronta.
7. O jogador aparece no ponto de entrada correspondente.
8. A câmera e a interface são atualizadas; o jogo retoma.

A implementação deve evitar manter as duas ilhas inteiras em memória durante a troca. Se uma transição visual exigir sobreposição temporária, limitar essa sobreposição a uma imagem/efeito leve, não à cena completa de destino.

Pontes podem representar conexões fisicamente visíveis entre ilhas no espaço ficcional, mesmo que a troca técnica ocorra ao cruzar um gatilho. Portais podem executar a mesma transição com apresentação visual diferente.

## 6. Modelo de dados proposto

Cada ilha deve possuir um identificador estável e uma configuração declarativa. Exemplo conceitual (não é ainda um contrato de código implementado):

```js
{
  id: 'island-01',
  name: 'Ilha inicial',
  assets: {
    terrainMaterials: [
      'assets/world/terrain/Terreno_liso.webp',
      'assets/world/terrain/Terreno_moita.webp',
      'assets/world/terrain/Terreno_relevo.webp'
    ],
    objectLayout: 'src/world/map-layout/island-01.js'
  },
  spawn: { x: 0, y: 0 },
  exits: [
    {
      id: 'bridge-east',
      type: 'bridge',
      targetIslandId: 'island-02',
      targetExitId: 'bridge-west'
    }
  ]
}
```

Os nomes e caminhos acima são ilustrativos. Não criar arquivos de assets ou assumir que esses arquivos já existem.

O sistema de conexões deve usar IDs, não referências diretas a objetos Phaser. Isso permite validar conexões, salvar progresso e mudar a apresentação da saída sem reescrever o grafo do mundo.

## 7. Organização de código sugerida

A implementação deve evoluir gradualmente para módulos com responsabilidades claras:

- **IslandCatalog:** metadados leves das ilhas disponíveis.
- **IslandLoader:** carrega e libera os assets da ilha ativa.
- **IslandRuntime / IslandScene:** monta terreno, decoração, entidades e navegação da ilha atual.
- **WorldTransition:** coordena saída, salvamento, descarregamento e entrada.
- **WorldState / SaveManager:** persiste ilha atual, ponto de entrada e estado relevante.
- **IslandNavigation:** navegação local restrita ao terreno da ilha.
- **Connection data:** descreve pontes e portais entre IDs de ilhas.

Isso é uma arquitetura-alvo, não uma afirmação de que tais módulos já existam. Evitar criar camadas de abstração vazias. Integrar somente quando houver pelo menos uma necessidade concreta de uso e teste.

## 8. Relação com o código existente

- `island-04` (Tundra Boreal) está cadastrada em `src/world/islands/glacial/config.js`, com mundo 6000 × 10800, terreno 6000 × 6000 em Y=2400 e faixas oceânicas de 2400 unidades acima e abaixo; o centro do terreno e do mundo coincide em Y=5400. O terreno WebP de 1500 × 1500 é carregado sob demanda e a navegação é calculada pelo alfa. Após a transferência da Dungeon, o layout contém 28 instâncias de oito assets decorativos: fortaleza, mão de gelo, pinheiros, troncos, arbustos, rochas, poços de gelo e cristais L3. O portal de retorno usa `idle_strip9.png`; o Gigante de Gelo, o Lobo Invernal e os encontros da ilha permanecem associados à Ilha 4. Os cinco poços são elementos de chão sem colisão.
- `island-05` (Masmorra Glacial) usa `public/assets/world/islands/island-05/terrain.webp`, o mesmo blob WebP alfa de 800 × 465 anteriormente registrado como `dungeon_glacial.webp` na Ilha 4. O arquivo foi movido sem recompressão ou alteração. O mundo mede 5574 × 3240 (escala 1,5×), preservando a proporção visual do asset; o carregamento e a máscara caminhável são independentes. Spawn e portal ficam em posições proporcionais ao novo tamanho; o portal animado usa escala visual 3,375, igual à Ilha 4. A ilha ainda não possui zonas de monstros nem Boss próprios.

Estado atualizado em 28/11/2026:

- `Preload` carrega o oceano em `ocean-pattern`, o terreno em `island-terrain` e as texturas de árvores a partir de `public/assets/world/`.
- `WorldBootstrap` instancia uma única imagem estática de terreno, `terreno-floresta.webp`, dimensionada para o mundo de 4096 x 4096; os limites do oceano são calculados em `OceanBounds.js` conforme viewport e zoom mínimo.
- O layout de árvores está em `src/world/map-layout/island-01.js`; os spawns de monstros ficam em `src/world/spawn-layout/island-01.js`.
- `WorldObjectManager` instancia as árvores; `WorldDepthManager` e `WorldCollisionManager` tratam profundidade e obstáculos.
- `WorldNavigation` constrói a máscara caminhável a partir do alfa do terreno, pré-calcula a grade e usa cache persistente versionado em IndexedDB quando o hash do terreno pode ser obtido. `CameraController` e `GameSystemsBootstrap` coordenam câmera e sistemas de gameplay fora de `Game`.
- `scripts/validate-tree-layout.mjs` valida posições no build e gera `island-01.validated.json`, que limita as árvores instanciadas às posições aprovadas.
- `island-01` (Floresta dos Novatos) e `island-02` (Cordilheira Nefasta) estão cadastradas como destinos disponíveis. O catálogo mantém destinos futuros indisponíveis em cinza.
- A terceira ilha (`island-03`, Pântano dos Olhos) está cadastrada em `src/world/islands/pantano-dos-olhos/config.js`, com terreno WebP alfa de 3072 × 3072, spawn central, 15 estruturas decorativas e portal de pedra funcional para abrir o seletor de destinos. Os assets são carregados e liberados sob demanda pelo `IslandLoader`; áudio regional próprio e spawns de monstros continuam pendentes.
- A estátua `cordilheira-wizard-statue` no Cordilheira Nefasta usa a arte já carregada `estatua_hq_1024x1536.webp` e uma área de toque própria. O primeiro toque direciona o jogador ao ponto caminhável configurado; um novo toque dentro do alcance abre a troca. A regra inicial consome 20 cartas quaisquer da coleção e concede uma instância de Hécathria; a gravação é imediata e a confirmação fica bloqueada durante a operação.
- O Cordilheira Nefasta usa `public/assets/world/islands/island-02/terrain.webp`, 3072 × 3072 com canal alfa, e `portal_pedra_525.webp` como portal final. O portal está configurado em (1672, 2372), escala 1,4784 (redução de 20%); o ponto de aproximação (1672, 2572) mantém o jogador dentro do alcance de interação. O toque no portal usa `tryInteractWithIslandHub` e abre o painel de destinos. O asset é carregado/liberado pelo `IslandLoader`; o desenho provisório por elipses foi removido. O layout final aprovado posiciona montanha rochosa (`montanha_pedras_525.webp`) em (1616, 864), caverna (`caverna_musgo_525.webp`) em (1960, 936), portal demoníaco (`portal_cranio_525.webp`) em (464, 1369), três árvores secas (`arvore_seca_webp_384.webp`) em (669, 1188), (2450, 1550) e (1040, 2130), reutilizando a mesma textura, e estátua de mago (`estatua_hq_1024x1536.webp`, 1024 × 1536, altura-alvo 941) em (1454, 1488), além do portal de pedra funcional (`portal_pedra_525.webp`) em (1672, 2372). O editor temporário foi removido após a gravação das coordenadas finais; colisões da montanha e caverna e a área de interação/aproximação do portal acompanham suas posições definitivas. Moinho, torre do mago, forja e fonte de potes continuam fora da configuração ativa. O portal fica na área amarela da referência Android e a montanha na região superior direita, deslocada para dentro do terreno para que toda a arte permaneça sobre a ilha. O `IslandLoader` carrega/libera somente os assets ativos da ilha e `WorldObjectManager` aplica profundidade Y e obstáculos na base. Vegetação e spawns de monstros próprios ainda pendentes.
- A oca da Árvore Ancestral abre o painel de seleção. O carregador monta e libera os assets exclusivos da ilha ativa.
- A infraestrutura de transição e persistência está preparada e há duas configurações reais no catálogo. A troca usa o salvamento da posição, reinício da cena e liberação dos recursos da ilha anterior; validação de ponta a ponta no Android permanece pendente.
- `WorldTransition` valida o destino, grava a ilha atual, exibe a tela HTML de carregamento e reinicia a cena `Game`. A tela permanece visível enquanto `IslandLoader` carrega os assets e `WorldBootstrap` monta terreno, máscara caminhável, árvores, estruturas e colisões; `GameUI` sinaliza quando a ilha está pronta. A cena anterior libera os recursos exclusivos no shutdown antes do carregamento da próxima ilha. Conexões genéricas de saída/entrada por IDs ainda não foram implementadas.
- A persistência individual por ilha cobre a posição de retorno; o estado de monstros, baús e objetos coletados ainda não está modelado.

A implementação atual usa uma imagem WebP de terreno completo como base visual, objetos ambientais independentes e navegação calculada/cacheada a partir da máscara alfa.

## 9. Plano incremental

### Fase A — estabilizar a ilha-base
- Confirmar a arte atual e suas dimensões reais.
- Separar visualmente terreno, objetos e entidades conforme os assets finais disponíveis.
- Definir limites caminháveis e obstáculos.
- Preservar movimento, câmera, zoom e controles atuais.
- Medir memória e desempenho em Android real.

### Fase B — preparar o contrato de ilha
- **Implementado:** `IslandCatalog` mantém metadados leves; `IslandLoader` carrega terreno, vegetação, sprites de monstros e áudio sob demanda.
- **Implementado:** `WorldBootstrap` recebe configuração declarativa da ilha, sem importar diretamente o layout/spawns da ilha inicial.
- **Implementado:** assets exclusivos são liberados no shutdown; protagonista, interface e oceano compartilhado permanecem globais.
- **Implementado:** a oca da Árvore Ancestral abre o painel; destinos sem configuração aparecem desabilitados em cinza.
- **Parcial:** `WorldTransition` valida o destino, salva o progresso, exibe a tela de carregamento e reinicia a cena `Game` para reconstruir o runtime. Ainda faltam conexões por IDs e pontos de entrada/saída genéricos; a validação ponta a ponta no Android permanece pendente.

- **Implementado:** configuração declarativa básica com ID estável, assets, dimensões, spawn, zonas de monstros e interação local.
- **Implementado:** metadados leves separados dos assets pesados, carregados sob demanda.
- **Parcial:** limites e navegação são montados por ilha; conexões entre ilhas, pontos de entrada/saída e estado persistente detalhado ainda precisam ser definidos.
- Não criar conteúdo fictício para ilhas que ainda não existem.

### Fase C — primeira transição real
- **Implementado parcialmente:** Cordilheira Nefasta cadastrado como segunda ilha, com terreno final, spawn e portal visual para retorno ao painel de destinos.
- **Implementado:** o carregador descarrega os recursos da ilha anterior no shutdown antes de carregar o conjunto da próxima.
- **Pendente:** adicionar decoração, entidades/spawns e áudio próprios; validar ida, retorno, salvamento, limpeza de listeners, memória e ausência de duplicação no Android.

### Fase D — expansão
- Adicionar novas ilhas por dados e assets.
- Preservar estado individual de cada ilha.
- Adicionar mapa de seleção/descoberta somente quando o design de navegação exigir.

## 10. Critérios de aceitação

A arquitetura só será considerada implementada quando testes demonstrarem que:

- apenas uma ilha está ativa como mundo jogável por vez;
- a ilha de destino carrega com os assets corretos;
- a ilha anterior libera entidades, listeners e recursos específicos;
- jogador surge no ponto de entrada correto;
- pontes e portais levam ao destino configurado;
- o progresso de uma ilha persiste ao sair e retornar;
- navegação e colisões respeitam os limites da ilha;
- a troca funciona sem recarregar indevidamente o jogo inteiro;
- memória e desempenho são aceitáveis em dispositivos Android-alvo.

Build bem-sucedido ou existência dos módulos não substitui esses testes.

## 11. Decisões e justificativas

| Decisão | Justificativa |
|---|---|
| Ilhas pequenas e independentes | Escopo de conteúdo controlável e expansão por novas áreas. |
| Uma ilha jogável carregada por vez | Reduz memória e complexidade de streaming no Android. |
| Pontes e portais como conexões | Oferecem continuidade ficcional e diferentes tipos de acesso. |
| Céu e nuvens fora das ilhas | Preenche o espaço visual sem exigir um mapa de terreno gigante. |
| Aparência 2.5D/volume tridimensional | Busca profundidade visual sem impor migração imediata para um motor 3D. |
| Dados e IDs para conexões | Evita acoplamento entre objetos Phaser e facilita persistência. |
| Implementação incremental | Preserva o protótipo funcional e permite validar riscos antes de ampliar a arquitetura. |

## 12. Histórico de revisão

### 25/11/2026 — Arquitetura por ilhas
- Escopo redefinido: conjunto de ilhas pequenas, em vez de um mundo aberto gigantesco.
- Definido que somente uma ilha será carregada como mundo jogável por vez.
- Pontes e portais serão os meios de transição.
- Fora da ilha, o cenário será céu e nuvens.
- Direção visual escolhida: aparência construída com elementos de volume tridimensional (2.5D), mantendo Phaser 4 como base inicial.
- Registrado que a arquitetura é uma decisão aprovada, ainda não implementada.
- Registradas fases, critérios de aceitação e relação com o código atual.



### 26/11/2026 — Auditoria do fluxo de terreno e estruturas
- Corrigida a descrição do estado implementado para refletir o código ativo de `Preload`, `Game`, `WorldNavigation` e `WorldObjectManager`.
- Registrado que o terreno ativo é uma única imagem estática e que `IslandTerrainRenderer.js` foi removido por não possuir consumidores.
- Separadas explicitamente as validações de árvore executadas no build das rotinas de instanciação em tempo de jogo.

## 27/11/2026 — Primeira extração de inicialização (testes de oceano e resize atualizados na 2.6.6)
- Criado `src/world/WorldBootstrap.js` para concentrar a preparação do mundo ativo: limites físicos, navegação, oceano, terreno, máscara caminhável/cache, profundidade, colisões e árvores validadas.
- `Game.js` passou a coordenar a chamada de inicialização e receber o ponto de spawn.
- A extração não implementa ainda o sistema de múltiplas ilhas; mantém a ilha única e os assets existentes.
- Próximas etapas, sujeitas à confirmação do responsável: CameraController, SaveManager e GameSystemsBootstrap.
