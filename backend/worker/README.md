# Backend do Colecionador

Worker inicial da API de contas e leitura do save na nuvem.

## Configuração

1. Criar o banco D1 `colecionador-saves`.
2. Copiar o Database ID para `database_id` em `wrangler.toml`.
3. Aplicar a migração:
   `npx wrangler@4 d1 migrations apply colecionador-saves --remote --config backend/worker/wrangler.toml`
4. Publicar:
   `npx wrangler@4 deploy --config backend/worker/wrangler.toml`

O projeto Firebase configurado em `FIREBASE_PROJECT_ID` é `colecionador-1dfdb`. O Worker verifica a assinatura RS256, emissor, audiência, validade e UID do Firebase ID Token usando as chaves públicas oficiais do Firebase.

## Rotas iniciais

- `GET /health`: saúde do serviço.
- `GET /v1/state`: cria (se necessário) e lê o estado associado exclusivamente ao UID autenticado.
- `POST /v1/state`: bloqueado intencionalmente. O cliente não pode substituir o save completo.
- `POST /v1/commands`: ainda bloqueado até que os comandos de progressão sejam implementados e validados no servidor.

## Segurança e limites desta entrega

Esta é a fundação do backend, não a migração concluída do jogo. Ela autentica contas e isola a leitura por UID, mas ainda não grava progresso de gameplay. Não habilitar escrita de snapshots completos: o cliente Phaser ainda executa localmente combate, drops e progressão, portanto aceitar seus snapshots permitiria falsificar valores. A migração dos sistemas de jogo para comandos autoritativos é uma etapa obrigatória antes de ativar gravações de progresso.
