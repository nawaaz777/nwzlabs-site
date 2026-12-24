// NWZ Labs site worker v11.1 (24 Dec 2026): a share picture on every page, a full page list for Google (sitemap.xml), plain http goes to
// https, and an address ending in a slash goes to the same address without it. Built from the live v11 worker; nothing else is changed,
// and no page or file already in KV is changed. To undo: put back the earlier worker version (v11, deployed 22 Dec 2026).
// v11 (22 Dec 2026): forms are saved, then emailed to info@nwzgroup.com. Built from the live v10 worker.
// Older pages (unprefixed KV keys) are untouched and stay as the rollback copy; robots.txt and sitemap.xml fall back to them.
// Prices: Fireroom base R10,000 / R3,700 and Brain US$19 / US$29, shown in the visitor's currency (from request.cf.country).
// If PREVIEW_TOKEN is set: pages only under /<token>/, noindex, ?cc=XX overrides the country, and /<token>/__import?sha=<commit>
// copies the files listed in www/MANIFEST.txt of github.com/nawaaz777/nwzlabs-site at that commit into KV.
const ZAR = { s: 10000, m: 3700 };
const EUR = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA ME XK';
const CUR = { US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',NZ:'NZD',AE:'AED',SA:'SAR',QA:'QAR',KW:'KWD',BH:'BHD',OM:'OMR',JO:'JOD',IN:'INR',PK:'PKR',BD:'BDT',LK:'LKR',
  NG:'NGN',KE:'KES',GH:'GHS',BW:'BWP',NA:'NAD',ZM:'ZMW',MZ:'MZN',LS:'LSL',SZ:'SZL',EG:'EGP',MA:'MAD',TZ:'TZS',UG:'UGX',MU:'MUR',MW:'MWK',RW:'RWF',ET:'ETB',
  JP:'JPY',CN:'CNY',HK:'HKD',SG:'SGD',MY:'MYR',ID:'IDR',PH:'PHP',TH:'THB',KR:'KRW',TW:'TWD',VN:'VND',TR:'TRY',IL:'ILS',CH:'CHF',LI:'CHF',SE:'SEK',NO:'NOK',DK:'DKK',
  IS:'ISK',PL:'PLN',CZ:'CZK',HU:'HUF',RO:'RON',BG:'BGN',RS:'RSD',UA:'UAH',BR:'BRL',MX:'MXN',AR:'ARS',CL:'CLP',CO:'COP',PE:'PEN' };
for (const c of EUR.split(' ')) CUR[c] = 'EUR';
const NAMES = { USD:'US dollars',EUR:'euros',GBP:'pounds',AED:'dirhams',INR:'rupees' };

async function rates(env, ctx) {
  let fx = null;
  try { fx = JSON.parse(await env.SITE.get('fx') || 'null'); } catch (e) {}
  const fresh = fx && Date.now() - fx.t < 6 * 3600e3;
  if (fresh) return fx;
  const load = (async () => {
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/ZAR', { cf: { cacheTtl: 3600 } });
      const j = await r.json();
      if (j.result === 'success' && j.rates) {
        const v = { t: Date.now(), d: (j.time_last_update_utc || '').slice(5, 16), r: j.rates, src: 'er' };
        await env.SITE.put('fx', JSON.stringify(v)); return v;
      }
    } catch (e) {}
    try {
      const r = await fetch('https://api.frankfurter.app/latest?from=ZAR', { cf: { cacheTtl: 3600 } });
      const j = await r.json();
      if (j.rates) {
        const v = { t: Date.now(), d: j.date, r: Object.assign({ ZAR: 1 }, j.rates), src: 'ecb' };
        await env.SITE.put('fx', JSON.stringify(v)); return v;
      }
    } catch (e) {}
    return fx;
  })();
  if (fx) { ctx.waitUntil(load); return fx; }
  return await load;
}

const nice = v => { const s = v < 100 ? 1 : v < 1000 ? 5 : v < 10000 ? 10 : v < 100000 ? 100 : 1000; return Math.round(v / s) * s; };
const money = (v, cur) => { try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(v); } catch (e) { return cur + ' ' + Math.round(v).toLocaleString('en-GB'); } };

