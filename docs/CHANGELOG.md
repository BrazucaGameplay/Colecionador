## 2.39.70 — reduzir e centralizar o raio da lentidão de raízes (15/12/2026)

- Reduzido em 1/6 o raio de aplicação da Lentidão de Raízes: 700 → aproximadamente 583,33 unidades.
- Centralizada explicitamente a origem do sprite da área; animação e dano periódico mantêm o raio de 700 unidades.
- Versão PATCH: 2.39.69 → 2.39.70.

## 2.39.69 — corrigir os status de lentidão (15/12/2026)

- O Player agrega modificadores multiplicativos de velocidade sem sobrescrever o getter `speed`.
- Lentidão de Raízes e lentidão de Yuki aplicam e removem seus próprios modificadores, preservando atributos, passivas e efeitos simultâneos.
- A Emboscada de Raízes mantém a redução de 50% dentro da área e remove o efeito ao sair ou terminar.
- Versão PATCH: 2.39.68 → 2.39.69.

## 2.39.68 — aplicar lentidão na área da Emboscada de Raízes (15/12/2026)

- Criado o status de controle `root-vines-slow`, com redução de 50% na velocidade de movimento.
- A lentidão é aplicada enquanto o jogador permanece dentro do raio da Emboscada de Raízes e removida ao sair da área ou quando a habilidade termina.
- A velocidade original do jogador é restaurada ao remover ou expirar o status.
- Versão PATCH: 2.39.67 → 2.39.68.

## 2.39.67 — fixar a Emboscada de Raízes na posição do jogador (15/12/2026)

- Renomeada a habilidade do Guardião da Floresta para **Emboscada de Raízes**, com descrição correspondente no catálogo/Bestiário.
- A área agora nasce na posição do jogador no instante da ativação e permanece fixa no mundo durante os 8 segundos; não acompanha o deslocamento.
- Mantidos o alcance de ativação, raio, dano, intervalo, duração e recarga.
- Versão PATCH: 2.39.66 → 2.39.67.

## 2.39.66 — substituir a animação do Guardião da Floresta por raízes e vinhas (15/12/2026)

- Alterado o catálogo do Guardião da Floresta para carregar os 12 quadros sequenciais de `skills/habilidade-02/`.
- Atualizado o validador de Bosses para conferir separadamente os 19 quadros do Guardião do Pântano e os 12 quadros do Guardião da Floresta.
- Removidos os 19 quadros e o README obsoleto de `skills/habilidade-01/` do Guardião da Floresta. A animação independente do Guardião do Pântano foi preservada.
- Documentada a nova animação e sincronizada a versão do projeto.
- Versão PATCH: 2.39.65 → 2.39.66.

## 2.39.65 — cadastrar o Guardião da Floresta na Ilha do Bosque (15/12/2026)

- Renomeada a identidade técnica do Guardião do Pântano para `guardiao-do-pantano`, preservando seu encontro na Ilha 3 e seus dados de combate.
- Criado o Guardião da Floresta como Boss independente na Ilha 6, mantendo os mesmos atributos, ataques, habilidade e parâmetros de encontro; nome e descrição próprios.
- Separadas as pastas de animação dos dois Bosses. Os arquivos de repouso, corrida, combate e efeito da habilidade foram copiados dentro do GitHub, sem conversão ou recompressão, mantendo caminhos e chaves independentes.
- O carregamento da animação de área agora é declarado por Boss e usa os arquivos da pasta correspondente.
- Atualizada a validação de assets para conferir os dois conjuntos de animações e a carta original do Guardião do Pântano.
- Versão PATCH: 2.39.64 → 2.39.65.

## 2.39.64 — reposicionar e ampliar o indicador da ponte (15/12/2026)

- Movido o ponto de interação e o indicador da entrada para o meio do trecho frontal da ponte, em (3500, 360) no mundo.
- Ampliado o conjunto visual do indicador para escala 3×, incluindo brilho, núcleo e textos, sem ampliar o sprite/arte do terreno.
- Mantida a área caminhável da ponte e a ativação do painel por toque no indicador.

## 2.39.63 — restaurar o acesso à ponte da Ilha do Bosque (15/12/2026)

- Estendida a área caminhável para incluir somente o tabuleiro da ponte, mantendo as faces do penhasco fora da navegação.
- Movido o ponto de interação para a entrada da ponte, com área de toque menor para não bloquear a travessia do restante do tabuleiro.
- Ativada a indicação visual luminosa `PORTAL — TOQUE PARA VIAJAR` na entrada; o marcador abre o painel de destinos pelo fluxo de toque existente.
- Incrementada a versão do terreno lógico para invalidar a grade de navegação armazenada em cache.
- Versão PATCH: 2.39.62 → 2.39.63.

## 2.39.62 — delimitar a superfície caminhável da Ilha do Bosque (15/12/2026)

- Definido um polígono de navegação na área superior do terreno, em coordenadas da imagem original. A máscara alfa do WebP inclui o penhasco opaco e, sozinha, permitia que o jogador caminhasse sobre a face vertical.
- Reposicionadas as duas árvores da borda inferior para manter suas bases na superfície superior.
- Registrada a convenção reutilizável para futuras ilhas com penhascos: definir `walkableArea` no sistema de coordenadas do terreno original e manter atores/estruturas dentro dessa área.
- Versão PATCH: 2.39.61 → 2.39.62.

## 2.39.61 — variar a escala das árvores da Ilha do Bosque (15/12/2026)

- Cada uma das três espécies agora possui uma árvore grande (520), uma média (420) e uma pequena (330).
- As áreas de colisão foram ajustadas proporcionalmente à escala visual; posições, espécies, terreno, tronco e saída pela ponte foram preservados.
- Versão PATCH: 2.39.60 → 2.39.61.

## 2.39.60 — adicionar a Ilha do Bosque e suas estruturas (15/12/2026)

- Integrada a Ilha do Bosque ao catálogo como sexto destino, com o terreno original preservado na proporção 1200 × 1054.
- Posicionadas três árvores de cada tipo (outonal, roxa e copa amarela) e um tronco usando os assets já presentes no repositório.
- Bloqueadas as três áreas de água na navegação; a clareira central é o ponto inicial.
- A ponte funciona como ponto de saída para a seleção de destinos; nenhum portal ou marcador visual foi adicionado.
- Nenhum monstro ou Boss foi cadastrado para a ilha nesta etapa.
- Versão PATCH: 2.39.59 → 2.39.60.

## 2.39.59 — restaurar o spawn de Goblins na Nova Ilha (14/12/2026)

- Restaurada a zona de nascimento dos Goblins na área principal da Ilha 3, removida da configuração durante alterações posteriores.
- Recuperados os parâmetros originalmente definidos: até 60 Goblins vivos, nível mínimo 10, intervalo de criação de 1.000 ms e reposição 1.000 ms após morte.
- A zona compartilha o centro e o raio da população principal da ilha; o carregador volta a incluir os assets e animações do Goblin por meio do catálogo de spawn.
- Preservada a zona existente de até 30 Orcs.
- Versão PATCH: 2.39.58 → 2.39.59.

## 2.39.58 — corrigir ciclo de habilidades e controles de ativação automática (14/12/2026)

- Adicionado controle independente de ativação automática por slot, preservando o botão de ativação manual e mantendo o automático ligado por padrão.
- Corrigido o Decreto da Ruína para iniciar e manter o campo de 8 segundos mesmo sem inimigos; dano periódico continua consultando apenas inimigos vivos dentro do raio.
- Eliminada a duplicação de VFX nos executores de dano contínuo, cura contínua e conjuração; o efeito não fica mais duplicado na posição do inimigo eliminado.
- Cura automática da Orca passa a respeitar a cura total declarada e só consome recarga quando há vida faltante suficiente.
- Alinhado o relógio de recarga da HUD ao relógio da simulação.
- Versão PATCH: 2.39.57 → 2.39.58.

## 2.39.57 — integrar o Golpe Esmagador de Diana (14/12/2026)

- Registrados o ícone WebP e o spritesheet WebP 768 × 768 com canal alfa, padronizados em diretórios minúsculos.
- Carregados os 16 quadros de 192 × 192 diretamente do spritesheet, com animação de aproximadamente 1 segundo.
- Integrado o VFX ao fluxo de habilidades de dano direto: o efeito é ancorado e acompanha o alvo atingido, centralizado nele, sem ser exibido no jogador.
- Mantidos dano (380), recarga (10 s), custo (zero) e demais efeitos de combate.
- Versão PATCH: 2.39.56 → 2.39.57.

## 2.39.56 — recuar o limite superior do piso da Masmorra Glacial (14/12/2026)

- Ajustada a borda norte da área caminhável para excluir a faixa restante do muro de gelo identificada na captura.
- A restrição continua integrada à mesma grade de navegação compartilhada pelo jogador e pelo Northern Gothic War Chieftain.
- Preservados o piso interno, as laterais, o spawn e o portal.
- Versão PATCH: 2.39.55 → 2.39.56.

## 2.39.55 — impedir jogador e Boss de subir no muro da Masmorra Glacial (14/12/2026)

- Delimitada a área caminhável da Ilha 5 pelo contorno interno do piso, excluindo o muro de gelo que a máscara alfa original considerava caminhável.
- A restrição geométrica é aplicada à grade de navegação após a leitura ou geração do cache e vale igualmente para o movimento do jogador e a perseguição do Northern Gothic War Chieftain.
- Preservados o terreno original, o spawn, o portal, o combate e a circulação dentro da arena.
- Versão PATCH: 2.39.54 → 2.39.55.

## 2.39.54 — corrigir vida-base do Northern Gothic War Chieftain (14/12/2026)

- Corrigida a definição de atributos para usar efetivamente 3.000 de vida-base, completando o ajuste solicitado na versão 2.39.53.
- Mantidos nível mínimo 40 e escalonamento padrão de Bosses (+5% por nível acima do nível 1 em ataque, defesa e vida máxima).
- Vida máxima no nível 40: 8.850.
- Versão PATCH: 2.39.53 → 2.39.54.

## 2.39.53 — ajustar vida-base e escalonamento do Northern Gothic War Chieftain (14/12/2026)

- Vida-base alterada de 4.500 para 3.000.
- Aplicado o escalonamento padrão de Bosses: ataque, defesa e vida máxima crescem 5% por nível acima do nível 1.
- Nível mínimo do encontro definido em 40; o nível de spawn acompanha a faixa do jogador (±2), sem descer abaixo de 40.
- No nível 40, a vida máxima escalonada é 8.850.
- Versão PATCH: 2.39.52 → 2.39.53.

## 2.39.52 — alinhar ponto de apoio e profundidade visual do Boss (14/12/2026)

- Padronizada a origem do sprite do Northern Gothic War Chieftain pelo ponto inferior dos pés, compatível com o jogador.
- Integrado o Boss ao `WorldDepthManager`, com profundidade atualizada conforme sua coordenada Y; VFX permanece à frente do próprio Boss.
- Preservados escala, movimentação, colisão lógica, combate e animações.
- Versão PATCH: 2.39.51 → 2.39.52.

## 2.39.51 — concluir morte, recompensas e respawn do Northern Gothic War Chieftain (14/12/2026)

- Corrigido o fluxo que interrompia a atualização assim que a vida chegava a zero; a animação Death agora termina antes da remoção do sprite/runtime.
- Integrados os drops oficiais do Boss ao callback de morte: Colar de Diamantes garantido e rolagens da tabela de waifu, com persistência do inventário/coleção.
- Implementado respawn após 120 segundos, com prazo persistido para sobreviver a recargas da página.
- Não foi inventada recompensa de experiência: a definição especial do Boss não declara valor de XP.
- Versão PATCH: 2.39.50 → 2.39.51.

## 2.39.50 — integrar o Northern Gothic War Chieftain ao combate do jogador (14/12/2026)

- Incluída a entidade do encontro especial na seleção central de alvos, permitindo que o jogador a ataque com ataques básicos e habilidades.
- O dano do jogador passa pela pipeline de combate, com eventos de dano e indicação visual; a entidade é identificada como Boss.
- Mantidos os ataques do Boss exclusivamente pela rotação de habilidades, sem AA.
- Versão PATCH: 2.39.49 → 2.39.50.

## 2.39.49 — corrigir animação de corrida do Northern Gothic War Chieftain (14/12/2026)

- Impedido o reinício da mesma animação em cada atualização do renderer. O loop de corrida agora consegue avançar pelos oito quadros em vez de voltar continuamente ao primeiro.
- Preservadas as transições de estado, as animações direcionais e as animações de habilidades.
- Versão PATCH: 2.39.48 → 2.39.49.

## 2.39.48 — corrigir validação de movimento do Northern Gothic War Chieftain (14/12/2026)

- Corrigida a chamada de validação dos passos da perseguição para usar `isAreaWalkable(x, y, radius)`, que recebe coordenadas do mundo. `isWalkable` recebe índices de células e rejeitava indevidamente as posições em coordenadas reais.
- Mantidos o A*, a rota, o raio de colisão, a velocidade e os demais parâmetros do encontro.
- Versão PATCH: 2.39.47 → 2.39.48.

## 2.39.47 — manter a rotação contínua de habilidades do Northern Gothic War Chieftain (14/12/2026)

- Mantida uma ativação por segundo, percorrendo as seis habilidades e escolhendo a próxima que esteja pronta.
- Recarga individual de 5 segundos; o ciclo de seis habilidades dura 6 segundos, então cada habilidade recupera antes de sua próxima utilização.
- O custo de 2 de energia por habilidade é sustentável com regeneração de 2 por segundo. O Boss continua sem ataque básico.
- Habilidades sem alvo válido não consomem energia nem recarga e não iniciam animações.
- Versão PATCH: 2.39.46 → 2.39.47.

## 2.39.46 — corrigir a navegação do Northern Gothic War Chieftain (14/12/2026)

- Corrigida a chamada de `findPath` para fornecer as coordenadas numéricas separadas do Boss e do destino, conforme a assinatura de `WorldNavigation`.
- A rota deixa de ser calculada com valores inválidos; o encontro pode voltar a produzir caminhos de perseguição.
- Versão PATCH: 2.39.45 → 2.39.46.

## 2.39.45 — transferir o Northern Gothic War Chieftain para a Ilha 5 e dobrar sua escala (14/12/2026)

- Transferido o encontro independente da Ilha 4 para a Masmorra Glacial (Ilha 5), sem alterar o encontro do Gigante de Gelo Ancião nem o conteúdo da Ilha 4.
- Definido um ponto de surgimento caminhável na área central da Ilha 5, resolvido pela navegação da própria ilha.
- Dobrada a escala visual do Boss de 1,65 para 3,30; animações, habilidades, atributos, alcance e colisão mantidos.
- Versão PATCH: 2.39.44 → 2.39.45.

## 2.39.44 — ampliar o mapa e padronizar o portal da Ilha 5 (14/12/2026)

- Aumentado o mundo e o terreno exibido da Masmorra Glacial em 1,5×, de 3716 × 2160 para 5574 × 3240, preservando a proporção do WebP original.
- Reescalados centro e parâmetros geométricos da ilha; spawn, portal e ponto de aproximação foram reposicionados proporcionalmente.
- Ajustada a escala visual do portal animado para 3,375, igual ao portal animado da Ilha 4.
- Atualizado o validador de assets para conferir dimensões, geometria, spawn, portal e posições da Ilha 5.
- Versão PATCH: 2.39.43 → 2.39.44.

## 2.39.43 — transferir a Dungeon Glacial para a Ilha 5 (14/12/2026)

- Movido o blob original `dungeon_glacial.webp` da pasta da Ilha 4 para `public/assets/world/islands/island-05/terrain.webp`, sem recompressão ou alteração dos bytes.
- Removidas a referência do asset e a instância correspondente do layout da Ilha Glacial; as 28 estruturas restantes, o terreno, o portal e os encontros da Ilha 4 foram preservados.
- Criada a Masmorra Glacial (`island-05`) como quinto destino, com mundo 3716 × 2160 na proporção original 800 × 465, máscara caminhável por alfa, spawn e portal de retorno.
- Atualizados o catálogo, o validador de assets e a documentação do estado/arquitetura.
- Versão PATCH: 2.39.42 → 2.39.43.

## 2.39.42 — corrigir perseguição e alcance do Northern Gothic War Chieftain (14/12/2026)

- Corrigida a causa da ausência de perseguição: a distância de engajamento era calculada a partir do spawn e a posição do Boss não era atualizada.
- O Boss agora recalcula uma rota navegável e persegue o jogador com velocidade derivada do atributo de movimento (0,75 × 220), interrompendo a aproximação a 112 unidades.
- As habilidades ofensivas só selecionam o jogador a até 190 unidades do Boss; 1.500 unidades permanecem apenas como raio de ativação do encontro.
- Adicionada a animação Run durante a perseguição, sem interromper animações de habilidade.
- Versão PATCH: 2.39.41 → 2.39.42.

## 2.39.41 — ativação independente do Northern Gothic War Chieftain (14/12/2026)

- Integrado o encontro exclusivo à Ilha Glacial, sem cadastrar o Boss no catálogo compartilhado nem usar BossManager, MonsterManager ou GameplaySimulation.
- O Boss aparece em ponto caminhável próprio, permanece em repouso até o jogador entrar no raio de engajamento e executa sua rotação exclusiva de seis habilidades; o jogador pode atacá-lo no alcance corpo a corpo padrão.
- Dano das habilidades é aplicado diretamente ao jogador pela API da entidade, respeitando defesa e penetração; morte e limpeza pertencem ao encontro independente.
- O runtime aceita criação sem iniciar a rotação, permitindo manter o Boss visível e inativo antes do engajamento.
- Versão PATCH: 2.39.40 → 2.39.41.

## 2.39.40 — implementar runtime independente do Northern Gothic War Chieftain (14/12/2026)

- Implementada entidade própria, executor das seis habilidades, rotação temporal contínua, runtime de ciclo de vida, carregador de assets e renderer exclusivos.
- Sequência fixa de seis habilidades, sem AA; cada animação dura 1.000 ms; cooldown individual de 6.000 ms contado do início; custo 2 de energia por habilidade.
- Dano fixo e três VFX ligados às habilidades correspondentes; escudo de 100 absorve dano e é renovado na próxima ativação.
- Documentado o contrato dos adaptadores de seleção de alvos e aplicação de dano. O módulo não importa nem altera arquitetura atual de monstros/Bosses, nem foi conectado ao jogo.
- Versão PATCH: 2.39.39 → 2.39.40.

## 2.39.39 — runtime autônomo do Northern Gothic War Chieftain (14/12/2026)

- Criados entidade, controlador de rotação/habilidades, carregador de spritesheets e renderer exclusivos do Northern Gothic War Chieftain.
- Seis habilidades em sequência, sem AA; cada etapa dura 1.000 ms e o ciclo reinicia em 6.000 ms. Cooldowns individuais contam do início da ativação.
- Preservados os valores absolutos da ficha e os três VFX. Não foram inventados alcances, geometria de áreas ou duração do escudo.
- Nenhum arquivo da arquitetura atual de monstros/Bosses, cena, catálogo, encontro ou simulação foi alterado. O módulo não foi conectado ao runtime do jogo.
- Versão PATCH: 2.39.38 → 2.39.39.

## 2.39.38 — preparar estrutura do Northern Gothic War Chieftain

- Criadas as pastas de destino para as nove animações corporais e os três VFX, sem transferir nem alterar arquivos binários do ZIP.
- Preparadas áreas isoladas para futura rotação, execução das habilidades e renderização, sem registrar ou ativar o Boss no jogo.
- Documentada a ficha proposta, a sequência de seis habilidades, os contratos visuais, as lacunas de especificação e as regras de licença.
- Versão PATCH: 2.39.37 → 2.39.38.

## 2.39.37 — ajustar ataque individual de monstros e Bosses

- Ataque-base: Slime 60, Orc 55, Goblin 70, Lobo Invernal 70 e Gigante de Gelo 65.
- Vida máxima do Orc aumentada de 700 para 850; vida máxima do Gigante de Gelo aumentada de 2.800 para 3.000.
- Ataque-base dos Bosses: Sentinela Caído 150 (mantido), Guardião do Pântano 180 e Gigante de Gelo Ancião 155.
- Demais atributos, taxas de crescimento, habilidades, mitigação e regras de combate preservados.
- Versão PATCH: 2.39.36 → 2.39.37.

## 2.39.36 — remover multiplicador global e preparar balanceamento individual

- Removido o multiplicador global de 0,70 aplicado ao dano de monstros comuns e Bosses.
- Ataques básicos e projéteis voltam a usar o ataque efetivo da definição após escalonamento por nível; dano de habilidade usa seu valor configurado.
- Documentada a origem dos valores ofensivos, taxas de crescimento e pontos de ajuste por espécie/Boss.
- Nenhum atributo-base ou dano individual foi nerfado nesta etapa.
- Versão PATCH: 2.39.35 → 2.39.36.

## 2.39.35 — reduzir o dano dos monstros

- Reduzido em 30% o dano causado por monstros comuns e Bosses.
- O ajuste abrange ataques corpo a corpo, projéteis e dano periódico de habilidades.
- Vida, defesa, velocidade, frequência de ataque, níveis e recompensas permanecem inalterados.
- Versão PATCH: 2.39.34 → 2.39.35.

## 2.39.34 — remover nível máximo das ilhas

- Todas as ilhas passam a definir somente o nível mínimo dos monstros; nenhum spawn possui nível máximo configurado.
- O nível de spawn continua sorteado entre jogador −2 e jogador +2, respeitando exclusivamente o mínimo da ilha.
- A Floresta dos Novatos mantém mínimo 1; a Nova Ilha mantém mínimo 10; a Ilha Glacial mantém mínimo 35.
- Versão PATCH: 2.39.33 → 2.39.34.

## 2.39.33 — corrigir progressão de nível, status e defesa dos monstros

- O nível de cada monstro é sorteado na faixa do jogador ±2, limitado pelo nível mínimo e máximo definidos na zona da ilha. O mínimo da ilha nunca é ultrapassado para baixo.
- Os status deixam de ser calculados como percentuais dos status do jogador. Cada espécie usa seus próprios atributos-base.
- Crescimento por nível: ataque e defesa de monstros comuns +1% por nível; vida máxima +5% por nível. Bosses mantêm crescimento de 5% para ataque, defesa e vida.
- Defesa usa mitigação hiperbólica limitada a 75%; todo dano bruto positivo continua causando pelo menos 1 ponto.
- Recalibração de criaturas vivas preserva o nível sorteado e recalcula somente os atributos próprios daquele nível.
- Versão PATCH: 2.39.32 → 2.39.33.

## 2.39.32 — compactar a experiência no perfil

- Separado o cabeçalho do Perfil em nível e pontos disponíveis, com a experiência em uma linha própria.
- Valores de EXP passam a usar abreviações progressivas (K, M, B, T e escalas superiores), mantendo o número completo no texto auxiliar acessível.
- Adicionada barra dourada proporcional à experiência necessária para o próximo nível; os cálculos de progressão permanecem inalterados.
- Versão PATCH: 2.39.31 → 2.39.32.

## 2.39.31 — corrigir ameaça e experiência de monstros de nível superior

- Mantida a arquitetura de atributos dos monstros baseada nos atributos-base do jogador; passivas de waifus não entram nessa referência.
- Monstros abaixo do jogador mantêm 8% dos atributos-base; no mesmo nível, 10%; acima, começam em 12% e crescem 12% multiplicativamente por nível de diferença, com limite de 300%.
- Ataque, vida, defesa, penetração, energia e regenerações usam a mesma proporção. A velocidade de movimento e a velocidade de ataque continuam próprias de cada espécie.
- Removido o orçamento artificial de dano dividido por uma horda hipotética de dez criaturas. O ataque passa a acompanhar a proporção de ameaça, evitando que monstros muito acima do jogador tenham dano inofensivo.
- Bosses preservados em 100% dos atributos-base do jogador.
- EXP de monstros passa a usar o menor valor entre nível da criatura e nível do jogador no multiplicador exponencial. Um monstro de nível 35 derrotado por jogador de nível 8 concede EXP calculada como nível 8, não nível 35.
- Progressão de nível, faixas de spawn, níveis das criaturas, bônus das waifus, habilidades e drops permanecem inalterados.
- Versão PATCH: 2.39.30 → 2.39.31.

## 2.39.30 — corrigir aplicação de passivas das waifus

- Corrigido o efeito executado de Pacto Infernal da Hécathria: agora concede efetivamente 5 de energia por golpe recebido, alinhado ao valor declarado.
- Corrigida a descrição narrativa da Resistência Glacial da Thea para informar a redução de 10 de dano, igual ao valor aplicado.
- Nenhuma outra regra de balanceamento foi alterada.
- Versão PATCH: 2.39.29 → 2.39.30.

## 2.39.29 — ampliar bônus das waifus para acelerar o ritmo do jogo

- Mantida a mecânica atual de escala dos monstros e do combate; o ajuste atua somente nas passivas das cartas waifu.
- Slime: vida máxima +250 (antes +50); defesa permanece +5.
- Orca: regeneração de vida +8/s (antes +2/s) e vida máxima +250 (antes +50).
- Azrathia: velocidade de ataque +25% (antes +8%), vida máxima +200 (antes +50) e defesa permanece +5.
- Globina: penetração +30 (antes +8) e movimento +15% (antes +5%). Yuki: movimento +15% (antes +5%) e defesa permanece +5.
- Diana: ataque +35 (antes +8) e defesa permanece +5. Thea: ataque +35 (antes +8), vida máxima +200 (antes +50) e redução de dano de criaturas de gelo +10 (antes +8).
- Hécathria: energia recebida por golpe +5 (antes +2); dano contra alvos sob o Decreto +35 (antes +15); bônus por eliminação +10, até +50 (antes +5, até +25).
- Bônus de defesa plana permanecem baixos, em +5 por carta. Qualidade e intimidade continuam escalando os valores normalmente. Habilidades ativas, custos, recargas, drops, equipamento e mecânica de monstros não foram alterados.
- Valores de referência: qualidade Plebeia e intimidade nível 1.
- Versão PATCH: 2.39.28 → 2.39.29.

## 2.39.28 — rebalancear passivas das cartas waifu para a escala atual de atributos

- Reduzidos os bônus fixos de vida, defesa, ataque, penetração e regeneração para que três cartas equipadas não concedam vantagem excessiva contra monstros escalados somente pelos atributos-base do jogador.
- Slime: +50 vida e +5 defesa; Orca: +2 regeneração de vida/s e +50 vida; Azrathia: +5 defesa, +8% velocidade de ataque e +50 vida.
- Globina: +8 penetração e +5% movimento; Yuki: +5% movimento e +5 defesa; Diana: +8 ataque e +5 defesa; Thea: redução de 8 contra criaturas de gelo, +8 ataque e +50 vida.
- Passivas condicionais de Hécathria preservadas. Habilidades ativas, custos, recargas, controle, qualidade, progressão de intimidade, drops e equipamentos permanecem inalterados.
- Valores de referência: qualidade Plebeia e intimidade nível 1; qualidade e intimidade continuam escalando pelos sistemas centrais.
- Versão PATCH: 2.39.27 → 2.39.28.

## 2.39.27 — restaurar níveis variados e escalar atributos pela diferença de nível

- Monstros comuns voltam a respeitar os níveis configurados por zona: nível fixo quando `baseLevel` está definido e sorteio entre `minLevel` e `maxLevel` quando há faixa.
- Monstro abaixo do jogador recebe 8% dos atributos-base aplicáveis; no mesmo nível recebe 10%; acima recebe 12%. A regra alcança vida, defesa, penetração, energia e regenerações.
- O ataque dos monstros comuns continua calculado pelo orçamento de dano de 90% da vida do jogador para a referência de dez inimigos, considerando os golpes para eliminar cada alvo e a velocidade de ataque da espécie.
- A recalibração de atributos ao subir de nível ou distribuir pontos preserva o nível sorteado das criaturas vivas e recalcula a proporção correta em relação ao jogador.
- Bosses preservam 100% dos atributos-base para o combate individual 1v1; mitigação, habilidades, passivas, EXP, drops, população e respawn permanecem inalterados.
- Versão PATCH: 2.39.26 → 2.39.27.

## 2.39.26 — equilibrar hordas e Bosses pelos atributos do jogador

- Monstros comuns passam a acompanhar o nível atual do jogador e recebem 10% de sua vida, defesa, penetração, energia e regenerações-base.
- Ataque comum é calculado pelo número de golpes necessários para eliminar um alvo e pelas janelas de ataque dos dez inimigos; o orçamento total teórico da horda corresponde a 90% da vida do jogador. A velocidade de ataque de cada espécie entra no cálculo.
- Bosses passam a usar 100% dos atributos-base do jogador no mesmo nível, para o confronto de referência 1 contra 1; removida a redução de 50% aplicada ao ataque corpo a corpo de Boss.
- Player e monstros passam a usar mitigação proporcional por defesa e penetração, impedindo que a defesa anule completamente ataques menores.
- Monstros já vivos são recalibrados quando o jogador sobe de nível ou altera atributos permanentes, preservando as proporções atuais de vida e energia.
- Habilidades, passivas, experiência, drops, população, respawn, animações e recargas permanecem inalterados.
- Versão PATCH: 2.39.25 → 2.39.26.

## 2.39.25 — balancear EXP de monstros e progressão

- EXP-base dos monstros comuns: Slime 100, Goblin 200, Orc 250, Lobo Invernal 500 e Gigante de Gelo 1.000.
- EXP-base dos Bosses: Sentinela Caído 5.000, Guardião do Pântano 10.000 e Gigante de Gelo Ancião 20.000.
- Recompensa de morte mantém escalonamento ×2 por nível efetivo; o resolver garante piso absoluto de 100 EXP.
- Requisito para avançar do nível N passa a 10.000 × 2^(N−1), substituindo 1.000 × 3^(N−1). As duas curvas dobram por nível para preservar uma proporção de progressão consistente.
- Mantidos níveis de spawn, atributos, drops, recompensas de itens e pontos de atributos por nível.
- Versão PATCH: 2.39.24 → 2.39.25.

## 2.39.24 — corrigir o multiplicador de dano periódico

- Corrigida a aplicação de Poder da Habilidade também no ramo de dano periódico aplicado diretamente a um alvo; a área e o veneno passam a usar o mesmo multiplicador.
- Sincronizadas as descrições narrativas das passivas da Hécathria e da Thea com seus valores efetivos.
- Versão PATCH: 2.39.23 → 2.39.24.

## 2.39.23 — rebalancear habilidades ativas e passivas das waifus

