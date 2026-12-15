## Corrigir a saída da Lentidão de Raízes (2.39.71)

- A posição do jogador passa a ser verificada após a atualização do movimento em cada passo da simulação, removendo a lentidão no mesmo passo em que ele cruza o limite do raio efetivo.
- O acompanhamento da área ativa fica independente da atualização de IA/vida do Boss; uma habilidade já lançada mantém seu ciclo até o fim da duração.
- Preservados o raio reduzido de aproximadamente 583,33 unidades, a redução de velocidade de 50%, o raio visual/dano de 700 unidades e os demais modificadores de movimento.
- Versão PATCH: 2.39.70 → 2.39.71.

## Ajustar o raio da Lentidão de Raízes (2.39.70)

- A área de lentidão da Emboscada de Raízes foi reduzida em 1/6: de 700 para aproximadamente 583,33 unidades.
- O raio de lentidão permanece centrado na posição central da animação; o tamanho visual da animação e o raio do dano periódico permanecem em 700 unidades.
- Versão PATCH: 2.39.69 → 2.39.70.

## Correção da lentidão de movimento (2.39.69)

- Corrigido o status de lentidão para usar modificadores multiplicativos de velocidade no Player, sem atribuir diretamente à propriedade calculada `speed`.
- Os modificadores coexistem com atributos e passivas e são removidos individualmente ao sair da área ou encerrar o status.
- Corrigida também a lentidão de Yuki, que utilizava a mesma atribuição incompatível.
- A Emboscada de Raízes mantém a redução de 50%.
- Versão PATCH: 2.39.68 → 2.39.69.

