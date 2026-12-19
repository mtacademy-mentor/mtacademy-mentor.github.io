// Offline maintenance only. Run from the repository root. No library needed for check.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const path = require('node:path');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const widths = [640, 960];
const html = fs.readFileSync('index.html', 'utf8');
const [command, file, achievement, review, ar, en] = process.argv.slice(2);
const check = command === 'check';
assert(check || ['preview', 'insert'].includes(command),
  'Use check, or preview|insert FILE ACHIEVEMENT_POSITION REVIEW_POSITION AR_DESCRIPTION EN_DESCRIPTION. Use - to skip a gallery.');
const input = check ? null : fs.readFileSync(file);
const source = input && sha(input);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const sizes = '(max-width: 480px) calc(90vw - 53px), (max-width: 768px) calc(40vw - 12px), (max-width: 1440px) calc(30vw - 43px), 389px';
const changes = new Map();
const images = 'assets/images/';
let next = html;

function readImage(filename, width) {
  const b = fs.readFileSync(filename);
  assert.equal(b.toString('ascii', 8, 16), 'WEBPVP8 ', filename);
  assert.equal(b.readUInt16LE(26) & 16383, width, filename);
  assert.equal(b.readUInt16LE(28) & 16383, width * 1.25, filename);
  return b;
}

function gallery(name, position) {
  const folders = widths.map(width => images + name + '-' + width);
  const block = new RegExp('<!-- '+ name +' start -->([\\s\\S]*?)<!-- '+ name +' end -->');
  const match = html.match(block);
  assert(match, name + ' markers missing');
  const rows = match[1].trim().split('\n').map(s => s.trim());
  const items = rows.map(row => ({
    attrs: row.match(/ data-source="[a-f0-9]{64}" data-alt-ar="[^"]+" data-alt-en="[^"]+"/)?.[0] || ''
  }));
  const files = folders.map((folder, i) => {
    assert(fs.readdirSync(images).includes(path.basename(folder)), 'Directory case mismatch');
    const names = fs.readdirSync(folder).filter(n => /\.webp$/i.test(n));
    assert.equal(names.length, items.length, folder);
    const bytes = items.map((_, j) => {
      const f = (j + 1) + '.webp';
      assert(names.includes(f), 'Missing ' + folder + '/' + f);
      return readImage(folder + '/' + f, widths[i]);
    });
    assert.equal(new Set(bytes.map(sha)).size, bytes.length, 'Duplicate content in ' + folder);
    return bytes;
  });
  function markup({attrs}, index) {
    const n = index + 1;
    const urls = folders.map((folder, i) => folder + '/' + n + '.webp?v=' + sha(files[i][index]).slice(0, 12));
    const alt = attrs.match(/data-alt-ar="([^"]+)"/)?.[1] || (name === 'reviews' ? 'تقييم متدرب ' : 'إنجاز متدرب ') + n;
    return `<div class="review-slide"><a href="${urls[1]}"><img src="${urls[0]}" srcset="${urls[0]} 640w, ${urls[1]} 960w" sizes="${sizes}" width="640" height="800" loading="lazy" decoding="async" alt="${alt}"${attrs}></a></div>`;
  }
  assert.deepEqual(rows, items.map(markup), name + ' markup differs from numbered files');
  if (check || position === '-') return console.log(name, items.length, 'paired slides OK');
  const at = Number(position) - 1;
  assert(Number.isInteger(at) && at >= 0 && at <= items.length, 'Invalid ' + name + ' position');
  const existing = items.findIndex(x => x.attrs.includes(source));
  if (existing !== -1) {
    assert.equal(existing, at, name + ' already contains this source elsewhere');
    return console.log(name, 'already inserted at', position);
  }
  assert(ar?.trim() && en?.trim() && !/[\r\n]/.test(ar + en), 'Provide two single-line descriptions');
  const attrs = ` data-source="${source}" data-alt-ar="${escape(ar)}" data-alt-en="${escape(en)}"`;
  items.splice(at, 0, {attrs});
  folders.forEach((folder, i) => {
    const bytes = files[i];
    assert(!bytes.some(b => sha(b) === sha(encoded[i])), 'Already present in ' + folder);
    bytes.splice(at, 0, encoded[i]);
    for (let j = bytes.length - 1; j >= at; j--) changes.set(folder + '/' + (j + 1) + '.webp', bytes[j]);
  });
  next = next.replace(match[0], () => '<!-- '+ name +' start -->\n        ' + items.map(markup).join('\n        ') + '\n        <!-- '+ name +' end -->');
  console.log(name, 'insert at', position, 'new total', items.length);
}

let encoded;
async function main() {
  if (!check) {
    const sharp = require('sharp');
    encoded = await Promise.all(widths.map(width => sharp(input).rotate()
      .resize(width, width * 1.25, {fit: 'contain', background: '#1a1a1a'})
      .flatten({background: '#1a1a1a'}).webp({quality: 89, effort: 5, smartSubsample: true}).toBuffer()));
  }
  gallery('Achievements', achievement);
  gallery('reviews', review);
  if (command !== 'insert' || !changes.size) return;
  changes.set('index.html', Buffer.from(next));
  const stage = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'gallery-'));
  console.log('Backup and proposed output:', stage);
  for (const [target, bytes] of changes) {
    for (const dir of ['old','new']) fs.mkdirSync(path.dirname(path.join(stage,dir,target)), {recursive:true});
    if (fs.existsSync(target)) fs.copyFileSync(target, path.join(stage,'old',target));
    fs.writeFileSync(path.join(stage,'new',target), bytes);
  }
  for (const target of changes.keys()) fs.copyFileSync(path.join(stage,'new',target),target);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
