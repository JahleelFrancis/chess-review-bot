'use strict';
// PWA behavior/asset contracts. No npm dependencies or browser mocking.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Freelo Chess manifest has scoped standalone launch and correctly sized icons', () => {
  const manifest = JSON.parse(read('static/manifest.webmanifest'));
  assert.equal(manifest.name, 'Freelo Chess');
  assert.equal(manifest.short_name, 'Freelo');
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#14161b');
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(i => i.sizes === `${size}x${size}`);
    assert(icon, `Missing required ${size}x${size} install icon`);
    assert.equal(icon.type, 'image/png');
    assert.equal(icon.purpose, 'any');
    assert(icon.src.startsWith('/icons/'));
    const bytes = fs.readFileSync(path.join(root, 'static', icon.src.slice(1)));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'PNG signature');
    assert.equal(bytes.readUInt32BE(16), size, 'icon width');
    assert.equal(bytes.readUInt32BE(20), size, 'icon height');
  }
});

test('Android maskable icon is a dedicated valid 512px PNG', () => {
  const manifest = JSON.parse(read('static/manifest.webmanifest'));
  const icon = manifest.icons.find(i => i.purpose === 'maskable');
  assert(icon, 'Missing maskable variant');
  assert.equal(icon.src, '/icons/icon-maskable-512.png');
  const bytes = fs.readFileSync(path.join(root, 'static', icon.src.slice(1)));
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16), 512);
  assert.equal(bytes.readUInt32BE(20), 512);
});

test('Apple install icon is a valid 180px PNG', () => {
  const bytes = fs.readFileSync(path.join(root, 'static/icons/apple-touch-icon.png'));
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16), 180);
  assert.equal(bytes.readUInt32BE(20), 180);
});

test('Website retains normal routes and advertises Freelo Chess installability', () => {
  const html = read('static/index.html');
  assert.match(html, /<title>Freelo Chess<\/title>/);
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="\/icons\/apple-touch-icon\.png"/);
  assert.match(html, /rel="icon" type="image\/svg\+xml" href="\/icons\/freelo-mark\.svg"/);
  assert.match(html, /rel="shortcut icon" href="\/favicon\.ico"/);
  assert.match(html, /class="topbarTitleIcon" src="\/icons\/freelo-mark\.svg"/);
  assert.match(html, /class="phoneLogoIcon" src="\/icons\/freelo-mark\.svg"/);
  assert.match(html, /src="\/pwa\.js"/);
  assert.match(html, /src="\/app\.js"/);
  assert.match(html, /src="\/ui\.js/);
});

test('Backend declares routes before catch-all and mounts PNG icons', () => {
  const python = read('backend/main.py');
  for (const route of ['/manifest.webmanifest', '/sw.js', '/offline.html', '/pwa.js', '/favicon.ico']) {
    assert(python.includes(`@app.get("${route}")`), `Missing ${route} route`);
    assert(python.indexOf(`@app.get("${route}")`) < python.indexOf('@app.get("/{full_path:path}")'));
  }
  assert.match(python, /app\.mount\("\/icons", StaticFiles/);
  assert.match(python, /media_type="application\/manifest\+json"/);
  assert.match(python, /media_type="application\/javascript"/);
});

test('Service worker is online-first and cannot cache personal game data', () => {
  const worker = read('static/sw.js');
  assert.match(worker, /request\.method !== 'GET'/);
  assert.match(worker, /request\.mode !== 'navigate'/);
  assert.match(worker, /url\.origin !== self\.location\.origin/);
  assert.match(worker, /url\.pathname\.startsWith\('\/api\/'\)/);
  assert.match(worker, /fetch\(request\)\.catch/);
  assert.match(worker, /cache\.add\(OFFLINE_URL\)/);
  assert.match(worker, /caches\.match\(OFFLINE_URL\)/);
  assert.doesNotMatch(worker, /cache\.put\(/);
  assert.doesNotMatch(worker, /cache\.addAll\(/);
});

test('Offline page discloses that engine analysis requires connectivity', () => {
  const page = read('static/offline.html');
  assert.match(page, /Freelo Chess/);
  assert.match(page, /internet connection/);
  assert.match(page, /Stockfish server/);
  assert.match(page, /No chess history or analysis is stored offline/);
});

test('Service worker registers only on eligible secure origins', () => {
  const reg = read('static/pwa.js');
  assert.match(reg, /serviceWorker' in navigator/);
  assert.match(reg, /location\.protocol !== 'https:'/);
  assert.match(reg, /location\.hostname !== 'localhost'/);
  assert.match(reg, /location\.hostname !== '127\.0\.0\.1'/);
  assert.match(reg, /register\('\/sw\.js', \{scope: '\/'\}\)/);
});

test('Brand logo SVG is the original user-selected artwork', () => {
  const source = read('static/icons/freelo-mark.svg');
  assert.match(source, /viewBox="0 0 512 512"/);
  assert.match(source, /#4f8cff/);
  assert.match(source, /<clipPath/);
  assert.match(source, /<svg/);
  assert.match(read('scripts/build-pwa-icons.py'), /freelo-mark\.svg/);
});
