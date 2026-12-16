# Plano técnico de posicionamento e câmera — Ilha-Base

**Status:** estudo geométrico concluído; especificação de produção de assets.  
**Escopo:** loja e bestiário.  
**Este documento não altera o layout ativo:** os pontos abaixo são a referência aprovada para a próxima etapa de criação e integração. Não tratar as posições antigas do código como posições finais.

## 1. Fontes e sistema de coordenadas

### Fontes analisadas

- Terreno original: `public/assets/world/islands/Island_base/ilha_base.webp`.
- Dimensão raster do terreno: **1448 × 1086 px**, RGBA.
- Dimensão do mundo declarada em `src/world/islands/ilha-base/config.js`: **4096 × 3072 unidades**.
- Referência de jogo: captura enviada pelo autor, **691 × 1536 px**, mostrando a ilha renderizada e o jogador.
- Polígono caminhável oficial: `walkableArea` no mesmo arquivo de configuração.

### Conversão raster → mundo

A escala é uniforme nos dois eixos:

```text
escala = 4096 / 1448 = 3072 / 1086
       = 2.8287292818

worldX = rasterX × 2.8287292818
worldY = rasterY × 2.8287292818
```

- Origem raster: canto superior esquerdo do terreno.
- X cresce para a direita.
- Y cresce para baixo.
- As coordenadas raster deste documento referem-se sempre à imagem completa de 1448 × 1086, não ao recorte do navegador.
- O ponto de spawn atual, `(2048, 1900)` no mundo, corresponde aproximadamente a `(724, 672)` no terreno raster.

## 2. Perspectiva e câmera de referência

O terreno é uma imagem 2D pré-renderizada. O Phaser move e amplia essa imagem; não há uma câmera 3D do terreno da qual seja possível ler diretamente yaw, pitch ou lente. Portanto, os valores abaixo são a **calibração geométrica inferida da malha do piso** e devem ser usados como câmera de renderização dos novos assets.

### Câmera fixa e convenção geométrica

| Parâmetro | Valor nominal |
|---|---:|
| Projeção | Ortográfica, sem fuga de perspectiva |
| Azimute | **45°** |
| Elevação | **30°** |
| Inclinação dos eixos do piso na imagem | **+26.565° e −26.565°** |
| Relação vertical/horizontal projetada do piso | **0.5 : 1** |
| Verticais arquitetônicas | Verticais na imagem |
| Zoom e enquadramento | Asset inteiro, sem cortar beiral, base ou escada |

A malha do terreno apresenta duas famílias de linhas próximas de −26.565° e +26.565°. A câmera 45°/30° é uma calibração nominal inferida dessa malha, não metadado recuperado de uma cena 3D original.

Convenção projetada do piso:
- **+U:** direita e para baixo, vetor raster unitário `(0.894427, 0.447214)`.
- **+V:** direita e para cima, vetor raster unitário `(0.894427, -0.447214)`.

O documento anterior informava um yaw de `−37.1°`, mas não definia de forma suficiente a convenção de eixos 3D do software de renderização nem comprovava a projeção resultante. **Esse número é apenas uma hipótese de orientação, não um ângulo validado.** Não o tratar como prova de alinhamento nem reutilizá-lo cegamente. A orientação final deve ser resolvida no modelo 3D e aprovada pela projeção 2D resultante.

### Regras obrigatórias de enquadramento e orientação

- A câmera deve ser ortográfica e fixa em 45° de azimute e 30° de elevação.
- A construção deve mostrar a fachada de entrada e uma face lateral adjacente, além de telhado com profundidade. Não exigir duas faces laterais: isso pode virar a fachada para longe da praça.
- Não usar fachada frontal plana, câmera ao nível do chão, perspectiva de um ponto ou vista superior.
- Paredes, portas, pilares e janelas permanecem verticais na imagem.
- Não alterar a câmera entre estruturas da mesma ilha.
- Aplicar a orientação como rotação 3D em torno do eixo vertical antes do render. Não corrigir orientação girando o WebP no Phaser.
- A direção projetada da entrada deve apontar para o centro do pátio. Para a loja, a direção de referência no raster é aproximadamente `(+0.266, +0.964)`.
- As duas arestas principais da fundação devem ser conferidas contra as famílias de linhas do piso (+26.565° e −26.565°). A base não pode parecer um retângulo frontal sem profundidade isométrica.
- A orientação só é considerada correta quando a fundação, o telhado e as faces verticais confirmarem a mesma câmera. Uma fachada aparentemente frontal não pode ser aprovada apenas porque o prompt menciona “isométrico”.

## 3. Área caminhável e regra de afastamento

Polígono oficial copiado de `ISLAND_07_CONFIG.walkableArea`, em coordenadas raster:

