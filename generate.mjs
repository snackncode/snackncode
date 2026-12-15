// Draws the profile cards as animated SVGs (dark and light).
// Run: node generate.mjs   (uses GITHUB_TOKEN to refresh contributions, else data.json)
import fs from 'node:fs';
import * as si from 'simple-icons';

const LOGIN = 'snackncode';
const OUT = 'svg';
const W = 840;

const THEMES = {
  dark: {
    bg: '#0d1117', card: '#0d1117', border: '#30363d', text: '#e6edf3', muted: '#7d8590',
    empty: '#161b22', g: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'], accent: '#39d353',
    tile: '#161b22', mono: '#e6edf3'
  },
  light: {
    bg: '#ffffff', card: '#ffffff', border: '#d0d7de', text: '#1f2328', muted: '#656d76',
    empty: '#ebedf0', g: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'], accent: '#1a7f37',
    tile: '#f6f8fa', mono: '#1f2328'
  }
};

const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r2 = n => Math.round(n * 100) / 100;

function frame(t, h, body, label, labelCmd) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">
<style>
.f{opacity:0;animation:fi .5s ease forwards}
@keyframes fi{to{opacity:1}}
@keyframes pop{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:scale(1)}}
@keyframes drop{0%{opacity:0;transform:translateY(-14px)}100%{opacity:1;transform:translateY(0)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes lit{to{fill:${t.g[4]}}}
@media (prefers-reduced-motion: reduce){*{animation:none!important;opacity:1!important}}
</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" rx="12" fill="${t.card}" stroke="${t.border}"/>
${labelCmd ? `<g font-family="${MONO}" font-size="12"><circle cx="26" cy="27" r="4" fill="${t.accent}"/><text x="38" y="31" fill="${t.text}" font-weight="600">${esc(labelCmd[0])}</text><text x="${38 + labelCmd[0].length * 7.5 + 8}" y="31" fill="${t.muted}">${esc(labelCmd[1])}</text></g>` : ''}
${body}
</svg>
`;
}

// ---------- 5x7 pixel font ----------
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
};

function rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function header(t) {
  const H = 320;
  const portrait = JSON.parse(fs.readFileSync('portrait.json', 'utf8'));
  let body = '';
  // portrait: 40x40, pitch 6
  const px = 28, py = 40, p = 6;
  portrait.forEach((row, y) => row.forEach((v, x) => {
    const d = r2(0.05 + (x + y) * 0.018);
    body += `<rect x="${px + x * p}" y="${py + y * p}" width="5" height="5" rx="1" fill="${t.g[v]}" class="f" style="animation-delay:${d}s"/>`;
  }));
  // name grid: rows "ALI" and "MAHMOOD", random graph, then letters light up
  const nx = 312, ny = 36, q = 11, cols = 43, rowsN = 16;
  const lines = ['ALI', 'MAHMOOD'];
  const on = new Set();
  lines.forEach((word, li) => {
    [...word].forEach((ch, ci) => {
      FONT[ch].forEach((r, ry) => [...r].forEach((b, rx) => {
        if (b === '1') on.add(`${ci * 6 + rx},${li * 9 + ry}`);
      }));
    });
  });
  const rnd = rand(7);
  for (let y = 0; y < rowsN; y++) for (let x = 0; x < cols; x++) {
    const k = `${x},${y}`;
    const isOn = on.has(k);
    const base = isOn ? 1 : (rnd() < 0.05 ? 1 : 0);
    const d = r2(0.2 + x * 0.012 + y * 0.01);
    if (isOn) {
      body += `<rect x="${nx + x * q}" y="${ny + y * q}" width="9" height="9" rx="2" fill="${t.g[base]}" class="f" style="animation:fi .4s ease ${d}s forwards, lit .35s ease ${r2(1.6 + x * 0.025)}s forwards"/>`;
    } else {
      body += `<rect x="${nx + x * q}" y="${ny + y * q}" width="9" height="9" rx="2" fill="${t.g[base]}" class="f" style="animation-delay:${d}s"/>`;
    }
  }
  body += `<g font-family="${SANS}" class="f" style="animation-delay:2.3s">
<text x="${nx}" y="254" font-size="22" font-weight="600" fill="${t.text}">Solutions Architect</text>
<text x="${nx}" y="280" font-size="14" fill="${t.muted}">AI · Cloud · Platforms for aviation fuel, fintech and fleet operations</text>
<text x="${nx}" y="302" font-size="13" fill="${t.muted}" font-family="${MONO}">London, United Kingdom</text>
</g>`;
  return frame(t, H, body, 'Ali Mahmood, Solutions Architect');
}

function about(t) {
  const commits = [
    ['HEAD -> main', 'earned AWS Certified AI Business Strategist, early adopter', 'Dec 2026'],
    ['', 'studying TOGAF 10 for enterprise architecture', 'now'],
    ['', 'writing a weekly architecture breakdown on LinkedIn', 'weekly'],
    ['', 'shipping web and mobile apps with Next.js and React Native', 'ongoing'],
    ['', 'building AI agents and automation for legacy industries', 'ongoing'],
    ['', 'init: solutions architect, aviation fuel, fintech, fleet', '']
  ];
  const hashes = ['a1b2c3d', 'e4f5a6b', '7c8d9e0', 'f1a2b3c', '4d5e6f7', '0a1b2c3'];
  const top = 62, step = 32, H = top + commits.length * step + 14;
  let body = `<line x1="40" y1="${top}" x2="40" y2="${top + (commits.length - 1) * step}" stroke="${t.g[3]}" stroke-width="2" stroke-dasharray="400" stroke-dashoffset="400" style="animation:draw 1.8s ease .2s forwards"/>`;
  commits.forEach(([ref, msg, when], i) => {
    const y = top + i * step, d = r2(0.25 + i * 0.3);
    body += `<g class="f" style="animation-delay:${d}s" font-family="${MONO}" font-size="13">
<rect x="34" y="${y - 6}" width="12" height="12" rx="3" fill="${i === 0 ? t.g[4] : t.g[2]}"/>
<text x="62" y="${y + 4}" fill="#d29922">${hashes[i]}</text>
${ref ? `<text x="128" y="${y + 4}" fill="${t.accent}" font-weight="600">(${ref})</text>` : ''}
<text x="${ref ? 246 : 128}" y="${y + 4}" fill="${t.text}">${esc(msg)}</text>
<text x="${W - 26}" y="${y + 4}" fill="${t.muted}" text-anchor="end">${esc(when)}</text>
</g>`;
  });
  return frame(t, H, body, 'About Ali', ['about', 'git log --oneline --graph']);
}

function stack(t) {
  const dev = (f) => fs.readFileSync(`node_modules/devicon/icons/${f}`, 'utf8');
  const nest = (svg, x, y, s) => svg.replace(/<\?xml[^>]*>/, '').replace(/<svg([^>]*)>/, (m, a) => {
    const vb = (a.match(/viewBox="([^"]+)"/) || [, '0 0 128 128'])[1];
    return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="${vb}">`;
  });
  const items = [
    ['TypeScript', si.siTypescript], ['React', si.siReact], ['Next.js', si.siNextdotjs], ['React Native', si.siReact],
    ['Node.js', si.siNodedotjs], ['Python', si.siPython], ['AWS', 'amazonwebservices/amazonwebservices-original.svg'],
    ['Azure', 'azure/azure-original.svg'], ['Docker', si.siDocker], ['PostgreSQL', si.siPostgresql],
    ['Vercel', si.siVercel], ['GitHub Actions', si.siGithubactions]
  ];
  const cols = 6, tw = 122, th = 92, gx = 10, x0 = 26, y0 = 52;
  let body = '';
  items.forEach(([name, ic], i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const x = x0 + c * (tw + gx), y = y0 + r * (th + gx), d = r2(0.15 + i * 0.09);
    let logo;
    if (typeof ic === 'string') {
      let svg = dev(ic);
      if (name === 'AWS' && t === THEMES.dark) svg = svg.replace(/fill="#252f3e"/gi, 'fill="#ffffff"');
      logo = nest(svg, x + tw / 2 - 17, y + 14, 34);
    } else {
      let hex = '#' + ic.hex;
      if (['000000', '1C2024'].includes(ic.hex)) hex = t.text;
      logo = `<svg x="${x + tw / 2 - 16}" y="${y + 15}" width="32" height="32" viewBox="0 0 24 24"><path d="${ic.path}" fill="${hex}"/></svg>`;
    }
    body += `<g style="transform-origin:${x + tw / 2}px ${y + th / 2}px;opacity:0;animation:pop .45s cubic-bezier(.2,.9,.3,1.2) ${d}s forwards">
<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" fill="${t.tile}" stroke="${t.border}"/>
${logo}
<text x="${x + tw / 2}" y="${y + 74}" text-anchor="middle" font-family="${SANS}" font-size="12" fill="${t.muted}">${esc(name)}</text>
</g>`;
  });
  const H = y0 + 2 * th + gx + 22;
  return frame(t, H, body, 'Tech stack', ['stack', 'ls ~/tools']);
}

