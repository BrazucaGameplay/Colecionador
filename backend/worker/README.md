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
- `POST /v1/state`: atualmente aceita snapshot completo com controle de revisão; ainda não filtra os campos protegidos e, portanto, não é seguro contra adulteração do cliente.
- `POST /v1/commands`: permanece desabilitado até que o filtro de snapshots e os comandos transacionais estejam implementados.
- `POST /v1/session/ticket` e `GET /v1/session/connect`: infraestrutura Durable Object/WebSocket publicada na versão 2.41.222, sem integração no cliente e fora da arquitetura de progressão HTTP. Não adicionar funcionalidades a esse canal.

## Arquitetura de autoridade

O Worker HTTP e o D1 serão usados para validar e persistir inventário, Gold, compras, consumo, presentes, intimidade, sacrifício, drops e qualidade de cartas. As regras devem reutilizar os catálogos existentes. Cada comando mutável terá ID idempotente, revisão esperada, hash do pedido e recibo na mesma transação D1 da atualização do agregado.

Não transferir para o Worker movimento, navegação, colisões, IA, ataques, habilidades, vida de combate, câmera ou renderização. A arquitetura e seus limites estão descritos em `docs/ARQUITETURA_PROGRESSAO_AUTORITATIVA.md` e `docs/ARQUITETURA_COMANDOS_SERVIDOR.md`.

## Limite de segurança

O servidor consegue calcular a recompensa e a qualidade sem confiar nos valores enviados pelo cliente. Porém, enquanto o Phaser for responsável por detectar mortes, o Worker não consegue provar que uma morte ocorreu. IDs únicos, recibos e limites de frequência mitigam repetição, mas não substituem validação de dano/morte. Não apresentar o sistema mínimo de recompensa como proteção antifraude completa do combate.
