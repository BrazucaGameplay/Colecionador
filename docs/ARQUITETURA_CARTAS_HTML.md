# Arquitetura de cartas HTML

**Status:** Slime integrado ao Bestiário; galeria HTML compartilhada com monstros, Boss e waifus adquiridas. Carta ampliada com frente/verso em rotação 3D e gesto horizontal.

## Escopo
Cartas ilustradas de monstros comuns, Boss e waifus usam o mesmo grupo de apresentação HTML. Componente visual, enquadramento, acessibilidade e responsividade são compartilhados; catálogos, status, progressão, descoberta e regras de domínio permanecem separados. O painel HTML se adapta às dimensões intrínsecas da carta.

## Integridade visual obrigatória
- Exibir o arquivo oficial sem alterar pixels.
- Preservar os arquivos originais e não editar seus pixels. O CSS pode dimensionar a composição visual sem alterar os assets.
- Monstros e Boss exibem a imagem integral, sem borda, fundo, sombra ou moldura CSS externa. A raridade continua definida nos dados; molduras visuais devem estar incorporadas ao próprio asset. Para waifus, o arquivo oficial contém a carta completa em proporção 2:3, incluindo a moldura fixa da raridade; somente o símbolo de qualidade é sobreposto.
- Não usar crop de capa, máscara que esconda a arte ou texto sobreposto. A face frontal ampliada não pode desenhar borda, fundo, arredondamento ou sombra retangular externos à arte/moldura.
- Waifus: usar a imagem final integral, sem adicionar moldura, borda ou camada de raridade; sobrepor somente o símbolo da qualidade no canto superior esquerdo. Monstros e Boss também são exibidos sem molduras CSS ou caixas externas; não desenhar retângulos adicionais ao redor de cartas.
- O nome do monstro usa a mesma inscrição interna da carta de waifu (`html-game-ui__waifu-card-inscription` e `html-game-ui__waifu-card-inscription-name`), posicionada na faixa já existente da própria arte. Não criar faixa, fundo, legenda ou texto abaixo da carta.
- 2:3 é a proporção visual padrão das cartas ilustradas; não converter arquivo original para forçar essa proporção.
- Visualização ampliada respeita a proporção e a tela, sem cortar.
- Falha de carregamento deve ser reportada, nunca substituída silenciosamente por arte fictícia.
- Não criar ajustadores de imagem para compensar arquivos de origem inconsistentes. Padronizar o asset na origem quando a composição for a causa; manter o componente e o encaixe compartilhados.

## Classificação oficial
- **Raridade:** Comum, Incomum, Raro, Épico, Lendário.
- **Qualidade das waifus:** Plebeia, Nobre, Dama, Princesa, Rainha. Os códigos internos D/C/B/A/S permanecem apenas como IDs legados dos símbolos e pesos de aquisição; não são nomes de rank.
- A raridade é fixa por definição de carta; a qualidade é individual por aquisição e não substitui a raridade.

## Caminhos finais
```text
public/assets/cards/
  monsters/
  bosses/
  waifus/card_slime.webp
  waifus/azrathia.webp
  waifus/Hécathria.webp
  waifus/frames/simbolo_qualidade_<codigo>.webp
```
Os catálogos registram os caminhos exatos das artes oficiais. Não há modelo de nome/extensão a preencher nem geração de novas cartas: usar o arquivo original já pronto. Spritesheets de gameplay não pertencem a esse diretório.

## Navegação aprovada
1. Galeria em grade responsiva com três colunas e pelo menos duas linhas visíveis em telas mobile; uma carta por definição cadastrada. Não há abas superiores: o botão global circular do rodapé alterna entre Monstros e Boss, com direção contextual. O host de posicionamento é um elemento separado do componente interno da galeria e nunca deve perder sua classe estrutural.
2. O painel do bestiário usa a moldura vertical já existente para disponibilizar área útil maior. A grade e o painel se adaptam ao viewport, nunca o arquivo da carta.
3. Toque/clique abre a carta selecionada dentro do mesmo painel. Na carta ampliada, arrastar para a esquerda revela o verso e arrastar para a direita retorna à frente; setas laterais indicam o gesto. Toque simples e teclado também alternam os lados. Não existe uma etapa separada por botão “Ver status”.
4. O verso apresenta somente dados reais. Monstros e Boss usam os status registrados em suas definições. Waifus mostram função de combate quando cadastrada, descrição, até cinco passivas (nome e valor do efeito, sem repetir o mesmo valor), habilidade ativa e skin do catálogo. A raridade fixa aparece na identificação da carta no Bestiário. Não inventar valores.
5. O botão global do rodapé restaura a grade quando uma carta está aberta; na grade, alterna categorias. O X global fecha o painel. Não renderizar controles locais duplicados.

## Implementação
- HTML semântico, botões acessíveis e imagem com texto alternativo.
- Um componente reutilizável, sem lógica de domínio embutida.
- Separar catálogo/dados, descoberta, renderização de imagem e controle da interface.
- Limpar observers/listeners no ciclo de vida.
- Não importar módulos incompletos no runtime.
- Preloader valida imagens obrigatórias apenas quando fornecidas e declaradas.
- Testar proporção integral da imagem, grade 3 × 2, rotação frente/verso, dados de status, retorno à grade, fechamento, troca de categoria e limpeza.

## Processo de inclusão de monstros
O procedimento oficial, em cinco etapas, está centralizado em [PROCESSO_ADICIONAR_MONSTRO.md](PROCESSO_ADICIONAR_MONSTRO.md). Slime é a implementação-piloto. A galeria consome as definições cadastradas e não deve receber código específico por espécie.

## Estado e entrega
As cartas oficiais continuam organizadas em pastas individuais e preservadas sem conversão. O componente compartilhado consome os catálogos de monstros/Boss e o catálogo de waifus, filtrando a coleção do jogador para mostrar somente cartas adquiridas. O verso das waifus deriva diretamente dos dados do catálogo. O componente compartilhado usa a definição cadastrada como fonte de dados e não faz varredura automática de arquivos.

## Classificação visual das cartas

Raridade fixa: Comum, Incomum, Raro, Épico e Lendário. A raridade permanece no catálogo; nenhuma moldura CSS ou caixa retangular externa é adicionada às cartas de monstros ou Boss. As artes são exibidas integralmente e qualquer moldura visual deve fazer parte do próprio arquivo final. Nas waifus, a moldura da raridade continua incorporada ao arquivo final.

Qualidade individual das waifus: Plebeia, Nobre, Dama, Princesa e Rainha. A qualidade é sorteada por aquisição e seleciona somente o símbolo correspondente em `public/assets/cards/waifus/frames/`. D/C/B/A/S são IDs internos legados dos símbolos, não nomes de rank. Na Jaula, o nome inscrito é precedido pelo título da qualidade. As inscrições das cartas exibem somente o nome; raridade e nível de intimidade não são impressos na faixa. A carta Slime permanece disponível na coleção e na categoria Waifus do Bestiário.

## Painel da coleção de waifus
A coleção usa painel exclusivo `public/assets/ui/panels/painel_colecao_waifus.svg`, com grade de três colunas e duas linhas, área útil horizontal limitada a 78% da largura do painel para manter as cartas dentro da moldura decorativa. Cada carta é uma imagem final integral com sua moldura fixa incorporada. A composição CSS dimensiona a imagem completa na caixa 2:3; o símbolo de qualidade ocupa uma camada superior. Não há moldura HTML adicional. A face frontal ampliada é transparente e não adiciona um retângulo externo. O contador é texto simples abaixo da carta, com fonte herdada da interface; nunca fica sobre a imagem.
