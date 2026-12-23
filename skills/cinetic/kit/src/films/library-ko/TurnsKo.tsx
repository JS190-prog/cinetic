// Korean demo scenes of 13 turns of the motion library, one composition a piece, for the MCPWorld theme catalogue's
// previews. Only the scenes are ours: every turn is the library's own component. No upstream file is changed; this
// folder has its own Remotion entry (index.ts). Pictures and font: public/ko (see the README there).
import React from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { BlockBurst, ChipBloom, CollapsePill, CrossFall, DotReveal, FaceDive, FrameCollapse, LensIris, PixelStair, StampHop, StepTear, TileFlood, TiltLift } from '../../kit/library';
import { Ground, Icon, Phone, clamp, ease, mix, shade, softShadow } from '../../kit';

const PAPER = '#F4F2EE';
const WHITE = '#FAFAF8';
const INK = '#141519';
const NIGHT = '#0C0D10';
const COBALT = '#2F5BFF';
const SKY = '#9CC8FF';
const ORANGE = '#FF6A2B';
const CORAL = '#FF8A6B';
const SUN = '#FFC93C';
const FONT = '"Pretendard Preview", sans-serif';

/** Nothing measures or draws a line before the Korean face is in. */
const WithFont: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = React.useState(false);
  const [handle] = React.useState(() => delayRender('load the Korean font'));
  React.useEffect(() => {
    new FontFace('Pretendard Preview', `url(${staticFile('ko/PretendardVariable.woff2')})`, { weight: '45 920' }).load().then((f) => {
      (document.fonts as unknown as Set<FontFace>).add(f);
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready ? <>{children}</> : null;
};

const say = (size: number, color: string, weight = 700): React.CSSProperties => ({ fontFamily: FONT, fontSize: size, fontWeight: weight, color, letterSpacing: '-0.025em', lineHeight: 1.18 });
const lift = '0 2px 34px rgba(0,0,0,.42)';
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...style }}>{children}</AbsoluteFill>
);
const Pic: React.FC<{ src: string }> = ({ src }) => <Img src={staticFile(`ko/${src}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
const Photo: React.FC<{ src: string; dim?: number; children?: React.ReactNode }> = ({ src, dim = 0, children }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: NIGHT }}>
    <Pic src={src} />
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(8,9,12,${dim})` }} />}
    {children}
  </AbsoluteFill>
);
const Rise: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, style, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.1em', ...style }}>
      <div style={{ transform: `translateY(${mix(ease.out(clamp((f - at) / 14)), 110, 0)}%)` }}>{children}</div>
    </div>
  );
};
/** A line that rises at the lower left of a picture after the turn has landed. */
const Caption: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (
  <>
    <AbsoluteFill style={{ background: 'linear-gradient(transparent 52%, rgba(8,9,12,.62))', opacity: clamp((useCurrentFrame() - at) / 10) }} />
    <div style={{ position: 'absolute', left: 110, bottom: 110 }}>
      <Rise at={at} style={say(124, '#fff')}>{children}</Rise>
    </div>
  </>
);
const Tile: React.FC<{ size: number; color: string; icon: Parameters<typeof Icon>[0]['name']; r?: number }> = ({ size, color, icon, r = size * 0.24 }) => (
  <div style={{ width: size, height: size, borderRadius: r, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
    <Icon name={icon} size={size * 0.54} color="#fff" stroke={2.2} />
  </div>
);
const Planner: React.FC<{ dark?: boolean; w?: number }> = ({ dark, w = 1080 }) => (
  <div style={{ width: w, padding: '40px 48px', borderRadius: 44, background: dark ? '#17191E' : '#fff', boxShadow: softShadow(5, dark ? NIGHT : '#9FB6C8'), color: dark ? '#fff' : INK, boxSizing: 'border-box', textAlign: 'left', fontFamily: FONT }}>
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
      <div style={say(68, 'currentColor')}>목요일 산책</div>
      <div style={{ ...say(40, 'currentColor', 500), opacity: 0.6 }}>일정 3개</div>
    </div>
    {([['돌담길 한 바퀴', '10:30', COBALT], ['시장에서 점심', '12:00', ORANGE], ['언덕 위 책방', '14:20', SUN]] as const).map(([t, h, c]) => (
      <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '24px 0', borderTop: `2px solid ${dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.08)'}` }}>
        <div style={{ width: 14, height: 62, borderRadius: 7, background: c }} />
        <div style={{ ...say(52, 'currentColor', 600), flex: 1 }}>{t}</div>
        <div style={{ ...say(44, 'currentColor', 500), opacity: 0.65 }}>{h}</div>
      </div>
    ))}
  </div>
);

