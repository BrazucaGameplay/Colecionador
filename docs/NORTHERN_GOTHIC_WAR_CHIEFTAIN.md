# Northern Gothic War Chieftain

**Estado:** runtime independente integrado e ativo na região Glacial (região 4).  
**ID:** `northern-gothic-war-chieftain` — Boss especial.

## Arquitetura

A definição, a entidade, o runtime, a rotação, a execução das habilidades e a renderização são exclusivos de Tharion, em `src/systems/bosses/northern-gothic-war-chieftain/` e `src/rendering/bosses/northern-gothic-war-chieftain/`. Tharion não é incluído em `BOSS_DEFINITIONS`, não é gerenciado pelo `BossManager` convencional e não usa o sistema compartilhado de habilidades de Bosses. O encontro próprio é instanciado pela cena da Ilha Glacial e conectado ao ciclo de vida do jogo. Os adaptadores `selectTargets` e `applyDamage` fazem a ponte com o jogador; `GameSystemsBootstrap` também o inclui explicitamente na coleta de alvos e no pipeline de combate. O Bestiário o inclui diretamente a partir de sua definição especial, sem movê-lo para o catálogo convencional.

## Atributos

Ataque 175; defesa 50; penetração 40; velocidade de ataque 0 (sem AA); movimento 0,75; vida-base 5.000; energia 100; regeneração de vida 3/s; regeneração de energia 2/s; tenacidade 3.

## Habilidades

Todas custam 2 de energia, têm cooldown individual de 5.000 ms contado do início e animação de 1.000 ms (8 frames a 8 FPS), sem loop.

| Ordem | Habilidade | Escala | Efeito/alvo |
|---:|---|---:|---|
| 1 | Glacierfang Cleave | 110% do ATQ | Cone frontal |
| 2 | Crystal Axe Execution | 145% do ATQ | Alvo único |
| 3 | Whitefur Iron Guard | 8% da Vida Máxima | Escudo próprio |
| 4 | Frostfall War Decree | 100% do ATQ | Área circular ao redor do alvo |
| 5 | Crown of the Endless Winter | 130% do ATQ | Grande área ao redor do Boss |
| 6 | Wolfblood Frost Oath | 160% do ATQ | Alvo único |

O dano de cada habilidade ofensiva é calculado no momento da execução: `round(ATQ atual de Tharion × multiplicador da habilidade)`. O escudo é calculado como `round(Vida Máxima atual de Tharion × 0,08)`. Assim, ambos acompanham o escalonamento de atributos do nível do Boss, sem valores absolutos fixos. O resultado do dano ainda passa pela mitigação normal do alvo. A rotação tenta executar uma habilidade a cada 1.000 ms, seguindo a ordem cadastrada e reiniciando após a sexta. O cooldown gravado para cada habilidade é de 5.000 ms; como a sequência contém seis etapas de 1.000 ms, uma habilidade já executada só volta a ser elegível após pelo menos 6.000 ms na rotação normal. A regeneração repõe os 12 pontos gastos ao longo de cada ciclo completo. Não há ataque básico, pausa ou intervalo adicional.

## Nível e escalonamento

O encontro chama `MonsterLevelResolver` com nível-base 40 e nível mínimo 40. O nível do jogador centraliza a faixa aleatória de surgimento em até dois níveis abaixo ou acima: o limite inferior é `max(40, nível do jogador - 2)` e o superior é `max(limite inferior, nível do jogador + 2)`. Portanto, Tharion não recebe necessariamente o nível exato do jogador. O resolvedor aplica crescimento de 5% por nível acima do nível 1 aos atributos `attack`, `defense`, `penetration` e `maxHealth`; os demais atributos da definição permanecem sem esse escalonamento.

## Assets e API

Usa as spritesheets corporais e os três VFX existentes em `public/assets/bosses/northern-gothic-war-chieftain/`. API: instanciar runtime, aguardar `preload()`, chamar `create()`, atualizar com `update(deltaMs, { paused })` e encerrar com `destroy()`. O hospedeiro fornece `selectTargets({ ability, boss })` e `applyDamage(target, amount, context)`.

## Limites

A ficha não fornece distâncias, largura do cone, raios ou expiração do escudo. O escudo persiste até absorver seu valor calculado; nova ativação substitui/renova o escudo pelo valor atual de 8% da Vida Máxima. Nenhum alcance fictício foi adicionado. Tharion permanece fora do catálogo convencional de Bosses e dos gerenciadores compartilhados, mas é incluído diretamente no catálogo do Bestiário. O encontro próprio o instancia na Ilha Glacial, inicia a rotação quando o jogador entra no raio de engajamento de 1.500 unidades e encerra todos os recursos no shutdown da cena. O jogador pode atacá-lo a 150 unidades. A seleção de alvo é o jogador único; geometrias individuais de cone/área continuam sem dimensões adicionais porque a ficha não as define.
