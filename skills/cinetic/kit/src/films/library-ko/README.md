# Korean preview scenes

Demo scenes of 13 turns for the MCPWorld theme catalogue. Every turn is the library's own component; only the scenes
(words, cards, pictures) are new. Nothing upstream is changed.

Run inside a film project made with `scripts/new-film.mjs`:

- `node src/films/library-ko/render.mjs <out folder> [id ...]`: one 960x540 MP4 a piece.
- `node src/films/library-ko/source.mjs <out folder> <Name> ...`: a piece as one self-contained `.tsx` (its file and only
  the helpers it reaches).

`public/ko`: the pictures are sample images made for the MCPWorld theme catalogue (generated, no third-party material);
`PretendardVariable.woff2` is Pretendard, Copyright (c) 2021 Kil Hyung-jin, SIL Open Font License 1.1.
