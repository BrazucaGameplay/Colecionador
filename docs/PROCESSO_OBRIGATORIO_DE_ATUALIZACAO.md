# Processo obrigatório de modificações, versionamento e atualização

Este arquivo complementa `docs/ESTADO_DO_PROJETO.md` e `docs/CHANGELOG.md`. O estado atual é mantido no primeiro; marcos históricos no segundo. Seguir este processo em toda tarefa realizada no repositório `BrazucaGameplay/Colecionador`, branch `main`.

## 1. Regra de versionamento: toda modificação exige nova versão

- **Toda modificação efetiva no repositório exige incrementar a versão do jogo**, inclusive alterações em código, assets, configurações, documentação de contexto, workflows, dependências e correções pequenas.
- Não agrupar várias modificações independentes sob uma versão que já foi utilizada em um commit anterior. Cada conjunto de alterações concluído deve ter seu próprio incremento de versão.
- Atualizar o campo `version` em `package.json` no mesmo conjunto de alterações da modificação.
- Manter o versionamento semântico:
  - **PATCH** (`1.3.4 → 1.3.5`): correções, ajustes, assets, documentação e mudanças compatíveis que não adicionam uma funcionalidade significativa.
  - **MINOR** (`1.3.4 → 1.4.0`): novas funcionalidades compatíveis.
  - **MAJOR** (`1.3.4 → 2.0.0`): mudanças incompatíveis ou que exigem migração.
- Se houver outros arquivos de versão, manifests, metadados Android ou configurações de build que precisem acompanhar a versão, identificá-los no repositório e mantê-los consistentes. Não inventar arquivos de versão nem alterar identificadores sem necessidade.
- Antes de editar, conferir a versão real na branch de destino. Nunca deduzir a versão pelo histórico da conversa.
- Ao final, informar a versão anterior, a nova versão e o commit que contém a atualização.

## 2. Prioridade de dados e saves

- **Saves e persistência são a última prioridade de desenvolvimento.** Não criar migrações, compatibilidade retroativa, aliases ou estruturas extras para preservar formatos antigos enquanto o usuário não solicitar explicitamente um sistema de saves em produção.
- Não presumir que exista progresso de jogador que precise ser preservado. A prioridade é implementar corretamente o modelo atual de gameplay e seus dados em memória.
- Quando persistência for solicitada, salvar o modelo atual de forma simples e explícita. Compatibilidade com versões anteriores só entra no escopo se houver dados reais em produção e autorização para tratá-los.
- Não deixar decisões de arquitetura, atributos ou status subordinadas a saves legados.

## 3. Recap obrigatório do jogo após cada modificação

Ao concluir cada conjunto de alterações, produzir um **recap do estado integral do jogo**, não apenas uma lista do que foi modificado. O recap deve ser atualizado com base no estado real do repositório e cobrir:

1. **Produto e plataforma:** objetivo atual, experiência pretendida, suporte Android e situação da preparação para APK/Google Play.
2. **Mundo e conteúdo:** organização do mundo em ilhas independentes, carregamento/expansão e conteúdo implementado versus planejado.
3. **Gameplay:** sistemas realmente existentes, controles, movimentação, exploração, combate, progressão, personagens, skins, waifus, monstros, itens e menus, conforme o código atual.
4. **Arquitetura:** Phaser, Vite, JavaScript, cenas/sistemas, gerenciamento de estado, renderização, física, entrada, carregamento de assets e integrações relevantes.
5. **Assets:** arquivos efetivamente presentes e utilizados, caminhos, formatos, animações, dependências e recursos removidos ou substituídos.
6. **Interface e experiência mobile:** orientação, escala, responsividade, controles por toque, legibilidade e comportamento em telas Android, conforme implementado.
7. **Build e publicação:** scripts, workflows, configuração de hospedagem, artefatos gerados e estado da última publicação verificável.
8. **Pendências e riscos:** funcionalidades ausentes, limitações conhecidas, divergências, testes que ainda dependem do aparelho ou de serviços externos.

Em cada tópico, distinguir claramente:
- **Implementado e verificado**;
- **Existe parcialmente ou precisa de validação**;
- **Planejado, mas ainda não implementado**.

Não apresentar intenção antiga, memória de conversa ou plano futuro como funcionalidade existente. Se o estado de alguma área não puder ser inspecionado, registrar como não verificado em vez de presumir.

## 4. Auditoria obrigatória de prontidão para atualização

Depois de cada modificação, fazer uma revisão de ponta a ponta para determinar se o jogo está apto a receber a atualização. Não basta confirmar que o commit foi criado.

Verificar, conforme aplicável:

