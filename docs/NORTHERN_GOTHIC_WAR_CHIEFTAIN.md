# Northern Gothic War Chieftain

**Estado:** estrutura de pastas preparada; Boss ainda não cadastrado nem ativo.  
**ID planejado:** `northern-gothic-war-chieftain`  
**Categoria:** Boss especial — guerreiro de gelo / combatente de habilidades.

Este documento registra a ficha aprovada para orientar a integração posterior. Os valores são proposta inicial de balanceamento e ainda não foram validados em combate.

## Arquitetura e limites de responsabilidade

- Definição estática futura: `src/data/bosses/northern-gothic-war-chieftain.js`, seguindo o catálogo global existente.
- Rotação e orquestração exclusivas: `src/systems/bosses/northern-gothic-war-chieftain/rotation/`.
- Execução de habilidades: `src/systems/bosses/northern-gothic-war-chieftain/abilities/`.
- Apresentação e sincronização visual: `src/rendering/bosses/northern-gothic-war-chieftain/`.
- Assets: `public/assets/bosses/northern-gothic-war-chieftain/{animations,vfx}/`.

O Boss não será inserido no catálogo `BOSS_DEFINITIONS`, em encontros, no bestiário ou no runtime até que os arquivos binários estejam no repositório, sejam validados e a implementação de combate esteja concluída. A lógica exclusiva não deve ampliar o `BossAbilitySystem` compartilhado com exceções deste personagem.

## Atributos propostos

| Atributo | Valor |
|---|---:|
| Ataque | 30 |
| Defesa | 12 |
| Penetração | 5 |
| Velocidade de ataque | 0 |
| Velocidade de movimento | 0,75 |
| Vida máxima | 4.500 |
| Energia máxima | 100 |
| Recuperação de vida | 3/s |
| Recuperação de energia | 2/s |
| Tenacidade | 3 |

AtaqueSpeed zero significa ausência total de ataques básicos. Todo dano vem das habilidades. A rotação não pode depender de um intervalo de ataque básico nem de uma taxa mínima artificial de ataques por segundo.

## Habilidades propostas

Todas as seis habilidades: custo 2 de energia; cooldown de 6.000 ms contado desde o início da ativação; animação corporal de 1.000 ms, 8 frames a 8 FPS, sem loop.

| Ordem | Habilidade / animação | Dano | Efeito | Alvo/área |
|---:|---|---:|---|---|
| 1 | Glacierfang Cleave / `glacierfang_cleave` | 60 | — | cone frontal |
| 2 | Crystal Axe Execution / `crystal_axe_execution` | 75 | — | alvo único |
| 3 | Whitefur Iron Guard / `whitefur_iron_guard` | 0 | escudo de 100 pontos; VFX `wolfblood_frost_oath___shield` | próprio Boss |
| 4 | Frostfall War Decree / `frostfall_war_decree` | 55 | — | área circular ao redor do alvo |
| 5 | Crown of the Endless Winter / `crown_of_the_endless_winter` | 85 | VFX `crown_of_the_endless_winter` | grande área ao redor do Boss |
| 6 | Wolfblood Frost Oath / `wolfblood_frost_oath` | 90 | VFX `wolfblood_frost_oath___wolf` | alvo único |

## Rotação obrigatória

| Tempo relativo | Ação |
|---|---|
| 0–1 s | Glacierfang Cleave |
| 1–2 s | Crystal Axe Execution |
| 2–3 s | Whitefur Iron Guard |
| 3–4 s | Frostfall War Decree |
| 4–5 s | Crown of the Endless Winter |
| 5–6 s | Wolfblood Frost Oath |
| 6 s | reinicia imediatamente em Glacierfang Cleave |

A rotação dura 6 segundos sem intervalos. Como cada cooldown é contado do início da habilidade, a primeira habilidade fica disponível novamente no instante em que a sexta termina. O consumo total por ciclo é 12 de energia; a regeneração proposta de 2/s repõe 12 ao longo dos mesmos 6 segundos.

## Contrato visual do pacote

- Spritesheets corporais: 256 × 256 por frame, 8 colunas × 4 linhas, ordem de linhas north, south, east, west, 8 frames por direção.
- Habilidades: 8 FPS, 1.000 ms, não-loop.
- Estados corporais adicionais: `idle`, `run`, `death`; não são habilidades. Não existe `walk` nem `jump`.
- VFX: três folhas horizontais, 8 frames de 256 × 256, direção sul, independentes da animação corporal.
- Metadados do pacote: `animation-index.json`, `README.txt`, `LICENSE.txt`.

A animação de habilidade precisa durar exatamente 1.000 ms. O projeto possui um multiplicador global de velocidade de animação; a implementação deste Boss deverá contorná-lo localmente, sem alterar o ritmo dos demais personagens.

## Pontos que exigem decisão/implementação antes de ativar

1. Definir alcance numérico, forma precisa do cone/áreas e regra de seleção/validação do alvo para cada habilidade.
2. Definir duração, renovação e comportamento de absorção do escudo de 100 pontos; a ficha não especifica se ele expira ou acumula.
3. Definir o que ocorre se o alvo morrer, sair do alcance ou ficar indisponível durante a rotação. A sequência não deve ser quebrada por ataques básicos ou pausas.
4. Garantir que pausa, morte, remoção e encerramento da cena limpem a rotação, telegraphs, escudo, tweens e VFX.
5. Validar que a recuperação de energia e o custo sejam aplicados uma única vez por ativação e que o cooldown conte a partir do início.
6. Validar a reprodução nas quatro direções; os VFX do pacote têm somente direção sul, conforme o índice.

Não inferir esses parâmetros ausentes nem registrar a ficha como balanceamento validado.

## Licença

O pacote informa crédito a **elie automata**. Uso comercial e não comercial e modificações são permitidos; redistribuição dos arquivos originais ou modificados somente dentro de projetos finalizados, sem revenda/distribuição isolada. Preservar `LICENSE.txt` no diretório dos assets quando o usuário enviar o pacote.
