# Agente.md — regras e comandos do Colecionador

**Projeto:** Conquistador de Waifu's  
**Repositório:** BrazucaGameplay/Colecionador  
**Branch de destino:** main  
**Atualizado:** 03/12/2026

Este é o único documento normativo para o agente de IA: regras de trabalho, decisões operacionais e comandos. Nenhum outro documento do repositório cria um fluxo de trabalho paralelo. Os documentos de arquitetura, assets e estado continuam como referências técnicas e descritivas; não substituem nem contradizem estas regras.

## 0. Autoridade do autor e finalidade das regras

- Este protocolo é a primeira referência operacional de cada tarefa, mas **nunca prevalece sobre um comando explícito do autor do projeto**.
- Se um comando do autor contrariar uma regra deste documento, seguir o comando do autor. O autor é a autoridade máxima sobre o projeto e pode alterar, dispensar ou substituir qualquer regra aqui registrada.
- A finalidade deste documento é instruir o agente sobre como trabalhar, evitando que o autor precise repetir o contexto e as orientações a cada tarefa.
- Não ampliar o escopo da implementação, inventar funcionalidades nem apresentar conteúdo planejado como implementado.
- Mesmo sem autorização para aplicar mudanças fora do pedido, o agente deve sugerir ideias, melhorias, riscos e possíveis problemas que a implementação solicitada possa gerar. As sugestões devem ser criativas e podem explorar soluções fora do padrão; não devem ser aplicadas por iniciativa própria.

## 1. Protocolo de pré-execução

### 1.1 Leitura da fonte normativa

- No início de cada tarefa, consultar o arquivo `agente.md` diretamente no repositório `BrazucaGameplay/Colecionador`, branch `main`. Não usar cópia anexada, memória, resumo de conversa ou versão em cache como substituto.
- Depois da leitura, localizar e ler integralmente as seções aplicáveis à tarefa, incluindo todas as limitações e condições de bloqueio. Não basta reconhecer o título ou lembrar uma regra.
- Se a tarefa envolver mais de um domínio (por exemplo, código e assets), verificar as regras de todos eles antes de agir.

### 1.2 Bloqueios e interrupção

- Ao encontrar um bloqueio, parar antes da primeira operação proibida. Não criar arquivos, blobs, commits, alterações parciais ou placeholders para “testar”.
- Explicar objetivamente: qual operação está bloqueada, qual regra se aplica, o que é possível fazer e qual ação do usuário é necessária, se houver.
- Não repetir tentativas por ferramentas diferentes quando a limitação já estiver identificada.
- Se uma etapa obrigatória não puder ser comprovada, declarar a tarefa como bloqueada/não confirmada, sem alegar conclusão.

### 1.3 Registro mental de conformidade

Antes de executar, o agente deve conseguir responder com base no documento atual:

- Qual é o resultado solicitado?
- Quais seções do `agente.md` governam a tarefa?
- Há alguma proibição, condição ou limitação técnica?
- Quais operações estão permitidas e quais devem ser evitadas?
- Qual evidência será necessária para declarar a tarefa concluída?

- Não pedir ao usuário tarefas técnicas que possam ser executadas com as ferramentas e permissões disponíveis.
- Se uma ambiguidade alterar materialmente o resultado, fazer uma única pergunta objetiva. Caso contrário, registrar a suposição e seguir.
- Não refatorar, renomear ou excluir arquivos fora do escopo, salvo quando a limpeza tiver sido solicitada ou a remoção for necessária e comprovada.
- Nunca afirmar teste, build, auditoria, integração, validação Android ou publicação sem evidência do commit correspondente. Não é necessário repetir em todo relatório o que não foi executado; basta não fazer afirmações sem comprovação.

## 2. Git, integração e publicação

- Trabalhar exclusivamente e diretamente na branch `main`. Não criar branches de tarefa, não abrir PRs e não propor esse fluxo como padrão.
- O comando concluído pelo usuário é a autorização para executar a tarefa solicitada diretamente na `main`; não pedir uma segunda autorização para fazer as alterações descritas.
- A publicação oficial continua saindo da `main`. Após o commit, acompanhar o workflow automático de deploy e confirmar se ele concluiu para o SHA exato.
- **A tarefa não está concluída apenas porque o commit foi criado.** Não entregar o resultado como concluído enquanto a publicação não tiver alcançado o sinal verde do workflow correspondente.
- Acompanhar o commit até o workflow concluir. Se aparecer erro, investigar e corrigir o que for necessário dentro do escopo autorizado, criar os commits adicionais necessários e continuar acompanhando a publicação até o sinal verde.
- É permitido utilizar mais de um commit, mas somente quando isso for realmente necessário.
- Não iniciar uma segunda tarefa enquanto a publicação da tarefa anterior estiver pendente. Acompanhar a publicação atual; quando ela alcançar o sinal verde, o fluxo pode continuar.
- Não pedir autorização adicional para executar o comando já concluído pelo usuário.

## 3. Sincronização obrigatória do package-lock.json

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

