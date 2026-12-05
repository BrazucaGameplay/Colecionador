# Agente.md — regras e comandos do Colecionador

**Projeto:** Conquistador de Waifu's  
**Repositório:** BrazucaGameplay/Colecionador  
**Branch de destino:** main  
**Atualizado:** 05/12/2026

Este é o **único documento normativo para o agente de IA**: regras de trabalho, decisões operacionais e comandos. Nenhum outro documento do repositório cria um fluxo de trabalho paralelo. Os documentos de arquitetura, assets e estado continuam como referências técnicas e descritivas; não substituem nem contradizem estas regras.

## 0. Autoridade do autor e protocolo obrigatório de pré-execução

Este protocolo é a primeira etapa de toda tarefa e prevalece sobre qualquer impulso de começar a executar imediatamente, **mas nunca prevalece sobre um comando explícito do autor do projeto**. O autor é a autoridade máxima: se uma regra deste documento entrar em conflito com uma instrução explícita do autor, seguir a instrução do autor. O autor pode alterar, dispensar ou substituir qualquer regra aqui registrada.

A finalidade deste documento é concentrar as regras operacionais e o contexto necessário para que o agente trabalhe sem exigir que o autor repita orientações a cada tarefa. Este é o único documento normativo do agente; os demais documentos permanecem referências técnicas e descritivas.

### 0.1 Leitura da fonte normativa
- No início de **cada tarefa**, consultar o arquivo `agente.md` diretamente no repositório `BrazucaGameplay/Colecionador`, branch `main`. Não usar cópia anexada, memória, resumo de conversa ou versão em cache como substituto.
- Confirmar que a leitura corresponde ao HEAD atual da `main`. Se não for possível acessar a fonte oficial, não iniciar alterações no repositório; informar a limitação.
- Depois da leitura, localizar e ler integralmente as seções aplicáveis à tarefa, incluindo todas as limitações e condições de bloqueio. Não basta reconhecer o título ou lembrar uma regra.
- Se a tarefa envolver mais de um domínio (por exemplo, código e assets), verificar as regras de todos eles antes de agir.

### 0.2 Classificação antes de usar ferramentas
Antes de qualquer chamada de ferramenta que altere o repositório, classificar a operação:
1. **Permitida:** a ação está expressamente autorizada e as condições estão atendidas.
2. **Condicional:** depende de uma confirmação, arquivo, permissão ou evidência ainda ausente. Não executar até satisfazer a condição.
3. **Proibida ou tecnicamente bloqueada:** interromper a operação. Não experimentar métodos alternativos para contornar a regra.

- Consultas somente de leitura podem ser usadas para esclarecer o estado real, desde que não violem outra restrição.
- A autorização do autor prevalece sobre regras deste documento, mas não transforma uma limitação técnica real em capacidade disponível nem elimina requisitos legais, de segurança ou permissões efetivas. Se houver impossibilidade técnica, explicar com transparência e não fingir execução.
- Não interpretar disponibilidade de uma ferramenta como prova de que ela pode realizar a operação solicitada de forma íntegra.

### 0.3 Bloqueios e interrupção
- Uma regra marcada como **obrigatória**, **não pode**, **não executar**, **interromper** ou equivalente deve ser tratada como condição de bloqueio.
- Ao encontrar um bloqueio, parar antes da primeira operação proibida. Não criar arquivos, blobs, commits, alterações parciais ou placeholders para “testar”.
- Explicar objetivamente: qual operação está bloqueada, qual regra se aplica, o que é possível fazer e qual ação do usuário é necessária, se houver.
- Não repetir tentativas por ferramentas diferentes quando a limitação já estiver identificada.
- Se uma etapa obrigatória não puder ser comprovada, declarar a tarefa como bloqueada/não confirmada, sem alegar conclusão.

### 0.4 Registro mental de conformidade
Antes de executar, o agente deve conseguir responder com base no documento atual:
- Qual é o resultado solicitado?
- Quais seções do `agente.md` governam a tarefa?
- Há alguma proibição, condição ou limitação técnica?
- Quais operações estão permitidas e quais devem ser evitadas?
- Qual evidência será necessária para declarar a tarefa concluída?

Se alguma resposta essencial estiver desconhecida, fazer a consulta de leitura necessária ou interromper. Não transferir ao usuário a responsabilidade de apontar regras que já estão documentadas.


### 0.6 Verificação do método de escrita e atomicidade do commit