- Recalibrados os danos das oito habilidades ativas para a escala atual do jogador: Slime 300; Globina 180 + 40/s por 3 s; Yuki 260; Diana 380; Thea 420; Azrathia 180 em área; Hécathria 45/s por 8 s. Regeneração Orca passa a curar 90/s por 3 s.
- Rebalanceadas as passivas das oito cartas, incluindo vida, defesa, ataque, penetração, regeneração, proteção, energia e bônus de dano.
- Dano periódico de habilidades passa a receber o multiplicador de Poder da Habilidade, alinhando veneno e dano em área contínuo ao dano direto.
- Preservados custos de energia, recargas, áreas, duração de controle, conjuração, velocidade de projétil, efeitos visuais, drops e progressão de intimidade.
- Valores de referência: qualidade Plebeia, intimidade nível 1 e Poder da Habilidade 1; qualidade e intimidade continuam escalando pelos sistemas centrais.
- Versão PATCH: 2.39.22 → 2.39.23.

## 2.39.22 — reduzir o crescimento de defesa dos monstros comuns

- O crescimento de defesa dos monstros comuns passa de 5% para 1% por nível.
- O crescimento de vida permanece em 5% por nível; o crescimento de ataque comum permanece em 1% por nível.
- Bosses preservam o crescimento de 5% por nível em ataque, defesa e vida.
- Nenhum atributo-base, velocidade, animação, tempo, cooldown, habilidade, spawn, nível, XP ou recompensa foi alterado.
- Versão PATCH: 2.39.21 → 2.39.22.

## 2.39.21 — restaurar dano efetivo dos monstros comuns

- Recalibra o ataque-base: Slime 125, Goblin 135, Lobo Invernal 145, Orc 155 e Gigante de Gelo 175.
- O ataque dos monstros comuns cresce 1% por nível; no nível 35, os ataques-base ficam aproximadamente entre 168 e 235.
- Contra a defesa inicial de 100 do jogador, o dano por acerto no nível 1 varia de 25 (Slime) a 75 (Gigante de Gelo).
- Bosses preservam seus atributos e o crescimento de ataque de 5% por nível.
- Mantidos vida, defesa, velocidades de ataque, animações, tempos, cooldowns, habilidades, spawn, níveis, XP e recompensas.
- Versão PATCH: 2.39.20 → 2.39.21.

## 2.39.20 — reduz o ataque dos monstros comuns para combate em hordas

- Reduz o ataque-base: Slime 102, Goblin 104, Lobo Invernal 106, Orc 108 e Gigante de Gelo 112.
- O ataque dos monstros comuns cresce 0,25% por nível, em vez de 5%; no nível 35, o multiplicador passa de 2,70× para 1,085×.
- Bosses preservam os valores e o crescimento de ataque de 5% por nível.
- Mantidos vida, defesa, velocidades de ataque, tempos, cooldowns, animações, habilidades, spawn e recompensas.
- Versão PATCH: 2.39.19 → 2.39.20.

## 2.39.19 — simplifica e rebalanceia atributos, monstros e Bosses

- Força: +10 ataque e +2 penetração por ponto. Vitalidade: +5 defesa, +50 vida máxima, +2 regeneração de vida e +10 energia máxima. Agilidade: +2 ataque, +0,015 ataque/s e +2% movimento. Poder Interno: +0,2 poder de habilidade e +1 regeneração de energia.
- Recalibra ataque, defesa e vida-base das cinco espécies comuns e dos três Bosses.
- Corrige o alcance de ataque do Goblin de 10 m para 2 m, alinhando-o ao combate corpo a corpo.
- Mantém inalterados tempos de ataque, cooldowns e animações.

## 2.39.18 — remover limite artificial de vida do Boss glacial

- Removida do validador de assets a condição que exigia exatamente 1.000 de vida-base para o Gigante de Gelo Ancião; as verificações de cartas, sprites, transparência, dimensões e quadros permanecem.
- Ajustada a vida-base do Boss para 3.000. No nível 35, o escalonamento vigente de 5% por nível resulta em 8.100 de vida, acima dos 7.020 do Gigante de Gelo comum no mesmo nível.
- Mantidos os atributos de ataque e defesa do Boss, que no nível 35 resultam em 486 de ataque e 148,5 de defesa. Fórmulas de progressão, EXP e atributos do jogador não foram alteradas.
- Versão PATCH: 2.39.17 → 2.39.18.

## 2.39.17 — respeita contrato de vida do Boss glacial (13/12/2026)

- Mantém o Gigante de Gelo Ancião com 1.000 de vida-base, conforme exigência do validador oficial de assets; o escalonamento por nível continua aplicado pelo resolver.

## 2.39.16 — rebalanceia monstros, Bosses e experiência (13/12/2026)

- A EXP de cada monstro passa a dobrar por nível: recompensa-base × 2^(nível−1); o requisito de EXP do jogador permanece inalterado.
- Ilha 1 mantém monstros entre os níveis 1 e 5; Ilha 2 ajusta o Sentinela Caído ao nível 10; Ilha 3 ajusta o Guardião ao nível 20; Ilha 4 ajusta monstros e Gigante de Gelo Ancião ao nível 35.
- Recalibra atributos-base dos monstros e Bosses para a escala do jogador (100 de ataque e 100 de defesa no nível 1), corrigindo valores que estavam próximos de 1 e não representavam combate funcional.
- Mantém os ganhos atuais dos quatro atributos do jogador e os 3 pontos por nível; não altera a fórmula de EXP necessária para subir de nível.
- Ilha 5 permanece fora do catálogo; nenhum conteúdo futuro foi criado.

## 2.39.15 — reinicia os saves de todos os jogadores (12/12/2026)

- Na primeira abertura desta versão, remove o save principal, backups e arquivos de recuperação associados à chave de persistência do jogo no armazenamento local do dispositivo.
- Cria um save vazio no schema 3 e grava um marcador para impedir que o reset seja repetido nas próximas inicializações.
- O reset é executado no carregamento inicial, inclusive quando o save antigo está corrompido; o progresso anterior não é preservado em backup.
- Incrementa a versão PATCH: 2.39.14 → 2.39.15.

## 2.39.14 — reajusta os atributos iniciais e a progressão de nível (11/12/2026)

- Define no nível 1: 1.000 de vida, 100 de energia, 100 de ataque, 100 de defesa, 0 de penetração e 10 de regeneração de vida; os quatro atributos distribuíveis permanecem em zero.
- Mantém velocidade-base de ataque em 1,00 ataque/s e apresenta o movimento real como 2,93 m/s (220 unidades/s ÷ 75 unidades por metro).
- Define a experiência necessária por nível como 1.000 × 3^(nível − 1): 1.000, 3.000, 9.000, 27.000…
- Ajusta a recompensa-base do Slime para 100 EXP no nível 1; a regra existente de multiplicação pelo nível do monstro permanece.
- Migra saves do schema 1 para 2, preservando a proporção de vida atual ao alterar a vida máxima-base; o backup anterior é mantido pelo SaveManager.
- Incrementa a versão PATCH: 2.39.13 → 2.39.14.

## 2.39.13 — unifica a progressão de intimidade (11/12/2026)

- Centraliza o crescimento de todas as habilidades ativas e passivas em cinco categorias: dano, cura, atributos, controle e proteção.
- Dano e cura diretos ou contínuos recebem +5% do valor-base por nível; controle recebe +2% da duração-base; proteção aumenta a redução de dano em +5% do valor-base por nível.
- Atributos usam incrementos únicos por status: ataque +0,5; defesa +0,5; penetração +0,5; velocidade de ataque +1 p.p.; movimento +0,5 p.p.; vida máxima +5; energia máxima +1; regenerações +0,1; tenacidade +0,5 por nível.
- Qualidade multiplica somente o valor inicial; o crescimento da intimidade é independente da qualidade.
- Remove coeficientes individuais de intimidade das cartas e atualiza a Casa para mostrar base, bônus acumulado e regra aplicada aos efeitos reais.
- Incrementa a versão PATCH: 2.39.12 → 2.39.13.

## 2.39.12 — uso imediato e contínuo de presentes (10/12/2026)

- Um toque no presente consome uma unidade imediatamente; não é mais necessário selecionar e tocar novamente.
- Manter o dedo pressionado usa uma unidade imediatamente e repete o consumo enquanto o toque permanecer pressionado; soltar interrompe a repetição.
- Atualiza a quantidade e o progresso de intimidade durante o uso contínuo e encerra a repetição quando o estoque termina.
- Incrementa a versão PATCH: 2.39.11 → 2.39.12.

## 2.39.11 — uso de presentes diretamente no item (10/12/2026)

- Remove o botão e a descrição separados que ficavam fora da lista de presentes.
- O primeiro toque seleciona o presente e exibe USAR sobre o próprio item; um segundo toque no mesmo item consome uma unidade e concede a intimidade correspondente.
- Tocar em outro presente apenas muda a seleção. Itens sem quantidade disponível ficam desabilitados.
- Incrementa a versão PATCH: 2.39.10 → 2.39.11.

## 2.39.10 — reorganiza o painel de intimidade (10/12/2026)

- Reorganiza a Casa → Intimidade em três áreas: carta e progresso no topo, bônus e efeitos passivos no centro e presentes na parte inferior.
- Exibe valores-base, bônus acumulado por nível e detalhes de efeitos usando somente dados reais da carta; efeitos sem progressão são identificados como fixos.
- Presentes passam a ser selecionados por toque; descrição e botão USAR só aparecem após a seleção. Nomes e quantidades ficam compactos.
- Ajusta hierarquia tipográfica, rolagem interna e apresentação responsiva do painel.
- Incrementa a versão PATCH: 2.39.9 → 2.39.10.

## 2.39.9 — integra o Colar de Diamantes e completa os drops de Rosa (10/12/2026)

- Cadastra o Colar de Diamantes como presente empilhável, com arte WebP já versionada, concedendo 10 EXP de intimidade por uso.
- Todo Boss derrotado concede obrigatoriamente um Colar de Diamantes (100%), armazenado no inventário persistente.
- A Casa apresenta Rosa e Colar de Diamantes como presentes independentes, com arte, quantidade, EXP concedida e botão de uso.
- Completa as tabelas de drop de Rosa para Orc, Goblin, Lobo Invernal e Gigante de Gelo, com 30% de chance por morte; Slime mantém os 30% existentes.
- Incrementa a versão PATCH: 2.39.8 → 2.39.9.

## 2.39.8 — organiza assets de itens e refina inventário e presentes (10/12/2026)

- Move e renomeia os dois WebP enviados para `public/assets/items/rose.webp` e `public/assets/items/diamond-necklace.webp`, preservando os blobs originais.
- Registra a arte da rosa no catálogo e usa a mesma imagem no inventário e na tela de intimidade.
- Substitui o arranjo flexível do inventário por uma grade responsiva com área 2:3 calculada para cada pilha e quantidade em selo sobreposto.
- Remove a caixa retangular ao redor da seção de presentes da intimidade.
- Preserva o fluxo de drop, armazenamento, persistência, consumo e ganho de experiência.
- Adiciona validação de formato, proporção, tamanho e referências dos assets de itens ao prebuild.
- Incrementa a versão PATCH: 2.39.7 → 2.39.8.

## 2.39.7 — conecta o carregamento sob demanda da Skin 2 (10/12/2026)

- Conecta `loadPlayerSpriteSkin()` ao `SkinManager`: ao ativar ou restaurar a transformação da Donzela Slime, os atlas e metadados da Skin 2 são carregados sob demanda.
- Mantém a sincronização pendente existente: assim que o carregamento termina e os assets são registrados, a próxima reconciliação aplica a aparência e confirma o estado da habilidade.
- Preserva a Skin Original como padrão e não altera animações, escalas, combate ou regras da habilidade.
- Incrementa a versão PATCH: 2.39.6 → 2.39.7.

## 2.39.6 — ancora níveis e HUD no limite visível dos sprites (09/12/2026)

- Corrige a causa do espaçamento excessivo: os rótulos não usam mais o topo geométrico do quadro, que inclui áreas transparentes. A posição considera o primeiro pixel visível da arte.
- O limite superior é calculado a partir dos quadros reais da textura, usando a menor margem transparente encontrada em toda a animação; assim, o texto não oscila entre frames.
- A medição é armazenada em cache por textura e refeita quando o renderer troca de textura/direção.
- Monstros mantêm fonte 48 px, cor creme e distância de 12 unidades após o limite visível. Bosses mantêm nome e nível vermelhos, com a barra de vida abaixo do texto e ambos próximos à arte.
- Não altera escala, origem, colisão, XP, níveis, atributos, spawn ou balanceamento.
- Incrementa a versão PATCH: 2.39.5 → 2.39.6.

## 2.39.5 — unifica o posicionamento e a identificação visual de monstros e Bosses (09/12/2026)

- Monstros comuns mantêm o nível acima do sprite com tipografia de 48 px e cor creme; o espaçamento passa a ser uniforme em 12 unidades de mundo e calculado pela altura efetivamente renderizada do sprite e sua origem.
- Bosses passam a usar um único texto centralizado para nome, separador e nível, todo em vermelho, eliminando composição por múltiplos objetos e diferenças de largura/alinhamento.
- O HUD dos Bosses e os níveis dos monstros usam a altura efetiva exibida do sprite, respeitando escala, origem e variações entre espécies.
- Adiciona cobertura de regressão para estilo, posição e apresentação dos rótulos dos monstros e dos três Bosses.
- Não altera níveis, XP, atributos, spawn ou balanceamento.
- Incrementa a versão PATCH: 2.39.4 → 2.39.5.

## 2.39.4 — corrige a apresentação dos níveis de monstros e Bosses (09/12/2026)

- Monstros mantêm o número ampliado em 48 px, restauram a cor creme original e aproximam o rótulo do topo do sprite.
- Bosses voltam a exibir nome, separador e nível em uma única linha visual; o nome mantém a cor original e somente o número do nível fica vermelho.
- Separa os elementos de texto do Boss para aplicar cor apenas ao número sem converter objetos em texto literal.
- Não altera níveis, XP, atributos, spawn ou balanceamento.
- Incrementa a versão PATCH: 2.39.3 → 2.39.4.

## 2.39.3 — ajusta a apresentação dos níveis no mapa (09/12/2026)

- Remove o prefixo `Nv.` dos níveis de monstros e Bosses.
- Mantém o tamanho atual do nível dos Bosses e aplica vermelho vivo somente ao número, preservando a cor do nome.
- Duplica o tamanho do número dos monstros comuns de 24 px para 48 px e aplica vermelho vivo.
- Não altera níveis, XP, atributos, spawn ou balanceamento.
- Incrementa a versão PATCH: 2.39.2 → 2.39.3.

## 2.39.2 — exibe níveis de monstros e Bosses no mapa (09/12/2026)

- Monstros exibem o nível acima do sprite, acompanhando o movimento e a visibilidade da câmera.
- Bosses exibem o nível ao lado do nome já existente, mantendo a barra de vida e o posicionamento do HUD.
- Rótulos acompanham o ciclo de vida e o reaproveitamento dos renderizadores; nenhuma regra de XP, nível, atributos, spawn ou balanceamento foi alterada.
- Incrementa a versão PATCH: 2.39.1 → 2.39.2.

## 2.39.1 — preenche XP-base e níveis de todos os monstros e Bosses (09/12/2026)

- Define XP-base para Lobo Invernal (120) e Gigante de Gelo (300), eliminando recompensas zeradas no catálogo de espécies.
- Define XP-base para Sentinela Caído (300), Guardião do Pântano (700) e Gigante de Gelo Ancião (1.200).
- Define níveis-base/mínimos dos encontros: Sentinela 15, Guardião 25 e Gigante Ancião 40; todos escalam acima da base conforme o jogador, sem teto artificial.
- Mantém os XP-base existentes de Slime (25), Orc (45) e Goblin (45), e as faixas das zonas de spawn das ilhas.
- Incrementa a versão PATCH: 2.39.0 → 2.39.1.

## 2.39.0 — implementa níveis dinâmicos de monstros e XP proporcional (09/12/2026)

- Cada aparição recebe nível individual ao nascer, com faixa configurada por zona e ajuste de 25% baseado no nível atual do jogador.
- Ilha 1 usa níveis 1–5; Ilha 3 usa 10–20; Ilha 4 começa no nível 20 e escala sem limite máximo. O Sentinela Caído da Ilha 2 começa no nível 15 e escala para cima.
- Vida máxima, ataque e defesa crescem 5% por nível acima do nível 1; a recompensa de morte é calculada como XP-base da espécie multiplicado pelo nível efetivo.
- XP de Boss passa pelo sistema de progressão. Valores-base ausentes permanecem zero; níveis dos Bosses das Ilhas 3 e 4 ficam pendentes de definição.
- Incrementa a versão MINOR: 2.38.4 → 2.39.0.

## 2.38.4 — unifica a estrutura de efeitos das habilidades (09/12/2026)

- Corrige o registro e a remoção de múltiplos modificadores de dano por passiva, sem duplicação ao reconciliar equipamento.
- Converte Azrathia, Slime, Globina, Orca e Thea para efeitos genéricos declarados no catálogo; remove executores específicos substituídos.
- Centraliza o escalonamento por qualidade nos tipos de efeito e nas listas aninhadas. O veneno da Globina passa a escalar com a qualidade; é a única mudança intencional de comportamento.
- Gera descrições operacionais pelo `DescriptionBuilder`, valida os efeitos no catálogo e no prebuild e move o registro das quatro animações para `SceneAbilityVfxAdapter`.
- Encaminha `damageType` ao pipeline também para dano de monstros e Bosses; BossManager herda a assinatura de MonsterManager.
- Incrementa a versão PATCH: 2.38.3 → 2.38.4. Testes foram ignorados conforme solicitação.

## 2.38.3 — corrige a documentação do sistema de habilidades e combate (09/12/2026)

- Atualiza o estado do projeto para refletir as oito waifus e seus efeitos atuais.
- Corrige descrições antigas de Hécathria, Thea e da arquitetura de ativação automática/manual.
- Registra a separação de responsabilidades entre `AbilityRuntime`, `DamagePipeline`, `StatusSystem` e `EffectRuntime`.
- Não altera código de gameplay nem valores de balanceamento.
- Incrementa a versão PATCH: 2.38.2 → 2.38.3.

## 2.38.2 — corrige caracterização das habilidades e remove parâmetro obsoleto (09/12/2026)

- Atualiza a caracterização das habilidades para as oito waifus cadastradas, incluindo Yuki, Diana e Thea.
- Remove `allowDormant`, parâmetro sem efeito, do encaminhamento de dano e da assinatura do MonsterManager.
- Preserva os cálculos de dano, os parâmetros de habilidades e o comportamento de monstros fora da simulação ativa.
- Incrementa a versão PATCH: 2.38.1 → 2.38.2.

## 2.38.1 — amplia o Pilar de Gelo e adiciona seu ícone (09/12/2026)

- Aumenta em 50% a largura e a altura da animação do Pilar de Gelo: 330 × 390 unidades.
- Cria o ícone vetorial azul-glacial do Pilar de Gelo e o associa ao slot de habilidade da Thea.
- Mantém dano, tempo de conjuração, recarga, custo e passivas sem alteração.
- Incrementa a versão PATCH: 2.38.0 → 2.38.1.

## 2.38.0 — integra as habilidades da Thea (09/12/2026)

- Adiciona Pilar de Gelo: 24 de dano a um único alvo, reutiliza os 14 quadros do ataque do Boss Gigante de Gelo Ancião e surge aos pés do alvo; recarga de 12 s e custo de 18 de energia.
- Adiciona Resistência Glacial: reduz em 3 o dano recebido de Lobo Invernal, Gigante de Gelo e Gigante de Gelo Ancião; o dano mínimo permanece em 1.
- Adiciona Força Glacial (+4 de ataque) e Vitalidade Invernal (+50 de vida máxima).
- Mantém a Thea como waifu Rara e preserva seu drop existente.
- Incrementa a versão MINOR: 2.37.1 → 2.38.0.

## 2.37.1 — ajusta o texto das descrições de Yuki e Diana (09/12/2026)

- Remove referências à protagonista e sugestões de história pregressa das descrições de Yuki e Diana.
- Reescreve as descrições das habilidades e passivas para apresentar diretamente seus efeitos, sem narrador ou destinatário.
- Mantém habilidades, valores, raridades, efeitos e balanceamento sem alteração.
- Incrementa a versão PATCH: 2.37.0 → 2.37.1.

## 2.37.0 — integra as habilidades da Diana ao combate (09/12/2026)

- Adiciona Golpe Esmagador: 20 de dano a um alvo, sem custo de energia e com recarga de 10 segundos.
- Adiciona Força Colossal (+5 de ataque) e Pele Resistente (+4 de defesa), com escalonamento normal pela qualidade da carta.
- Mantém Diana como waifu Incomum obtida pelo drop do Gigante de Gelo; não altera chance, origem ou tabela de drops.
- Incrementa a versão MINOR: 2.36.0 → 2.37.0.

## 2.36.0 — integra as habilidades da Yuki ao combate (09/12/2026)

- Adiciona Mordida Congelante: 12 de dano, redução de 25% da velocidade do alvo por 2 segundos, custo de 12 de energia e recarga de 10 segundos.
- Adiciona Instinto Invernal (+5% de velocidade de movimento) e Pelagem Espessa (+3 de defesa), com escalonamento normal pela qualidade da carta.
- Integra a lentidão ao sistema de status existente, respeitando resistência a controle e restaurando a velocidade ao expirar, ser substituída ou removida ao desequipar a carta.
- Incrementa a versão MINOR: 2.35.136 → 2.36.0.

## 2.35.136 — integra Yuki, Diana e Thea ao catálogo e aos drops (09/12/2026)

- Cadastra Yuki como Comum, Diana como Incomum e Thea como Raro, usando as três artes WebP já presentes em `public/assets/cards/waifus/`.
- Integra Yuki à tabela do Lobo Invernal, Diana à tabela do Gigante de Gelo e Thea à tabela do Boss Gigante de Gelo Ancião.
- Aplica a chance padrão existente de 20% para cada carta; mantém o sorteio de qualidade individual já utilizado pelo sistema.
- As três cartas passam a aparecer automaticamente na categoria Waifus do Bestiário por meio do catálogo compartilhado. Habilidades, passivas, funções e descrições não foram inventadas; serão definidas posteriormente.
- Incrementa a versão PATCH: 2.35.135 → 2.35.136.

## 2.35.135 — amplia a colisão física dos pinheiros nevados (09/12/2026)

- Amplia a área bloqueada dos quatro pinheiros para cobrir a maior parte da projeção visual: a elipse passa a ocupar 96% da altura visual em largura e 84% em altura, ancorada na base.
- Mantém posições, escala, assets, colisões dos demais objetos e poços caminháveis sem alteração.
- Atualiza a versão do layout para invalidar o cache de navegação.
- Incrementa a versão PATCH: 2.35.134 → 2.35.135.

## 2.35.134 — corrige a colisão dos pinheiros nevados da Ilha Glacial (09/12/2026)

- Ajusta exclusivamente a geometria física dos quatro pinheiros nevados, dimensionando a elipse pela largura e profundidade da base visual do asset, em vez de usar a pequena área anterior.
- Mantém âncoras, posições, alturas visuais, caminhos dos assets, arbustos, cristais, troncos, rochas, poços e demais estruturas sem alteração.
- Atualiza a versão do layout da Ilha Glacial para invalidar o cache de navegação anterior.
- Incrementa a versão PATCH: 2.35.133 → 2.35.134.

## 2.35.133 — corrige a geometria das colisões dos arbustos da Ilha Glacial (09/12/2026)

- Substitui a colisão concentrada na base por uma elipse alinhada à área visual completa de cada arbusto, usando a altura real de exibição como referência.
- Remove o multiplicador implícito de 1,5 das colisões da Ilha Glacial e declara explicitamente os raios finais das demais estruturas, preservando suas áreas físicas anteriores.
- Torna o tipo elíptico explícito no registro dos obstáculos e rejeita tipos de colisão desconhecidos.
- Remove o aumento global temporário do raio do jogador; a colisão passa a depender da geometria correta dos objetos.
- Adiciona regressão que verifica o registro dos 24 obstáculos, a cobertura dos cinco arbustos e a ausência de colisão nos poços de gelo.
- Atualiza a versão do layout da Ilha Glacial para invalidar o cache de navegação anterior.
- Incrementa a versão PATCH: 2.35.132 → 2.35.133.

## 2.35.132 — impede o jogador de atravessar os arbustos da Ilha Glacial (08/12/2026)

- Amplia as áreas físicas dos cinco arbustos secos para cobrir melhor sua base visual.
- Aumenta o raio de ocupação do jogador de 10 para 24 unidades, aplicando a mesma margem no caminho calculado e no deslocamento por quadro.
- Mantém os poços de gelo sem colisão e caminháveis.
- Atualiza a versão do layout da Ilha Glacial para invalidar o cache de navegação anterior.
- Incrementa a versão PATCH: 2.35.131 → 2.35.132.

## 2.35.131 — corrige as colisões das estruturas da Ilha Glacial (08/12/2026)

- Amplia em 50% as áreas de bloqueio das estruturas já configuradas, para que o personagem não atravesse suas bases.
- Adiciona colisões aos cinco arbustos secos, que não possuíam obstáculos de navegação.
- Mantém os cinco poços de gelo como decoração de chão sem colisão, permitindo caminhar sobre eles.
- Atualiza a versão do layout da Ilha Glacial para invalidar o cache de navegação anterior.
- Incrementa a versão PATCH: 2.35.130 → 2.35.131.

## 2.35.130 — corrige a renderização e o recebimento de dano do Lobo Invernal (08/12/2026)

- Inicializa sprites de animações com arquivos direcionais usando a textura correspondente à orientação atual, em vez de procurar uma chave genérica inexistente.
- O Lobo Invernal volta a criar e exibir o sprite; a escala visual configurada de 3× passa a ser aplicada normalmente, inclusive ao reutilizar renderers.
- A aplicação de dano deixa de depender do modo de atividade da IA: monstros vivos continuam recebendo dano durante transições para dormant. O modo dormant continua controlando movimento e seleção de alvos.
- Incrementa a versão PATCH: 2.35.129 → 2.35.130.

## 2.35.129 — corrige inicialização da Ilha Glacial e retomada de viagens (08/12/2026)

- Remove a posição vazia introduzida entre as zonas de spawn do Gigante de Gelo e do Lobo Invernal. O MonsterSpawner volta a percorrer duas zonas válidas sem acessar `undefined` durante a criação do MonsterManager.
- Restaura a seleção da ilha salva/selecionada na transição; novos jogos continuam iniciando na Ilha 1 como fallback.
- Mantém o ponto de entrada configurado de cada ilha e a posição individual salva do jogador.
- Incrementa a versão PATCH: 2.35.128 → 2.35.129.

## 2.35.128 — inicia o jogador na primeira ilha (08/12/2026)

- Define a Floresta dos Novatos (Ilha 1) como destino de inicialização, evitando a etapa de preparação de entrada da Ilha Glacial.
- Atualiza o destino atual salvo para a Ilha 1 sem apagar o restante do progresso; as viagens entre ilhas continuam disponíveis durante a sessão.
- Incrementa a versão PATCH: 2.35.127 → 2.35.128.

## 2.35.127 — unifica o carregamento dos assets da HUD (08/12/2026)

- Move os assets de menu e moldura da HUD para a fila principal do Preload, com o restante dos recursos essenciais do jogo.
- Remove o carregador independente da cena GameUI, que era iniciado depois da montagem do mundo e deixava a tela estacionada em 99% enquanto aguardava a criação da HUD.
- O Preload agora verifica falhas de recursos obrigatórios antes de avançar e apresenta erro específico em vez de deixar a inicialização incompleta sem diagnóstico.
- Incrementa a versão PATCH: 2.35.126 → 2.35.127.

## 2.35.126 — amplia o Lobo Invernal e espalha os Gigantes de Gelo (08/12/2026)

- Triplica a escala visual do Lobo Invernal de 1× para 3×, preservando o ponto de apoio e os dados de colisão.
- Substitui as oito zonas fixas do Gigante de Gelo por uma área ampla única; cada surgimento sorteia posição caminhável em toda a Ilha Glacial.
- Preserva o limite anterior de 40 Gigantes de Gelo e o intervalo de respawn de 15 segundos, sem alterar os atributos nem as animações da espécie.
- Incrementa a versão PATCH: 2.35.125 → 2.35.126.

## 2.35.125 — corrige ancoragem e distribuição do Lobo Invernal (07/12/2026)

- Ajusta o ponto de origem vertical do sprite para alinhar os pés do Lobo Invernal à coordenada do chão, removendo o efeito de flutuação causado pelo pivô genérico.
- Substitui seis zonas fixas por uma única área ampla de distribuição aleatória, com posições verificadas pela navegação da Ilha Glacial.
- Mantém a população máxima em 30 Lobos Invernais e o respawn de 1 segundo, sem alterar as zonas do Gigante de Gelo.
- Incrementa a versão PATCH: 2.35.124 → 2.35.125.

## 2.35.124 — integra o Lobo Invernal à Ilha Glacial (07/12/2026)

- Cadastra o Lobo Invernal como monstro comum, com atributos próprios e comportamento de combate corpo a corpo padrão.
- Integra as 12 folhas WebP enviadas: parado, corrida e Frost Lunge, cada estado com quatro direções e 11 quadros de 128 × 128 px.
- Adiciona seis zonas de surgimento na Ilha 4, com cinco lobos por zona (limite de 30 da espécie) e respawn de 1 segundo.
- Mantém XP e drops zerados/vazios e não inclui carta nem entrada visual no Bestiário; essa etapa fica para quando a arte original for enviada.
- Incrementa a versão PATCH: 2.35.123 → 2.35.124.

## 2.35.123 — prepara as pastas de assets do Lobo de Gelo (07/12/2026)

- Cria pastas separadas para os sprites de gameplay e a futura carta do Lobo de Gelo, com instruções para os arquivos.
- Não cadastra a espécie, não habilita animações e não adiciona o mob à Ilha 4.
- Versão PATCH: 2.35.122 → 2.35.123.

## 2.35.122 — remove a decoração animada de esqueleto da Ilha Glacial (07/12/2026)

- Remove a instância rejeitada do mapa, suas referências de carregamento/animação e o arquivo `attack3.png`, que deixou de ter uso.
- Restaura o gerenciador de estruturas, o carregador, a configuração, o layout e o validador ao estado anterior à inclusão; a Ilha 4 volta a 29 instâncias de nove assets decorativos.
- Versão PATCH: 2.35.121 → 2.35.122.

## 2.35.121 — corrige a separação da nova estrutura no layout glacial (07/12/2026)

- Corrige a separação entre a última estrutura existente e a nova instância animada no array do layout.
- Versão PATCH: 2.35.120 → 2.35.121.

