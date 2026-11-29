# Arquitetura de cartas HTML

**Status:** Slime integrado ao Bestiário; galeria HTML compartilhada com monstros, Boss e waifus adquiridas. Carta ampliada com frente/verso em rotação 3D e gesto horizontal.

## Escopo
Cartas ilustradas de monstros comuns, Boss e waifus usam o mesmo grupo de apresentação HTML. Componente visual, enquadramento, acessibilidade e responsividade são compartilhados; catálogos, status, progressão, descoberta e regras de domínio permanecem separados. O painel HTML se adapta às dimensões intrínsecas da carta.

## Integridade visual obrigatória
- Exibir o arquivo oficial sem alterar pixels.
- Preservar os arquivos originais e não editar seus pixels. O CSS pode dimensionar a composição visual sem alterar os assets.
- Monstros e Boss exibem a imagem inteira (`contain`). Para waifus, a moldura define a caixa externa 2:3; a arte é centralizada nos dois eixos e dimensionada pelas proporções relativas dos arquivos originais (sem `cover`), e a moldura fica em camada superior; o selo fica acima das duas camadas.
- Não usar crop de capa, máscara que esconda a arte ou texto sobreposto. A face frontal ampliada não pode desenhar borda, fundo, arredondamento ou sombra retangular externos à arte/moldura.
- Exceção exclusiva para waifus: compor a arte original intacta sob uma moldura transparente escolhida pela qualidade e um selo D/C/B/A/S de qualidade no canto superior esquerdo. Monstros e Boss continuam sem moldura sobreposta.
- 2:3 é a proporção visual padrão das cartas ilustradas; não converter arquivo original para forçar essa proporção.
- Visualização ampliada respeita a proporção e a tela, sem cortar.
- Falha de carregamento deve ser reportada, nunca substituída silenciosamente por arte fictícia.
- Não criar ajustadores de imagem para compensar arquivos de origem inconsistentes. Padronizar o asset na origem quando a composição for a causa; manter o componente e o encaixe compartilhados.

## Caminhos finais
```text
public/assets/cards/
  monsters/<species-id>/card.<ext>
  bosses/<boss-id>/card.<ext>
  waifus/<waifu-id>/card.<ext>
  waifus/frames/moldura_<qualidade>.webp
  waifus/frames/simbolo_qualidade_<codigo>.webp
```
IDs estáveis, minúsculos, sem espaços/acentos. Spritesheets de gameplay não pertencem a esse diretório. A origem principal das cartas de waifus permanece no repositório separado; este repositório recebe cópia final somente quando necessária para o bundle.

## Navegação aprovada
1. Galeria em grade responsiva com três colunas e pelo menos duas linhas visíveis em telas mobile; uma carta por definição cadastrada. Não há abas superiores: o botão global circular do rodapé alterna entre Monstros e Boss, com direção contextual. O host de posicionamento é um elemento separado do componente interno da galeria e nunca deve perder sua classe estrutural.
2. O painel do bestiário usa a moldura vertical já existente para disponibilizar área útil maior. A grade e o painel se adaptam ao viewport, nunca o arquivo da carta.
3. Toque/clique abre a carta selecionada dentro do mesmo painel. Na carta ampliada, arrastar para a esquerda revela o verso e arrastar para a direita retorna à frente; setas laterais indicam o gesto. Toque simples e teclado também alternam os lados. Não existe uma etapa separada por botão “Ver status”.
4. O verso apresenta somente dados reais. Monstros e Boss usam os status registrados em suas definições. Waifus mostram descrição, até cinco passivas (nome e valor do efeito, sem repetir o mesmo valor), habilidade ativa e skin do catálogo. Não inventar valores.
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

## Classificação visual das waifus
A qualidade seleciona uma das cinco molduras transparentes e o selo D/C/B/A/S correspondente em `public/assets/cards/waifus/frames/`. A raridade permanece um atributo independente e não é representada por esses selos. A moldura nunca substitui nem altera a arte original. O componente compartilhado aplica as camadas apenas quando `category === 'waifu'`; bestiário de monstros/Boss permanece inalterado. Na grade da coleção waifu, cada célula exibe somente a carta composta, sem nome ou retângulo externo; a área útil da moldura vertical é ampliada para a grade 3 × 2.

## Painel da coleção de waifus
A coleção usa painel exclusivo `public/assets/ui/panels/painel_colecao_waifus.svg`, com grade de três colunas e duas linhas, área útil horizontal limitada a 78% da largura do painel para manter as cartas dentro da moldura decorativa. Cada carta é composta por arte original, moldura e selo de qualidade. A composição CSS atual centraliza a arte nos dois eixos e aplica à arte a mesma escala física relativa usada na moldura, com base nas dimensões originais dos arquivos; a moldura fica na camada superior e o selo de qualidade ocupa a camada mais alta. A face frontal ampliada é transparente e não adiciona um retângulo externo. O contador é texto simples abaixo da carta, com fonte herdada da interface; nunca fica sobre a imagem.