- Antes de qualquer gravação, identificar o comportamento real da ferramenta escolhida: se ela cria commits automaticamente, altera a branch imediatamente ou apenas prepara objetos Git.
- Não usar uma operação de escrita por arquivo (como atualização individual via API de conteúdo) quando a tarefa exigir alterações em vários arquivos e a regra determinar um único commit. Cada chamada que cria commit automaticamente pode fragmentar a mesma tarefa.
- Preferir agrupar arquivos relacionados em um único commit lógico: preparar os blobs, montar uma árvore Git baseada na árvore do HEAD atual, criar o commit com o HEAD atual como pai e atualizar a referência da `main` uma única vez, com verificação do SHA esperado. **É permitido usar mais de um commit quando isso for realmente necessário**, inclusive para corrigir falhas identificadas pelo workflow de publicação. Não fragmentar sem necessidade. Não presumir nem inventar SHA de árvore ou de commit; obtê-los por consulta oficial de leitura.
- Para alteração de um único arquivo, também verificar se a ferramenta escolhida respeita o versionamento e o agrupamento exigidos. Se a alteração de versão exigir atualizar `package.json` e `package-lock.json`, tratar os três arquivos (incluindo `agente.md`, quando aplicável) como uma única alteração lógica e um único commit.
- Antes da primeira gravação, definir a sequência completa de operações e confirmar o comportamento de cada ferramenta. Preferir um commit lógico agrupado; se múltiplos commits forem realmente necessários, documentar internamente o motivo e preservar a integridade da branch. Se as ferramentas disponíveis não permitirem garantir a integridade da gravação, interromper antes de gravar qualquer arquivo e informar a limitação.
- Após gravar, conferir o HEAD da `main`, cada commit criado e os arquivos alterados. Nunca reescrever histórico para esconder commits ou erros; preservar a integridade da branch.
- A leitura das regras não substitui esta conferência operacional: a escolha da ferramenta faz parte da conformidade e deve ser validada antes de executar.

### 0.5 Limite desta instrução
Este protocolo orienta a execução do agente, mas não constitui bloqueio técnico imposto pelo GitHub ou pelo ambiente de ferramentas. Quando uma operação crítica exigir garantia que as instruções do modelo não podem oferecer, declarar essa limitação; não prometer que o texto, sozinho, impede violações.

## 1. Princípios de execução

- Implementar o que foi solicitado. Testes, auditorias e relatórios validam a entrega; não substituem a implementação.
- Usar a menor solução suficiente, preservar a arquitetura e corrigir a causa raiz. Alterar código apenas quando o comportamento exigir lógica; não usar CSS/JavaScript para compensar imagens inconsistentes quando o asset puder ser padronizado. Não criar exceções por personagem, skin, monstro ou item, nem abstrações sem requisito real.
- Ler o estado real da branch, arquivos e versão antes de editar. Não deduzir conteúdo pelo histórico da conversa.
- Não ampliar o escopo da implementação, inventar funcionalidades ou apresentar conteúdo planejado como implementado. Não aplicar melhorias ou ideias adicionais sem solicitação explícita.
- Mesmo sem autorização para implementar fora do pedido, sempre que pertinente sugerir ideias, melhorias, riscos e possíveis problemas que a implementação solicitada possa gerar. As sugestões podem ser criativas e explorar soluções fora do padrão, mas devem permanecer como sugestões até o autor solicitar sua aplicação.
- Não pedir ao usuário tarefas técnicas que possam ser executadas com as ferramentas e permissões disponíveis.
- Se uma ambiguidade alterar materialmente o resultado, fazer uma única pergunta objetiva. Caso contrário, registrar a suposição e seguir.
- Não refatorar, renomear ou excluir arquivos fora do escopo, salvo quando a limpeza tiver sido solicitada ou a remoção for necessária e comprovada.
- Nunca afirmar teste, build, auditoria, integração ou publicação sem evidência do commit correspondente. Não é necessário repetir em todo relatório o que não foi executado; basta não fazer afirmações sem comprovação.

## 2. Git, integração e publicação