## 2.35.120 — posiciona a estrutura animada no layout da Ilha Glacial (07/12/2026)

- Inclui a instância decorativa animada no layout da Ilha 4, completando o cadastro de 30 estruturas e dez assets e alinhando-o ao validador.
- Versão PATCH: 2.35.119 → 2.35.120.

## 2.35.119 — sincroniza a contagem da decoração da Ilha Glacial na arquitetura (07/12/2026)

- Corrige a documentação arquitetural para registrar as 30 instâncias e dez assets decorativos após a integração do esqueleto animado.
- Versão PATCH: 2.35.118 → 2.35.119.

## 2.35.118 — integra decoração animada de esqueleto na Ilha Glacial (07/12/2026)

- Registra `attack3.png` como spritesheet decorativa de nove quadros (128 × 128) e a reproduz em loop no mapa da Ilha 4.
- Estende o carregador e o gerenciador de estruturas para carregar, exibir e liberar spritesheets decorativas sem transformá-las em entidades de combate.
- Adiciona a estrutura animada ao layout da Ilha Glacial e amplia o validador para conferir dimensões, FPS e transparência do PNG.
- Versão PATCH: 2.35.117 → 2.35.118.

## 2.35.117 — substitui a carta do Boss Gigante de Gelo Ancião (07/12/2026)

- Atualiza o Bestiário para usar a carta enviada com o nome correto `gigante_de_gelo_anciao.webp`.
- Remove do repositório a carta antiga `golem_gelo_anciao.webp`, mantendo intacto o novo arquivo WebP enviado.
- Mantém a validação de formato WebP e limite máximo de 1 MiB para a carta.
- Versão PATCH: 2.35.116 → 2.35.117.

## 2.35.116 — integra a carta do Boss Gigante de Gelo Ancião (07/12/2026)

- Vincula a arte WebP existente em `assets/cards/bosses/golem_gelo_anciao.webp` ao catálogo do Gigante de Gelo Ancião, fazendo a carta aparecer na galeria de Bosses do Bestiário.
- Amplia o validador de Bosses para conferir a existência, o formato WebP e o limite de tamanho da carta.
- Preserva o arquivo original e o nome oficial do Boss no catálogo.
- Versão PATCH: 2.35.115 → 2.35.116.

## 2.35.115 — aproxima o nome e a barra de vida do Gigante de Gelo Ancião (07/12/2026)

- Reduz o afastamento vertical do nome do Boss de 56 para 24 unidades e da barra de vida de 40 para 8 unidades, mantendo o espaçamento entre os elementos.
- Mantém o HUD ancorado ao limite superior calculado do sprite e acompanhando o Boss durante o movimento.
- Preserva escala visual, dimensões da barra, colisão e comportamento de combate.
- Versão PATCH: 2.35.114 → 2.35.115.

## 2.35.114 — remove aviso redundante de validação Android (05/12/2026)

- Ajusta as regras de comunicação para não repetir em relatórios a ressalva genérica de que o agente não realizou validação Android.
- Orienta mencionar verificações em dispositivo somente quando houver uma etapa concreta necessária, pedido explícito ou resultado informado pelo usuário.
- Remove a validação Android como item obrigatório do encerramento de toda tarefa.
- Versão PATCH: 2.35.113 → 2.35.114.

## 2.35.113 — Reconstrói as regras normativas do agente (05/12/2026)

- Reconstrói `agente.md` a partir do documento normativo anterior, preservando suas regras técnicas e operacionais não revogadas e incorporando as novas determinações do autor.
- Define expressamente a autoridade do autor, preservação de regras não revogadas, sugestões sem implementação não autorizada e acompanhamento do deploy até o sinal verde do SHA correto.
- Sincroniza `package.json` e os dois campos de versão raiz do `package-lock.json`.
- Versão PATCH: 2.35.112 → 2.35.113.

## 2.35.112 — Renomeia o monstro comum e atualiza sua carta (05/12/2026)

- Renomeia a espécie comum Golem de Gelo para Gigante de Gelo, preservando o ID técnico `ice-golem`, as animações, zonas de spawn e o Boss Gigante de Gelo Ancião.
- Atualiza a carta do Bestiário para `gigante_de_gelo.webp` e remove a carta antiga `golen_de_gelo.webp`.
- Atualiza as referências correntes na documentação da espécie e da Ilha Glacial.
- Versão PATCH: 2.35.111 → 2.35.112.

## 2.35.111 — Amplia a aquisição automática de alvos do jogador (05/12/2026)

- Aumenta a detecção automática de alvos de 5 m (375 unidades) para 10 m (750 unidades).
- Mantém o alcance de ataque do jogador em 2 m (150 unidades) e a perseguição dos monstros em 20 m (1.500 unidades).
- Versão PATCH: 2.35.110 → 2.35.111.

## 2.35.110 — Define velocidades-base de monstros e Bosses (05/12/2026)

- Define velocidade-base de 180 u/s para monstros comuns e 200 u/s para Bosses.
- Preserva os multiplicadores `movementSpeed` individuais; a velocidade efetiva continua sendo `speed × movementSpeed`.
- Versão PATCH: 2.35.109 → 2.35.110.

## 2.35.109 — Corrige erro de sintaxe no registro das animações de monstros (05/12/2026)

- Restaura as vírgulas ausentes nos objetos de configuração das animações direcionais e 4-way dos monstros, corrigindo a falha de parsing que interrompia o build.
- Preserva o multiplicador de 1,5× do FPS e a ampliação visual 2× do Gigante de Gelo Ancião introduzidos na versão anterior.
- Versão PATCH: 2.35.108 → 2.35.109.

## 2.35.108 — Amplia o Gigante de Gelo Ancião e acelera as animações (05/12/2026)

- Duplica a escala visual do Gigante de Gelo Ancião, incluindo a sombra e o espaço calculado para o HUD, sem alterar sua colisão.
- Aplica multiplicador global de 1,5× ao FPS de todas as animações de sprites registradas: protagonista (ambas as skins), monstros, Bosses, efeitos animados de habilidades e portais.
- Ajusta a duração efetiva de ataques e mortes animados para acompanhar o novo FPS, sem acelerar estados estáticos nem alterar cooldowns de combate.
- Versão PATCH: 2.35.107 → 2.35.108.

## 2.35.107 — Corrige a escala dos spritesheets do Golem de Gelo (05/12/2026)

- Calcula a caixa visual pelos quadros declarados (128 × 128), não pelo frame base do atlas inteiro.
- Aplica diretamente a escala de mundo configurada aos spritesheets durante a troca de textura/animação, evitando reduzir o Golem ao tamanho do atlas inteiro.
- Mantém a normalização existente para estados carregados como imagens estáticas.
- Versão PATCH: 2.35.106 → 2.35.107.

## 2.35.106 — Alinha o HUD do Boss ao sprite (05/12/2026)

- Remove os deslocamentos fixos do nome e da barra de vida do Boss.
- Calcula as posições a partir do limite superior real do quadro renderizado e mantém o HUD ancorado ao personagem durante o movimento e a reinicialização do renderer.
- Versão PATCH: 2.35.105 → 2.35.106.

## 2.35.105 — Corrige a sintaxe do workflow de publicação (05/12/2026)

- Remove a chave `if` duplicada da etapa de testes do job de validação; a condição `if: false` permanece, mantendo os testes pausados conforme solicitado.
- Preserva o job de build, os validadores de assets/sprites, a geração do artefato e a publicação no GitHub Pages.
- Incrementa a versão PATCH: 2.35.104 → 2.35.105.

## 2.35.104 — Refaz as animações direcionais do Golem de Gelo (05/12/2026)

- Substitui a configuração antiga de quatro direções por quatro spritesheets independentes: repouso, caminhada, combate e morte.
- Cada folha usa 8 colunas × 8 linhas, quadros de 128 × 128 px, canal alfa e mapeamento explícito sul, sudeste, leste, nordeste, norte, noroeste, oeste e sudoeste.
- O renderer resolve oito setores direcionais quando o atlas oferece diagonais e mantém fallback cardinal para Orc e Goblin.
- O loader configura margem/espaçamento explicitamente; o validador confere dimensões, quantidade/índices de direções e transparência declarada.
- Preserva o tamanho visual do Golem ao ajustar a escala para a metade da dimensão dos novos quadros.
- Versão PATCH: 2.35.103 → 2.35.104.

## 2.35.102 — Corrige o caminho da carta Slime no teste do Bestiário (05/12/2026)

- Atualiza a expectativa do teste para `assets/cards/monsters/slime/slime.webp`, formato usado pelo catálogo ativo.
- Versão PATCH: 2.35.101 → 2.35.102.

## 2.35.101 — Sincroniza os testes do Bestiário com as cartas finais (05/12/2026)

- Corrige a ordem esperada das quatro espécies no catálogo do Bestiário.
- Ajusta a regressão visual para confirmar que cartas de monstros não recebem nomes HTML sobrepostos ou duplicados; o nome permanece incorporado à arte original.
- Versão PATCH: 2.35.100 → 2.35.101.

## 2.35.100 — Corrige A* em cantos bloqueados e escala do Sentinela (05/12/2026)

- Corrige a busca da célula inicial do A*: o ajuste local do ponto de partida não pode escolher uma célula diagonal atravessando dois bloqueios ortogonais. O destino mantém busca ampliada para encontrar a posição caminhável mais próxima.
- Restaura a escala 6× do Sentinela Caído, conforme a definição aprovada na versão 2.30.14; a fórmula anterior aplicava 12× por engano.
- Atualiza a suíte para os quatro monstros, três Bosses, cinco waifus e onze status derivados atuais; corrige fixtures e expectativas que ficaram desatualizados após as integrações.
- Versão PATCH: 2.35.99 → 2.35.100.

## 2.35.99 — Corrige perseguição, poços de gelo e desbloqueio de áudio (05/12/2026)

- Remove o vínculo entre zona de spawn e limite de movimento dos monstros em perseguição; o alcance de IA passa a ser o único limite de aquisição e perseguição. Corrige o Golem de Gelo sem alterar velocidade ou balanceamento.
- Converte os cinco poços de gelo da Ilha 4 em decoração de chão: sem colisão e com profundidade fixa abaixo de atores e estruturas.
- Substitui o desbloqueio manual de AudioContext pelo evento nativo `UNLOCKED` do Phaser; ambiente e loops aguardam a liberação do Sound Manager antes de iniciar.
- Corrige testes desatualizados de raios de IA e catálogo de ilhas; adiciona cobertura de perseguição real do Golem, colisões/camada da Ilha 4 e áudio bloqueado.
- O workflow de push executa testes Node, Playwright e build antes da publicação.
- Versão PATCH: 2.35.98 → 2.35.99.

## 2.35.98 — Corrige os caminhos do validador de sprites (05/12/2026)

- Corrige as expressões de caminho do validador para usar o prefixo literal assets/monsters/, evitando erro de sintaxe no Node.
- Mantém a validação de estados staticFrame, da spritesheet de origem, dimensões, quantidade de quadros e linhas direcionais.
- Versão PATCH: 2.35.97 → 2.35.98.

## 2.35.97 — Valida repouso estático derivado de spritesheet (05/12/2026)

- Corrige o prebuild: o validador de monstros agora reconhece estados staticFrame que reutilizam a textura de outro estado, sem exigir um caminho de imagem próprio.
- Confere se existe spritesheet de origem com a mesma chave, se a quantidade de quadros coincide e se cada linha direcional está dentro da altura declarada.
- Em pacotes comuns sem caminho, apresenta erro explícito com a espécie e o estado, em vez de falhar ao acessar replace de undefined.
- Mantém a validação integral dos arquivos e dimensões dos spritesheets reais.
- Versão PATCH: 2.35.96 → 2.35.97.

## 2.35.96 — Corrige direções do Golem e reduz perseguição automática do jogador (05/12/2026)

- Corrige o mapeamento das linhas cardinais do Golem de Gelo em caminhada, combate e morte: sul 0, leste 2, norte 4 e oeste 6.
- O repouso passa a usar o primeiro quadro da linha correspondente da spritesheet de caminhada, preservando a direção depois de um ataque sem inventar uma animação de combate em loop.
- Separa a aquisição automática de alvos da protagonista da perseguição dos monstros: jogador 5 m (375 unidades), monstros 20 m (1.500 unidades); o alcance de ataque continua 2 m.
- Atualiza o guia de sprites e os documentos de arquitetura/estado para refletir os quadros reais e os limites independentes.
- Versão PATCH: 2.35.95 → 2.35.96.

## 2.35.95 — Sincroniza documentos de arquitetura com a implementação (05/12/2026)

- Atualiza o contrato de monstros e Bosses para as quatro espécies comuns e três definições de Boss registradas.
- Corrige os raios documentados: perseguição 20 m, ativação 35 m, saída de combate com buffer de 24 unidades e alcance próprio de 10 m do Goblin.
- Documenta o compartilhamento de MonsterManager/MonsterAIController/MovementEngine com BossManager e o ciclo real de GameplaySimulation.
- Registra as regras atuais de pathfinding, cache por raio, retentativa, separação espacial e sincronização de animações.
- Versão PATCH: 2.35.94 → 2.35.95.

## 2.35.94 — Limpa recursos quando a inicialização falha (05/12/2026)

- Centraliza o tratamento de falhas no carregamento da ilha, na montagem do mundo e na inicialização dos sistemas de gameplay.
- Executa o encerramento dos sistemas já criados, destrói recursos parcialmente montados pelo WorldBootstrap e libera assets da ilha.
- Evita flush de progresso durante inicialização incompleta e torna o shutdown idempotente para não executar a limpeza duas vezes quando a cena também emitir SHUTDOWN.
- Versão PATCH: 2.35.93 → 2.35.94.

## 2.35.93 — Otimiza consultas de navegação e estado de movimento (05/12/2026)

- Adiciona cache de caminhabilidade por raio de colisão, invalidado sempre que máscara do terreno ou obstáculos mudam; A* mantém a mesma validação de área do movimento sem repetir amostras para cada expansão.
- Reconstrói a rota com inserção linear e inversão final, evitando o custo quadrático de inserir cada ponto no início do array.
- Remove a consolidação de uma grade de bloqueio que deixou de ser consultada após a unificação da validação de área.
- Reutiliza o estado de destino e a estrutura de rota; elimina alocações temporárias de arrays/objetos na escolha de deslizamento por eixo e libera a grade espacial no encerramento.
- Versão PATCH: 2.35.92 → 2.35.93.

## 2.35.92 — Evita sobreposição e separa monstros em perseguição (05/12/2026)

- A validação de ocupação do spawn passa a considerar todas as entidades vivas do MonsterManager, independentemente da zona, evitando que espécies de zonas coincidentes surjam na mesma posição.
- Adiciona separação local entre monstros que estão em perseguição, usando uma grade espacial reutilizável e respeitando a navegação, o raio de colisão e a zona de spawn.
- Mantém o jogador fora da força de separação e não introduz corpos de física Arcade.
- Atualiza a documentação de população da Ilha 1 para 100 Slimes e 20 Orcs.
- Versão PATCH: 2.35.91 → 2.35.92.

## 2.35.91 — Sincroniza animações e orientação no combate (05/12/2026)

- Impede que estados de caminhada ou repouso substituam a animação terminal de morte, tanto em monstros quanto em Bosses.
- Evita que um dano não letal force o renderer para repouso enquanto a entidade continua se movendo ou atacando.
- Atualiza a direção lógica dos combatentes para acompanhar o jogador durante o combate, preservando a orientação durante a janela travada da animação de ataque.
- Sincroniza a direção visual da protagonista mesmo quando está parada, respeitando ações que bloqueiam a troca direcional.
- Separa a duração da animação de ataque do intervalo entre ataques: os renderers usam a duração configurada nos assets, enquanto o cooldown continua controlando a próxima ação.
- Versão PATCH: 2.35.90 → 2.35.91.

## 2.35.90 — Estabiliza perseguição e navegação dos monstros (05/12/2026)

- Aplica histerese somente na saída do modo de combate: o monstro já engajado permanece em combate até ultrapassar o alcance de ataque em 24 unidades, sem alterar o limite geral de perseguição de 20 metros.
- Faz o A* validar a área ocupada pelo ator com o mesmo critério usado pelo movimento, respeitando raio de colisão, máscara do terreno e obstáculos.
- Limita a atualização da rota de alvos móveis a deslocamentos acumulados de 48 unidades e intervalo mínimo de 400 ms.
- Permite nova tentativa de pathfinding 500 ms após falha, mesmo sem mudança na célula de destino.
- Mantém a animação de caminhada enquanto ainda há pontos na rota e escolhe o deslizamento em eixo que mais aproxima o ator do próximo ponto.
- Versão PATCH: 2.35.89 → 2.35.90.

## 2.35.89 — Corrige orientação e uniformiza perseguição do Golem de Gelo (05/12/2026)

- Corrige a associação das linhas cardinais dos spritesheets do Golem: norte na linha 0, leste na 2, sul na 4 e oeste na 6.
- Remove a histerese de perseguição que fazia monstros já engajados continuarem até 30 metros enquanto os demais só iniciavam aos 20 metros.
- Usa um limite uniforme de 20 metros para iniciar e encerrar a perseguição, mantendo a ativação de IA limitada a 35 metros.
- Preserva os arquivos WebP originais e a sequência correta de caminhada, ataque e morte.
- Versão PATCH: 2.35.88 → 2.35.89.

## 2.35.75 — Atualiza as cartas WebP dos monstros (05/12/2026)

- Corrige os caminhos das cartas de Slime, Orc, Goblin e Golem de Gelo para os arquivos WebP existentes na `main`.
- Remove a inscrição HTML sobreposta das cartas de monstros; a arte original, que já contém o nome, é exibida integralmente.
- Mantém a inscrição e as camadas específicas das cartas de waifu sem alterações.
- Atualiza o validador do Bestiário para conferir automaticamente todas as cartas WebP cadastradas, existência, dimensões 2:3 e limite de tamanho.
- Corrige a falha do build causada pela referência antiga a `goblin.jpg`.
- Versão PATCH: 2.35.74 → 2.35.75.

## 2.35.74 — Ajusta tenacidade e reaparecimento do Gigante de Gelo Ancião (05/12/2026)

- Aumenta a tenacidade do Gigante de Gelo Ancião de 40 para 80.
- Reduz o tempo de reaparecimento após a morte de 120 para 10 segundos.
- Versão PATCH: 2.35.73 → 2.35.74.

## 2.35.73 — Integra o Gigante de Gelo Ancião na Ilha Glacial (05/12/2026)

- Corrige a integração para usar os nove spritesheets existentes, cada um com 8 quadros de 256 × 256 px, sem alterar os arquivos de arte.
- Implementa repouso pelo primeiro quadro da corrida frontal; corrida e combate nas quatro direções; morte animada frontal.
- Define 1.000 de vida máxima e atributos de combate próprios; mantém ataque corpo a corpo básico, sem habilidades ou drops inventados.
- Ativa um único Boss por encontro, com nascimento sorteado em pontos caminháveis dentro da área da Ilha Glacial e reaparecimento após 120 segundos.
- Amplia o validador de assets para conferir dimensões, transparência, quantidade de quadros e vida máxima do Boss.
- Versão PATCH: 2.35.72 → 2.35.73.

## 2.35.72 — Integração do Gigante de Gelo Ancião (05/12/2026)

- Cadastro do Boss e encontro único na Ilha Glacial, com ponto sorteado em área caminhável.
- Repouso estático sul, corrida e combate direcionais, morte animada sul.
- Escala visual 2× para personagem, nome e barra de vida.
- Carta do Bestiário, habilidades, drops e XP permanecem pendentes.

## 2.35.71 — Prepara a pasta do Gigante de Gelo Ancião (05/12/2026)

- Cria `public/assets/bosses/gigante-de-gelo-anciao/` com instruções para receber os sprites finais.
- Não cadastra o Boss nem define atributos, habilidades, animações ou spawn nesta etapa.
- O encontro será vinculado à Ilha 4; a posição de nascimento será livre, sem ponto fixo, na futura configuração.
- Versão PATCH: 2.35.70 → 2.35.71.

## 2.35.70 — Integra a morte do Golem de Gelo e ajusta a população (05/12/2026)

- Integra morte.webp como animação direcional de morte, 8 quadros por direção, 12 FPS e duração de 667 ms.
- Aumenta a vida máxima do Golem de Gelo de 120 para 600.
- Aumenta a população máxima da zona da Ilha Glacial de 8 para 40.
- Registra a validação Android informada pelo usuário após a integração anterior.
- Preserva os demais atributos, a ausência de drops/XP e a pendência da carta do Bestiário.
- Versão PATCH: 2.35.69 → 2.35.70.

## 2.35.69 — Corrige a validação de atlas direcionais (05/12/2026)

- Ajusta o validador para calcular a altura de atlas combinados usando o número de linhas direcionais quando sheetRows não é declarado.
- Preserva a validação de folhas separadas por direção e de atlas WebP com número explícito de linhas.
- Corrige a falha do build 2.35.68 identificada pelo workflow automático.
- Versão PATCH: 2.35.68 → 2.35.69.

## 2.35.68 — Integra os sprites do Golem de Gelo (05/12/2026)

- Cadastra a espécie Golem de Gelo com atributos provisórios autorizados, raridade Comum e comportamento básico de monstro.
- Integra repouso estático, caminhada e ataque a partir dos três WebP existentes, usando as quatro direções cardinais das folhas 8 × 8.
- Habilita uma zona provisória de surgimento na Ilha Glacial.
- Não define drops nem recompensa de experiência nesta etapa.
- Mantém a carta fora do Bestiário visual até o envio da arte original (cardAsset: null).
- Não cria animação de morte ausente nos assets.
- Versão PATCH: 2.35.67 → 2.35.68.

## 2.35.67 — Renomeia a pasta para Golem de Gelo (05/12/2026)

- Corrige a identificação da espécie: a pasta anteriormente criada como `frozen-warden` passa a ser `ice-golem`.
- Atualiza os nomes dos arquivos previstos e o caminho de referência da carta para o ID `ice-golem`.
- Mantém a espécie fora do catálogo; nenhum sprite binário foi enviado ou integrado nesta alteração.
- Versão PATCH: 2.35.66 → 2.35.67.

## 2.35.66 — Prepara a pasta de sprites do Frozen Warden (04/12/2026)

- Cria `public/assets/monsters/frozen-warden/` com instruções e nomes dos pares PNG/JSON esperados.
- Registra as especificações da folha de caminhada recebida: grade 8 × 8, quadros de 256 × 256 px.
- Não cadastra a espécie nem habilita animações; a integração depende do envio dos arquivos binários e da conferência do renderer.
- Versão PATCH: 2.35.65 → 2.35.66.

## 2.35.65 — Corrige a dependência vulnerável minimatch (04/12/2026)

- Identifica glob como dependência que introduzia minimatch 11.0.9.
- Fixa minimatch em 11.0.10 por override, versão que contém a correção do aviso GHSA-3924-r96c-gp9w.
- Atualiza a entrada correspondente no lockfile e sincroniza as versões raiz.
- Mantém a auditoria de dependências e o workflow de publicação sem alterações.
- Versão PATCH: 2.35.64 → 2.35.65.

## 2.35.64 — Aplica as coordenadas da Ilha Glacial (04/12/2026)

- Atualiza as posições das 29 estruturas decorativas e funcionais conforme as coordenadas fornecidas.
- Reposiciona o portal de retorno para (4623, 7998), mantendo sua interação vinculada ao mesmo ponto.
- Preserva escalas, colisões e dimensões do mundo; somente as posições foram alteradas.
- Versão PATCH: 2.35.63 → 2.35.64.

## 2.35.63 — Disponibiliza o editor de posicionamento na Ilha Glacial (04/12/2026)

- Restringe o modo `?layoutEditor=1` à Ilha Glacial (Ilha 4), sem ativá-lo nas Ilhas 2 e 3.
- Permite selecionar e arrastar as estruturas da Ilha 4 e seu portal animado, com coordenadas limitadas às dimensões reais do mundo.
- Mantém rascunho local separado para a Ilha 4, cópia das coordenadas por ID e descarte das alterações locais.
- Corrige a identificação da ilha pelo ID ativo/configuração e obtém os limites diretamente da configuração da Ilha 4.
- Versão PATCH: 2.35.62 → 2.35.63.

## 2.35.62 — Unifica o editor de posicionamento das Ilhas 2 e 3 (04/12/2026)

- Reativa o editor temporário por `?layoutEditor=1` tanto na Cordilheira Nefasta (Ilha 2) quanto na Nova Ilha (Ilha 3).
- Usa o layout da ilha ativa para listar todas as estruturas e o portal funcional, permitindo selecionar e arrastar cada objeto.
- Mantém rascunhos locais separados por ilha, com descarte/restauração, leitura e cópia de todas as coordenadas por ID.
- Preserva o arraste da câmera em áreas vazias e bloqueia comandos de movimento do personagem enquanto o editor está ativo.
- Não altera coordenadas definitivas, catálogo nem save do jogador.
- Versão PATCH: 2.35.61 → 2.35.62.

## 2.35.61 — Amplia o portal e os poços de gelo da Ilha Glacial (04/12/2026)

- Aumenta a escala visual do portal animado em 2,5×, de 1,35 para 3,375, e reposiciona a identificação acima da imagem ampliada.
- Duplica a altura visual dos cinco poços de gelo de 230 para 460 unidades.
- Duplica offset e raios de colisão dos poços para acompanhar a escala visual, sem alterar posições ou interação do portal.
- Atualiza a versão de assets e o validador da Ilha Glacial.
- Versão PATCH: 2.35.60 → 2.35.61.

## 2.35.60 — Adiciona portal animado e ajusta os poços da Ilha Glacial (04/12/2026)

- Adiciona o portal `idle_strip9.png` como spritesheet de nove quadros de 192 × 192, animado em loop a 9 FPS e integrado à interação de viagem entre ilhas.
- Acrescenta duas instâncias de poço de gelo, totalizando cinco.
- Padroniza os cinco poços em altura visual 230 e reduz suas colisões para acompanhar a escala.
- Atualiza o carregamento, a limpeza da animação, a validação de dimensões/quadros e o estado da Ilha Glacial.
- Atualiza `cross-spawn` para 7.1.2, corrigindo a vulnerabilidade de alta severidade que bloqueava o workflow de publicação.
- Versão PATCH: 2.35.59 → 2.35.60.

## 2.35.59 — Amplia o mar ao norte da Ilha Glacial (04/12/2026)

- Amplia o mundo da Ilha Glacial de 6000 × 6000 para 6000 × 8400, reservando 2400 unidades de oceano acima do terreno.
- Preserva o terreno original em 6000 × 6000, reposicionado para Y=2400 sem deformação ou recompressão.
- Move a Dungeon para a faixa oceânica superior, integralmente fora do terreno; reposiciona as demais estruturas e o spawn junto com a ilha.
- Migra uma única vez as posições salvas antigas da Ilha Glacial, somando 2400 ao eixo Y e preservando o progresso.
- Atualiza a validação para conferir a faixa oceânica, o terreno, a Dungeon e as posições.
- Versão PATCH: 2.35.58 → 2.35.59.

## 2.35.58 — Ajusta a decoração da Ilha Glacial (04/12/2026)

- Remove as duas instâncias de cristal glacial e deixa de carregar seu asset na Ilha 4.
- Adiciona duas instâncias de tronco nevado, duas de rocha com neve e duas de arbusto seco.
- Atualiza o layout para 27 instâncias e o validador para conferir as novas quantidades e nove assets registrados.
- Preserva as escalas da versão anterior, a fortaleza, o terreno, o oceano e o spawn.
- Versão PATCH: 2.35.57 → 2.35.58.

## 2.35.57 — Amplia a escala dos elementos da Ilha Glacial (04/12/2026)

- Confere as 23 instâncias do layout: todas as dez categorias estão exatamente nas quantidades solicitadas; nenhuma instância precisou ser adicionada.
- Duplica a escala visual dos 22 elementos, mantendo a fortaleza sem alteração.
- Duplica também os offsets e raios de colisão dos elementos ampliados para acompanhar sua dimensão visual.
- Invalida a versão de assets/configuração da Ilha Glacial.
- Mantém coordenadas e quantidades inalteradas.
- Versão PATCH: 2.35.56 → 2.35.57.

## 2.35.56 — Posiciona estruturas e decoração inicial da Ilha Glacial (04/12/2026)

- Registra os dez assets finais da Ilha 4 no carregador sob demanda.
- Posiciona 23 instâncias: 1 dungeon, 1 fortaleza, 1 mão de gelo, 2 cristais glaciais, 4 pinheiros nevados, 3 troncos nevados, 3 arbustos secos, 3 rochas com neve, 3 poços de gelo e 2 cristais L3.
- Define escala inicial, âncora inferior, profundidade por Y e colisões para os elementos sólidos.
- Amplia o validador para conferir a quantidade de cada asset e o total de 23 instâncias.
- Mantém as coordenadas como distribuição inicial, sujeita a reposicionamento visual no Android.
- Versão PATCH: 2.35.55 → 2.35.56.

## 2.35.55 — Remove o esboço de dungeon da Ilha 4 (04/12/2026)

- Remove o recinto de quatro paredes que servia como esboço visual na Ilha Glacial (Ilha 4).
- Exclui o renderer exclusivo do protótipo e remove sua inicialização, limpeza e configuração da ilha.
- Preserva o terreno, o oceano, as dimensões do mundo, o spawn, a navegação geral e as demais estruturas da Ilha 4.
- Versão PATCH: 2.35.54 → 2.35.55.

## 2.35.54 — Amplia e aprimora o protótipo de paredes glaciares (04/12/2026)

- Substitui o L de teste por um recinto quadrado com quatro laterais contínuas, medindo 720 × 720 unidades.
- Padroniza espessura de 56 unidades e altura visual de 66 unidades em todas as paredes.
- Melhora a leitura 2.5D com faces frontais extrudadas, juntas de alvenaria, contornos de gelo e detalhes nos tampos.
- Mantém as colisões alinhadas à planta ortogonal e o protótipo restrito à Ilha Glacial.
- A avaliação visual, o acesso ao interior e a colisão no Android permanecem pendentes.
- Versão PATCH: 2.35.53 → 2.35.54.

## 2.35.53 — Cria protótipo procedural de paredes na Ilha Glacial (04/12/2026)

- Adiciona um renderer procedural de segmentos ortogonais de parede 2.5D, com medidas compartilhadas de espessura e altura.
- Exibe dois segmentos conectados em L na Ilha Glacial, com faces de pedra, topo de gelo e pontos de encaixe coincidentes.
- Registra as áreas físicas dos segmentos na navegação para bloquear a passagem; a grade de bloqueio é consolidada junto às demais estruturas da ilha.
- Mantém o protótipo isolado na configuração da Ilha Glacial, sem alterar terreno, spawn ou outras ilhas.
- A aparência ainda é geométrica e inicial; acabamento, variedade de peças e validação visual no Android permanecem pendentes.
- Versão PATCH: 2.35.52 → 2.35.53.

