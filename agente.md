# Agente.md — regras do Colecionador

**Projeto:** Harem Paradise  
**Repositório:** BrazucaGameplay/Colecionador  
**Branch de trabalho e publicação:** `main`

Este é o documento normativo principal do projeto. Em caso de conflito entre instruções, prevalece a instrução explícita mais recente do autor. Os demais documentos descrevem o projeto e suas decisões técnicas; não criam fluxos de trabalho paralelos.

## 1. Protocolo obrigatório de entrada e execução

Este protocolo é um bloqueio operacional, não uma lista opcional. Deve ser executado no começo de **toda tarefa**, inclusive continuações em conversas já abertas. Memória, resumos e mensagens anteriores não substituem nenhuma consulta ao estado atual.

### Fase A — Pré-verificação (antes de analisar ou alterar o projeto)

1. Ler este arquivo diretamente da branch `main` e registrar o SHA do blob consultado.
2. Consultar a branch `main` e registrar o HEAD atual.
3. Consultar os workflows recentes e verificar se existe deploy em andamento para qualquer commit da `main`.
4. Se houver deploy em andamento, **parar**. Não ler/editar arquivos para adiantar outra tarefa, não criar commits e não iniciar outra publicação. Aguardar o deploy terminar e conferir o resultado.
5. Se o deploy anterior falhou, investigar e resolver primeiro o problema da publicação anterior, sem misturar uma nova solicitação.
6. Se não for possível consultar o arquivo, o HEAD ou o estado do deploy, **não modificar o repositório**. Informar precisamente qual verificação ficou indisponível.

### Fase B — Delimitação

1. Identificar o pedido atual e as regras deste arquivo que se aplicam.
2. Consultar no GitHub os arquivos atuais diretamente relacionados ao pedido. Não confiar em versões lembradas, resumos ou trechos de conversas antigas.
3. Definir e declarar internamente o menor conjunto de arquivos que precisa mudar. Não ampliar o escopo.
4. Confirmar que o HEAD não mudou desde a pré-verificação. Se mudou, reiniciar a Fase A com o novo estado.
5. Escolher uma operação Git que preserve todo o conteúdo fora do escopo. Se não for possível garantir isso, interromper antes de gravar.

### Fase C — Alteração e conferência

1. Fazer somente as alterações delimitadas, diretamente na `main`, respeitando as regras da seção 2.
2. Antes de publicar, inspecionar o commit criado e comparar com seu pai. A lista de arquivos alterados deve corresponder exatamente ao escopo aprovado.
3. Se houver arquivo inesperado, remoção, diferença não explicada ou HEAD divergente, **não atualizar a `main`**. Corrigir a preparação e conferir novamente.
4. Não declarar testes, auditorias ou validações manuais que não foram solicitados e executados.

### Fase D — Publicação e encerramento

1. Após atualizar a `main`, localizar o workflow associado ao SHA exato do commit.
2. Acompanhar o workflow até o estado terminal. Não encerrar a resposta enquanto estiver pendente, salvo impedimento técnico real; nesse caso, informar claramente que a publicação não foi confirmada e não iniciar outra tarefa.
3. Só informar conclusão quando o workflow desse SHA estiver `completed` e `success`.
4. Se falhar, consultar os logs, corrigir apenas a causa dentro do escopo e acompanhar o novo workflow até o fim.
5. No encerramento, informar somente: arquivos/alterações, versão exibida, SHA do commit e estado real do deploy. Diferenciar explicitamente o que foi alterado, conferido e publicado.

### Regra para tarefas sem alteração no repositório

Mesmo em perguntas, análises ou consultorias sobre o projeto, executar a Fase A antes de responder com orientação específica sobre o estado atual. Não criar commit nem incrementar versão quando não houver publicação.

O autor é a autoridade máxima sobre as decisões do projeto. Uma instrução explícita pode alterar ou dispensar uma regra deste documento, mas não elimina limitações técnicas reais.

## 2. Alterações no GitHub