- Trabalhar exclusivamente e diretamente na branch `main`. Não criar branches de tarefa, não abrir PRs e não propor esse fluxo como padrão.
- O comando concluído pelo usuário é a autorização para executar a tarefa solicitada diretamente na `main`; não pedir uma segunda autorização para fazer as alterações descritas.
- Antes de editar, conferir branch, HEAD, arquivos envolvidos e alterações existentes na `main`. Preservar mudanças alheias ao escopo; se houver conflito ou risco de sobrescrita, parar e informar.
- Implementar a tarefa inteira e preferir agrupar os arquivos relacionados em um único commit. Mais de um commit é permitido somente quando realmente necessário, por exemplo, para corrigir falhas do workflow dentro do escopo.
- Não executar testes automatizados, suítes, validadores, auditorias ou build manual/local como parte do fluxo normal. Não criar ou modificar testes para acompanhar correções, salvo pedido explícito do usuário.
- Não alterar nem desativar workflows para contornar etapas. O GitHub Actions pode executar automaticamente o workflow já configurado para publicar a `main`; isso não autoriza o agente a iniciar testes ou builds manuais adicionais.
- A publicação oficial continua saindo da `main`. Após o commit, acompanhar o workflow automático de deploy e confirmar se ele concluiu para o SHA exato.
- Se o workflow automático falhar, investigar a causa e corrigir o que for necessário dentro do escopo autorizado. Criar commits adicionais somente quando necessários e acompanhar novamente o workflow até o sinal verde. Não executar tentativas artificiais, commits vazios ou alterações fora do escopo para forçar publicação.
- Nunca fazer push forçado na main, reescrever histórico ou apagar assets/publicações.
- Mensagens de commit em português, no imperativo, descrevendo o comportamento alterado.
- **A tarefa só termina quando o workflow de publicação do SHA correto conclui com sucesso.** Não encerrar a tarefa apenas porque o commit foi criado. Não iniciar uma segunda tarefa enquanto a publicação da tarefa anterior estiver pendente; acompanhar a publicação atual até o sinal verde.

## 3. Versionamento

- Toda modificação efetiva incrementa a versão PATCH em `package.json` quando for correção, ajuste, asset ou documentação; MINOR para funcionalidade nova compatível; MAJOR para mudança incompatível.
- Atualizar `package-lock.json` e demais arquivos que realmente usem a versão no mesmo conjunto de alterações.
- Conferir a versão real na branch antes de editar. Informar versão anterior, nova versão e commit ao final.
- Não criar arquivos de versão ou metadados sem necessidade comprovada.

## 3.1 Sincronização obrigatória do package-lock.json

- Ao alterar a versão do projeto, atualizar `package.json` e `package-lock.json` como uma única operação lógica.
- No `package-lock.json`, conferir obrigatoriamente os dois campos da raiz:
  - `version`;
  - `packages[""].version`.
- Os dois valores devem ser idênticos à versão declarada em `package.json`.
- Não fazer substituição global de `"version"` no lockfile, pois isso pode alterar versões de dependências.
- Antes do commit, conferir novamente os três valores e verificar se não existe divergência.
- Se qualquer valor estiver diferente, corrigir antes de gravar o commit.
- Nunca considerar a atualização concluída apenas porque a primeira ocorrência da versão foi alterada.

## 4. Comandos e ambiente

**Stack verificada no repositório:** Phaser 4.2.1, Vite 8.3.8, JavaScript ES Modules, Capacitor 8.6.2, npm 11.20.0. O arquivo `.nvmrc` fixa Node 26.13.1; `package.json` declara compatibilidade a partir de Node 22.12.0.

Comandos disponíveis no projeto (referência técnica; não fazem parte do fluxo normal de execução do agente):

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

- Não executar testes automatizados, validadores, auditorias ou build manual/local por iniciativa própria. Só fazê-lo se o usuário pedir explicitamente. O workflow automático pode executar as etapas já configuradas para publicação.
- O workflow automático já configurado pode executar o build necessário à publicação. Acompanhar o resultado desse workflow, sem iniciar execuções paralelas.
- Os comandos Android dependem de ambiente Android SDK/Studio. Não alegar que APK foi compilado ou validado se isso não ocorreu.
- O desenvolvimento do usuário ocorre em Android; não exigir ambiente desktop local como etapa desnecessária.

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

## 7.1 Limitação obrigatória: envio de arquivos do chat para o GitHub

- **O agente não consegue transferir diretamente arquivos binários anexados nesta conversa para o GitHub.** Isso inclui imagens (PNG, JPG, WebP), ZIPs, áudio, vídeo e outros arquivos binários.
- Ter ferramentas para ler/analisar anexos ou criar commits/blobs no GitHub **não significa** que o agente consiga obter os bytes do anexo e enviá-los ao repositório. Não afirmar nem sugerir que essa transferência é possível sem um mecanismo de upload de bytes efetivamente disponível e comprovado.
- Quando a tarefa exigir colocar no GitHub um arquivo binário que o usuário anexou ao chat, **não tentar contornar essa limitação** com tentativas repetidas, conversões inventadas, Base64 incompleto, blobs vazios, arquivos-placeholder, URLs presumidas ou ciclos de chamadas que não transferem o conteúdo.
- **Interromper imediatamente e explicar a limitação de forma direta.** Solicitar ao usuário que faça o upload do arquivo no GitHub, pelo aplicativo/site ou por outro meio sob seu controle, informando a pasta/caminho de destino desejado.
- Depois que o usuário confirmar que o arquivo está no repositório, o agente pode verificar o arquivo e continuar a integração técnica que estiver ao seu alcance.
- Esta restrição é específica à transferência de bytes de anexos do chat. O agente continua podendo editar arquivos de texto, consultar o repositório, criar commits e executar outras operações GitHub suportadas pelas ferramentas disponíveis.


