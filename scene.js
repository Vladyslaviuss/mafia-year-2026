/* 3D-содержимое карточек: обложка (игральная карта с фото), стопки ролей, стол с десятью местами. Один WebGL-контекст на весь сайт. */
import * as T from './v/three.module.min.js';
const OR = 0xff6b12, TE = 0x00806f, BK = 0x0c0d0d, WH = 0xffffff, GR = 0xb9c4c1;
const canvas = document.createElement('canvas'); let R, raf = 0, stop = null;
try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); R.setPixelRatio(Math.min(2, devicePixelRatio)); } catch (e) { R = null; }
canvas.setAttribute('aria-hidden', 'true');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const back = x => { x = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
function rounded(w, h, r, d) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  if (!d) { const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h); return g; }
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2);
}
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function gent(x, cx, cy, s, col) { // шляпа и усы
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = col; x.beginPath(); x.roundRect(-30, -62, 60, 42, [22, 22, 4, 4]); x.fill(); x.beginPath(); x.ellipse(0, -16, 52, 10, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(0, 14); x.bezierCurveTo(14, 2, 32, 8, 38, 20); x.bezierCurveTo(44, 26, 54, 20, 52, 12); x.bezierCurveTo(64, 26, 46, 42, 30, 38); x.bezierCurveTo(16, 36, 6, 30, 0, 26); x.bezierCurveTo(-6, 30, -16, 36, -30, 38); x.bezierCurveTo(-46, 42, -64, 26, -52, 12); x.bezierCurveTo(-54, 20, -44, 26, -38, 20); x.bezierCurveTo(-32, 8, -14, 2, 0, 14); x.fill(); x.restore();
}
const backTex = () => tex(320, 448, (x, w, h) => { x.fillStyle = '#0c0d0d'; x.fillRect(0, 0, w, h); for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const a = 24 + c * 46, b = 20 + r * 46, up = (r + c) % 2; x.fillStyle = up ? '#00806f' : '#ff6b12'; x.beginPath(); x.moveTo(a, up ? b + 36 : b); x.lineTo(a + 40, up ? b + 36 : b); x.lineTo(a + 20, up ? b : b + 36); x.fill(); } x.fillStyle = '#0c0d0d'; x.beginPath(); x.arc(w / 2, h / 2, 88, 0, 7); x.fill(); gent(x, w / 2, h / 2 + 8, 1.25, '#fff'); });
const photoTex = (img, name) => tex(480, 672, (x, w, h) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.roundRect(22, 22, w - 44, h - 44, 30); x.clip(); x.fillStyle = '#00806f'; x.fillRect(0, 0, w, h);
  if (img) { const W = w - 44, H = h - 44, s = Math.max(W / img.width, H / img.height), a = img.width * s, b = img.height * s; x.drawImage(img, 22 + (W - a) / 2, 22 + (H - b) * .25, a, b); }
  else { x.fillStyle = '#ff6b12'; x.beginPath(); x.moveTo(22, 22); x.lineTo(w - 22, 22); x.lineTo(w / 2, 300); x.fill(); gent(x, w / 2, h / 2 + 40, 2.7, '#fff'); } x.restore();
});
const card3 = (front, bk, w = 2, h = 2.8) => { const g = new T.Group(), e = new T.Mesh(rounded(w, h, .16, .035), new T.MeshStandardMaterial({ color: WH, roughness: .6 })), f = new T.Mesh(rounded(w, h, .16), new T.MeshBasicMaterial({ map: front })), b = new T.Mesh(rounded(w, h, .16), new T.MeshBasicMaterial({ map: bk })); f.position.z = .02; b.position.z = -.02; b.rotation.y = Math.PI; g.add(e, f, b); return g; };

