# Plano técnico de posicionamento e câmera — Ilha-Base

**Status:** estudo geométrico concluído; especificação de produção de assets.  
**Escopo:** casa, loja e bestiário.  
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

### Câmera fixa para renderizar as construções

| Parâmetro | Valor de produção |
|---|---:|
| Projeção | Ortográfica |
| Azimute da câmera | **45°** |
| Elevação da câmera | **30°** |
| Convergência de perspectiva | Nenhuma |
| Eixo vertical da construção | Vertical na imagem |
| Inclinação dos eixos do piso na imagem | **+26.565° e −26.565°** |
| Relação vertical/horizontal projetada do piso | **0.5 : 1** |

A leitura das linhas da malha do piso encontrou famílias dominantes próximas de −27° e +25°, compatíveis com uma projeção isométrica 2:1. A câmera 45°/30° é a especificação nominal para eliminar variações entre assets; não é metadado recuperado de uma cena 3D original.

### Eixos do piso

No plano de construção, usar dois eixos ortogonais:

- **+U:** projetado para a direita e para baixo, ângulo de +26.565° na imagem.
- **+V:** projetado para a direita e para cima, ângulo de −26.565° na imagem.

Vetores unitários projetados no raster:

```text
U = (0.894427,  0.447214)
V = (0.894427, -0.447214)
```

### Regras obrigatórias de enquadramento

- Renderizar cada prédio em 3/4 isométrico, com telhado e **duas faces laterais visíveis**.
- Não usar fachada frontal plana, câmera de frente, perspectiva de um ponto ou vista superior.
- Não inclinar os eixos verticais; paredes, portas, pilares e janelas permanecem verticais.
- Não alterar a câmera entre casa, loja e bestiário.
- A orientação de cada edifício deve ser aplicada como rotação 3D em torno do eixo vertical **antes do render**. Não tentar corrigir a perspectiva girando o WebP no Phaser.
- A fachada de entrada deve apontar para o centro da área caminhável, conforme o yaw individual da tabela da seção 4.
- A base deve reproduzir a mesma projeção dos losangos do piso; não usar uma base frontal retangular sem profundidade isométrica.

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

## 4. Implantação planejada das três estruturas

As posições abaixo foram escolhidas no terreno completo, com as pegadas orientadas para o centroide do pátio. A coordenada de layout `x,y` é o **vértice inferior da pegada projetada** (ponto de apoio do sprite); o centro da pegada é informado separadamente para posicionar a colisão.

### Resumo

| Estrutura | Centro da pegada raster | Ponto de apoio raster | Ponto de apoio no mundo | Yaw do edifício | Altura visual alvo |
|---|---:|---:|---:|---:|---:|
| Casa | (355, 400) | (349.8, 465.1) | **(990, 1316)** | **+13.7°** | **380** |
| Loja | (615, 255) | (533.4, 283.0) | **(1509, 801)** | **−37.1°** | **350** |
| Bestiário | (1040, 455) | (1010.9, 514.1) | **(2860, 1454)** | **−121.0°** | **420** |

Altura visual alvo está em unidades do mundo Phaser e representa a altura total do sprite renderizado, não a altura física de uma parede.

### 4.1 Casa

- Zona: lateral superior-esquerda do pátio, próxima à faixa verde, sem ocupar a passagem da muralha.
- Centro da pegada: raster **(355, 400)**; mundo **(1004, 1131)**.
- Ponto de apoio inferior: raster **(349.8, 465.1)**; mundo **(990, 1316)**.
- Pegada no plano local: **180 × 100 px raster**, equivalente a aproximadamente **509 × 283 unidades de mundo**.
- Caixa projetada da pegada: raster X **234.9–475.1**, Y **334.9–465.1**.
- Folga mínima até o limite caminhável: **37.4 px** (aprox. **106 unidades de mundo**).
- Direção da entrada no raster: para o centro do pátio, vetor unitário aproximado **(+0.957, +0.291)**.
- Yaw de produção: **+13.7°**, medido no plano do piso a partir do eixo +U em direção a +V.
- Altura visual alvo: **380 unidades de mundo**.
- Escala pretendida: residência de porte médio/grande, com corpo principal amplo e espaço interno visualmente legível; não cabana, quiosque ou torre estreita.

