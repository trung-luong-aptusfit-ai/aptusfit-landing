// The movement: time -> joint positions and bone rotations. No drawing. Metres, y up, z forward, his left = +x.
// Every rotation is "how far from the rest pose", so a bone at rest is the identity.
globalThis.makePose = (S, P, KEYS, DRIVE) => {
const I = Object.fromEntries(S.names.map((n, i) => [n, i])), H = S.head;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), unit = a => { const n = len(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const mix = (a, b, u) => a + (b - a) * u, mixv = (a, b, u) => a.map((v, i) => mix(v, b[i], u)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// matrices: three rows
const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), T = A => [0, 1, 2].map(j => A.map(r => r[j])), app = (A, v) => A.map(r => dot(r, v));
const axis = (a, w) => { const [x, y, z] = unit(a), c = Math.cos(w), s = Math.sin(w), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X = [1, 0, 0], Y = [0, 1, 0];
const frame = (d, h) => { const a = unit(d), b = unit(sub(h, a.map(v => v * dot(a, h)))); return T([a, b, cross(a, b)]); };   // direction and hinge -> frame
const turn = (d0, h0, d1, h1) => mul(frame(d1, h1), T(frame(d0, h0)));
const part = (A, B, u) => { // from rotation A towards B
  const D = mul(B, T(A)), c = clamp((D[0][0] + D[1][1] + D[2][2] - 1) / 2, -1, 1), w = Math.acos(c); if (w < 1e-5) return A;
  return mul(axis([D[2][1] - D[1][2], D[0][2] - D[2][0], D[1][0] - D[0][1]], w * u), A); };
// S = skeleton of one body, P = shape of the movement, KEYS = [seconds, depth], DRIVE = for movements where the feet move: seconds -> {lean, hip, mid, feet}
const LOOP = KEYS.at(-1)[0];
function curve(k, t) { let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  // smooth curve through the keys with flat tops (monotone cubic)
  const n = k.length, sl = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), m = j => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * k[i + 1][1] + (u3 - u2) * h * m(i + 1); }
const depth = t => curve(KEYS, ((t % LOOP) + LOOP) % LOOP);
function squat(d, p = P, o = {}) {
  const R = S.names.map(() => ID), pos = H.map(h => [...h]);
  const put = (n, r) => { const i = I[n], q = S.parent[i]; R[i] = r; if (q >= 0) pos[i] = add(pos[q], app(R[q], sub(H[i], H[q]))); };
  const lean = o.lean ?? p.lean0 + p.lean * d, pel = axis(X, lean * 1.0);
  const hip0 = H[I['upperleg01.L']], root = I.root;
  // pelvis: hips travel down and back
  const hipMid = o.hip ?? [0, mix(hip0[1] - p.stand, p.hipLow, d), -p.back * d + p.footZ];
  R[root] = pel; pos[root] = sub(hipMid, app(pel, sub([0, hip0[1], hip0[2]], H[root])));
  const spine = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'];
  spine.forEach((n, i) => put(n, axis(X, lean * (o.flat ? 1 : mix(1, .86, i / 4)))));
  const bar0 = [0, H[I['upperarm01.L']][1] + p.barY, p.barZ], free = o.hand, on = (n, q) => add(pos[I[n]], app(R[I[n]], sub(q, H[I[n]]))); let bar = on('spine01', bar0);
  const mid = o.mid ?? p.mid, slide = [0, 0, free ? (o.sz === undefined ? 0 : o.sz - on('spine01', H[I['upperarm01.L']])[2]) : mid - bar[2]]; for (const n of ['root', ...spine]) pos[I[n]] = add(pos[I[n]], slide); bar[2] = mid;   // the bar goes straight up and down over the middle of the foot
  const neck = lean * (o.flat ? 1 : .86), look = o.look ?? p.look; ['neck01', 'neck02', 'neck03', 'head'].forEach((n, i) => put(n, axis(X, mix(neck, look, (i + 1) / 4))));
  const chest = R[I.spine01];
  for (const [s, e] of [[1, '.L'], [-1, '.R']]) {
    const clav = mul(chest, axis([0, 0, 1], s * (o.lift ?? p.lift ?? -.03))); put('clavicle' + e, mul(axis(Y, -s * (o.clav ?? p.clav ?? .12)), clav)); put('shoulder01' + e, R[I['clavicle' + e]]); put('upperarm01' + e, chest);
  }
  // where the bar is when the hands lead it: hanging from straight arms, pulled to the belly, pressed up, or curled
  let grip = p.grip, fd1 = p.fd, ac1 = p.ac, off;
  if (free) { const sh = pos[I['upperarm01.L']], u0 = H[I['upperarm01.L']], e0 = H[I['lowerarm01.L']], w0 = H[I['wrist.L']], A1 = len(sub(e0, u0)), A2 = len(sub(w0, e0)), A = (A1 + A2) * .992; grip = free.grip; fd1 = free.fd; ac1 = free.ac;
    const palm = cross(unit(fd1), unit(ac1)); off = add(unit(fd1).map(v => -v * .066), palm, -.030); const reachY = (z, dir) => sh[1] + dir * Math.sqrt(Math.max(.0001, A * A - (grip + off[0] - sh[0]) ** 2 - (z + off[2] - sh[2]) ** 2)) - off[1];
    if (free.how === 'hang') { bar = [0, reachY(free.z, -1), free.z]; if (free.to) { const q = on('spine04', free.to); bar = mixv(bar, [0, q[1], q[2]], free.u); } }
    if (free.how === 'press') { const z0 = sh[2] + free.z0, z1 = sh[2] + free.z1, y0 = free.y0 + (free.rel ? sh[1] : 0), k = clamp((free.u - free.turn) / (1 - free.turn), 0, 1), z = mix(z0, z1, k * k * (3 - 2 * k)); bar = [0, mix(y0, reachY(z1, 1), free.u), z]; }
    if (free.how === 'curl') { const el = add(sh, unit([.10, -1, free.fore]), A1); const h = add(el, [0, -Math.cos(free.a), Math.sin(free.a)], A2); grip = h[0] - off[0]; bar = [0, h[1] - off[1], h[2] - off[2]]; } }
  for (const [s, e] of [[1, '.L'], [-1, '.R']]) {
    const m = v => [v[0] * s, v[1], v[2]];
    // leg: two bones between the hip and a foot that never moves
    put('upperleg01' + e, pel);
    const hip = pos[I['upperleg01' + e]], a0 = H[I['upperleg01' + e]], k0 = H[I['lowerleg01' + e]], f0 = H[I['foot' + e]];
    const F = o.feet?.[e], foot = F ? F.at : [s * p.stance, f0[1], f0[2]], l1 = len(sub(k0, a0)), l2 = len(sub(f0, k0)), yaw = axis(Y, s * p.toe), sole = F ? mul(yaw, axis(X, F.heel)) : yaw;
    const dir = sub(foot, hip), D = Math.min(len(dir), (l1 + l2) * .9995), u = unit(dir), pole = o.pole ? m(o.pole) : app(axis(Y, s * (o.knee ?? p.knee)), [0, 0, 1]), w = unit(sub(pole, u.map(v => v * dot(u, pole))));
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), knee = add(add(hip, u, x), w, h);
    const hinge = cross(w, u), rest = X;               // the axis the knee bends around
    const th = turn(sub(k0, a0), rest, sub(knee, hip), hinge), sh = turn(sub(f0, k0), rest, sub(foot, knee), hinge);
    put('upperleg01' + e, part(pel, th, .8)); put('upperleg01' + e, th); put('upperleg02' + e, th); put('lowerleg01' + e, sh); put('lowerleg02' + e, sh); put('knee' + e, part(th, sh, .5)); pos[I['knee' + e]] = add(pos[I['lowerleg01' + e]], app(R[I['knee' + e]], [0, 0, 1]), (p.cap ?? .012) * Math.sin(Math.acos(clamp(dot(unit(sub(knee, hip)), unit(sub(foot, knee))), -1, 1)) / 2)); put('foot' + e, sole); put('toe2-1' + e, yaw);
    // arm
    const sh1 = pos[I['upperarm01' + e]], u0 = H[I['upperarm01' + e]], e0 = H[I['lowerarm01' + e]], w0 = H[I['wrist' + e]], C = pos[I.spine01];
    const hand = free ? add(bar, m([grip + off[0], off[1], off[2]])) : add(bar, app(chest, [s * p.grip, p.wy, p.wz])), ep = o.elbow || [p.ex, p.ey, p.ez];
    const a1 = len(sub(e0, u0)), a2 = len(sub(w0, e0)), v = sub(hand, sh1), E = Math.min(len(v), (a1 + a2) * .999), q = unit(v), po = app(chest, m(ep)), ww = unit(sub(po, q.map(z => z * dot(q, po))));
    const y = (a1 * a1 - a2 * a2 + E * E) / (2 * E), g = Math.sqrt(Math.max(0, a1 * a1 - y * y)), elbow = add(add(sh1, q, y), ww, g);
    const hg0 = cross(sub(e0, u0), sub(w0, e0)), hg1 = cross(sub(elbow, sh1), sub(hand, elbow)), up = turn(sub(e0, u0), hg0, sub(elbow, sh1), hg1), lo = turn(sub(w0, e0), hg0, sub(hand, elbow), hg1);
    put('upperarm01' + e, part(chest, up, .55)); const keep = turn(sub(e0, u0), app(T(R[I['upperarm01' + e]]), app(R[I['upperarm01' + e]], hg0)), sub(elbow, sh1), app(R[I['upperarm01' + e]], hg0));
    put('upperarm01' + e, part(keep, up, .5)); put('upperarm02' + e, up); put('lowerarm01' + e, lo);
    // hand: fingers towards the middle, back of the hand up and forward
    const k3 = H[I['finger3-1' + e]], across0 = sub(H[I['finger2-1' + e]], H[I['finger5-1' + e]]);
    const fd = free ? m(fd1) : app(chest, m(p.fd)), ac = free ? m(ac1) : app(chest, m(p.ac));
    const hd = turn(sub(k3, w0), across0, fd, ac); put('lowerarm02' + e, part(lo, turn(sub(w0, e0), app(T(hd), sub(hand, elbow)), sub(w0, e0), app(T(hd), sub(hand, elbow))), 0)); put('lowerarm02' + e, lo); put('wrist' + e, hd);
    const curl = p.curl, bend0 = unit(across0);
    const pn = unit(cross(sub(k3, w0), across0)), hdir = unit(sub(k3, w0));
    for (let f = 1; f <= 5; f++) { let sum = 0; const f0 = unit(sub(H[I[`finger${f}-2${e}`]], H[I[`finger${f}-1${e}`]])), fd0 = unit(sub(f0, pn.map(z => z * dot(f0, pn)))), to = unit(add(hdir.map(z => z * .85), fd0, .15)), hinge0 = f === 1 ? bend0 : unit(cross(pn, to)), close = f === 1 ? ID : turn(fd0, pn, to, pn); for (let j = 1; j <= 3; j++) { sum += f === 1 ? (j > 1 ? globalThis.THUMB?.[1] ?? .35 : globalThis.THUMB?.[2] ?? 0) : curl[j - 1]; const th = f === 1 ? axis(unit(sub(k3, w0)), (globalThis.THUMB?.[0] ?? p.thumb ?? .8) * s) : ID; put(`finger${f}-${j}${e}`, f === 1 ? mul(mul(hd, th), axis(bend0, sum * (p.sign ?? -1) * s)) : mul(hd, mul(axis(hinge0, sum * (dot(hinge0, bend0) < 0 ? 1 : -1) * s), close))); } }
  }
  return {R, pos, bar, chest, toe: p.toe, bench: o.bench};
}
const at = (t, p) => DRIVE ? squat(0, P, DRIVE(((t % LOOP) + LOOP) % LOOP, api)) : squat(depth(t), p);
const api = {H, at, squat, depth, curve, LOOP, P, I, add, sub, dot, cross, unit, app, T, mul, axis, len, mix}; return api;
};
