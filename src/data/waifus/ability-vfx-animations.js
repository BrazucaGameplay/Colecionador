/** Descritores de animações visuais pertencentes às habilidades das cartas. */
const frames = (prefix, count, start = 0) => Object.freeze(
  Array.from({ length: count }, (_, index) => prefix + String(start + index).padStart(3, '0'))
);
export const ABILITY_VFX_ANIMATIONS = Object.freeze([
  Object.freeze({ key: 'hecathria-decree-vfx', frames: frames('hecathria-decree-vfx-', 25), frameRate: 12, repeat: -1 }),
  Object.freeze({ key: 'azrathia-seismic-fist-impact', frames: frames('azrathia-seismic-fist-impact-', 12), frameRate: 15, repeat: 0 }),
  Object.freeze({ key: 'diana-crushing-blow-impact', textureKey: 'diana-golpe-esmagador-sheet', frames: Object.freeze(Array.from({ length: 16 }, (_, index) => index)), frameRate: 10.67, repeat: 0 }),
  Object.freeze({ key: 'yuki-bite-freeze', textureKey: 'yuki-bite-freeze-sheet', frames: Object.freeze(Array.from({ length: 8 }, (_, index) => index)), frameRate: 4, repeat: 0 }),
  Object.freeze({ key: 'thea-ice-pillar', frames: Object.freeze(['003','004','005','006','007','008','009','010','011','012','013','014','015','016'].map(frame => 'thea-ice-pillar-' + frame)), frameRate: 12, repeat: 0 }),
  Object.freeze({ key: 'ogra-healing-vfx', frames: frames('ogra-healing-vfx-', 16), frameRate: 8, repeat: 0 })
]);
