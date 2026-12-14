# Northern Gothic War Chieftain — runtime independente

Implementação autônoma em diretório próprio. Não importa, herda, registra nem modifica entidades, fábricas, managers, IA, combate, habilidades, catálogos ou encontros do sistema atual de monstros/Bosses.

## Uso

1. Instanciar `NorthernGothicWarChieftainRuntime` com cena Phaser, posição e adaptadores.
2. Aguardar `await runtime.preload()` no preload da cena.
3. Chamar `runtime.create()` após o carregamento dos assets.
4. A cada frame chamar `runtime.update(deltaMs, { paused })`.
5. Encerrar com `runtime.destroy()`.

`selectTargets({ ability, boss })` retorna os alvos concretos para o formato indicado em `ability.target`; `applyDamage(target, amount, context)` aplica o dano. São a fronteira explícita com o mundo hospedeiro, sem importar regras ou sistemas de combate existentes.

## Regras

- Seis habilidades na ordem da ficha; nenhuma AA; próxima habilidade começa a cada 1.000 ms.
- Animação de habilidade: 8 frames a 8 FPS, sem loop. Rotação de 6.000 ms; cooldown individual de 6.000 ms contado do início.
- Custo 2 por habilidade; regeneração 2/s repõe 12 por ciclo. Danos fixos 60, 75, 0, 55, 85 e 90.
- Whitefur Iron Guard concede escudo de 100; a ativação renova para 100 sem acumular. Absorve dano até esgotar; a ficha não define expiração.
- Os três VFX são vinculados às habilidades correspondentes. Vida, energia, defesa, penetração, movimento e regeneração seguem a ficha.

## Limite

O módulo está implementado, mas não foi registrado no catálogo, encontro ou runtime do jogo. O hospedeiro define a geometria numérica de seleção de alvos e a aplicação de dano, pois a ficha não informa distâncias ou raios. Isso preserva integralmente a arquitetura atual.