```text
[
  [270,318], [342,275], [430,232], [520,190], [594,161],
  [650,153], [690,166], [724,206], [760,254], [810,227],
  [878,252], [956,291], [1040,334], [1120,379], [1180,426],
  [1218,475], [1225,526], [1194,572], [1138,619], [1064,668],
  [980,716], [892,765], [806,807], [730,834], [660,838],
  [588,818], [514,784], [438,741], [364,692], [294,640],
  [230,585], [183,529], [178,478], [202,425], [238,369]
]
```

O centroide geométrico calculado desse polígono é:

- Raster: **(682.68, 499.71)**.
- Mundo: aproximadamente **(1932, 1413)**.

### Regra de implantação

- Toda a pegada de chão de cada construção deve ficar dentro do polígono caminhável.
- A pegada deve manter uma faixa livre entre **25 e 45 px raster** da borda interna caminhável; essa faixa equivale a aproximadamente **71 a 127 unidades do mundo**.
- A faixa verde/gramada da muralha não pode ser coberta pela construção, fundação, escada ou sombra sólida.
- Não encostar a fundação no contorno dourado do piso.
- A distância é medida entre a geometria completa da pegada projetada e a borda do polígono, não entre o centro do prédio e a muralha.

## 4. Implantação planejada das duas estruturas

As posições abaixo foram escolhidas no terreno completo, com as pegadas orientadas para o centroide do pátio. A coordenada de layout `x,y` é o **vértice inferior da pegada projetada** (ponto de apoio do sprite); o centro da pegada é informado separadamente para posicionar a colisão.

### Resumo

| Estrutura | Centro da pegada raster | Ponto de apoio raster | Ponto de apoio no mundo | Yaw do edifício | Altura visual alvo |
|---|---:|---:|---:|---:|---:|
| Loja | (615, 255) | (533.4, 283.0) | **(1509, 801)** | **−37.1°** | **350** |
| Bestiário | (1040, 455) | (1010.9, 514.1) | **(2860, 1454)** | **−121.0°** | **420** |

Altura visual alvo está em unidades do mundo Phaser e representa a altura total do sprite renderizado, não a altura física de uma parede.

### 4.1 Loja

- Zona: faixa superior do pátio, à esquerda do portal, mantendo livre a escadaria e a área de aproximação do portal.
- Centro da pegada: raster **(615, 255)**; mundo **(1740, 721)**.
- Ponto de apoio inferior: raster **(533.4, 283.0)**; mundo **(1509, 801)**.
- Pegada no plano local: **140 × 70 px raster**, equivalente a aproximadamente **396 × 198 unidades de mundo**.
- Caixa projetada da pegada: raster X **521.2–708.8**, Y **227.0–283.0**.
- Folga mínima até o limite caminhável: **34.4 px** (aprox. **97 unidades de mundo**).
- Direção da entrada no raster: para o centro do pátio, vetor unitário aproximado **(+0.266, +0.964)**.
- Direção projetada da entrada: vetor raster **(+0.266, +0.964)**, apontando para o centro do pátio.
- Yaw 3D: **a determinar e comprovar no render**. O valor antigo de −37.1° não está validado e não deve ser usado como ângulo definitivo.
- Altura visual anterior no layout: **350 unidades de mundo**. Esse valor é apenas o tamanho atual de renderização no Phaser; não é aprovação da escala arquitetônica. A nova altura deve ser calculada após medir o protagonista e a porta na mesma referência.
- A construção deve ser reconhecível como loja permanente, com fachada comercial, entrada ampla e volume interno real; não cabana, barraca ou quiosque.
- A porta principal deve ser claramente maior que a altura visível do protagonista, e não apenas maior que a cabeça ou que uma parte do sprite.
- A fachada precisa ter largura e profundidade suficientes para comunicar uma loja funcional; não comprimir o volume interno para caber numa miniatura.

Vértices da pegada, em ordem, raster:

```text
(708.8, 270.9)
(533.4, 283.0)  <- ponto de apoio do sprite
(521.2, 239.1)
(696.6, 227.0)
```

### 4.2 Bestiário

- Zona: lateral superior-direita do pátio, próxima à faixa verde e afastada da jaula existente.
- Centro da pegada: raster **(1040, 455)**; mundo **(2942, 1287)**.
- Ponto de apoio inferior: raster **(1010.9, 514.1)**; mundo **(2860, 1454)**.
- Pegada no plano local: **170 × 90 px raster**, equivalente a aproximadamente **481 × 255 unidades de mundo**.
- Caixa projetada da pegada: raster X **958.7–1121.3**, Y **395.9–514.1**.
- Folga mínima até o limite caminhável: **39.7 px** (aprox. **112 unidades de mundo**).
- Direção da entrada no raster: para o centro do pátio, vetor unitário aproximado **(−0.992, +0.124)**.
- Yaw de produção: **−121.0°**, medido no plano do piso a partir do eixo +U em direção a +V.
- Altura visual alvo: **420 unidades de mundo**.
- Deve parecer uma construção funcional de estudo/registro de criaturas, com volume maior que a loja e identidade própria; não jaula isolada ou pequeno quiosque.

