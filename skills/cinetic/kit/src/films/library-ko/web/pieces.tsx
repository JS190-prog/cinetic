// The check of the browser scripts: the demo scenes with every piece replaced by its script, its scenes handed over as
// page elements. Render both and compare frame by frame (README).
import React from 'react';
import { createPortal } from 'react-dom';
import { continueRender, delayRender, useCurrentFrame } from 'remotion';
const ids = { DotReveal: 'dot-reveal', BlockBurst: 'block-burst', PixelStair: 'pixel-stair', ChipBloom: 'chip-bloom', FaceDive: 'face-dive', FrameCollapse: 'frame-collapse', LensIris: 'lens-iris', TiltLift: 'tilt-lift', CrossFall: 'cross-fall', TileFlood: 'tile-flood', StampHop: 'cover-hop', CollapsePill: 'collapse-pill', StepTear: 'step-tear' };
const req = (require as any).context("../../../web", false, /\.js$/); // <film>/web, written by build.mjs
req.keys().forEach(req);
const wrap = (id: string): React.FC<any> => (props) => {
  const frame = useCurrentFrame();
  const stage = React.useRef<HTMLDivElement>(null);
  const turn = React.useRef<any>(null);
  const [handle] = React.useState(() => delayRender('web turn'));
  const slots = Object.keys(props).filter((k) => React.isValidElement(props[k]));
  const [boxes] = React.useState(() => Object.fromEntries(slots.map((k) => {
    const d = document.createElement('div');
    d.style.cssText = k === 'row' || k === 'pill' ? 'display:contents' : 'position:absolute;inset:0';
    return [k, d];
  })));
  React.useLayoutEffect(() => {
    turn.current = (window as any).MotionTurn[id](stage.current, { ...props, ...boxes });
    turn.current.seek(frame);
    turn.current.ready.then(() => continueRender(handle));
    return () => turn.current.clear();
  }, []);
  React.useLayoutEffect(() => { turn.current.seek(frame); });
  return <><div ref={stage} style={{ position: 'absolute', inset: 0 }} data-web-turn={id} />{slots.map((k) => createPortal(props[k], boxes[k], k))}</>;
};
export const { DotReveal, BlockBurst, PixelStair, ChipBloom, FaceDive, FrameCollapse, LensIris, TiltLift, CrossFall, TileFlood, StampHop, CollapsePill, StepTear } = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, wrap(id)])) as Record<string, React.FC<any>>;
