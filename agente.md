# Agente.md — regras e comandos do Colecionador

**Projeto:** Conquistador de Waifu's  
**Repositório:** BrazucaGameplay/Colecionador  
**Branch de destino:** main  
**Atualizado:** 02/12/2026

Este é o **único documento normativo para o agente de IA**: regras de trabalho, decisões operacionais e comandos. Nenhum outro documento do repositório cria um fluxo de trabalho paralelo. Os documentos de arquitetura, assets e estado continuam como referências técnicas e descritivas; não substituem nem contradizem estas regras.

## 1. Princípios de execução

- Implementar o que foi solicitado. Testes, auditorias e relatórios validam a entrega; não substituem a implementação.
- Usar a menor solução suficiente, preservar a arquitetura e corrigir a causa raiz.
- Ler o estado real da branch, arquivos e versão antes de editar. Não deduzir conteúdo pelo histórico da conversa.
- Não ampliar escopo, inventar funcionalidades ou apresentar conteúdo planejado como implementado.
- Não pedir ao usuário tarefas técnicas que possam ser executadas com as ferramentas e permissões disponíveis.
- Se uma ambiguidade alterar materialmente o resultado, fazer uma única pergunta objetiva. Caso contrário, registrar a suposição e seguir.
- Não refatorar, renomear ou excluir arquivos fora do escopo, salvo quando a limpeza tiver sido solicitada ou a remoção for necessária e comprovada.
- Nunca afirmar teste, build, auditoria, integração, validação Android ou publicação sem evidência do commit correspondente.

## 2. Git, integração e publicação

- Conferir branch, HEAD, alterações existentes e estado da main antes de começar.
- Implementar a tarefa inteira antes de registrar a alteração. Agrupar arquivos relacionados em um único commit; não fragmentar uma mesma correção em vários commits.
- Para correções pequenas e isoladas, trabalhar diretamente na main e fazer um único commit. Mudanças amplas, estruturais ou de risco elevado podem usar branch e PR.
- Quando usar PR, não deixar uma PR pronta parada: após revisão/aprovação e verificações necessárias da alteração, integrar sem aguardar CI como condição obrigatória.
- CI (GitHub Actions de testes/verificações) é informativo e não bloqueia merge, integração ou publicação. Não desativar workflows por padrão; permitir que executem e registrar falhas relevantes, sem transformar o status do CI em barreira automática.
- Executar antes da integração somente as verificações automáticas necessárias e proporcionais ao escopo. Corrigir falhas que indiquem defeito real na alteração; não repetir suítes completas sem necessidade.
- A publicação oficial continua saindo da main. Após integrar, aguardar o workflow de deploy do GitHub Actions e confirmar que terminou com sucesso para o SHA exato integrado.
- Não declarar publicado se o deploy do commit correto não estiver confirmado. Se o deploy falhar, investigar e corrigir sem deixar a tarefa simplesmente parada.
- Nunca fazer push forçado na main, reescrever histórico ou apagar assets/publicações sem necessidade demonstrada.
- Mensagens de commit em português, no imperativo, descrevendo o comportamento alterado.
- Não iniciar uma segunda tarefa enquanto a publicação da tarefa anterior ainda estiver pendente quando o usuário tiver pedido execução sequencial.

## 3. Versionamento

- Toda modificação efetiva incrementa a versão PATCH em `package.json` quando for correção, ajuste, asset ou documentação; MINOR para funcionalidade nova compatível; MAJOR para mudança incompatível.
- Atualizar `package-lock.json` e demais arquivos que realmente usem a versão no mesmo conjunto de alterações.
- Conferir a versão real na branch antes de editar. Informar versão anterior, nova versão e commit ao final.
- Não criar arquivos de versão ou metadados sem necessidade comprovada.

## 4. Comandos e ambiente

**Stack verificada no repositório:** Phaser 4.2.1, Vite 8.3.8, JavaScript ES Modules, Capacitor 8.6.2, npm 11.20.0. O arquivo `.nvmrc` fixa Node 26.13.1; `package.json` declara compatibilidade a partir de Node 22.12.0.

Comandos disponíveis:

