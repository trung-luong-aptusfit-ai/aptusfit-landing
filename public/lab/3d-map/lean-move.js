// The movements for both bodies. Lengths in metres for the man; the woman's are scaled by her leg and her frame.
const M_ = (a, b, u) => a + (b - a) * u;
globalThis.LEAN_MOVES = {squat: {}, lunge: {}, deadlift: {}, bench: {}, press: {}, row: {}, curl: {}};
for (const x of ['m', 'f']) { const L = globalThis.LEAN, S = {names: L.names, parent: L.parent, head: L[x].head}, g = n => S.head[S.names.indexOf(n)], leg = g('upperleg01.L')[1] / .9407, frame = g('upperarm01.L')[0] / .2, foot = g('foot.L'), ball = g('toe2-1.L'), mid = foot[2] + (ball[2] - foot[2]) * .42;
  // The bar lies on the shelf of the upper back, pressed 4 mm into it; measured on the posed skin of each body.
  const P = {hipLow: .40 * leg, back: 0, footZ: 0, lean: .62, lean0: .03, stance: .20 * leg, toe: .33, knee: .39, stand: .018, look: .05, clav: -.10, lift: .06, barY: .045 * frame + .045, barZ: g('neck01')[2] - .105 * frame + (x === 'm' ? .0315 : .028), mid, grip: .36 * frame, wy: -.066, wz: -.030, fd: [-.08, .97, .12], ac: [-1, -.08, 0], curl: [1.25, 1.35, .8], thumb: .5, ex: .30, ey: -1, ez: -.35};
  LEAN_MOVES.squat[x] = makePose(S, P, [[0, 0], [.5, 0], [1.1, .22], [2.4, 1], [2.75, 1], [3.7, .3], [4.3, 0], [4.8, 0]]);
  // Reverse lunge: one foot stays, the other steps back onto its ball, then the back knee goes straight down. Left and right take turns.
  const REP = 4.3, STEP = [[0, 0], [.35, 0], [1.15, 1], [3.05, 1], [3.9, 0], [REP, 0]], DOWN = [[0, 0], [.35, 0], [1.15, .50], [2.0, 1], [2.25, 1], [3.05, .50], [3.9, 0], [REP, 0]], LIFT = [[0, 0], [.35, 0], [.75, 1], [1.15, 0], [3.05, 0], [3.45, 1], [3.9, 0], [REP, 0]];
  const Q = {...P, stand: .006, stance: .105 * leg, toe: .06, knee: .08, low: .535 * leg, reach: .82 * leg, shift: .43 * leg, heel: 1.05};
  LEAN_MOVES.lunge[x] = makePose(S, Q, [[0, 0], [2 * REP, 0]], (t, M) => { const back = t < REP ? '.R' : '.L', q = t % REP, u = M.curve(STEP, q), v = M.curve(DOWN, q), l = M.curve(LIFT, q), feet = {};
    for (const [s, e] of [[1, '.L'], [-1, '.R']]) { const moves = e === back, heel = moves ? Q.heel * Math.min(1, u * 1.15) : 0, B = [s * Q.stance, ball[1] + (moves ? .05 * l : 0), ball[2] - (moves ? Q.reach * u : 0)], turn = M.mul(M.axis([0, 1, 0], s * Q.toe), M.axis([1, 0, 0], heel)); feet[e] = {at: M.add(B, M.app(turn, [0, foot[1] - ball[1], foot[2] - ball[2]])), heel}; }
    const side = (back === '.R' ? 1 : -1) * .045 * leg * M.curve([[0, 0], [.4, 1], [.8, .8], [1.15, .35], [2, .1], [2.25, .1], [3.05, .35], [3.4, .8], [3.8, 1], [REP, 0]], q);
    return {lean: .12 + .08 * v, hip: [side, M.mix(foot[1] + (g('upperleg01.L')[1] - foot[1]) - Q.stand, Q.low, v), 0], mid: mid - Q.shift * v * (.95 + .05 * v), feet}; });
  const hipY = g('upperleg01.L')[1], wide = (w, toe, knee) => ({...P, stance: w * leg, toe, knee, stand: .006}), flat = {fd: [0, -1, 0], ac: [-1, 0, 0]}, top = hipY - .006;
  // Deadlift: hips and shoulders rise, the bar hangs from straight arms and stays close to the legs. It starts and ends with the plates on the floor.
  { const Z = mid + .06, pose = (d, hb) => ({lean: .02 + 1.20 * d ** .55, look: .02 + .55 * d, hip: [0, M_(top, hb, d ** 2.1), 0], sz: M_(.012, Z + .040, d ** .8), knee: .16, elbow: [.25, 0, -1], clav: .02, lift: 0, hand: {how: 'hang', z: Z, grip: .285 * frame, ...flat}}), Q = wide(.125, .16, .16); const T = makePose(S, Q, [[0, 0], [1, 0]], t => ({})); let a = .3 * leg, b = .85 * leg; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; T.squat(0, Q, pose(1, c)).bar[1] < .2005 ? a = c : b = c; }
    LEAN_MOVES.deadlift[x] = makePose(S, Q, [[0, 1], [.5, 1], [1.9, 0], [2.4, 0], [4.0, 1], [4.4, 1]], (t, M) => pose(M.curve([[0, 1], [.5, 1], [1.9, 0], [2.4, 0], [4.0, 1], [4.4, 1]], t), a)); }
  // Bent-over row: the back stays still, the elbows go up and back.
  { const Q = wide(.15, .12, .12), K = [[0, 0], [.4, 0], [1.3, 1], [1.55, 1], [2.8, 0], [3.1, 0]], bel = g('upperleg01.L')[1] + (g('neck01')[1] - g('upperleg01.L')[1]) * .40;
    LEAN_MOVES.row[x] = makePose(S, Q, K, (t, M) => { const u = M.curve(K, t); return {lean: .98, look: .55, hip: [0, top - .085 * leg, 0], sz: mid + .10, knee: .12, elbow: [.42, .05, -1], clav: .10 - .22 * u, lift: 0, hand: {how: 'hang', z: mid + .10, grip: .27 * frame, ...flat, to: [0, bel, x === 'm' ? .205 : .180], u}}; }); }
  // Overhead press: from the collarbone, past the face, to straight arms above the shoulders.
  { const Q = wide(.13, .14, .14), K = [[0, 0], [.45, 0], [1.6, 1], [1.95, 1], [3.3, 0], [3.7, 0]];
    LEAN_MOVES.press[x] = makePose(S, Q, K, (t, M) => { const u = M.curve(K, t); return {lean: -.05 + .07 * u, look: -.08 * (1 - u), hip: [0, top, 0], sz: .015, knee: .14, elbow: [.42, -1, .25 - .1 * u], clav: -.05, lift: .05 + .34 * u, hand: {how: 'press', rel: true, y0: .03, z0: .150, z1: .01, turn: .45, u, grip: .27 * frame, fd: [0, 1, -.12 * (1 - u)], ac: [-1, 0, 0]}}; }); }
  // Biceps curl: the upper arms stay still, only the forearms move.
  { const Q = wide(.12, .12, .12), K = [[0, 0], [.4, 0], [1.4, 1], [1.7, 1], [3.1, 0], [3.4, 0]];
    LEAN_MOVES.curl[x] = makePose(S, Q, K, (t, M) => { const u = M.curve(K, t), a = .42 + 1.88 * u; return {lean: .02, look: .06, hip: [0, top, 0], sz: .01, knee: .12, elbow: [.12, -.25, -1], clav: .02, lift: 0, hand: {how: 'curl', a, fore: .19 + .05 * u, fd: [0, -Math.cos(a), Math.sin(a)], ac: [1, 0, 0]}}; }); }
  // Bench press: back on the bench, feet on the floor, the bar goes from the lower chest to above the shoulders.
  { const Q = {...wide(.27, .30, .3)}, K = [[0, 1], [.45, 1], [1.75, 0], [2.0, 0], [3.1, 1], [3.6, 1]], seat = .45, back = x === 'm' ? .096 : .088, chest = seat + (x === 'm' ? .264 : .246), fz = .40 * leg, feet = {'.L': {at: [.27 * leg, foot[1], fz], heel: 0}, '.R': {at: [-.27 * leg, foot[1], fz], heel: 0}};
    LEAN_MOVES.bench[x] = makePose(S, Q, K, (t, M) => { const u = M.curve(K, t); return {flat: true, bench: true, lean: -Math.PI / 2, look: -Math.PI / 2 - (x === 'm' ? .34 : 0), hip: [0, seat + back, 0], feet, pole: [.35, 1, .45], elbow: [1, -.55, -.75], clav: -.02, lift: -.02, hand: {how: 'press', y0: chest + .014, z0: .16 * frame, z1: .03, turn: 0, u, grip: .37 * frame, fd: [0, 1, 0], ac: [-1, 0, 0]}}; }); }
}
globalThis.LEAN_POSES = LEAN_MOVES.squat;
