import { Window } from 'happy-dom';

const CANVAS_CONTEXT = {
  drawImage() {},
  getImageData(_x, _y, width, height) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let index = 3; index < data.length; index += 4) data[index] = 255;
    return { data };
  }
};

export function installFakeDom() {
  const window = new Window({ url: 'https://example.test/' });
  const previous = new Map();
  const globals = {
    window,
    document: window.document,
    navigator: window.navigator,
    HTMLElement: window.HTMLElement,
    Element: window.Element,
    Node: window.Node,
    Event: window.Event,
    CustomEvent: window.CustomEvent,
    MouseEvent: window.MouseEvent,
    PointerEvent: window.PointerEvent,
    getComputedStyle: window.getComputedStyle.bind(window),
    ResizeObserver: window.ResizeObserver
  };

  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      enumerable: true,
      writable: true,
      value
    });
  }

  const root = window.document.createElement('main');
  root.id = 'game';
  window.document.body.append(root);

  window.HTMLElement.prototype.dispatch = function dispatch(type, init = {}) {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    for (const [key, value] of Object.entries(init)) {
      if (key === 'target') continue;
      Object.defineProperty(event, key, { configurable: true, enumerable: true, value });
    }
    this.dispatchEvent(event);
    return event;
  };

  window.HTMLCanvasElement.prototype.getContext = () => CANVAS_CONTEXT;

  return {
    document: window.document,
    root,
    restore() {
      window.happyDOM.abort();
      for (const key of Object.keys(globals)) {
        const descriptor = previous.get(key);
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete globalThis[key];
      }
    }
  };
}

export function findByClass(root, className) {
  if (root?.classList?.contains(className)) return root;
  for (const child of root?.children || []) {
    const result = findByClass(child, className);
    if (result) return result;
  }
  return null;
}

export function findAllByClass(root, className, output = []) {
  if (root?.classList?.contains(className)) output.push(root);
  for (const child of root?.children || []) findAllByClass(child, className, output);
  return output;
}