- coerência entre `package.json`, lockfiles e dependências instaladas/declaradas;
- imports, exports, caminhos, nomes e capitalização de arquivos;
- referências a assets: cada recurso exigido existe, é carregado pelo caminho correto e está incluído no build;
- consistência entre sistemas, cenas, entidades, dados, animações e configurações;
- ausência de referências obsoletas a arquivos, modelos, armas ou recursos removidos;
- scripts de build e validações executados pelo workflow;
- configuração do Vite e caminhos de saída;
- workflows do GitHub Actions: gatilhos, permissões, validações, build, artefatos e publicação;
- configuração de hospedagem/Pages e caminho base, quando aplicável;
- consistência da versão em todos os arquivos que realmente a utilizam;
- compatibilidade com Android e preservação do funcionamento do jogo;
- se o artefato de build contém os recursos necessários para executar a versão atualizada.

Sempre comparar as expectativas do código e dos workflows com os arquivos que realmente existem na branch. Não manter validações que exijam assets antigos, nem remover verificações válidas apenas para fazer o pipeline passar.

## 5. Corrigir divergências que bloqueiem a atualização

- Se a auditoria encontrar uma divergência que impeça ou comprometa o build, a publicação, o carregamento dos assets ou a atualização do jogo, investigar a causa raiz e corrigir no mesmo ciclo de trabalho, desde que a correção seja segura e esteja dentro do escopo.
- Após cada correção adicional, incrementar a versão novamente, pois houve uma nova modificação efetiva.
- Reexecutar as verificações afetadas e repetir a auditoria até não restarem bloqueios conhecidos.
- Não mascarar erros, remover testes necessários, enfraquecer validações, criar arquivos falsos ou alterar o workflow apenas para obter um resultado verde.
- Não apagar dados, assets, histórico ou publicações sem comprovar a necessidade e avaliar os impactos.
- Se uma correção depender de ação externa, permissão, segredo, serviço indisponível ou teste físico que não possa ser realizado, não declarar prontidão total. Informar precisamente o bloqueio e o que ainda precisa ser validado.

## 6. Critérios para declarar a atualização pronta

Usar estes estados no relatório final:

- **Pronto para publicar:** alterações commitadas; versão incrementada; auditoria sem bloqueios conhecidos; build e verificações relevantes concluídos com sucesso. Se houver deploy automático, ainda é necessário confirmar a execução correspondente ao commit atual.
- **Publicado e confirmado:** além dos critérios anteriores, o workflow de publicação do commit atual terminou com sucesso e a publicação/artefato atualizado foi confirmada por evidência disponível.
- **Bloqueado / não confirmado:** existe falha, divergência, execução pendente ou etapa que não pôde ser verificada. Descrever a causa real; não afirmar que o jogo atualizou.

Um workflow antigo, iniciado antes do commit mais recente, não valida a alteração atual. Confirmar sempre que a execução verificada corresponde ao commit que contém a versão e as modificações finais.

## 7. Formato obrigatório do encerramento de cada tarefa

Ao terminar cada solicitação de modificação, apresentar:

1. **O que foi modificado:** arquivos e comportamento afetados.
2. **Versionamento:** versão anterior → nova versão e motivo do incremento.
3. **Recap integral do jogo:** estado atual resumido pelos tópicos da seção 2, com implementado, parcial e planejado separados.
4. **Auditoria de atualização:** verificações realizadas e respectivos resultados.
5. **Correções de divergências:** problemas encontrados e como foram corrigidos; declarar explicitamente quando nenhum bloqueio foi encontrado.
6. **Publicação:** estado do commit e do workflow correspondente, distinguindo pronto, publicado e confirmado ou bloqueado/não confirmado.
7. **Pendências:** somente o que realmente falta, incluindo testes que dependem do aparelho ou de serviço externo.

## 8. Princípio de execução

O objetivo é que cada alteração deixe o repositório coerente, versionado e em condição verificável de atualização. Trabalhar diretamente no GitHub, na branch correta, respeitando o estado real dos arquivos. Não pedir ao usuário para executar tarefas técnicas que possam ser realizadas com as ferramentas disponíveis. Não alegar que executou build, testes, auditoria ou publicação sem evidência concreta.

## 9. Simplicidade e solução orientada à causa

Princípio obrigatório: **resolver o problema da forma mais simples que preserve a arquitetura existente e produza o resultado correto**. Não transformar uma alteração simples de conteúdo ou asset em uma nova camada de código.

Antes de implementar uma correção, seguir esta ordem:

