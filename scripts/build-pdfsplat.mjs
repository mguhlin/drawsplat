import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const deckRoot = resolve(root, 'solutions/pdfsplat/webdeck');
const framework = { version: 5, css: await readFile(resolve(deckRoot, 'deck-framework.css'), 'utf8'), js: await readFile(resolve(deckRoot, 'deck-framework.js'), 'utf8') };
await writeFile(resolve(root, 'solutions/pdfsplat/src/webdeck-runtime.js'), '// Generated from ../webdeck/deck-framework.* (WebDeck v5, MIT).\nexport const framework = ' + JSON.stringify(framework) + ';\n');
const require = createRequire(resolve(root, 'solutions/pdfsplat/package.json'));
const { build } = await import(pathToFileURL(require.resolve('rolldown')).href);
await build({
  input: resolve(root, 'solutions/pdfsplat/src/app.js'),
  plugins: [{ name: 'local-versioned-imports', resolveId(source, importer) {
    if (source.startsWith('.') && source.includes('?')) return resolve(dirname(importer), source.split('?')[0]);
  } }],
  output: { file: resolve(root, 'solutions/pdfsplat/app.bundle.js'), format: 'iife', minify: true },
});

// Keep the bootstrap, adapted app bundle and security worker versions paired.
const digest=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12);
const boot=resolve(root,'solutions/pdfsplat/src/boot.js');
const bundled=await readFile(resolve(root,'solutions/pdfsplat/app.bundle.js'));
const bootText=(await readFile(boot,'utf8')).replace(/app\.bundle\.js\?v=[A-Za-z0-9_-]+/g,'app.bundle.js?v='+digest(bundled));
await writeFile(boot,bootText);
const html=resolve(root,'solutions/pdfsplat/index.html');
await writeFile(html,(await readFile(html,'utf8')).replace(/src\/boot\.js\?v=[A-Za-z0-9_-]+/g,'src/boot.js?v='+digest(Buffer.from(bootText))));