## 2.35.52 — Aumenta a margem oceânica da Ilha Glacial (04/12/2026)

- Aumenta a margem configurada do oceano de 120 para 240 unidades por lado (+120 unidades).
- Mantém a Ilha Glacial centralizada em (3000, 3000), o mundo 6000 × 6000, zoom e terreno original.
- Invalida o cache de navegação pela versão atualizada da configuração.
- Versão PATCH: 2.35.51 → 2.35.52.

## 2.35.51 — Centraliza a Ilha Glacial com pouca margem oceânica (04/12/2026)

- Ajusta o fundo do oceano e os limites da câmera para considerar o centro real da Ilha Glacial (3000, 3000) e o mundo de 6000 × 6000.
- Mantém margem mínima de 120 unidades ao redor do mundo; amplia somente o eixo necessário para cobrir o viewport no zoom mínimo, com buffer reduzido de 2%.
- Preserva o terreno WebP original de 1500 × 1500 e o zoom existente; não altera a arquitetura de mundo aberto, chunks ou carregamento de regiões.
- Invalida o cache de geometria da navegação pela nova versão da configuração.
- Versão PATCH: 2.35.50 → 2.35.51.

## 2.35.50 — Amplia a Ilha Glacial para avaliação visual (04/12/2026)

- Amplia o mundo da Ilha Glacial de 4096 × 4096 para 6000 × 6000 unidades.
- Reescala o contorno de referência e reposiciona o spawn para o centro (3000, 3000).
- Preserva o terreno WebP original de 1500 × 1500, sem recompressão ou aumento da textura; a área navegável e a grade de navegação aumentam proporcionalmente.
- Invalida o cache de navegação anterior com nova versão da configuração.
- Alteração experimental solicitada para avaliação visual no Android.
- Versão PATCH: 2.35.49 → 2.35.50.

## 2.35.49 — Amplia a área explorável da Ilha Glacial (04/12/2026)

- Amplia o mundo da Ilha Glacial de 3072 × 3072 para 4096 × 4096 unidades.
- Escala junto o contorno de referência e reposiciona o spawn para o novo centro; a máscara caminhável continua derivada do alfa do terreno.
- Preserva integralmente o WebP original de 1500 × 1500, sem recompressão ou aumento de textura; somente a grade de navegação cresce com o mundo.
- Invalida o cache de navegação anterior por meio da nova versão do asset/configuração.
- Versão PATCH: 2.35.48 → 2.35.49.

## 2.35.48 — Integra o terreno da Ilha Glacial (04/12/2026)

- Renomeia o arquivo enviado para `terrain.webp`, preservando os bytes originais do WebP.
- Cria a configuração independente da Ilha Glacial, com mundo 3072 × 3072 e spawn central.
- Adiciona a Ilha Glacial ao catálogo de destinos e ao carregamento sob demanda.
- Amplia o validador para exigir o terreno WebP com alfa de 1500 × 1500.
- Registra que estruturas, portal, monstros e áudio regional permanecem pendentes.
- Versão PATCH: 2.35.47 → 2.35.48.

## 2.35.47 — Prepara a estrutura de assets da Ilha Glacial (04/12/2026)

- Reserva o diretório `public/assets/world/islands/island-04/` e documenta o caminho e os requisitos do terreno final.
- Mantém a Ilha Glacial fora do catálogo e do carregamento até a imagem real ser enviada e validada.
- Versão PATCH: 2.35.46 → 2.35.47.

## 2.35.46 — Compacta a distribuição dos status do perfil (04/12/2026)

- Remove espaços verticais excessivos entre os grupos ofensivo, defensivo e recursos/mobilidade.
- Reduz a altura e o intervalo das linhas sem alterar valores, ordem ou categorias dos status.
- Mantém a rolagem vertical do painel para telas menores.
- Versão PATCH: 2.35.45 → 2.35.46.

## 2.35.45 — Corrige colisões da Cordilheira Nefasta (04/12/2026)

- Adiciona colisões físicas aos troncos das três árvores secas e à base da estátua.
- Divide a colisão da caverna em formas compostas que preservam a passagem central.
- Estende WorldCollisionManager para registrar múltiplas formas por estrutura, mantendo compatibilidade com colisores simples.
- Mantém a colisão existente da montanha e a aproximação livre do portal de retorno.
- Versão PATCH: 2.35.44 → 2.35.45.

## 2.35.44 — Define Tenacidade dos Bosses (04/12/2026)

- Confirma Tenacidade no contrato de status dos Bosses e define 70 pontos para todos os Bosses cadastrados.
- Corrige a divergência entre a versão do pacote e a versão raiz do package-lock que impedia o workflow de iniciar a instalação.
- Versão PATCH: 2.35.43 → 2.35.44.

## 2.35.43 — Remove o atributo não solicitado e preserva Tenacidade (04/12/2026)

- Remove Determinação da progressão e mantém os quatro atributos evolutivos originais do jogador.
- Devolve a pontos livres qualquer Determinação eventualmente salva, sem perder pontos de progressão.
- Mantém Tenacidade como status compartilhado de jogador, monstros e Bosses, com redução fixa de duração dos controles.
- Versão PATCH: 2.35.42 → 2.35.43.

## 2.35.42 — Adiciona Tenacidade ao sistema compartilhado de combate (04/12/2026)

- Inclui Tenacidade como décimo status comum de jogador, monstros e Bosses.
- Centraliza a redução de duração dos controles: cada ponto remove 100 ms, preservando duração mínima de 250 ms quando aplicável.
- Aplica a regra nos dois caminhos de aplicação de status e permite modificadores de Tenacidade por passivas.
- Exibe Tenacidade no Perfil.
- Versão PATCH: 2.35.41 → 2.35.42.

## 2.35.41 — Integra a carta do Guardião do Pântano ao Bestiário (04/12/2026)

- Vincula a carta WebP já adicionada ao registro existente do Guardião do Pântano.
- Acrescenta descrição enciclopédica do Boss e do efeito de sua habilidade, sem expor valores de combate.
- Amplia a validação de assets de Boss para conferir a presença e o formato WebP da carta.
- Versão PATCH: 2.35.40 → 2.35.41.

## 2.35.40 — Renomeia a segunda ilha para Cordilheira Nefasta (04/12/2026)

- Atualiza o nome e a descrição da ilha `island-02` para Cordilheira Nefasta.
- Renomeia o diretório de configuração e as referências de localização, estátua e estruturas para remover a nomenclatura anterior.
- Atualiza descrições do Bestiário, documentação, validadores e referências dos testes; terreno, posições, estruturas, portal, estátua e interações permanecem inalterados.
- Versão PATCH: 2.35.39 → 2.35.40.

## 2.35.39 — Posiciona o retorno sobre a gema da moldura (04/12/2026)

- Desce o botão padrão VOLTAR do painel da estátua para ficar sobre a gema ornamental inferior, tanto na tela inicial quanto na seleção de cartas.
- Mantém o mesmo botão, ação e área de toque; o ajuste fica restrito ao painel da estátua.
- Versão PATCH: 2.35.38 → 2.35.39.

## 2.35.38 — Simplifica os controles da oferenda (04/12/2026)

- Remove o título e a linha de progresso da tela de seleção para liberar espaço para a galeria.
- Remove o botão VOLTAR interno e reutiliza o botão padrão de retorno do painel; durante a seleção, ele retorna à tela da estátua e, fora dela, volta ao menu.
- Mantém somente o botão CONFIRMAR na área de ações, com a quantidade selecionada exibida dentro da arte do botão.
- A galeria passa a ocupar o espaço livre até o rodapé reservado, sem sobreposição com o botão.
- Versão PATCH: 2.35.37 → 2.35.38.

## 2.35.37 — Corrige a área de toque dos botões da oferenda (04/12/2026)

- A galeria da seleção passa a respeitar uma linha própria limitada, sem avançar sobre os controles inferiores.
- VOLTAR e CONFIRMAR OFERENDA usam o componente padrão de botão e as artes finais compartilhadas da interface.
- A área de ações fica acima da galeria, com alvos de toque de pelo menos 44 px e destaque visual de pressionamento.
- Versão PATCH: 2.35.36 → 2.35.37.

## 2.35.36 — Usa a coleção da Jaula na oferenda da estátua (04/12/2026)

- A seleção da estátua passa a usar pilhas agrupadas por waifu, qualidade e intimidade, seguindo a organização visual da Jaula.
- Cada toque na pilha seleciona uma unidade; o marcador numérico permite retirar uma unidade da seleção.
- Cartas alocadas nos espaços da Casa ficam excluídas da lista e também são rejeitadas pela validação da oferenda.
- A galeria usa a mesma grade responsiva da Jaula, em vez da grade fixa de duas colunas.
- Versão PATCH: 2.35.35 → 2.35.36.

## 2.35.35 — Simplifica o painel da estátua (04/12/2026)

- Remove a faixa “Recompensa por ciclo” e o aviso sobre repetir a oferenda.
- Reorganiza a composição, amplia a carta de Hécathria e dá mais destaque ao progresso e à ação principal.
- Substitui o botão vermelho personalizado por apresentação tipográfica discreta, alinhada ao padrão sem caixas externas dos botões da interface.
- Mantém intactos seleção, consumo de cartas, persistência e recompensa.
- Versão PATCH: 2.35.34 → 2.35.35.

## 2.35.34 — Identifica a estátua da Ilha 2 (04/12/2026)

- Exibe somente o texto “Estátua selada” centralizado acima da estátua do Cordilheira Nefasta.
- A posição considera a altura visual real da estátua; o rótulo é removido junto com a cena/ilha.
- Não altera a interação ou a troca de cartas da estátua.
- Versão PATCH: 2.35.33 → 2.35.34.

## 2.35.33 — Posiciona instruções acima da arte dos portais (04/12/2026)

- Corrige o posicionamento das legendas dos portais ilustrados: título, marcador e instrução passam a ficar acima do topo real da imagem, considerando sua altura renderizada e escala.
- Mantém sem alteração a posição já correta da identificação da Árvore Ancestral.
- Preserva as áreas de toque e o fluxo de viagem.
- Versão PATCH: 2.35.32 → 2.35.33.

## 2.35.32 — Identifica portais e viagens com instrução explícita (04/12/2026)

- Exibe sobre os pontos de viagem o rótulo permanente “PORTAL” e a instrução “TOQUE PARA VIAJAR”, acompanhando a posição do objeto no mundo.
- Na ilha inicial, identifica especificamente o acesso pela Árvore Ancestral como “PORTAL DA ÁRVORE ANCESTRAL”, mesmo sem asset de portal separado.
- Adiciona um marcador luminoso pulsante para chamar atenção sem depender de descoberta por tentativa e erro.
- Preserva as áreas de toque, o deslocamento automático até o ponto de aproximação e a abertura existente do painel de destinos.
- Versão PATCH: 2.35.31 → 2.35.32.

## 2.35.31 — Corrige a composição visual da nuvem do Orbe (04/12/2026)

- Corrige a alteração anterior que atualizou a versão e a documentação, mas não substituiu o círculo sólido no código do ataque.
- Implementa nuvem composta por elipses sobrepostas, variação de verdes, brilhos e pequenas partículas que se deslocam; o conjunto gira e pulsa durante a carga.
- Mantém a remoção do efeito ao disparar, no atordoamento, na derrota e no encerramento do sistema.
- Versão PATCH: 2.35.30 → 2.35.31.

## 2.35.30 — Anima a carga do Orbe verde e remove o efeito persistente (04/12/2026)

- Substitui a esfera lisa por uma nuvem de energia verde em camadas, com variação de tons, rotação e pulsação durante a preparação do ataque.
- O efeito de carga é destruído ao disparar, quando o Guardião é atordoado ou derrotado e no encerramento do sistema; não deve permanecer parado no mapa.
- Mantém alcance, tempo de carga, velocidade do projétil e cálculo de dano.
- Versão PATCH: 2.35.29 → 2.35.30.

## 2.35.29 — corrige animação e posição do Orbe verde (04/12/2026)

- O ataque básico agora aciona explicitamente a animação de combate do Guardião no início da preparação.
- Reposiciona o orbe acima do topo do sprite, considerando a altura visual real do Boss, e amplia sua esfera carregada para aproximadamente cinco vezes o tamanho anterior.
- O projétil parte da posição elevada do orbe; o alcance de combate passa a corresponder exatamente a 1.500 unidades (20 metros na escala atual de 75 unidades por metro).
- Mantém o Campo do Pântano, seu raio de 700 unidades e a lógica de dano existente.
- Versão PATCH: 2.35.28 → 2.35.29.

## 2.35.28 — ataque à distância do Guardião do Pântano (04/12/2026)

- Integrado o ataque básico Orbe verde: esfera de energia cresce acima do Boss, carrega e dispara um projétil rastreado até a posição do jogador.
- Alcance de combate e de ataque básico ampliado para 1.500 unidades (15 metros); o ataque usa os atributos de ataque, penetração e velocidade de ataque já definidos no Boss.
- O ataque corpo a corpo genérico foi desativado somente para este Boss, evitando dano duplicado; os demais monstros e Bosses preservam o fluxo padrão.
- A habilidade Campo do Pântano agora pode ser iniciada dentro do alcance de 1.500 unidades, mantendo raio de 700, duração e dano por tique existentes.
- Versão PATCH: 2.35.27 → 2.35.28.

## 2.35.27 — Renomeia o Guardião e integra a habilidade de área (03/12/2026)

- Altera o nome exibido do Boss para Guardião do Pântano, preservando os IDs internos, o encontro e a localização na ilha isolada ao norte da Nova Ilha.
- Integra a habilidade de campo de pântano com os 19 quadros PNG originais, mantendo a numeração e os arquivos sem conversão.
- O campo cobre raio de 700 unidades e aplica 3 de dano por segundo durante 8 segundos; a recarga é de 10 segundos.
- Atualiza o preload e o validador para exigir os 19 quadros e dimensões consistentes.
- Versão PATCH: 2.35.26 → 2.35.27.

## 2.35.26 — Prepara pastas para as habilidades do Guardião da Floresta (03/12/2026)

- Cria diretórios separados para receber as animações finais das duas habilidades do Guardião da Floresta.
- Mantém os arquivos de animação originais sem conversão ou recorte; formato, dimensões, quadros e direções serão definidos após a inspeção dos arquivos enviados.
- Não cadastra nem ativa habilidades no combate nesta etapa.
- Versão PATCH: 2.35.25 → 2.35.26.

## 2.35.25 — Reposiciona o Guardião no interior da ilha isolada (03/12/2026)

- Move o ponto de nascimento do Guardião da Floresta de X=1900, Y=750 para X=1900, Y=400, mantendo o alinhamento horizontal e levando-o mais para o interior da área circular.
- Mantém o encontro exclusivo, o respawn de 10 segundos e os demais parâmetros do Boss.
- Versão PATCH: 2.35.24 → 2.35.25.

## 2.35.24 — Integra o Guardião da Floresta na Nova Ilha (03/12/2026)

- Cadastra o Guardião da Floresta como Boss único, com 400 de vida e os demais oito atributos em 1, usando ataque básico.
- Integra os sprites WebP enviados: repouso estático 128 × 128; corrida com 8 quadros em quatro direções; combate com 8 quadros somente para sul. As spritesheets usam grade 4 × 2 e transparência alfa.
- Ativa o encontro na pequena ilha isolada ao norte da Nova Ilha, com uma única instância e respawn próprio de 10 segundos.
- Remove a zona de Goblins da Nova Ilha; os Orcs continuam limitados à área principal, sem respawn na ilha separada.
- Generaliza o registro de animações e o fallback de combate para sul, mantendo o contrato do Sentinela Caído.
- Estende o validador de Bosses para conferir os WebP e as dimensões reais dos sprites do Guardião.
- Versão PATCH: 2.35.23 → 2.35.24.

## 2.35.23 — Prepara os diretórios de sprites do Guardião da Floresta (03/12/2026)

- Cria a estrutura de pastas para repouso, corrida e combate do novo Boss em `public/assets/bosses/guardiao-da-floresta/`.
- Inclui instruções com os nomes dos oito arquivos PNG direcionais/estáticos e o formato de spritesheet compatível com o contrato visual atual de Boss.
- Não cadastra o Boss, não referencia arquivos ausentes e não altera encontros, combate ou carregamento do jogo; a integração será feita depois do upload dos sprites finais.
- Versão PATCH: 2.35.22 → 2.35.23.

## 2.35.22 — Prioriza e carrega sob demanda os atlas de skin (03/12/2026)

- A inicialização identifica a aparência ativa no save e baixa primeiro somente os quatro atlas (PNG + JSON) dessa skin.
- Os recursos do mundo e efeitos são carregados depois da skin inicial.
- A skin alternativa só é baixada quando o jogador tenta ativá-la; após o carregamento, a troca é concluída pela sincronização pendente já existente.
- Versão PATCH: 2.35.21 → 2.35.22.

## 2.35.21 — Desloca o portal da Nova Ilha para a esquerda (03/12/2026)

- Move o portal de retorno da Nova Ilha 300 unidades para a esquerda, de X=1921 para X=1621.
- Atualiza junto o ponto de aproximação para manter o acesso e a interação alinhados ao portal.
- Versão PATCH: 2.35.20 → 2.35.21.

## 2.35.20 — Integra a extensão norte da Nova Ilha (03/12/2026)

- Adiciona `ilha3_parte2.webp` como extensão superior do terreno da Ilha 3, conectada à borda norte da ilha existente.
- Mantém o terreno e as estruturas originais na mesma escala e preserva suas posições relativas; o conjunto atual é deslocado 1.400 unidades para baixo no mundo para abrir espaço à nova área.
- Amplia a navegação caminhável para combinar o alfa dos dois terrenos e mantém o carregamento/liberação dos assets por ilha.
- Migra uma única vez as posições salvas antigas da Ilha 3, preservando o ponto do jogador.
- Versão PATCH: 2.35.19 → 2.35.20.

## 2.35.19 — Restaura a exibição das descrições na Casa (03/12/2026)

- Anexa a lista de habilidades e passivas ao painel de detalhes da Casa. A versão anterior criava as descrições e os valores, mas não inseria o contêiner na interface, deixando o conteúdo invisível.
- Mantém a Casa somente para consulta; não altera efeitos, atributos, equipamento, combate ou save.
- Versão PATCH: 2.35.18 → 2.35.19.

## 2.35.18 — Corrige a apresentação dos status na Casa (03/12/2026)

- Padroniza a exibição de atributos passivos flat e percentuais, incluindo rótulos legíveis, unidade e bônus de intimidade.
- Exibe os parâmetros declarados das habilidades ativas, incluindo dano inicial, dano contínuo, veneno, cura, duração, recarga, área e energia, sem alterar os cálculos de combate.
- Interpreta passivas declaradas por efeitos e modificadores sem substituir ou executar seus dados na interface.
- Mantém a Casa como painel somente de leitura: nenhuma estatística do jogador, equipamento, combate ou save é modificada pela apresentação.
- Versão PATCH: 2.35.17 → 2.35.18.

## 2.35.17 — Atualiza a arte da Globina (03/12/2026)

- Atualiza a referência da carta da Globina para `assets/cards/waifus/globina.webp`, arquivo enviado à pasta de cartas em `main`.
- Preserva habilidades, passivas, raridade e drop da Globina.
- Versão PATCH: 2.35.16 → 2.35.17.

## 2.35.16 — Integra a Globina e suas habilidades (03/12/2026)

- Cadastra Globina como waifu de raridade Comum, usando a carta JPEG original `assets/cards/waifus/globina.jpg` já presente no repositório.
- Adiciona Adaga Envenenada: projétil direcionado com 8 de dano inicial e veneno de 2 de dano por segundo durante 3 segundos; recarga de 12 segundos e custo de 12 de energia.
- Adiciona Precisão Goblin (+4 penetração) e Agilidade Sombria (+10% velocidade de movimento); ambas escalam com intimidade.
- Conecta Globina à tabela de drops do Goblin, com chance de 20% e a mesma distribuição de qualidade usada pelas demais cartas comuns.
- Estende o validador de cartas para aceitar JPEG 2:3, sem converter ou modificar o arquivo original.
- Integra a execução do veneno ao registro de efeitos, usando dano periódico e status temporário.
- Versão PATCH: 2.35.15 → 2.35.16.

## 2.35.15 — Adaga vetorial lançada pelo Goblin (03/12/2026)

- Ao executar o ataque, o Goblin agora lança uma adaga vetorial desenhada pelo Phaser em direção ao jogador.
- A adaga possui lâmina metálica, guarda e cabo, gira durante o deslocamento e é removida ao concluir o voo.
- Os projéteis são interrompidos e destruídos quando o renderer do monstro é liberado ou reutilizado; nenhum arquivo binário ou imagem externa foi adicionado.
- Mantidos o alcance de 10 metros, a velocidade de ataque e o cálculo/destino do dano existentes.
- A animação visual ainda precisa ser conferida no Android.
- Versão PATCH: 2.35.14 → 2.35.15.

## 2.35.14 — Define alcance de ataque de 10 metros para o Goblin (03/12/2026)

- Confirma a escala do mundo em 75 unidades por metro: o alcance de 2 metros do jogador permanece em 150 unidades.
- Define alcance de ataque de 10 metros (750 unidades) para o Goblin.
- A IA passa a considerar o alcance de ataque configurado por espécie para entrar em combate; monstros sem configuração específica mantêm o alcance padrão de 2 metros.
- O resolvedor aplica o mesmo alcance específico ao ataque efetivo do monstro.
- Registra a validação Android da versão 2.35.13 informada pelo usuário.
- Versão PATCH: 2.35.13 → 2.35.14.

## 2.35.13 — Corrige as animações direcionais do Orc (03/12/2026)

- Corrige o renderer para usar a textura única dos spritesheets 4-way do Orc e selecionar a linha correspondente à direção.
- Mantém as animações de alerta/parado, corrida, ataque com clava e morte, sem exigir texturas separadas que não existem.
- Preserva o carregamento direcional por arquivos independentes usado pelo Goblin e o comportamento dos Slimes.
- Versão PATCH: 2.35.12 → 2.35.13.

## 2.35.12 — Aumenta o Goblin e adiciona Orcs à Nova Ilha (03/12/2026)

- Aumenta em 50% a escala visual do Goblin, de 0,72 para 1,08.
- Adiciona zona de spawn do Orc da Clava na Nova Ilha (`island-03`), com população máxima de 30 e intervalo de criação/respawn de 1.000 ms; mantém a zona da Floresta dos Novatos inalterada.
- Corrige a documentação para identificar Orc da Clava como monstro comum e Sentinela Caído como Boss, removendo referências antigas a uma espécie inexistente.
- Versão PATCH: 2.35.11 → 2.35.12.

## 2.35.11 — Integra o Goblin na Nova Ilha (03/12/2026)

- Cadastra Goblin como espécie comum no catálogo e no Bestiário, com atributos provisórios, experiência e tabela de drops própria vazia.
- Integra a carta JPEG original, renomeando somente o caminho do arquivo para `goblin.jpg`; os bytes da imagem foram preservados.
- Usa `idle.png` como imagem estática de repouso; corrida, lançamento de adaga e morte usam spritesheets horizontais de oito quadros, cada estado com quatro arquivos direcionais.
- Estende o carregador e o renderer para carregar, registrar, liberar e reproduzir spritesheets direcionais separados por arquivo, sem alterar o contrato dos Slimes e Orcs existentes.
- Habilita spawn na Nova Ilha (`island-03`) com máximo de 60 Goblins vivos, criação em intervalos de 1.000 ms e reposição 1.000 ms após morte.
- Amplia os validadores de sprites e cartas para conferir os novos assets e suas dimensões.
- Versão PATCH: 2.35.10 → 2.35.11.

## 2.35.10 — Bloqueia a área visual completa das estruturas da Nova Ilha (03/12/2026)

- Corrige a causa do atravessamento: as colisões anteriores cobriam apenas pequenas elipses na base, deixando praticamente toda a arte transitável.
- Substitui as 15 elipses por retângulos físicos calculados a partir das dimensões reais de renderização de cada asset quadrado (256 × 256), incluindo escala e âncora inferior.
- Estende a navegação para testar a interseção entre o círculo do personagem e obstáculos retangulares, preservando as colisões elípticas existentes nas outras ilhas.
- Atualiza o validador para exigir que cada colisão corresponda exatamente à área visual configurada da respectiva estrutura.
- O portal de retorno permanece sem bloqueio para manter o acesso ao vão e à interação.
- Versão PATCH: 2.35.9 → 2.35.10.

## 2.35.9 — Configura colisões das estruturas da Nova Ilha (03/12/2026)

- Define 15 áreas de colisão elípticas, dimensionadas para a base física de cada decoração e independentes da área visual dos PNGs.
- Inclui obstáculos para plantas, ossos, ruínas e rochas; a navegação existente registra as colisões e reconstrói a grade bloqueada durante a montagem da ilha.
- Mantém o vão central do portal de retorno caminhável para permitir a aproximação e a interação.
- Amplia a validação de assets para exigir colisões válidas nas 15 estruturas da Nova Ilha.
- Versão PATCH: 2.35.8 → 2.35.9.

## 2.35.8 — Aplica as coordenadas finais da Nova Ilha (03/12/2026)

- Atualiza as posições das 15 estruturas com as coordenadas aprovadas no editor.
- Move o portal de retorno para (1921, 271) e reposiciona o ponto de aproximação para (1921, 471), mantendo a área de interação e a escala visual.
- Preserva os oito assets decorativos, as alturas individuais e o restante da configuração da ilha.
- Versão PATCH: 2.35.7 → 2.35.8.

## 2.35.7 — Adiciona editor de posicionamento da Nova Ilha (03/12/2026)

- Reintroduz o editor temporário de layout por toque, agora exclusivo da Nova Ilha (`?layoutEditor=1`).
- Permite selecionar e arrastar individualmente as 15 estruturas e o portal, com atualização da profundidade visual conforme a coordenada Y.
- Exibe e copia em um único bloco as coordenadas X/Y de todas as instâncias, identificadas por seus IDs estáveis.
- Guarda rascunho no armazenamento local do aparelho; não altera o catálogo, o layout publicado nem o save do jogador.
- Mantém o arraste da câmera em áreas vazias e bloqueia comandos de movimento do personagem enquanto o editor está ativo.
- Versão PATCH: 2.35.6 → 2.35.7.

## 2.35.6 — Remove a armadilha e duplica os quatro objetos destacados da Nova Ilha (03/12/2026)

- Remove a armadilha de boca (rock3) do layout, do carregamento de estruturas e do repositório de assets da Nova Ilha.
- Adiciona exatamente uma segunda instância de cada objeto marcado em amarelo: planta espinhosa, ossos, planta de olhos verdes e planta de tentáculos.
- Mantém as demais decorações e as escalas individuais já configuradas.
- Atualiza a validação para exigir 15 instâncias, oito assets decorativos e duas instâncias de cada um dos quatro objetos destacados.
- Versão PATCH: 2.35.5 → 2.35.6.

## 2.35.5 — Remove a planta de mandíbulas e varia as escalas da Nova Ilha (03/12/2026)

- Remove completamente a planta de mandíbulas da configuração de assets e do layout ativo da Nova Ilha.
- Define alturas visuais individuais para todas as 12 instâncias decorativas, variando de 200 a 380 unidades; pedras, ruínas e plantas deixam de compartilhar uma escala uniforme.
- Mantém as posições dos demais objetos e a escala do portal.
- Atualiza a validação para exigir 12 instâncias, nove assets utilizados e ausência da planta de mandíbulas.
- Versão PATCH: 2.35.4 → 2.35.5.

## 2.35.4 — Ajusta objetos e portal da Nova Ilha (03/12/2026)

- Remove a instância extra da planta de mandíbulas destacada na referência, mantendo o asset e a instância original.
- Aumenta o portal de pedra para a escala visual 1,1088, igual à configuração do portal da Ilha 2.
- Aumenta e diferencia as alturas visuais das três instâncias de pedras (320, 240 e 360 unidades).
- Atualiza a validação do layout para 13 instâncias.
- Versão PATCH: 2.35.3 → 2.35.4.

## 2.35.3 — Adiciona objetos destacados e portal à Nova Ilha (03/12/2026)

- Adiciona uma segunda instância da planta de mandíbulas, da planta com olho, da rocha com olhos e das ruínas marcadas na referência; mantém os dez assets distintos originais.
- Integra o portal de pedra já presente na pasta da Ilha 3 e configura sua interação para abrir o seletor de destinos.
- Atualiza a validação para exigir 14 instâncias, os dez assets distintos e o portal configurado.
- Versão PATCH: 2.35.2 → 2.35.3.

## 2.35.1 — Corrige o acesso ao seletor de ilhas no menu (03/12/2026)

- Adiciona a opção “Ilhas” ao menu HTML ativo, permitindo abrir o seletor e retornar a outros destinos a partir da Nova Ilha.
- Ajusta a grade do menu para três linhas e preserva área de toque mínima de 44 px para os cinco destinos.
- Restaura `MenuPanel.js`, que não é utilizado pelo fluxo HTML atual.
- Versão PATCH: 2.35.0 → 2.35.1.

## 2.35.0 — Disponibiliza a terceira ilha para exploração (03/12/2026)

- Cadastra a Nova Ilha (`island-03`) com o terreno WebP RGBA de 3072 × 3072 enviado para `public/assets/world/islands/island-03/ilha_pantano_sem_arvores_3072x3072_q95.webp`.
- Carrega o terreno sob demanda, cria a máscara caminhável pelo canal alfa e define um ponto de entrada central; não inventa decoração, monstros, áudio regional ou interações ainda não definidos.
- Adiciona “Viajar entre ilhas” ao menu principal para abrir o seletor também na nova ilha e permitir o retorno a outros destinos.
- Inclui validação de presença, formato WebP e canal alfa dos terrenos cadastrados no prebuild.
- O arquivo acrescenta cerca de 2,72 MB ao pacote e ocupa aproximadamente 36 MiB como textura RGBA decodificada.
- Versão MINOR: 2.34.36 → 2.35.0.

## 2.34.36 — Prepara a pasta de assets da terceira ilha (03/12/2026)

- Cria `public/assets/world/islands/island-03/` e documenta o caminho reservado para a imagem final do terreno: `terrain.webp`.
- Não cadastra nem carrega uma nova ilha; a integração depende do envio e da aprovação da imagem e dos dados específicos.
- Versão PATCH: 2.34.35 → 2.34.36.