const AT = 24; // every turn starts here: 0.8 s to read the old scene

const DotRevealKo: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease.out(clamp((f - AT - 3) / 12));
  const from = (
    <Ground color={WHITE} light={false}>
      <Center>
        <Phone w={620} ground={WHITE} screen="#DCE3EC" style={{ marginTop: 620, transform: `translateY(${ease.in(clamp((f - (AT - 6)) / 9)) * 800}px)` }}>
          <Pic src="brush" />
          <div style={{ position: 'absolute', left: 24, right: 24, top: 120, padding: '26px 28px', borderRadius: 32, background: 'rgba(255,255,255,.96)', textAlign: 'left' }}>
            <div style={{ ...say(30, INK, 500), opacity: 0.6 }}>산책 알림</div>
            <div style={say(42, INK)}>10시 30분에 나가요</div>
          </div>
        </Phone>
      </Center>
    </Ground>
  );
  const front = (
    <Center>
      <div style={{ transform: `translateY(${mix(p, 60, 0)}px) scale(${mix(p, 0.94, 1)})`, opacity: clamp((f - AT - 2) / 3) }}>
        <Planner />
      </div>
    </Center>
  );
  return <DotReveal from={from} to={<Photo src="brush" />} front={front} at={AT} origin="top" wash="#F0B25E" />;
};

const BlockBurstKo: React.FC = () => {
  const f = useCurrentFrame();
  const m = ease.inOut(clamp((f - (AT + 22)) / 14));
  const from = (
    <Ground color={NIGHT} light={false}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', ...say(72, '#E4E6EA', 600) }}>골목 지도 열기</div>
    </Ground>
  );
  return (
    <>
      <BlockBurst from={from} to={<Photo src="lane" dim={0.18} />} at={AT} origin={{ x: 960, y: 500 }} />
      <div style={{ position: 'absolute', left: mix(m, 960, 330) - 120, top: mix(m, 500, 540) - 120 }}>
        <Tile size={240} color={ORANGE} icon="MapPin" />
      </div>
      <div style={{ position: 'absolute', left: 510, top: 456 }}>
        <Rise at={AT + 36} style={{ ...say(132, '#fff'), textShadow: lift }}>동네가 한눈에</Rise>
      </div>
    </>
  );
};

const PixelStairKo: React.FC = () => (
  <PixelStair
    from={<Photo src="brush" dim={0.34}><Center><div style={{ ...say(136, '#fff'), textShadow: lift }}>흩어진 지도 여섯 장</div></Center></Photo>}
    to={<Ground color="#E7E5E0" light={false}><Center><Rise at={AT + 16} style={say(136, INK)}>한 화면으로</Rise></Center></Ground>}
    at={AT}
    tints={['#F2C185', '#E08A4E', '#3B57A8']}
  />
);

const ChipBloomKo: React.FC = () => (
  <ChipBloom
    from={<Ground color={WHITE} light={false} />}
    to={<Photo src="lane"><Caption at={AT + 12}>돌담길 1.2 km</Caption></Photo>}
    at={AT}
    before="오늘은"
    after="이 골목을 걷습니다"
    style={say(100, INK)}
    chip={{ w: 260, h: 146, r: 34 }}
    shadow={softShadow(2, WHITE)}
  />
);