Vértices da pegada, em ordem, raster:

```text
(1010.9, 514.1) <- ponto de apoio do sprite
(958.7, 409.8)
(1069.1, 395.9)
(1121.3, 500.2)
```

## 5. Pivô, profundidade e colisão no Phaser

O `WorldObjectManager` cria as imagens com origem padrão `(0.5, 1)`, aplica `targetHeight` e ordena a profundidade usando `definition.y`. O plano usa esse contrato para evitar que o prédio flutue ou seja ordenado pelo topo da arte.

Para cada asset:

- `originX = 0.5`, `originY = 1`.
- O ponto inferior da fundação indicado como ponto de apoio na tabela deve coincidir com o centro inferior do canvas.
- Não deixar margem transparente abaixo do ponto de apoio.
- `x,y` do layout devem usar o ponto de apoio no mundo, não o centro da pegada.
- A orientação/yaw fica incorporada no render 3D; não aplicar `rotation` 2D no Phaser.
- A profundidade do objeto usa o Y do ponto de apoio inferior.

### Colisões conservadoras

O gerenciador atual aceita elipse ou retângulo alinhado aos eixos; não aceita polígono rotacionado. Para a primeira integração, usar um retângulo conservador que cubra a caixa projetada da pegada. Os valores são relativos ao ponto de apoio:

| Estrutura | offsetX | offsetY | halfWidth | halfHeight |
|---|---:|---:|---:|---:|
| Loja | +231 | −79 | 265 | 79 |
| Bestiário | +82 | −167 | 230 | 167 |

Todos os valores de colisão estão em unidades do mundo. O retângulo conservador pode bloquear um pouco mais de piso que a pegada real; não reduzi-lo a ponto de permitir atravessar paredes ou fundações.

## 6. Proporção e linguagem visual

- Estilo: fantasia RPG detalhada, acabamento anime semi-realista e saturação compatível com a arte do terreno.
- Pedra/base: bege rosado e cinza quente, em harmonia com o piso.
- Acabamentos: dourado e azul apenas como acentos, mantendo leitura visual do cenário.
- Telhados e volumes precisam ter profundidade isométrica real; não usar fachadas simétricas chapadas.
- Construção completa com fundação visível e contato com o chão; sem pedaço de terreno, grama ou muralha incorporados ao asset.
- Fundo transparente, sem moldura, texto, nome, placa externa ou sombra retangular.
- A sombra projetada deve ser curta e suave, sem invadir a faixa verde.
- Entrega final prevista: WebP com alfa, qualidade 90; manter uma fonte de render de maior qualidade separada durante a produção.
- A arte deve ser gerada/renderizada já na câmera e yaw especificados. Não tentar corrigir ângulo com redimensionamento, espelhamento ou rotação posterior.

### Escala arquitetônica em relação ao protagonista — regra obrigatória

O catálogo de animação do protagonista usa quadros de **384 × 384 px** e escala padrão **1.35**, mas o canvas inclui transparência. Portanto, **não usar 384 px, 518 unidades ou o tamanho total do canvas como altura do personagem**.

Antes de definir a altura final do prédio:
1. Obter o quadro real do protagonista usado no jogo.
2. Medir a caixa delimitadora dos pixels não transparentes (alpha), incluindo cabelo, capa e calçados visíveis, excluindo margens transparentes.
3. Aplicar a escala real do jogo e obter a altura visível em unidades do mundo.
4. Comparar protagonista e construção no mesmo zoom, mesma câmera e mesma escala de captura.

Relações arquitetônicas obrigatórias, medidas pela altura visível do protagonista (**P**):
- Altura livre da porta principal: **1.35P a 1.60P**; valor-alvo inicial **1.45P**.
- Largura livre da porta: **0.75P a 1.00P**, ajustada à silhueta e ao uso da construção.
- Altura das paredes até o beiral: **2.2P a 2.8P**.
- Altura total até o ponto mais alto do telhado: **3.2P a 4.5P**.
- A fundação e os degraus devem permitir entrada sem parecerem uma plataforma desproporcional.

Essas relações são critérios de escala arquitetônica, não instruções para reduzir a casa. **A construção deve ser maior que o protagonista.** A porta deve permitir que ele entre com folga; uma porta da mesma altura ou menor que o personagem reprova o asset.

O valor de `targetHeight` do Phaser deve ser derivado da altura total aprovada no render e da escala do mundo. Não fixar 350 unidades por conveniência, nem reduzir o edifício para fazê-lo parecer pequeno ao lado do sprite. Se a altura total do prédio estiver correta, mas a porta estiver pequena, corrigir a arquitetura da porta; não diminuir o prédio inteiro.

