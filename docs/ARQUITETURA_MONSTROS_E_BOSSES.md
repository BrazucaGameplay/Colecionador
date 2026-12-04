# Arquitetura de monstros, Boss e bestiário

**Projeto:** Conquistador de Waifu's  
**Branch:** main · **Versão-base:** 2.24.33  
**Status:** arquitetura aprovada e scaffolding de catálogo criado. IA de Boss, animações direcionais completas, descoberta persistente e validação visual em Android ainda não confirmadas.

Este documento separa estado atual, contratos aprovados e trabalho futuro. Estrutura preparada não significa mecânica concluída.

## 1. Categorias e identidade

- **Monstros comuns:** espécies reutilizáveis. Todas as instâncias de uma espécie compartilham definição, atributos-base, visual e comportamento. Cada aparição recebe ID de instância apenas para runtime.
- **Boss:** entidades únicas, com ID estável, definição, identidade, habilidades, parâmetros de atividade e carta próprios.
- `speciesId` identifica a raça comum; `entityId` identifica uma aparição; `bossId` identifica um Boss. Não criar registro de bestiário por instância.

## 2. Contrato compartilhado de status

Player, Monster e Boss devem usar as mesmas dez chaves de `DEFAULT_PLAYER_STATS` em `src/entities/Player.js`:

| Chave | Significado |
|---|---|
| `attack` | poder de ataque |
| `defense` | defesa |
| `penetration` | penetração de defesa |
| `attackSpeed` | ataques por segundo |
| `movementSpeed` | multiplicador de movimento |
| `maxHealth` | vida máxima |
| `maxEnergy` | energia máxima |
| `healthRegen` | regeneração de vida por segundo |
| `energyRegen` | regeneração de energia por segundo |
| `tenacity` | redução fixa da duração de efeitos de controle por ponto |

Cada entidade deve possuir estado próprio. Nunca compartilhar o mesmo objeto mutável de status. Tenacidade usa a mesma regra em Player, Monster e Boss: cada ponto remove 100 ms da duração de controles recebidos, com piso de 250 ms quando a duração original supera esse limite. O status começa em zero quando não configurado; definições de monstros e Boss podem declarar valores próprios. Definições de espécie/Boss podem alterar valores, não as chaves nem o significado dos parâmetros. Atividade, IA, colisão, experiência, drops e habilidades são metadados adicionais.

## 3. Monstros comuns

- A animação é opcional por espécie: alguns monstros terão sprites animados; outros podem usar uma imagem estática. A ausência de animação não impede spawn, perseguição ou combate.
- Quando uma espécie tiver animações direcionais, o contrato previsto é de quatro direções visuais (cima, baixo, esquerda e direita); diagonais são mapeadas para a direção cardinal mais próxima. Não exigir atlas 4-way para espécies que não precisam dele.
- **Espécies comuns registradas: Slime, Orc e Goblin.** O Slime usa apresentação estática; o Orc usa atlas direcionais combinados; o Goblin usa imagem estática no repouso e spritesheets direcionais separados para corrida, ataque e morte.
- Apenas ataque básico, respeitando `attackSpeed`.
- Cada espécie referencia uma tabela de drops exclusiva em `src/data/monsters/drop-tables.js`; não há fallback compartilhado. O Slime usa a sua tabela e concede a carta Donzela Slime com 20% de chance.
- Perseguição simples; sem árvore de decisão ou habilidades.
- Ao entrar no raio de combate, interromper perseguição e atacar conforme alcance e intervalo.
- Fora da área ativa: sem IA, pathfinding, física dinâmica ou atualização individual contínua; manter apresentação estática.
- Instâncias não são únicas. Reutilizar renderizadores/objetos quando seguro, limpando estado anterior.

### Raios atuais — preservar

Escala atual: 75 unidades de mundo por metro. Valores vigentes em `src/core/config/index.js` e `MonsterManager.js`:

| Estado | Raio |
|---|---:|
| Combate/ataque | 2 m / 150 unidades |
| Perseguição | 10 m / 750 unidades |
| Ocioso | 30 m / 2.250 unidades |
| Ativação visual | 50 m / 3.750 unidades |
| Dormant | além de 50 m |

Não alterar estes valores ao adicionar espécies sem decisão de balanceamento separada. Se o alcance de ataque do monstro divergir do alcance do jogador, configurar os dois parâmetros explicitamente.

