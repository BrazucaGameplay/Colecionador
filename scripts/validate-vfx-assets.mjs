import { readFile } from 'node:fs/promises';

const root = 'public/assets/effects/waifus/hecathria/decreto-da-ruina/';
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
for (let frame = 0; frame < 25; frame++) {
  const index = String(frame).padStart(3, '0');
  const path = root + 'frame_' + index + '.png';
  const buffer = await readFile(path);
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) throw new Error('Quadro VFX não é PNG válido: ' + path);
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20), colorType = buffer[25];
  if (width !== 256 || height !== 256 || colorType !== 6) {
    throw new Error('Quadro VFX deve ser PNG RGBA 256 × 256: ' + path);
  }
}
console.log('Animação VFX do Decreto da Ruína válida (25 PNG RGBA de 256 × 256).');

const azrathiaRoot = 'public/assets/effects/waifus/azrathia/seismic-fist-impact/';
for (let frame = 0; frame < 12; frame++) {
  const index = String(frame).padStart(3, '0');
  const path = azrathiaRoot + 'frame_' + index + '.png';
  const buffer = await readFile(path);
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) throw new Error('Quadro VFX não é PNG válido: ' + path);
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20), colorType = buffer[25];
  if (width !== 256 || height !== 256 || colorType !== 6) {
    throw new Error('Quadro VFX deve ser PNG RGBA 256 × 256: ' + path);
  }
}
console.log('Animação VFX da Ruptura Sísmica válida (12 PNG RGBA de 256 × 256).');


const dianaSheetPath = 'public/assets/effects/waifus/diana/golpe-esmagador/spritesheet.webp';
const dianaSheet = await readFile(dianaSheetPath);
function readWebpMetadata(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Spritesheet da Diana precisa ser WebP válido: ' + label);
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === 'VP8X' && size >= 10) {
      return {
        width: 1 + buffer.readUIntLE(data + 4, 3),
        height: 1 + buffer.readUIntLE(data + 7, 3),
        alpha: Boolean(buffer[data] & 0x10)
      };
    }
    if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
      const bits = buffer.readUInt32LE(data + 1);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >>> 14) & 0x3fff) + 1,
        alpha: Boolean(bits & 0x10000000)
      };
    }
    if (type === 'VP8 ' && size >= 10 && buffer[data + 3] === 0x9d &&
        buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
      return {
        width: buffer.readUInt16LE(data + 6) & 0x3fff,
        height: buffer.readUInt16LE(data + 8) & 0x3fff,
        alpha: false
      };
    }
    offset = data + size + (size % 2);
  }
  throw new Error('Não foi possível ler os metadados WebP: ' + label);
}
const dianaSheetInfo = readWebpMetadata(dianaSheet, dianaSheetPath);
if (dianaSheetInfo.width !== 768 || dianaSheetInfo.height !== 768 || !dianaSheetInfo.alpha) {
  throw new Error('Spritesheet da Diana deve ser WebP 768 × 768 com canal alfa: ' + dianaSheetPath);
}
console.log('Spritesheet do Golpe Esmagador válido (WebP 768 × 768, 16 quadros de 192 × 192 e canal alfa).');
const yukiSheetPath = 'public/assets/effects/waifus/yuki/yuki_mordida_congelante_spritesheet_8f_512.png';
const yukiSheet = await readFile(yukiSheetPath);
if (yukiSheet.length < 33 || !yukiSheet.subarray(0, 8).equals(signature)) {
  throw new Error('Spritesheet da Yuki precisa ser um PNG válido: ' + yukiSheetPath);
}
const yukiWidth = yukiSheet.readUInt32BE(16);
const yukiHeight = yukiSheet.readUInt32BE(20);
const yukiBitDepth = yukiSheet[24];
const yukiColorType = yukiSheet[25];
if (yukiWidth !== 512 || yukiHeight !== 256 || yukiBitDepth !== 8 || yukiColorType !== 6) {
  throw new Error('Spritesheet da Yuki deve ser PNG RGBA 512 × 256, com oito quadros de 128 × 128: ' + yukiSheetPath);
}
console.log('Spritesheet da Mordida Congelante válida (PNG RGBA 512 × 256, oito quadros de 128 × 128 e canal alfa).');


const sylvariaArrowPath = 'public/assets/effects/waifus/sylvaria/flecha-perseguidora.svg';
const sylvariaArrow = await readFile(sylvariaArrowPath, 'utf8');
if (!sylvariaArrow.startsWith('<svg ') || !sylvariaArrow.includes('viewBox="0 0 480 120"') ||
    !/id="softGlow"/.test(sylvariaArrow) || !/id="tightGlow"/.test(sylvariaArrow) ||
    !sylvariaArrow.includes('fill="url(#core)"')) {
  throw new Error('Asset SVG da Flecha Perseguidora inválido ou sem composição de energia: ' + sylvariaArrowPath);
}
console.log('Asset SVG da Flecha Perseguidora válido (480 × 120, transparência e filtros de brilho).');
