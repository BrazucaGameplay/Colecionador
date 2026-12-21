# Arquitetura do sistema de interface

**Versão de referência:** 2.27.0  
**Implementação ativa:** HTML/CSS integrado à cena Phaser `GameUI`.

## 1. Princípios

- Um único ponto de entrada para a camada HTML: `src/ui/HtmlGameUI.js`.
- Uma única configuração por painel em `src/ui/core/PanelRegistry.js`.
- Uma estrutura visual comum em `src/ui/frames/PanelFrame.js`.
- Conteúdo e regras de domínio permanecem separados da moldura.
- Layout de grades é calculado pelo CSS Grid a partir da área disponível; não posicionar cada carta individualmente.
- Artes originais e molduras ornamentadas devem preservar proporção e composição. Não deformar cartas para preencher células.

## 2. Responsabilidades dos módulos

| Módulo | Responsabilidade |
|---|---|
| `HtmlGameUI.js` | Ciclo de vida da camada HTML, integração com Phaser, navegação e histórico |
| `HtmlPanel.js` | Construção, atualização e ações específicas dos painéis |
| `dom.js` | Criação padronizada de elementos HTML e resolução de caminhos de assets |
| `styles/html-game-ui/` | `core.css` define a moldura e a base; `cards.css` define a galeria compartilhada; `waifus.css` define equipamento e integração da seleção; `profile-cards.css` define Perfil, coleção e tipografia; `house-inventory.css` define Casa e Inventário. A ordem é centralizada em `index.css` |
| `PanelRegistry.js` | Rótulo acessível, classes, arte da moldura, controles e área útil |
| `PanelFrame.js` | DOM comum: arte, fechar, voltar e contêiner de conteúdo |
| `GridLayout.js` | Normalização de largura mínima, máximo de colunas e espaçamento |
| `CardGallery.js` | Grade, detalhe, verso e navegação de cartas |
| `WaifuCardLayers.js` | Exibição da carta final integral e sobreposição do símbolo de qualidade |
| `data/cards/classification.js` | Vocabulário oficial e mapeamento de raridade para molduras |
| `CardGallery.js` | Moldura CSS de raridade nas cartas de monstros; Boss não herda essa moldura |
| `html-game-ui.css` | Geometria responsiva, áreas úteis, estilos e comportamento visual |

O `HtmlGameUI` já exerce o papel de gerenciador da camada HTML. Não criar um segundo UI Manager em paralelo.

## 3. Contrato do registro de painéis

Cada chave aceita por `openPanel(key)` precisa existir no `PanelRegistry`. O registro informa:

- `label`: nome acessível do diálogo.
- `className`: classes de geometria e estilo.
- `frameAsset`: caminho da arte integral da moldura, quando o painel usar uma. Painéis com composição própria em tela cheia podem omitir o asset.
- `closeable`: presença do botão de fechar.
- `contentInsets`: área útil relativa à moldura, quando necessária.
- `grid`: regras específicas da grade, quando aplicáveis.

Painel desconhecido deve falhar explicitamente antes de substituir o painel atualmente aberto.

### Painel compartilhado de detalhes da waifu

- `waifu-card-details` é a única rota de apresentação completa compartilhada entre Perfil e Jaula; seu conteúdo é renderizado por `WaifuCardDetailsPanel.js` e sua moldura é fornecida por `PanelFrame` através do registro. A identidade, qualidade, intimidade e efeitos BASE/ATUAL têm hierarquia própria; valores de habilidades são separados em linhas, sem concatenar rótulos aos efeitos.
- Perfil e Jaula resolvem a instância selecionada e abrem essa rota com `openPanel('waifu-card-details', { waifuCard })`. A Casa não utiliza o painel compartilhado: tocar em uma carta abre seu painel próprio de ações e detalhes funcionais.
- A Jaula exibe pilhas por qualidade e nível de intimidade; ao abrir uma pilha, selecionar uma instância real da coleção para que o painel mostre seus dados individuais. Não inventar uma instância a partir do resumo da pilha.
- O painel compartilhado apresenta valores-base e atuais com a mesma escala de qualidade/intimidade para Perfil e Jaula. Os efeitos ativos e passivos são organizados em seções; valores originais usam tom dourado-claro e valores escalados usam azul-ciano, sem rótulos textuais BASE/ATUAL. As duas referências permanecem completas e em linhas independentes. O botão voltar restaura o painel que originou a navegação.

### Adicionar um painel

1. Adicionar sua definição ao registro com a classe visual aprovada e arte de moldura quando aplicável.
2. Criar apenas o conteúdo específico necessário em `HtmlPanel`.
3. Reutilizar `PanelFrame` para moldura e controles.
4. Reutilizar `CardGallery` e `GridLayout` quando o conteúdo for uma coleção.
5. Adicionar testes de registro, navegação, acessibilidade e layout.
6. Atualizar este documento, `UI_ASSETS.md` e o estado atual quando houver mudança de contrato; registrar marcos históricos no changelog somente quando fizer parte do escopo de documentação.