const hex = (cx: number, cy: number, r: number) => Array.from({ length: 6 }, (_, i) => `${cx + r * Math.cos(((60 * i - 90) * Math.PI) / 180)},${cy + r * Math.sin(((60 * i - 90) * Math.PI) / 180)}`).join(' ');
const Sides: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => {
  const p = (d: number) => [x + r * Math.cos((d * Math.PI) / 180), y + r * Math.sin((d * Math.PI) / 180)];
  const q = (a: number[], b: number[]) => `${a[0]},${a[1]} ${b[0]},${b[1]} ${b[0]},${b[1] + r / 2} ${a[0]},${a[1] + r / 2}`;
  return (
    <>
      <polygon points={q(p(30), p(90))} fill={shade(c, -0.3)} />
      <polygon points={q(p(90), p(150))} fill={shade(c, -0.12)} />
    </>
  );
};
const FaceDiveKo: React.FC = () => {
  const f = useCurrentFrame();
  const label = (t: string, x: number, y: number, o = 1) => <div style={{ position: 'absolute', left: x - 200, width: 400, top: y, textAlign: 'center', ...say(64, '#E4E6EA', 600), opacity: o }}>{t}</div>;
  const from = (
    <Ground color={NIGHT} light={false}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Sides x={1080} y={600} r={170} c={CORAL} />
        <polygon points={hex(1080, 600, 170)} fill={CORAL} />
        <Sides x={1500} y={390} r={140} c={SUN} />
        <polygon points={hex(1500, 390, 140)} fill={SUN} />
      </svg>
      {label('시장', 1080, 870)}
      {label('공원', 1500, 620)}
      {label('골목', 560, 790, 1 - clamp((f - AT) / 3))}
    </Ground>
  );
  // the old ground slides with the dive: the same colour lies behind it, so no bare edge shows
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <FaceDive from={from} to={<Photo src="clay"><Caption at={AT + 16}>골목부터 들어가 보면</Caption></Photo>} at={AT} x={560} y={410} r={240} preview={AT} solid="#5B4A86" />
    </AbsoluteFill>
  );
};

const FrameCollapseKo: React.FC = () => (
  <FrameCollapse
    from={<Photo src="cafe" dim={0.5}><Center><div style={{ ...say(136, '#fff'), textShadow: lift }}>메모는<br />늘 흩어졌다</div></Center></Photo>}
    to={<Ground color={WHITE} light={false}><Center><div style={say(150, INK)}>오늘까지는</div></Center></Ground>}
    at={AT}
    ground={WHITE}
  />
);

const LensIrisKo: React.FC = () => (
  <LensIris
    from={<Photo src="lane" dim={0.3}><Center><div style={{ ...say(136, '#fff'), textShadow: lift }}>해가 지면</div></Center></Photo>}
    to={<Ground color={NIGHT} light={false}><Center><Planner dark /></Center></Ground>}
    at={AT + 8}
    color={NIGHT}
    rim={SKY}
  />
);

const TiltLiftKo: React.FC = () => (
  <TiltLift
    from={<Ground color={WHITE} light={false}><Center><div style={say(140, INK)}>한 주를 한 장에</div></Center></Ground>}
    to={<AbsoluteFill style={{ alignItems: 'center' }}><div style={{ marginTop: 160, transform: 'scale(1.3)', transformOrigin: '50% 0' }}><Planner w={1160} /></div></AbsoluteFill>}
    at={AT}
    ground={COBALT}
  />
);

const CrossFallKo: React.FC = () => (
  <CrossFall
    from={<Center><div style={say(92, '#fff', 600)}>동네를 걷는 새 방법</div></Center>}
    to={<Center><div style={say(320, '#fff', 800)}>골목길</div></Center>}
    at={AT}
    ground={NIGHT}
  />
);

