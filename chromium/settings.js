const api = typeof browser !== 'undefined' ? browser : chrome;
const $ = id => document.getElementById(id);
api.storage.local.get({ bg: false, alpha: 0.6, dim: 0.35, text: true, font: true, scale: 1.15, fit: 'cover', blurUnder: 6, blurBg: 0, stroke: 1 }).then(v => {
  $('bg').checked = v.bg; $('text').checked = v.text; $('font').checked = v.font;
  $('fit').value = v.fit; $('blurUnder').value = v.blurUnder; $('blurBg').value = v.blurBg; $('stroke').value = v.stroke; $('alpha').value = v.alpha; $('dim').value = v.dim; $('scale').value = v.scale;
});
$('bg').onchange = e => api.storage.local.set({ bg: e.target.checked });
$('text').onchange = e => api.storage.local.set({ text: e.target.checked });
$('font').onchange = e => api.storage.local.set({ font: e.target.checked });
$('fit').onchange = e => api.storage.local.set({ fit: e.target.value });
$('alpha').oninput = e => api.storage.local.set({ alpha: +e.target.value });
$('dim').oninput = e => api.storage.local.set({ dim: +e.target.value });
$('scale').oninput = e => api.storage.local.set({ scale: +e.target.value });
$('clear').onclick = () => { api.storage.local.set({ img: '', bg: false }); $('bg').checked = false; };
$('file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const save = data => { api.storage.local.set({ img: data, bg: true }); $('bg').checked = true; };
  if (f.size <= 4 * 1024 * 1024) {
    const r = new FileReader();
    r.onload = () => save(r.result);
    r.readAsDataURL(f);
    return;
  }
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 3200 / Math.max(im.width, im.height));
    const c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    save(c.toDataURL('image/jpeg', 0.92));
  };
  im.src = URL.createObjectURL(f);
};

// --- цветовой круг ---
const W = 150, R = W / 2, ctx = $('wheel').getContext('2d');
let H = 0, Sa = 0, V = 1, timer;
const hsv2rgb = (h, s, v) => {
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5), f(3), f(1)].map(x => Math.round(x * 255));
};
const rgb2hsv = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  let h = 0;
  if (d) { h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, mx ? d / mx : 0, mx];
};
const toHex = rgb => '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
function draw() {
  const img = ctx.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = x - R + .5, dy = y - R + .5, d = Math.hypot(dx, dy), i = (y * W + x) * 4;
    if (d > R) continue;
    const [r, g, b] = hsv2rgb((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, d / R, V);
    img.data.set([r, g, b, 255], i);
  }
  ctx.putImageData(img, 0, 0);
  const a = H * Math.PI / 180, mx = R + Math.cos(a) * Sa * R, my = R + Math.sin(a) * Sa * R;
  ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7);
  ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.beginPath(); ctx.arc(mx, my, 7.5, 0, 7);
  ctx.lineWidth = 1; ctx.strokeStyle = '#000'; ctx.stroke();
}
function update(save) {
  const hex = toHex(hsv2rgb(H, Sa, V));
  $('hex').value = hex; $('sw').style.background = hex; draw();
  if (Sa < 0.02) $('gray').value = Math.round(V * 255);
  if (save) { clearTimeout(timer); timer = setTimeout(() => api.storage.local.set({ color: hex }), 100); }
}
function setHex(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  [H, Sa, V] = rgb2hsv(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
  $('val').value = V; update(false); return true;
}
function pick(e) {
  const r = $('wheel').getBoundingClientRect();
  const dx = (e.clientX - r.left) * W / r.width - R, dy = (e.clientY - r.top) * W / r.height - R;
  H = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
  Sa = Math.min(1, Math.hypot(dx, dy) / R);
  update(true);
}
$('wheel').onpointerdown = e => { $('wheel').setPointerCapture(e.pointerId); pick(e); };
$('wheel').onpointermove = e => { if (e.buttons) pick(e); };
$('val').oninput = e => { V = +e.target.value; update(true); };
$('gray').oninput = e => { H = 0; Sa = 0; V = e.target.value / 255; $('val').value = V; update(true); };
$('hex').onchange = e => { let v = e.target.value.trim(); if (v[0] !== '#') v = '#' + v; if (setHex(v)) update(true); };
api.storage.local.get({ color: '#f0f3f7' }).then(v => setHex(v.color));

for (const id of ['blurUnder', 'blurBg', 'stroke'])
  $(id).oninput = e => api.storage.local.set({ [id]: +e.target.value });

api.storage.local.get({rbForecastEnabled:true}).then(data=>{
  $('forecast').checked=data.rbForecastEnabled;
  $('forecast').disabled=false;
});
$('forecast').onchange=e=>api.storage.local.set({rbForecastEnabled:e.target.checked});
api.storage.onChanged.addListener((ch,area)=>{
  if(area==='local' && ch.rbForecastEnabled)$('forecast').checked=ch.rbForecastEnabled.newValue ?? true;
});

$('resetForecast').onclick=async()=>{
  if(!confirm('Сбросить локальные оценки и посещаемость за все периоды?'))return;
  try {
    await api.storage.local.remove('rbForecast');
    $('resetStatus').textContent='Все замены сброшены.';
  } catch {
    $('resetStatus').textContent='Не удалось сбросить замены.';
  }
};

function readouts(){
 for(const out of document.querySelectorAll('output')){
   const input=$(out.htmlFor[0]);
   const v=Number(input.value);
   out.value=['scale','alpha','dim','val'].includes(input.id)?Math.round(v*100)+' %':input.id==='gray'?String(v):v+' px';
 }
}
function preview(img){
 $('photo').hidden=!img;
 if(img)$('photo').src=img;
 else $('photo').removeAttribute('src');
}
document.addEventListener('input',readouts);
document.addEventListener('change',readouts);
document.addEventListener('pointermove',ev=>{if(ev.buttons && ev.target===$('wheel'))readouts()});
document.addEventListener('pointerdown',readouts);
api.storage.local.get({img:''}).then(data=>{preview(data.img);readouts()});
api.storage.onChanged.addListener((ch,area)=>{if(area==='local' && ch.img)preview(ch.img.newValue)});