## 7.2 Exceção obrigatória: criação de pastas solicitadas pelo usuário

- Quando o usuário pedir para **criar uma pasta**, criar a pasta diretamente na branch `main` durante a mesma tarefa. Não responder apenas com instruções, caminho sugerido ou justificativa de que pastas vazias não são versionadas pelo Git.
- Se o Git não puder registrar uma pasta vazia, criar nela um `README.md` curto e descritivo para materializar o diretório. O README deve explicar a finalidade/caminho da pasta, sem fingir que assets ou funcionalidades já existem.
- Esta exceção prevalece sobre regras operacionais genéricas que, de outro modo, impediriam a criação/materialização de diretórios (incluindo a proibição genérica de placeholders). Ela **não** autoriza ignorar segurança, permissões reais, integridade do histórico, nem limitações técnicas efetivas.
- A limitação da seção 7.1 para transferência de arquivos binários anexados não impede criar a estrutura de diretórios correspondente. Criar a pasta e transferir os binários são operações distintas: criar a pasta mesmo quando o envio do anexo continuar dependendo de upload do usuário.
- Não pedir confirmação adicional para criar a pasta quando o pedido estiver explícito. Se o caminho não tiver sido informado e não puder ser inferido com segurança da estrutura do projeto, fazer uma única pergunta objetiva sobre o caminho.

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
- Quando uma mudança depender de conferência prática em dispositivo Android para sua aceitação, indicar apenas a verificação concreta que cabe ao usuário realizar; não incluir avisos genéricos sobre ausência de validação.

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

## 11. Testes e verificações

- Por padrão, o agente não executa testes automatizados, suítes, validadores, auditorias ou build manual/local. Essa restrição existe para manter o fluxo solicitado pelo usuário simples e evitar etapas extras.
- Só executar qualquer teste ou verificação manual se o usuário pedir explicitamente.
- O workflow automático de publicação pode executar as etapas que já fazem parte de sua configuração. Não alterar esse workflow para remover etapas nem para produzir um status artificial.
- Não afirmar que a alteração foi testada, validada ou aprovada quando essas ações não foram executadas.
- Acompanhar o resultado do deploy automático para o SHA exato; se falhar, investigar e corrigir dentro do escopo até o workflow ficar verde. Informar claramente sucesso, falha ou ausência de confirmação.
- Registrar resultados de validações em dispositivo somente quando o próprio usuário os informar.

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
- Não incluir em relatórios rotineiros a frase ou ressalva genérica de que a validação Android não foi feita pelo agente. Essa informação é óbvia e sua repetição é redundante. Mencionar uma etapa no Android somente quando houver uma verificação concreta necessária, uma solicitação explícita do usuário ou um resultado de teste informado por ele.
- Relatar falhas, limitações e incertezas sem ocultá-las.
- Encerrar cada tarefa em até quatro itens: (1) arquivos e comportamento alterados; (2) versão e commit; (3) validações executadas e resultados relevantes; (4) estado da publicação. Não declarar tarefa concluída enquanto o workflow do SHA correto estiver pendente ou com falha.
- Estados de acompanhamento:
  - **Commitado; publicação pendente:** estado intermediário, não é encerramento da tarefa.
  - **Publicado e confirmado:** workflow de deploy do SHA atual concluído com sucesso.
  - **Bloqueado/não confirmado:** impossibilidade técnica real ou ausência de evidência suficiente; declarar a causa.
- Não usar aprovação de CI ou testes como condição para gravar alterações na `main` ou para publicar. Um workflow antigo não comprova o deploy de uma alteração nova; confirmar o SHA exato publicado.
- Após cada tarefa, acompanhar o deploy do commit correto e informar o hash curto. Não solicitar autorização adicional para executar o comando já concluído pelo usuário.
- Recap integral do jogo somente quando solicitado ou em marcos importantes; nas demais tarefas, atualizar apenas seções afetadas do estado atual.


## Regra de precedência e manutenção deste documento

- A omissão de uma regra em uma atualização não significa sua revogação. Só remover ou substituir uma regra antiga quando o autor determinar isso expressamente ou quando houver conflito real resolvido por uma instrução nova do autor.
- Ao reorganizar este documento, preservar a finalidade e o conteúdo operacional de todas as regras não revogadas. Eliminar apenas duplicações sem perda de significado; não resumir a ponto de apagar condições, exceções, parâmetros ou limites.
- Se houver conflito entre regras antigas e novas, aplicar a instrução explícita mais recente do autor e ajustar somente o trecho conflitante, mantendo as demais regras.
