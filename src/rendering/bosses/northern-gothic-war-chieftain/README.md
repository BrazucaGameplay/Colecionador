# Renderização — Northern Gothic War Chieftain

Pasta reservada à apresentação exclusiva do chefe:
- carregar e registrar as spritesheets corporais em quatro direções;
- reproduzir as seis animações de habilidade sem loop;
- manter idle, run e death como estados distintos, nunca como habilidades;
- reproduzir os três VFX em camada separada, sincronizados às habilidades;
- liberar sprites, tweens, timers e listeners no encerramento da entidade/cena.

A duração das habilidades deve permanecer exatamente 1.000 ms (8 frames a 8 FPS), sem herdar o multiplicador global de velocidade de animação. Não criar fallback para assets ausentes nem importar este módulo no runtime antes da integração real.
