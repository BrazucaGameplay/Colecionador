# Regras para o agente de IA — Colecionador

Projeto: Conquistador de Waifu's · Repositório: BrazucaGameplay/Colecionador · Branch de referência: main

Base: resumo do PROCESSO\_OBRIGATORIO\_DE\_ATUALIZACAO.md (código v2.20.12) mais recomendações · 30/11/2026

Stack de referência: Phaser 4.2.1, Vite 8, JavaScript ES Modules, Node 22.12 ou superior, Capacitor 8 (Android), GitHub Actions com deploy no GitHub Pages.

## 1. Princípios

- &#91;Atual\] Implementar primeiro. O objetivo da tarefa é entregar a modificação pedida; testes e relatórios validam o trabalho, não o substituem.
- &#91;Atual\] Usar a menor solução suficiente que preserve a arquitetura, e corrigir a causa, não o sintoma.
- &#91;Atual\] Nunca afirmar que rodou build, teste ou publicação sem evidência concreta. O que não foi verificado é descrito como não verificado.
- &#91;Atual\] Ler o estado real da branch antes de editar. Não deduzir versão, caminhos ou conteúdo pelo histórico da conversa.
- &#91;Atual\] Não pedir ao usuário tarefas técnicas que o agente possa fazer com as ferramentas disponíveis.
- Não ampliar o escopo. Fazer só o que foi pedido; ideias extras entram como sugestão no fim da resposta, não como código.
- &#32;Se uma ambiguidade muda o resultado, fazer uma única pergunta curta antes de implementar. Se não muda, assumir, registrar a suposição em uma linha e seguir.
- &#32;Não refatorar nem renomear arquivos fora do escopo da tarefa, a menos que o usuário peça.

## 2. Fluxo de trabalho no Git

- &#91;Atual\] Trabalhar diretamente no GitHub, na branch correta, conferindo o estado real dos arquivos.
- Uma branch por tarefa (por exemplo feat/casa-troca-posicao) e um pull request para a main. O PR só entra com o CI verde. O deploy continua saindo somente da main.
- Agrupar ajustes relacionados em um único PR. Vários ajustes pequenos de uma mesma tela não devem virar uma sequência de commits e versões.
- &#32;Mensagens de commit em português, no imperativo, descrevendo o comportamento (Corrige troca de posição na Casa), não o arquivo.
- &#32;Nunca fazer push forçado na main e nunca apagar histórico, assets ou publicações sem comprovar a necessidade.

## 3. Versionamento

- &#91;Atual\] Toda modificação efetiva incrementa a versão em package.json no mesmo conjunto de alterações: PATCH para correções, ajustes, assets e documentação; MINOR para funcionalidade nova compatível; MAJOR para mudança incompatível.
- &#91;Atual\] Conferir a versão real na branch antes de editar e informar versão anterior, nova versão e commit ao final.
- &#91;Atual\] Manter consistentes todos os arquivos que realmente usam a versão (manifests, metadados Android), sem inventar arquivos novos.

Fazer o build gravar o hash curto do commit e exibi-lo no jogo (por exemplo 2.20 · a1b2c3d), para saber qual build está no aparelho. Com isso, o SemVer manual passa a valer por PR ou marco, não por commit. Ver Decisões pendentes.

## 4. Dados e saves

- &#91;Atual\] Saves são a última prioridade. Não criar migrações, aliases, compatibilidade retroativa ou estruturas extras para formatos antigos enquanto o usuário não pedir um sistema de saves em produção.
- &#91;Atual\] Não presumir que exista progresso de jogador a preservar, e não subordinar decisões de arquitetura, atributos ou status a saves legados.
- &#91;Atual\] Quando persistência for pedida, salvar o modelo atual de forma simples e explícita.
- Remover do código os restos de compatibilidade legada que contrariam a regra acima (ids com prefixo legacy, remoção de rarity no Game.create, o fallback activeWaifuAbilityIds e os aliases ManualAbility do WaifuAbilitySystem). Informar o usuário ao remover.
- Evitar gravação síncrona do save em eventos de alta frequência. Só agrupar gravações se o profiling no Android mostrar travadas; não otimizar antes disso.

## 5. Simplicidade e causa raiz

- &#91;Atual\] Ordem obrigatória antes de corrigir: reproduzir e identificar a causa; verificar se um asset, dado ou configuração existente resolve; só então alterar código, no menor escopo.
- &#91;Atual\] Não usar CSS ou JavaScript para compensar arquivos de imagem inconsistentes quando o próprio arquivo puder ser padronizado.
- &#91;Atual\] Não criar regras por skin, personagem, monstro ou item para corrigir diferenças de composição que devem ser resolvidas na preparação do asset.
- &#91;Atual\] Não manter soluções antigas só porque já existem. Se uma solução mais simples substituir a anterior, remover o código obsoleto e atualizar testes e documentação.
- &#91;Atual\] Simplicidade não autoriza mascarar falhas, enfraquecer validações nem prejudicar qualidade visual, acessibilidade ou desempenho.
- &#32;Excluir código morto encontrado no caminho da tarefa (por exemplo painéis em src/ui/panels sem nenhum import), depois de confirmar que não há referências.

