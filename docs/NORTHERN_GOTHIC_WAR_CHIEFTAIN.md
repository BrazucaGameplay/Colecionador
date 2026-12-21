# Northern Gothic War Chieftain

**Estado:** runtime independente integrado e ativo na região Glacial (região 4).  
**ID:** `northern-gothic-war-chieftain` — Boss especial.

## Arquitetura

Código exclusivo em `src/systems/bosses/northern-gothic-war-chieftain/` e renderização exclusiva em `src/rendering/bosses/northern-gothic-war-chieftain/`. Não herda nem importa sistemas de monstros ou Bosses existentes. A fronteira com o hospedeiro limita-se aos adaptadores explícitos `selectTargets` e `applyDamage`; nenhum sistema existente foi alterado ou conectado.

## Atributos

Ataque 30; defesa 12; penetração 5; velocidade de ataque 0 (sem AA); movimento 0,75; vida 4.500; energia 100; regeneração de vida 3/s; regeneração de energia 2/s; tenacidade 3.

## Habilidades

Todas custam 2 de energia, têm cooldown de 6.000 ms contado do início e animação de 1.000 ms (8 frames a 8 FPS), sem loop.

| Ordem | Habilidade | Dano | Efeito/alvo |
|---:|---|---:|---|
| 1 | Glacierfang Cleave | 60 | Cone frontal |
| 2 | Crystal Axe Execution | 75 | Alvo único |
| 3 | Whitefur Iron Guard | 0 | Escudo de 100 no Boss |
| 4 | Frostfall War Decree | 55 | Área circular ao redor do alvo |
| 5 | Crown of the Endless Winter | 85 | Grande área ao redor do Boss |
| 6 | Wolfblood Frost Oath | 90 | Alvo único |

A próxima habilidade começa imediatamente após 1.000 ms; a rotação completa dura 6.000 ms e reinicia. A regeneração repõe os 12 pontos gastos por ciclo. Não há ataque básico, pausa ou intervalo adicional.

## Assets e API

Usa as spritesheets corporais e os três VFX existentes em `public/assets/bosses/northern-gothic-war-chieftain/`. API: instanciar runtime, aguardar `preload()`, chamar `create()`, atualizar com `update(deltaMs, { paused })` e encerrar com `destroy()`. O hospedeiro fornece `selectTargets({ ability, boss })` e `applyDamage(target, amount, context)`.

## Limites

A ficha não fornece distâncias, largura do cone, raios ou expiração do escudo. O escudo persiste até absorver 100 pontos; nova ativação renova o valor. Nenhum alcance fictício foi adicionado. O Boss permanece fora do catálogo e dos gerenciadores compartilhados. O encontro próprio o instancia na Ilha Glacial, inicia a rotação quando o jogador entra no raio de engajamento de 1.500 unidades e encerra todos os recursos no shutdown da cena. O jogador pode atacá-lo a 150 unidades. A seleção de alvo é o jogador único; geometrias individuais de cone/área continuam sem dimensões adicionais porque a ficha não as define.