## 2.34.35 — Amplia novamente os números de dano (03/12/2026)

- Aumenta em 100% o tamanho dos números flutuantes de dano, de 28 px para 56 px, e o contorno de 6 px para 12 px.
- Preserva o dano efetivamente aplicado, as cores, a animação e a limpeza dos elementos ao encerrar a cena.
- Versão PATCH: 2.34.34 → 2.34.35.

## 2.34.34 — Corrige os tiques do Decreto da Ruína (03/12/2026)

- O campo do Decreto da Ruína reavalia os inimigos vivos a cada tique, em vez de manter somente a lista de alvos do lançamento.
- Inimigos que entram no raio passam a receber os próximos tiques; inimigos que saem deixam de receber dano.
- Mantém raio, dano por segundo, duração, custo, recarga e efeito visual.
- Versão PATCH: 2.34.33 → 2.34.34.

## 2.34.33 — Aumenta os números de dano (03/12/2026)

- Dobra o tamanho dos números flutuantes de dano, de 14 px para 28 px, e ajusta o contorno de 3 px para 6 px.
- Preserva o valor efetivamente aplicado, as cores, a animação e a limpeza dos elementos ao encerrar a cena.
- Versão PATCH: 2.34.32 → 2.34.33.

## 2.34.32 — Exibe números de dano sobre os combatentes (03/12/2026)

- Adiciona números pequenos e flutuantes sobre o jogador, monstros e Bosses quando recebem dano efetivo.
- Usa o evento central `DAMAGE_APPLIED`, exibindo o valor realmente descontado da vida após defesa e modificadores.
- Libera textos, tweens e inscrição no pipeline ao encerrar a cena.

## 2.33.12 — Extrai as habilidades ativas em executores próprios (03/12/2026)

- Substitui o adaptador genérico scene-ability por executores dedicados para Decreto da Ruína, Regeneração Orca, Ruptura Sísmica e Gosma Azul.
- Move a lógica de marcação, explosão, cura periódica, impacto em área, atordoamento e projétil para os handlers de efeitos.
- Game.js deixa de conter ramificações específicas das quatro habilidades; a cena mantém somente adaptadores genéricos de animação, entidades, agenda e projéteis.
- Mantém os parâmetros, custos, recargas, dano e efeitos visuais definidos no catálogo.
- Versão PATCH: 2.33.11 → 2.33.12.

## 2.33.11 — Conecta os serviços de execução dos efeitos (03/12/2026)

- Conecta `AbilityRuntime` aos adaptadores de dano de monstros/Bosses, cura, energia e projéteis do jogo.
- Corrige a coleta de entidades para habilidades com seleção de área.
- O executor `damage` agora propaga a falha do serviço, permitindo reverter custo de energia e evitar iniciar a recarga quando o efeito não executa.
- Mantém `scene-ability` somente como adaptador dos efeitos específicos que ainda dependem da cena Phaser.
- Versão PATCH: 2.33.10 → 2.33.11.

## 2.33.10 — Preserva os dados de dano base e intimidade no runtime (03/12/2026)

- `AbilityRuntime.buildActiveAbility()` mantém `baseDamage` e `intimacyBonus` ao calcular o dano escalado, preservando o contrato de dados usado pelos efeitos e testes.
- Versão PATCH: 2.33.9 → 2.33.10.

## 2.33.9 — Remove os métodos legados de habilidades e separa skins (03/12/2026)

- Remove de `WaifuAbilitySystem` os métodos de ativação, recarga, slots e aliases `ManualAbility`; a classe fica restrita à sincronização de skins.
- `GameSystemsBootstrap`, `Game` e `HtmlGameUI` usam exclusivamente `AbilityRuntime` para slots, ativação manual, ativação automática, energia e recarga.
- Move o agregador de atributos para `PassiveModifierAggregator`, compartilhado pelo runtime e pelos testes.
- Remove o fallback `activeWaifuAbilityIds` e a criação automática de IDs com prefixo `legacy`; saves antigos não recebem mais essas conversões.
- Renomeia os controles de skin na UI e atualiza os testes para as APIs definitivas.
- Versão PATCH: 2.33.8 → 2.33.9.

## 2.33.8 — Centraliza a ativação e a recarga das habilidades (03/12/2026)

- Declara no catálogo o custo, o tipo de alvo e o executor de cada habilidade ativa: Decreto da Ruína, Regeneração Orca, Ruptura Sísmica e Gosma Azul.
- `AbilityRuntime` passa a fornecer os três slots da HUD, resolver alvo, validar energia, cobrar custo, controlar recarga por instância e escalar dano pela intimidade.
- A ativação manual e a ativação automática do combate usam o runtime; `HtmlGameUI` lê dele os tempos de recarga.
- O adaptador `scene-ability` mantém os efeitos visuais e operações específicas do Phaser na cena, sem duplicar cobrança de energia ou recarga.
- Adiciona teste da habilidade real da Slime, incluindo dano escalado, consumo de energia e recarga.
- Versão PATCH: 2.33.7 → 2.33.8.

## 2.33.7 — Centraliza a aplicação das passivas no AbilityRuntime (03/12/2026)

- Move a aplicação de passivas de atributos de `WaifuAbilitySystem` para `AbilityRuntime`, mantendo os valores e a escala por intimidade.
- `GameSystemsBootstrap` conecta o runtime ao adaptador `Player.setWaifuPassiveModifiers`; equipar, desequipar e evoluir intimidade reconciliam atributos e efeitos condicionais no mesmo ciclo.
- `WaifuAbilitySystem` permanece responsável pelas habilidades ativas atuais e pela sincronização de skins.
- Adiciona teste de integração do agregador para Orca, Azrathia e Slime em níveis distintos de intimidade.
- Versão PATCH: 2.33.6 → 2.33.7.

## 2.33.6 — Integra as passivas condicionais ao runtime de habilidades (03/12/2026)

- Move Pacto Infernal, Marca da Condenação e Herança Abissal para descritores declarativos no catálogo, preservando os valores e condições existentes.
- Integra `AbilityRuntime` ao `GameSystemsBootstrap`, usando `CombatEventPipeline`, `DamagePipeline`, `StatusSystem` e `EffectRegistry`; listeners, modificadores e status são removidos ao desequipar a carta ou encerrar a cena.
- Mantém o acúmulo de marcas do Decreto da Ruína na cena como parte da habilidade ativa; a migração das habilidades ativas continua pendente.
- Soma modificadores percentuais antes de aplicá-los, preservando o bônus combinado anterior de +12% por marca e até +20% por eliminações.
- Adiciona testes para passivas condicionais, acúmulos, conversão de energia e expiração de status; amplia a validação do catálogo para passivas declarativas.
- Versão PATCH: 2.33.5 → 2.33.6.

## 2.33.5 — Ajusta a reconciliação de passivas e modificadores (03/12/2026)

- Evita registrar listeners duplicados quando o equipamento é reconciliado novamente.
- Permite remover todos os modificadores associados à instância de uma carta, incluindo modificadores individuais de passivas.
- Versão PATCH: 2.33.4 → 2.33.5.

## 2.33.4 — Adiciona o núcleo modular de execução de habilidades (03/12/2026)

- Cria `DamagePipeline`, `StatusSystem`, `EffectRegistry`, `TargetingResolver` e `AbilityRuntime`, com executores isolados por tipo de efeito.
- Amplia `CombatEventBus` com remoção de assinaturas por proprietário e expõe `off(ownerId)` no `CombatEventPipeline`.
- Adiciona testes unitários para o núcleo genérico, incluindo multiplicadores percentuais entre fontes.
- O catálogo e a integração do `Game.js` permanecem inalterados nesta etapa; a migração continua nas próximas fases.
- Versão PATCH: 2.33.3 → 2.33.4.

## 2.33.3 — Caracteriza o comportamento atual das habilidades das cartas (03/12/2026)

- Adiciona testes de referência para os parâmetros ativos das quatro cartas, escalonamento por intimidade, agregação das passivas de atributo, recarga por instância e rejeição de ativação.
- Caracteriza o relógio de simulação dos status e efeitos periódicos, além da ordem dos eventos do pipeline de dano.
- Esta etapa registra o comportamento anterior à migração; não altera runtime, balanceamento, assets ou saves.
- Versão PATCH: 2.33.2 → 2.33.3.

## 2.32.17 — Corrige os status de Hécathria na Casa

- Exibe o dano do Decreto da Ruína a partir do ataque atual, do percentual por marca e do limite de acúmulos, em vez de apresentar dano zero.
- Exibe Pacto Infernal, Marca da Condenação e Herança Abissal como efeitos condicionais, com seus percentuais, limites e duração.
- Centraliza os parâmetros desses efeitos no catálogo e faz o combate consumir os mesmos valores.
- Versão PATCH: 2.32.16 → 2.32.17.

## 2.32.15 — Renomeia Ogra para Orca e ajusta sua origem de drop

- Renomeia a carta Ogra para Orca, atualizando seu identificador e os nomes internos da habilidade e das passivas, sem alterar seus efeitos ou a arte existente.
- Remove Orca da tabela do Sentinela Caído; Azrathia permanece como drop do Boss com chance de 20%.
- Adiciona Orca à tabela do monstro Orc, com chance de 20% por derrota elegível e pesos de qualidade S 1%, A 2%, B 3%, C 4% e D 90%.
- Versão PATCH: 2.32.14 → 2.32.15.

## 2.32.14 — Alinha as ações das cartas equipadas

- Alinha o topo das três cartas do Perfil, evitando que o botão de habilidade extra desloque verticalmente a carta que o contém.
- Mantém os botões REMOVER, DETALHES e o controle de habilidade abaixo da arte.
- Versão PATCH: 2.32.13 → 2.32.14.

## 2.32.13 — Organiza os detalhes das habilidades no Perfil

- Substitui as descrições comprimidas sob cada carta por um botão **DETALHES**.
- Abre as habilidades ativas e passivas em uma área de largura integral, com rolagem própria e retorno às três cartas equipadas.
- Mantém os controles de remover e transformação Slime separados.
- Versão PATCH: 2.32.12 → 2.32.13.

## 2.32.11 — Integra o ícone e o efeito visual da Regeneração Ogrina

- Adiciona o ícone SVG próprio à habilidade ativa da Ogra.
- Integra os 16 quadros PNG RGBA do efeito Dawnlight Sanctuary Ally Healing, extraídos do pacote VFX versionado na `main`; a animação dourada discreta é exibida sobre a protagonista ao ativar a cura periódica.
- Mantém os parâmetros de cura existentes: 10 de vida/s durante 3 s, sem custo de energia e recarga de 15 s.
- Versão PATCH: 2.32.10 → 2.32.11.

## 2.32.9 — Adiciona o ícone do Decreto da Ruína

- Cria o ícone vetorial SVG do Decreto da Ruína e o vincula à habilidade ativa de Hécathria.
- Estende o validador de assets para conferir dimensões de ícones SVG, mantendo os limites de tamanho existentes.
- Versão PATCH: 2.32.8 → 2.32.9.

## 2.32.8 — Faz o Decreto da Ruína acompanhar a protagonista

- O círculo visual acompanha a posição da protagonista durante toda a duração da habilidade, mantendo-a no centro.
- Aumenta o raio do campo e da marcação de inimigos de 220 para 400 unidades.
- Versão PATCH: 2.32.7 → 2.32.8.

## 2.32.7 — Ajusta duração e centro do Decreto da Ruína

- A animação visual permanece ativa durante os 4 segundos de duração das marcas e reinicia em loop até o término.
- O campo visual e a área de aplicação das marcas passam a ser centrados na posição da protagonista.

## 2.32.6 — Integra a animação do Decreto da Ruína

- Carrega os 15 quadros PNG enviados e reproduz a animação Sanguine Ritual Vortex uma vez no ponto de aplicação da habilidade, dimensionada pelo raio configurado.
- Adiciona validação dos quadros VFX no prebuild (sequência, PNG RGBA e dimensões 256 × 256).
- Versão PATCH: 2.32.5 → 2.32.6.

## 2.32.5 — Prepara o diretório do VFX de Hécathria

- Cria o caminho `public/assets/effects/waifus/hecathria/decreto-da-ruina/` com instruções para colocar os 15 quadros PNG do efeito.
- Registra que o asset está reservado para integração; a animação ainda não é carregada nem reproduzida no jogo.
- Versão PATCH: 2.32.4 → 2.32.5.

## 2.32.4 — Integra as habilidades de Hécathria

- Adiciona Decreto da Ruína: marca inimigos em raio 220 por 4 s; golpes da protagonista acumulam até cinco marcas por alvo; ao expirar, cada marca causa 20% do ataque. Recarga de 20 s e custo de 30 energia.
- Adiciona Pacto Infernal (converte 8% do dano recebido em energia, limitado a 8 por golpe), Marca da Condenação (+12% de dano contra alvos marcados) e Herança Abissal (+4% de dano por eliminação, até 20%, durante 6 s; novas eliminações renovam a duração).
- Integra os efeitos ao CombatEventPipeline e ao EffectRuntime, preservando a expiração pelo relógio da simulação e removendo listeners no shutdown.
- Versão PATCH: 2.32.3 → 2.32.4.

## 2.32.3 — Preserva a duração de atordoamentos sobrepostos

- Corrige o registro do status para que a expiração acompanhe a maior duração efetiva quando um novo atordoamento é aplicado antes do anterior terminar.
- Adiciona teste de regressão para sobreposição e expiração do status.
- Versão PATCH: 2.32.2 → 2.32.3.

## 2.32.2 — Conclui a integração da arquitetura de efeitos de combate

- Centraliza no EffectRuntime o início e a expiração de efeitos temporários, incluindo eventos de ciclo de vida e efeitos periódicos.
- Regeneração Ogrina usa a API periódica do runtime; Ruptura Sísmica e Impacto Sísmico do Sentinela Caído registram atordoamento pela mesma API de status.
- EffectRuntime passa a ser o único adaptador de status de atordoamento para o contrato de movimento/IA (applyStun); o pipeline continua sendo a fronteira única de dano para jogador, monstros e Bosses.
- Adiciona regressões para status, efeitos periódicos e integração do atordoamento do Boss, sem alterar valores de habilidades.
- Versão PATCH: 2.32.1 → 2.32.2.

## 2.32.1 — Integra status temporário de atordoamento ao runtime

- Ruptura Sísmica registra o atordoamento dos alvos no `EffectRuntime`/`EffectScheduler`, mantendo o contrato de bloqueio da IA e a duração já definida no catálogo.
- Mantém o dano da habilidade no fluxo existente de `MonsterManager` e `CombatEventPipeline`; não altera números, recarga, custo de energia ou área.

## 2.31.1 — Corrige a ativação da cura da Ogra (02/12/2026)

- Permite concluir a ativação manual de Regeneração Ogrina sem alvo, registrando o alvo como nulo em vez de acessar uma referência inexistente.
- Versão PATCH: 2.31.0 → 2.31.1.

## 2.31.0 — Adiciona as habilidades da Ogra (02/12/2026)

- Adiciona Regeneração Ogrina: cura 10 pontos de vida por segundo durante 3 segundos (30 no total), sem custo de energia e com recarga de 15 segundos.
- A ativa é manual, pode ser usada sem alvo e não é acionada automaticamente pelo sistema de autoataque.
- Adiciona Regeneração Brutal (+1,5 regeneração de vida por segundo) e Vitalidade Colossal (+150 vida máxima), aplicadas enquanto a carta está equipada.
- Integra a cura gradual ao ciclo de eventos da cena e mantém o limite de vida máxima do protagonista.
- Versão MINOR: 2.30.20 → 2.31.0.

## 2.30.20 — Corrige a orientação das animações do Orc da Ilha 1 (02/12/2026)

- Corrige o mapeamento das linhas dos quatro spritesheets do Orc para a ordem visual real: sul/frente, oeste/perfil à esquerda, leste/perfil à direita e norte/costas.
- Mantém o mapeamento centralizado na configuração compartilhada das animações, sem inverter vetores no renderer ou alterar os PNGs.
- Atualiza a documentação dos spritesheets e o estado atual do projeto.
- Versão PATCH: 2.30.19 → 2.30.20.

## 2.30.19 — Corrige a orientação direcional do Sentinela Caído (02/12/2026)

- Restaura o mapeamento direto entre o vetor de movimento da IA e os sprites nomeados norte, sul, leste e oeste.
- Preserva a sequência original dos quadros de corrida e combate e não altera os arquivos de arte.
- Atualiza a regressão direcional para refletir a orientação correta nas quatro direções.
- Versão PATCH: 2.30.18 → 2.30.19.

## 2.30.16 — Padroniza a identidade do Boss Sentinela Caído (02/12/2026)

- Padroniza a definição do Boss com o ID `sentinela-caido` e o nome oficial `Sentinela Caído`.
- Alinha o catálogo, carregador de assets, prefixos de textura/animação, encontro da Ilha 2 e tabela de drops à identidade do Boss.
- Atualiza testes, validadores e documentos para refletir a identidade oficial do Boss; o diretório dos sprites existente é mantido sem alterar os PNGs.
- A espécie comum cadastrada na Ilha 1 é o Orc da Clava; o Boss permanece uma definição independente.
- Versão PATCH: 2.30.15 → 2.30.16.

## 2.30.15 — Corrige a orientação das animações do Sentinela Caído (02/12/2026)

- Corrige o mapeamento entre o vetor de movimento da IA e os sprites direcionais: cada movimento seleciona o lado correspondente nos arquivos de arte.
- Restaura a ordem original dos quadros nas animações de corrida; a inversão temporal anterior não corrigia a orientação visual.
- Aplica o mapeamento às animações direcionais de repouso, corrida e combate.
- Adiciona regressões para as quatro direções e para a sequência original dos quadros.
- Versão PATCH: 2.30.14 → 2.30.15.

## 2.30.14 — Ajusta a corrida e escala do Sentinela Caído (02/12/2026)

- Reproduz os oito quadros da corrida em ordem inversa nas quatro direções, corrigindo o ciclo de movimento que fazia o Sentinela Caído parecer correr para trás.
- Mantém a sequência original dos quadros de combate.
- Aumenta a escala visual do Sentinela Caído de 4× para 6× (+50%).
- Adiciona testes de regressão para a ordem dos quadros e para a escala.
- Versão PATCH: 2.30.13 → 2.30.14.

## 2.30.13 — Adiciona Ogra ao Bestiário e ao drop do Sentinela Caído (02/12/2026)

- Cadastra Ogra no catálogo de waifus com raridade fixa Incomum e arte original `assets/cards/waifus/ogra.webp`.
- A carta aparece na categoria Waifus do Bestiário por meio da galeria compartilhada, sem criar componente ou arte duplicada.
- Adiciona Ogra à tabela de drops do Sentinela Caído com 20% de chance independente da carta Azrathia; ambas usam os pesos de qualidade já existentes.
- Mantém a raridade fixa da carta separada da qualidade sorteada em cada aquisição.
- Atualiza o estado atual do projeto.
- Versão PATCH: 2.30.12 → 2.30.13.

## 2.30.12 — Corrige o alinhamento e a rolagem da Jaula (02/12/2026)

- Corrige a causa do corte da primeira fileira: a grade usava `align-content: center` mesmo quando o conteúdo excedia a área rolável, criando overflow negativo inacessível no topo.
- Alinha as linhas da coleção ao início do conteúdo (`align-content: start`), mantendo as linhas dimensionadas pelo conteúdo.
- Preserva a rolagem vertical nativa e adiciona contenção do overscroll e declaração explícita de gesto vertical por toque.
- Adiciona teste Playwright com várias cartas para medir a primeira fileira no topo e a última carta no fim da rolagem.
- Versão PATCH: 2.30.11 → 2.30.12.

## 2.30.11 — Reutiliza inscrição interna das cartas de waifu nos monstros (02/12/2026)

- Remove a inscrição CSS exclusiva dos monstros.
- Renderiza o nome na mesma área interna e com a mesma estrutura de inscrição já usada pelas cartas de waifu; sem faixa, fundo ou rótulo adicional.
- Altera o nome de exibição do monstro Orc da Clava para somente Orc.
- Adiciona regressão visual para conferir os nomes Slime e Orc dentro das próprias cartas.
- Versão PATCH: 2.30.10 → 2.30.11.

## 2.30.9 — Corrige nome da carta Slime e restaura Bestiário (02/12/2026)

- A carta que antes aparecia como “Donzela Slime” passa a exibir somente “Slime” nas apresentações das cartas e na recompensa de drop; na Jaula, a qualidade continua antes do nome.
- A carta Slime permanece na categoria Waifus do Bestiário; removida a exclusão indevida.
- Corrigido o caminho da arte para o arquivo WebP oficial existente (`card_slime.webp`).
- Corrigido o motivo da falha do deploy 2.30.8: o catálogo apontava para `card_slime.png`, arquivo inexistente; o build falhava no validador de assets antes do Vite.
- Versão PATCH: 2.30.8 → 2.30.9.

## 2.30.8 — Simplifica inscrições e ajusta Bestiário (02/12/2026)

- As inscrições das cartas de waifus passam a exibir somente o nome; removidos os textos de raridade e nível de intimidade da faixa.
- Na Jaula, a qualidade individual aparece antes do nome: Plebeia, Nobre, Dama, Princesa ou Rainha.
- Cartas de monstros recebem faixa de inscrição com somente o nome, sem texto de raridade.
- Donzela Slime continua na coleção e na progressão, mas deixa de aparecer na categoria Waifus do Bestiário.
- A apresentação do nível de intimidade será definida em uma alteração posterior.
- Versão PATCH: 2.30.7 → 2.30.8.

# 2.30.7 — Padroniza raridade, qualidade e molduras de cartas (02/12/2026)

- Consolida as raridades em Comum, Incomum, Raro, Épico e Lendário.
- Consolida as qualidades das waifus em Plebeia, Nobre, Dama, Princesa e Rainha; D/C/B/A/S permanecem como identificadores internos legados.
- Define raridade para as cartas cadastradas: Slime e Orc da Clava Comum; Azrathia Épico; Hécathria Lendário; Donzela Slime Comum.
- Aplica molduras CSS às cartas de monstros: Bronze/Comum, Prata/Incomum, Ouro/Raro, Esmeralda/Épico e Diamante/Lendário. Boss permanece sem essa camada e waifus mantêm moldura incorporada à arte.
- Atualiza contratos técnicos, guia de assets, estado do projeto e agente.md.
- Versão PATCH: 2.30.6 → 2.30.7.

# 2.30.6 — Renomeia a pasta de sprites do Sentinela Caído (02/12/2026)

- Padroniza o diretório dos sprites em `public/assets/bosses/sentinela-caido/`.
- Preserva todos os sprites, nomes de arquivos e subpastas (`idle/`, `run/`, `combat/`) sem alterar seus conteúdos.
- Atualiza o catálogo do Boss, os caminhos esperados no validador e a documentação.
- A identidade técnica do Boss passa a usar `sentinela-caido` em todos os catálogos, encontros, assets e animações.
- Versão PATCH: 2.30.5 → 2.30.6.

# 2.30.5 — Consolida a arte original da Donzela Slime (02/12/2026)

- Define `public/assets/cards/waifus/card_slime.png` como a única arte oficial da Donzela Slime.
- Atualiza catálogo, validação e referências estruturais/visuais para carregar diretamente o PNG original enviado pelo usuário.
- Remove a versão alternativa `card_slime.webp`; nenhuma conversão ou recompressão da arte original é mantida.
- Mantém Azrathia, Hécathria e os símbolos de qualidade, que são assets distintos.
- Remove dos documentos ativos os modelos genéricos de nome/extensão para cartas de waifus e esclarece que não se deve gerar ou duplicar a arte.
- Versão PATCH: 2.30.4 → 2.30.5.

# 2.30.4 — Consolida a carta oficial do monstro Slime (02/12/2026)

- Define `public/assets/cards/monsters/slime/slime.jpg` como a única carta do monstro Slime.
- Atualiza o catálogo do Bestiário e a referência do teste de catálogo para o novo caminho.
- Exclui a cópia antiga `monsters/slime/card.jpg` e a cópia duplicada `waifus/slime.jpg` (mesmo conteúdo binário de `monsters/slime/slime.jpg`).
- Preserva os assets `card_slime.webp` e `card_slime.png`, que pertencem à carta distinta da Donzela Slime, não à carta do monstro.
- Atualiza a documentação e o validador para conferir o JPG oficial 1024 × 1536 (2:3).
- Versão PATCH: 2.30.3 → 2.30.4.

# 2.30.3 — Organiza os assets de carta do Orc da Clava (02/12/2026)

- Padroniza a pasta da carta do Orc da Clava em `orc/`.
- Usa `orc.jpg` como carta do Orc da Clava no Bestiário.
- Mantém somente a arte final referenciada pelo catálogo do Orc da Clava.
- Consolida a entrada do Bestiário na definição existente de Orc, sem duplicar espécie nem alterar spawn, atributos ou combate.
- Atualiza a validação do asset para JPEG 1280 × 1920 (2:3).
- Versão PATCH: 2.30.2 → 2.30.3.

# 2.30.2 — Corrige arte principal do Orc da Clava (02/12/2026)

- Usa `orc.jpg` como imagem principal da carta na grade e no detalhe do Bestiário.
- Mantém `card.jpg` sem uso, sem apagar nem modificar os arquivos enviados.
- Remove o retrato duplicado do verso e valida diretamente o WebP original em proporção 2:3.
- Versão PATCH: 2.30.1 → 2.30.2.

# 2.30.1 — Cadastra Orc da Clava no Bestiário (02/12/2026)

- Adiciona Orc da Clava à categoria Monstros sem habilitar spawn ou alterar o gameplay.
- Usa `assets/cards/monsters/orc/orc.jpg` na galeria do Bestiário.
- Exibe a descrição no verso e mantém os status não cadastrados sem inventar valores de combate.
- Adiciona validação de formato, dimensões, proporção e peso dos dois assets no prebuild.
- Versão PATCH: 2.30.0 → 2.30.1.

# 2.30.0 — Integra spritesheets direcionais do Orc da Clava (02/12/2026)

- Integra os quatro arquivos PNG enviados: alerta, corrida, ataque e morte.
- Confere dimensões 3072 × 1536 px em cada spritesheet, com 8 quadros por linha e 4 direções de 384 × 384 px.
- Carrega os spritesheets como animações Phaser e registra loops direcionais de idle/corrida e animações de ataque/morte de execução única.
- Faz o renderer acompanhar a direção do movimento e do ataque do Orc.
- Habilita o spawn do Orc na Ilha 1, mantendo o limite de 20 além dos 100 Slimes e respawn de 1000 ms.
- Mantém atributos provisórios e corrige a animação de dano para não exibir o ataque do Orc quando ele recebe um golpe.
- Versão MINOR: 2.29.0 → 2.30.0.

# 2.29.0 — Cadastra Orc da Clava e prepara spawn na Ilha 1 (02/12/2026)

- Adiciona a espécie `orc` / Orc da Clava com atributos provisórios e sem drops definidos.
- Configura uma população adicional de até 20 Orcs na Floresta dos Novatos, independente do limite de 100 Slimes.
- Define intervalo de spawn e respawn de 1000 ms, igual ao Slime.
- Cria `public/assets/monsters/orc/` e documenta os quatro spritesheets de origem esperados (alerta, corrida, ataque com clava e morte).
- Mantém o spawn bloqueado até a integração das imagens ao renderer, evitando entidades invisíveis.
- Versão MINOR: 2.28.2 → 2.29.0.

# 2.28.2 — Corrige rolagem da Jaula da oferenda no Android (02/12/2026)

- Torna a grade de cartas rolável verticalmente por toque, com contenção de overscroll e rolagem nativa no mobile.
- Remove qualquer linha implícita da grade para que todas as cartas contribuam corretamente para a altura rolável.
- Versão PATCH: 2.28.1 → 2.28.2.

# 2.28.1 — Ajusta a interface de oferenda da estátua (02/12/2026)

- Remove a confirmação redundante da tela principal; a confirmação fica somente na Jaula, junto à seleção.
- Amplia a carta de Hécathria na tela principal.
- Define a raridade de Hécathria como Lendário, mantendo a qualidade individual aleatória da recompensa.
- Versão PATCH: 2.28.0 → 2.28.1.

# 2.28.0 — Adiciona oferenda progressiva para quebrar o selo da estátua (02/12/2026)

- Simplifica a tela principal: Hécathria em destaque, descrição da oferenda, recompensa com qualidade aleatória e progresso do selo.
- O botão Adicionar Cartas abre a Jaula; é possível selecionar várias instâncias e prepará-las sem consumi-las.
- Somente Confirmar Oferenda consome as cartas selecionadas; cada confirmação pode doar uma parte do total e o progresso é salvo entre sessões.
- Ao completar 20 cartas oferecidas, a estátua concede Hécathria com qualidade aleatória usando os pesos existentes: S 1%, A 2%, B 3%, C 4%, D 90%.
- Versão MINOR: 2.27.1 → 2.28.0.

# 2.27.0 — Adiciona troca de cartas na estátua da Ilha 2 (02/12/2026)

- Torna a estátua do mago do Cordilheira Nefasta interativa, usando a aproximação e o toque já empregados pelo portal.
- Adiciona Hécathria ao catálogo usando o arquivo de carta já existente na main.
- Cria painel próprio que exibe Hécathria, exige 20 cartas quaisquer da coleção e mostra a quantidade disponível.
- A confirmação remove 20 instâncias, concede Hécathria com qualidade inicial D, atualiza Casa/equipamento e grava a operação imediatamente; uma confirmação por abertura do painel evita troca duplicada por toque repetido.
- Versão MINOR: 2.26.0 → 2.27.0.

# 2.26.0 — Integra as quatro habilidades de Azrathia (02/12/2026)

- Adiciona Ruptura Sísmica: onda de choque em área de 3 m, 28 de dano, atordoamento de 1,5 s, 25 de energia e recarga de 12 s; dano escala +2 por nível de intimidade.
- Adiciona Couraça do Sentinela (+8 defesa), Fúria Ancestral (+15% velocidade de ataque) e Resistência Colossal (+100 vida máxima), com escalonamento por intimidade.
- Integra o atordoamento ao movimento e combate de monstros e Bosses, incluindo interrupção da preparação de habilidade do Boss.
- Adiciona ícone WebP quadrado de Ruptura Sísmica e efeito visual expansivo com rachaduras no solo; o prebuild valida os ícones de habilidades.
- O Bestiário usa o catálogo existente para exibir a habilidade ativa e as três passivas.
- Versão MINOR: 2.25.6 → 2.26.0.

# 2.25.6 — Classifica Azrathia como Tank de raridade Épica (02/12/2026)