const BRAIN = [19, 29];
async function brainPrices(country, env, ctx) {
  const usd = { B1: 'US$' + BRAIN[0], B2: 'US$' + BRAIN[1], B1N: '', B2N: '' };
  if (!country) return usd;
  const cur = country === 'ZA' ? 'ZAR' : (CUR[country] || 'USD');
  if (cur === 'USD') return usd;
  const fx = await rates(env, ctx);
  const ru = fx && fx.r && fx.r.USD, rc = fx && fx.r && fx.r[cur];
  if (!ru || !rc) return usd;
  const f = v => cur === 'ZAR' ? 'R' + nice(v).toLocaleString('en-GB') : money(nice(v), cur);
  return { B1: f(BRAIN[0] / ru * rc), B2: f(BRAIN[1] / ru * rc), B1N: 'US$' + BRAIN[0], B2N: 'US$' + BRAIN[1] };
}

async function prices(country, env, ctx) {
  const rand = { S: 'R10,000', MO: 'R3,700', SN: '', MN: '', FXN: 'Prices are in South African rand and are the full price. NWZ Group is not registered for VAT, so no VAT is added.' };
  if (!country || country === 'ZA') return rand;
  const cur = CUR[country] || 'USD';
  const fx = await rates(env, ctx);
  const k = fx && fx.r && fx.r[cur];
  if (!k) return rand;
  const label = NAMES[cur] || cur;
  return {
    S: money(nice(ZAR.s * k), cur),
    MO: money(nice(ZAR.m * k), cur),
    SN: 'Charged as R10,000 in South African rand',
    MN: 'Charged as R3,700 a month in South African rand',
    FXN: `Shown in ${label} as a guide, at the exchange rate of ${fx.d || 'today'}. You are charged R10,000 for set-up and R3,700 a month in South African rand through Paystack, and your bank converts it at its own rate. No VAT is added.`
  };
}

const TYPES = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8', svg:'image/svg+xml',
  webp:'image/webp', jpg:'image/jpeg', png:'image/png', mp4:'video/mp4', vtt:'text/vtt; charset=utf-8', woff:'font/woff', txt:'text/plain; charset=utf-8', xml:'application/xml; charset=utf-8' };
const KEYS = ['B1N','B2N','B1','B2','SN','MN','S','MO','FXN'];
const expand = (s, p) => { for (const k of KEYS) s = s.replaceAll('{{' + k + '}}', p[k]); return s; };
const ALIAS = { '': 'index.html', 'index': 'index.html' };

/* ---- Share picture and page list (24 Dec 2026) ----
   Every page gets the share picture tags below as it is served, unless the page already names its own picture (og:image).
   assets/share.jpg and sitemap.xml are kept in KV under env.VER like every other file. If one is missing there, it is copied once from
   github.com/nawaaz777/nwzlabs-site at the fixed commit SEED_SHA (folder www/), the same source the import step uses.
   The older sitemap.xml (unprefixed KV key) is untouched and stays as the fallback. */
const SHARE = '<meta property="og:image" content="https://nwzlabs.com/assets/share.jpg"><meta property="og:image:type" content="image/jpeg">'
  + '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="NWZ Labs">'
  + '<meta name="twitter:card" content="summary_large_image">';
const SEED_SHA = '4bc28052477627c9ebde2fa75f337f1c76761ebd';
const SEED = ['assets/share.jpg', 'sitemap.xml'];
async function seed(env, ctx, n) {
  try {
    const r = await fetch(`https://raw.githubusercontent.com/nawaaz777/nwzlabs-site/${SEED_SHA}/www/${n}`);
    if (!r.ok) return null;
    const b = await r.arrayBuffer();
    if (!b.byteLength) return null;
    ctx.waitUntil(env.SITE.put(env.VER + n, b).catch(() => {}));
    return b;
  } catch (e) { return null; }
}

async function importFiles(env, sha) {
  const base = `https://raw.githubusercontent.com/nawaaz777/nwzlabs-site/${sha}/www/`;
  const list = (await (await fetch(base + 'MANIFEST.txt')).text()).split('\n').map(x => x.trim()).filter(Boolean);
  const done = [];
  for (const f of list) {
    if (!/^[a-z0-9_\-\/A-Z.]+$/.test(f) || f.includes('..')) continue;
    const r = await fetch(base + f);
    if (!r.ok) { done.push(f + ' FAILED ' + r.status); continue; }
    const b = await r.arrayBuffer();
    await env.SITE.put(env.VER + f, b);
    done.push(f + ' ' + b.byteLength);
  }
  return done.join('\n');
}

