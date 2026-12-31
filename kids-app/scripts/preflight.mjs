// Offline smoke test: catches the mistakes that crash an app on first launch without needing a phone.
// 1) every relative import resolves to a real file  2) every screen address used in code exists  3) every UI text key exists
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const srcFiles = ['app', 'src'].flatMap((d) => walk(path.join(root, d))).filter((f) => /\.(tsx?|json)$/.test(f));
const code = srcFiles.filter((f) => /\.tsx?$/.test(f));
const problems = [];

// 1. imports
for (const f of code) {
  const text = fs.readFileSync(f, 'utf8');
  for (const m of text.matchAll(/from\s+'(\.[^']*)'/g)) {
    const base = path.resolve(path.dirname(f), m[1]);
    const ok = ['', '.ts', '.tsx', '.json', '/index.ts', '/index.tsx'].some((x) => fs.existsSync(base + x) && fs.statSync(base + x).isFile());
    if (!ok) problems.push(`${path.relative(root, f)}: import '${m[1]}' does not resolve`);
  }
}
// 2. screen addresses
const routeFiles = walk(path.join(root, 'app')).map((f) => path.relative(path.join(root, 'app'), f).replace(/\\/g, '/')).filter((f) => /\.tsx$/.test(f) && !f.startsWith('_'));
const routeRes = routeFiles.map((f) => {
  const r = '/' + f.replace(/\.tsx$/, '').replace(/\/index$/, '').replace(/^index$/, '');
  return new RegExp('^' + r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\[[^\]]+\\\]/g, '[^/]+') + '/?$');
});
for (const f of code) {
  const text = fs.readFileSync(f, 'utf8');
  const found = [...text.matchAll(/(?:router\.(?:push|replace)\(|href=)\s*\{?\s*[`'"](\/[^`'"]*)[`'"]/g)].map((m) => m[1]);
  for (const raw of found) {
    const addr = raw.replace(/\$\{[^}]*\}/g, 'x') || '/';
    if (!routeRes.some((re) => re.test(addr))) problems.push(`${path.relative(root, f)}: no screen for address '${raw}'`);
  }
}
// categories in the library data point at screens too
const lib = JSON.parse(fs.readFileSync(path.join(root, 'src/content/library.json'), 'utf8'));
for (const c of lib.categories) if (c.available && !routeRes.some((re) => re.test(c.route))) problems.push(`library category ${c.id}: no screen for '${c.route}'`);
// 3. text keys
const strings = fs.readFileSync(path.join(root, 'src/i18n/strings.ts'), 'utf8');
const keys = new Set([...strings.matchAll(/^  (\w+): \{/gm)].map((m) => m[1]));
for (const f of code) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bUI\.(\w+)/g)) if (!keys.has(m[1])) problems.push(`${path.relative(root, f)}: UI.${m[1]} has no text`);
}
// both languages present for every key
for (const m of strings.matchAll(/^  (\w+): \{ hi: '([^']*)', en: ["']([^"']*)["'] \}/gm)) if (!m[2].trim() || !m[3].trim()) problems.push(`UI.${m[1]}: empty text`);
// 4. the data the app needs is there
for (const f of ['src/content/pack.json', 'src/content/library.json', 'src/theme/tokens.ts']) if (!fs.existsSync(path.join(root, f))) problems.push(`missing ${f}: run npm run check`);

// 5. Android install settings
const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
const pngSize = (f) => { const b = fs.readFileSync(path.join(root, f)); return b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
for (const f of [app.icon, app.android?.adaptiveIcon?.foregroundImage, app.splash?.image]) {
  if (!f) { problems.push('app.json: icon, adaptive icon or splash image is not set'); continue; }
  const size = fs.existsSync(path.join(root, f)) ? pngSize(f) : null;
  if (!size) problems.push(`app.json: ${f} is missing or not a PNG`); else if (size[0] !== size[1]) problems.push(`${f} must be square, it is ${size[0]}x${size[1]}`);
}
const pkg = app.android?.package ?? '';
if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg)) problems.push(`android package name '${pkg}' is not valid (example: com.yourname.kidsapp)`);
if (!Number.isInteger(app.android?.versionCode) || app.android.versionCode < 1) problems.push('android.versionCode must be a whole number from 1');
if (app.android?.allowBackup !== false) problems.push('android.allowBackup must be false so a child\'s data is not copied to cloud backups');
const warnings = pkg.startsWith('com.example.') ? ['android package is still the placeholder (com.example.kidsapp): fine for testing, change it before any store release'] : [];

console.log(`${code.length} source files, ${routeFiles.length} screens, ${keys.size} text keys checked`);
if (problems.length) { console.log('\nPROBLEMS:\n' + problems.map((p) => ' - ' + p).join('\n')); process.exit(1); }
if (warnings.length) console.log('\nNOTES:\n' + warnings.map((w) => ' - ' + w).join('\n'));
console.log('preflight: no problems found');