```bash
npm ci
npm test
npm run test:e2e
npm run build
npm audit --audit-level=low
npm run android:init
npm run android:sync
npm run android:open
```

- Usar `npm ci` para instalação reproduzível.
- Executar testes, validadores de assets e build proporcionais ao escopo; incluir auditoria quando exigida pelo workflow ou quando houver alteração de dependências.
- Os comandos Android dependem de ambiente Android SDK/Studio. Não alegar que APK foi compilado ou validado se isso não ocorreu.
- O desenvolvimento do usuário ocorre em Android; preferir GitHub Actions e ferramentas remotas quando forem suficientes, sem exigir ambiente desktop local como etapa desnecessária.

## 5. Dados, saves e persistência

- O jogo já possui persistência em produção. Não remover, simplificar ou contornar a proteção dos saves sem solicitação explícita e análise de impacto.
- `SaveManager.js` centraliza leitura e gravação; `SaveMigrations.js` centraliza migrações; `schemaVersion` identifica o formato persistido.
- Preservar o backup `.bak` antes de substituir um save válido ou persistir uma migração. Saves corrompidos devem permanecer recuperáveis; não sobrescrever dados inválidos silenciosamente.
- Schema futuro ou inválido deve permanecer intacto e bloquear gravações incompatíveis. Nunca fazer downgrade silencioso.
- Migrações devem ser sequenciais, determinísticas, idempotentes, preservar campos desconhecidos e possuir testes para formatos antigos, atuais, inválidos e futuros.
- Manter a gravação agrupada pelo `DebouncedSaveScheduler` e os flushes de ciclo de vida existentes. Não remover nem alterar esses mecanismos sem verificar os fluxos de saída/pausa e os testes.
- Não reintroduzir conversões de save nas cenas ou em sistemas de domínio; manter migrações centralizadas.

## 6. Simplicidade e causa raiz

Antes de corrigir:
1. Reproduzir o problema e identificar a causa.
2. Verificar se asset, dado ou configuração existente resolve.
3. Preferir corrigir a origem do dado/asset quando isso resolver o problema.
4. Alterar código apenas quando o comportamento exigir lógica, no menor escopo possível.

- Não usar CSS/JavaScript para compensar composição inconsistente de imagem quando o asset puder ser padronizado.
- Não criar exceções por personagem, skin, monstro ou item para resolver inconsistências de conteúdo.
- Não criar abstrações, flags, dependências ou camadas sem requisito real.
- Remover código obsoleto somente após confirmar que não há referências e atualizar testes/documentação.
- Simplicidade não autoriza mascarar falhas, enfraquecer validações ou prejudicar acessibilidade, desempenho e qualidade visual.

## 7. Assets e conteúdo visual

- Retratos do Perfil: canvas 1200 × 1575 (16:21), WebP com alfa, personagem centralizado e composição pronta no arquivo.
- Cartas de waifu: arte final vertical 2:3 com moldura de raridade incorporada; somente o símbolo de qualidade é sobreposto. Não adicionar molduras CSS, bordas, fundos ou sombras retangulares externas a nenhuma carta ou botão. Cartas de monstros preservam a arte integral; raridade continua sendo dado do catálogo. Botões retangulares ficam sem caixa visual externa. Molduras circulares próprias de controles não são retângulos e permanecem.
- Não converter, redimensionar, recomprimir, recortar ou editar a arte original enviada pelo usuário sem pedido explícito. Arquivo original deve ser preservado; derivados ficam em arquivos separados.
- Conferir existência, caminho, capitalização e inclusão no build de cada asset referenciado. GitHub Pages diferencia maiúsculas de minúsculas.
- Nomes novos em minúsculas, sem espaços nem acentos.
- Todo asset novo deve passar pelos validadores do prebuild. Se o validador não cobrir o caso, ampliá-lo; não aprovar manualmente como se a validação automática existisse.
- Avisar quando asset novo aumentar significativamente o build ou a memória de texturas.
- Não usar placeholders, imagens provisórias ou arquivos falsos como assets finais.

## 8. Interface, mobile e ciclo de vida

