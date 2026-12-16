import { readFile } from 'node:fs/promises';
import { SENTINELA_CAIDO_BOSS } from '../src/data/bosses/sentinela-caido.js';
import { VIGIA_DO_PANTANO_BOSS } from '../src/data/bosses/guardiao-do-pantano.js';
import { GUARDIAO_DA_FLORESTA_BOSS } from '../src/data/bosses/guardiao-da-floresta.js';
import { GIGANTE_DE_GELO_ANCIAO_BOSS } from '../src/data/bosses/gigante-de-gelo-anciao.js';
function pngInfo(buffer, label) {
  if (buffer.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('PNG inválido: ' + label);
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20), colorType = buffer[25];
  let hasTransparency = colorType === 4 || colorType === 6, offset = 8;
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset), type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'tRNS') hasTransparency = true;
    offset += 12 + length; if (type === 'IEND') break;
  }
  if (!hasTransparency) throw new Error('Asset precisa de transparência alfa: ' + label);
  return { width, height };
}
function webpInfo(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') throw new Error('WebP inválido: ' + label);
  const chunk = buffer.toString('ascii', 12, 16);
  let width, height, hasTransparency;
  if (chunk === 'VP8L' && buffer[20] === 0x2f) {
    width = 1 + buffer[21] + ((buffer[22] & 0x3f) << 8);
    height = 1 + (buffer[22] >> 6) + (buffer[23] << 2) + ((buffer[24] & 0x0f) << 10);
    hasTransparency = Boolean(buffer[24] & 0x10);
  } else if (chunk === 'VP8X' && buffer.length >= 30) {
    width = 1 + buffer.readUIntLE(24, 3);
    height = 1 + buffer.readUIntLE(27, 3);
    hasTransparency = Boolean(buffer[20] & 0x10);
  } else {
    throw new Error('Formato WebP não suportado: ' + label);
  }
  if (!hasTransparency) throw new Error('Asset WebP precisa de transparência alfa: ' + label);
  return { width, height };
}
const base = 'public/';
const cardPath = base + SENTINELA_CAIDO_BOSS.bestiary.cardAsset;
const card = await readFile(cardPath);
if (card[0] !== 0xff || card[1] !== 0xd8 || card[2] !== 0xff) throw new Error('Carta do Sentinela Caído precisa ser JPEG: ' + cardPath);
const idlePath = base + SENTINELA_CAIDO_BOSS.assets.idle.south.path;
const idle = pngInfo(await readFile(idlePath), idlePath);
if (idle.width !== 68 || idle.height !== 68) throw new Error('Idle do Sentinela Caído deve ser 68 × 68.');
for (const [state, frames] of [['run', 8], ['combat', 16]]) {
  for (const [direction, asset] of Object.entries(SENTINELA_CAIDO_BOSS.assets[state])) {
    const path = base + asset.path, info = pngInfo(await readFile(path), path);
    if (info.height !== 68 || info.width !== frames * 68) throw new Error(state + '/' + direction + ' do Sentinela Caído deve medir ' + (frames * 68) + ' × 68.');
  }
}
const forestSkillFrames = ["001","002","003","004","005","006","007","008","009","010","011","012"];
async function validateGuardianAssets(guardian, label, frames, { requireCard = false } = {}) {
  if (requireCard) {
    const cardPath = base + guardian.bestiary.cardAsset;
    const card = await readFile(cardPath);
    if (card.toString('ascii', 0, 4) !== 'RIFF' || card.toString('ascii', 8, 12) !== 'WEBP') {
      throw new Error('Carta do ' + label + ' precisa ser um WebP válido: ' + cardPath);
    }
    if (card.length > 1024 * 1024) throw new Error('Carta do ' + label + ' excede 1 MiB: ' + cardPath);
  }
  const idlePath = base + guardian.assets.idle.south.path;
  const idle = webpInfo(await readFile(idlePath), idlePath);
  if (idle.width !== 128 || idle.height !== 128) throw new Error('Idle do ' + label + ' deve medir 128 × 128.');
  for (const [state, framesCount, directions] of [
    ['run', 8, ['north', 'south', 'east', 'west']], ['combat', 8, ['south']]
  ]) {
    for (const direction of directions) {
      const asset = guardian.assets[state][direction];
      if (!asset) throw new Error('Sprite ausente do ' + label + ': ' + state + '/' + direction);
      const path = base + asset.path, info = webpInfo(await readFile(path), path);
      if (info.width !== 512 || info.height !== 256 || guardian.animation.states[state].frames !== framesCount) {
        throw new Error(state + '/' + direction + ' do ' + label + ' deve conter ' + framesCount + ' quadros 128 × 128 em grade 4 × 2.');
      }
    }
  }
  let frameSize = null;
  for (const frame of frames) {
    const path = base + guardian.abilities[0].animation.path + 'frame_' + frame + '.png';
    const info = pngInfo(await readFile(path), path);
    if (!frameSize) frameSize = info;
    else if (info.width !== frameSize.width || info.height !== frameSize.height) {
      throw new Error('Os quadros da habilidade do ' + label + ' precisam manter dimensões consistentes: ' + path);
    }
  }
  if (!frames.length) throw new Error('A habilidade do ' + label + ' precisa referenciar ao menos um quadro.');
}
async function validateStationaryBossAssets(boss, label) {
  const cardPath = base + boss.bestiary.cardAsset;
  const card = await readFile(cardPath);
  if (card.toString('ascii', 0, 4) !== 'RIFF' || card.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Carta do ' + label + ' precisa ser um WebP válido: ' + cardPath);
  }
  if (card.length > 1024 * 1024) throw new Error('Carta do ' + label + ' excede 1 MiB: ' + cardPath);
  const idlePath = base + boss.assets.idle.south.path;
  const idle = webpInfo(await readFile(idlePath), idlePath);
  if (idle.width !== 512 || idle.height !== 256 || boss.animation.frameSize.width !== 128 ||
      boss.animation.frameSize.height !== 128 || boss.animation.states.idle.kind !== 'spritesheet' ||
      boss.animation.states.idle.frames !== 8) {
    throw new Error('Repouso do ' + label + ' deve conter 8 quadros 128 × 128 em grade 4 × 2.');
  }
  const combatPath = base + boss.assets.combat.south.path;
  const combat = webpInfo(await readFile(combatPath), combatPath);
  if (combat.width !== 128 || combat.height !== 128 || boss.animation.states.combat.kind !== 'static-image') {
    throw new Error('Combate do ' + label + ' deve ser uma imagem estática 128 × 128.');
  }
  if (boss.assets.run || boss.abilities.length || boss.basicAttack) {
    throw new Error(label + ' não deve manter movimento ou habilidades antigas cadastradas.');
  }
}
await validateStationaryBossAssets(VIGIA_DO_PANTANO_BOSS, 'Vigia do Pântano');
await validateGuardianAssets(GUARDIAO_DA_FLORESTA_BOSS, 'Guardião da Floresta', forestSkillFrames, { requireCard: true });