- Trabalhar diretamente na branch `main`. Não criar branches de tarefa nem abrir PRs.
- Alterar somente o que foi solicitado. Preservar alterações existentes e todos os arquivos fora do escopo.
- Agrupar alterações relacionadas em um único commit sempre que isso puder ser feito com segurança.
- Para alterar um único arquivo de texto, preferir a operação de atualização de arquivo do GitHub que cria um commit diretamente.
- Para vários arquivos no mesmo commit, se for necessário usar a API Git Data, criar a nova árvore **a partir da árvore do HEAD atual**, informando a árvore-base e somente os caminhos alterados. Nunca reconstruir a árvore completa manualmente nem criar uma árvore do zero para substituir a do projeto.
- Antes de atualizar a branch, conferir o commit e comparar seu conteúdo com o pai. A comparação deve mostrar somente os arquivos previstos. Qualquer remoção ou alteração inesperada bloqueia a atualização da `main`.
- Atualizar a referência da branch sem força e com conferência do HEAD esperado. Nunca fazer push forçado, reescrever histórico ou apagar arquivos para esconder erros.
- Mensagens de commit em português, no imperativo e descrevendo a alteração.
- Se a ferramenta disponível não permitir preservar os arquivos ou conferir o resultado antes de publicar, interromper e explicar a limitação. Não experimentar métodos alternativos em produção.


### Recuperação obrigatória do SHA da árvore Git

A ausência do SHA da árvore na resposta inicial de uma ferramenta não comprova que o dado esteja indisponível. Antes de interromper uma alteração que dependa da árvore-base:

1. Na resposta da branch, extrair o HEAD de `commit.sha` e a árvore-base de `commit.commit.tree.sha`. A resposta pode chegar como JSON dentro de `content` ou em campos estruturados; inspecionar o objeto retornado, sem depender de uma visualização textual truncada.
2. Se a consulta da branch não fornecer o objeto de commit completo, consultar diretamente `GET /repos/{owner}/{repo}/git/commits/{HEAD}` e extrair `tree.sha` do commit retornado.
3. Se necessário, consultar `GET /repos/{owner}/{repo}/git/trees/{tree_sha}?recursive=1` para inspecionar a árvore. Não confundir o SHA do commit, o SHA do blob de um arquivo e o SHA da árvore.
4. Só declarar a consulta da árvore indisponível depois de tentar as alternativas acima e registrar qual chamada falhou e o erro efetivamente retornado. Uma resposta truncada na interface não é evidência de ausência do campo; usar a leitura estruturada/extração do JSON.
5. Nunca interromper apenas porque uma primeira ferramenta não exibiu o campo esperado. Também nunca inventar ou reutilizar um SHA antigo: todos os valores devem pertencer ao HEAD confirmado na Fase A.

Para commits com vários arquivos, usar o SHA da árvore extraído do HEAD confirmado como `base_tree_sha` em `create_tree`, enviando somente os caminhos alterados. Antes de atualizar `main`, conferir o commit criado contra seu pai e validar que somente os arquivos previstos mudaram.

## 3. Versão do jogo e dependências

A versão que importa para o autor é a **versão visível na tela do jogo**, usada para identificar qual atualização está publicada.

- A cada atualização publicada, incrementar a versão exibida no jogo pelo mecanismo já existente.
- Não usar a versão do npm como substituta da versão visual do jogo.
- Não alterar `package.json` ou `package-lock.json` apenas para fazer o número exibido avançar.
- Atualizar o `package-lock.json` somente quando houver mudança real nas dependências ou quando a ferramenta de gerenciamento de pacotes exigir isso para manter o projeto instalável.
- Não fazer sincronizações manuais de versão no lockfile sem necessidade.
- A única fonte da versão do jogo é `src/core/config/game-version.js`. Atualizar somente `GAME_VERSION` nesse arquivo a cada publicação.
- Tela, Vite e verificações de publicação devem consumir essa constante; nunca manter números da versão do jogo em `package.json`, `package-lock.json`, HTML, workflow ou documentação operacional.
- `package.json` e `package-lock.json` não definem a versão do jogo. Não adicionar nem sincronizar campos `version` nesses arquivos.

## 4. Publicação e encerramento

