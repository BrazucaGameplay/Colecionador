import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const directory = process.argv[2] || 'public/assets/characters/sprites/skin_2';
const entries = await readdir(directory);
const portraitName = 'perfilSkin1.webp';
const portrait = await readFile(path.join(directory, portraitName));
if (portrait.toString('ascii', 0, 4) !== 'RIFF' || portrait.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Retrato da Skin 02 deve ser um WebP válido: ' + portraitName);
if (entries.some(name => ['perfil.png', 'perfil.webp', 'perfilskin2.webp'].includes(name))) throw new Error('Retrato legado encontrado; use somente ' + portraitName + '.');
const skin01Directory = path.resolve(directory, '../skin_01');
const skin01Portrait = await readFile(path.join(skin01Directory, portraitName));
if (skin01Portrait.toString('ascii', 0, 4) !== 'RIFF' || skin01Portrait.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Retrato da Skin 01 deve ser um WebP válido: ' + portraitName);

const expected = ['combate.json', 'correndo.json', 'morte.json', 'parado.json'];
const files = entries.filter(name => name.endsWith('.json')).sort();
if (JSON.stringify(files) !== JSON.stringify(expected)) throw new Error('Skin 02 deve conter os quatro metadados Grab3D: ' + files.join(', '));
for (const file of expected) {
  const stem = file.slice(0, -5);
  const png = await readFile(path.join(directory, stem + '.png'));
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('PNG inválido: ' + stem);
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  const meta = JSON.parse(await readFile(path.join(directory, file), 'utf8'));
  if (meta.meta?.app !== 'Grab3D Sprite Sheet Generator') throw new Error('Origem/formato Grab3D inválido: ' + file);
  if (meta.meta.size?.w !== width || meta.meta.size?.h !== height) throw new Error('Dimensões do PNG divergem dos metadados: ' + file);
  if (width !== 4608 || height !== 3072 || meta.meta.grab3d?.frameSize !== 384) throw new Error('Atlas deve medir 4608x3072 com células 384x384: ' + file);
  const directions = meta.meta.grab3d.directions?.map(item => item.name) || [];
  const clip = meta.meta.grab3d.clips?.[0];
  if (directions.length !== 8 || !clip?.name || !Number.isFinite(clip.fps) || clip.fps <= 0) throw new Error('Direções/FPS inválidos: ' + file);
  if (Object.keys(meta.frames || {}).length !== 96 || Object.keys(meta.animations || {}).length !== 8) throw new Error('Quantidade de quadros/sequências inválida: ' + file);
  const pivots = new Set();
  for (const direction of directions) {
    const names = meta.animations[clip.name + '_' + direction];
    if (!Array.isArray(names) || names.length !== 12) throw new Error('Sequência incompleta: ' + file + '/' + direction);
    for (const name of names) {
      const record = meta.frames[name];
      const frame = record?.frame;
      if (!frame || frame.w !== 384 || frame.h !== 384 || frame.x < 0 || frame.y < 0 || frame.x + frame.w > width || frame.y + frame.h > height) throw new Error('Retângulo de quadro inválido: ' + file + '/' + name);
      pivots.add(record.pivot?.y);
    }
  }
  if (pivots.size !== 1 || !Number.isFinite([...pivots][0])) throw new Error('Pivô deve ser único por atlas: ' + file);
}
console.log('Skin 02 validada: quatro atlas Grab3D, 8 direções e 12 quadros por direção, sem normalização por quadro.');
