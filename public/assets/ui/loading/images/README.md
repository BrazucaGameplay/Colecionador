# Artes da tela de carregamento

A tela usa exclusivamente as três novas ilustrações coletivas em formato retrato 9:16:
- `loading-waifus-03-atlas.webp`
- `loading-waifus-04-status-atributos.webp`
- `loading-waifus-05-colecao.webp`

O catálogo fica em `src/core/lifecycle/loading-images.js`. A tela exibe uma
arte por vez, alternando a cada 1,5 segundo com transição suave. A ilustração
usa `object-fit: contain` para preservar toda a composição em celulares; o
fundo desfocado preenche as áreas laterais ou verticais que sobrarem.

As quatro imagens anteriores foram removidas do diretório e do catálogo.
