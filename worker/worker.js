// NWZ Labs site worker v9 (18 Dec 2026): serves the cobalt launch-bundle site from KV keys under env.VER (e.g. "v9/").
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
  webp:'image/webp', mp4:'video/mp4', vtt:'text/vtt; charset=utf-8', woff:'font/woff', txt:'text/plain; charset=utf-8', xml:'application/xml; charset=utf-8' };
const KEYS = ['B1N','B2N','B1','B2','SN','MN','S','MO','FXN'];
const expand = (s, p) => { for (const k of KEYS) s = s.replaceAll('{{' + k + '}}', p[k]); return s; };
const ALIAS = { '': 'index.html', 'index': 'index.html' };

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

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.hostname.startsWith('www.')) { u.hostname = u.hostname.slice(4); return Response.redirect(u.toString(), 301); }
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
    if (p === '/waitlist') return Response.redirect(new URL((tok ? '/' + tok : '') + '/brain', u).toString(), 303);
    if (p === '/accept') {
      const base = tok ? '/' + tok : '';
      if (req.method !== 'POST') return Response.redirect(new URL(base + '/signup', u).toString(), 303);
      let f = null; try { f = await req.formData(); } catch (e) {}
      const g = k => f ? String(f.get(k) || '') : '';
      const product = g('product'), name = g('name').trim().replace(/\s+/g, ' ').slice(0, 120), agree = g('agree') === 'yes', trap = g('website');
      const PR = { fireroom: ['Fireroom client agreement', 'sign up for Fireroom'], brain: ['Brain client agreement', 'sign up for Brain at the launch price'] };
      if (trap || !PR[product] || !agree || name.length < 2) return Response.redirect(new URL(base + '/signup?p=' + (PR[product] ? product : 'fireroom') + '#missing', u).toString(), 303);
      const ver = 'version 1, 18 December 2026', at = new Date().toISOString(), ref = crypto.randomUUID().slice(0, 8).toUpperCase();
      await env.SITE.put((tok ? 'pvacc/' : 'acc/') + at + '-' + ref, JSON.stringify({ product, agreement: PR[product][0], version: ver, name, at, ref }));
      const msg = 'Hi Nawaaz, I\'d like to ' + PR[product][1] + '. I have read and accept the ' + PR[product][0] + ' (' + ver + '). Name: ' + name + '. Reference: ' + ref + '.';
      return Response.redirect('https://wa.me/27764620412?text=' + encodeURIComponent(msg), 303);
    }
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
      const body = expand(data, Object.assign(await prices(country, env, ctx), await brainPrices(country, env, ctx)));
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