Não criar uma nova moldura DOM ou um sistema de grade por painel.

### Painel Troca da Estátua

- `src/ui/panels/StatueExchangePanel.js` concentra a apresentação e o estado visual da troca na estátua da Ilha 2.
- O painel é registrado em `PanelRegistry.js` e reutiliza `PanelFrame` com a moldura vertical existente.
- `statue-exchange.css` mantém os estilos específicos isolados. A carta Hécathria é renderizada por `createWaifuCardArt`, preservando a proporção 2:3.
- O painel exibe a recompensa, a exigência de 20 cartas quaisquer e a quantidade disponível na coleção. A confirmação fica desabilitada enquanto o requisito não for atendido.

## 4. Contrato de cartas e molduras

- Raridade é um dado fixo de cada definição: Comum, Incomum, Raro, Épico ou Lendário.
- Cartas de monstros e Boss são exibidas sem moldura CSS, borda, fundo ou sombra retangular externa. A raridade permanece nos dados; qualquer moldura visual deve estar incorporada ao asset.
- Cartas de waifu mantêm a moldura de raridade incorporada à arte final. `WaifuCardLayers.js` sobrepõe somente o símbolo da qualidade individual.
- Qualidade é sorteada por aquisição e usa os nomes Plebeia, Nobre, Dama, Princesa e Rainha. D/C/B/A/S são somente identificadores internos dos símbolos/pesos legados.
- A galeria compartilhada recebe os dados prontos e não altera coleção, drops, equipamento ou progressão.
- A grade compartilhada deve preservar o aspecto 2:3 das cartas e permitir rolagem quando houver mais itens que o espaço visível. A Casa é exceção deliberada: mantém grade independente para não herdar posicionamento absoluto e dimensionamento da galeria.

### Molduras integrais e Nine Slice

As molduras de cartas e o painel atual da coleção são artes ornamentadas completas. Devem ser exibidas como imagens integrais com proporção preservada; não aplicar Nine Slice nem dividir essas artes em nove regiões.

Nine Slice pode ser avaliado futuramente para caixas retangulares, botões e painéis desenhados especificamente com cantos e bordas extensíveis. Não adicionar essa técnica aos assets existentes sem uma arte preparada para isso.

## 5. Layout automático

`GridLayout.js` normaliza os parâmetros e define propriedades CSS no elemento da grade. CSS Grid faz a distribuição real com base no tamanho do contêiner.

Para a Jaula (antiga coleção de waifus):
- três colunas e duas linhas como padrão;
- redução para duas ou uma coluna em contêineres estreitos;
- proporção 2:3 mantida;
- contadores fora da arte, conforme o layout aprovado;
- sem nomes ou cartões retangulares de fundo na coleção.

Para outras galerias, usar a grade responsiva compartilhada e permitir que o conteúdo excedente role dentro da área útil da moldura.

## 6. Painel Casa

Jaula e Casa são duas áreas de um único inventário de instâncias, cuja fonte canônica é `WaifuCollectionStore`. A coleção mantém os dados de cada carta; `WaifuHouseManager` registra apenas quais `instanceId` ocupam os doze espaços da Casa. `getAvailableCards()` retorna para a Jaula somente as cartas não alocadas na Casa; ao retirar uma carta da Casa, ela volta automaticamente a ficar disponível na Jaula. Não criar listas ou cópias independentes de cartas por área.

Casa é um painel independente, com estado e ações próprios. Reutiliza a mesma moldura vertical e a mesma área útil visual da Jaula, mas **não reutiliza sua grade nem as regras de layout da galeria**: a Casa possui grade CSS própria em `html-game-ui.css`, isolada da classe genérica `card-grid`. Apresenta doze células individuais em três colunas, com proporção 2:3; cada carta ocupa integralmente sua célula e cada célula vazia exibe somente um botão de adicionar centralizado e translúcido. A grade tem rolagem vertical própria (`overflow-y: auto`), contenção de overscroll, ancoragem de scroll desativada e suporte a gesto vertical por toque (`touch-action: pan-y`), evitando que atualizações de conteúdo reposicionem a rolagem. A seleção usa instâncias da coleção Jaula e reutiliza `WaifuCardLayers`; a interface oferece adicionar, retirar e substituir cartas, sem duplicar dados nem implementar regras de domínio.