- A publicação oficial ocorre pelo workflow automático já configurado para a `main`. Não alterar ou desativar o workflow para contornar etapas.
- Depois de atualizar a branch, localizar o workflow disparado pelo commit exato.
- Se estiver em execução, continuar consultando seu estado até terminar. Uma resposta com status pendente não encerra a tarefa.
- Se falhar, consultar os logs, identificar a causa e corrigir somente o necessário dentro do escopo. Depois da correção, acompanhar o novo workflow até o fim.
- Só declarar a tarefa concluída quando o workflow do commit publicado estiver `completed` com conclusão `success`.
- Se não for possível obter a confirmação, declarar claramente **não confirmado** e explicar o impedimento. Não apresentar commit como publicação concluída.
- Não iniciar outra tarefa enquanto o deploy da tarefa atual estiver pendente.

## 5. Testes e verificações

- Não executar manualmente testes, suítes, validadores, auditorias ou build por iniciativa própria. Fazer isso somente quando o autor pedir.
- O workflow automático pode executar as etapas já configuradas para publicação. Não iniciar execuções paralelas.
- Não afirmar que algo foi testado, validado ou aprovado sem evidência.
- Não enfraquecer validações nem alterar o workflow para obter um resultado verde artificial.
- Quando a aceitação depender de uma conferência concreta no Android, indicar somente essa verificação específica.

## 6. Princípios de implementação

- Corrigir a causa raiz com a menor solução suficiente.
- Reutilizar a arquitetura e os componentes existentes.
- Não criar abstrações, exceções, flags, dependências ou camadas sem requisito real.
- Não duplicar regras ou estilos quando a origem compartilhada puder ser corrigida.
- Não remover código ou arquivos sem confirmar que estão fora de uso e que a remoção faz parte do pedido.
- Simplicidade não significa mascarar falhas, enfraquecer segurança ou prejudicar desempenho e acessibilidade.

## 7. Assets

- Não converter, redimensionar, recomprimir, recortar ou editar assets originais enviados pelo autor sem autorização explícita. Derivados, quando solicitados, devem ser arquivos separados.
- Retratos do Perfil: canvas 1200 × 1575 (16:21), WebP com alfa e personagem centralizado.
- Cartas de waifu: arte final vertical 2:3 com moldura de raridade incorporada; somente o símbolo de qualidade é sobreposto. Não adicionar molduras CSS, bordas, fundos ou sombras retangulares externas. Preservar integralmente a arte das cartas de monstros.
- Conferir caminho, capitalização e existência de cada asset referenciado. GitHub Pages diferencia maiúsculas de minúsculas.
- Novos nomes de arquivos em minúsculas, sem espaços ou acentos.
- Assets novos devem ser incluídos no mecanismo de validação já existente. Não usar placeholders ou imagens provisórias como assets finais.
- Avisar se um asset aumentar significativamente o tamanho do build ou o uso de memória.
- **Limite de anexos:** não é possível transferir diretamente para o GitHub os bytes de arquivos binários anexados ao chat sem um mecanismo de upload efetivamente disponível. Não tentar contornar isso com Base64 incompleto, blobs vazios, conversões inventadas ou arquivos falsos. Pedir ao autor que envie o arquivo ao repositório e, depois, fazer a integração técnica.
- Quando o autor pedir explicitamente a criação de uma pasta, criá-la na `main`. Se estiver vazia e o Git não a registrar, usar um `README.md` curto que explique sua finalidade, sem afirmar que já contém assets ou funcionalidades.

## 8. Arquitetura e interface

- Phaser cuida do mundo, combate e renderização do jogo; HTML/CSS cuida dos painéis.
- Reutilizar `HtmlGameUI`, `PanelRegistry`, `PanelFrame`, `GridLayout` e `CardGallery`. A Casa mantém sua grade própria.
- Cartas de waifu preservam a proporção 2:3 definida pela largura. Não deformar a arte nem colocar textos ou botões sobre sua moldura.
- Telas novas seguem a estrutura modular em `src/ui/panels`. Não concentrar lógica específica de painéis no gerenciador central.
- Corrigir estilos compartilhados na origem; evitar CSS duplicado por contexto.
- Viewports de referência: 360 × 640, 412 × 915, 820 × 1180 e paisagem 915 × 412. Alvos de toque com pelo menos 44 px.
- Preferir fontes locais WOFF2 para funcionamento offline e privacidade.
- Liberar listeners, tweens, timers, observers e elementos DOM no shutdown correspondente. Evitar alocações desnecessárias por frame.
- Controles são touch-only: toque define destino, arraste movimenta a câmera e pinça controla zoom. Não adicionar joystick virtual nem teclado.

