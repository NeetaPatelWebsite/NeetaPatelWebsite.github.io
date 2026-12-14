// Makes the site's icons from _originals/logo-512.png (the logo as black strokes on transparent).
// White logo on black, so the icons show on light and dark tab bars and on phone home screens.
// Needs Node 22+ and Google Chrome (drawn with Chrome's canvas, run headless).
//
// usage, from the repository's top folder:
//   node _tools/make-icons.mjs [preview.png]
// writes favicon.ico, favicon-16x16/32x32/96x96.png, apple-touch-icon.png,
// android-chrome-192x192/512x512.png and maskable-512x512.png, and optionally a preview sheet.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [previewPath] = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), 'make-icons-'));
let chrome;
// Close Chrome and delete its profile however the script ends.
process.on('exit', () => {
	try { if (chrome && chrome.pid) process.kill(chrome.pid, 'SIGKILL'); } catch {}
	try { spawnSync('pkill', ['-9', '-f', `user-data-dir=${profile}`]); } catch {}
	try { rmSync(profile, { recursive: true, force: true }); } catch {}
});
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));

chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
	'--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
	'--no-first-run', '--no-default-browser-check', 'about:blank'
], { stdio: 'ignore' });
const portFile = join(profile, 'DevToolsActivePort');
let port, path;
for (let i = 0; i < 200 && !path; i++) {
	await new Promise(r => setTimeout(r, 100));
	if (existsSync(portFile)) [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
}
if (!path) { console.error('Chrome did not start'); process.exit(1); }
const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => {
	const m = JSON.parse(e.data);
	if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
});
const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

const logo = 'data:image/png;base64,' + readFileSync('_originals/logo-512.png').toString('base64');