A tela de ações da Casa é exclusiva desse painel: a carta é apenas uma apresentação visual, sem abrir a rota compartilhada de detalhes. Mantém composição horizontal própria — carta à esquerda, identidade, progresso de intimidade e efeitos à direita — e área informativa rolável independente das ações. A carta mantém proporção 2:3. O cabeçalho destaca nome e qualidade como texto ornamental, sem cartões ou caixas. Habilidade ativa e passivas são separadas por títulos de seção e divisórias sutis; valores originais usam tom dourado-claro e valores escalados usam azul-ciano, sem rótulos textuais BASE/ATUAL. As duas referências completas são mantidas em linhas independentes, sem descrições narrativas nem duplicação da habilidade ativa. As ações substituir, retirar e consultar intimidade ficam agrupadas no rodapé. A ação de substituir usa o seletor da Jaula excluindo o próprio espaço da consulta de disponibilidade. A Casa não possui operação de mover ou trocar posições.

## 7. Ferramentas e dependências

O layout atual usa recursos nativos de HTML/CSS (Grid, Flexbox e container queries). Nenhuma biblioteca adicional é necessária para o arranjo dos painéis.

Phaser Editor é ferramenta opcional de autoria visual para cenas Phaser; não substitui o runtime dos painéis HTML. Texture packers são úteis para spritesheets e atlas de animação, mas não devem combinar as artes individuais das cartas da coleção.

Não introduzir dependências de interface ou ferramentas de empacotamento no runtime sem requisito medido e aprovado.

## 8. Validação

Executar antes de integrar:
- `npm test`;
- `npm run build`;
- verificação dos caminhos das molduras e cartas;
- teste de abrir/fechar e voltar em cada painel;
- teste de grade com coleção vazia, poucas cartas e coleção longa;
- teste de telas estreitas e altas no Android, incluindo rolagem e áreas seguras.

**Validação manual registrada em 29/11/2026:** o usuário confirmou no Android o funcionamento dos conteúdos atuais, incluindo a rolagem da Casa após a correção estrutural da grade. A validação não deve ser generalizada para aparelhos, resoluções ou orientações que não tenham sido testados.

A suíte automatizada não substitui a validação visual no aparelho. Não declarar publicação confirmada sem workflow do SHA final.


## 7. Auditoria estrutural do CSS

- A auditoria considera responsabilidade, seletores repetidos, overrides, ordem de importação e correspondência entre classes declaradas e classes construídas pela interface; o tamanho dos arquivos, isoladamente, não determina uma divisão.
- Removidos de `waifus.css` os estilos da implementação anterior da galeria (`waifu-gallery-host`, `waifu-grid`, `waifu-tile`, `waifu-image`, `waifu-name`, `waifu-empty`, `waifu-error` e o contador antigo `waifu-stack-count`). Esses seletores não são gerados pelo `HtmlPanel`; a coleção atual utiliza `card-gallery-host`, `CardGallery`, `card-grid` e `card-quantity`.
- Consolidada a declaração duplicada da frente da carta em `cards.css`, mantendo as mesmas propriedades e a mesma cascata efetiva.
- Permanecem identificados para revisão posterior os seletores compartilhados do Perfil com blocos em `core.css` e `profile-cards.css`, além dos overrides específicos da Casa. Eles não foram removidos porque parte das propriedades-base ainda participa da composição atual; a consolidação exige validação visual por painel.
- A remoção desta etapa não altera dimensões, cores, espaçamentos ou comportamento dos painéis ativos.


## 8. Consolidação de regras obsoletas do Perfil e da Casa

- A Casa é registrada em `PanelRegistry.js` com a classe `html-game-ui__panel--waifus`; não existe painel ativo com a classe `html-game-ui__panel--house`. Removidos os dois blocos históricos que estilavam exclusivamente essa classe não atribuída.
- Removidos os posicionamentos `nth-child` antigos das linhas de atributos do Perfil. A página atual usa fluxo flexível/grade e as linhas são elementos de fluxo, portanto os offsets percentuais antigos não participavam do layout final.
- Removido o reset `nth-child(n)` que só neutralizava esses offsets agora eliminados.
- Mantidas as regras de Casa/Jaula efetivamente usadas, inclusive os estilos responsivos e de rolagem. Os demais overrides do Perfil que ainda fornecem tipografia, cores e espaçamento não foram fundidos nesta etapa para evitar alterar a cascata.
- A alteração remove regras sem efeito no DOM atual; não altera a estrutura dos painéis, dimensões, assets, conteúdo ou comportamento.


## 9. Loja em tela cheia

- A loja é aberta pela interação da estrutura `island-07-shop` na Base e usa a camada HTML já montada pela cena `GameUI`.
- `ShopPanel.js` responde somente pela apresentação e leitura do saldo de Gold. Não implementa catálogo, preços, compra ou persistência.
- O registro usa uma apresentação sem imagem de moldura, com overlay de tela cheia translúcido; o mundo permanece renderizado ao fundo e o bloqueio de toque continua sob responsabilidade do fluxo existente de visibilidade modal.
- A ausência de produtos no catálogo atual é explícita. Nenhum item ou preço foi inventado; o módulo de compra deve ser acrescentado somente quando produtos e valores forem definidos.