## 9. Sistemas de jogo e conteúdo

- Preservar a arquitetura existente de saves: `SaveManager.js`, `SaveMigrations.js`, `schemaVersion`, backup `.bak` e `DebouncedSaveScheduler`. Não remover proteções, sobrescrever saves corrompidos ou fazer downgrade silencioso.
- Conteúdo novo entra nos catálogos existentes, com IDs únicos, assets reais e validação. Não criar lógica específica por carta ou espécie quando os dados existentes resolverem.
- Classificação: raridade Comum, Incomum, Raro, Épico e Lendário; qualidade de waifu Plebeia, Nobre, Dama, Princesa e Rainha. Raridade é fixa da carta; qualidade é individual por aquisição. Códigos D/C/B/A/S são IDs internos legados.
- Toda definição de monstro declara raridade. Na ausência de classificação aprovada, usar Comum como padrão provisório e registrar a pendência.
- Não inventar atributos, drops, balanceamento, efeitos ou valores de passivas.
- Nova waifu: cadastrar no catálogo, usar arte final 2:3 aprovada, definir habilidade automática, passivas e skin quando aplicável; integrar aos fluxos existentes de drop, equipamento e Casa.
- Nova espécie de monstro: usar `public/assets/cards/monsters/<species-id>/`, registrar ID em `src/data/monsters/index.js`, apontar `bestiary.cardAsset` para arquivo existente e preencher as nove chaves compartilhadas de status somente com valores aprovados: `attack`, `defense`, `penetration`, `attackSpeed`, `movementSpeed`, `maxHealth`, `maxEnergy`, `healthRegen`, `energyRegen`. Comportamento, atividade, combate, experiência e drops só entram quando definidos. Slime é a referência de integração; implementar uma espécie por vez. Animação é opcional e exige atlas reais.
- Atualizar somente a parte afetada de `docs/ESTADO_DO_PROJETO.md`. Registrar marcos relevantes em `docs/CHANGELOG.md`, sem duplicar instruções operacionais.

## 10. Repositórios de referência

- `BrazucaGameplay/Colecionador` é o único repositório ativo de desenvolvimento Phaser 4.
- `BrazucaGameplay/CONQUISTADOR-` é referência histórica/visual limitada às cartas e ilustrações de waifus e monstros.
- Não migrar código, cenas, sistemas, mapas, terrenos, tiles ou assets ambientais do repositório antigo sem autorização explícita. Preservar os originais e copiar somente imagens finais realmente utilizadas.

## 11. Segurança e privacidade

- Justificar qualquer dependência nova e considerar alternativa nativa e impacto no tamanho.
- Não ampliar coleta de dados sem aprovação explícita. Mudanças no PostHog (eventos, identificação, retenção ou captura) exigem aprovação.
- Não inserir conteúdo do usuário ou dados externos com `innerHTML`; preferir `textContent` e APIs seguras.
- Não expor tokens, segredos ou dados pessoais em código, logs ou commits.

## 12. Documentação e comunicação

- Este arquivo é a única fonte normativa. README, changelog, estado do projeto e documentos de arquitetura são referências, não fluxos de trabalho alternativos.
- `docs/ESTADO_DO_PROJETO.md` registra o que está implementado, parcial, planejado e pendente. `docs/CHANGELOG.md` registra marcos históricos.
- Preservar os contratos técnicos dos documentos de arquitetura, skins, sprites e assets. Em conflito operacional, prevalece este arquivo.
- Responder em português, de forma direta e legível no celular. Relatar falhas e limitações sem ocultá-las.
- Relatórios rotineiros devem ser curtos e informar: o que mudou, versão exibida no jogo, commit e resultado do deploy. Não repetir avisos genéricos ou recapitular o projeto sem solicitação.
- Distinguir claramente o que foi implementado, o que foi verificado e o que permanece pendente.