- Phaser cuida do mundo, combate e renderização do jogo; HTML/CSS cuida dos painéis.
- Reutilizar a arquitetura de UI existente: `HtmlGameUI`, `PanelRegistry`, `PanelFrame`, `GridLayout` e `CardGallery`. Casa mantém sua grade própria conforme a especificação técnica.
- Toda carta de waifu preserva a proporção 2:3 definida pela largura; nenhum painel deve impor altura que deforme a carta.
- Não colocar texto ou botões sobre a moldura da carta; rótulos e ações ficam fora da arte.
- Telas novas devem seguir a estrutura modular existente em `src/ui/panels`; evitar aumentar o gerenciador central com lógica específica de painel.
- Não duplicar CSS por contexto: localizar e corrigir a regra compartilhada antes de adicionar override.
- Viewports de referência: 360 × 640, 412 × 915, 820 × 1180 e paisagem 915 × 412. Alvos de toque com pelo menos 44 px.
- Preferir fontes locais WOFF2 para funcionamento offline e privacidade.
- Todo listener, tween, timer, observer ou elemento DOM criado deve ser liberado no shutdown correspondente.
- Não alocar objetos desnecessários em `update()` ou em código executado por frame.
- Controles do jogo são touch-only: toque define destino, arraste movimenta a câmera e pinça controla zoom. Não adicionar joystick virtual nem teclado.
- Mudanças que afetem gestos, viewport, renderização ou carregamento em massa devem declarar o que ainda precisa ser medido no Android.

## 9. Catálogos e conteúdo de jogo

- Conteúdo novo entra nos catálogos de dados existentes, com IDs únicos, assets reais e validadores; evitar código específico por carta ou espécie.
- Classificação única: raridade Comum, Incomum, Raro, Épico, Lendário; qualidade de waifu Plebeia, Nobre, Dama, Princesa, Rainha. Raridade é atributo fixo da carta; qualidade é individual por aquisição. Códigos D/C/B/A/S são IDs internos legados, não nomes de rank.
- Toda definição de monstro deve declarar raridade; quando ainda não houver classificação específica aprovada, usar Comum como padrão provisório e registrar a pendência.
- Não inventar atributos, drops, balanceamento, efeitos ou valores de passivas. Usar dados aprovados e existentes.
- Nova waifu: cadastrar no catálogo; usar arte final 2:3 enviada/aprovada; definir habilidade automática, passivas e skin quando aplicável; validar; testar drop, equipamento e Casa; atualizar somente a seção afetada do estado atual.
- Nova espécie de monstro: adicionar a carta original em `public/assets/cards/monsters/<species-id>/`; registrar ID estável em `src/data/monsters/index.js`; apontar `bestiary.cardAsset` para arquivo existente; preencher as nove chaves de status compartilhadas (`attack`, `defense`, `penetration`, `attackSpeed`, `movementSpeed`, `maxHealth`, `maxEnergy`, `healthRegen`, `energyRegen`) somente com valores definidos; cadastrar comportamento, atividade, combate, experiência e drops quando aprovados; adicionar testes de dados, asset e comportamento; executar testes/build e conferir apresentação sem deformar a carta.
- Slime é a referência de integração atual. Implementar uma espécie por vez; não registrar, exibir ou carregar conteúdo futuro antes de sua integração real. Animação é opcional e só deve ser habilitada com atlas reais validados.
- Atualizar `docs/ESTADO_DO_PROJETO.md` somente na seção afetada. Registrar marcos históricos em `docs/CHANGELOG.md`.

## 10. Reutilização entre repositórios

- `BrazucaGameplay/Colecionador` é o único repositório de desenvolvimento ativo para esta implementação Phaser 4.
- `BrazucaGameplay/CONQUISTADOR-` é referência visual/histórica limitada às cartas/ilustrações de waifus e monstros.
- Reutilizar seletivamente apenas as imagens necessárias. Não migrar integralmente o repositório antigo nem copiar seu código, scripts, cenas, sistemas, mapas, terrenos, tiles, sprites de gameplay, Boss ou assets ambientais sem autorização explícita.
- Preservar os arquivos originais no repositório de referência. Versionar neste projeto somente cópias finais efetivamente utilizadas.

## 11. Testes e critérios de validação