1. Reproduzir e identificar o problema e sua causa provável.
2. Verificar se o resultado desejado pode ser obtido corrigindo, substituindo ou padronizando um asset/dado já existente.
3. Preferir a alteração direta de asset, configuração ou conteúdo quando ela resolver integralmente o problema sem prejudicar outros usos.
4. Alterar código somente quando o comportamento realmente exigir lógica; reutilizar a estrutura existente e manter a mudança no menor escopo possível.
5. Criar abstrações, componentes, ajustadores, metadados especiais ou exceções por item somente quando houver requisito comprovado que não possa ser atendido pela solução simples. Registrar a justificativa e o custo de manutenção.

Regras de decisão:
- Não usar CSS ou JavaScript para compensar arquivos de imagem inconsistentes quando os próprios arquivos puderem ser padronizados.
- Não criar regras por skin, personagem, monstro ou item para corrigir diferenças de composição que devem ser resolvidas na preparação dos assets.
- Não adicionar novos sistemas, camadas, flags, cálculos ou dependências para evitar uma troca simples de arquivo.
- Não manter soluções anteriores apenas porque já foram implementadas. Se uma solução mais simples e correta substituir a anterior, remover o código obsoleto e atualizar os testes/documentação.
- Antes de editar, identificar a causa, a menor solução suficiente e os impactos. Se a proposta exigir mais complexidade do que o problema, reavaliar.
- A simplicidade não autoriza mascarar falhas, reduzir validações necessárias ou comprometer qualidade visual, acessibilidade, desempenho ou comportamento.

## 10. Padrão de assets de retrato do Perfil

O painel vertical atual usa proporção `956:1406`. A área reservada ao retrato ocupa 74% da largura e 66% da altura do painel; portanto, sua proporção calculada é aproximadamente `0,762`, equivalente a `16:21`.

Padrão recomendado para os retratos de todas as skins:

- Canvas: **1200 × 1575 px**, proporção **16:21**.
- Formato de entrega: WebP com canal alfa/transparência; preferir WebP lossless para preservar contornos e transparência quando o tamanho final for aceitável. Manter o arquivo-fonte editável fora do runtime, conforme o fluxo de assets do projeto.
- Personagem centralizado, com escala visual consistente entre skins e margens transparentes equilibradas.
- A composição deve ser preparada dentro do canvas final; não depender de CSS, offsets inline ou cálculos por personagem para corrigir margens transparentes.
- Todas as skins devem usar o mesmo contrato de dimensão, proporção, transparência e enquadramento. O catálogo apenas aponta para o arquivo de cada skin.
- O layout compartilhado usa o mesmo encaixe para todas as imagens. Exceção por skin só pode ser aprovada se existir requisito visual real que não possa ser resolvido no asset.

A recomendação não significa converter automaticamente imagens sem inspeção. Conferir a composição e a qualidade de cada retrato antes de substituir o asset. Para o caso atual, Skin 01 (`perfil.png`, 2288 × 1249) e Skin 02 (`perfil.webp`, 899 × 1080) têm canvases e composições diferentes apesar de usarem o mesmo componente. A correção preferida é preparar ambos no padrão `1200 × 1575`, não adicionar lógica específica ao Perfil.


## 11. Ciclo de implementação e validação antes de publicar

**O objetivo principal de cada tarefa é implementar a modificação solicitada e deixá-la pronta para publicação. Testes são uma etapa de validação do trabalho, não o objetivo da tarefa nem um substituto para desenvolver a funcionalidade.**

Fluxo obrigatório:

1. **Implementar primeiro:** entender o pedido, localizar os arquivos e sistemas envolvidos e realizar as modificações necessárias. Não transformar a tarefa em uma atividade exclusivamente de testes, auditoria ou elaboração de relatórios.
2. **Validar o que foi alterado:** executar os testes existentes relevantes para a mudança, verificações estáticas aplicáveis e o build de produção. Considerar também os fluxos adjacentes que possam ser afetados.
3. **Corrigir e repetir:** se algum teste ou build revelar um problema, investigar a causa, corrigir o código/asset/configuração e executar novamente as verificações pertinentes. Repetir esse ciclo até a implementação funcionar e não haver bloqueios conhecidos para publicar.
4. **Escopo proporcional:** não é necessário testar indiscriminadamente todo o jogo a cada ajuste. A validação deve cobrir a funcionalidade modificada e suas dependências/integrações afetadas. Ampliar para testes gerais quando a alteração for transversal ou houver risco concreto de regressão.
5. **Pronto para publicar:** somente depois de concluir a implementação e as validações pertinentes, considerar a alteração pronta para envio/publicação. O workflow remoto continua sendo a confirmação final do build e do deploy quando houver publicação automática.

Não criar mudanças apenas para satisfazer testes, não enfraquecer testes válidos para obter aprovação e não gastar o ciclo inteiro repetindo verificações sem avançar na correção. Quando uma validação falhar, o próximo passo é corrigir a implementação; quando passar, prosseguir para a publicação. Testes manuais em Android devem ser solicitados/registrados apenas quando o comportamento depender efetivamente do aparelho ou de interação física que não possa ser reproduzida no ambiente disponível.