const TileFloodKo: React.FC = () => {
  const card = (x: number, y: number, src: string, t: string) => (
    <div key={t} style={{ position: 'absolute', left: x - 250, top: y - 170, width: 500, height: 340, borderRadius: 38, overflow: 'hidden', boxShadow: softShadow(4, '#9AA3B0') }}>
      <Pic src={src} />
      <div style={{ position: 'absolute', inset: '45% 0 0', background: 'linear-gradient(transparent, rgba(0,0,0,.66))' }} />
      <div style={{ position: 'absolute', left: 34, bottom: 24, ...say(62, '#fff') }}>{t}</div>
    </div>
  );
  const grid = (bg: string, line: string) => (
    <Ground color={bg} light={false}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`, backgroundSize: '96px 96px' }} />
    </Ground>
  );
  return <TileFlood from={grid(WHITE, 'rgba(0,0,0,.05)')} to={grid(NIGHT, 'rgba(255,255,255,.06)')} front={<>{card(480, 740, 'lane', '돌담길')}{card(960, 540, 'cafe', '찻집')}{card(1440, 340, 'clay', '언덕 마을')}</>} at={AT} />;
};

const StampHopKo: React.FC = () => {
  const g = <Ground color={NIGHT} light={false} />;
  return <StampHop from={g} to={g} at={AT} text="한 번 읽고 잊는 글" next="오래 남는 글" style={say(150, '#F2F3F5')} color="#F2F3F5" />;
};

const CollapsePillKo: React.FC = () => {
  const a = { x: 960, y: 520, w: 1480, h: 190, r: 44, color: '#F2F3F5' };
  const b = { x: 960, y: 850, w: 760, h: 124, r: 62, color: COBALT };
  const line = (who: string, t: string, ink: string) => (
    <div style={{ width: a.w, height: a.h, display: 'flex', alignItems: 'center', gap: 34, padding: '0 44px', boxSizing: 'border-box' }}>
      <div style={{ width: 104, height: 104, borderRadius: 52, background: who === '수아' ? CORAL : who === '민호' ? SKY : SUN, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', ...say(44, INK) }}>{who[0]}</div>
      <div style={{ ...say(58, ink, 600), textAlign: 'left' }}>{t}</div>
    </div>
  );
  const other = (y: number, who: string, t: string) => <div style={{ position: 'absolute', left: a.x - a.w / 2, top: y - a.h / 2, borderRadius: a.r, background: 'rgba(255,255,255,.07)' }}>{line(who, t, '#C9CCD3')}</div>;
  return (
    <CollapsePill
      from={<Ground color={NIGHT} light={false}>{other(300, '민호', '목요일 산책 그대로 가나요?')}{other(740, '지우', '비 오면 어떻게 해요?')}</Ground>}
      to={<Ground color={NIGHT} light={false}><div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}><Rise at={AT + 12} style={say(136, '#fff')}>바뀐 시간을 알렸어요</Rise></div></Ground>}
      at={AT}
      a={a}
      b={b}
      row={line('수아', '바뀐 시간을 모두에게 보내 줄래요?', INK)}
      pill={<div style={{ width: b.w, height: b.h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, ...say(58, '#fff', 600) }}><Icon name="Send" size={52} color="#fff" />6명에게 보내는 중</div>}
    />
  );
};

// the line sits on open sky: the picture is laid lower and its own sky colour fills the top
const sky = (
  <AbsoluteFill style={{ background: '#F4EBDE' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 250, height: 1080 }}><Pic src="flat" /></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 248, height: 40, background: 'linear-gradient(#F4EBDE, transparent)' }} />
  </AbsoluteFill>
);
const StepTearKo: React.FC = () => (
  <StepTear from={<Ground color={WHITE} light={false} />} to={sky} at={AT} words={['천천히', '걸으면', '보이는', '골목']} style={say(116, '#B5482F')} ink="#B5482F" inkTo="#10263A" y={150} />
);

/** Composition id = the piece's kebab-case name; `at` = the turn's first frame; `dur` = the demo's length in frames. */
export const DEMOS: Array<{ id: string; at: number; dur: number; component: React.FC }> = (
  [
    ['dot-reveal', AT, 96, DotRevealKo],
    ['block-burst', AT, 96, BlockBurstKo],
    ['pixel-stair', AT, 90, PixelStairKo],
    ['chip-bloom', AT, 84, ChipBloomKo],
    ['face-dive', AT, 90, FaceDiveKo],
    ['frame-collapse', AT, 90, FrameCollapseKo],
    ['lens-iris', AT + 8, 84, LensIrisKo],
    ['tilt-lift', AT, 90, TiltLiftKo],
    ['cross-fall', AT, 78, CrossFallKo],
    ['tile-flood', AT, 90, TileFloodKo],
    ['stamp-hop', AT, 66, StampHopKo],
    ['collapse-pill', AT, 84, CollapsePillKo],
    ['step-tear', AT, 78, StepTearKo],
  ] as Array<[string, number, number, React.FC]>
).map(([id, at, dur, C]) => ({ id, at, dur, component: () => <WithFont><C /></WithFont> }));