function activity(t, cal) {
  const days = cal.days; // [{date,count}]
  const total = days.reduce((s, d) => s + d.count, 0);
  // streaks
  let best = 0, bestEnd = -1, cur = 0;
  days.forEach((d, i) => { if (d.count > 0) { cur++; if (cur > best) { best = cur; bestEnd = i; } } else cur = 0; });
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].count > 0) current++; else if (i === days.length - 1) continue; else break; }
  const busiest = days.reduce((a, d) => d.count > a.count ? d : a, days[0]);
  const bestStart = bestEnd - best + 1;
  // levels by quartiles of non-zero
  const nz = days.map(d => d.count).filter(c => c > 0).sort((a, b) => a - b);
  const qv = k => nz[Math.floor((nz.length - 1) * k)] || 1;
  const cuts = [qv(0.25), qv(0.5), qv(0.75)];
  const lvl = c => c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4;
  const first = new Date(days[0].date + 'T00:00:00Z');
  const off = first.getUTCDay();
  const q = 14, x0 = 46, y0 = 132;
  let body = '';
  // stats row
  const fmt = n => n.toLocaleString('en-GB');
  const stats = [[fmt(total), 'contributions, last 12 months'], [`${best} days`, 'longest streak'], [`${current} days`, 'current streak'], [fmt(busiest.count), 'on the busiest day']];
  stats.forEach(([v, l], i) => {
    const x = 26 + i * 200;
    body += `<g class="f" style="animation-delay:${r2(0.1 + i * 0.12)}s"><text x="${x}" y="84" font-family="${SANS}" font-size="26" font-weight="700" fill="${t.text}">${v}</text><text x="${x}" y="104" font-family="${SANS}" font-size="12" fill="${t.muted}">${l}</text></g>`;
  });
  const months = [];
  days.forEach((d, i) => {
    const idx = i + off, wk = Math.floor(idx / 7), dow = idx % 7;
    const x = x0 + wk * q, y = y0 + dow * q;
    const dt = new Date(d.date + 'T00:00:00Z');
    if (dt.getUTCDate() <= 7 && dow === 0) months.push([x, dt.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })]);
    const inBest = i >= bestStart && i <= bestEnd;
    const del = r2(0.3 + wk * 0.022);
    const fill = t.g[lvl(d.count)];
    if (inBest) {
      body += `<rect x="${x}" y="${y}" width="11" height="11" rx="2" fill="${fill}" stroke="${t.accent}" stroke-width="0" class="f" style="animation:fi .3s ease ${del}s forwards"><animate attributeName="stroke-width" from="0" to="1.5" begin="${r2(1.8 + (i - bestStart) * 0.08)}s" dur=".3s" fill="freeze"/></rect>`;
    } else {
      body += `<rect x="${x}" y="${y}" width="11" height="11" rx="2" fill="${fill}" class="f" style="animation-delay:${del}s"/>`;
    }
  });
  months.forEach(([x, m]) => { body += `<text x="${x}" y="${y0 - 8}" font-family="${SANS}" font-size="10" fill="${t.muted}">${m}</text>`; });
  ['Mon', 'Wed', 'Fri'].forEach((dname, i) => { body += `<text x="${x0 - 8}" y="${y0 + (1 + i * 2) * q + 9}" text-anchor="end" font-family="${SANS}" font-size="10" fill="${t.muted}">${dname}</text>`; });
  const lx = W - 26 - 5 * q - 70, ly = y0 + 7 * q + 18;
  body += `<text x="${lx - 6}" y="${ly + 9}" text-anchor="end" font-family="${SANS}" font-size="10" fill="${t.muted}">Less</text>`;
  t.g.forEach((c, i) => { body += `<rect x="${lx + i * q}" y="${ly}" width="11" height="11" rx="2" fill="${c}"/>`; });
  body += `<text x="${lx + 5 * q + 4}" y="${ly + 9}" font-family="${SANS}" font-size="10" fill="${t.muted}">More</text>`;
  body += `<text x="26" y="${ly + 9}" font-family="${SANS}" font-size="10" fill="${t.muted}">Outlined squares: longest streak. Updated ${esc(cal.updated)}</text>`;
  const H = ly + 30;
  return frame(t, H, body, `${total} contributions in the last 12 months`, ['activity', 'git shortlog --since="1 year"']);
}

