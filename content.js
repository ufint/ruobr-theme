(() => {
  const api = typeof browser !== 'undefined' ? browser : chrome;
  let S = { bg: false, alpha: 0.6, dim: 0.35, img: '', text: true, font: true, scale: 1.15, fit: 'cover', color: '#f0f3f7', blurUnder: 6, blurBg: 0, stroke: 1 };
  let seen = new WeakSet();
  const TABLE = new Set(['TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'CAPTION']);
  const EXTRA = '.c-top';
  const photo = () => S.bg && S.img;

  const style = document.createElement('style');
  const bgEl = document.createElement('div');
  bgEl.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;background-size:cover;background-position:center;background-repeat:no-repeat';
  document.documentElement.append(style);

  function shadow() {
    const k = +S.stroke || 0;
    if (!k) return 'none';
    const d = Math.min(k, 2) * 0.6, out = [];
    for (const [x, y] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])
      out.push(`${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px 0 rgba(0,0,0,.85)`);
    out.push(`0 0 ${(k * 2).toFixed(1)}px #000`);
    return out.join(',');
  }

  function css() {
    let c = '';
    if (S.font) c += 'body *:not(i):not(svg):not([class*="icon"]):not([class*="fa-"]):not(.fa){font-family:"Segoe UI",system-ui,Arial,sans-serif!important;text-rendering:optimizeLegibility}';
    if (photo()) {
      c += 'body{background:transparent!important}';
      if (+S.blurUnder > 0) c += '[data-rbb]{backdrop-filter:blur(' + (+S.blurUnder) + 'px)}';
      if (S.text) c += '[data-rbt]:not(input):not(select):not(textarea):not(option){color:' + (/^#[0-9a-f]{6}$/i.test(S.color) ? S.color : '#f0f3f7') + '!important;text-shadow:' + shadow() + '}';
    }
    if (S.scale !== 1) c += '.c-top,.c-top *{white-space:nowrap!important}';
    style.textContent = c;
  }

  function dim() {
    bgEl.style.backgroundSize = S.fit === 'contain' ? 'contain' : 'cover';
    bgEl.style.backgroundColor = S.fit === 'contain' ? '#000' : 'transparent';
    bgEl.style.backgroundImage = `linear-gradient(rgba(0,0,0,${S.dim}),rgba(0,0,0,${S.dim})),url("${S.img}")`;
    const b = +S.blurBg || 0;
    bgEl.style.filter = b > 0 ? `blur(${b}px)` : 'none';
    bgEl.style.transform = b > 0 ? 'scale(1.08)' : 'none';
  }

  function parse(cs) {
    const m = cs.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
  }

  const paint = e => e.style.setProperty('background-color', `rgba(10,14,20,${S.alpha * +e.dataset.rbw})`, 'important');

  function clearAll() {
    document.querySelectorAll('[data-rbw],[data-rbi],[data-rbt],[data-rbf],[data-rbb]').forEach(e => {
      if (e.dataset.rbw !== undefined) {
        if (e.dataset.rbo) e.style.backgroundColor = e.dataset.rbo;
        else e.style.removeProperty('background-color');
      }
      if (e.dataset.rbi) e.style.removeProperty('background-image');
      if (e.dataset.rbf) {
        if (e.dataset.rbfo) e.style.fontSize = e.dataset.rbfo;
        else e.style.removeProperty('font-size');
      }
      if (e.dataset.rbl0 !== undefined) {
        if (e.dataset.rbl0) e.style.lineHeight = e.dataset.rbl0;
        else e.style.removeProperty('line-height');
      }
      for (const k of ['rbw', 'rbo', 'rbi', 'rbt', 'rbf', 'rbfo', 'rbl0', 'rbb']) delete e.dataset[k];
    });
    seen = new WeakSet();
  }

  function hasOwnText(e) {
    for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  }

  function process() {
    if (!document.body) return;
    const list = [document.body];
    for (const e of document.body.querySelectorAll('*')) {
      if (!seen.has(e)) { seen.add(e); list.push(e); }
    }
    const ops = [];
    for (const e of list) {
      const cs = getComputedStyle(e);
      const op = { e };
      if (photo()) {
        const col = parse(cs.backgroundColor);
        const lum = col ? 0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2] : 128;
        const control = /^(BUTTON|INPUT|SELECT|TEXTAREA|OPTION)$/.test(e.tagName);
        if (col && col[3] > 0.05 && !control && (lum >= 190 || lum <= 70 || e.matches(EXTRA))) op.a = col[3];
        if (TABLE.has(e.tagName) && cs.backgroundImage !== 'none' && !cs.backgroundImage.includes('url(')) op.noimg = true;
        if (S.text) {
          const c = parse(cs.color);
          op.recolor = !(c && c[0] > 150 && c[1] < 100 && c[2] < 100);
        }
      }
      if (S.scale !== 1 && !e.closest('.c-top') && hasOwnText(e)) {
        op.fs = parseFloat(cs.fontSize);
        op.lh = parseFloat(cs.lineHeight);
        op.f = S.scale;
      }
      ops.push(op);
    }
    for (const { e, a, noimg, recolor, fs, lh, f } of ops) {
      if (a !== undefined) {
        e.dataset.rbo = e.style.getPropertyValue('background-color');
        e.dataset.rbw = a;
        paint(e);
        const par = e.parentElement;
        if (!(par && par.closest('[data-rbw]'))) e.dataset.rbb = '1';
      }
      if (noimg) { e.dataset.rbi = '1'; e.style.setProperty('background-image', 'none', 'important'); }
      if (recolor) e.dataset.rbt = '1';
      if (fs) {
        e.dataset.rbf = '1';
        e.dataset.rbfo = e.style.getPropertyValue('font-size');
        e.style.setProperty('font-size', fs * f + 'px', 'important');
        if (isFinite(lh)) {
          e.dataset.rbl0 = e.style.getPropertyValue('line-height');
          e.style.setProperty('line-height', lh * f + 'px', 'important');
        }
      }
    }
  }

  function render() {
    css();
    if (photo()) {
      dim();
      if (!bgEl.isConnected) document.documentElement.append(bgEl);
    } else bgEl.remove();
    clearAll();
    process();
  }

  let t, tr;
  document.addEventListener('DOMContentLoaded', () => {
    render();
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { clearAll(); process(); }, 300); })
      .observe(document.body, { childList: true, subtree: true });
  });

  api.storage.local.get(null).then(v => { S = { ...S, ...v }; css(); if (photo()) { dim(); document.documentElement.append(bgEl); } });
  api.storage.onChanged.addListener(ch => {
    let full = false;
    for (const k in ch) { S[k] = ch[k].newValue; if (!['alpha', 'dim', 'color', 'blurUnder', 'blurBg', 'stroke'].includes(k)) full = true; }
    if (full) { clearTimeout(tr); tr = setTimeout(render, 150); }
    else {
      css();
      if (photo()) dim();
      document.querySelectorAll('[data-rbw]').forEach(paint);
    }
  });
})();