/* ---- Forms: sign-up, sample request, waitlist (22 Dec 2026) ----
   Each form is saved in KV first, then emailed to our inbox. If the email fails, the 15-minute check sends it later. */
const PRODUCTS = {
  'brain': { kind: 'sign-up', label: 'Brain', agreement: 'Brain client agreement', version: 'version 1.1, 22 December 2026' },
  'fireroom-sample': { kind: 'sample request', label: 'Fireroom sample' },
  'ultimate-waitlist': { kind: 'waitlist', label: 'Ultimate Brain waitlist' }
};
const FORM_PAGE = { 'brain': 'signup', 'fireroom-sample': 'sample', 'ultimate-waitlist': 'ultimate-waitlist' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = d => isNaN(d) || d.getTime() < 1e12 ? 'the date of your confirmation' : new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Africa/Johannesburg' }).format(d) + ' (South African time)';
async function page(env, name, vals, status) {
  let t = await env.SITE.get(env.VER + '_t/' + name + '.html');
  if (t === null) t = '<!doctype html><title>NWZ Labs</title><p>Something went wrong. Please email info@nwzgroup.com.</p>';
  t = t.replace(/\[\[([A-Z]+)\]\]/g, (m, k) => k in vals ? esc(vals[k]) : '');
  return new Response(t, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-content-type-options': 'nosniff' } });
}
function mailText(r) {
  const p = PRODUCTS[r.product];
  const lines = [(r.test ? 'TEST. ' : '') + 'New ' + p.kind + ' from the website.', '', 'Product: ' + p.label, 'Name: ' + r.name, 'Business: ' + r.business, 'Email: ' + r.email, 'Reference: ' + r.ref, 'Received: ' + when(new Date(r.at))];
  if (p.agreement) lines.push('Agreement accepted: ' + r.agreement + ', ' + r.version, '', 'The buyer was shown the Brain questions and asked to email their answers with this reference.', 'Next: confirm the price and send payment details. The map is due within 48 hours after both the first payment and the answers are in.');
  if (r.product === 'fireroom-sample') lines.push('', 'Next: send the sample, and tell them when Fireroom opens. This is not an order.');
  if (r.product === 'ultimate-waitlist') lines.push('', 'Next: nothing now. Email them when Ultimate Brain opens.');
  lines.push('', 'Reply to this email and it goes to ' + r.email + '.');
  return lines.join('\n');
}
async function mail(env, r) {
  const p = PRODUCTS[r.product];
  await env.EMAIL.send({
    from: { email: 'signups@nwzlabs.com', name: 'NWZ Labs website' }, to: 'info@nwzgroup.com', replyTo: r.email,
    subject: (r.test ? 'TEST ' : '') + 'New ' + p.label + (p.kind === 'sign-up' ? ' sign-up' : p.kind === 'sample request' ? ' request' : ' entry') + ': ' + r.business + ' (' + r.ref + ')', text: mailText(r)
  });
}
async function forms(p, req, env, u, tok) {
  const base = tok ? '/' + tok : '', go = (path, s) => Response.redirect(new URL(base + path, u).toString(), s || 303);
  if (req.method !== 'POST') return go('/signup', 302);
  const origin = req.headers.get('origin');
  if (origin && origin !== 'null' && origin !== u.origin) return new Response('Not allowed', { status: 403 });
  let f = null; try { f = await req.formData(); } catch (e) {}
  const g = (k, n) => f ? String(f.get(k) || '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
  const product = g('product', 40), name = g('name', 120), business = g('business', 120), email = g('email', 160), agree = g('agree', 5) === 'yes';
  const P = Object.hasOwn(PRODUCTS, product) ? PRODUCTS[product] : null;
  if (!P || (p === '/request') === !!P.agreement) return go('/signup');
  const fine = name.length > 1 && business.length > 1 && /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;.]{2,}$/.test(email) && (!P.agreement || agree) && !g('leave_empty', 10);
  if (!fine) return go('/' + FORM_PAGE[product] + '#missing');
  if (p === '/review') return await page(env, 'review', { NAME: name, BUSINESS: business, EMAIL: email }, 200);
  if (env.LIMIT) { try { const l = await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') || 'none' }); if (!l.success) return await problem(env, P, name, business, email); } catch (e) {} }
  const r = { product, name, business, email, at: new Date().toISOString(), ref: crypto.randomUUID().slice(0, 8).toUpperCase() };
  if (P.agreement) { r.agreement = P.agreement; r.version = P.version; }
  if (tok) r.test = true;
  const id = r.at + '-' + r.ref, pre = tok ? 'pv' : '';
  let saved = false, sent = false;
  try { await env.SITE.put(pre + 'form/' + id, JSON.stringify(r)); saved = true; } catch (e) { console.log('form save failed', r.ref, e.message); }
  try { await mail(env, r); sent = true; } catch (e) { console.log('form mail failed', r.ref, e.code || '', e.message); }
  if (sent && saved) { try { await env.SITE.put(pre + 'mailed/' + id, new Date().toISOString()); } catch (e) {} }
  if (!saved && !sent) return await problem(env, P, name, business, email);
  return go('/received?p=' + product + '&r=' + r.ref + '&t=' + Date.parse(r.at));
}
function problem(env, P, name, business, email) {
  return page(env, 'problem', { MS: encodeURIComponent(P.label + ' ' + P.kind), MB: encodeURIComponent('Product: ' + P.label + '\nName: ' + name + '\nBusiness: ' + business + '\nEmail: ' + email + (P.agreement ? '\n\nI have read and accept the ' + P.agreement + ' (' + P.version + ').' : '')) }, 503);
}
async function names(env, prefix) {
  const out = []; let cursor;
  do { const l = await env.SITE.list({ prefix, cursor }); for (const k of l.keys) out.push(k.name.slice(prefix.length)); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return out;
}
async function retry(env) {
  const pv = env.PREVIEW_TOKEN ? 'pv' : '', a = await names(env, pv + 'form/'), done = new Set(await names(env, pv + 'mailed/')), out = { forms: a.length, sent: [], failed: [] };
  for (const id of a) {
    if (done.has(id) || Date.now() - Date.parse(id.slice(0, 24)) < (pv ? 0 : 5 * 60e3)) continue;
    const r = JSON.parse(await env.SITE.get(pv + 'form/' + id) || 'null'); if (!r || !Object.hasOwn(PRODUCTS, r.product)) continue;
    try { await mail(env, r); await env.SITE.put(pv + 'mailed/' + id, new Date().toISOString()); out.sent.push(r.ref); } catch (e) { console.log('retry failed', r.ref, e.code || '', e.message); out.failed.push(r.ref + ' ' + (e.code || e.message)); }
  }
  return out;
}

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(retry(env)); },
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    const read = req.method === 'GET' || req.method === 'HEAD';
    const plain = u.protocol === 'http:' && /(^|\.)nwzlabs\.com$/.test(u.hostname);
    if (plain) u.protocol = 'https:';
    if (u.hostname.startsWith('www.')) { u.hostname = u.hostname.slice(4); return Response.redirect(u.toString(), 301); }
    if (plain) return Response.redirect(u.toString(), read ? 301 : 308);
    let p = u.pathname;
    const tok = env.PREVIEW_TOKEN || '';
    if (tok) {
      if (!p.startsWith('/' + tok + '/')) return new Response('Not found', { status: 404, headers: { 'x-robots-tag': 'noindex' } });
      p = p.slice(tok.length + 1);
      if (p === '/__import') {
        const sha = u.searchParams.get('sha') || '';
        if (!/^[0-9a-f]{40}$/.test(sha)) return new Response('bad sha', { status: 400 });
        return new Response(await importFiles(env, sha), { headers: { 'content-type': 'text/plain' } });
      }
    }
    if (read && p.length > 1 && p.endsWith('/')) {
      const t = new URL(u); t.pathname = (tok ? '/' + tok : '') + (p.replace(/\/+$/, '') || '/');
      return Response.redirect(t.toString(), 301);
    }
    if (p === '/waitlist') return Response.redirect(new URL((tok ? '/' + tok : '') + '/brain', u).toString(), 303);
    if ((p === '/signup' || p === '/signup.html') && u.searchParams.get('p') === 'fireroom') return Response.redirect(new URL((tok ? '/' + tok : '') + '/sample', u).toString(), 302);
    if (p === '/review' || p === '/accept' || p === '/request') return await forms(p, req, env, u, tok);
    if (p === '/received') {
      const k = u.searchParams.get('p') || '', ref = (u.searchParams.get('r') || '').toUpperCase(), w = new Date(+(u.searchParams.get('t') || 0));
      if (Object.hasOwn(PRODUCTS, k) && /^[A-F0-9]{8}$/.test(ref)) return await page(env, 'done-' + k, { REF: ref, WHEN: when(w) }, 200);
      return Response.redirect(new URL((tok ? '/' + tok : '') + '/', u).toString(), 302);
    }
    if (tok && p === '/__retry') return new Response(JSON.stringify(await retry(env)), { headers: { 'content-type': 'application/json' } });
    if (p.startsWith('/m/')) {
      const t = p.slice(3);
      const mh = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'cache-control': 'private, max-age=300', 'x-content-type-options': 'nosniff' };
      if (/^[a-z0-9]{12,48}$/.test(t)) {
        const d = await env.SITE.get('maps/' + t + '.json');
        const tpl = d === null ? null : await env.SITE.get(env.VER + '_t/brain-map.html');
        if (d !== null && tpl !== null) return new Response(tpl.replace('{{MAPDATA}}', () => d.replace(/</g, '\\u003c')), { headers: mh });
      }
      return new Response('Not found', { status: 404, headers: mh });
    }
    let n = p.replace(/^\/+/, '');
    n = ALIAS[n] ?? n;
    if (n && !n.includes('.')) n += '.html';
    const ext = (n.match(/\.([a-z0-9]+)$/) || [])[1] || '';
    const ok = /^[a-zA-Z0-9_\-\/]+\.[a-z0-9]+$/.test(n) && !n.includes('..') && !n.startsWith('_t/') && TYPES[ext];
    const h = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
    if (tok) h['x-robots-tag'] = 'noindex, nofollow';
    let status = 200, data = null;
    if (ok) {
      data = ext === 'html' ? await env.SITE.get(env.VER + n) : await env.SITE.get(env.VER + n, 'arrayBuffer');
      if (data === null && SEED.includes(n)) data = await seed(env, ctx, n);
      if (data === null && (n === 'robots.txt' || n === 'sitemap.xml')) data = await env.SITE.get(n);
    }
    if (data === null) { status = 404; n = 'index.html'; data = await env.SITE.get(env.VER + n); if (data === null) return new Response('Not found', { status, headers: h }); }
    const e = n.split('.').pop();
    h['content-type'] = TYPES[e];
    if (e === 'html') {
      h['cache-control'] = tok ? 'no-store' : 'private, max-age=300';
      let country = (req.cf && req.cf.country) || '';
      const cc = u.searchParams.get('cc');
      if (tok && cc && /^[A-Z]{2}$/.test(cc)) country = cc;
      let body = expand(data, Object.assign(await prices(country, env, ctx), await brainPrices(country, env, ctx)));
      if (status === 200 && !body.includes('og:image')) body = body.replace('</head>', () => SHARE + '</head>');
      return new Response(body, { status, headers: h });
    }
    h['cache-control'] = tok ? 'no-store' : 'public, max-age=86400';
    h['accept-ranges'] = 'bytes';
    const buf = typeof data === 'string' ? new TextEncoder().encode(data).buffer : data;
    const size = buf.byteLength;
    const range = req.headers.get('range');
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m && (m[1] || m[2])) {
      let a = m[1] ? parseInt(m[1]) : size - parseInt(m[2]);
      let b = m[1] && m[2] ? Math.min(parseInt(m[2]), size - 1) : size - 1;
      if (a < 0) a = 0;
      if (a > b || a >= size) return new Response(null, { status: 416, headers: Object.assign(h, { 'content-range': `bytes */${size}` }) });
      h['content-range'] = `bytes ${a}-${b}/${size}`;
      return new Response(req.method === 'HEAD' ? null : buf.slice(a, b + 1), { status: 206, headers: h });
    }
    return new Response(req.method === 'HEAD' ? null : buf, { status, headers: h });
  }
};
