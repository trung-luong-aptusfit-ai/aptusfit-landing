// Round 2: one body, two styles (solid, see-through), any number of muscles in different strengths. WebGL2, no library.
(() => {
const VERT = `#version 300 es
precision highp float;
in vec3 p,n,t;in vec2 uv;in uvec4 bi;in vec4 bw;in float mt;uniform vec4 B[210];uniform vec3 R,U,V,LR,LU,L;uniform vec4 cam,view;uniform highp int pass;uniform float floorY;
out vec3 N,T,P,S;out vec2 tx;out float M;
void main(){mat3x4 m=mat3x4(0.);for(int i=0;i<4;i++){int b=int(bi[i])*3;m+=bw[i]*mat3x4(B[b],B[b+1],B[b+2]);}
vec3 q=vec4(p,1.)*m;P=q;N=vec4(n,0.)*m;T=vec4(t,0.)*m;tx=uv;M=mt;vec3 c=q-vec3(0,.87,0);vec3 s=vec3(dot(c,LR),dot(c,LU),dot(c,L));S=s;
if(pass==1){gl_Position=vec4(s.xy/1.25,-s.z/2.,1);return;}
float w=1.-cam.w*dot(c,V);gl_Position=vec4((cam.x*w+cam.z*dot(c,R))*view.x,(cam.y*w+cam.z*dot(c,U))*view.y,(-dot(c,V)*.5-(mt>.5&&mt<1.5?.009:0.))*w,w);}`;   // cloth always lies on top of the skin it covers
const FRAG = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 N,T,P,S;in vec2 tx;in float M;out vec4 O;uniform sampler2D skin;uniform sampler2D mask;uniform sampler2DShadow sh;uniform highp int pass;uniform vec3 V,L,U,ramp[4],gl0,gl1;uniform float detail,glow,light;
uniform vec4 blob[5];
vec3 heatC(float t){t=clamp(t,0.,1.)*3.;return mix(mix(ramp[0],ramp[1],clamp(t,0.,1.)),mix(ramp[2],ramp[3],clamp(t-2.,0.,1.)),smoothstep(1.,2.,t));}
float lit(){vec3 c=vec3(S.xy/1.25*.5+.5,-S.z/4.+.5-.0035);float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(sh,c+vec3(x,y,0)*vec3(2.6/1024.));return s/9.;}
void main(){if(pass==1)return;
vec4 k=texture(skin,tx);float cloth=step(.5,M)*step(M,1.5),iron=step(1.5,M),body=1.-cloth-iron;vec2 mk=texture(mask,tx).xy;float heat=mk.x/max(mk.y,.02),a=iron>0.?0.:smoothstep(.22,.78,mk.y)*glow*(cloth>.5?.62:1.);vec3 hc=heatC(heat);
if(pass==2){O=vec4(sqrt(hc)*vec3(.6,.8,1.),1.)*a*(.25+.75*heat);return;}
vec3 n=normalize(N),t=normalize(T-n*dot(n,T)),b=cross(n,t);float glass=pass>2?1.:0.;vec2 g=atanh(clamp((k.xy*255.-128.)/127.,-.97,.97))*body*mix(detail,max(detail,.8),a);n=normalize(n-g.x*t-g.y*b);
float line=(1.-smoothstep(.10,.60,k.z))*body,form=smoothstep(.15,.62,k.z)*(1.-cloth)+cloth*.6;
if(glass>.5&&iron<.5){ // see-through: bright rim, clear middle, muscle borders as fine lines of light
float q=abs(dot(n,V)),q0=abs(dot(normalize(N),V)),f=pow(1.-q,2.1),f0=pow(1.-q0,2.6),far=pass==3?1.:0.,up=.5+.5*dot(n,L);
vec3 c=mix(gl0,gl1,clamp(f*1.15+line*.30*detail*(1.-far)+.18*up*up,0.,1.));float al=mix(.17+.20*up*up+.70*f+.26*line*(1.-f)*detail,.07+.42*f0,far);
c*=mix(.72+.42*up,1.,light);float ha=a*mix(.62+.34*form,.12,far);
vec3 he=hc*mix(.16+1.12*up*up*(.40+.60*form)+.45*f,mix(1.3,.95,form)*mix(.62,1.12,up),light)+vec3(.55,.75,1.)*pow(up,7.)*.12*(1.-light);
al=mix(al,max(al,.93),ha);c=mix(c,he,ha);O=vec4(sqrt(clamp(c,0.,1.))*al,al);return;}
if(!gl_FrontFacing)n=-n;
float s=lit(),d=dot(n,L),v=max(dot(n,V),0.),key=smoothstep(-.35,1.,d)*mix(.45,1.,s),sky=.5+.5*n.y;
float ao=1.;for(int i=0;i<5;i++){vec3 r=blob[i].xyz-P;float l=length(r),q=blob[i].w;ao*=1.-.5*clamp(dot(n,r/l)*.6+.4,0.,1.)*q*q/(l*l+q*q);}
float lg=(.24*sky+.10+.92*key)*ao*mix(.55,1.,smoothstep(.0,.55,v)),h=pow(max(dot(n,normalize(L+V)),0.),mix(22.,60.,iron))*s;
vec3 c=vec3(.60,.605,.615)*body+vec3(.088,.090,.094)*cloth+(M>2.5?vec3(.150,.151,.154):vec3(.21,.212,.216))*iron;
c*=1.-.30*detail*line;c=mix(c,hc*.55,a);
c=c*lg*1.16+h*(.07+.10*iron+.05*a);c+=vec3(.10,.115,.14)*pow(1.-v,3.)*(.35+.65*sky)*(1.-.5*cloth-.75*iron);c+=hc*a*(.06+.38*form)*(.45+.75*lg)*(.35+.75*v)*(.6+.4*ao)*mix(1.,.55,light);c=c/(1.+.18*c);O=vec4(sqrt(clamp(c,0.,1.)),1);}`;
const FV = `#version 300 es
uniform vec3 R,U,V;uniform vec4 cam,view;out vec2 f;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;f=q*1.1;vec3 c=vec3(f.x,-.87,f.y);float w=1.-cam.w*dot(c,V);gl_Position=vec4((cam.x*w+cam.z*dot(c,R))*view.x,(cam.y*w+cam.z*dot(c,U))*view.y,-dot(c,V)*.5*w+.002,w);}`;
const FF = `#version 300 es
precision highp float;in vec2 f;out vec4 O;uniform vec4 feet[2];uniform vec4 hipS;void main(){float a=0.;for(int i=0;i<2;i++){vec2 d=f-feet[i].xy;float c=cos(feet[i].z),s=sin(feet[i].z);d=vec2(c*d.x-s*d.y,s*d.x+c*d.y);a=max(a,(.42-.34*feet[i].w)*exp(-dot(d/vec2(.055,.13),d/vec2(.055,.13))));}
vec2 e=(f-hipS.xy)/vec2(.34,.27);a=1.-(1.-a)*(1.-hipS.z*exp(-dot(e,e)));O=vec4(0,0,0,a);}`;
const QV = `#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(q*2.-1.,0,1);}`;
const QF = `#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform sampler2D im;uniform vec2 dir;uniform float halo;
void main(){if(halo>0.){vec4 g=texture(im,q);O=vec4(g.rgb,g.a*.55)*halo*(1.-.65*g.a);return;}vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=k*texture(im,q+dir*float(i));w+=k;}O=s/w;}`;   // light around the working muscles
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), D = globalThis.LEAN;
const unzip = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function pixels(b) { const im = await createImageBitmap(new Blob([b], {type: 'image/webp'}), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0); return [x.getImageData(0, 0, im.width, im.height).data, im.width, im.height]; }
// the bar: turned shapes along x, as [x, radius, material]
function iron() { const v = [], ix = [], G = globalThis.IRON_G || 28, turn = pts => { for (let k = 0; k + 1 < pts.length; k++) { const [x0, r0, m] = pts[k], [x1, r1] = pts[k + 1], l = Math.hypot(x1 - x0, r1 - r0) || 1, nx = (r0 - r1) / l, nr = (x1 - x0) / l, o = v.length; for (let i = 0; i <= G; i++) { const a = i / G * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); for (const [x, r] of [[x0, r0], [x1, r1]]) v.push([x, r * c, r * s, nx, nr * c, nr * s, m]); if (i < G) { const q = o + 2 * i; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } } };
  turn([[-.60, .0135, 2], [.60, .0135, 2]]); for (const s of [1, -1]) { const t = p => turn(s > 0 ? p : p.map(([x, r], i) => [-x, r, p[Math.max(0, i - 1)][2]]).reverse().map((q, i, a) => [q[0], q[1], (p[p.length - 2 - i] || p[0])[2]]));
    t([[.60, .0, 2], [.60, .032, 2], [.622, .032, 2], [.622, .024, 2], [.86, .024, 2], [.863, .021, 2], [.863, 0, 2]]);
    t([[.632, .024, 3], [.632, .060, 3], [.640, .066, 3], [.640, .160, 3], [.630, .172, 3], [.630, .196, 3], [.634, .200, 3], [.676, .200, 3], [.680, .196, 3], [.680, .172, 3], [.670, .160, 3], [.670, .066, 3], [.678, .060, 3], [.678, .024, 3]]); t([[.682, .024, 2], [.682, .040, 2], [.712, .040, 2], [.712, .024, 2]]); } const nBar = v.length, iBar = ix.length;
  // the bench: soft-edged boxes, [middle, half size, edge]
  const box = ([cx, cy, cz], [a, b, c], e) => { for (const [ax, sg] of [0, 1, 2].flatMap(i => [[i, 1], [i, -1]])) { const h = [a, b, c], p = (ax + 1) % 3, q = (ax + 2) % 3, o = v.length; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const rim of [0, 1]) { const P = [0, 0, 0], N = [0, 0, 0]; P[ax] = sg * (h[ax] - (rim ? e : 0)); P[p] = i * (h[p] - (rim ? 0 : e)); P[q] = j * (h[q] - (rim ? 0 : e)); N[ax] = sg; if (rim) { N[p] = i; N[q] = j; } const l = Math.hypot(...N); v.push([cx + P[0], cy + P[1], cz + P[2], ...N.map(z => z / l), 3]); } const t = (...k) => ix.push(...(sg > 0 ? k : [k[0], k[2], k[1]]).map(z => o + z)); t(0, 2, 6); t(0, 6, 4); for (const [i, j] of [[0, 2], [2, 6], [6, 4], [4, 0]]) { t(i, i + 1, j + 1); t(i, j + 1, j); } } };
  box([0, .41, -.47], [.145, .04, .60], .012); for (const z of [.02, -.95]) { box([0, .20, z], [.03, .17, .03], .005); box([0, .02, z], [.21, .02, .03], .005); } box([0, .10, -.465], [.022, .022, .46], .005);
  return {v, ix, nBar, iBar}; }
