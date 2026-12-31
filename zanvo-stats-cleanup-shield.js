(function () {
'use strict';
if (window.ZanvoStatsShield) return;

const ME = 'zanvo_stats_shield_v81', ARENA = 'zanvo_srs_arena_v80';
const KEYS = ['zanvo_unified_v61', 'zanvo_v64_gamify', 'zanvo_theme_v70', 'zanvo_a1_engine_v78', 'zanvo_onboarding_v75', ARENA];
const PROTECT = '#zanvo-a2-top-quiz,#settings-modal,#view-roadmap,#view-srs,#view-stats,#a1-lessons-list,nav,[id*=onboard],[role=dialog],#zv80-toast';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const day = (back) => { const d = new Date(); d.setDate(d.getDate() - (back || 0)); return d.toLocaleDateString('en-CA'); };
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const json = k => { try { return JSON.parse(get(k)); } catch (e) { return null; } };
const looksJSON = s => /^\s*[[{]/.test(s);

let S = Object.assign({ v: 1, hist: {}, skills: {}, quizMistakes: [], snapshot: null }, json(ME));
let root, msg = '', report = null, backup = '', plan = null, timer = 0, queued = 0;
function save() { try { localStorage.setItem(ME, JSON.stringify(S)); return true; } catch (e) { msg = 'پاشەکەوتکردن سەرکەوتوو نەبوو (بیرگە پڕە؟)'; return false; } }

/* ---------- Cleanup engine ---------- */
function clean(node, path, out) {
  if (Array.isArray(node)) {
    const seen = new Set(), ids = new Map();
    return node.reduce((kept, item) => {
      if (item === null || (isObj(item) && !Object.keys(item).length)) { out.fix.push(path + ': بابەتی بەتاڵ'); return kept; }
      if (isObj(item) && item.id != null) {
        const sig = JSON.stringify(item);
        if (seen.has(sig)) { out.fix.push(`${path}: دووبارەی id=${item.id}`); return kept; }
        if (ids.has(item.id)) out.warn.push(`${path}: id=${item.id} دووجار بە ناوەڕۆکی جیاواز (دەستکاری نەکرا)`);
        seen.add(sig); ids.set(item.id, 1);
      }
      kept.push(clean(item, path, out)); return kept;
    }, []);
  }
  if (isObj(node)) Object.keys(node).forEach(k => { node[k] = clean(node[k], path + '.' + k, out); });
  return node;
}
function scan() {
  const out = { fix: [], warn: [], changes: {} };
  KEYS.forEach(k => {
    const raw = get(k); if (raw === null) return;
    if (/^(undefined|NaN|\[object Object\])$/.test(raw)) { out.changes[k] = null; out.fix.push(k + ': بەهای تێکچوو'); return; }
    let data;
    try { data = JSON.parse(raw); } catch (e) {
      if (looksJSON(raw)) { out.changes[k] = null; out.fix.push(k + ': JSON تێکچووە، دەسڕدرێتەوە (وێنەیەکی دەپارێزرێت)'); }
      return; /* plain strings such as a theme name are valid */
    }
    const before = JSON.stringify(data), n = out.fix.length;
    /* arrays of primitives are left alone: repeats there can be real history */
    data = clean(data, k, out);
    if (k === ARENA && isObj(data)) {
      Object.entries(isObj(data.srs) ? data.srs : {}).forEach(([id, r]) => {
        if (!isObj(r) || !Number.isFinite(r.due) || !Number.isFinite(r.ef)) { delete data.srs[id]; out.fix.push('SRS: تۆماری تێکچوو ' + id); }
      });
      if (Array.isArray(data.mistakes)) {
        const m = [...new Set(data.mistakes.filter(x => typeof x === 'string' && x))];
        if (m.length !== data.mistakes.length) { out.fix.push('Arena: هەڵەی دووبارە یان بەتاڵ'); data.mistakes = m; }
      }
    }
    if (out.fix.length > n && JSON.stringify(data) !== before) out.changes[k] = JSON.stringify(data);
  });
  staleNodes().forEach(el => out.fix.push('DOM: شاردنەوەی ' + (el.id || el.className)));
  return out;
}
function staleNodes() {
  const targets = [$('#a1-lessons-list'), $('nav,.bottom-nav,#bottom-nav')].filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.height);
  if (!targets.length) return [];
  return [...document.querySelectorAll('[class*=banner],[class*=overlay],[class*=promo],[id*=banner],[id*=overlay],[id*=promo]')].filter(el => {
    if (el.closest(PROTECT) || el.querySelector(PROTECT + ',button,input,a')) return false; /* anything interactive is kept */
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (cs.display === 'none' || !/fixed|absolute/.test(cs.position) || !r.height) return false;
    return targets.some(t => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top);
  });
}
function snapshot() {
  const data = {}; KEYS.forEach(k => { const v = get(k); if (v !== null) data[k] = v; });
  S.snapshot = { at: new Date().toISOString(), data };
  return save();
}
function apply(changes) {
  Object.entries(changes).forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
}
/* other modules hold old state in memory and would write it back, so reload */
function reload() { setTimeout(() => location.reload(), 900); }
function repair() {
  const r = scan();
  if (!r.fix.length) { msg = 'هیچ شتێک پێویستی بە چاککردن نییە ✓'; return r; }
  if (!snapshot()) { msg = 'وێنەی پاراستن نەکرا، بۆیە هیچ نەگۆڕدرا'; return r; }
  staleNodes().forEach(el => { el.hidden = true; el.style.setProperty('display', 'none', 'important'); });
  try { apply(r.changes); msg = `${r.fix.length} کێشە چاککرا ✓`; if (Object.keys(r.changes).length) reload(); }
  catch (e) { msg = 'نووسین سەرکەوتوو نەبوو؛ «گەڕاندنەوە» بکە'; }
  return r;
}

/* ---------- Backup ---------- */
function validate(text) {
  let b; try { b = JSON.parse(text); } catch (e) { return { error: 'JSON نادروستە' }; }
  if (!isObj(b) || b.format !== 'zanvo-backup' || !isObj(b.data)) return { error: 'ئەمە فایلی پاشەکەوتی Zanvo نییە' };
  const e = Object.entries(b.data);
  const bad = e.find(([k, v]) => !KEYS.includes(k) || typeof v !== 'string' || (looksJSON(v) && (() => { try { JSON.parse(v); return false; } catch (x) { return true; } })()));
  return bad || !e.length ? { error: 'کلیل یان بەهای نەناسراو: ' + (bad ? bad[0] : 'بەتاڵ') } : { data: b.data };
}
function exportBackup() {
  const data = {}; KEYS.forEach(k => { const v = get(k); if (v !== null) data[k] = v; });
  backup = JSON.stringify({ format: 'zanvo-backup', at: new Date().toISOString(), data });
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backup], { type: 'application/json' }));
    a.download = `zanvo-backup-${day()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } catch (e) {}
  msg = 'ئەگەر فایلەکە دانەبەزی، دەقی خوارەوە کۆپی بکە';
}

/* ---------- Analytics ---------- */
const today = () => S.hist[day()] || (S.hist[day()] = { xp: 0, r: 0 });
function sync() {
  const a = json(ARENA);
  if (a && a.day === day() && a.done > today().r) today().r = a.done;
  save();
}
function log(skill, ok, item) {
  const x = S.skills[skill] || (S.skills[skill] = [0, 0]); x[ok ? 0 : 1]++;
  if (!ok && item) S.quizMistakes = [String(item), ...S.quizMistakes.filter(q => q !== String(item))].slice(0, 30);
  save(); schedule();
}
function skills() {
  const t = { 'IPA / فۆنەتیک': [0, 0], 'ڕێزمان': [0, 0], 'وشە': [0, 0], 'گوێگرتن': [0, 0], 'ڕێنووس': [0, 0] }, names = Object.keys(t);
  const put = (i, v) => { t[names[i]][0] += v[0]; t[names[i]][1] += v[1]; };
  const a = json(ARENA);
  Object.entries((a && a.stats) || {}).forEach(([k, v]) => put(k[0] === '/' ? 0 : /3rd-s|negation|present/.test(k) ? 1 : 2, v));
  const map = { ipa: 0, grammar: 1, vocab: 2, listening: 3, spelling: 4 };
  Object.entries(S.skills).forEach(([k, v]) => { if (k in map) put(map[k], v); });
  return names.map(n => { const [ok, bad] = t[n]; return { name: n, n: ok + bad, p: ok + bad ? Math.round(ok / (ok + bad) * 100) : 0 }; });
}
function readiness() {
  const srs = (json(ARENA) || {}).srs || {};
  const all = window.ZanvoSRSArena ? window.ZanvoSRSArena.count() : 232;
  return [['A0', /^a0-/, 36], ['Bridge', /^br-/, 10], ['A1', /^(v|g)-/, Math.max(1, all - 46)]].map(([name, re, total]) =>
    ({ name, p: Math.min(100, Math.round(Object.keys(srs).filter(id => re.test(id) && srs[id].reps >= 2).length / total * 100)) }));
}
function streak() {
  const g = json('zanvo_v64_gamify');
  if (g && Number.isFinite(g.streak)) return g.streak;
  const on = i => { const h = S.hist[day(i)]; return h && (h.xp || h.r); };
  let i = on(0) ? 0 : 1, n = 0; while (on(i)) { n++; i++; } return n;
}
const bar = (name, p, note) => `<div class="m"><span>${esc(name)}</span><svg viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label="${esc(name)} ${p}%"><rect width="100" height="8" fill="currentColor" opacity=".15"/><rect x="${100 - p}" width="${p}" height="8" fill="#0f8b8d"/></svg><b>${note}</b></div>`;
function heatmap() {
  const days = [6,5,4,3,2,1,0].map(i => ({ d: day(i), h: S.hist[day(i)] || { xp: 0, r: 0 } })), max = Math.max(1, ...days.map(x => x.h.xp + x.h.r));
  return `<svg class="heat" viewBox="0 0 350 70" role="img" aria-label="7 days XP and reviews">${days.map((x, i) => { const v = x.h.xp + x.h.r, X = 302 - i * 50; return `<rect x="${X}" y="0" width="46" height="46" rx="6" fill="#e0a100" opacity="${v ? 0.3 + 0.7 * v / max : 0.1}"/><text x="${X + 23}" y="28">${x.h.xp}/${x.h.r}</text><text x="${X + 23}" y="64">${x.d.slice(5)}</text>`; }).join('')}</svg><small>XP / پێداچوونەوە</small>`;
}

/* ---------- UI ---------- */
const CSS = `html,body{height:100%;height:100dvh;overflow:hidden;overscroll-behavior:none}
#view-stats{min-height:0;max-height:100%;overflow-y:auto;overscroll-behavior:contain}
#zv81{direction:rtl;text-align:right;padding:8px 8px calc(80px + env(safe-area-inset-bottom,0px));font-size:15px;box-sizing:border-box}
#zv81 section,#zv81 details{border-top:1px solid #0f8b8d55;padding:10px 0}#zv81 h3,#zv81 summary{font-size:16px;font-weight:700;margin:0 0 8px}
#zv81 summary{cursor:pointer;min-height:32px}#zv81 button{font:inherit;color:inherit;background:transparent;border:1px solid #0f8b8d;border-radius:8px;min-height:44px;padding:8px 12px;margin:3px}
#zv81 .go{background:#0f8b8d;color:#fff}#zv81 :focus-visible{outline:3px solid #e0a100;outline-offset:2px}
#zv81 .m{display:grid;grid-template-columns:90px 1fr 60px;gap:8px;align-items:center;margin:6px 0}#zv81 .m svg{width:100%;height:10px}
#zv81 .heat{width:100%;direction:ltr}#zv81 .heat text{font-size:11px;text-anchor:middle;fill:currentColor}
#zv81 textarea{width:100%;box-sizing:border-box;direction:ltr;min-height:70px}#zv81 table{width:100%;border-collapse:collapse}#zv81 td{padding:4px;border-bottom:1px solid #8883}`;
const TIPS = [['I am 20 years old.','تەمەن بە am دەوترێت، نەک have.'],['She works here.','لەگەڵ he/she/it پیتی s لە بیر مەکە.'],['I like it very much.','مەڵێ I very like it.'],['an apple / a book','پێش دەنگی بزوێن an دابنێ.'],['ship /ʃɪp/ — sheep /ʃiːp/','درێژی بزوێنەکە واتا دەگۆڕێت.'],['think /θɪŋk/','زمان بخە نێوان ددانەکان؛ نە t و نە s.']];
const PLANS = { 5: 'پێداچوونەوە 5 خولەک', 10: 'پێداچوونەوە 6 + گۆڕەپان 4', 15: 'پێداچوونەوە 7 + وانە 5 + قسەکردن 3', 25: 'پێداچوونەوە 10 + وانە 8 + گوێگرتن 4 + قسەکردن 3' };
const btn = (a, label, v, cls) => `<button type="button" data-a="${a}" data-v="${v || ''}" class="${cls || ''}">${label}</button>`;
const left = () => { const s = Math.max(0, Math.ceil((plan.end - Date.now()) / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function health() {
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), dup = ids.length - new Set(ids).size;
  const rows = ['view-roadmap','view-srs','view-stats','settings-modal','zanvo-a2-top-quiz','a1-lessons-list'].map(id => [id, !!document.getElementById(id)]);
  rows.push(['ZanvoCore', !!window.ZanvoCore], ['ZanvoSRSArena', !!window.ZanvoSRSArena], ['localStorage', save()], [`duplicate DOM ids: ${dup}`, !dup]);
  return `<table dir="ltr">${rows.map(([n, ok]) => `<tr><td>${n}</td><td>${ok ? '✓' : '✗'}</td></tr>`).join('')}<tr><td>scripts</td><td>${document.scripts.length}</td></tr></table>`;
}
function render() {
  if (!root) return;
  const open = [...root.querySelectorAll('details')].map(d => d.open), box = root.querySelector('textarea'), typed = box ? box.value : '';
  const a = json(ARENA) || {}, miss = (a.mistakes || []).concat(S.quizMistakes).slice(0, 8), h = S.hist[day()], active = h && (h.xp || h.r);
  root.innerHTML = `<p role="status">${esc(msg)}</p>
<section><h3>٧ ڕۆژی ڕابردوو</h3>${heatmap()}<p>زنجیرە: ${streak()} ڕۆژ — ${active ? 'ئەمڕۆ پارێزراوە 🛡' : 'ئەمڕۆ هێشتا ڕاهێنانت نەکردووە'}</p></section>
<section><h3>وردی بەپێی کارامەیی</h3>${skills().map(s => bar(s.name, s.p, s.n ? s.p + '% (' + s.n + ')' : 'بێ داتا')).join('')}</section>
<section><h3>ئامادەیی ئاست (خەمڵاندن لە کارتەکان)</h3>${readiness().map(r => bar(r.name, r.p, r.p + '%')).join('')}</section>
<section><h3>بابەتە لاوازەکان</h3>${miss.map(x => `<bdi dir="ltr">${esc(x.replace(/^(a0|br|v|g)-/, ''))}</bdi>`).join('، ') || 'هێشتا هەڵە نییە'}<br>${btn('drill', 'ڕاهێنان لەسەر لاوازەکان', '', 'go')}</section>
<section><h3>پلانی خوێندن</h3>${Object.keys(PLANS).map(m => btn('plan', m + ' خولەک', m)).join('')}${plan ? `<p>${PLANS[plan.m]} — <b id="zv81-t">${left()}</b> ${btn('stop', 'وەستان')}</p>` : ''}</section>
<details><summary>ئامۆژگاری و هەڵە باوەکان</summary>${TIPS.map(([en, ku]) => `<p><bdi dir="ltr">${en}</bdi><br>${ku}</p>`).join('')}</details>
<details><summary>پاککردنەوە و چاککردن</summary>${btn('dry', 'پشکنین بێ گۆڕانکاری')}${btn('fix', 'ئێستا پاک و چاکی بکە', '', 'go')}${S.snapshot ? btn('undo', 'گەڕاندنەوە') : ''}${report ? `<p>${report.fix.length} چاککردن، ${report.warn.length} ئاگاداری</p><ul>${report.fix.concat(report.warn).map(x => `<li><bdi>${esc(x)}</bdi></li>`).join('')}</ul>` : ''}</details>
<details><summary>هەناردە و هاوردە</summary>${btn('export', 'هەناردەکردن')}${btn('import', 'پشکنین و هاوردەکردن')}<textarea aria-label="backup JSON" placeholder="JSON لێرە دابنێ">${esc(backup || typed)}</textarea></details>
<details><summary>تەندروستی سیستەم</summary>${health()}</details>`;
  root.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
  backup = '';
}
function onClick(e) {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, v = el.dataset.v; msg = '';
  if (a === 'dry') { report = scan(); msg = 'پشکنین تەواو بوو؛ هیچ نەگۆڕدرا'; }
  if (a === 'fix' && confirm('پاککردنەوە دەستپێبکات؟')) report = repair();
  if (a === 'undo' && S.snapshot && confirm('داتاکان بگەڕێنرێنەوە بۆ پێش دوایین گۆڕانکاری؟')) {
    try { KEYS.forEach(k => { if (!(k in S.snapshot.data)) localStorage.removeItem(k); }); apply(S.snapshot.data); msg = 'گەڕێنرایەوە ✓'; reload(); } catch (x) { msg = 'گەڕاندنەوە سەرکەوتوو نەبوو'; }
  }
  if (a === 'export') exportBackup();
  if (a === 'import') {
    const r = validate(root.querySelector('textarea').value.trim());
    if (r.error) msg = r.error;
    else if (confirm('پێشکەوتنی ئێستا بە پاشەکەوتەکە بگۆڕدرێت؟') && snapshot()) {
      try { apply(r.data); msg = 'هاوردە کرا ✓'; reload(); } catch (x) { msg = 'هاوردە سەرکەوتوو نەبوو؛ «گەڕاندنەوە» بکە'; }
    }
  }
  if (a === 'drill') {
    const b = $('#zv80-stats [data-a=weak]');
    if (b) { b.click(); msg = 'کارتە لاوازەکان خرانە ڕیزی SRS'; } else msg = 'هێشتا داتای لاواز نییە لە SRS';
  }
  if (a === 'plan' || a === 'stop') {
    clearInterval(timer); plan = a === 'plan' ? { m: v, end: Date.now() + v * 60000 } : null;
    if (plan) timer = setInterval(() => {
      const t = $('#zv81-t'); if (t) t.textContent = left();
      if (Date.now() >= plan.end) { clearInterval(timer); plan = null; msg = 'کاتی پلانەکە تەواو بوو 🎉'; render(); }
    }, 1000);
  }
  render();
}
function mount() {
  if (!$('#zv81-css')) { const s = document.createElement('style'); s.id = 'zv81-css'; s.textContent = CSS; document.head.appendChild(s); }
  const view = $('#view-stats'); if (!view || $('#zv81')) return false;
  root = document.createElement('div'); root.id = 'zv81'; root.addEventListener('click', onClick); view.appendChild(root); render(); return true;
}
/* many change events in one burst cause one render */
function schedule() {
  if (queued) return;
  queued = setTimeout(() => { queued = 0; sync(); if (!mount() && !(root && root.contains(document.activeElement))) render(); }, 60);
}
function init() {
  mount(); sync();
  window.addEventListener('zanvo:xp', e => { today().xp += Number(e.detail && e.detail.amount) || 0; save(); schedule(); });
  window.addEventListener('zanvo:change', schedule);
  if (window.ZanvoCore && typeof window.ZanvoCore.on === 'function') window.ZanvoCore.on('change', schedule);
  const v = $('#view-stats');
  if (v && window.MutationObserver) new MutationObserver(schedule).observe(v, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
}
window.ZanvoStatsShield = { mount, log, scan, repair, validate };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
