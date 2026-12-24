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

O código contém sistemas de jogador, câmera e entrada touch, movimento por destino, combate, monstros e Bosses, habilidades, equipamentos, consumíveis, progressão, waifus, interface e persistência. A persistência utiliza SaveManager, migrações e agendamento de gravação. A conta Google autentica pelo Firebase com persistência local e fluxo popup (redirect como fallback); o progresso sincroniza com o D1, com controle de revisão. O logout descarrega gravações pendentes antes de encerrar a sessão; se a nuvem estiver indisponível, mantém a sessão ativa.

Os dados de conteúdo ficam em catálogos compartilhados. Novos conteúdos devem reutilizar esses fluxos, assets finais e validações existentes.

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
- A API ainda aceita temporariamente snapshots completos em `POST /v1/state`; essa rota permanece um mecanismo legado e não valida operações de domínio.
- A migração `0002` prepara `player_command_receipts` no D1 para idempotência por conta/comando, hash do pedido, resposta confirmada e revisão resultante.
- A arquitetura de comandos mantém `player_saves.state_json` como agregado canônico e exige atualização condicional + recibo na mesma transação D1.
- `POST /v1/commands` continua desabilitado. Intimidade, sacrifício, inventário e drops/qualidade ainda não foram migrados para validação no servidor.
- A infraestrutura da Fase A está configurada no Worker: Durable Object SQLite `GameSession`, emissão autenticada de tickets de uso único e curta duração, WebSocket hibernável, snapshot de transporte, sequenciamento e renovação de ticket para reconexão. O protocolo rejeita intenções de gameplay com `SIMULATION_NOT_READY`; simulação, recompensas e intimidade continuam sem autoridade server-side.
