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
  const inscription = document.createElement('span');
  inscription.className = 'html-game-ui__waifu-card-inscription';
  const name = document.createElement('span');
  name.className = 'html-game-ui__waifu-card-inscription-name';
  name.textContent = cardLabel;
  inscription.append(name);
  wrapper.append(inscription);

  if (!encyclopedia) {
    const intimacyLevel = Math.max(1, Math.floor(Number(card?.intimacyLevel) || 1));
    const intimacy = document.createElement('span');
    intimacy.className = 'html-game-ui__waifu-card-inscription-level';
    intimacy.textContent = '♥ ' + intimacyLevel;
    intimacy.setAttribute('aria-label', 'Intimidade nível ' + intimacyLevel);
    intimacy.setAttribute('data-intimacy-level', String(intimacyLevel));
    const intensity = Math.min(1, (intimacyLevel - 1) / 25);
    const hue = 345 + intensity * 55;
    const saturation = 78 + intensity * 22;
    const lightness = 27 + intensity * 17;
    const glow = 4 + intensity * 20;
    intimacy.style.color = `hsl(${hue} 100% ${82 + intensity * 12}%)`;
    intimacy.style.borderColor = `hsl(${hue} 100% ${66 + intensity * 18}%)`;
    intimacy.style.background = `linear-gradient(145deg, hsl(${hue} ${saturation}% ${lightness + 9}%), hsl(${hue} ${saturation}% ${Math.max(12, lightness - 9)}%))`;
    intimacy.style.boxShadow = `0 0 ${glow}px hsla(${hue} 100% 68% / ${.55 + intensity * .4}), 0 0 ${glow * 2.2}px hsla(${hue} 100% 58% / ${.2 + intensity * .48}), inset 0 0 ${3 + intensity * 8}px rgba(255, 230, 190, ${.08 + intensity * .22})`;
    intimacy.style.textShadow = `0 0 ${3 + intensity * 10}px hsla(${hue} 100% 78% / .98), 0 1px 2px #2a080d`;
    wrapper.append(intimacy);
  }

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
  return { node: wrapper, image, symbol, quality: quality?.id ?? null };
}
