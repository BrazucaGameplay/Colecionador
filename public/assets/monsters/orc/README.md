# Orc da Clava — spritesheets integrados

Os quatro spritesheets finais já estão no diretório e são carregados diretamente pelo renderer:

| Arquivo | Estado | FPS | Repetição |
|---|---|---:|---|
| `alert_sheet.png` | Parado / alerta | 6 | Loop |
| `running_sheet.png` | Corrida | 12 | Loop |
| `sword_slash_sheet.png` | Ataque | 12 | Uma vez |
| `dying_sheet.png` | Morte | 8 | Uma vez |

**Formato verificado:** 3072 × 1536 px em cada arquivo, grade 8 × 4, quadros de 384 × 384 px.

O renderer interpreta as linhas na ordem sul (frente), oeste (perfil voltado à esquerda), leste (perfil voltado à direita) e norte (costas). Cada linha contém 8 quadros sequenciais. As animações usam o mesmo pivô de personagem do projeto e são orientadas pelo vetor de direção do monstro.

Caminho: `public/assets/monsters/orc/`.