- Define a raridade fixa de Azrathia como Épico (É) e sua função como Tank.
- O Bestiário apresenta Épico na identificação da carta e Tank no verso, sem adicionar descrição, habilidades, passivas ou atributos.
- Mantém inalterados o drop exclusivo do Sentinela Caído (20%) e os pesos de qualidade individual D/C/B/A/S.
- Versão PATCH: 2.25.5 → 2.25.6.

# 2.25.5 — Adiciona Azrathia ao Bestiário e ao drop do Boss (02/12/2026)

- Cadastra Azrathia no catálogo de waifus e na categoria Waifus do Bestiário, usando a arte existente `azrathia.webp`.
- Configura Azrathia como drop exclusivo do Sentinela Caído: 20% de chance, com os mesmos pesos de qualidade da Donzela Slime (S 1%, A 2%, B 3%, C 4%, D 90%).
- A carta adquirida entra na coleção e registra o Boss de origem; nenhuma descrição, habilidade, passiva ou skin foi adicionada.
- Inclui validação de formato e proporção 2:3 para as cartas cadastradas.
- Versão PATCH: 2.25.4 → 2.25.5.

# 2.25.4 — Amplia a HUD do Boss para leitura à distância (02/12/2026)

- Aumenta o nome do Boss para 32 px, com contorno mais espesso.
- Amplia a barra de HP para 220 × 18 unidades e reposiciona os elementos para manter a leitura acima do Boss.
- Mantém o acompanhamento de posição, vida e visibilidade da entidade.
- Versão PATCH: 2.25.3 → 2.25.4.

# 2.25.3 — Exibe habilidades do Boss e sua vida no mapa (02/12/2026)

- O verso da carta do Sentinela Caído passa a detalhar Impacto Sísmico e Fúria usando os parâmetros já implementados no combate.
- O mapa passa a exibir o nome do Boss e uma barra de HP logo abaixo, acompanhando movimento, vida e visibilidade da entidade.
- Preserva dano, preparação, raio, duração do atordoamento, recarga e limiar/bônus de Fúria.
- Versão PATCH: 2.25.2 → 2.25.3.

# 2.25.2 — Adiciona a carta do Sentinela Caído ao Bestiário (02/12/2026)

- Conecta a arte `sentinela_caido.jpg` ao Boss da Ilha 2, com nome e descrição próprios no Bestiário.
- O verso da carta exibe a descrição e mantém os atributos cadastrados; a frente usa a mesma mecânica de virar das cartas de monstros.
- Estende o validador de assets para confirmar a presença e a assinatura JPEG da carta.
- Versão PATCH: 2.25.1 → 2.25.2.

# 2.25.1 — Ajusta a sinalização do Impacto Sísmico (01/12/2026)

- Altera o círculo de preparação do Impacto Sísmico para vermelho, com preenchimento translúcido e contorno vermelho mais intenso.
- Mantém o protagonista na animação Parado durante o stun: o catálogo atual não possui animação/asset exclusivo de atordoamento, então a locomoção parada é o comportamento previsto.
- Adiciona teste de regressão para as cores do indicador de área.
- Versão PATCH: 2.25.0 → 2.25.1.

# 2.25.0 — Adiciona habilidades ao Sentinela Caído (01/12/2026)

- Adiciona Impacto Sísmico: o Sentinela Caído fica imóvel por 2 segundos, sinaliza uma área circular de 3 metros (225 unidades), atordoa por 3 segundos os alvos que permanecerem dentro dela e respeita recarga de 8 segundos.
- Abaixo de 40% de vida, o Sentinela Caído recebe +50% de velocidade de ataque; o efeito é calculado em runtime sem alterar os atributos-base imutáveis e é removido ao restaurar a vida.
- Integra o sistema de habilidades ao ciclo fixo de gameplay, inclui limpeza do telegraph e suporte a stun no movimento/combate do jogador.
- Adiciona testes de regressão para preparação, área, duração do stun, limiar de fúria e bloqueio de movimento/ataque.
- Versão MINOR: 2.24.40 → 2.25.0.

# 2.24.40 — Aumenta a vida do Sentinela Caído para testes (01/12/2026)

- Define a vida máxima do Sentinela Caído em 400 pontos, mantendo os demais atributos inalterados.
- Atualiza o teste para confirmar que a entidade nasce com 400/400 de vida.
- Versão PATCH: 2.24.39 → 2.24.40.

# 2.24.39 — Amplia o Sentinela Caído e reduz o respawn (02/12/2026)

- Aumenta a escala de renderização do Sentinela Caído para 4× (68×68 → 272×272 pixels), incluindo a sombra proporcional.
- Reduz o respawn do encontro da Caverna de Musgo na Ilha 2 de 120 para 10 segundos; o contador continua persistido entre sessões.
- Atualiza o teste de regressão do tempo de respawn.
- Versão PATCH: 2.24.38 → 2.24.39.

# 2.24.38 — Preserva o tempo de respawn do Sentinela Caído entre sessões (02/12/2026)

- Registra o instante de respawn no armazenamento local do dispositivo; ao retornar à Ilha 2, o Sentinela Caído só reaparece quando os 120 segundos tiverem passado, mesmo após sair da ilha ou recarregar o jogo.
- Atualiza a direção das animações de corrida e combate conforme o Sentinela Caído muda de orientação.
- Versão PATCH: 2.24.37 → 2.24.38.

# 2.24.37 — Orienta o Sentinela Caído ao jogador durante o ataque (02/12/2026)

- Faz o Sentinela Caído virar para a posição do jogador antes de executar a animação de combate.
- Ao receber dano, o Sentinela Caído usa a pose estática em vez de disparar indevidamente sua própria animação de ataque.
- Versão PATCH: 2.24.36 → 2.24.37.

# 2.24.36 — Ajusta a ativação e perseguição do Sentinela Caído (02/12/2026)

- Ativa a IA ao entrar no raio de 750 unidades (10 m), reaproveitando a faixa de perseguição já usada pelos monstros; fora dela, o Sentinela Caído permanece sem simulação individual.
- Permite que o Sentinela Caído persiga o jogador e use os sprites de corrida antes de entrar no alcance de ataque.
- Corrige os testes do catálogo para validar os caminhos reais enviados.
- Versão PATCH: 2.24.35 → 2.24.36.

# 2.24.35 — Integra o Sentinela Caído como Boss da Caverna de Musgo (02/12/2026)

- Liga os sprites finais do Sentinela Caído: repouso estático, corrida e combate em quatro direções; o repouso usa a única pose enviada nas quatro direções.
- Ativa um encontro único junto à Caverna de Musgo na Ilha 2, com respawn de 120 segundos após a derrota.
- Reutiliza a simulação de movimento, seleção de alvo e combate sem misturar a definição do Boss com o catálogo de monstros; IA do Sentinela Caído só ativa no raio de combate e usa ataque básico.
- Adiciona validação de dimensões, quadros e transparência dos PNGs ao prebuild. Validação visual e de combate no Android pendente.
- Versão PATCH: 2.24.34 → 2.24.35.

# 2.24.34 — Prepara diretórios dos sprites do Boss Sentinela Caído (01/12/2026)

- Cria `public/assets/bosses/sentinela-caido/` com subpastas `idle/`, `run/` e `combat/`, mantidas no Git por arquivos `.gitkeep`.
- Documenta os nomes esperados para as quatro direções em cada estado; nenhum sprite final foi incluído ou alterado.
- Versão PATCH: 2.24.33 → 2.24.34.

# 2.24.32 — Pausa experimental de mipmaps nas árvores da ilha inicial (02/12/2026)

- Desativa temporariamente o uso de mipmaps nas três texturas de árvores da Floresta dos Novatos, usando filtro linear durante a criação dessas texturas.
- Mantém o TreeTexturePipeline, preparação POT, extensão de bordas e opção reversível; mipmaps continuam habilitados por padrão nas ilhas sem configuração explícita.
- O filtro global anterior do renderer é restaurado imediatamente após a preparação.
- Adiciona cobertura de regressão para o modo pausado; testes não executados por solicitação do usuário. Build e deploy serão verificados pelo CI; resultado visual depende da validação Android.
- Versão PATCH: 2.24.31 → 2.24.32.

# 2.24.31 — Unifica as coordenadas lógicas de câmera, HUD e entrada (02/12/2026)

- Centraliza o redimensionamento do buffer físico em `CanvasResolutionController`; as cenas recebem um único evento com dimensões lógicas e proporção física.
- `CameraController` expõe uma interface lógica em pixels CSS para viewport, zoom, scroll e conversão de coordenadas; a tradução para o viewport físico do Phaser fica isolada nessa fronteira.
- Remove conversões DPR duplicadas da pinça, arraste, toque no mapa e hit testing DOM da HUD.
- Câmeras de HUD usam origem no canto superior esquerdo e zoom ancorado nessa origem, eliminando offsets manuais de scroll.
- Mantém o limite de renderização DPR 2 e os assets originais; custo de preenchimento do canvas permanece proporcional à resolução física.
- Testes e build não executados por solicitação do usuário; validação visual, gestos e desempenho no Android pendentes.
- Versão PATCH: 2.24.30 → 2.24.31.

# 2.24.30 — Corrige a origem da câmera da HUD em HiDPI (02/12/2026)

- Corrige a transformação da câmera da cena GameUI: o zoom físico do canvas agora compensa o deslocamento em torno do centro da viewport, mantendo a origem lógica no canto superior esquerdo.
- A barra de vida/energia volta a ficar centralizada e totalmente visível; o botão MENU retorna à posição superior esquerda e mantém a área de toque alinhada.
- Causa identificada na captura Android da 2.24.29: a câmera usava zoom DPR com scroll zero, deslocando os objetos de HUD para fora da viewport.
- Testes automatizados e smoke tests não executados conforme preferência do usuário; build e deploy serão verificados no CI. Validação final no Android pendente.
- Versão PATCH: 2.24.29 → 2.24.30.

# 2.24.29 — Corrige o posicionamento da HUD no Android (02/12/2026)

- Corrige a causa do enquadramento incorreto: a câmera da HUD agora é atualizada depois que o controlador HiDPI redimensiona o buffer do canvas, inclusive na inicialização.
- Usa as dimensões reais do canvas e sua proporção física/lógica para posicionar a barra de vida/energia centralizada junto à borda inferior.
- Mantém o botão de menu visível no canto superior esquerdo e converte os pontos de toque da HUD para coordenadas lógicas.
- Não altera câmera do mundo, zoom, controles de combate, assets ou regras de gameplay.
- Testes automatizados e smoke tests não executados por solicitação do usuário; build e validação de publicação pendentes no CI. Validação final no Android pendente.
- Versão PATCH: 2.24.28 → 2.24.29.

# 2.24.28 — Melhora a nitidez do mundo em telas HiDPI (01/12/2026)

- Renderiza o canvas em densidade física da tela, limitada a DPR 2, mantendo o tamanho lógico do jogo em pixels CSS.
- Sincroniza a resolução do buffer e do renderizador após redimensionamentos e mudanças de viewport.
- Adapta a câmera do mundo e a câmera do HUD à escala física sem alterar a área lógica visível.
- Converte os pontos de toque, arraste e pinça para coordenadas físicas antes das operações de câmera e navegação.
- Aplicação global para todas as ilhas; nenhum terreno ou outro asset foi redimensionado ou recomprimido.
- Testes Node e smoke tests Chromium não executados por solicitação do usuário; `npm ci`, auditoria de dependências e build de produção passaram no CI do PR. Validação visual e de gestos no Android pendente.
- Versão PATCH: 2.24.27 → 2.24.28.

# 2.24.27 — Corrige vulnerabilidade transitiva do pacote tar (01/12/2026)

- Atualiza a dependência transitiva `tar` para 8.0.4 por override explícito, corrigindo GHSA-25mm-r35j-6hgm.
- Atualiza package-lock.json e remove a dependência yallist que deixou de ser necessária pelo tar 8.
- Ajusta o workflow de PR para executar testes Node e smoke tests responsivos do Chromium, além de instalação, auditoria e build.
- Atualiza testes que estavam defasados em relação às coordenadas/estruturas atuais do Pântano e completa o mock de imagem do WorldObjectManager.
- Mantém Capacitor 8; a atualização não força uma migração de versão principal do Capacitor.
- Versão PATCH: 2.24.26 → 2.24.27.

# 2.24.26 — Tela de carregamento durante a troca de ilhas (01/12/2026)

- A tela de carregamento existente reaparece antes do reinício da cena ao trocar de ilha.
- O progresso acompanha o carregamento de terreno, estruturas, árvores, recursos de monstros/áudio, máscara caminhável, colisões e montagem do mundo.
- A tela só é ocultada quando a interface da nova ilha está pronta.
- O shutdown da ilha anterior não sobrescreve o ID da ilha de destino salvo para a transição.
- Adicionado teste de regressão para garantir que a tela seja acionada antes do reinício e que o destino permaneça salvo.
- Versão PATCH: 2.24.25 → 2.24.26.

# 2.24.25 — Reduz estátua HQ do Pântano em mais 20%

- Reduz a altura-alvo da estátua de 1176 para 941 (aproximadamente 20%), mantendo a posição (1454, 1488) e o mesmo arquivo de imagem.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.24 → 2.24.25.

# 2.24.24 — Reduz estátua HQ do Pântano em 30%

- Reduz a altura-alvo da estátua de 1680 para 1176 (30%), mantendo a posição (1454, 1488) e o mesmo arquivo de imagem.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.23 → 2.24.24.

# 2.24.23 — Amplia estátua HQ do Pântano em 4x

- Aumenta a altura-alvo da estátua HQ de 420 para 1680 (4x), mantendo a posição (1454, 1488) e o mesmo arquivo de imagem.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.22 → 2.24.23.

# 2.24.22 — Restaura o tamanho original da estátua de mago

- Restaura a altura-alvo da estátua HQ de 840 para 420, mantendo a posição (1454, 1488) e a imagem `estatua_hq_1024x1536.webp`.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.21 → 2.24.22.

# 2.24.21 — Substitui a arte da estátua de mago por versão HQ

- Usa `estatua_hq_1024x1536.webp` (1024 × 1536) no Cordilheira Nefasta, mantendo a altura-alvo 840 e a posição (1454, 1488).
- Remove `estatua_mago_525.webp`, agora sem referências no runtime nem nos validadores.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.20 → 2.24.21.

# 2.24.20 — Reduz portal e amplia estátua de mago no Pântano

- Reduz a escala visual atual do portal de pedra em mais 25%, de 1,4784 para 1,1088, mantendo posição, área de interação e ponto de aproximação.
- Duplica a altura-alvo da estátua de mago de 420 para 840, preservando sua posição (1454, 1488).
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.19 → 2.24.20.

# 2.24.19 — Reduz portal e adiciona árvores secas ao Pântano

- Reduz a escala visual do portal de pedra em 20%, de 1,848 para 1,4784, sem alterar sua posição nem sua área de interação.
- Adiciona duas instâncias da árvore seca existente em (2450, 1550) e (1040, 2130), mantendo a árvore original em (669, 1188).
- Ajusta a validação para aceitar várias instâncias de um mesmo asset sem duplicar a validação do arquivo.
- Incrementa a versão regional para invalidar o cache da configuração do Pântano.
- Versão PATCH: 2.24.18 → 2.24.19.

# 2.24.18 — Aplica layout final do Cordilheira Nefasta

- Grava as seis posições aprovadas pelo usuário: montanha (1616, 864), caverna (1960, 936), portal de pedra (1672, 2372), portal demoníaco (464, 1369), árvore seca (669, 1188) e estátua de mago (1454, 1488).
- Mantém as áreas de colisão da montanha e da caverna vinculadas às respectivas âncoras; atualiza o ponto de interação e a aproximação do portal de pedra para acompanhar sua nova posição.
- Remove o editor temporário de posicionamento e sua ativação por parâmetro de URL após consolidar o layout.
- Incrementa a versão regional para invalidar o cache dos assets do Pântano.
- Validação Android real permanece pendente após publicação.
- Versão PATCH: 2.24.17 → 2.24.18.

# 2.24.17 — Adiciona três assets e editor para seis objetos do Pântano

- Carrega portal demoníaco, árvore seca e estátua de mago a partir dos arquivos existentes no repositório.
- Mantém montanha, caverna e portal de pedra funcional, totalizando seis objetos selecionáveis no editor.
- Permite arrastar os objetos, mover a câmera ao arrastar áreas vazias e manter o toque no mapa sem emitir movimento do jogador enquanto o editor estiver ativo.
- A posição temporária do portal de pedra acompanha também a área de interação e o ponto de aproximação.
- Salva rascunho local com chave versionada e copia as seis coordenadas; nenhuma posição definitiva é gravada até aprovação.
- Testes manuais não executados, conforme orientação; CI valida dependências, build e integridade da publicação.
- Versão PATCH: 2.24.16 → 2.24.17.

# 2.24.16 — Adiciona editor temporário de posição da Ilha 2

- Adiciona modo de edição acessível por ?layoutEditor=1 quando o Cordilheira Nefasta estiver carregado.
- Permite selecionar Montanha ou Portal e arrastar o objeto diretamente no mapa por toque, sem deslocar a câmera ou emitir comandos de movimento.
- Exibe e permite copiar as coordenadas X/Y; salva o rascunho somente no armazenamento local do aparelho para sobreviver à atualização da página.
- O rascunho não altera a configuração publicada nem o save do jogador; as posições finais serão gravadas na configuração da ilha após o usuário enviar as coordenadas aprovadas.
- Inclui regressões automatizadas para a captura exclusiva de gestos do editor.
- Versão PATCH: 2.24.15 → 2.24.16.

# 2.24.15 — Corrige posição do Pântano conforme imagem de referência

- Reposiciona a âncora da base da montanha de (1850, 1450) para (1850, 1900), restaurando a composição da segunda imagem enviada pelo usuário.
- Restaura a escala visual do portal de 1,2936 para 1,848, igual à composição de referência; mantém coordenadas, área de interação e ponto de aproximação.
- Atualiza a versão regional para invalidar o cache do navegador.
- Testes manuais não executados, conforme orientação permanente; CI executará validação automatizada e build.
- Versão PATCH: 2.24.14 → 2.24.15.

# 2.24.14 — Reduz portal e aproxima montanha da borda superior

- Reduz a escala visual do portal em mais 30%: 1,848 → 1,2936, mantendo sua posição, área de interação e ponto de aproximação.
- Desloca a âncora da base da montanha de (1850, 1900) para (1850, 1450), aproximando toda a formação rochosa da borda superior sem alterar sua altura visual de 1200 nem a colisão relativa à base.
- Incrementa a versão regional para invalidar o cache do navegador.
- Testes manuais não executados, conforme solicitado; validação automatizada ficará a cargo do CI do pull request.
- Versão PATCH: 2.24.13 → 2.24.14.

# 2.24.13 — Ajusta montanha para caber no terreno e reposiciona portal

- Move a montanha rochosa para a região superior direita, deslocando sua âncora para dentro do terreno (1850, 1900), preservando a altura visual de 1200. Como o asset usa âncora na base, o deslocamento da base para baixo/interno mantém o topo integralmente sobre a ilha.
- Move o portal para a marcação branca à direita (2480, 1700), com aproximação caminhável (2480, 1900).
- Reduz o portal em 30%: escala 2,64 → 1,848.
- Atualiza a versão regional para invalidar o cache do navegador.

# 2.24.12 — Remove construções e reposiciona montanha e portal

- Retira do mapa as casas e construções: moinho, torre do mago, forja e fonte de potes. Seus arquivos permanecem no repositório, mas deixam de ser carregados pela Ilha 2.
- Mantém somente os pontos naturais montanha rochosa e caverna.
- Move a montanha para a área vermelha da referência (2050, 1100), preservando altura visual de 1200.
- Move o portal para a área amarela (650, 1320), com aproximação (650, 1520) dentro do alcance de interação.
- Atualiza a versão regional para invalidar o cache do navegador.

# 2.24.11 — Reposiciona estruturas e amplia portal do Pântano

- Duplica novamente a escala do portal (1,32 → 2,64) e move seu ponto para próximo da borda norte da ilha, ajustando a aproximação.
- Duplica a montanha rochosa (altura-alvo 600 → 1200) e amplia proporcionalmente sua colisão.
- Move torre e moinho para a marcação vermelha superior; move forja e fonte de potes para a marcação vermelha na lateral direita.
- Move a caverna musgosa para a marcação amarela à esquerda.
- Atualiza a versão dos assets para invalidar o cache regional.

# 2.24.10 — Ajusta escala do portal e das estruturas do Pântano

- Duplica a escala visual do portal de pedra (0,66 → 1,32).
- Reduz a caverna musgosa em 15% (altura-alvo 500 → 425).
- Duplica a torre do mago e a forja (460 → 920; 390 → 780).
- Aumenta o moinho em 50% (470 → 705).
- Ajusta proporcionalmente as áreas de colisão das quatro estruturas redimensionadas.
- Atualiza a versão dos assets da ilha para invalidar o cache do navegador.

# 2.24.9 — Integra estruturas e pontos de interesse do Pântano

- Registra e carrega sob demanda seis assets WebP transparentes: moinho, torre do mago, forja, formação rochosa, caverna musgosa e fonte de potes.
- Cria layout independente da ilha com profundidade vertical compartilhada e obstáculos compactos nas bases das estruturas.
- Libera as texturas no ciclo de vida da ilha e amplia o prebuild para validar WebP, transparência, tamanho, IDs e posições.
- Preserva o terreno, portal e assets originais enviados.

# 2.24.8 — Corrige posição do portal dentro da ilha

- Corrige a coordenada vertical do portal para (1330, 1000), dentro da faixa superior do terreno, após a captura Android mostrar a posição anterior no mar.
- Ajusta a aproximação para (1330, 1200), mantendo alcance de interação de 360.
- Preserva a escala 0,66 (+20%) e incrementa a versão do asset para invalidar o cache regional.
- Atualiza a versão PATCH e a regressão de configuração.


# 2.24.6 — Corrige dependência vulnerável de execução

- Fixa `cross-spawn` em `7.1.0` por meio de `overrides`, substituindo a versão transitiva `7.0.6` usada por `@ionic/utils-subprocess`.
- Atualiza o lockfile e incrementa a versão PATCH para corrigir a vulnerabilidade crítica GHSA-ghv9-86vm-4v8m (CVE-2026-137199), que afeta a execução de arquivos batch no Windows.
- A validação de auditoria e o build desta alteração ficam sujeitos ao CI do pull request.

# 2.24.5 — Integra o portal de pedra do Cordilheira Nefasta

- Substitui o portal provisório desenhado por elipses pelo asset `portal_pedra_525.webp`.
- Carrega e libera a textura do portal no ciclo de vida da ilha, sem mantê-la carregada fora do Pântano.
- Reposiciona o portal para a região sul-central caminhável do mapa (1536, 2250), a 250 unidades do spawn, com ponto de aproximação (1536, 2450), fora da posição anterior próxima ao mar.
- O toque no portal usa a interação regional existente: aproxima o jogador quando necessário e abre o painel de seleção de ilhas.
- Valida a presença e o formato WebP do asset no prebuild e atualiza os testes da configuração da ilha.
- Versão PATCH: 2.24.4 → 2.24.5.

# 2.24.4 — Compartilha o ambiente regional entre ilhas

- Registra o Cordilheira Nefasta (island-02) como região de áudio independente no catálogo.
- Reutiliza temporariamente o mesmo arquivo de ambiente da Floresta dos Novatos, mantendo loop e volume-base de 49,5% no canal Música.
- Mantém a arquitetura preparada para substituir somente a referência de áudio do Pântano quando sua trilha própria estiver pronta.
- Adiciona cobertura automatizada para reprodução, troca e liberação das instâncias regionais.
- Versão PATCH: 2.24.3 → 2.24.4.

# 2.24.3 — Integra o Cordilheira Nefasta

- Adiciona a segunda ilha selecionável, com terreno WebP RGBA de 3072 × 3072 carregado sob demanda.
- Configura spawn próprio, navegação pela transparência do terreno e portal visual para retornar ao painel de destinos.
- Mantém a liberação dos recursos da ilha anterior no ciclo de encerramento; vegetação, objetos, monstros e áudio regionais do Pântano permanecem pendentes.
- Atualiza a versão PATCH: 2.24.2 → 2.24.3.

# 2.24.2 — Alinha documentação da primeira etapa por ilhas

- Atualiza o estado do projeto para refletir a versão efetiva da branch e separar a infraestrutura implementada das etapas ainda pendentes.
- Documenta que a transição atual salva o progresso e reinicia a cena `Game`, mas ainda não possui conexões de entrada/saída por IDs nem efeito visual.
- Registra que a persistência individual cobre a posição por ilha; estado de monstros, baús e objetos ainda não está implementado.
- Sincroniza a documentação com a descrição do PR e incrementa a versão PATCH: 2.24.1 → 2.24.2.

# 2.24.0 — Catálogo e acesso às ilhas

- Registra a Floresta dos Novatos e o catálogo de destinos.
- Abre o painel de viagem ao tocar na oca da Árvore Ancestral; destinos indisponíveis aparecem em cinza.
- Move o carregamento de terreno, vegetação, monstros e áudio para o ciclo de vida da ilha ativa e libera esses recursos no encerramento.
- Persiste a ilha atual e a posição individual por ilha; prepara a transição com validação de disponibilidade.

## 2.23.7 — ajusta as animações de combate e habilidade

- Reduzida em 20% a escala visual da animação de combate da Skin 1: de 200% para 160% da escala-base. As demais animações e a Skin 2 permanecem inalteradas.
- Aumentado em 100% o tamanho visual do projétil da habilidade Gosma Azul ao ser lançado pelo jogador: raio de 7 para 14 unidades.
- Versão PATCH: 2.23.6 → 2.23.7.

## 2.23.6 — corrige build da prioridade de habilidades

- Corrigida a posição do método de ativação automática dentro da classe `WaifuAbilitySystem`.
- Mantida a prioridade das habilidades equipadas e prontas sobre o autoataque.
- Versão PATCH: 2.23.5 → 2.23.6.

## 2.23.5 — prioriza habilidades automáticas ao iniciar combate

- O resolvedor tenta usar uma habilidade ativa equipada e pronta antes do autoataque básico sempre que há um alvo válido selecionado pelo diretor de combate.
- A prioridade respeita a ordem dos slots equipados, recarga e disponibilidade de energia; quando nenhuma habilidade pode ser usada, o autoataque segue normalmente.
- Ao lançar uma habilidade, o autoataque básico é adiado naquele ciclo para evitar sobreposição de ações.
- A habilidade automática inicia o estado de combate e a animação de ataque.
- Adicionado teste de regressão para prioridade da habilidade sobre o autoataque.
- Versão PATCH: 2.23.4 → 2.23.5.

## 2.23.4 — define identidade e raridade fixa das waifus no Bestiário

- Separa a apresentação da enciclopédia da apresentação das cartas adquiridas.
- Na enciclopédia, a Donzela Slime aparece sem símbolo de qualidade, com o nome “Donzela Slime” na inscrição da carta e a raridade fixa “RARIDADE: Comum” logo abaixo.
- A enciclopédia não exibe qualidade sorteada nem nível de intimidade da instância.
- Coleção, equipamento e demais contextos continuam exibindo qualidade individual, símbolo e nível de intimidade normalmente.
- Testes não executados.
- Versão PATCH: 2.23.3 → 2.23.4.

## 2.23.3 — corrige seletor de alinhamento e restaura Voltar

- Corrige a causa do desalinhamento: o Bestiário usa a classe visual compartilhada de Waifus, então as regras anteriores restritas à classe `panel--bestiary` não eram aplicadas.
- Aplica a grade centralizada diretamente ao painel identificado por `data-panel-key="bestiary"`, com largura consistente, linhas automáticas e cartas 2:3. Uma única carta também fica centralizada.
- Restaura o botão Voltar no Bestiário para retornar entre detalhe, categoria e seleção de categorias.
- Testes não executados, conforme solicitado.
- Versão PATCH: 2.23.2 → 2.23.3.

## 2.23.2 — centraliza cartas do Bestiário e remove botão voltar

- Centraliza as cartas horizontalmente na área útil do painel vertical, usando colunas que se ajustam à quantidade de cartas disponíveis.
- Preserva o alinhamento e a composição 2:3 da galeria compartilhada com as outras interfaces de cartas.
- Remove o botão Voltar do Bestiário; a navegação interna permanece acessível pelas categorias e o painel pode ser fechado pelo botão X.
- Testes não executados, conforme solicitado.
- Versão PATCH: 2.23.1 → 2.23.2.

## 2.23.1 — padroniza painel do Bestiário e ajusta áudio ambiente

- Substitui a moldura quadrada do Bestiário pela mesma moldura vertical usada nas interfaces de cartas de waifus.
- Reutiliza o mesmo layout e alinhamento da galeria de cartas, mantendo a composição responsiva e a proporção original 2:3; remove regras específicas que divergiam do layout compartilhado.
- Mantém a tela de categorias Monstros, Boss e Waifus dentro do painel vertical.
- Aumenta em 10% o volume-base do ambiente da ilha, de 45% para 49,5%, sem alterar os controles do usuário.
- Testes não executados, conforme solicitado.
- Versão PATCH: 2.23.0 → 2.23.1.

## 2.23.0 — reorganiza o Bestiário e adiciona enciclopédia de waifus

- Corrige o alinhamento das cartas do Bestiário: a grade centraliza os cards, preserva a proporção 2:3 e distribui os registros sem prender a primeira carta ao canto superior esquerdo.
- Ao abrir Bestiário pelo menu, apresenta uma tela de categorias: Monstros, Boss e Waifus.
- Monstros e Boss exibem seus respectivos catálogos; Waifus apresenta uma enciclopédia baseada no catálogo completo, independentemente das cartas já obtidas.
- A navegação de retorno percorre detalhe → categoria → seleção de categorias → menu.
- Não foram executados testes, conforme solicitado.
- Versão MINOR: 2.22.15 → 2.23.0.

## 2.22.15 — mantém o ambiente da ilha continuamente

- Separa o loop de ambiente regional das trilhas de combate, mantendo a floresta audível durante corrida, combate e abertura dos painéis.
- O ambiente continua respeitando o volume e o silenciamento do canal Música e é liberado no encerramento da cena.
- Adiciona testes de regressão para continuidade do loop e controle de volume.
- Versão PATCH: 2.22.14 → 2.22.15.

## 2.22.14 — integra ambiente sonoro da floresta

- Registra `floresta_ambiente_loop_6s_mobile.ogg` no catálogo de áudio como ambiente regional da ilha-01.
- Reproduz o loop continuamente fora de combate, com volume-base de 45%, respeitando as configurações do canal Música.
- Mantém a prioridade do sistema para trilhas de combate e Boss quando forem cadastradas.
- Versão PATCH: 2.22.13 → 2.22.14.