## 4. Boss

- Quatro direções de animação: norte, sul, leste e oeste. Diagonais usam a direção cardinal mais próxima.
- Entidade única, fora do catálogo de espécies comuns.
- Mesmo contrato de dez atributos, com valores próprios.
- A arquitetura suporta IA avançada e habilidades para Bosses que precisarem delas; esses recursos não são obrigatórios para toda definição.
- Parâmetros de atividade podem incluir percepção, engajamento, alcance de habilidade, retorno/abandono, cadência de decisão e limites de arena.
- Quando houver habilidades, cada uma deve definir custo de energia, cooldown, alcance, alvo, aviso/telegraph, execução e recuperação. Cada estado pode declarar somente as direções para as quais existem sprites reais; o renderer usa sul como fallback de combate quando essa for a única direção disponível.
- O Sentinela Caído, Boss da Ilha 2, possui Impacto Sísmico e Fúria conforme sua definição; sua IA só é ativada dentro do raio de combate.
- Respeitar navegação, colisão, ciclo de vida e limpeza de recursos.
- IA avançada não roda fora da área de atividade configurada.

Boss não deve virar conjunto de exceções dentro de `MonsterManager`. Deve ter controlador e ciclo de atualização próprios, compartilhando somente contratos de domínio que forem realmente comuns.

### Identidade do Boss e aparições reutilizáveis

A definição do Boss é global e independente do local. Cada aparição é uma configuração própria que referencia `bossId`, sem copiar atributos, comportamento ou assets.

- `src/data/bosses/<boss-id>.js`: identidade, atributos-base, comportamento, contrato de animação e referências de assets compartilhados.
- `src/data/bosses/index.js`: catálogo único de definições.
- `src/world/boss-encounters/<encounter-id>.js`: aparição específica, com `encounterId`, `bossId`, `islandId`, `locationId`, ativação e ponto de spawn.
- O mesmo `bossId` pode aparecer em vários encontros, ilhas ou dungeons. Cada encontro mantém estado de runtime e persistência próprios.
- O ponto de spawn e a ativação são dados do encontro; nunca devem ser gravados na definição global do Boss.
- Assets ficam em `public/assets/bosses/<boss-id>/` e são compartilhados por todas as aparições.

Os Bosses registrados são o Sentinela Caído (`sentinela-caido`), com quatro direções de repouso/corrida/combate, e o Guardião da Floresta (`guardiao-da-floresta`), com repouso estático compartilhado, corrida em quatro direções e combate somente para sul. Os assets do Guardião ficam em `public/assets/bosses/guardiao-da-floresta/`; seu encontro ativo fica na pequena ilha isolada ao norte da Nova Ilha (Ilha 3).

## 5. Bestiário e cartas

Duas abas independentes:
1. **Monstros:** uma carta por espécie do catálogo.
2. **Boss:** uma carta por Boss registrado.

O catálogo deriva das definições estáticas, nunca da população ativa do mapa. Remover uma instância não remove a carta. Descoberta, encontros e derrotas são estado salvo do jogador, separado das definições.

Cada conteúdo pode declarar ID, nome, descrição, categoria, caminho da carta oficial e referência à definição. As cartas serão assets finais do projeto. Não gerar imagens provisórias nem inventar caminhos. Se a carta não existe, a UI futura deve omiti-la ou mostrar estado bloqueado usando componente visual aprovado.

## 6. Organização de código-alvo

Módulos futuros não devem ser importados pelo runtime antes de implementados e testados.

```text
src/
  data/
    monsters/       # catálogo atual; uma definição por espécie quando crescer
    bosses/         # definições globais reutilizáveis
    bestiary/       # projeção em duas categorias
  entities/
    Monster.js      # existente
    Boss.js         # futuro
  systems/
    monsters/       # spawn, atividade, perseguição e combate existentes
    bosses/         # BossManager, BossAIController, BossAbilitySystem
    bestiary/       # descoberta, encontros e integração com save
  rendering/
    monsters/       # renderer/loader existentes
    bosses/         # renderer/loader 4-way
    bestiary/       # carregamento e enquadramento das cartas
  ui/
    bestiary/       # tela e abas Monstros/Boss
public/assets/
  monsters/<species-id>/
  bosses/<boss-id>/
  bestiary/monsters/
  bestiary/bosses/
tests/
  monster-*.test.js
  boss-*.test.js
  bestiary-*.test.js
```

