# Arquitetura de monstros, Boss e bestiário

**Projeto:** Conquistador de Waifu's  
**Branch:** main · **Versão-base:** 2.35.102  
**Status:** cinco espécies comuns cadastradas; quatro definições de Boss; simulação compartilhada de IA, movimento, combate e renderização implementada. Validação visual e de desempenho em Android permanece pendente.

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

- **Escalonamento de atributos:** espécies comuns usam atributos-base próprios, independentes dos status do jogador. Ataque e defesa crescem 1% por nível; vida máxima cresce 5% por nível. Bosses mantêm crescimento de 5% por nível para ataque, defesa e vida.
- **Nível de spawn:** cada ilha/zona define somente o nível mínimo. Não existe nível máximo configurado. O nível é sorteado entre jogador −2 e jogador +2, com piso absoluto no mínimo da ilha. Jogadores muito acima da faixa fazem os monstros continuarem acompanhando seu nível, sem teto; a recalibração preserva o nível das criaturas já vivas.

- A animação é opcional por espécie: alguns monstros terão sprites animados; outros podem usar uma imagem estática. A ausência de animação não impede spawn, perseguição ou combate.
- Quando uma espécie tiver animações direcionais, o contrato previsto é de quatro direções visuais (cima, baixo, esquerda e direita); diagonais são mapeadas para a direção cardinal mais próxima. Não exigir atlas 4-way para espécies que não precisam dele.
- **Espécies comuns registradas: Slime, Orc, Goblin, Lobo Invernal e Gigante de Gelo.** O Slime possui WebP por estado; o Orc usa spritesheet direcional combinado; o Goblin usa repouso estático e spritesheets direcionais separados para corrida, ataque e morte; o Gigante usa pose de repouso por direção derivada do primeiro quadro da folha de caminhada, além dos atlas direcionais de caminhada, ataque e morte.
- Apenas ataque básico, respeitando `attackSpeed`.
- Cada espécie referencia uma tabela de drops exclusiva em `src/data/monsters/drop-tables.js`; não há fallback compartilhado. O Slime usa a sua tabela e concede a carta Donzela Slime com 20% de chance.
- Perseguição simples; sem árvore de decisão ou habilidades.
- Ao entrar no raio de combate, interromper perseguição e atacar conforme alcance e intervalo.
- Fora da área ativa: sem IA, pathfinding, física dinâmica ou atualização individual contínua; manter apresentação estática.
- Instâncias não são únicas. Reutilizar renderizadores/objetos quando seguro, limpando estado anterior.

### Raios atuais — preservar

Escala atual: 75 unidades de mundo por metro. Valores vigentes em src/core/config/index.js e MonsterManager.js:

| Estado/limite | Raio |
|---|---:|
| Ataque padrão | 2 m / 150 unidades |
| Ataque do Goblin | 10 m / 750 unidades |
| Perseguição | 20 m / 1.500 unidades |
| Ativação visual | 35 m / 2.625 unidades |
| Dormant | além de 35 m |
| Saída do combate | alcance de ataque + 24 unidades, somente se o modo anterior era combat |

A transição de combat para pursuit usa histerese de 24 unidades; ela não altera o limite geral de perseguição de 20 metros. MONSTER_DISENGAGE_DISTANCE_METERS atualmente é igual ao limite de perseguição, portanto não existe uma faixa idle separada na classificação padrão. Não alterar valores de balanceamento sem decisão separada.

### Fonte de balanceamento ofensivo — referência para ajustes individuais

O dano não recebe multiplicador global. Os ataques básicos usam o atributo efetivo `stats.attack`, depois do escalonamento por nível e antes da mitigação pela defesa do alvo. Para ajustar uma espécie, alterar seu `stats.attack` no catálogo em `src/data/monsters/index.js`; para Boss, alterar `stats.attack` na definição individual em `src/data/bosses/<boss-id>.js`.

