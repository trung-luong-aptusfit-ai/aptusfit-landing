// Standing still, arms a little away from the body: the pose for the heat map. Every rotation is "how far from the rest pose".
globalThis.STAND = {};
for (const x of 'mf') { const L = LEAN, H = L[x].head, nm = L.names, I = Object.fromEntries(nm.map((n, i) => [n, i])), P = LEAN_POSES[x], {axis, mul, app, cross, unit, dot, sub, add} = P;
  const D = Math.PI / 180, ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], rot = (a, b) => { a = unit(a); b = unit(b); const c = dot(a, b); return c > .99999 ? ID : axis(cross(a, b), Math.acos(c)); };
  STAND[x] = (o = {}) => { const R = nm.map(() => ID), pos = H.map(h => [...h]);
    nm.forEach((n, i) => { const s = n.endsWith('.R') ? -1 : 1, q = L.parent[i], up = q >= 0 ? R[q] : ID, to = (a, b, d) => { const v = app(up, sub(H[I[b]], H[I[a]])); return mul(rot(v, [d[0] * s, d[1], d[2]]), up); }, e = n.slice(-2), b = n.slice(0, -2); let r = up;
      const A = o.arm ?? (x === 'm' ? 15 : 13);
      if (n === 'neck01') r = axis([1, 0, 0], -(o.neck ?? 9) * D);
      if (n === 'head') r = axis([1, 0, 0], 1 * D);
      if (b === 'clavicle') r = axis([0, 0, 1], s * (o.clav ?? 3) * D);
      if (b === 'upperleg01') r = to(n, 'lowerleg01' + e, [Math.sin((o.leg ?? 3.2) * D), -1, .0]);
      if (b === 'lowerleg01') r = to(n, 'foot' + e, [Math.sin(1.6 * D), -1, -.012]);
      if (b === 'foot') r = axis([0, 1, 0], s * 7 * D);
      if (b === 'upperarm01') { const full = to(n, 'lowerarm01' + e, [Math.sin(A * D), -Math.cos(A * D), -.05]); R.full = full; r = mul(axis([0, 0, 1], s * 9 * D), full); }
      if (b === 'upperarm02') r = R.full;
      if (b === 'lowerarm01') r = to(n, 'wrist' + e, [Math.sin((A - 7) * D), -Math.cos((A - 7) * D), .17]);
      if (b === 'wrist') { const h = [.06 * s, -1, .14]; r = mul(axis(h, s * (o.palm ?? 22) * D), to(n, 'finger3-1' + e, [.06, -1, .14])); }
      const f = b.match(/^finger([2-5])-([123])$/); if (f) { const ac = app(up, sub(H[I['finger2-1' + e]], H[I['finger5-1' + e]])); const hd = app(R[I['wrist' + e]], sub(H[I['finger3-1' + e]], H[I['wrist' + e]])); if (f[2] === '1') { const fd = app(up, sub(H[I[`finger${f[1]}-2${e}`]], H[i])), k = unit(add(unit(hd).map(v => v * .62), unit(fd), .38)); r = mul(rot(fd, k), up); } r = mul(axis(ac, -s * [10, 17, 11][f[2] - 1] * (.8 + .12 * f[1]) * D), r); }
      if (b === 'finger1-1') { const w = R[I['wrist' + e]], hd = app(w, sub(H[I['finger3-1' + e]], H[I['wrist' + e]])), td = app(up, sub(H[I['finger1-3' + e]], H[i])); r = mul(rot(td, add(unit(hd).map(v => v * .45), unit(td), .55)), up); }
      R[i] = r; if (q >= 0) pos[i] = add(pos[q], app(R[q], sub(H[i], H[q]))); });
    const fall = Math.min(pos[I['foot.L']][1] - H[I['foot.L']][1], pos[I['foot.R']][1] - H[I['foot.R']][1]); for (const p of pos) p[1] -= fall;
    return {R, pos, bar: null, toe: .1}; }; }