- Não executar testes automatizados, validadores, auditorias ou build manual/local por iniciativa própria. Só fazê-lo se o usuário pedir explicitamente.
- O workflow automático já configurado pode executar o build necessário à publicação. Acompanhar o resultado desse workflow, sem iniciar execuções paralelas.
- Os comandos Android dependem de ambiente Android SDK/Studio. Não alegar que APK foi compilado ou validado se isso não ocorreu.
- O desenvolvimento do usuário ocorre em Android; não exigir ambiente desktop local como etapa desnecessária.

## 5. Simplicidade, escopo e causa raiz

- Alterar código apenas quando o comportamento exigir lógica, no menor escopo possível.
- Não usar CSS/JavaScript para compensar composição inconsistente de imagem quando o asset puder ser padronizado.
- Não criar exceções por personagem, skin, monstro ou item para resolver inconsistências de conteúdo.
- Não criar abstrações, flags, dependências ou camadas sem requisito real.
- Remover código obsoleto somente após confirmar que não há referências e atualizar testes/documentação.
- Simplicidade não autoriza mascarar falhas, enfraquecer validações ou prejudicar acessibilidade, desempenho e qualidade visual.
- Ideias de melhorias, alternativas e possíveis consequências devem ser sugeridas ao autor quando forem pertinentes, mas não implementadas sem solicitação.

## 6. Assets e arquivos visuais

- Não converter, redimensionar, recomprimir, recortar ou editar a arte original enviada pelo usuário sem pedido explícito. O arquivo original deve ser preservado; derivados ficam em arquivos separados.
- Conferir existência, caminho, capitalização e inclusão no build de cada asset referenciado. GitHub Pages diferencia maiúsculas de minúsculas.
- Nomes novos em minúsculas, sem espaços nem acentos.
- Não usar placeholders, imagens provisórias ou arquivos falsos como assets finais.

### 6.1 Limitação de transferência de arquivos binários

- Quando a tarefa exigir transferir para o GitHub um arquivo binário anexado no chat, interromper imediatamente e explicar a limitação de forma direta.
- Solicitar ao usuário que faça o upload do arquivo no GitHub, pelo aplicativo/site ou por outro meio sob seu controle, informando a pasta/caminho de destino desejado.
- Depois que o usuário confirmar que o arquivo está no repositório, o agente pode verificar o arquivo e continuar a integração técnica que estiver ao seu alcance.
- Esta restrição é específica à transferência de bytes de anexos do chat. O agente continua podendo editar arquivos de texto, consultar o repositório, criar commits e executar outras operações GitHub suportadas pelas ferramentas disponíveis.

### 6.2 Criação de pastas solicitadas

- Esta exceção prevalece sobre regras operacionais genéricas que, de outro modo, impediriam a criação/materialização de diretórios (incluindo a proibição genérica de placeholders). Ela não autoriza ignorar segurança, permissões reais, integridade do histórico, nem limitações técnicas efetivas.
- A limitação da seção 6.1 para transferência de arquivos binários anexados não impede criar a estrutura de diretórios correspondente. Criar a pasta e transferir os binários são operações distintas: criar a pasta mesmo quando o envio do anexo continuar dependendo de upload do usuário.
- Não pedir confirmação adicional para criar a pasta quando o pedido estiver explícito. Se o caminho não tiver sido informado e não puder ser inferido com segurança da estrutura do projeto, fazer uma única pergunta objetiva sobre o caminho.

## 7. Testes e verificações

- Por padrão, o agente não executa testes automatizados, suítes, validadores, auditorias ou build manual/local. Essa restrição existe para manter o fluxo solicitado pelo usuário simples e evitar etapas extras.
- Só executar qualquer teste ou verificação manual se o usuário pedir explicitamente.
- O workflow automático de publicação pode executar as etapas que já fazem parte de sua configuração. Não alterar esse workflow para remover etapas nem para produzir um status artificial.
- Não afirmar que a alteração foi testada, validada ou aprovada quando essas ações não foram executadas.
- Acompanhar apenas o resultado do deploy automático para o SHA exato e informar claramente sucesso, falha ou ausência de confirmação.
- Se o usuário validar no Android, registrar o resultado informado por ele; não alegar validação Android feita pelo agente.

## 8. Documentação e estado do projeto

- Distinguir implementado e verificado, parcial/a validar e planejado.
- Não repetir o mesmo fato em seções diferentes.
- Recap integral do jogo somente quando solicitado ou em marcos importantes; nas demais tarefas, atualizar apenas seções afetadas do estado atual.

## 9. Comunicação e encerramento

- Responder em português, diretamente e de forma legível em tela de celular.
- Relatar falhas, limitações e incertezas sem ocultá-las.
- Encerrar cada tarefa em até cinco itens:
  1. Arquivos e comportamento alterados.
  2. Versão e commit.
  3. Validações executadas e resultados.
  4. Estado da publicação.
- Não usar aprovação de CI ou testes como condição para gravar alterações na `main` ou para publicar. Um workflow antigo não comprova o deploy de uma alteração nova; confirmar o SHA exato publicado.
- Após cada tarefa, acompanhar o deploy do commit correto e informar o hash curto.
- Não alegar validação Android feita pelo agente se ela não ocorreu.