// where the light comes from: working groups on, everything else off, then blurred so it fades out softly
const masks = {}; function maskOf(idt, iw, heat) { const key = JSON.stringify(heat); if (masks[key]) return masks[key]; const w = iw / 2, o = new Uint8Array(w * w * 2), val = D.groups.map(g => heat[g] || 0); for (let ch = 0; ch < 2; ch++) { const on = val.map(z => z > 0 ? 63.75 * (ch ? 1 : z) : 0); let a = new Float32Array(w * w), b = new Float32Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = 2 * y * iw + 2 * x; a[y * w + x] = on[idt[i]] + on[idt[i + 1]] + on[idt[i + iw]] + on[idt[i + iw + 1]]; }
  const r = 3, n = 2 * r + 1; for (let p = 0; p < 4; p++) { for (let y = 0; y < w; y++) { let s = a[y * w] * (r + 1); for (let i = 1; i <= r; i++) s += a[y * w + i - 1]; for (let x = 0; x < w; x++) { s += a[y * w + Math.min(w - 1, x + r)] - (x ? a[y * w + Math.max(0, x - r - 1)] : a[y * w]); b[x * w + y] = s / n; } } [a, b] = [b, a]; } for (let i = 0; i < w * w; i++) o[2 * i + ch] = Math.max(0, Math.min(255, a[i])); } return masks[key] = o; }
