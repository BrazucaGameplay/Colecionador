# Arquitetura do sistema de interface

**Versão de referência:** 2.19.12  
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
| `styles/html-game-ui/` | Estilos divididos por responsabilidade, importados em ordem pelo ponto de entrada `html-game-ui.css` |
| `PanelRegistry.js` | Rótulo acessível, classes, arte da moldura, controles e área útil |
| `PanelFrame.js` | DOM comum: arte, fechar, voltar e contêiner de conteúdo |
| `GridLayout.js` | Normalização de largura mínima, máximo de colunas e espaçamento |
| `CardGallery.js` | Grade, detalhe, verso e navegação de cartas |
| `WaifuCardLayers.js` | Exibição da carta final integral e sobreposição do símbolo de qualidade |
| `html-game-ui.css` | Geometria responsiva, áreas úteis, estilos e comportamento visual |

O `HtmlGameUI` já exerce o papel de gerenciador da camada HTML. Não criar um segundo UI Manager em paralelo.

## 3. Contrato do registro de painéis

Cada chave aceita por `openPanel(key)` precisa existir no `PanelRegistry`. O registro informa:

- `label`: nome acessível do diálogo.
- `className`: classes de geometria e estilo.
- `frameAsset`: caminho da arte integral da moldura.
- `closeable`: presença do botão de fechar.
- `contentInsets`: área útil relativa à moldura, quando necessária.
- `grid`: regras específicas da grade, quando aplicáveis.

Painel desconhecido deve falhar explicitamente antes de substituir o painel atualmente aberto.

### Adicionar um painel

1. Adicionar sua definição ao registro com arte e classe existentes/aprovadas.
2. Criar apenas o conteúdo específico necessário em `HtmlPanel`.
3. Reutilizar `PanelFrame` para moldura e controles.
4. Reutilizar `CardGallery` e `GridLayout` quando o conteúdo for uma coleção.
5. Adicionar testes de registro, navegação, acessibilidade e layout.
6. Atualizar este documento, `UI_ASSETS.md` e o estado atual quando houver mudança de contrato; registrar marcos históricos no changelog somente quando fizer parte do escopo de documentação.

Não criar uma nova moldura DOM ou um sistema de grade por painel.

## 4. Contrato de cartas e molduras

- A imagem da waifu é o asset final completo, com sua moldura fixa de raridade incorporada à própria arte.
- `WaifuCardLayers.js` não desenha moldura adicional: somente sobrepõe o símbolo D/C/B/A/S da qualidade individual.
- A raridade não existe como dado ou estrutura visual no runtime; ela é definida no arquivo de imagem.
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

Casa é um painel independente, com estado e ações próprios. Reutiliza a mesma moldura vertical e a mesma área útil visual da Jaula, mas **não reutiliza sua grade nem as regras de layout da galeria**: a Casa possui grade CSS própria em `html-game-ui.css`, isolada da classe genérica `card-grid`. Apresenta doze células individuais em três colunas, com proporção 2:3; cada carta ocupa integralmente sua célula e cada célula vazia exibe somente um botão de adicionar centralizado e translúcido. A grade tem rolagem vertical própria (`overflow-y: auto`), contenção de overscroll, ancoragem de scroll desativada e suporte a gesto vertical por toque (`touch-action: pan-y`), evitando que atualizações de conteúdo reposicionem a rolagem. A seleção usa instâncias da coleção Jaula e reutiliza `WaifuCardLayers`; a interface oferece adicionar, retirar, substituir e mover/trocar posições, sem duplicar dados nem implementar regras de domínio.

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
