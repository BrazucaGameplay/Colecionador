import { getWaifuQuality, getWaifuRarity } from '../../data/waifus/classification.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;

/** Cria as camadas visuais da carta sem alterar a arte original. */
export function createWaifuCardArt({ card, imageClass = 'html-game-ui__card-image', alt = 'Carta de waifu' } = {}) {
  const quality = getWaifuQuality(card?.quality || 'D') || getWaifuQuality('D');
  const rarity = getWaifuRarity(card?.rarity);
  const wrapper = document.createElement('span');
  wrapper.className = 'html-game-ui__waifu-card-art';
  wrapper.setAttribute('data-quality', quality.id);
  if (rarity) wrapper.setAttribute('data-rarity', rarity.id);

  const image = document.createElement('img');
  image.className = imageClass;
  image.src = asset(card?.cardAsset);
  image.alt = alt;
  image.draggable = false;

  const frame = document.createElement('img');
  frame.className = 'html-game-ui__waifu-card-frame';
  frame.src = asset(quality.frameAsset);
  frame.alt = '';
  frame.draggable = false;
  frame.setAttribute('aria-hidden', 'true');

  wrapper.append(image, frame);
  if (quality.symbolAsset) {
    const symbol = document.createElement('img');
    symbol.className = 'html-game-ui__waifu-card-quality-symbol';
    symbol.src = asset(quality.symbolAsset);
    symbol.alt = 'Qualidade ' + quality.name;
    symbol.draggable = false;
    symbol.setAttribute('aria-hidden', 'true');
    wrapper.append(symbol);
  }
  return { node: wrapper, image, frame, quality: quality.id, rarity: rarity?.id || null };
}