A comparação visual deve usar uma composição de referência com o protagonista real, não um personagem genérico criado junto com a construção.

## 7. Estado do layout e integração

- Loja ativa: âncora inferior central `(1509, 801)`, altura visual `350`, yaw incorporado ao asset `−37.1°`.
- Colisão da loja: retângulo conservador com centro relativo `(+231, −79)` e semieixos `265 × 79` unidades.
- Baú e jaula permanecem nas posições `(950, 1700)` e `(3150, 1700)`.
- Bestiário permanece como especificação planejada nesta etapa; ainda não integra o layout ativo.

## 8. Portões obrigatórios de aprovação antes de integrar

**Não integrar um asset enquanto qualquer portão abaixo estiver reprovado.** Não compensar defeitos do desenho com deslocamento, escala ou rotação no Phaser.

### A. Geometria e câmera
1. Render ortográfico com câmera nominal 45°/30°, sem perspectiva de fuga.
2. Fachada de entrada e face lateral adjacente visíveis; telhado com profundidade.
3. Arestas da fundação e do telhado coerentes com as duas famílias de linhas do piso.
4. Verticais arquitetônicas retas e verticais na imagem.
5. Yaw comprovado pela direção projetada da fachada; não aceitar apenas o número de yaw escrito no prompt.

### B. Escala humana e arquitetura
6. Medir o protagonista pela caixa alpha visível do frame real, não pelo canvas 384 × 384.
7. Porta livre com altura entre 1.35P e 1.60P; se a porta ficar menor que o protagonista, reprovar.
8. Paredes e telhado dentro das relações de altura da seção 6.
9. Construção deve ter volume interno e largura coerentes com sua função; não pode virar cabana/quiosque por reduzir a planta.
10. A escala total é ajustada a partir da arquitetura e do espaço disponível, nunca diminuindo a construção só para equilibrá-la visualmente com o jogador.

### C. Implantação no terreno
11. Compor a imagem sobre `ilha_base.webp` em escala 1:1, usando a âncora e a pegada calculadas.
12. Toda a fundação, degraus e sombra sólida dentro do piso caminhável.
13. Preservar a faixa de 25–45 px raster até a borda interna e não cobrir grama, muralha ou contorno dourado.
14. A entrada deve apontar para o centro do pátio e permanecer acessível.
15. Comparar o asset com a captura real do jogo no mesmo zoom, com o protagonista visível.

### D. Decisão de produção
16. A imagem isolada não aprova o asset. A prévia sobre o terreno e a comparação com o protagonista são obrigatórias.
17. Se a ferramenta de geração não conseguir garantir a câmera e o yaw, não declarar a perspectiva exata: produzir o modelo/render em 3D com câmera travada ou interromper a geração até existir método verificável.
18. Só após aprovação de A, B e C registrar os valores finais no layout e configurar colisões.

## 9. Limites e precisão do estudo

- Coordenadas, polígono e escala vêm dos arquivos reais do projeto.
- Os ângulos da câmera foram inferidos da malha do piso rasterizada; não há metadados 3D no WebP.
- Os dois pontos foram selecionados matematicamente dentro do polígono caminhável, com folga calculada até sua borda e sem sobreposição entre as pegadas.
- A altura visual e o desenho final de cada construção continuam sendo parâmetros de produção a validar na prévia; este documento não afirma que os novos assets já foram gerados ou aprovados.


## 10. Lições obrigatórias da tentativa anterior

A última integração demonstrou que o asset pode parecer adequado isoladamente e falhar no jogo. Foram observados desalinhamento entre a construção e a malha/muralha, porta pequena em relação ao protagonista e escala definida pelo tamanho do arquivo, sem validação antropométrica. Para impedir repetição:

- **Não tratar dimensões do WebP como dimensão física.** O canvas pode conter transparência e não mede a arquitetura.
- **Não tratar yaw textual como perspectiva garantida.** A geração por prompt não prova a orientação 3D; validar a projeção ou usar render 3D controlado.
- **Não usar o jogador como teto de tamanho da construção.** O jogador é referência antropométrica; portas, paredes e telhados devem ser maiores conforme a seção 6.
- **Não corrigir asset desalinhado apenas movendo-o no mapa.** Se as arestas da fundação não acompanham os eixos do piso, corrigir a geometria/orientação do asset.
- **Não reduzir a construção para esconder uma porta subdimensionada.** Corrigir primeiro a arquitetura e a abertura da porta; depois recalcular o tamanho total.
- **Não integrar pela aparência isolada.** A composição em cima da ilha, a folga da grama e a comparação com o protagonista são etapas obrigatórias.
- **Não afirmar que um asset cumpre o documento sem apresentar evidência de cada portão de aprovação.** Se um valor não puder ser medido, registrar como pendente, não como validado.