const scenes = {
  cover({ img }) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 50), bk = backTex(), main = card3(photoTex(img), bk), small = [];
    s.add(main); for (let i = 0; i < 9; i++) { const c = card3(bk, bk, .5, .7), a = i / 9 * 6.283; c.userData = { a, r: 1.75 + (i % 3) * .28, y: ((i * 37) % 10 / 10 - .5) * 3, z: -1.1 - (i % 4) * .5, v: .4 + (i % 5) * .14 }; small.push(c); s.add(c); }
    let px = 0, py = 0; const mv = e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }; addEventListener('pointermove', mv);
    return { s, cam, fit: a => { cam.position.z = 5.9 * Math.max(1, .82 / a); }, off: () => removeEventListener('pointermove', mv), tick(t) {
      const k = back(t / 1.3); main.rotation.set(py * .3 + Math.sin(t * .8) * .04, Math.PI * 2.5 * (1 - ease(t / 1.4)) + Math.sin(t * .7) * .24 + px * .6, .045); main.scale.setScalar(.4 + .6 * k); main.position.y = Math.sin(t * 1.1) * .04;
      small.forEach(c => { const u = c.userData, q = ease(t / 1.6); c.position.set(Math.cos(u.a + t * .1) * u.r * q, u.y * q + Math.sin(t * u.v + u.a) * .12, u.z + Math.sin(u.a + t * .1) * .3); c.rotation.set(t * u.v * .6 + u.a, t * u.v * .8, u.a); }); } };
  },
  deal({ n }) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), geo = rounded(1, 1.4, .1, 1).rotateX(-Math.PI / 2), tot = n.reduce((a, b) => a + b, 0), th = Math.min(.09, 3 / Math.max(...n)), col = [OR, TE, BK, 0x4a5351];
    s.add(new T.HemisphereLight(0xffffff, 0xa8b5b1, 2.2)); const l = new T.DirectionalLight(0xffffff, 2.4); l.position.set(3, 7, 5); s.add(l);
    const it = []; n.forEach((k, r) => { if (!k) return; const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: col[r], roughness: .55 }), k); m.frustumCulled = false; s.add(m); for (let i = 0; i < k; i++) it.push({ m, r, i, o: (i + .5) / k + r * .07 }); });
    const e = new T.EdgesGeometry(geo, 30), O = new T.Object3D(), top = Math.max(...n) * th;
    return { s, cam, fit: a => { const d = Math.max(11.5, 11.4 / a); cam.position.set(0, d * .42, d); cam.lookAt(0, top * .42, 0); }, off: () => e.dispose(), tick(t) {
      it.forEach(({ m, r, i, o }) => { const k = ease((t - .15 - o * 1.7) / .5), y = i * th + th / 2; O.position.set((r - 1.5) * 1.28 * k, y + (1 - k) * 5, (1 - k) * -2); O.rotation.set((1 - k) * 2, (((i * 7919 + r * 31) % 101) / 101 - .5) * .13 + (1 - k) * 4, 0); O.scale.set(k ? 1 : .001, th * .86, 1); m.setMatrixAt(i, (O.updateMatrix(), O.matrix)); m.instanceMatrix.needsUpdate = true; }); }, done: 2.7, tot };
  },
  table({ wr, best, worst, labels, hi }) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), g = new T.Group(); s.add(g);
    s.add(new T.HemisphereLight(0xffffff, 0x00463d, 2.1)); const l = new T.DirectionalLight(0xffffff, 2.6); l.position.set(-3, 8, 5); s.add(l);
    const tb = new T.Mesh(new T.CylinderGeometry(1.75, 1.6, .22, 64), new T.MeshStandardMaterial({ color: BK, roughness: .5 })); g.add(tb);
    const hat = new T.Group(), hm = new T.MeshStandardMaterial({ color: WH, roughness: .5 }), brim = new T.Mesh(new T.CylinderGeometry(.72, .72, .06, 40), hm), crown = new T.Mesh(new T.CylinderGeometry(.4, .46, .5, 40), hm), band = new T.Mesh(new T.CylinderGeometry(.47, .48, .13, 40), new T.MeshStandardMaterial({ color: OR })); crown.position.y = .27; band.position.y = .1; hat.add(brim, crown, band); hat.position.y = .15; g.add(hat);
    const bars = wr.map((v, i) => { const h = v == null ? .06 : .25 + v / 100 * 1.9, m = new T.Mesh(new T.CylinderGeometry(.27, .27, 1, 28).translate(0, .5, 0), new T.MeshStandardMaterial({ color: i + 1 === best ? (hi || OR) : i + 1 === worst ? BK : v == null ? GR : WH, roughness: .45 })), a = (i + .5) / 10 * 6.2832 + Math.PI / 2; m.position.set(Math.cos(a) * 2.3, -.1, Math.sin(a) * 2.3); m.userData.h = h; g.add(m); return m; }), v3 = new T.Vector3();
    return { s, cam, fit: a => { const d = Math.max(11.2, 12.6 / a); cam.position.set(0, d * .8, d * .62); cam.lookAt(0, .2, 0); }, tick(t) {
      g.rotation.y = 2.4 * (1 - ease(t / 1.8)) + Math.sin(t * .35) * .1; hat.rotation.y = t * .5; hat.position.y = .15 + 2 * (1 - back((t - .3) / .9));
      bars.forEach((m, i) => { m.scale.y = Math.max(.01, m.userData.h * back((t - .5 - i * .07) / .7)); v3.set(m.position.x, m.position.y + m.scale.y + .27, m.position.z).applyMatrix4(g.matrixWorld).project(cam); const e = labels[i]; e.style.left = (v3.x + 1) * 50 + '%'; e.style.top = (1 - v3.y) * 50 + '%'; e.style.zIndex = Math.round((1 - v3.z) * 1e4); }); } };
  }
};
export function unmount() { cancelAnimationFrame(raf); if (stop) stop(); stop = null; }
export function mount(host, kind, data) {
  unmount(); if (!R) return false;
  const S = scenes[kind](data); host.classList.add('live'); host.append(canvas);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); S.cam.aspect = w / h; S.fit(w / h); S.cam.updateProjectionMatrix(); }; size();
  const ro = new ResizeObserver(size); ro.observe(host); const t0 = performance.now();
  const loop = now => { const t = still ? 9 : (now - t0) / 1000; S.tick(Math.max(0, t)); S.s.updateMatrixWorld(); R.render(S.s, S.cam); if (!still && !(S.done && t > S.done)) raf = requestAnimationFrame(loop); };
  stop = () => { ro.disconnect(); if (S.off) S.off(); canvas.remove(); S.s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); };
  S.done && ro.observe(host); raf = requestAnimationFrame(loop); return true;
}
