const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'images', 'products');

function download(url, file, redirects = 5) {
  return new Promise((resolve) => {
    const mod = url.startsWith('https') ? https : http;
    mod.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && redirects > 0) {
        res.resume();
        const target = new URL(res.headers.location, url).href;
        download(target, file, redirects - 1).then(resolve);
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        resolve({ ok: false, status: res.statusCode });
        return;
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        const isJpeg = buf.length > 1000 && buf.slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
        const isPng = buf.length > 1000 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
        const ok = isJpeg || isPng;
        if (ok) fs.writeFileSync(file, buf);
        resolve({ ok, bytes: buf.length });
      });
    }).on('error', (e) => resolve({ ok: false, error: e.message }));
  });
}

function normalize(url) {
  const m = url.match(/(https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+)/);
  if (m) return m[1] + '?w=800&auto=format&fit=crop&q=60';
  const m2 = url.match(/(https:\/\/images\.pexels\.com\/photos\/\d+\/[^\s?"]+)/);
  if (m2) return m2[1] + '?w=800&auto=compress&cs=tinysrgb&dpr=1';
  return url;
}

(async () => {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const files = fs.readdirSync(DATA_DIR).filter(f => f.startsWith('catalog-') && f.endsWith('.json'));
  if (!files.length) { console.log('No catalog files found in ' + DATA_DIR); return; }

  const all = [];
  for (const f of files) {
    const cat = f.replace('catalog-', '').replace('.json', '');
    const list = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    list.forEach(i => all.push({ ...i, cat }));
  }
  console.log('Total items to download:', all.length);

  let okCount = 0, failCount = 0;
  const failures = [];
  const limit = Math.min(8, all.length);

  async function worker(start) {
    for (let idx = start; idx < all.length; idx += limit) {
      const item = all[idx];
      const dir = path.join(DATA_DIR, item.cat);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, item.slug + '.jpg');
      const url = normalize(item.url);
      const r = await download(url, file);
      if (r.ok) {
        okCount++;
        console.log(`OK  ${item.cat}/${item.slug} (${r.bytes} B)`);
      } else {
        failCount++;
        failures.push({ cat: item.cat, slug: item.slug, url: item.url, error: r.status || r.error });
        console.log(`FAIL ${item.cat}/${item.slug} <- ${item.url} (${r.status || r.error})`);
      }
    }
  }

  await Promise.all(Array.from({ length: limit }, (_, i) => worker(i)));

  console.log('\n==== SUMMARY ====');
  console.log('Downloaded OK:', okCount, '| Failed:', failCount);
  if (failures.length) {
    fs.writeFileSync(path.join(DATA_DIR, 'failures.json'), JSON.stringify(failures, null, 2));
    console.log('Failures logged to images/products/failures.json');
  }
})();
