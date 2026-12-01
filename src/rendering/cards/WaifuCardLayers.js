import { getWaifuQuality, getWaifuCardDisplayName } from '../../data/waifus/classification.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;

/** A arte já contém a moldura fixa da raridade; somente o símbolo de qualidade é sobreposto. */
export function createWaifuCardArt({ card, imageClass = 'html-game-ui__card-image', alt = 'Carta de waifu', presentation = 'collection' } = {}) {
  const encyclopedia = presentation === 'encyclopedia';
  const quality = encyclopedia ? null : (getWaifuQuality(card?.quality || 'D') || getWaifuQuality('D'));
  const wrapper = document.createElement('span');
  wrapper.className = 'html-game-ui__waifu-card-art';
  wrapper.setAttribute('data-presentation', presentation);
  if (quality) wrapper.setAttribute('data-quality', quality.id);

  const image = document.createElement('img');
  image.className = imageClass;
  image.src = asset(card?.cardAsset);
  image.alt = alt;
  image.draggable = false;
  wrapper.append(image);

  const cardLabel = encyclopedia
    ? (card?.name || 'Waifu')
    : card?.displaySpeciesName
      ? getWaifuCardDisplayName(quality.id, card.displaySpeciesName)
      : card?.name || 'Waifu';
  const intimacyLevel = Math.max(1, Math.floor(Number(card?.intimacyLevel) || 1));
  const inscription = document.createElement('span');
  inscription.className = 'html-game-ui__waifu-card-inscription';
  const name = document.createElement('span');
  name.className = 'html-game-ui__waifu-card-inscription-name';
  name.textContent = cardLabel;
  inscription.append(name);
  let rarity = null;
  if (encyclopedia) {
    rarity = document.createElement('span');
    rarity.className = 'html-game-ui__waifu-card-inscription-rarity';
    rarity.textContent = 'RARIDADE: ' + (card?.rarityLabel || 'Comum');
    inscription.append(rarity);
  } else {
    const level = document.createElement('span');
    level.className = 'html-game-ui__waifu-card-inscription-level';
    level.textContent = 'Intimidade Nv. ' + intimacyLevel;
    inscription.append(level);
  }
  wrapper.append(inscription);

  let symbol = null;
  if (!encyclopedia && quality?.symbolAsset) {
    symbol = document.createElement('img');
    symbol.className = 'html-game-ui__waifu-card-quality-symbol';
    symbol.src = asset(quality.symbolAsset);
    symbol.alt = 'Qualidade ' + quality.name;
    symbol.draggable = false;
    symbol.setAttribute('aria-hidden', 'true');
    wrapper.append(symbol);
  }
  return { node: wrapper, image, symbol, rarity, quality: quality?.id ?? null };
}
