import { readFile } from 'node:fs/promises';
import { MONSTER_DEFINITIONS } from '../src/data/monsters/index.js';

const MAX_BYTES = 2 * 1024 * 1024;

function webpDimensions(buffer, label) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('A carta deve ser WebP: ' + label);
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (data + size > buffer.length) break;
    if (type === 'VP8X' && size >= 10) return { width: 1 + buffer.readUIntLE(data + 4, 3), height: 1 + buffer.readUIntLE(data + 7, 3) };
    if (type === 'VP8 ' && size >= 10 && buffer[data + 3] === 0x9d && buffer[data + 4] === 0x01 && buffer[data + 5] === 0x2a) {
      return { width: buffer.readUInt16LE(data + 6) & 0x3fff, height: buffer.readUInt16LE(data + 8) & 0x3fff };
    }
    if (type === 'VP8L' && size >= 5 && buffer[data] === 0x2f) {
      const b1=buffer[data+1], b2=buffer[data+2], b3=buffer[data+3], b4=buffer[data+4];
      return { width: 1+b1+((b2&0x3f)<<8), height: 1+((b2>>6)&0x03)+(b3<<2)+((b4&0x0f)<<10) };
    }
    offset=data+size+(size%2);
  }
  throw new Error('Não foi possível ler as dimensões WebP: ' + label);
}

let validated=0;
for (const definition of Object.values(MONSTER_DEFINITIONS)) {
  if(!definition.bestiary) continue;
  const relative=definition.bestiary.cardAsset;
  if(!relative) throw new Error('Entrada de Bestiário sem carta cadastrada: '+definition.id);
  if(!relative.toLowerCase().endsWith('.webp')) throw new Error('A carta do monstro deve usar WebP: '+relative);
  const file='public/'+relative;
  const card=await readFile(file);
  if(card.length>MAX_BYTES) throw new Error('Carta excede 2 MiB: '+file);
  const dimensions=webpDimensions(card,file);
  if(Math.abs(dimensions.width/dimensions.height-2/3)>0.015) throw new Error('Carta do '+definition.name+' deve respeitar proporção 2:3; encontrado '+dimensions.width+' × '+dimensions.height);
  console.log('Carta WebP do '+definition.name+' válida: '+dimensions.width+' × '+dimensions.height+'.');
  validated++;
}
console.log('Cartas WebP do Bestiário validadas: '+validated+'.');
