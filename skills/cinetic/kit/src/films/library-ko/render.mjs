// Render the preview scenes at half size, one MP4 a piece. Run inside a film project (new-film.mjs) that holds this
// folder and public/ko: node src/films/library-ko/render.mjs <out folder> [id ...]
import { bundle } from '@remotion/bundler';
import { getCompositions, openBrowser, renderMedia } from '@remotion/renderer';
import path from 'node:path';

const [out, ...ids] = process.argv.slice(2);
if (!out) throw new Error('usage: node src/films/library-ko/render.mjs <out folder> [id ...]');
const serveUrl = await bundle({ entryPoint: path.resolve('src/films/library-ko/index.tsx') });
const puppeteerInstance = await openBrowser('chrome');
try {
  const all = await getCompositions(serveUrl, { puppeteerInstance });
  const chosen = all.filter((c) => !ids.length || ids.includes(c.id));
  if (!chosen.length || ids.some((id) => !all.some((c) => c.id === id))) throw new Error(`unknown id; have ${all.map((c) => c.id).join(' ')}`);
  for (const composition of chosen) {
    await renderMedia({ composition, serveUrl, puppeteerInstance, codec: 'h264', crf: 8, scale: 0.5, muted: true, imageFormat: 'jpeg', jpegQuality: 96, concurrency: 4, outputLocation: path.join(out, `${composition.id}.mp4`) });
    console.log(composition.id, composition.durationInFrames);
  }
} finally {
  await puppeteerInstance.close({ silent: true });
}
