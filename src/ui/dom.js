const BASE = import.meta.env?.BASE_URL ?? '/';

export const getAssetUrl = path => BASE + path;

export function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
