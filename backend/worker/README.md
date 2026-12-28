# Backend do Colecionador

API HTTP autenticada para conta e persistência do progresso. O Phaser continua executando o mundo e o combate; o Worker protege operações persistentes de progressão.

## Configuração

1. Criar o banco D1 `colecionador-saves`.
2. Copiar o Database ID para `database_id` em `wrangler.toml`.
3. Aplicar as migrações:
   `npx wrangler@4 d1 migrations apply colecionador-saves --remote --config backend/worker/wrangler.toml`
4. Publicar:
   `npx wrangler@4 deploy --config backend/worker/wrangler.toml`

O projeto Firebase configurado em `FIREBASE_PROJECT_ID` é `colecionador-1dfdb`. O Worker verifica assinatura RS256, emissor, audiência, validade e UID do Firebase ID Token usando as chaves públicas oficiais do Firebase.

## Rotas

- `GET /health`: saúde do serviço.
- `GET /v1/state`: cria (se necessário) e lê o agregado associado ao UID autenticado.
- `POST /v1/state`: aplica merge por allowlist dos campos do cliente e preserva no D1 inventário, Gold, coleção, intimidade, Casa e garantia de qualidade.
- `POST /v1/commands`: executa compras, consumo, presentes, sacrifício, alocação na Casa, troca da estátua, recompensas e autorização de ressuscitação por anúncio com revisão, hash e recibos idempotentes.
- `POST /v1/session/ticket` e `GET /v1/session/connect`: infraestrutura Durable Object/WebSocket publicada na versão 2.41.222, sem integração no cliente e fora da arquitetura de progressão HTTP. Não adicionar funcionalidades a esse canal.

## Arquitetura de autoridade

O Worker HTTP e o D1 validam e persistem inventário, Gold, compras, consumo, presentes, intimidade, sacrifício, Casa, troca de carta e recompensas. As regras reutilizam os catálogos, fórmulas e resolvers existentes. Cada comando mutável usa ID idempotente, revisão esperada, hash do pedido e recibo na mesma transação D1 da atualização do agregado. Contas sem a marca `progressionAuthorityVersion` recebem defaults protegidos no servidor; valores antigos desses campos não são importados.

Não transferir para o Worker movimento, navegação, colisões, IA, ataques, habilidades, vida de combate, câmera ou renderização. A arquitetura e seus limites estão descritos em `docs/ARQUITETURA_PROGRESSAO_AUTORITATIVA.md` e `docs/ARQUITETURA_COMANDOS_SERVIDOR.md`.

## Limite de segurança

O servidor consegue calcular a recompensa e a qualidade sem confiar nos valores enviados pelo cliente. Porém, enquanto o Phaser for responsável por detectar mortes, o Worker não consegue provar que uma morte ocorreu. IDs únicos e recibos impedem replay do mesmo evento, mas não impedem que um cliente modificado crie novos eventos falsos. Não apresentar o sistema mínimo de recompensa como proteção antifraude completa do combate.