- Validar a camada afetada e suas integrações: domínio, sistemas, UI/navegador, mundo/assets, persistência, build/distribuição e Android real conforme o escopo.
- Executar somente os testes, validadores e builds necessários para a alteração; ampliar quando o impacto for transversal ou houver risco concreto.
- A suíte usa Node, Happy DOM e Playwright; não presumir que testes Happy DOM ou Playwright cubram todos os painéis, gameplay ou WebView Android.
- Não ampliar o DOM artesanal existente; novos testes de DOM devem usar Happy DOM. Playwright deve testar comportamento observável em navegador real.
- Para layout, medir retângulos e comportamento visual no navegador, não apenas procurar strings no código.
- Para cada bug corrigido, adicionar teste de regressão que reproduza o comportamento anterior, quando viável na camada automatizada adequada.
- Não enfraquecer testes válidos nem alterar workflow apenas para obter status verde. CI é informativo e não é requisito para integrar ou publicar.
- Uma suíte verde comprova somente os cenários cobertos. Nomear testes executados e lacunas reais.
- Android real é necessário para declarar aprovada uma experiência que dependa de WebView, gestos, desempenho, instalação ou ciclo de vida nativo. Se não testado, registrar como pendente, sem bloquear a publicação web quando o escopo permitir.

## 12. Segurança e privacidade

- Justificar dependências novas: necessidade, tamanho e alternativa nativa. Manter auditoria de dependências.
- Não adicionar coleta de dados além da já existente sem aprovação explícita. Mudanças no PostHog (eventos, identificação, retenção ou captura) exigem aprovação do usuário.
- Não inserir conteúdo do usuário ou dados externos com `innerHTML`; preferir `textContent` e APIs seguras.
- Não expor segredos, tokens ou dados pessoais em código, logs, commits ou relatórios.

## 13. Documentação

- `agente.md` é a única fonte normativa de regras e comandos para o agente.
- `docs/ESTADO_DO_PROJETO.md` descreve somente o estado implementado, parcial, planejado e pendências verificadas.
- `docs/CHANGELOG.md` mantém o histórico de marcos; não é uma fonte de instruções operacionais.
- Documentos `ARQUITETURA_*`, `SISTEMA_DE_SKINS.md`, `GUIA_DE_SPRITES_DE_MONSTROS.md`, `UI_ASSETS.md` e `OTIMIZACAO_MONSTROS.md` são contratos/referências técnicas de seus domínios. Não devem criar comandos ou fluxos de trabalho alternativos; em conflito operacional, prevalece este arquivo.
- Não duplicar regras gerais em README, estado, changelog ou documentos de arquitetura. O README apenas aponta para este arquivo e para referências descritivas.
- Distinguir implementado e verificado, parcial/a validar e planejado. Não repetir o mesmo fato em seções diferentes.

## 14. Comunicação e encerramento

- Responder em português, diretamente e de forma legível em tela de celular.
- Relatar falhas, limitações e incertezas sem ocultá-las.
- Encerrar cada tarefa em até cinco itens: (1) arquivos e comportamento alterados; (2) versão e commit; (3) validações executadas e resultados; (4) estado da publicação; (5) o que falta conferir no Android.
- Estados permitidos:
  - **Pronto para publicar:** commitado e verificações necessárias ao escopo aprovadas.
  - **Publicado e confirmado:** workflow de deploy do SHA atual concluído e publicação confirmada.
  - **Bloqueado/não confirmado:** falha real de implementação ou deploy, ou etapa essencial ainda não verificada; declarar a causa.
- CI não é condição de bloqueio. Um workflow antigo não comprova o deploy de uma alteração nova; confirmar o SHA exato publicado.
- Após cada tarefa, aguardar o deploy do commit correto e informar o hash curto. Dizer objetivamente o que o usuário deve conferir no Android; não alegar validação Android feita pelo agente se ela não ocorreu.
- Recap integral do jogo somente quando solicitado ou em marcos importantes; nas demais tarefas, atualizar apenas seções afetadas do estado atual.

- Recap integral do jogo somente quando solicitado ou em marcos importantes; nas demais tarefas, atualizar apenas seções afetadas do estado atual.
