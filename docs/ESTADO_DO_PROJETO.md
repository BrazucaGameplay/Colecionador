# Estado atual do projeto

**Atualizado em:** 24/12/2026  
**Repositório:** `BrazucaGameplay/Colecionador`  
**Branch:** `main`

## Produto e tecnologia

RPG 2D de ação com estética anime. O runtime usa Phaser 4, JavaScript ES modules e Vite. A distribuição web usa GitHub Pages/PWA; Capacitor está configurado para Android.

## Estrutura principal

- `src/main.js`: entrada da aplicação e configuração do Phaser.
- `src/scenes/`: cenas Boot, Preload, Game e GameUI.
- `src/core/`: configuração, ciclo de vida, carregamento e resolução do canvas.
- `src/systems/`: câmera, movimento, combate, monstros, progressão, persistência, itens e waifus.
- `src/world/`: catálogo e carregamento de ilhas, terreno, navegação, objetos, colisões e transições.
- `src/data/`: catálogos e definições de conteúdo.
- `src/rendering/`: renderizadores e pipelines visuais.
- `src/ui/`: interface HTML, painéis, componentes e estilos.
- `public/assets/`: artes, terrenos, sprites, áudio e demais recursos.
- `backend/worker/`: API autenticada, persistência D1 e migrações SQL.

## Mundo

O catálogo registra sete ilhas disponíveis: Base, Floresta dos Novatos, Cordilheira Nefasta, Pântano dos Olhos, Tundra Boreal, Masmorra Glacial e Bosque do Guardião. A Base é o ponto central de seleção e retorno.

Uma ilha jogável é montada por vez. `IslandLoader` carrega e libera assets específicos; `WorldBootstrap` prepara terreno, máscara caminhável, objetos e colisões. `WorldNavigation` fornece a validação de movimento e rotas. O fundo de nuvens é aplicado no CSS atrás do canvas Phaser; a antiga textura visual do oceano não é carregada nem renderizada.

## Sistemas de jogo

O código contém sistemas de jogador, câmera e entrada touch, movimento por destino, combate, monstros e Bosses, habilidades, equipamentos, consumíveis, progressão, waifus, interface e persistência. O mundo e a simulação de combate permanecem no Phaser.

A conta Google autentica pelo Firebase. O Worker valida o token e lê/grava o agregado da conta no D1 com controle de revisão. O cliente ainda envia snapshots completos em `POST /v1/state`; essa escrita não protege os campos de inventário, Gold, coleção, qualidade, intimidade e alocação da Casa contra adulteração do cliente.

## Autoridade de progressão

A arquitetura definida em `docs/ARQUITETURA_PROGRESSAO_AUTORITATIVA.md` mantém o Phaser responsável pelo combate e reserva Worker HTTP + D1 para operações protegidas: inventário/Gold, compras/consumo, presentes/intimidade, sacrifício e rolagem/concessão de drops e qualidade.

A migração `0002_create_player_command_receipts.sql` já prepara recibos idempotentes. `POST /v1/commands` continua desabilitado; comandos ainda não foram migrados e snapshots completos ainda são aceitos. A declaração de morte continuará vindo do Phaser na arquitetura mínima; o servidor poderá controlar a recompensa e a qualidade, mas não provar a morte sem uma validação restrita de dano/vida/morte.

A infraestrutura Durable Object SQLite `GameSession`, tickets e WebSocket da versão 2.41.222 foi publicada, mas não é usada pelo cliente e não é necessária para os comandos HTTP planejados. Não expandir essa infraestrutura; sua retirada requer uma limpeza técnica separada da migração de progressão.

## Verificações e publicação

- Há 68 arquivos de teste, incluindo testes unitários, integração e E2E.
- O workflow executa instalação, auditoria de dependências, build, validações de assets e verificação de integridade da publicação.
- As etapas de testes unitários e E2E no workflow estão desativadas; não considerar a suíte automaticamente executada.
- A validação visual e funcional em dispositivo Android real continua sendo uma conferência separada da publicação web.

## Organização e manutenção

- Este arquivo descreve somente o estado atual. Não acumular entradas de versão aqui.
- O histórico de alterações pertence a `docs/CHANGELOG.md`.
- Contratos técnicos e decisões permanentes ficam nos documentos de arquitetura específicos.
- Não remover módulos, assets ou testes sem rastrear consumidores e verificar os fluxos afetados.

## Persistência e conta

- O progresso é carregado exclusivamente da API autenticada e mantido em memória durante a sessão; o SaveManager não usa armazenamento local.
- `POST /v1/state` ainda aceita snapshots completos e exige revisão, mas não filtra os campos protegidos; não considerar esse mecanismo seguro contra adulteração.
- `player_saves.state_json` permanece o agregado canônico. A migração 0002 cria `player_command_receipts` para hash, idempotência, resposta confirmada e revisão resultante.
- Intimidade, sacrifício, inventário, drops e qualidade ainda não são validados no servidor.
