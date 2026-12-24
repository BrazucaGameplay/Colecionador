# Artes da tela de carregamento

A tela usa quatro ilustrações coletivas em formato retrato 9:16:
- `loading-waifus-01.webp`
- `loading-waifus-02.webp`
- `loading-waifus-03.webp`
- `loading-waifus-04.webp`

O catálogo fica em `src/core/lifecycle/loading-images.js`. A tela exibe uma
arte por vez, alternando a cada 1,5 segundo com transição suave. A ilustração
usa `object-fit: contain` para preservar toda a composição em celulares; o
fundo desfocado preenche as áreas laterais ou verticais que sobrarem.

As artes antigas individuais foram removidas do diretório e do catálogo.