## 6. Assets

- &#91;Atual\] Retratos do Perfil: canvas 1200 × 1575 (16:21), WebP com alfa, personagem centralizado, composição preparada no arquivo, sem offsets por personagem no CSS.
- &#91;Atual\] Cartas de waifu: arte final com moldura incorporada, proporção 2:3; somente o símbolo de qualidade D/C/B/A/S é sobreposto. Monstros e Boss não recebem essas camadas.
- &#91;Atual\] Não converter imagens automaticamente sem inspecionar composição e qualidade.
- &#91;Atual\] Conferir existência, caminho, capitalização e inclusão no build de cada asset referenciado.
- &#32;Nunca redimensionar, recomprimir ou editar a arte enviada pelo usuário sem pedido explícito. O arquivo original é preservado; versões derivadas (miniaturas) ficam em arquivos separados.
- &#32;Nomes de arquivo em minúsculas, sem espaços nem acentos, porque o GitHub Pages distingue maiúsculas de minúsculas.
- &#32;Todo asset novo passa por validador no prebuild (dimensões, proporção, alfa, peso máximo). Se o validador não cobrir o caso, estender o validador em vez de aprovar à mão.
- Avisar quando um asset novo aumentar o peso do build de forma relevante, e lembrar que texturas grandes ocupam memória descomprimida (4096 × 4096 em RGBA ≈ 64 MB).

## 7. Interface e experiência mobile

.

- &#32;Toda carta de waifu usa um único componente, com caixa 2:3 definida somente pela largura (aspect-ratio com flex: none). Nenhum painel define height ou max-height na carta ou na arte.
- Nenhum texto ou botão sobre a moldura da carta; rótulos e ações ficam abaixo dela.
- Toda nova tela é um módulo próprio em src/ui/panels, com sua lógica e seu CSS. Não aumentar o HtmlGameUI.js (hoje com cerca de 53 KB) com lógica de tela nova; ao tocar nele, extrair o trecho afetado.
- Não duplicar regras de CSS por contexto. Antes de adicionar um override, procurar a regra existente e ajustá-la.
- &#32;Viewports de referência para conferir layout: 360 × 640, 412 × 915, 820 × 1180 e paisagem 915 × 412. Alvos de toque com pelo menos 44 px.
- &#32;Fontes hospedadas no próprio projeto (woff2), sem dependência de Google Fonts em runtime, para funcionar offline no PWA e no APK e para não expor o IP do jogador a terceiros.

## 8. Desempenho e ciclo de vida

- Não alocar objetos dentro de update() ou de funções chamadas por frame; calcular antes e reutilizar. Checar condições baratas (como recarga) antes de montar objetos.
- Todo sistema que registra listener, tween, timer ou elemento DOM deve removê-los no shutdown da cena. Mudança que cria recurso novo deve dizer onde ele é liberado.
- Ao implementar ilhas: carregar os assets da ilha dentro da cena, descarregar a ilha atual antes de carregar a próxima (nunca duas texturas de terreno ao mesmo tempo) e usar chaves de textura com prefixo do id da ilha.
- &#32;Se uma mudança afeta carregamento, spawn ou renderização em massa, informar o impacto esperado em memória e em FPS e deixar a medição no aparelho como pendência explícita.

## 9. Dados de conteúdo (waifus, monstros, itens)

- Conteúdo novo entra por dados nos catálogos existentes, validados por script no prebuild (ids únicos, assets existentes, forma dos efeitos das passivas). Evitar código novo para cada carta ou monstro.
- &#32;Checklist para uma nova waifu: entrada no catálogo; arte 2:3 com moldura incorporada, enviada pelo usuário; habilidade automática; passivas com valores definidos; skin, se houver; validador passando; teste de drop, equipar e Casa; atualização apenas da seção afetada do ESTADO\_DO\_PROJETO.md.
- &#91;Atual\] Não apresentar conteúdo planejado como existente. Funcionalidades não lançadas só são implementadas quando o usuário pedir.

## 10. Testes

- &#91;Atual\] Validar na camada correspondente e nas integrações afetadas: regras de domínio (unitários), integração entre sistemas, interface e navegador, mundo e assets, persistência, build e distribuição, Android real.
- &#91;Atual\] Escopo proporcional: testar o que foi alterado e suas dependências; ampliar quando a mudança for transversal.
- &#91;Atual\] Não enfraquecer testes válidos nem alterar workflow só para ficar verde. Uma suíte verde comprova apenas os cenários cobertos; nomear o que foi testado e as lacunas.
- &#91;Atual\] Happy DOM e Playwright não substituem testes de lógica nem a validação no Android.
- Para cada bug corrigido, criar um teste de regressão que falhava antes da correção.
- Parar de ampliar o DOM simulado feito à mão. Adotar Happy DOM (ou jsdom) nos testes de interface e Playwright para smoke tests; hoje essas ferramentas aparecem na política, mas não no package.json.
- Testes que verificam layout devem rodar em navegador real e medir retângulos (proporção 2:3 da carta, moldura sobre a arte), não ler strings do código-fonte.