const iceGiant = GIGANTE_DE_GELO_ANCIAO_BOSS;
const iceGiantCardPath = base + iceGiant.bestiary.cardAsset;
const iceGiantCard = await readFile(iceGiantCardPath);
if (iceGiantCard.toString('ascii', 0, 4) !== 'RIFF' || iceGiantCard.toString('ascii', 8, 12) !== 'WEBP') {
  throw new Error('Carta do Gigante de Gelo Ancião precisa ser um WebP válido: ' + iceGiantCardPath);
}
if (iceGiantCard.length > 1024 * 1024) {
  throw new Error('Carta do Gigante de Gelo Ancião excede 1 MiB: ' + iceGiantCardPath);
}
for (const [state, directions] of [
  ['run', ['north', 'south', 'east', 'west']],
  ['combat', ['north', 'south', 'east', 'west']],
  ['death', ['south']]
]) {
  for (const direction of directions) {
    const asset = iceGiant.assets[state][direction];
    if (!asset) throw new Error('Sprite ausente do Gigante de Gelo Ancião: ' + state + '/' + direction);
    const path = base + asset.path;
    const info = pngInfo(await readFile(path), path);
    if (info.width !== 2048 || info.height !== 256 ||
        iceGiant.animation.frameSize.width !== 256 || iceGiant.animation.frameSize.height !== 256 ||
        iceGiant.animation.states[state].frames !== 8) {
      throw new Error(state + '/' + direction + ' do Gigante de Gelo Ancião deve conter 8 quadros 256 × 256 em faixa horizontal.');
    }
  }
}
const basicAttackFrames = iceGiant.basicAttack?.animation?.frames || [];
if (basicAttackFrames.length !== 14) throw new Error('O AA do Gigante de Gelo Ancião deve referenciar os 14 frames enviados.');
for (const frame of basicAttackFrames) {
  const path = base + iceGiant.basicAttack.animation.path + 'frame_' + frame + '.png';
  const info = pngInfo(await readFile(path), path);
  if (info.width !== 256 || info.height !== 256) throw new Error('Cada frame do AA do Gigante de Gelo Ancião deve medir 256 × 256: ' + path);
}
console.log('Cartas, sprites e habilidades dos Bosses válidos.');