| Categoria | Espécie / Boss | Ataque-base atual | Crescimento de ataque por nível |
|---|---|---:|---:|
| Comum | Slime | 60 | 1% |
| Comum | Orc | 55 | 1% |
| Comum | Goblin | 70 | 1% |
| Comum | Lobo Invernal | 70 | 1% |
| Comum | Gigante de Gelo | 65 | 1% |
| Boss | Sentinela Caído | 150 | 5% |
| Boss | Vigia do Pântano | 180 | 5% |
| Boss | Guardião da Floresta | 180 | 5% |
| Boss | Gigante de Gelo Ancião | 155 | 5% |

O escalonamento atual é linear: ataque-base × (1 + (nível − 1) × taxa de crescimento). Os valores da tabela são dados observados no catálogo; não são recomendações de nerf.

**Habilidades de Boss:** o Impacto Sísmico do Sentinela Caído aplica atordoamento, sem dano. O ataque corpo a corpo do Gigante de Gelo Ancião usa `stats.attack`. O Vigia do Pântano permanece estacionário e ataca exclusivamente com um laser roxo emitido pelo olho: um disparo a cada 3 segundos, com ponta acompanhando a posição atual do jogador até o impacto. O dano é aplicado somente ao alcançar o jogador; o feixe é um elemento HTML/CSS sobreposto ao canvas e removido após o impacto.

**Procedimento para cada nerf futuro:** revisar a espécie/Boss individualmente; considerar ataque-base, crescimento por nível, velocidade de ataque, penetração, alcance e dano próprio de habilidades; alterar somente os parâmetros aprovados daquela definição; manter o cálculo comum de mitigação e o fluxo de dano compartilhado. Não compensar valores de catálogo com multiplicadores no resolvedor.

## 4. Boss

- Bosses móveis podem usar quatro direções de animação (norte, sul, leste e oeste), com diagonais mapeadas para a direção cardinal mais próxima. Bosses estacionários podem declarar somente as direções e os estados para os quais existem sprites.
- Entidade única, fora do catálogo de espécies comuns.
- Mesmo contrato de dez atributos, com valores próprios.
- A arquitetura suporta IA avançada e habilidades para Bosses que precisarem delas; esses recursos não são obrigatórios para toda definição.
- Parâmetros de atividade podem incluir percepção, engajamento, alcance de habilidade, retorno/abandono, cadência de decisão e limites de arena.
- Quando houver habilidades, cada uma deve definir custo de energia, cooldown, alcance, alvo, aviso/telegraph, execução e recuperação. Cada estado pode declarar somente as direções para as quais existem sprites reais; o renderer usa sul como fallback de combate quando essa for a única direção disponível.
- O Sentinela Caído, Boss da Ilha 2, possui Impacto Sísmico e Fúria conforme sua definição; sua IA só é ativada dentro do raio de combate.
- Respeitar navegação, colisão, ciclo de vida e limpeza de recursos.
- IA avançada não roda fora da área de atividade configurada.

A implementação atual usa BossManager, que estende MonsterManager e compartilha o ciclo genérico de spawn, atividade, coleções de combate e remoção. BossFactory e BossRenderer mantêm identidade e apresentação específicas; MonsterAIController e MovementEngine são compartilhados. BossAbilitySystem mantém as habilidades de Boss em um sistema separado.

### Identidade do Boss e aparições reutilizáveis

A definição do Boss é global e independente do local. Cada aparição é uma configuração própria que referencia `bossId`, sem copiar atributos, comportamento ou assets.

- `src/data/bosses/<boss-id>.js`: identidade, atributos-base, comportamento, contrato de animação e referências de assets compartilhados.
- `src/data/bosses/index.js`: catálogo único de definições.
- `src/world/boss-encounters/<encounter-id>.js`: aparição específica, com `encounterId`, `bossId`, `islandId`, `locationId`, ativação e ponto de spawn.
- O mesmo `bossId` pode aparecer em vários encontros, ilhas ou dungeons. Cada encontro mantém estado de runtime e persistência próprios.
- O ponto de spawn e a ativação são dados do encontro; nunca devem ser gravados na definição global do Boss.
- Assets ficam em `public/assets/bosses/<boss-id>/` e são compartilhados por todas as aparições.