Vértices da pegada, em ordem, raster:

```text
(468.2, 367.8)
(349.8, 465.1)  <- ponto de apoio do sprite
(241.8, 432.2)
(360.2, 334.9)
```

### 4.2 Loja

- Zona: faixa superior do pátio, à esquerda do portal, mantendo livre a escadaria e a área de aproximação do portal.
- Centro da pegada: raster **(615, 255)**; mundo **(1740, 721)**.
- Ponto de apoio inferior: raster **(533.4, 283.0)**; mundo **(1509, 801)**.
- Pegada no plano local: **140 × 70 px raster**, equivalente a aproximadamente **396 × 198 unidades de mundo**.
- Caixa projetada da pegada: raster X **521.2–708.8**, Y **227.0–283.0**.
- Folga mínima até o limite caminhável: **34.4 px** (aprox. **97 unidades de mundo**).
- Direção da entrada no raster: para o centro do pátio, vetor unitário aproximado **(+0.266, +0.964)**.
- Yaw de produção: **−37.1°**, medido no plano do piso a partir do eixo +U em direção a +V.
- Altura visual alvo: **350 unidades de mundo**.
- A construção deve ser reconhecível como loja permanente, com fachada comercial e volume interno; não cabana ou barraca.

Vértices da pegada, em ordem, raster:

```text
(708.8, 270.9)
(533.4, 283.0)  <- ponto de apoio do sprite
(521.2, 239.1)
(696.6, 227.0)
```

### 4.3 Bestiário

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
| Casa | +15 | −184 | 320 | 184 |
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

### Altura em relação ao protagonista

O catálogo de animação do protagonista usa quadros de **384 × 384 px** e escala padrão **1.35**. Isso resulta em canvas nominal de 518 unidades de mundo, mas inclui transparência ao redor do personagem. As alturas 350–420 das estruturas são alvos de composição, não equivalem diretamente à altura visível do protagonista. A aprovação final de escala deve comparar a silhueta visível da construção e do personagem no mesmo zoom do jogo.

## 7. Conflitos com o layout atualmente cadastrado

No layout consultado, as posições antigas ainda são:

- Loja: `(1320, 820)`, altura 440.
- Casa: `(2350, 1350)`, altura 500.
- Baú: `(950, 1700)`.
- Jaula: `(3150, 1700)`.

A próxima integração deve substituir as posições da loja e da casa pelas âncoras deste documento e cadastrar o bestiário. Baú e jaula permanecem nas posições atuais. Não manter a loja antiga junto da nova posição, pois isso duplicaria a estrutura. A pegada planejada mantém afastamento das colisões existentes do baú e da jaula.

## 8. Critérios de aprovação antes de integrar

1. A imagem usa câmera ortográfica 45°/30° e o yaw individual indicado.
2. Telhado e duas faces laterais são visíveis; não parece fachada frontal plana.
3. A base reproduz a pegada e os quatro vértices registrados.
4. A fundação fica integralmente no piso de pedra e preserva a folga mínima indicada.
5. A entrada aponta para o centro do pátio.
6. A altura visual respeita o alvo em unidades do mundo.
7. A prévia deve ser composta sobre `ilha_base.webp` em escala 1:1 antes de qualquer integração.
8. Só depois da aprovação visual da composição, registrar os valores no layout e configurar as colisões.

## 9. Limites e precisão do estudo

- Coordenadas, polígono e escala vêm dos arquivos reais do projeto.
- Os ângulos da câmera foram inferidos da malha do piso rasterizada; não há metadados 3D no WebP.
- Os três pontos foram selecionados matematicamente dentro do polígono caminhável, com folga calculada até sua borda e sem sobreposição entre as pegadas.
- A altura visual e o desenho final de cada construção continuam sendo parâmetros de produção a validar na prévia; este documento não afirma que os novos assets já foram gerados ou aprovados.