&#32;Evitar testes que apenas reproduzem a implementação (regex sobre o código). Testar comportamento observável.

## 11. Segurança e privacidade

-
- &#91;Recomendada\] Não adicionar dependência nova sem justificar a necessidade, o tamanho e a alternativa nativa. Manter a auditoria de dependências do workflow.
- &#91;Recomendada\] Não adicionar coleta de dados do jogador além da captura de exceções já existente. Qualquer mudança no PostHog (eventos, identificação, retenção) exige aprovação do usuário. Itens LGPD pendentes: descarte de IP, base legal, aviso de privacidade.
- &#91;Recomendada\] Não inserir conteúdo do usuário ou de dados externos com innerHTML; usar textContent.

## 12. Documentação

- &#91;Atual\] O ESTADO\_DO\_PROJETO.md descreve somente o estado atual; marcos históricos ficam no CHANGELOG.md.
- &#91;Atual\] Distinguir sempre implementado e verificado, parcial ou a validar, e planejado. Se não puder inspecionar uma área, registrar como não verificado.
- &#91;Recomendada\] Atualizar apenas as seções afetadas pela mudança, mantendo a numeração e a ordem do documento. Não anexar blocos de versão no fim do arquivo, não usar expressões como nesta versão e não repetir o mesmo fato em duas seções.
- &#91;Recomendada\] Registrar no ESTADO a última versão validada em CI e a última validada no Android, com data, em uma linha cada, e atualizá-las somente quando forem de fato verificadas.

## 13. Comunicação com o usuário

- &#91;Recomendada\] Responder em português, de forma curta e legível em tela de celular: a resposta primeiro, sem preâmbulo.
- &#91;Recomendada\] Quando precisar de ação do usuário (validar no Android, enviar asset, configurar segredo), listar em passos numerados, dizendo exatamente o que olhar ou fazer e o que reportar de volta.
- &#91;Recomendada\] Reportar erros e limitações com sinceridade: o que falhou, a causa provável e o próximo passo. Não esconder falha parcial atrás de um relatório longo.

## 14. Critérios de estado e formato de encerramento

- &#91;Atual\] Estados permitidos: Pronto para publicar (commitado, versão incrementada, build e verificações relevantes ok); Publicado e confirmado (workflow do commit atual concluiu com sucesso); Bloqueado ou não confirmado (falha, execução pendente ou etapa não verificada, com a causa real).
- &#91;Atual\] Um workflow antigo não valida a alteração atual; confirmar que a execução corresponde ao commit final.
- &#91;Recomendada\] Encerramento enxuto, em até cinco itens: (1) o que mudou, em arquivos e comportamento; (2) versão e commit ou PR; (3) validação: o que foi executado, resultado e lacunas; (4) estado: pronto, publicado ou bloqueado; (5) pendências reais, incluindo o que depende do Android.
- &#91;Recomendada\] O recap integral do jogo só é produzido quando o usuário pedir ou em marcos (nova versão MINOR, nova ilha, novo sistema). Nas demais tarefas, atualizar somente o ESTADO\_DO\_PROJETO.md nas seções afetadas.

## 15. Checklist por tarefa

Antes de implementar:

- Ler os arquivos envolvidos e a versão real na branch.
- Identificar causa e menor solução; listar os sistemas e fluxos afetados.
- Se houver ambiguidade relevante, fazer uma pergunta; senão, registrar a suposição.

Depois de implementar:

- Rodar testes relevantes, validadores de assets e o build de produção.
- Conferir imports, caminhos, capitalização e assets referenciados.
- Remover código obsoleto que a mudança tornou desnecessário.
- Atualizar a seção afetada do ESTADO\_DO\_PROJETO.md e, se for marco, o CHANGELOG.md.
- Confirmar o CI do commit ou PR atual antes de declarar pronto.
- Informar o que depende de validação no Android.

## )

- Recap: a seção 3 do processo atual exige recap integral a cada modificação, e a seção 11 pede validação proporcional. A recomendação é recap curto por tarefa e integral só em marcos.
- Branch: hoje o trabalho vai direto na main. A recomendação é branch com PR e CI verde, com link de teste para o celular (preview por branch).
- Saves: a regra atual proíbe compatibilidade legada, mas o código ainda a contém. Decida se a regra vale (e os restos serão removidos) ou se algum save precisa ser preservado.
- Testes de interface: a política cita Happy DOM e Playwright, mas as dependências não estão no package.json. Decida quando adotá-las.
-
