# Arquitetura dos atributos e status do jogador

## Responsabilidades

- `PlayerAttributeConfig.js` declara os cinco atributos evolutivos e a relação de cada um com os status derivados.
- `Player.attributes` guarda somente os pontos permanentes distribuídos: Força, Vitalidade, Agilidade, Poder Interno e Determinação.
- `Player.legacyBaseStats` preserva os valores permanentes já existentes nos saves anteriores à mudança.
- `Player.baseStats` é reconstruído a partir da base legada e dos efeitos dos atributos.
- `Player.stats` representa os valores efetivos após a aplicação dos modificadores temporários das passivas das waifus.
- `Player.statPoints` guarda os pontos livres recebidos pela progressão. A ProgressionSystem continua concedendo três pontos por nível.

## Relação entre atributos e status

| Atributo | Status influenciados |
|---|---|
| Força | Ataque, Penetração |
| Vitalidade | Defesa, Vida máxima, Recuperação de vida, Energia máxima |
| Agilidade | Ataque, Velocidade de ataque, Velocidade de movimento |
| Poder Interno | Poder da Habilidade, Recuperação de energia |
| Determinação | Tenacidade |

Os status derivados são Ataque, Defesa, Penetração, Velocidade de ataque, Velocidade de movimento, Vida máxima, Energia máxima, Recuperação de vida, Recuperação de energia, Tenacidade e Poder da Habilidade.

Cada ponto de Determinação concede um ponto de Tenacidade. Cada ponto de Tenacidade reduz 100 ms da duração dos controles recebidos, sem porcentagens; controles com duração original acima de 250 ms nunca ficam abaixo desse limite. Dano periódico e efeitos que não sejam de controle não são reduzidos. Tenacidade começa em zero e pode receber modificadores flat/percentuais de passivas.

## Escalonamento

As relações entre atributos e status ficam centralizadas em `ATTRIBUTE_SCALING`. Os coeficientes estão neutros (zero) nesta etapa para não introduzir decisões de balanceamento não aprovadas. Os pontos já são armazenados e a estrutura está pronta para receber os valores por ponto posteriormente.

Poder da Habilidade usa multiplicador: `1.0 = 100%`. O dano das habilidades automáticas das waifus é multiplicado por `player.stats.skillPower`. Assim, o valor inicial preserva integralmente o dano cadastrado no catálogo.

## Modificadores das waifus

As passivas continuam fora dos atributos permanentes. São aplicadas sobre os status-base por meio de modificadores flat/percentuais e removidas quando deixam de estar equipadas. O estado efetivo é recalculado; os valores-base e os pontos distribuídos não são contaminados pelas passivas.

## Persistência e compatibilidade

- Saves antigos continuam lendo o campo `stats` como base permanente legada.
- Se `attributes` não existir no save, os cinco atributos começam em zero; saves antigos sem `determination` recebem zero automaticamente.
- Saves novos gravam `attributes` e mantêm `stats` para a base legada, além de vida, energia, nível, experiência e pontos livres.
- Status efetivos são recalculados e não são persistidos como fonte de verdade.
- A API `allocateStat` recebe as chaves dos cinco atributos. Aliases antigos são mantidos temporariamente para compatibilidade de chamadas já existentes.

## Regras preservadas

- Três pontos por nível.
- Não há redistribuição ou remoção de pontos nesta etapa.
- Nenhum coeficiente de balanceamento foi definido.
- A habilidade Gosma Azul continua com seu dano-base cadastrado; com Poder da Habilidade em 1.0, o resultado permanece igual.