## 2.22.13 — adiciona efeito sonoro de ataque

- Registra o áudio `combate_espada_mobile.ogg` no catálogo central.
- Reproduz o efeito uma vez a cada ataque automático do jogador, respeitando o volume e o silenciamento do canal de efeitos.
- Versão PATCH: 2.22.12 → 2.22.13.

## 2.22.12 — adiciona áudio de passos na floresta

- Inclui o loop final otimizado para mobile em `public/assets/audio/corrida_floresta_loop_mobile.ogg`.
- Registra o efeito no catálogo e reproduz em loop somente enquanto o personagem está se movimentando; interrompe ao parar ou morrer.
- O volume respeita os controles de efeitos e o ciclo de vida da cena.
- Versão PATCH: 2.22.11 → 2.22.12.

## 2.22.11 — fundação central de áudio híbrido

- Adiciona AudioManager, AudioSettings e AudioUnlockController para centralizar reprodução, preferências e desbloqueio de áudio em navegadores móveis.
- Define catálogo e grupos de áudio para música regional, combate, Boss, efeitos e interface; o catálogo fica vazio até receber arquivos finais aprovados.
- Prepara a troca de trilha por região/combate/Boss e conecta o estado de combate do jogador.
- Adiciona painel ÁUDIO no menu, com volumes geral, música, efeitos e interface, além de silenciamento persistente.
- Nenhum arquivo sonoro provisório foi incluído; a fundação está pronta para receber os assets finais.
- Versão PATCH: 2.22.10 → 2.22.11.

## 2.22.10 — oculta habilidades durante painéis modais

- Oculta os controles de habilidades da HUD enquanto qualquer painel modal estiver aberto, evitando que ícones de combate apareçam sobre o Perfil e outros painéis.
- Restaura os controles ao fechar o painel.
- Versão PATCH: 2.22.9 → 2.22.10.

## 2.22.9 — ajusta zoom mínimo e inicial da câmera

- Define o zoom mínimo em 0,18x e o zoom inicial em 0,18x; mantém o zoom máximo em 0,60x.
- Mantém o limite mínimo sincronizado no controlador de gestos por pinça, inclusive no valor padrão de segurança.
- Versão PATCH: 2.22.8 → 2.22.9.

## 2.22.0 — HUD de combate e habilidades manuais

- Adiciona três espaços verticais na lateral esquerda da HUD, alinhados aos três slots de cartas equipadas.
- Cada botão usa a arte da carta e aciona manualmente sua habilidade ativa, respeitando alvo, energia e cooldown individual.
- O autoataque continua automático; um indicador não interativo mostra sua recarga real.
- Remove a execução automática de habilidades no evento de autoataque.
- Mantém as passivas e as skins separadas das habilidades de combate.
- Versão MINOR: 2.21.0 → 2.22.0.

## 2.21.0 — substitui a arquitetura de movimentação e combate

- Introduz simulação central com passo fixo, fila de comandos e resolução de intenções por ator.
- Unifica a movimentação do jogador e dos monstros em um motor cinemático com navegação A*.
- Separa direção de combate, resolução de ataques, IA de monstros e sincronização visual.
- Remove os sistemas antigos de movimento, combate e perseguição; o corpo Arcade do jogador deixa de controlar sua posição.
- Atualiza os testes para os novos contratos. CI aprovado: 249 testes automatizados, 4 testes de navegador Chromium e build de produção. Publicação e validação Android pendentes.
- Versão MINOR: 2.20.30 → 2.21.0.

## 2.20.30 — corrige seleção e detalhes do inventário
- Os detalhes da carta permanecem reutilizáveis, mas saem do DOM quando nenhuma carta está selecionada; isso preserva a navegação e evita reconstrução desnecessária.
- O teste de inventário agora garante a remoção dos detalhes ao desselecionar e destrói a interface mesmo em caso de falha.
- Versão PATCH: 2.20.29 → 2.20.30.

## 2.20.29 — atualiza a interface HTML de forma incremental
- A seleção de cartas preserva a grade e os listeners quando coleção, Casa e equipamento não mudam; a classe CSS é aplicada uma única vez.
- O inventário mantém as linhas e atualiza somente quantidades, seleção e descrição quando os dados correspondentes mudam.
- Atualizações do Perfil e dos controles de habilidade evitam reescrever texto, atributos e estilos quando os valores permanecem iguais.
- Incluídos testes de regressão para identidade dos elementos DOM durante atualizações periódicas.
- Versão PATCH: 2.20.28 → 2.20.29.

## 2.20.26 — corrige travamentos e alvos inalcançáveis no combate
- Pré-computada uma grade binária de obstáculos estáticos após o registro das árvores; `isWalkable()` consulta terreno e bloqueio sem criar arrays ou closures no caminho quente do A*.
- Adicionada invalidação da grade quando um obstáculo é registrado e reconstrução explícita para futuras alterações dinâmicas.
- A busca A* aceita limite de nós; a perseguição usa um orçamento proporcional ao alcance de detecção.
- O combate ignora por cinco segundos alvos sem rota e alvos cuja rota termina fora do alcance de ataque, permitindo selecionar outro monstro.
- Testes de regressão cobrem a grade pré-computada, invalidação, troca de alvo, fim da rota fora do alcance e orçamento de nós.
- Versão PATCH: 2.20.25 → 2.20.26.

## 2.20.25 — reduz recálculos de rota durante a perseguição
- A seleção automática de alvos continua sendo atualizada normalmente, mas não reinicia o temporizador de rota quando o mesmo monstro permanece selecionado.
- O caminho A* é recalculado no máximo a cada 750 ms e somente quando o alvo se desloca pelo menos 48 unidades ou quando não há rota válida.
- Adicionados testes de regressão para evitar buscas repetidas com o mesmo alvo e tentativas contínuas quando a rota não pode ser encontrada.
- Versão PATCH: 2.20.24 → 2.20.25.

## 2.20.24 — limpeza de overrides obsoletos do Perfil e da Casa

- Removidos estilos exclusivos de `html-game-ui__panel--house`, classe que não é atribuída por nenhum painel registrado; Casa e Jaula usam a classe vertical compartilhada `html-game-ui__panel--waifus`.
- Removidos offsets absolutos antigos das linhas de atributos do Perfil e o reset que os neutralizava; o layout atual utiliza fluxo e grade.
- Adicionado teste de regressão para a classe real da Casa e ausência dos seletores obsoletos.
- Mantidos os overrides ativos que ainda definem a apresentação atual.
- Versão PATCH: 2.20.23 → 2.20.24.

## 2.20.23 — auditoria estrutural inicial do CSS

- Removidos estilos da implementação anterior da galeria de waifus e do contador antigo, sem correspondência no DOM atual.
- Consolidada uma regra duplicada da frente das cartas, preservando suas propriedades e a cascata efetiva.
- Documentadas as responsabilidades dos módulos CSS e os overrides que permanecem para revisão com validação visual.
- Nenhuma regra visual ativa, arte ou comportamento de gameplay foi alterado.
- Versão PATCH: 2.20.22 → 2.20.23.

## 2.20.22 — modularização da interface HTML e dos estilos

- Separada a camada de controle `HtmlGameUI` da construção e atualização dos painéis em `HtmlPanel`.
- Centralizadas as funções de criação de elementos DOM e resolução de caminhos de assets em `src/ui/dom.js`.
- Dividido o CSS da interface em módulos temáticos, mantendo `html-game-ui.css` como ponto de entrada compatível e preservando a ordem integral das regras.
- Atualizados os testes de estrutura para ler os módulos CSS e as duas classes da interface.
- Preservados os arquivos existentes em `src/ui/panels/`; nenhum painel, arte ou regra de gameplay foi removido ou alterado.
- Versão PATCH: 2.20.21 → 2.20.22.

## 2.20.14 — indicador compacto e escala de combate da Skin 1
- Indicador de versão no jogo agora exibe somente `vX.Y.Z`, sem o nome do projeto; reposicionado a 2 px dos limites inferiores/direitos, respeitando safe area do dispositivo.
- Animação de combate da Skin 1 agora usa 2x a escala base, duplicando o tamanho visível durante o ataque. Idle, corrida e morte mantêm a escala anterior; Skin 2 não é alterada.
- Adicionado teste para garantir a escala de combate da Skin 1 e preservar a escala da Skin 2.
- Versão PATCH: 2.20.13 → 2.20.14.

## 2.20.13 — título dinâmico das cartas e remoção dos avisos de drop
- Inscrição das cartas: o título agora é montado automaticamente com a classificação oficial da qualidade e o nome da espécie, sem texto fixo no catálogo.
- Exemplos: S + Slime = “Rainha Slime”; B + Slime = “Dama Slime”; D + Slime = “Plebeia Slime”. A/C seguem a mesma tabela central de qualidades.
- O catálogo declara o nome da espécie separadamente; cada instância mantém sua própria qualidade, sem misturar a identidade da espécie com a qualidade sorteada na aquisição.
- Removidos os avisos flutuantes de carta/item obtido, seus métodos, listeners e eventos de UI. Os drops continuam sendo armazenados na coleção/inventário e persistidos normalmente.
- Versão PATCH: 2.20.12 → 2.20.13.

## 2.20.12 — distribuição provisória e descrição de atributos
- Menu principal sem seta inferior de Voltar; mantém o botão X para fechar.
- Perfil > Status: tocar em um atributo abre a descrição e os efeitos exatos por ponto.
- Pontos de atributo agora são provisórios: controles +/− permitem distribuir e retirar pontos antes da confirmação.
- O botão CONFIRMAR aparece apenas com pontos pendentes; somente ao confirmar os atributos, status e progresso são atualizados e salvos.
- Versão PATCH: 2.20.11 → 2.20.12.

## 2.20.11 — ajuste do retrato HUD e navegação do Perfil
- Retrato do personagem no HUD deslocado 10 px para baixo, com a área de toque acompanhando a nova posição; preservado espaço mínimo em relação à barra de Vida.
- Removida a seta Voltar do Perfil em todas as páginas; a navegação entre Personagem, Status e Cartas Equipadas continua sendo feita por gesto lateral.
- Inventário: seleção da rosa exibe somente sua descrição; removidos o botão USAR e o fluxo de seleção de waifu iniciado pelo inventário. O presente continua disponível na Casa.
- Versão PATCH: 2.20.10 → 2.20.11.

## 2.20.10 — simplificação do inventário, intimidade e navegação
- Inventário: lista inicial mostra somente a rosa e sua quantidade, sem caixas ou texto auxiliar; tocar na rosa abre descrição e botão USAR, e tocar novamente recolhe os detalhes.
- Intimidade: removida a mecânica INTERAGIR e seus dados/contador do gerenciador; o progresso continua sendo obtido por presentes.
- Presentes na Casa: exibe somente a rosa, a quantidade e o botão USAR; removido o botão textual VOLTAR, mantendo a seta inferior para retornar à tela anterior da Casa.
- Jaula (coleção) e Inventário não exibem mais a seta Voltar, pois não possuem navegação interna de retorno; os demais painéis mantêm a seta quando há ação de navegação.
- Versão PATCH: 2.20.9 → 2.20.10.

## 2.20.9 — correção do painel de detalhes da Casa
- Corrigido erro de renderização causado pelo uso de `.at()` em `HTMLCollection`, que interrompia a montagem do painel após limpar seu conteúdo.
- A habilidade ativa agora mantém uma referência direta ao elemento criado; descrição, valores, recarga, energia e passivas são renderizados sem acessar a coleção DOM por métodos de Array.
- Adicionado teste de renderização do painel com a Donzela Slime, além de proteção contra regressão.
- Versão PATCH: 2.20.8 → 2.20.9.

## 2.20.8 — atributos e habilidades escalados por intimidade
- A janela de detalhes da carta na Casa apresenta descrição da habilidade ativa e passivas, com valores-base e bônus de intimidade separados.
- Valores-base em dourado e bônus em azul-claro; no nível 1 os bônus são zero.
- Donzela Slime: +1 dano, +5 vida máxima e +0,5 defesa por nível de intimidade acima do nível 1.
- Os bônus são aplicados ao combate e às estatísticas efetivas; subir intimidade recalcula passivas equipadas sem alterar atributos permanentes.
- Versão PATCH: 2.20.7 → 2.20.8.

## 2.20.7 — Intimidade acompanha a instância da carta
- A carta equipada agora lê e exibe o nível de intimidade salvo para seu próprio `instanceId`, em vez de usar o padrão visual Nv. 1.
- A assinatura de atualização do equipamento considera nível e experiência, atualizando a arte quando a intimidade progride.
- Na coleção, cópias com níveis de intimidade diferentes passam a formar pilhas visuais separadas.
- O progresso continua salvo em `waifuIntimacy`, indexado pelo `instanceId` permanente da cópia, independentemente de estar na Casa ou equipada.
- Versão PATCH: 2.20.6 → 2.20.7.

## 2.20.6 — Equipamento limitado à Casa
- O botão EQUIPAR do Perfil abre a Jaula em modo de seleção, com ação EQUIPAR explícita em cada carta.
- Somente instâncias armazenadas na Casa podem ser equipadas; cartas fora da Casa são rejeitadas também pelo gerenciador de equipamento.
- Ao retirar da Casa uma carta equipada, o equipamento é reconciliado e removido.
- Versão PATCH: 2.20.5 → 2.20.6.

## 2.20.5 — Rosa sem nome no inventário
- A entrada da Rosa no inventário passa a mostrar somente a figura da rosa, com a quantidade logo abaixo; o nome foi removido.
- Ao selecionar o item, os detalhes também exibem a figura e a quantidade, mantendo descrição e botão de uso.
- Versão PATCH: 2.20.4 → 2.20.5.

## 2.20.4 — ícone pequeno da Rosa no inventário
- Adicionado um pequeno símbolo visual de rosa ao lado do nome do item na lista e nos detalhes, sem alterar o tamanho do painel ou a quantidade exibida.
- Versão PATCH: 2.20.3 → 2.20.4.

## 2.20.3 — inventário vazio e uso por seleção
- O inventário deixa de listar itens do catálogo com quantidade zero; sem itens, exibe somente o estado vazio.
- Itens obtidos aparecem como entradas selecionáveis com nome e quantidade. A descrição e o botão USAR surgem somente após tocar no item.
- Ao usar um presente, o jogador escolhe uma waifu armazenada na Casa; o item é consumido e aplicado à instância escolhida.
- Adicionado teste de regressão para inventário vazio, seleção, detalhes, uso e remoção após consumo.
- Versão PATCH: 2.20.2 → 2.20.3.

## 2.20.2 — Rosa como drop e presente de intimidade
- Slime passa a ter um segundo drop independente: Rosa com chance de 30% por derrota elegível. O drop da carta Donzela Slime permanece em 20%.
- Rosa entra no catálogo de itens e é armazenada em pilhas no inventário, com persistência no save.
- Inventário exibe nome, descrição e quantidade da Rosa.
- Na tela de intimidade da Casa, a Rosa pode ser presenteada à waifu selecionada; cada uso consome uma unidade e concede exatamente 1 ponto de intimidade à instância escolhida.
- Notificação de item obtido e testes para chance, armazenamento, consumo e progressão de intimidade.
- Versão PATCH: 2.20.1 → 2.20.2.

## 2.20.1 — nome e intimidade integrados à carta
- Faixa bronze de todas as cartas de waifus passa a exibir o nome e o nível de intimidade.
- Donzela Slime usa o nome visual “Waifu Slime”; o nível exibido acompanha o progresso individual da instância na Casa.
- A inscrição fica sobre a faixa existente, sem alterar a imagem original, a moldura de raridade ou o símbolo de qualidade.

## 2.20.0 — Estrutura inicial de intimidade
- Intimidade acessível exclusivamente pelas cartas armazenadas na Casa; substitui Mover espaço no painel de ações.
- Progresso e nível independentes por `instanceId`, com persistência no save.
- Interação funcional e espaços visuais reservados para presentes; integração com inventário e balanceamento ficam para etapa posterior.

## 2.19.13 — integração da nova arte da Donzela Slime (29/11/2026)

- Correção complementar: testes visuais da Jaula e das cartas ampliadas agora validam o nome `card_slime.webp`.

- Catálogo atualizado para carregar `card_slime.webp`, substituindo o nome antigo `Card_slime.webp`.
- Teste estrutural e documentação sincronizados com o nome exato do arquivo enviado pelo usuário.
- Mantido o contrato visual: moldura de raridade incorporada à imagem e somente o símbolo D/C/B/A/S sobreposto como qualidade individual.
- Versão PATCH: 2.19.12 → 2.19.13.

## 2.19.12 — qualidade identificada visualmente apenas pelo símbolo (29/11/2026)

- Removidos os rótulos textuais de qualidade dos detalhes e da seleção da Casa; a qualidade fica indicada visualmente somente pelo símbolo D/C/B/A/S.
- O nível individual continua visível na Casa.
- Versão PATCH: 2.19.11 → 2.19.12.

## 2.19.11 — validação do catálogo de drops e documentação do asset ativo (29/11/2026)

- Preservada a validação de existência da waifu no catálogo ao resolver drops, sem reintroduzir metadados de raridade.
- README das cartas atualizado para identificar `card_slime.webp` como arte final ativa.
- Versões dos manifests e documentos de estado sincronizadas.
- Versão PATCH: 2.19.10 → 2.19.11.

## 2.19.10 — cartas finais com raridade incorporada e símbolo de qualidade (29/11/2026)

- A nova carta `card_slime.webp` passa a ser a arte oficial da Donzela Slime e já contém sua moldura fixa.
- Removida a composição de molduras por qualidade: a imagem ocupa integralmente a caixa 2:3 e somente o símbolo D/C/B/A/S é sobreposto.
- Removidos do runtime os dados, validadores, atributos visuais e metadados de raridade; a raridade passa a existir somente na arte final criada pelo usuário.
- Mantida a qualidade individual por aquisição e a tabela atual de probabilidades do drop.
- Jaula, detalhe ampliado, Casa, seleção de cartas e Perfil usam o mesmo renderizador atualizado.
- Símbolo D renomeado para `simbolo_qualidade_D.webp`; símbolos C/B/A/S preservados. Molduras antigas por qualidade removidas.
- Atualizados testes e documentação para o novo contrato visual.
- Versão PATCH: 2.19.9 → 2.19.10.

## 2.19.8 — correção estrutural da rolagem da Casa (29/11/2026)

- Grade principal e seleção da Casa deixam de herdar a classe genérica `card-grid`, que aplicava posicionamento absoluto e dimensões incompatíveis com o contêiner flexível.
- Slots da Casa passam a usar células 2:3 estáveis em grade própria de três colunas.
- Atualizações externas do painel não recriam a grade durante a rolagem, evitando interrupções e saltos de scroll.
- Retorno de ações continua preservando a posição da grade; ao abrir a Casa novamente, a rolagem começa no topo.
- Versão PATCH: 2.19.7 → 2.19.8.

## 2.19.7 — persistência do scroll e padronização dos botões da Casa (29/11/2026)

- Posição vertical da grade da Casa preservada ao abrir/fechar ações, seleção, movimentação e ao atualizar o painel.
- Scroll restaurado na grade quando o painel retorna ao modo de espaços.
- Os quatro botões de ação (trocar, mover, retirar e cancelar) usam grade 2×2, dimensões uniformes, altura mínima comum, fonte Almendra e acabamento visual único.
- Versão PATCH: 2.19.6 → 2.19.7.

## 2.19.6 — correção do painel de ações da Casa (29/11/2026)

- Corrigidos os seletores CSS para a classe real do painel vertical compartilhado com a Jaula.
- Carta do espaço alinhada no topo da primeira coluna, na mesma posição da primeira carta da grade da Casa.
- Informações da carta alinhadas ao lado, sem centralização vertical.
- Ações com tipografia Almendra, cores douradas e acabamento de botão compatível com o tema do jogo.
- Mantidos os quatro comandos de ação; o botão Voltar do painel continua sendo a navegação de retorno da seleção de cartas.
- Versão PATCH: 2.19.5 → 2.19.6.

## 2.19.5 — refinamento do painel de ações da Casa (29/11/2026)

- A carta selecionada no painel de ações fica no topo, alinhada à primeira coluna da grade da Casa.
- Nome, qualidade e nível usam tipografia e cores do projeto.
- Ações de trocar, mover e retirar recebem acabamento tipográfico e visual coerente com os painéis.
- Removido o botão CANCELAR da seleção de cartas; o botão Voltar do painel já realiza essa navegação.
- Mantida a seleção por grade de três colunas com rolagem vertical.
- Versão PATCH: 2.19.4 → 2.19.5.

## 2.19.4 — Jaula e Casa com estrutura visual compartilhada (29/11/2026)

- Menu e rótulo acessível da antiga coleção de waifus passam a se chamar Jaula; chave interna e dados permanecem compatíveis.
- Casa mantém painel e estado independentes, mas passa a usar a mesma moldura vertical, área útil e configuração de grade da Jaula.
- Doze células individuais 2:3 em três colunas; cartas ocupam sua célula sem sobreposição e espaços vazios recebem botão de adicionar centralizado e translúcido.
- Seleção de cartas também usa a grade vertical 2:3 e rolagem por toque, eliminando miniaturas deformadas.
- Sem novos assets ou dependências.
- Versão PATCH: 2.19.3 → 2.19.4.

## 2.19.3 — Casa no painel vertical de cartas (29/11/2026)

- Casa passa a usar o mesmo asset de painel vertical da coleção de waifus (Painel_1440x2160.webp), sem compartilhar lógica ou responsabilidades com a galeria de cartas.
- Capacidade ampliada de 10 para 12 espaços, com três cartas por linha.
- Grade com rolagem vertical por toque, incluindo a lista de espaços, seleção de cartas e destinos de movimentação.
- Salvamentos antigos são ampliados automaticamente para 12 posições, preservando as referências existentes.
- Versão PATCH: 2.19.2 → 2.19.3.

## 2.19.2 — refinamento visual do painel Casa (29/11/2026)

- Mantida a moldura horizontal exclusiva da Casa (`painel_1200x600.webp`), já existente na pasta de assets.
- Removidos os retângulos, bordas e fundos individuais dos dez espaços; as cartas passam a flutuar diretamente sobre a área interna do painel, preservando arte, moldura e selo de qualidade.
- Aumentada a presença visual das cartas no Android e substituído o botão textual truncado por um controle circular dourado de adição, sem moldura retangular.
- Mantidos os dez espaços, seleção individual, movimentação, substituição, retirada e persistência.
- Versão PATCH: 2.19.1 → 2.19.2.

## 2.19.1 — refinamento mobile do painel Casa (29/11/2026)

- Preservada a proporção original 2:1 da moldura da Casa em telas estreitas, evitando distorção do asset.
- Em Android/mobile, as dez posições permanecem em grade compacta de cinco colunas por duas linhas; tocar em uma posição ocupada abre ações dedicadas com controles maiores.
- Mantidas as ações de adicionar, trocar, mover e retirar, sem alterar o modelo de instâncias ou a persistência.
- Versão PATCH: 2.19.0 → 2.19.1.

## 2.19.0 — Casa com dez espaços individuais para cartas waifu (29/11/2026)

- Implementado `WaifuHouseManager` com dez posições fixas desde o início, armazenando referências `instanceId` da coleção principal.
- Cada posição recebe uma instância individual; cópias da mesma waifu são permitidas quando possuem identificadores distintos.
- Implementadas adição, retirada, substituição e movimentação/troca de cartas entre posições.
- A Casa não duplica nem remove cartas da coleção; equipamento e armazenamento continuam referenciando as mesmas instâncias.
- Persistidas as dez referências no progresso do jogador e reconciliadas referências inexistentes/duplicadas ao carregar ou atualizar a coleção.
- Criado painel responsivo integrado ao menu, com artes, molduras e selos de qualidade existentes, seletor de cartas individuais e ações por espaço.
- Adicionados testes unitários para capacidade, propriedade, unicidade, cópias, substituição, retirada, movimentação, reconciliação e persistência.
- Versão MINOR: 2.18.10 → 2.19.0.

## 2.18.9 — aumento de legibilidade das descrições (29/11/2026)

- Aumentado o tamanho das descrições de cartas, habilidades, informações e equipamentos para 14–16 px em telas móveis.
- Ajustadas descrições compactas de habilidades equipadas para 10–12 px, evitando texto minúsculo sem comprometer a grade.
- Padronizadas as descrições em Cormorant Garamond e marfim Ouro Real; títulos e nomes de habilidades usam Almendra e dourado.
- Mantida a paleta semântica: valores em branco quente, Poder da Habilidade em lilás, Vida vermelha e Energia azul.
- Versão PATCH: 2.18.8 → 2.18.9.

## 2.18.8 — paleta Ouro Real e tipografia Almendra + Cormorant Garamond (29/11/2026)

- Aplicada a paleta Ouro Real à interface HTML: títulos em ouro, textos em marfim, valores em branco quente e Poder da Habilidade em lilás.
- Mantidas as cores funcionais das barras de Vida (vermelho) e Energia (azul).
- Integradas as famílias Almendra (títulos e cabeçalhos) e Cormorant Garamond (textos, descrições, atributos e valores).
- Incluídos fallbacks serifados para indisponibilidade de carregamento externo das fontes.
- Preservados layout, cálculos, progressão e comportamento dos painéis.
- Versão PATCH: 2.18.7 → 2.18.8.

## 2.18.7 — identidade visual RPG e barras vitais no Perfil (29/11/2026)

- Adicionadas barras dinâmicas de Vida e Energia ao topo da página de Status, com valores atuais/máximos e preenchimento proporcional.
- Refinada a tipografia do Perfil com títulos serifados de fantasia, hierarquia e contraste sem sacrificar a legibilidade mobile.
- Enriquecidos os atributos e status com acabamento dourado discreto, divisórias e fundos sutis.
- Mantidos os quatro atributos, dez status derivados, coeficientes, progressão e modificadores das waifus.
- Versão PATCH: 2.18.6 → 2.18.7.

## 2.18.6 — reorganizar status do Perfil (29/11/2026)

- Separados os quatro atributos distribuíveis dos dez status derivados.
- Agrupados os status derivados em Ofensivo, Defensivo e Recursos e Mobilidade.
- Reorganizado o painel para leitura vertical em Android, com valores alinhados, seções distintas e rolagem interna quando necessária.
- Mantidos os valores, coeficientes, regras de progressão e passivas existentes.
- Versão PATCH: 2.18.5 → 2.18.6.

## 2.18.5 — remover registro provisório obsoleto (29/11/2026)

- Removida a entrada provisória anterior que descrevia coeficientes neutros e compatibilidade com saves antigos, substituída pela implementação final 2.18.0.
- Versão PATCH: 2.18.4 → 2.18.5.

## 2.18.4 — corrigir cenários de teste de dano recebido (29/11/2026)

- Separadas as expectativas de Vida máxima padrão e Vida máxima com Vitalidade no teste de combate de monstros.
- Versão PATCH: 2.18.3 → 2.18.4.

## 2.18.3 — ajustar expectativa de vida com Vitalidade (29/11/2026)

- Ajustada a expectativa do teste de dano para considerar a Vida máxima concedida pelos dois pontos de Vitalidade do cenário.
- Versão PATCH: 2.18.2 → 2.18.3.

## 2.18.2 — alinhar testes ao modelo atual do jogador (29/11/2026)

- Atualizados os testes de combate e passivas para configurar Vitalidade e verificar atributos atuais, sem depender do formato antigo de saves.
- Versão PATCH: 2.18.1 → 2.18.2.

## 2.18.1 — corrigir expectativa de teste da Força (29/11/2026)

- Atualizada a expectativa de dano derivado no teste de interface para refletir o coeficiente de Ataque da Força (+2 por ponto).
- Versão PATCH: 2.18.0 → 2.18.1.

## 2.18.0 — estrutura de atributos e status do jogador (29/11/2026)

- Implementados os quatro atributos evolutivos: Força, Vitalidade, Agilidade e Poder Interno.
- Definidos coeficientes iniciais para os dez status derivados, centralizados em `PlayerAttributeConfig.js`.
- Perfil exibe os quatro atributos distribuíveis e os dez status calculados.
- Poder da Habilidade começa em 1.0 (100%) e multiplica o dano das habilidades automáticas.
- Removidos aliases de alocação de status antigos e compatibilidade especial com o formato legado de saves; o modelo usa somente os quatro atributos.
- Mantidos três pontos por nível e passivas das waifus como modificadores dos status efetivos.
- Adicionados testes para conversões, multiplicador de habilidade, passivas e alocação.
- Versão MINOR: 2.17.0 → 2.18.0.

## 2.17.0 — legibilidade e hierarquia das descrições (29/11/2026)

- Aumentado o tamanho mínimo e máximo das descrições de cartas, habilidades, skins, equipamentos e painéis informativos.
- Padronizado o espaçamento entre título, subtítulo e corpo do verso das cartas.
- Títulos e subtítulos agora ocupam linhas próprias, sem sobreposição.
- Conteúdo longo permanece acessível por rolagem interna no verso da carta.
- Ajustes apenas de apresentação; dados, progressão e gameplay inalterados.

## 2.16.9 — aumentar sensibilidade dos gestos horizontais (29/11/2026)

- Painéis do Perfil passam a reconhecer arrastes horizontais a partir de 18px (antes 36px).
- Cartas do Bestiário e da coleção de Waifus passam a reconhecer arrastes a partir de 16px (antes 28px).
- Ajustado o reconhecimento direcional para aceitar gestos menos inclinados, mantendo a rolagem vertical.
- Definido `touch-action: pan-y` no controle de virar cartas para evitar que o navegador capture o gesto horizontal.

## 2.16.8 — corrigir hierarquia do verso no Bestiário (29/11/2026)

- Separados título, cabeçalho STATUS e atributos com espaçamento e line-height explícitos no verso dos monstros.
- A lista de atributos passa a respeitar o espaço interno da carta em telas móveis.
- Removida a instrução textual redundante de arrastar para virar no detalhe do Bestiário; o gesto e o toque continuam ativos.

## 2.16.7 — remover moldura retangular externa das cartas (29/11/2026)

- Removida a borda, o fundo, o arredondamento e a sombra da face frontal da carta ampliada.
- A alteração vale para waifus, monstros e Boss, preservando somente a moldura própria do asset quando existir.
- Verso da carta, painéis, molduras de waifu e regras de jogo permanecem inalterados.

## 2.16.6 — escala conjunta da arte e moldura das waifus (29/11/2026)