let tex2; const loadTex = () => tex2 ??= (async () => { const [[sk, w], idt] = await Promise.all([pixels(bytes(D.skin)), unzip(bytes(D.ids))]), iw = Math.sqrt(idt.length); for (let i = iw; i < idt.length; i++) idt[i] ^= idt[i - iw]; const tex = new Uint8Array(w * w * 4), pl = w * w * 4; for (let i = 0; i < w * w; i++) { for (let k = 0; k < 4; k++) tex[4 * i + k] = sk[k * pl + 4 * i]; } return {tex, w, idt, iw}; })();
const loaded = {}, load = sex => loaded[sex] ??= (async () => {
  const X = D[sex], [T, raw] = await Promise.all([loadTex(), unzip(bytes(X.mesh))]), {n, c} = X;
  let o = 0; const take = (A, n) => { const a = new A(raw.buffer.slice(o, o + n * A.BYTES_PER_ELEMENT)); o += n * A.BYTES_PER_ELEMENT; return a; };
  const undo = (rows, m) => { const n = rows * m, lo = take(Uint8Array, n), hi = take(Uint8Array, n), a = new Uint16Array(n); for (let r = 0; r < rows; r++) { let p = 0; for (let i = r * m; i < (r + 1) * m; i++) { const z = lo[i] | hi[i] << 8; p += (z >> 1) ^ -(z & 1); a[i] = p; } } return a; };
  const pq = undo(3, n), bi = take(Uint8Array, 4 * n), bw = take(Uint8Array, 4 * n), cp = undo(1, c), uq = undo(2, c).map(z => Math.min(65535, z * 4)), mt = take(Uint8Array, c), it = undo(3, X.t / 3), ib = new Uint16Array(X.t); for (let i = 0; i < X.t / 3; i++) for (let k = 0; k < 3; k++) ib[3 * i + k] = it[k * X.t / 3 + i];
  const pos = new Float32Array(3 * n), nor = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[3 * i + k] = X.lo[k] + (X.hi[k] - X.lo[k]) * pq[k * n + i] / 16383;
  const Ir = iron(), all = c + Ir.v.length, tan = new Float32Array(3 * c), v = 52, buf = new ArrayBuffer(v * all), f = new Float32Array(buf), u = new Uint8Array(buf);
  for (let i = 0; i < X.t; i += 3) { const a = cp[ib[i]], b = cp[ib[i + 1]], d = cp[ib[i + 2]], e1 = [0, 1, 2].map(k => pos[3 * b + k] - pos[3 * a + k]), e2 = [0, 1, 2].map(k => pos[3 * d + k] - pos[3 * a + k]), m = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    for (const j of [a, b, d]) for (let k = 0; k < 3; k++) nor[3 * j + k] += m[k];
    const [A, B, C] = [ib[i], ib[i + 1], ib[i + 2]], v1 = uq[c + B] - uq[c + A], v2 = uq[c + C] - uq[c + A], s = Math.sign((uq[B] - uq[A]) * v2 - (uq[C] - uq[A]) * v1); for (const j of [A, B, C]) for (let k = 0; k < 3; k++) tan[3 * j + k] += (e1[k] * v2 - e2[k] * v1) * s / 65535; }
  for (let i = 0; i < c; i++) { const j = cp[i], q = i * 13, l = Math.hypot(nor[3 * j], nor[3 * j + 1], nor[3 * j + 2]) || 1, tl = Math.hypot(tan[3 * i], tan[3 * i + 1], tan[3 * i + 2]);
    for (let k = 0; k < 3; k++) { f[q + k] = pos[3 * j + k]; f[q + 3 + k] = nor[3 * j + k] / l; f[q + 6 + k] = tl ? tan[3 * i + k] / tl : [.3, .5, .81][k]; } new Uint16Array(buf, i * v + 36, 2).set([uq[i], 65535 - uq[c + i]]); for (let k = 0; k < 4; k++) { u[i * v + 40 + k] = bi[k * n + j]; u[i * v + 44 + k] = bw[k * n + j]; } f[q + 12] = mt[i]; }
  Ir.v.forEach((p, i) => { const q = (c + i) * 13; for (let k = 0; k < 6; k++) f[q + k] = p[k]; f[q + 6] = .6; f[q + 7] = .64; f[q + 8] = .48; u[q * 4 + 40] = i < Ir.nBar ? 68 : 69; u[q * 4 + 44] = 255; f[q + 12] = p[6]; });
  const ix = new Uint16Array(X.t + Ir.ix.length); ix.set(ib); Ir.ix.forEach((q, i) => ix[X.t + i] = c + q); const M = {buf, ix, t: X.t, part: X.part, bar: Ir.iBar, iron: Ir.ix.length, H: X.head, cp, uq, n, c, ...T}; return globalThis.FIG_SMOOTH ? FIG_SMOOTH(M) : M;
})();
// colours in linear light, weak to strong; [on dark, on light]
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2);
const RAMPS = {blue: [['#1b3260', '#1c52c4', '#2492ff', '#6ccbff'], ['#b9d4ff', '#5fa0ff', '#1f63f0', '#0b2f9e']], warm: [['#2b4bb8', '#8a3fd6', '#ff5a3c', '#ffd34d'], ['#8fb4ff', '#a05be0', '#f0503a', '#c81e1e']]};
for (const k in RAMPS) RAMPS[k] = RAMPS[k].map(l => l.map(hex));
const GLASS = [['#2b4668', '#a9d4ff'], ['#93a8c0', '#28487a']].map(l => l.map(hex));
async function create(canvas, sex, pose, opt = {}) {
  const M = await load(sex), gl = canvas.getContext('webgl2', {antialias: true, alpha: true, premultipliedAlpha: true, ...opt}); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return {p, u: n => u[n] ??= gl.getUniformLocation(p, n)}; };
  const A = prog(VERT, FRAG), Fl = prog(FV, FF), vao = gl.createVertexArray(), none = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.ix, gl.STATIC_DRAW);
  const at = (n, size, type, norm, off, int) => { const l = gl.getAttribLocation(A.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); int ? gl.vertexAttribIPointer(l, size, type, 52, off) : gl.vertexAttribPointer(l, size, type, norm, 52, off); };
  at('p', 3, gl.FLOAT, false, 0); at('n', 3, gl.FLOAT, false, 12); at('t', 3, gl.FLOAT, false, 24); at('uv', 2, gl.UNSIGNED_SHORT, true, 36); at('bi', 4, gl.UNSIGNED_BYTE, false, 40, true); at('bw', 4, gl.UNSIGNED_BYTE, true, 44); at('mt', 1, gl.FLOAT, false, 48);
  const set = (o) => { for (const k in o) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], o[k]); }, E = gl.CLAMP_TO_EDGE;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, M.w, M.w, 0, gl.RGBA, gl.UNSIGNED_BYTE, M.tex); gl.generateMipmap(gl.TEXTURE_2D); set({MIN_FILTER: gl.LINEAR_MIPMAP_LINEAR, MAG_FILTER: gl.LINEAR, WRAP_S: E, WRAP_T: E});
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); set({MIN_FILTER: gl.LINEAR, MAG_FILTER: gl.LINEAR, WRAP_S: E, WRAP_T: E}); let shown = null;
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT16, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_SHORT, null); set({MIN_FILTER: gl.LINEAR, MAG_FILTER: gl.LINEAR, WRAP_S: E, WRAP_T: E, COMPARE_MODE: gl.COMPARE_REF_TO_TEXTURE, COMPARE_FUNC: gl.LEQUAL}); const dt = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // two small pictures for the halo, an eighth of the size, remade when the canvas changes size
  const Q = prog(QV, QF), size = () => [Math.max(1, canvas.width >> 3), Math.max(1, canvas.height >> 3)]; let [hw, hh] = size(), rb; const room = () => { for (const {t} of halo) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, hw, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, hw, hh); }; gl.activeTexture(gl.TEXTURE4); const halo = [0, 1].map(i => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, hw, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); set({MIN_FILTER: gl.LINEAR, MAG_FILTER: gl.LINEAR, WRAP_S: E, WRAP_T: E}); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (!i) { const d = rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, hw, hh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return {t, f}; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); const mats = new Float32Array(210 * 4), {dot, cross, unit, app, sub, I} = pose, H = M.H;
  return {gl, draw(K, cam, crop, o = {}) {
    // K = pose, cam = CAMERA with turn, crop = [x, y, w, h] of the video picture this canvas shows
    K.R.forEach((R, b) => { const t = sub(K.pos[b], app(R, H[b])); for (let r = 0; r < 3; r++) mats.set([...R[r], t[r]], (b * 3 + r) * 4); });
    for (let r = 0; r < 3; r++) mats.set([r === 0 ? 1 : 0, r === 1 ? 1 : 0, r === 2 ? 1 : 0, (K.bar || [0, 0, 0])[r]], (68 * 3 + r) * 4); for (let r = 0; r < 3; r++) mats[(69 * 3 + r) * 4 + r] = 1; const glass = o.style === 'glass', [nv, nh, nc] = M.part, el = (a, n) => n && gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, a * 2), metal = () => K.bar && el(M.t, K.bench ? M.iron : M.bar), bare = glass || o.clothes === false, body = () => bare ? el(0, nv + nh) : (el(0, nv), el(nv + nh, nc)), all = () => { body(); metal(); };
    const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), a = Math.cos(cam.pitch), b = Math.sin(cam.pitch), R = [c, 0, -s], V = [s * a, b, c * a], U = [-s * b, a, -c * b], L = unit([0, 1, 2].map(i => V[i] * .62 + U[i] * .72 - R[i] * .42)), LR = unit(cross([0, 1, 0], L)), LU = cross(L, LR);
    const vec = (P, n, v) => gl.uniform3fv(P.u(n), v), cv = [cam.ox - crop[0] - crop[2] / 2, crop[1] + crop[3] / 2 - cam.oy, cam.scale, cam.near], vw = [2 / crop[2], 2 / crop[3], 0, 0];
    gl.useProgram(A.p); gl.bindVertexArray(vao); gl.uniform4fv(A.u('B'), mats); for (const [n, v] of Object.entries({R, U, V, LR, LU, L})) vec(A, n, v); gl.uniform4fv(A.u('cam'), cv); gl.uniform4fv(A.u('view'), vw); gl.uniform1i(A.u('skin'), 0); gl.uniform1i(A.u('mask'), 1);
    gl.uniform1i(A.u('sh'), 3); gl.uniform1i(A.u('pass'), 1); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); all(); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...(o.bg || [0, 0, 0, 0])); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(A.u('sh'), 2); gl.uniform1i(A.u('pass'), 0);
    const heat = o.heat || {}, list = Object.values(heat).filter(z => z > 0), key = JSON.stringify(heat); if (key !== shown) { shown = key; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, M.iw / 2, M.iw / 2, 0, gl.RG, gl.UNSIGNED_BYTE, maskOf(M.idt, M.iw, heat)); } gl.uniform1f(A.u('detail'), o.detail ?? (sex === 'm' ? 1 : .5)); gl.uniform1f(A.u('glow'), o.glow ?? 1); gl.uniform3fv(A.u('ramp'), (o.ramp || RAMPS.blue[o.light ? 1 : 0]).flat()); gl.uniform1f(A.u('light'), o.light ? 1 : 0); const G = o.glass || GLASS[o.light ? 1 : 0]; vec(A, 'gl0', G[0]); vec(A, 'gl1', G[1]);
    const j = n => K.pos[I[n]], mid = (p, q, u = .5) => p.map((v, i) => v + (q[i] - v) * u); gl.uniform4fv(A.u('blob'), [...mid(j('upperleg01.L'), j('upperleg01.R')), .13, ...mid(j('upperleg01.L'), j('lowerleg01.L'), .6), .07, ...mid(j('upperleg01.R'), j('lowerleg01.R'), .6), .07, ...j('spine02'), .12, 0, 9, 0, .01]);
    if (glass) { metal(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
      gl.depthMask(false); gl.cullFace(gl.FRONT); gl.uniform1i(A.u('pass'), 3); body(); gl.depthMask(true);
      gl.cullFace(gl.BACK); gl.colorMask(false, false, false, false); body(); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.uniform1i(A.u('pass'), 4); body(); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); }
    else all();
    if (o.floor !== false && cam.pitch > .02) { gl.useProgram(Fl.p); gl.bindVertexArray(none); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const [n, v] of Object.entries({R, U, V})) vec(Fl, n, v); gl.uniform4fv(Fl.u('cam'), cv); gl.uniform4fv(Fl.u('view'), vw);
      gl.uniform4fv(Fl.u('feet'), ['.L', '.R'].flatMap((e, i) => { const f = mid(j('foot' + e), j('toe2-1' + e), .45); return [f[0], f[2], (i ? -1 : 1) * K.toe, Math.min(1, Math.max(0, j('foot' + e)[1] - H[I['foot' + e]][1]) / .18)]; })); const h = mid(j('upperleg01.L'), j('upperleg01.R')); gl.uniform4f(Fl.u('hipS'), h[0], h[2] + .03, .1 + .16 * Math.max(0, .95 - h[1]), 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (list.length && (o.halo ?? 1) > 0) { const [nw, nh] = size(); if (nw !== hw || nh !== hh) { hw = nw; hh = nh; gl.activeTexture(gl.TEXTURE4); room(); } gl.disable(gl.BLEND); gl.viewport(0, 0, hw, hh); gl.useProgram(A.p); gl.bindVertexArray(vao); gl.bindFramebuffer(gl.FRAMEBUFFER, halo[0].f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(A.u('pass'), 2); all();
      gl.useProgram(Q.p); gl.bindVertexArray(none); gl.disable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE4); gl.uniform1i(Q.u('im'), 4); gl.uniform1f(Q.u('halo'), 0); const step = Math.max(.5, .042 * cam.scale / crop[3] * hh / 3);
      for (const [a, b, x, y] of [[0, 1, 1, 0], [1, 0, 0, 1]]) { gl.bindTexture(gl.TEXTURE_2D, halo[a].t); gl.bindFramebuffer(gl.FRAMEBUFFER, halo[b].f); gl.uniform2f(Q.u('dir'), x * step / hw, y * step / hh); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.bindTexture(gl.TEXTURE_2D, halo[0].t); gl.uniform1f(Q.u('halo'), .85 * (o.halo ?? 1)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
  }};
}
globalThis.Fig2 = {create, RAMPS, GLASS, load, maskOf};
})();
