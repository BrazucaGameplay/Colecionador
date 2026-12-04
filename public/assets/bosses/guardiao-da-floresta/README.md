# Sprites do Boss Guardião da Floresta

Pasta reservada exclusivamente aos sprites de gameplay do Boss **Guardião da Floresta**.

## Envio dos arquivos

Envie os PNGs finais mantendo estes nomes e subpastas:

```text
guardiao-da-floresta/
├── README.md
├── idle/
│   └── parado.png
├── run/
│   ├── correndo_norte.png
│   ├── correndo_sul.png
│   ├── correndo_leste.png
│   └── correndo_oeste.png
└── combat/
    ├── combate_norte.png
    ├── combate_sul.png
    ├── combate_leste.png
    └── combate_oeste.png
```

## Formato visual esperado

- **Idle:** imagem estática PNG com transparência alfa; a mesma pose será usada nas quatro direções.
- **Run:** quatro spritesheets PNG horizontais, um por direção, com 8 quadros em cada arquivo.
- **Combat:** quatro spritesheets PNG horizontais, um por direção, com 16 quadros em cada arquivo.
- O contrato visual de referência atual usa quadros de 68 × 68 px: corrida mede 544 × 68 px e combate mede 1088 × 68 px.
- Manter o personagem inteiro dentro de cada quadro, escala consistente entre estados e o ponto de apoio dos pés alinhado ao chão. Não inserir nome, moldura ou texto.
- Preservar transparência alfa nos PNGs.

A dimensão de referência segue o contrato atual do Sentinela Caído. Se a arte final do Guardião exigir outra escala, os metadados e o validador deverão ser ajustados durante a integração.

## Importante

Esta pasta é apenas o destino dos arquivos. O Guardião da Floresta **ainda não está cadastrado no catálogo, não possui encontro ativo e não é carregado pelo jogo**. Não renomeie os arquivos nem crie outros estados sem combinar a integração. Depois do upload, os sprites serão conferidos e conectados ao Boss.