function footer(t) {
  const H = 96;
  let body = `<g font-family="${MONO}" font-size="13">
<text x="26" y="36" fill="${t.accent}">$</text><text x="42" y="36" fill="${t.text}">git push origin main</text>`;
  for (let i = 0; i < 40; i++) {
    body += `<rect x="${26 + i * 12}" y="50" width="10" height="10" rx="2" fill="${t.g[0]}"/><rect x="${26 + i * 12}" y="50" width="10" height="10" rx="2" fill="${t.g[1 + (i % 4)]}" class="f" style="animation:fi .15s ease ${r2(0.4 + i * 0.04)}s forwards"/>`;
  }
  body += `<text x="${26 + 40 * 12 + 10}" y="59" fill="${t.muted}" class="f" style="animation-delay:2.1s">100%</text>
<text x="26" y="82" fill="${t.muted}" class="f" style="animation-delay:2.3s">Everything up-to-date</text></g>`;
  return frame(t, H, body, 'Everything up-to-date');
}

function button(t, label, icon) {
  const w = 200, h = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="10" fill="${t.tile}" stroke="${t.border}"/>
${icon}
<text x="48" y="27" font-family="${SANS}" font-size="14" font-weight="600" fill="${t.text}">${esc(label)}</text>
</svg>
`;
}

async function loadCalendar() {
  // Same calendar the public profile shows (includes private contributions as counts).
  try {
    const r = await fetch(`https://github.com/users/${LOGIN}/contributions`, { headers: { 'User-Agent': 'profile-cards' } });
    const html = await r.text();
    const tips = {};
    for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips[m[1]] = m[2];
    const days = [];
    for (const m of html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*>/g)) {
      const t = tips[m[2]] || '';
      const c = t.match(/^(\d[\d,]*|No) contribution/);
      days.push({ date: m[1], count: c ? (c[1] === 'No' ? 0 : +c[1].replace(/,/g, '')) : 0 });
    }
    if (days.length < 300) throw new Error('calendar parse found ' + days.length + ' days');
    days.sort((a, b) => a.date < b.date ? -1 : 1);
    const cal = { updated: new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/London' }), days };
    fs.writeFileSync('data.json', JSON.stringify(cal));
    return cal;
  } catch (e) {
    console.error('Calendar fetch failed, using data.json:', e.message);
    return JSON.parse(fs.readFileSync('data.json', 'utf8'));
  }
}