// Runs in the page. Returns { name: PNG data URL }.
const pageFn = async (logoURL, wantPreview) => {
	const img = new Image(); img.src = logoURL; await img.decode();
	const M = img.width;
	const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

	// The logo in white. part 'n' keeps only the letter (the ring is too fine to read below 96px); 'all' keeps the ring.
	const white = part => {
		const c = canvas(M), x = c.getContext('2d');
		if (part === 'n') { x.beginPath(); x.arc(M / 2, M / 2, M * 0.405, 0, 7); x.clip(); }
		x.drawImage(img, 0, 0);
		x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, M, M);
		return c;
	};
	// Thicken the strokes by r pixels of the 512px logo, so they survive being shrunk.
	const thicken = (src, r) => {
		if (!r) return src;
		const c = canvas(M), x = c.getContext('2d');
		for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r) x.drawImage(src, dx, dy);
		return c;
	};
	const bbox = src => {
		const d = src.getContext('2d').getImageData(0, 0, M, M).data;
		let x0 = M, y0 = M, x1 = 0, y1 = 0;
		for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (d[(y * M + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
		return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
	};
	// Shrink by halving repeatedly, which keeps thin lines smoother than one big step.
	const shrink = (src, sx, sy, sw, sh, w, h) => {
		let c = canvas(sw, sh); c.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
		while (c.width / 2 > w && c.height / 2 > h) {
			const n = canvas(Math.ceil(c.width / 2), Math.ceil(c.height / 2)), x = n.getContext('2d');
			x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n;
		}
		const out = canvas(w, h), x = out.getContext('2d');
		x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
		return out;
	};
	// One icon: bg 'disc' (black circle, see-through corners) or 'square' (solid black);
	// the logo fills `fill` of the width, thickened by r.
	const icon = (size, bg, part, fill, r) => {
		const src = thicken(white(part), r);
		const b = part === 'n' ? bbox(src) : { x0: 0, y0: 0, w: M, h: M };
		const s = Math.max(b.w, b.h), cx = b.x0 + b.w / 2, cy = b.y0 + b.h / 2;
		// Same odd/even as the icon, so the logo sits on whole pixels (half a pixel off blurs small sizes).
		const L = size - 2 * Math.round((size - size * fill) / 2);
		const logoC = shrink(src, cx - s / 2, cy - s / 2, s, s, L, L);
		const c = canvas(size), x = c.getContext('2d');
		x.fillStyle = '#000';
		if (bg === 'disc') { x.beginPath(); x.arc(size / 2, size / 2, size / 2, 0, 7); x.fill(); } else x.fillRect(0, 0, size, size);
		x.drawImage(logoC, (size - L) / 2, (size - L) / 2);
		return c;
	};

	const out = {
		'favicon-16x16': icon(16, 'disc', 'n', 0.78, 9),
		'favicon-32x32': icon(32, 'disc', 'n', 0.70, 10),
		'favicon-48x48': icon(48, 'disc', 'n', 0.66, 8),   // only inside favicon.ico
		'favicon-96x96': icon(96, 'disc', 'all', 0.90, 4),
		'apple-touch-icon': icon(180, 'square', 'all', 0.74, 3),       // iPhone rounds the corners itself
		'android-chrome-192x192': icon(192, 'disc', 'all', 0.90, 3),
		'android-chrome-512x512': icon(512, 'disc', 'all', 0.90, 3),
		'maskable-512x512': icon(512, 'square', 'all', 0.66, 3),       // Android crops to its own shape
	};

	if (wantPreview) {
		// Every icon on light and dark backgrounds; the 16 and 32px ones also enlarged.
		const sheet = canvas(1400, 380), sx = sheet.getContext('2d');
		[['#f1f3f4', '#202124', 'light tab bar'], ['#202124', '#e8eaed', 'dark tab bar']].forEach(([bgc, fg, label], i) => {
			const y0 = i * 190;
			sx.fillStyle = bgc; sx.fillRect(0, y0, 1400, 190); sx.fillStyle = fg; sx.font = '14px sans-serif'; sx.fillText(label, 10, y0 + 20);
			let x = 10;
			for (const n of ['favicon-16x16', 'favicon-32x32', 'favicon-48x48', 'favicon-96x96']) { sx.drawImage(out[n], x, y0 + 30); x += out[n].width + 16; }
			sx.imageSmoothingEnabled = false;
			sx.drawImage(out['favicon-16x16'], x, y0 + 30, 144, 144); x += 160;
			sx.drawImage(out['favicon-32x32'], x, y0 + 30, 144, 144); x += 160;
			sx.imageSmoothingEnabled = true;
			for (const n of ['apple-touch-icon', 'android-chrome-192x192', 'maskable-512x512']) { sx.drawImage(out[n], x, y0 + 20, 150, 150); x += 170; }
		});
		out._preview = sheet;
	}
	return Object.fromEntries(Object.entries(out).map(([k, c]) => [k, c.toDataURL('image/png')]));
};

const r = await send('Runtime.evaluate', { expression: `(${pageFn})(${JSON.stringify(logo)}, ${!!previewPath})`, awaitPromise: true, returnByValue: true }, sessionId);
if (r.exceptionDetails) { console.error(JSON.stringify(r.exceptionDetails).slice(0, 1500)); process.exit(1); }
const png = Object.fromEntries(Object.entries(r.result.value).map(([k, url]) => [k, Buffer.from(url.split(',')[1], 'base64')]));

for (const [name, buf] of Object.entries(png)) {
	if (name === 'favicon-48x48' || name === '_preview') continue;
	writeFileSync(name + '.png', buf); console.log(name + '.png');
}
if (previewPath) { writeFileSync(previewPath, png._preview); console.log(previewPath); }

// favicon.ico: the 16, 32 and 48px PNGs in one file.
const imgs = [[16, png['favicon-16x16']], [32, png['favicon-32x32']], [48, png['favicon-48x48']]];
const head = Buffer.alloc(6 + 16 * imgs.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let offset = head.length;
imgs.forEach(([s, buf], i) => {
	const e = 6 + 16 * i;
	head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
	head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(offset, e + 12);
	offset += buf.length;
});
writeFileSync('favicon.ico', Buffer.concat([head, ...imgs.map(([, b]) => b)]));
console.log('favicon.ico');
process.exit(0);