Esta seção esclarece e delimita as seções de auditoria e encerramento deste documento: recap e verificações devem ser proporcionais à alteração, e não podem substituir a implementação solicitada nem exigir uma bateria completa de testes sem relação com o escopo.


## 12. Política obrigatória de testes por camada do jogo

Os testes automatizados **não se limitam à interface**. Toda alteração deve ser validada na camada correspondente e nas integrações que ela possa afetar. A suíte deve evoluir junto com os sistemas do jogo.

### Camadas que devem receber cobertura

1. **Lógica e regras de domínio (testes unitários):** atributos, progressão, dano, defesa, custos e recargas de habilidades, estados, regras de equipamento, intimidade, recompensas, drops, inventário e demais cálculos determinísticos. Testar limites, entradas inválidas e casos extremos.
2. **Integração entre sistemas:** fluxo de combate com atributos e habilidades; monstros com ativação, morte e drops; waifus com equipamento, passivas e atributos; inventário com consumo; progressão com distribuição de pontos; mundo com navegação, colisões e spawn; persistência com os dados que o sistema atual realmente utiliza.
3. **Interface e navegador (Happy DOM/Playwright):** estrutura e comportamento dos painéis, navegação, botões, cartas, eventos de ponteiro/toque, arraste, rolagem, responsividade, inicialização e erros de JavaScript. Happy DOM valida comportamento DOM sem renderização real; Playwright/Chromium valida o navegador e a aplicação web.
4. **Mundo, renderização e assets:** carregamento e integridade de atlas, JSONs, imagens e áudio; dimensões/âncoras; referências no build; colisões, câmera, camadas e desempenho quando houver lógica automatizável. Testes de arquivo/manifest não substituem inspeção visual.
5. **Persistência:** serialização, desserialização, validação de dados e operações de salvar/carregar, conforme o modelo atual. Não criar compatibilidade com formatos antigos sem requisito de produção e autorização.
6. **Build e distribuição:** instalação reproduzível, auditoria de dependências, validação de configuração, build, conteúdo do artefato, versão e integridade dos recursos publicados.
7. **Android real:** validar no aparelho/WebView quando a mudança afetar comportamento que Chromium desktop não reproduz com fidelidade, especialmente toque, gesto de arraste/pinça, rolagem, orientação, viewport, teclado, ciclo de vida, armazenamento e desempenho. Se o agente não tiver acesso ao aparelho, registrar como pendente de validação do usuário; não declarar essa etapa aprovada.

### Regra de seleção e conclusão

- Para cada tarefa, identificar explicitamente os sistemas e fluxos afetados antes de escolher os testes.
- Executar os testes unitários e de integração relevantes, testes de navegador quando houver impacto web/UI, validadores de assets quando houver impacto em recursos e build de produção.
- Mudanças transversais exigem testar os fluxos integrados afetados, não apenas o arquivo diretamente editado.
- Quando um sistema novo ou uma correção revelar ausência de cobertura, criar testes para o comportamento solicitado e seus casos críticos no mesmo ciclo, sem inventar testes frágeis que apenas reproduzam a implementação.
- Não exigir testes de áreas sem relação com a mudança, mas também não limitar a validação a interface quando a alteração atingir gameplay, dados ou mundo.
- Uma suíte verde comprova somente os cenários cobertos. O relatório deve nomear o que foi testado e declarar as lacunas relevantes; nunca usar "todos os sistemas testados" sem cobertura demonstrável.
- Para mudanças de interface que alterem a experiência mobile, a validação no Android é obrigatória antes de declarar a experiência mobile aprovada. Se ainda não ocorreu, a atualização pode estar publicada, mas a validação mobile deve constar como pendente.
- Happy DOM e Playwright não substituem testes de lógica do jogo, nem a validação em Android. Da mesma forma, testes unitários não comprovam a experiência visual ou tátil no aparelho.


## 13. Contrato de schema e migração de saves

Quando a compatibilidade de saves for explicitamente solicitada, `SaveMigrations.js` será a única origem das migrações. Cada save persistido deve conter `schemaVersion`; versões antigas sem o campo são tratadas como schema 0. Migrações devem ser sequenciais, determinísticas e idempotentes, preservar campos desconhecidos e ter testes para dados antigos, atuais, inválidos e versões futuras. Saves com schema futuro/desconhecido não podem ser rebaixados nem sobrescritos por uma versão antiga do jogo. O raw original deve permanecer recuperável por backup antes de persistir uma migração. A lógica de cenas/sistemas não deve conter conversões legadas duplicadas.
