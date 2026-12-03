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