const cal = await loadCalendar();
for (const [name, t] of Object.entries(THEMES)) {
  fs.mkdirSync(`${OUT}/${name}`, { recursive: true });
  const w = (f, s) => fs.writeFileSync(`${OUT}/${name}/${f}`, s);
  w('header.svg', header(t));
  w('about.svg', about(t));
  w('stack.svg', stack(t));
  w('activity.svg', activity(t, cal));
  w('footer.svg', footer(t));
  const li = si.siLinkedin ? `<svg x="16" y="12" width="20" height="20" viewBox="0 0 24 24"><path d="${si.siLinkedin.path}" fill="#0A66C2"/></svg>` :
    `<svg x="16" y="12" width="20" height="20" viewBox="0 0 128 128">${fs.readFileSync('node_modules/devicon/icons/linkedin/linkedin-original.svg', 'utf8').replace(/<\?xml[^>]*>/, '').replace(/<\/?svg[^>]*>/g, '')}</svg>`;
  w('btn-linkedin.svg', button(t, 'LinkedIn', li));
  w('btn-web.svg', button(t, 'imalimahmood.com', `<g transform="translate(16 12)" fill="none" stroke="${t.accent}" stroke-width="1.8"><circle cx="10" cy="10" r="9"/><path d="M1 10h18M10 1c3 3 3 15 0 18M10 1c-3 3-3 15 0 18"/></g>`));
}
console.log('done', cal.days.length, 'days');
