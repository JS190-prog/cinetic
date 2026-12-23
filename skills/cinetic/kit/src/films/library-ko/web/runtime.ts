// What a piece needs from React and Remotion, for a plain web page: the pieces import only these names. Written for this
// folder on Preact (MIT); no Remotion code is used. The picture depends on the frame number alone, as in a film.
import { h, render, options, type ComponentChildren, type VNode } from 'preact';
import * as hooks from 'preact/hooks';

type Props = Record<string, unknown>;
type Clock = { frame: number; width: number; height: number; fps: number; waiting: Set<number>; settled: () => void; taken: Set<Element> };
let clock: Clock; // the turn being drawn
let count = 0;
const redraw = new Map<Clock, () => void>();

// A state change (a measured line of text) is drawn at once, so seek() always leaves the finished picture.
options.debounceRendering = (draw) => draw();

export const useCurrentFrame = () => clock.frame;
export const useVideoConfig = () => ({ width: clock.width, height: clock.height, fps: clock.fps });
export const delayRender = () => {
  clock.waiting.add(++count);
  return count;
};

/** CSS cubic-bezier(x1, y1, x2, y2) as a function. */
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const at = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
};
export const Easing = { bezier };

const HYPHENATED = /^(?:color|clip|fill|stroke|stop|shape|text|font)[A-Z]/; // SVG attributes React spells in camel case
const createElement = (type: Parameters<typeof h>[0], props: Props | null, ...children: ComponentChildren[]) => {
  let given = props;
  if (typeof type === 'string' && props) {
    given = {};
    for (const key in props) given[HYPHENATED.test(key) && key !== 'clipPathUnits' ? key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`) : key] = props[key];
  }
  return h(type as string, given, ...children);
};

export const AbsoluteFill = ({ style, children, ...rest }: Props) =>
  h('div', { ...rest, style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', ...(style as object) } }, children as ComponentChildren);

const useId = () => hooks.useState(() => `turn${++(window as unknown as { __turnIds: number }).__turnIds}`)[0];

export const Fragment = (props: Props) => props.children as VNode;
export default { ...hooks, useId, createElement, Fragment };

/**
 * document.fonts.load and .ready for the pieces (build.mjs swaps the names). They measure a line once its face is in;
 * with the face there already the answer comes at once, so a line that gains a word is centred in the same frame.
 */
type Now = { then(next: () => unknown): unknown; catch(): Now };
const now: Now = { then: (next) => next() ?? now, catch: () => now };
export const loadFace = (font: string, text: string): Now | Promise<unknown> => {
  const { fonts } = document;
  return fonts.check(font, text) ? now : fonts.load(font, text);
};
export const facesReady = now;

/**
 * A page element inside the piece. The first place that shows it holds the element itself; a second place in the same
 * frame (two layers of one scene) holds a copy drawn anew every frame.
 */
const Slot = ({ node }: { node: Element }) => {
  const host = hooks.useRef<HTMLDivElement>(null);
  hooks.useLayoutEffect(() => {
    const at = host.current as HTMLDivElement & { moveBefore?: (n: Node, before: null) => void };
    if (!clock.taken.has(node)) {
      clock.taken.add(node);
      if (node.parentNode === at && at.childNodes.length === 1) return;
      for (const old of [...at.childNodes]) if (old !== node) old.remove();
      if (node.isConnected && at.moveBefore) at.moveBefore(node, null); // keeps a playing video or a running animation
      else at.append(node);
      return;
    }
    const copy = node.cloneNode(true) as Element;
    const drawn = node.querySelectorAll('canvas');
    copy.querySelectorAll('canvas').forEach((canvas, i) => canvas.width && canvas.getContext('2d')?.drawImage(drawn[i], 0, 0));
    copy.setAttribute('aria-hidden', 'true');
    at.replaceChildren(copy);
  });
  return h('div', { ref: host, style: { display: 'contents' } });
};

export type Turn = {
  /** Draws a frame of the turn's own clock (30 a second). Any order gives the same picture. */
  seek(frame: number): void;
  /** Resolves when the fonts are in and the words are measured. */
  ready: Promise<void>;
  /** Puts the page's elements back where they were and takes the turn off the stage; seek() brings it back. */
  clear(): void;
};

/**
 * Props that are page elements are moved into the turn while it is drawn. One that carries `hidden` is shown only there:
 * the page without the turn is the finished scene.
 */
export const mounter = (Piece: (props: Props) => unknown) => (stage: HTMLElement, props: Props): Turn => {
  (window as unknown as { __turnIds: number }).__turnIds ??= 0;
  const box = document.createElement('div');
  box.style.cssText = 'position:absolute;inset:0;overflow:hidden';
  const homes = Object.values(props).filter((value): value is HTMLElement => value instanceof HTMLElement).map((node) => {
    const mark = document.createComment('');
    if (node.parentNode) node.before(mark);
    return { node, mark, hidden: node.hidden };
  });
  let settled!: () => void;
  const ready = new Promise<void>((done) => (settled = done));
  const own: Clock = { frame: 0, width: 0, height: 0, fps: 30, waiting: new Set(), settled, taken: new Set() };
  const draw = () => {
    clock = own;
    own.taken.clear();
    // offsetWidth is the stage's own size: a page that scales the stage to its window does not change it
    own.width = stage.offsetWidth;
    own.height = stage.offsetHeight;
    const given: Props = {}; // new slots every time: a copy of a moving scene must follow it
    for (const key in props) given[key] = props[key] instanceof HTMLElement ? h(Slot, { node: props[key] as Element }) : props[key];
    render(h(Piece as never, given), box);
  };
  const turn: Turn = {
    seek(frame) {
      own.frame = Math.floor(frame + 1e-6); // the piece was timed frame by frame: no pictures between its frames
      if (box.parentNode !== stage) stage.append(box);
      for (const { node } of homes) node.hidden = false;
      draw();
    },
    ready,
    clear() {
      box.remove();
      for (const { node, mark, hidden } of homes) {
        if (mark.parentNode) mark.after(node);
        node.hidden = hidden;
      }
    },
  };
  redraw.set(own, () => box.parentNode && draw());
  turn.seek(0);
  if (!own.waiting.size) {
    redraw.delete(own);
    settled();
  }
  return turn;
};

export const continueRender = (handle: number) => {
  for (const [own, draw] of redraw) {
    if (!own.waiting.delete(handle) || own.waiting.size) continue;
    redraw.delete(own);
    draw();
    own.settled();
  }
};
