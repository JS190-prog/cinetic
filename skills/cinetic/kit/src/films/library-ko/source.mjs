// One piece of the library as one self-contained .tsx: its own file plus only the helpers it reaches (with their
// comments), so it can be used without the kit. Run inside a film project:
//   node src/films/library-ko/source.mjs <out folder> <Name> [Name ...]
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const [out, ...names] = process.argv.slice(2);
if (!names.length) throw new Error('usage: node src/films/library-ko/source.mjs <out folder> <Name> [Name ...]');
const LIB = path.resolve('src/kit/library');
const parsed = new Map();

/** A file's top-level declarations (name -> statement text) and its imports (local name -> where it comes from). */
function parse(file) {
  if (parsed.has(file)) return parsed.get(file);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const decls = new Map();
  const imports = new Map();
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st)) {
      const from = st.moduleSpecifier.text;
      const clause = st.importClause;
      if (clause?.name) imports.set(clause.name.text, { from, name: 'default' });
      const named = clause?.namedBindings;
      if (named && ts.isNamedImports(named)) for (const e of named.elements) imports.set(e.name.text, { from, name: (e.propertyName ?? e.name).text, type: clause.isTypeOnly || e.isTypeOnly });
      if (named && ts.isNamespaceImport(named)) throw new Error(`${file}: namespace import`);
      continue;
    }
    const ids = ts.isVariableStatement(st) ? st.declarationList.declarations.map((d) => d.name.getText(sf)) : st.name ? [st.name.text] : [];
    for (const id of ids) decls.set(id, st);
  }
  const info = { file, text, sf, decls, imports };
  parsed.set(file, info);
  return info;
}
const resolve = (file, spec) => ['.tsx', '.ts', '/index.ts', '/index.tsx'].map((x) => path.resolve(path.dirname(file), spec) + x).find((p) => fs.existsSync(p));

function bundle(name) {
  const entry = ['turns', 'type', 'fx', 'camera', 'ui', 'objects', 'hosts', 'grounds', 'designs'].map((d) => path.join(LIB, d, `${name}.tsx`)).find((p) => fs.existsSync(p));
  if (!entry) throw new Error(`no piece named ${name}`);
  const external = new Map(); // module -> Map(name -> isType)
  const owner = new Map(); // declared name -> file, to refuse two different helpers of one name
  const seen = new Set();
  const order = [];
  const visit = (file, st) => {
    if (seen.has(st)) return;
    seen.add(st);
    const info = parse(file);
    const walk = (n) => {
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        const label = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isJsxAttribute(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n);
        if (!label) use(file, n.text, info);
      }
      ts.forEachChild(n, walk);
    };
    ts.forEachChild(st, walk);
    order.push({ file, st, info });
    for (const d of ts.isVariableStatement(st) ? st.declarationList.declarations.map((x) => x.name.getText(info.sf)) : st.name ? [st.name.text] : []) {
      if (owner.has(d) && owner.get(d) !== file) throw new Error(`${name}: two helpers named ${d}`);
      owner.set(d, file);
    }
  };
  const use = (file, id, info) => {
    const st = info.decls.get(id);
    if (st) return visit(file, st);
    const im = info.imports.get(id);
    if (!im) return;
    if (!im.from.startsWith('.')) {
      const m = external.get(im.from) ?? external.set(im.from, new Map()).get(im.from);
      const key = im.name === 'default' ? `default ${id}` : im.name === id ? id : `${im.name} as ${id}`;
      m.set(key, (m.get(key) ?? true) && !!im.type);
      return;
    }
    if (im.name !== id) throw new Error(`${name}: renamed import ${im.name} as ${id}`);
    const target = resolve(file, im.from);
    const there = parse(target);
    if (there.decls.has(id)) return visit(target, there.decls.get(id));
    throw new Error(`${name}: ${id} is not declared in ${target}`);
  };
  const main = parse(entry);
  for (const st of main.sf.statements) if (!ts.isImportDeclaration(st)) visit(entry, st);
  // the head comment of the piece's own file: what it is and its measured numbers (not its paths inside the kit)
  const head = (ts.getLeadingCommentRanges(main.text, 0) ?? []).map((c) => main.text.slice(c.pos, c.end)).filter((l) => !/^\/\/ (Catalogue|Props|See):/i.test(l));
  const lines = [...external].map(([mod, m]) => {
    const def = [...m.keys()].find((k) => k.startsWith('default '));
    const named = [...m].filter(([k]) => !k.startsWith('default ')).map(([k, type]) => (type ? `type ${k}` : k)).sort();
    return `import ${[def?.slice(8), named.length ? `{ ${named.join(', ')} }` : ''].filter(Boolean).join(', ')} from '${mod}';`;
  });
  if (!lines.some((l) => l.startsWith('import React'))) lines.unshift("import React from 'react';");
  const body = order.map(({ file, st, info }) => {
    let t = info.text.slice(st.getFullStart(), st.end).trim();
    if (file !== entry) t = t.replace(/^export (?=(const|function|type|interface)\b)/m, '');
    return t;
  });
  return `${head.join('\n')}\n// Copyright (c) 2026 Leonxlnx, MIT License. One file: the piece and the helpers it uses.\n${lines.join('\n')}\n\n${body.join('\n\n')}\n`;
}

fs.mkdirSync(out, { recursive: true });
for (const n of names) {
  const src = bundle(n);
  fs.writeFileSync(path.join(out, `${n}.tsx`), src);
  console.log(n, Buffer.byteLength(src));
}
