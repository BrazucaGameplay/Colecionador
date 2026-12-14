# Sistema exclusivo — Northern Gothic War Chieftain

Esta pasta reserva a lógica de combate exclusiva do chefe de guerra. Não adicionar lógica específica dele ao BossAbilitySystem compartilhado.

Responsabilidades previstas:
- `rotation/`: sequência fixa, temporização de 1.000 ms por etapa e sincronização do ciclo de 6 segundos.
- `abilities/`: execução de cada habilidade, custo de energia, cooldown, seleção de alvo/área, telegraph, dano e escudo.

A definição estática do Boss continuará no catálogo existente, em `src/data/bosses/northern-gothic-war-chieftain.js`, somente quando os assets forem enviados e validados. Esta pasta não contém lógica executável nesta etapa e não deve ser importada pelo runtime.