Os Bosses registrados são o Sentinela Caído (`sentinela-caido`), o Vigia do Pântano (`guardiao-do-pantano`), o Guardião da Floresta (`guardiao-da-floresta`) e o Gigante de Gelo Ancião (`gigante-de-gelo-anciao`). O ID técnico do Vigia mantém o valor legado para preservar descoberta, encontro e respawn dos saves existentes. O Vigia permanece estacionário, usa uma spritesheet de oito quadros para repouso e imagem estática para combate, e ataca exclusivamente com o laser roxo HTML/CSS. O encontro do Vigia fica na área isolada ao norte do Pântano dos Olhos (região 3); o Guardião da Floresta aparece na clareira nordeste da Ilha do Bosque (Ilha 6).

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
    pursuitRadius: 1500,
    combatExitBuffer: 24,
    activationRadius: 2625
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
- Monstro comum: animação opcional por espécie; quando existir animação direcional, usar quatro direções. Boss móvel pode usar quatro direções; Boss estacionário usa somente os estados/direções com sprites reais.
- Combate, alcance e cooldown cobertos por testes de comportamento.
- Entidades inativas não executam IA individual.
- Spawn, morte, remoção e respawn não deixam recursos órfãos.
- Bestiário apresenta uma carta por definição que possua `bestiary.cardAsset` e mantém descoberta após reiniciar; Bosses sem carta são omitidos da galeria.
- Build e testes de carga validam o pacote final.

## 10. Estado real na versão 2.35.96

**Já existe:** entidades Monster e Boss; quatro espécies comuns (Slime, Orc, Goblin e Gigante de Gelo); quatro definições de Boss; spawner por zona; IA compartilhada; combate básico; navegação A*; renderizadores específicos; bestiário baseado nos catálogos.

**Comportamento atual:** perseguição até 20 metros; ativação visual até 35 metros; histerese de saída do combate de 24 unidades além do alcance de ataque. Goblin usa alcance próprio de 2 metros; as demais espécies usam o alcance padrão de 2 metros. Zonas de spawn definem somente pontos de surgimento e população; não restringem o deslocamento de monstros já em perseguição.

**Movimento e animação:** o Gigante de Gelo usa norte na linha 4, leste na 2, sul na 0 e oeste na 6 em caminhada, ataque e morte; o repouso seleciona o primeiro quadro da mesma direção na folha de caminhada. A* valida a área ocupada pelo ator; rotas de alvos móveis são atualizadas após 48 unidades e intervalo mínimo de 400 ms; falhas permitem nova tentativa após 500 ms. A caminhada permanece ativa durante a rota; morte é terminal; duração da animação de ataque é independente do cooldown.

**Desempenho:** ocupação de spawn considera espécies de todas as zonas do mesmo gerenciador; monstros em perseguição usam separação espacial. A navegação armazena caminhabilidade por raio de colisão.

**Validação automatizada:** testes de comportamento cobrem a saída do Gigante da zona de spawn, os limites de IA e as quatro linhas cardinais de seus sprites; o workflow executa a suíte Node e Playwright em cada push para main. **Pendente:** validação visual e de desempenho no Android.

## 11. Processo de entrada de novas espécies — piloto Slime

O Slime é a implementação de referência. Toda nova espécie comum deve seguir, sem exceção, o [processo oficial para adicionar um monstro](PROCESSO_ADICIONAR_MONSTRO.md): colocar a carta original na pasta da espécie, criar sua definição no catálogo, declarar `bestiary.cardAsset`, cadastrar atributos e dados reais e adicionar testes/validar.

As cartas arquivadas que não estejam referenciadas no catálogo continuam fora do conteúdo jogável. Não as importar, exibir ou associar a dados até que cada monstro seja implementado individualmente.