- A moldura continua definindo o tamanho externo da carta.
- A arte da waifu é reduzida proporcionalmente à moldura usando as dimensões originais dos arquivos (887×1405 para 1220×1830) e centralizada nos dois eixos.
- A mesma composição é aplicada à galeria e às cartas equipadas; não altera imagens originais, molduras, selos ou regras de jogo.

## 2.16.5 — integrar novas molduras e retrato da Donzela Slime (29/11/2026)

- Atualizadas as artes das molduras B, A e S mantendo os nomes de arquivo já registrados no catálogo de qualidades.
- Integrado o novo retrato `carta_slime.webp` como arte ativa da Donzela Slime; removidas as referências de código ao nome legado `carta.slime.webp`.
- Atualizados testes e documentação para manter nomes e caminhos consistentes.
- Mantida a composição aprovada: arte centralizada, moldura sobreposta e selo acima; sem alterações de gameplay ou spawn.
- Versão PATCH: 2.16.4 → 2.16.5.

## 2.16.4 — sobreposição direta das molduras de waifu (29/11/2026)

- A arte da waifu é centralizada e dimensionada proporcionalmente para preencher a caixa 2:3 (`object-fit: cover`).
- A moldura é aplicada diretamente por cima, ocupando exatamente a mesma caixa (`object-fit: fill`, camada superior).
- O selo de qualidade permanece acima da moldura em camada independente.
- A composição não depende de medir a janela interna nem de recorte alfa perfeito na moldura.
- Ajustada a regra específica das cartas equipadas para manter a mesma composição.
- Nenhuma regra de spawn, população de monstros ou gameplay foi alterada.
- Versão PATCH: 2.16.3 → 2.16.4.

## 2.16.3 — atualizar painéis e molduras das cartas (29/11/2026)

- Integrados os novos painéis de Perfil/Coleção (2:3), Menu (3:2), Bestiário/Inventário (1:1) e Casa (2:1).
- Substituídas as cinco molduras antigas D/C/B/A/S pelas novas artes rank1/rank2/rank3/rank4/rank5; símbolos de qualidade continuam separados da raridade.
- Unificada a geometria da carta waifu em 2:3 dimensionada pela largura, com moldura em contain e selo responsivo.
- Ações Equipar/Remover e rótulo do slot ficam fora da moldura.
- Testes, build e validações de assets passaram; deploy no GitHub Pages concluído.
- Nenhuma regra de spawn, população de monstros ou gameplay foi alterada.
- Versão PATCH: 2.16.2 → 2.16.3.

## 2.16.2 — alinhar teste visual ao layout de linhas automáticas (29/11/2026)

- A suíte revelou uma asserção antiga que esperava linhas fracionadas, embora a coleção já use linhas `max-content` para manter a altura automática da carta e reservar a linha do contador.
- Atualizada a asserção para validar o contrato efetivo, sem alterar a geometria aprovada.
- Versão PATCH: 2.16.1 → 2.16.2.

## 2.16.1 — consolidar validação e compatibilidade do framework de interface (29/11/2026)

- Ajustado o adaptador de layout para trabalhar com o DOM de teste e com CSSStyleDeclaration do navegador.
- Removidos overrides antigos e redundantes da grade de waifus, mantendo o layout aprovado no registro e nas regras responsivas.
- Ampliada a cobertura automatizada para configuração da grade.
- Versão PATCH: 2.16.0 → 2.16.1.

## 2.16.0 — centralizar estrutura de painéis e arranjo de cartas (29/11/2026)

- Criado registro único de painéis para definir rótulo acessível, classe visual, moldura, controles e área útil.
- Extraída a estrutura comum de moldura HTML para `PanelFrame`; conteúdo e regras de domínio continuam nos painéis existentes.
- `HtmlGameUI` valida o registro antes de substituir um painel, evitando abrir chaves desconhecidas com uma moldura genérica.
- Criado módulo de layout de grade para normalizar largura mínima, limite de colunas e espaçamento; a galeria compartilhada passa a aplicar essas regras.
- Área interna das molduras é configurada pelo registro e consumida por CSS responsivo. A coleção mantém três colunas e duas linhas, reduzindo colunas somente em áreas estreitas.
- Mantidas as cartas originais e suas camadas de arte, moldura de qualidade e selo. Nenhum asset binário, regra de spawn, combate ou progressão foi alterado.
- Sem dependência nova: CSS Grid/Flexbox atende ao layout HTML atual; Phaser Nine Slice não foi aplicado às molduras ornamentadas.
- Testes adicionados para o registro de painéis e limites do layout; testes visuais atualizados para os contratos centralizados.
- Versão MINOR: 2.15.13 → 2.16.0.

## 2.15.13 — integrar novo painel da coleção de waifus (29/11/2026)

- Substituído o painel SVG anterior pelo novo asset fornecido: `Meta_AI_painel_vermelho_dourado_1440x2160_20261129_115246.webp` (1440 × 2160, 2:3).
- O arquivo é WebP VP8 sem canal alfa; a camada do painel usa composição screen para neutralizar o fundo preto externo sem editar ou recomprimir o asset.
- Área útil configurada em 80% da largura e 69% da altura, alinhada ao campo vermelho.
- Grade de três colunas e duas linhas usa altura automática e proporção fixa 2:3 por carta. Contador permanece abaixo, com 22 px reservados.
- Botões fechar/voltar e cartas, molduras e selos mantidos.
- Versão PATCH: 2.15.12 → 2.15.13.

## 2.15.12 — ajustar encaixe da coleção no painel mobile (29/11/2026)

- Recuada a área útil horizontal da grade de waifus de 7% para 11% em cada lado, mantendo três colunas e duas linhas.
- O ajuste evita que as molduras das cartas encostem ou ultrapassem os ornamentos laterais do painel.
- Mantidos os assets das cartas, molduras, selos, contadores, ordem e regras da coleção.
- Atualizada a documentação para registrar a composição por alfa nativo e o novo limite de área útil.
- Versão PATCH: 2.15.11 → 2.15.12.

## 2.15.11 — corrigir escopo da asserção visual das molduras (29/11/2026)

- Ajustado o teste para procurar a classe do selo no CSS compartilhado, fora do bloco específico de layout da coleção.
- Nenhuma alteração adicional no comportamento visual; mantém transparência alfa nativa das cinco molduras.
- Versão PATCH: 2.15.10 → 2.15.11.

## 2.15.10 — integração de molduras WebP com transparência real (29/11/2026)

- Inspecionados os cinco arquivos atualizados em `public/assets/cards/waifus/frames/`: todos são WebP VP8X com flag alfa, chunk ALPH e dimensões 1220 × 1830.
- Removido `mix-blend-mode: screen` da moldura da coleção; a composição agora depende do canal alfa nativo, sem clarear os ornamentos escuros.
- Adicionado teste binário para impedir regressão de transparência/formato/dimensões nas cinco molduras.
- Atualizados os testes do painel exclusivo e o estado do projeto.
- Versão PATCH: 2.15.9 → 2.15.10.

## 2.15.9 — painel exclusivo da coleção e layout de cartas (29/11/2026)

- Novo painel SVG exclusivo para a coleção de waifus, com área interna maior para a grade.
- Composição das molduras ajustada com `mix-blend-mode: screen` para que o preto da camada decorativa não oculte a ilustração original.
- Contadores removidos da superfície da carta e exibidos como texto simples centralizado abaixo de cada imagem, com tipografia herdada da interface.
- Grade mantém três colunas, duas linhas e rolagem para coleções maiores.
- Versão PATCH: 2.15.8 → 2.15.9.

## 2.15.8 — remover texto residual dos tiles de waifu (29/11/2026)

- Corrigido o texto visível dos nomes na grade: o nome era o conteúdo textual do próprio botão, não o elemento `.html-game-ui__card-name` que o CSS já ocultava.
- Tiles de waifu agora não têm conteúdo textual visível; nome permanece no `aria-label` para acessibilidade.
- Teste visual verifica ausência de texto no botão e preservação do nome acessível.
- Versão PATCH: 2.15.7 → 2.15.8.

## 2.15.7 — corrigir teste da grade de coleção waifu (29/11/2026)

- Atualizado o teste visual para refletir o requisito aprovado: nomes não aparecem na grade, enquanto o nome acessível permanece no botão.
- Mantidos o redesign da moldura, os selos D/C/B/A/S e as cartas sem retângulos externos.
- Versão PATCH: 2.15.6 → 2.15.7.

## 2.15.6 — redesign da coleção waifu e selos de qualidade (29/11/2026)

- Grade da coleção passa a exibir somente as cartas: nomes visíveis removidos e nome acessível preservado no botão.
- Removido o retângulo/botão visual atrás de cada carta; contador de cópias continua sobreposto à carta.
- Área útil e largura da moldura vertical ampliadas para acomodar a grade 3 × 2 com cartas 2:3 maiores.
- Integrados os selos de qualidade D/C/B/A/S já existentes, sobrepostos no canto superior esquerdo da moldura correspondente. Raridade continua independente e não usa esses selos.
- Reaproveitados os assets existentes, sem alterar pixels ou recomprimir arquivos binários.
- Versão PATCH: 2.15.5 → 2.15.6.

## 2.15.5 — separar raridade e qualidade e integrar molduras (29/11/2026)

- Raridade passa a ser atributo fixo da definição da waifu; qualidade continua sendo sorteada por aquisição.
- Donzela Slime foi cadastrada com raridade fixa Comum (N), mantendo a rolagem de qualidade existente (D/C/B/A/S).
- Cinco molduras oficiais por qualidade foram integradas em camadas transparentes na coleção, detalhe, seleção de equipamento e Perfil, preservando a arte original.
- Símbolos de raridade N/R/É/L/M ficaram preparados no contrato, mas não são exibidos até os arquivos finais correspondentes serem adicionados; os selos D/C/B/A/S existentes não são substitutos.
- Versão PATCH: 2.15.4 → 2.15.5.

## 2.15.4 — corrigir repetição dos valores das passivas no verso (29/11/2026)

- Corrigido o verso das cartas waifu: cada passiva mostra o nome em destaque e o valor do efeito abaixo, sem repetir o mesmo atributo/valor.
- Adicionado teste de regressão para as duas passivas da Donzela Slime.
- Versão PATCH: 2.15.3 → 2.15.4.

## 2.15.3 — valores objetivos e custo de energia da Gosma Azul (29/11/2026)

- Gosma Azul mantém 10 de dano e 10 segundos de recarga, agora com custo efetivo de 10 de energia por disparo.
- Sem energia suficiente, o projétil não é lançado e a recarga não é iniciada.
- Descrição da habilidade passa a exibir somente dano, recarga e energia; passivas mostram somente atributo e valor.
- Versão PATCH: 2.15.2 → 2.15.3.

## 2.15.2 — ajuste visual do equipamento de cartas no Perfil (29/11/2026)

- Removido o título redundante “CARTAS EQUIPADAS”.
- Elevada a fileira dos três espaços de cartas no painel do Perfil.
- Cada carta equipada ganhou sua própria área abaixo da arte, exibindo apenas o nome e a descrição da habilidade automática e das passivas do catálogo.
- Mantidos os botões de equipar/remover, o controle da Skin 2, as artes originais e todas as regras de gameplay.
- Versão PATCH: 2.15.1 → 2.15.2.

## 2.15.1 — correção da asserção de gesto da galeria (29/11/2026)

- Corrigido o teste de regressão do arraste horizontal: as expressões literais de JavaScript/CSS são verificadas por inclusão de texto, sem interpretação de metacaracteres de regex.
- Nenhuma alteração no comportamento da galeria ou no runtime.
- Versão PATCH: 2.15.0 → 2.15.1.

## 2.15.0 — passivas da Donzela Slime e galeria compartilhada de cartas waifu (29/11/2026)

- Cadastradas as passivas aprovadas da Donzela Slime: +100 de vida máxima e +5 de defesa. Ambas são aplicadas somente enquanto a carta estiver equipada.
- Coleção Waifus passou a reutilizar o componente CardGallery do Bestiário, mantendo agrupamento por personagem/qualidade e exibindo somente cartas adquiridas.
- Seleção abre a carta ampliada; arraste horizontal para a esquerda revela o verso e para a direita retorna à frente. Setas indicam a direção; toque/teclado também alternam.
- Verso das waifus mostra descrição, passivas, habilidade ativa e skin, todos derivados do catálogo. Imagens oficiais permanecem intactas.
- Atualizados os contratos de arquitetura de cartas/waifus e o estado atual do projeto.
- Versão MINOR: 2.14.1 → 2.15.0.

## 2.14.1 — compatibilidade da restauração de skins e precisão dos testes (29/11/2026)

- Corrigida a migração de saves: a lista antiga `activeWaifuAbilityIds` agora é lida quando o novo campo `activeWaifuSkinIds` não existe.
- Corrigida a expectativa numérica do teste de aplicação percentual para tolerância de ponto flutuante; nenhuma regra de atributo foi alterada.
- Versão PATCH: 2.14.0 → 2.14.1.

## 2.14.0 — contrato unificado de habilidades, passivas e skins das cartas (29/11/2026)

- Padronizado o contrato: uma habilidade automática, até cinco passivas e uma skin por carta.
- Transformação da Donzela Slime movida de `manualAbilities` para `skin`, mantendo ID, botão, Skin 2, bloqueio por morte e restauração ao desequipar.
- Implementadas validação estrutural de passivas e agregação flat/percentual com escalonamento opcional por nível.
- Player separa atributos-base persistidos de atributos efetivos; passivas aplicam ao equipar e removem ao desequipar sem contaminar progressão permanente.
- Saves antigos com `activeWaifuAbilityIds` continuam compatíveis; novas gravações usam `activeWaifuSkinIds`.
- Gosma Azul preservada: 10 de dano, cooldown de 10 segundos por instância. Nenhuma passiva fictícia ou alteração de balanceamento.
- Nenhuma alteração em spawn, população máxima, distribuição de monstros ou assets.
- Versão MINOR: 2.13.70 → 2.14.0.

## 2.13.70 — simplificação do botão de transformação (29/11/2026)

- O botão abaixo da carta Donzela Slime em Perfil → Cartas Equipadas exibe somente `LIGADO` ou `DESLIGADO`, conforme o estado da transformação.
- O rótulo acessível mantém o contexto da ação: “Transformação Slime: Ligado/Desligado”.
- Preservados o mesmo botão/listener, alternância da Skin 2, persistência, bloqueio quando o protagonista está morto e retorno à Skin 1 ao desativar ou remover a carta.
- Nenhuma alteração em assets, spawn, população máxima, combate, habilidades automáticas ou regras de gameplay.
- Versão PATCH: 2.13.69 → 2.13.70.

## 2.13.69 — ajuste de precisão dos testes de escala (29/11/2026)

- Ajustados os testes de regressão para refletir a escala-base efetiva do renderer de teste e comparar o resultado decimal com tolerância numérica.
- Nenhuma alteração no comportamento do runtime, nos fatores de escala da Skin 2 ou na escala-base da Skin 1.
- Nenhuma alteração em assets, spawn, população, combate, habilidades ou regras de gameplay.
- Versão PATCH: 2.13.68 → 2.13.69.

## 2.13.68 — isolamento da escala calibrada da Skin 2 (29/11/2026)

- Corrigido o renderer para aplicar os fatores de escala 50% (Parado, Corrida e Morte) e 75% (Combate) exclusivamente quando a skin ativa é `skin_2`.
- Skin 1 passa a preservar 100% da escala-base nos quatro estados; a regra é aplicada na troca de skin, locomoção, ações e atualização contínua do sprite.
- Mantidos integralmente os valores aprovados e os atlas/JSONs originais da Skin 2.
- Adicionados testes de regressão para os quatro estados das duas skins e para a reaplicação de escala no ciclo de atualização.
- Nenhuma alteração em assets binários, spawn, população máxima, distribuição, combate, habilidades ou regras de gameplay.
- Versão PATCH: 2.13.67 → 2.13.68.

## 2.13.67 — atualização do estado de publicação e auditoria (28/11/2026)

- Atualizado o estado do projeto para refletir a validação real do pipeline: testes, auditoria de dependências, build, verificações de assets, deploy no GitHub Pages e conferência da versão publicada e da integridade dos arquivos.
- Registrado que o resultado de cada atualização deve ser consultado pelo SHA exato do commit no workflow correspondente, sem presumir publicação apenas pela existência do commit.
- Nenhuma alteração de runtime, assets binários, spawn, população, combate ou habilidades.
- Versão PATCH: 2.13.66 → 2.13.67.

## 2.13.66 — ajuste do cenário de teste de seleção da Skin 1 (28/11/2026)

- Corrigido o cenário do teste de regressão para iniciar com Skin 2 válida no `SkinManager` e validar a seleção da Skin 1 sem que o fallback do construtor deixe a Skin 1 já selecionada.
- Mantida a verificação explícita de cada JSON, direção e sequência de quadros dos quatro atlas legados.
- Nenhuma alteração no runtime, assets binários, spawn, população, combate ou habilidades.
- Versão PATCH: 2.13.65 → 2.13.66.

## 2.13.65 — correção do registro dos atlas legados da Skin 1 (28/11/2026)

- Corrigido o carregador da Skin 1 para interpretar as dimensões declaradas em cada JSON legado (quadros 128 × 128), validar os limites do atlas e registrar as oito direções sem exigir dimensões fixas da Skin 2.
- Mantido o registro da Skin 2 pelo formato Grab3D (quadros 384 × 384, oito direções e 12 quadros por direção).
- Reforçado o teste de integração para associar cada animação ao JSON exato do seu atlas e conferir os oito conjuntos direcionais, evitando associação ambígua por quantidade de quadros.
- Documentado o suporte aos dois formatos de atlas e corrigida a descrição do único controle de transformação, que permanece em Perfil → Cartas Equipadas (não na HUD).
- Nenhuma alteração em assets binários, spawn, população máxima, distribuição, combate ou regras de habilidades.
- Versão PATCH: 2.13.64 → 2.13.65.

## 2.13.64 — atualização segura do equipamento sem recriar o botão (28/11/2026)

- Refinada a correção do painel: a atualização periódica verifica a assinatura das cartas equipadas e só reconstrói os slots quando o equipamento realmente muda.
- O estado visual da transformação é atualizado diretamente nos botões existentes, sem depender de APIs DOM não suportadas pelo ambiente de teste.
- A atualização periódica também detecta equipar/desequipar cartas e reconstrói os slots somente nesses casos.
- Versão PATCH: 2.13.63 → 2.13.64.

## 2.13.63 — transformação no painel e botão persistente durante atualizações (28/11/2026)

- Removido o atalho da Transformação Slime da HUD; o único controle fica abaixo da carta que concede a habilidade em Perfil → Cartas Equipadas.
- Corrigido o layout do espaço equipado para empilhar a carta e seu botão de transformação verticalmente, sem sobreposição com os outros espaços.
- Corrigida a causa do toque não responder: a atualização periódica da HUD não recria mais o botão de habilidade a cada 100 ms. O elemento e seu listener permanecem montados; apenas texto, estado ativo e disponibilidade são atualizados.
- Testes de regressão agora acionam o botão real do painel, executam atualizações repetidas e verificam ativação Skin 2, desativação Skin 1 e ausência do botão na HUD.
- Nenhuma alteração em spawn, população de monstros, combate automático, cooldown da Gosma Azul ou assets.
- Versão PATCH: 2.13.62 → 2.13.63.

## 2.13.62 — alinhamento da HUD e correção da expectativa visual (28/11/2026)

- Alinhado verticalmente o atalho de transformação ao centro do retrato, usando a mesma geometria responsiva do HUD; evita sobrepor as barras inferiores.
- O fallback do retrato consulta `DEFAULT_CHARACTER_SKIN`, sem repetir o ID literal da skin padrão.
- Corrigida a expectativa do teste de UI para respeitar a capitalização original de `ability.name`.
- Versão PATCH: 2.13.61 → 2.13.62.

## 2.13.61 — aparência derivada do estado da habilidade de forma (28/11/2026)

- Centralizada a transição visual em `WaifuAbilitySystem.syncAppearance()`: ativação, desativação, reconciliação de equipamento e restauração calculam a aparência desejada pelo conjunto de habilidades de forma.
- O catálogo da Donzela Slime declara `kind: 'form'` e `skinId: 'skin_2'`; `DEFAULT_CHARACTER_SKIN` é a única fonte da aparência básica.
- Recusa do renderer ou exceção não confirma a mudança de estado. Falhas temporárias de asset na restauração preservam os IDs salvos e permitem nova sincronização; reconciliação não persiste a remoção da habilidade antes de aplicar Skin 1.
- Toggle bloqueado com protagonista morto. Teste comportamental confirma que o renderer preserva a ação lógica `dying` durante a troca de atlas.
- Adicionado atalho da Transformação Slime na HUD, próximo ao retrato, visível somente com a carta equipada. O botão do Perfil usa o nome do catálogo.
- Removidas atualizações redundantes da página de equipamento e gravações duplicadas no fluxo de equipar/desequipar pela interface.
- Reforçados testes comportamentais com SkinManager real e renderer falso, incluindo rejeição, exceção, asset indisponível, retry e reconciliação.
- Melhorado o ID de instância de cartas com `crypto.randomUUID()`; listener de SHUTDOWN registrado antes da inicialização assíncrona.
- Nenhuma alteração em spawn, população de monstros, distribuição, cooldown da Gosma Azul ou assets.
- Versão PATCH: 2.13.60 → 2.13.61.

## 2.13.60 — integração de monitoramento de erros PostHog (28/11/2026)

- Integrado o SDK oficial posthog-js à inicialização do jogo.
- Habilitada a captura de erros JavaScript não tratados e rejeições de Promises.
- Mantidos desativados autocapture de cliques, pageviews, erros de console e gravação de sessões.
- Configuração por variáveis VITE_POSTHOG_KEY e VITE_POSTHOG_HOST; chave local excluída do Git.
- Preservados gameplay, spawn, maxAlive, respawn, distribuição e demais sistemas do jogo.
- Versão PATCH: 2.13.59 → 2.13.60.

## 2.13.59 — transição atômica da transformação Slime (28/11/2026)

- Corrigida a ordem de integração entre equipamento, habilidade e persistência: o conjunto de habilidades é reconciliado primeiro; o save ocorre depois da reconciliação, evitando gravar um estado intermediário em que a carta já foi removida, mas a transformação ainda consta ativa.
- Removida a atualização duplicada da interface no callback visual do SkinManager. A interface agora é atualizada pelo WaifuAbilitySystem.onStateChange, depois que a skin foi aplicada e o estado da habilidade foi confirmado.
- Reforçado o teste comportamental para garantir a ordem Skin 2 → habilidade ativa e Skin 1 → habilidade inativa, sem cooldown.
- Mantidos Skin 1 como padrão, Skin 2 como efeito exclusivo da habilidade manual, o botão no espaço da carta equipada e a restauração ao desequipar/remover a Donzela Slime.
- Nenhuma alteração em spawn, população de monstros, combate, movimentação, assets ou regras de cooldown da habilidade automática Gosma Azul.
- Versão PATCH: 2.13.58 → 2.13.59.

## 2.13.58 — restauração integral das regras originais de spawn (28/11/2026)

- Revertida a alteração indevida nos testes que reduzia a população esperada para sete slimes.
- Confirmado no código-fonte que `src/world/spawn-layout/island-01.js` permanece com `maxAlive: 100`, `spawnIntervalMs: 1000`, `respawnMs: 1000`, `retryMs: 1000`, raio 2010 e população global original. Nenhuma regra ou quantidade de spawn foi alterada.
- Os testes voltam a validar o limite original de 100 slimes.
- Versão PATCH: 2.13.57 → 2.13.58.

## 2.13.57 — população de slimes e troca de skin (28/11/2026)

- Corrigido o limite global da população de slimes na ilha: 100 → 7, evitando a saturação visual do mapa por dezenas de monstros simultâneos.
- A troca manual de skin agora substitui o atlas imediatamente mesmo durante ações contínuas, preservando a animação e evitando que uma transformação fique presa aguardando o fim de um loop.
- Adicionados testes de regressão para o limite de sete slimes e troca de skin durante ação contínua.
- Versão PATCH: 2.13.56 → 2.13.57.

## 2.13.56 — validação da integração da transformação manual (28/11/2026)

- Corrigida a expectativa do teste de interface para considerar a persistência do atributo, equipamento e estado da habilidade manual.
- A suíte anterior encontrou 152/153 testes aprovados; a falha era somente a contagem esperada de gravações no teste, não a execução da habilidade.
- Versão PATCH: 2.13.55 → 2.13.56.

## 2.13.55 — transformação Skin 2 integrada às habilidades da Donzela Slime (28/11/2026)

- A Skin 1 permanece como aparência básica e padrão de inicialização; o antigo campo salvo `selectedSkin` deixa de controlar a aparência.
- A Skin 2 passa a ser declarada no catálogo da Donzela Slime como habilidade manual `slime-skin-transformation`, separada da habilidade automática de projétil `blue-slime-projectile`.
- O botão existente no espaço da carta equipada agora alterna a habilidade manual, sem cooldown. A transformação permanece ativa até o usuário desativá-la.
- `WaifuAbilitySystem` passa a controlar estado, restauração e validação de habilidades manuais; `SkinManager` e `CharacterSpriteRenderer` ficam responsáveis somente por aplicar a aparência solicitada.
- Alterações de equipamento notificam o sistema de habilidades. Se a Donzela Slime deixar de estar equipada, a transformação é encerrada e a Skin 1 é restaurada automaticamente.
- O estado da habilidade manual é persistido em `activeWaifuAbilityIds`; ao carregar, só é restaurado se a carta que concede a habilidade continuar equipada.
- Removidos os caminhos de seleção independente de Skin 2 do Perfil e o tratamento especial de skin dentro da rotina de desequipar da interface.
- Adicionados testes de ativação/desativação sem cooldown, persistência/restauração, remoção da carta e invalidação por alteração da coleção.
- Versão PATCH: 2.13.54 → 2.13.55. A validação física no Android ainda é necessária para confirmar o fluxo visual e o botão na tela real.

## 2.13.54 — isolamento do renderer para testes Node (28/11/2026)

- Removida a importação estática do Phaser em `CharacterSpriteRenderer`; o renderer usa o identificador público do evento `animationcomplete` sem carregar o runtime gráfico durante testes Node.
- Corrigida a falha da suíte de integração da Skin 02 causada por `ReferenceError: window is not defined` ao importar Phaser fora do navegador.
- Mantido o comportamento de troca pendente de skin durante combate; a suíte consegue instanciar o renderer sem ambiente DOM.
- Versão PATCH: 2.13.53 → 2.13.54.

## 2.13.53 — ajuste do mock do teste de troca de skin (28/11/2026)

- Corrigido o mock do sprite no teste de troca pendente para preservar o encadeamento usado pela API do Phaser em `setOrigin().setScale()`.
- A implementação funcional da troca pendente permanece inalterada.
- Versão PATCH: 2.13.52 → 2.13.53.

## 2.13.52 — correção da troca de skin ao desequipar a Donzela Slime (28/11/2026)

- Causa identificada: ao remover a carta Donzela Slime, a interface solicitava voltar para Skin Original, mas o renderer recusava a troca enquanto uma ação (por exemplo, Combate) estivesse ativa. O retorno era ignorado e a Skin 2 permanecia visualmente equipada.
- Corrigido o renderer para guardar a troca solicitada e aplicá-la automaticamente quando a ação terminar ou for cancelada; a seleção e a persistência não ficam presas na Skin 2.
- Adicionado teste de integração para cobrir a solicitação de troca durante combate e a aplicação após a conclusão da ação.
- A regra de inicialização permanece: Skin 2 exige a carta Donzela Slime equipada; sem ela, o jogo inicia com Skin Original.
- Versão PATCH: 2.13.51 → 2.13.52.

## 2.13.51 — documentação da validação final da Skin 02 (28/11/2026)

- Registrada a confirmação do usuário de que Parado, Corrida, Combate e Morte da Skin 02 foram testadas no Android e estão finalizadas.
- Documentadas as escalas finais: Parado, Corrida e Morte a 50%; Combate a 75% da escala-base.
- Registradas as decisões técnicas e as abordagens descartadas: mapeamento direcional corrigido, uso dos nomes reais dos frames do JSON, remoção de compensação dupla e descarte da normalização por quadro/pivô recalculado.
- Atualizados o estado atual do projeto e o contrato do sistema de skins; nenhuma alteração nos sprites foi feita.
- Versão PATCH: 2.13.50 → 2.13.51.

## 2.13.50 — escala de Combate ajustada para 75% (28/11/2026)

- Ajustada a escala de apresentação da animação Combate da Skin 02 de 70% para 75% da escala-base.
- Parado, Corrida e Morte permaneceram em 50%.
- O mesmo fator é aplicado no início da ação e durante a atualização do renderer.
- Versão PATCH: 2.13.49 → 2.13.50.

## 2.13.49 — escala de Combate ajustada para 70% (28/11/2026)

- Ajustada a escala de Combate de 80% para 70%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.48 → 2.13.49.

## 2.13.48 — escala de Combate ajustada para 80% (28/11/2026)

- Ajustada a escala de Combate de 85% para 80%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.47 → 2.13.48.

## 2.13.47 — primeira redução da escala de Combate (28/11/2026)

- Ajustada a escala de Combate de 100% para 85%; as outras três animações permaneceram em 50%.
- Versão PATCH: 2.13.46 → 2.13.47.

## 2.13.46 — escala inicial reduzida para Parado, Corrida e Morte (28/11/2026)

- Reduzida para 50% da escala-base a exibição das animações Parado, Corrida e Morte da Skin 02, mantendo Combate em 100% como referência.
- A escala é reaplicada nas transições e durante a atualização do sprite; atlas, quadros, pivôs e direções não foram alterados.
- Ajuste experimental solicitado pelo usuário; validar visualmente no Android e recalibrar se necessário.
- Versão PATCH: 2.13.45 → 2.13.46.

## 2.13.45 — teste de integração do mapeamento direcional (28/11/2026)

- O teste de runtime agora verifica os quadros concretos usados nos setores SE e SW, garantindo que o atlas não fique espelhado lateralmente.
- Versão PATCH: 2.13.44 → 2.13.45.

## 2.13.44 — mapeamento explícito das direções Grab3D (28/11/2026)



## 2.24.33 — Estrutura reutilizável de Boss
- Separada a definição global do Boss Sentinela Caído das aparições específicas por ilha/local.
- Criado catálogo de encontros com validação de IDs e referências; uma mesma definição pode ser reutilizada em vários encontros.
- Registrado o primeiro encontro planejado na caverna da Ilha 2, desabilitado até aprovação do spawn e assets finais.
- Atualizado o contrato visual do Boss para quatro direções, com repouso estático e corrida/combate animados.
- Incluídos testes para atributos, reutilização, referências e validação de encontros.