## 7. Contratos de dados conceituais

Espécie comum:

```js
{
  id: 'species-id',
  category: 'monster',
  name: 'Nome',
  stats: { /* dez chaves compartilhadas */ },
  activity: {
    combatRadius: 150,
    pursuitRadius: 750,
    idleRadius: 2250,
    activationRadius: 3750
  },
  behavior: { kind: 'basic-melee' },
  animation: null, // opcional; usar somente quando a espécie tiver animações reais
  assets: { sprite: 'assets/monsters/species-id/static.png', atlas: null, card: null }
}
```

Boss:

```js
{
  id: 'boss-id',
  category: 'boss',
  name: 'Nome',
  unique: true,
  stats: { /* dez chaves compartilhadas */ },
  activity: { perceptionRadius: 0, engagementRadius: 0, arenaRadius: 0 },
  abilities: [],
  animation: { directions: 4, states: { idle: 'static', run: 'spritesheet', combat: 'spritesheet' } },
  assets: { atlas: null, card: null }
}
```

Exemplos são contratos, não conteúdo jogável. Zeros/nulls não são valores de balanceamento.

## 8. Desempenho e ciclo de vida

- Não criar timer, tween, Arcade Body ou callback por monstro inativo.
- Separar culling visual de ativação de IA: estar na câmera não ativa simulação.
- Escalonar ticks de atividade e simular apenas entidades relevantes.
- Quando a população justificar, usar consultas espaciais por região/célula em vez de varrer toda a população repetidamente.
- Limitar frequência de decisão e número de Boss ativos.
- Medir spawn, ativação, navegação, IA, renderização e combate na população-alvo.
- Entrada/saída de atividade deve ser idempotente e liberar controladores/listeners.
- Garantir que `movementSpeed` do status seja aplicado ao movimento real da entidade.

## 9. Critérios para novos conteúdos

- ID estável, sem duplicatas; todas as nove chaves numéricas.
- Assets referenciados existem e são validados no build.
- Monstro comum: animação opcional por espécie; quando existir animação direcional, usar quatro direções. Boss tem quatro.
- Combate, alcance e cooldown cobertos por testes de comportamento.
- Entidades inativas não executam IA individual.
- Spawn, morte, remoção e respawn não deixam recursos órfãos.
- Bestiário apresenta uma carta por definição e mantém descoberta após reiniciar.
- Build e testes de carga validam o pacote final.

## 10. Estado real na versão 2.10.30

**Já existe:** entidade lógica Monster, catálogo comum com Slime (única espécie registrada), spawner por zona, perseguição simples, combate básico, renderer e loader por estado; raios documentados na seção 3.

**Regra visual atual:** o Slime é uma bola azul simples e não requer animação direcional. A animação será definida individualmente por espécie; conteúdo sem animação usa sprite estático. Não presumir que todos os monstros terão atlas animado.

**Estado atual:** definição reutilizável do Sentinela Caído (`sentinela-caido`) no catálogo de Boss; encontro ativo junto à Caverna de Musgo, na Ilha 2; bestiário projeta a definição uma única vez.

**Já implementado nesta versão:** resolução isolada de drops por espécie; rolagem única de carta e qualidade condicional; aquisição persistida no save. O Slime tem 20% de chance de carta Donzela Slime, com qualidades S 1%, A 2%, B 3%, C 4%, D 90%.

**Ainda não implementado:** catálogo de outras espécies (cada uma poderá ter animação ou imagem estática), Boss jogável/IA/habilidades, otimização espacial por células, descoberta persistente e validação visual final em Android.

## 11. Processo de entrada de novas espécies — piloto Slime

O Slime é a implementação de referência. Toda nova espécie comum deve seguir, sem exceção, o [processo oficial para adicionar um monstro](PROCESSO_ADICIONAR_MONSTRO.md): colocar a carta original na pasta da espécie, criar sua definição no catálogo, declarar `bestiary.cardAsset`, cadastrar atributos e dados reais e adicionar testes/validar.

As outras cartas atualmente arquivadas em `public/assets/cards/monsters/<id>/card.jpg` não representam espécies cadastradas. Não as importar, exibir ou associar a dados até que cada monstro seja implementado individualmente.
