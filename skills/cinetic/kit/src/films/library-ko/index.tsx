// The Remotion entry of the Korean preview scenes: remotion render src/films/library-ko/index.tsx <id> <out.mp4>
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { DEMOS } from './TurnsKo';

registerRoot(() => (
  <>
    {DEMOS.map((d) => (
      <Composition key={d.id} id={d.id} component={d.component} durationInFrames={d.dur} fps={30} width={1920} height={1080} />
    ))}
  </>
));
