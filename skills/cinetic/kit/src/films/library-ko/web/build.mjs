// A piece as one browser script: the one-file .tsx that source.mjs writes, on runtime.ts in place of React and Remotion.
//   npm install   (here, once)
//   node build.mjs <source folder> <out folder> <Name>=<id> [...]
// The script sets window.MotionTurn["<id>"] = (stage, props) => ({ seek(frame), ready, clear() }).
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [from, out, ...pieces] = process.argv.slice(2);
if (!pieces.length) throw new Error('usage: node build.mjs <source folder> <out folder> <Name>=<id> [...]');
fs.mkdirSync(out, { recursive: true });
const runtime = path.join(here, 'runtime.ts');
const faces = path.join(here, 'faces.ts');
for (const piece of pieces) {
  const [name, id] = piece.split('=');
  const banner = `/*! ${name}: Copyright (c) 2026 Leonxlnx, MIT License (cinetic). Runs on Preact: Copyright (c) 2015-present Jason Miller, MIT License.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */`;
  const result = await build({
    stdin: { contents: `import { ${name} } from ${JSON.stringify(path.resolve(from, `${name}.tsx`))}; import { mounter } from ${JSON.stringify(runtime)}; (window.MotionTurn ??= {})[${JSON.stringify(id)}] = mounter(${name});`, resolveDir: here, loader: 'ts' },
    bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none',
    banner: { js: banner }, jsx: 'transform', tsconfigRaw: '{}', alias: { react: runtime, remotion: runtime },
    define: { 'document.fonts.load': 'loadFace', 'document.fonts.ready': 'facesReady' }, inject: [faces], nodePaths: [path.join(here, 'node_modules')],
  });
  fs.writeFileSync(path.join(out, `${id}.js`), result.outputFiles[0].text);
  console.log(id, result.outputFiles[0].contents.length);
}
