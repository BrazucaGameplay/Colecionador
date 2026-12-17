const DEFAULTS = Object.freeze({ minColumnWidth: 76, maxColumns: 3, gap: 10 });

/** Normaliza as regras de grade; o CSS Grid calcula as colunas conforme a área real. */
export function resolveGridLayout(options = {}) {
  const minColumnWidth = Number.isFinite(options.minColumnWidth)
    ? Math.max(48, Math.min(240, options.minColumnWidth))
    : DEFAULTS.minColumnWidth;
  const maxColumns = Number.isInteger(options.maxColumns)
    ? Math.max(1, Math.min(8, options.maxColumns))
    : DEFAULTS.maxColumns;
  const gap = Number.isFinite(options.gap)
    ? Math.max(0, Math.min(40, options.gap))
    : DEFAULTS.gap;

  return Object.freeze({ minColumnWidth, maxColumns, gap });
}

export function applyGridLayout(element, options = {}) {
  const layout = resolveGridLayout(options);
  element.setAttribute('data-layout', 'responsive-grid');
  const setStyle = (name, value) => {
    if (typeof element.style.setProperty === 'function') element.style.setProperty(name, value);
    else element.style[name] = value;
  };
  setStyle('--card-grid-min-column', layout.minColumnWidth + 'px');
  setStyle('--card-grid-max-columns', String(layout.maxColumns));
  setStyle('--card-grid-gap', layout.gap + 'px');
  return layout;
}
