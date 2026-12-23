# Korean preview scenes

Demo scenes of 13 turns for the MCPWorld theme catalogue. Every turn is the library's own component; only the scenes
(words, cards, pictures) are new. Nothing upstream is changed.

Run inside a film project made with `scripts/new-film.mjs`:

- `node src/films/library-ko/render.mjs <out folder> [id ...]`: one 960x540 MP4 a piece.
- `node src/films/library-ko/source.mjs <out folder> <Name> ...`: a piece as one self-contained `.tsx` (its file and only
  the helpers it reaches).

`web/` turns a piece into one browser script that needs neither React nor Remotion, for an HTML slide deck or a page:

- `npm install` in `web/`, once; then `node web/build.mjs <source folder> <out folder> <Name>=<id> ...` on the files that
  `source.mjs` wrote.
- The script sets `window.MotionTurn["<id>"]`: call it with a stage element and the piece's props (scenes are page
  elements), then `seek(frame)` from the page's own clock and `clear()` when the scene ends.
- `web/runtime.ts` is the small part of React and Remotion the pieces use, written here on Preact (MIT). No Remotion code.
- Check: build into `<film>/web`, copy this folder to `src/films/library-web`, put `web/pieces.tsx` beside `TurnsKo.tsx`
  and import the pieces from `./pieces` there, point its `render.mjs` at its own `index.tsx`, render both folders and
  compare (`ffmpeg -lavfi psnr`). The 13 turns: 51 dB or more on every frame from the turn's start on.

`public/ko`: the pictures are sample images made for the MCPWorld theme catalogue (generated, no third-party material);
`PretendardVariable.woff2` is Pretendard, Copyright (c) 2021 Kil Hyung-jin, SIL Open Font License 1.1.
