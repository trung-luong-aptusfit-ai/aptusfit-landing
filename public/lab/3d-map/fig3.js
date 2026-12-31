// Round 3 look: a dark blue body that lights up from inside where muscles worked. Same body and poses as fig2.js.
// Light is computed in high range, then bloom, then ACES film curve. WebGL2, no library.
(() => {
const FACE = `// a face without a person: brow, eye hollows, nose, cheekbones, a hint of lips and chin. Height in head units (metres)
// face: 0 none, .25 a hint of brow and nose, .5 calm, .75 with lips, 1 detailed
// cartoon style: big open eyes under heavy lids, thick brows, round nose, full lips. live = blink, effort, gaze x, gaze y
vec4 eyeQ(vec2 q){float s=q.x<0.?-1.:1.,u=abs(q.x)-.0300,v=q.y+.0030-.07*u,k=max(1.-u*u/(.0158*.0158),0.),lo=-.0072*pow(k,.75),hi=mix(.0074,.0088,sexF)*pow(k,.58);hi=mix(lo,hi,(1.-live.x)*(1.-.34*live.y));return vec4(u,v,lo,hi);}
float browD(vec2 q){float u=abs(q.x)-.0305,c=.0215+.0030*sexF-live.y*.0042*smoothstep(.012,-.016,u)-u*u*9.+u*.08,w=mix(.0050,.0031,sexF)*(1.-.45*smoothstep(-.002,.020,u));return w-length(vec2(max(abs(u)-.0135,0.)*.9,q.y-c));}
vec2 lipD(vec2 q){float x=abs(q.x),W=mix(.0225,.0205,sexF),k=max(1.-x*x/(W*W),0.),m=-.0592-.0014*k-.0022*live.y*(1.-k),up=m+(.0056+.0010*sexF)*pow(k,.8)-.0014*bell(x,.0035),dn=m-(.0076+.0010*sexF)*pow(k,.62);return vec2(min(up-q.y,q.y-dn)-max(x-W,0.),q.y-m);}
float toonH(vec3 p){float x=abs(p.x),y=p.y,on=smoothstep(.015,.045,p.z)*smoothstep(-.112,-.100,y);if(on<=0.)return 0.;vec4 e=eyeQ(p.xy);
float dome=smoothstep(0.,1.,max(1.-e.x*e.x/(.0245*.0245)-e.y*e.y/(.0185*.0185),0.)),open=smoothstep(-.0008,.0006,min(e.y-e.z,e.w-e.y))*step(abs(e.x),.0158),t=clamp((.012-y)/.044,0.,1.);
float sock=bell(x-.030,.021)*bell(y+.002,.017),brow=bell(y-.0205-.10*max(.03-x,0.),.0085)*smoothstep(.058,.040,x),nose=max(bell(p.x,.0058+.0034*t)*(.0030+.0095*t*t)*smoothstep(-.044,-.030,y)*smoothstep(.028,.004,y),0.);
vec2 b=vec2(p.x,(y+.0315)*1.05)/mix(.0170,.0145,sexF),g=vec2(x-mix(.0112,.0092,sexF),(y+.0345)*1.1)/mix(.0098,.0082,sexF);float ball=.0150*pow(max(1.-dot(b,b),0.),1.25),wing=.0074*pow(max(1.-dot(g,g),0.),1.2),dw=ball-wing;
ball=.5*(ball+wing+sqrt(dw*dw+.000012))-.0017;nose=.5*(nose+ball+sqrt((nose-ball)*(nose-ball)+.000009))-.0010;nose=max(nose,0.);vec2 l=lipD(p.xy);float lips=.0044*smoothstep(-.0012,.0042,l.x)-.0026*bell(l.y,.0011)*smoothstep(.0235,.0205,x);
return on*(-.0052*sock+.0066*dome-.0016*open+.0030*brow+.0011*smoothstep(-.0006,.0012,browD(p.xy))+nose+lips+.0020*bell(p.x,.024)*bell(y+.060,.018)-.0018*bell(p.x,.015)*bell(y+.0755,.0050)+.0040*bell(p.x,.017)*bell(y+.0930,.011)+.0026*bell(x-.045,.017)*bell(y+.028,.016)-.0010*bell(p.x,.0035)*bell(y+.0480,.0050));}
float faceH(vec3 p){if(face<=0.)return 0.;if(toon>.5)return toonH(p)*face;float x=abs(p.x),y=p.y,on=smoothstep(.015,.045,p.z)*smoothstep(-.112,-.100,y);if(on<=0.)return 0.;
float eye=bell(x-.029,.0190)*bell(y+.003-.10*(x-.03),.0150),brow=bell(y-.0180+.16*max(x-.022,0.),.0105)*smoothstep(.056,.034,x);
float yn=y-smoothstep(.40,.55,face)*34.*x*x;float t=clamp((.010-y)/.044,0.,1.),nose=bell(p.x,.0066+.0052*t*t)*(.0035+.0135*pow(t,1.35))*smoothstep(mix(-.0600,-.0480,smoothstep(.2,.5,face)),mix(-.0140,-.0300,smoothstep(.2,.5,face)),yn)*smoothstep(.026,.004,y);
float wing=bell(x-.0095,.0055)*bell(y+.0325,.0055),lip=bell(p.x,.0175)*bell(y+.0610,.0095),part=0.;
float a=face<.5?pow(face*2.,.7):1.+(face-.5)*.7,eyes=smoothstep(.12,.5,face),lips=smoothstep(.5,.8,face),fine=smoothstep(.72,1.,face);
float lid=bell(x-.0300,.0125)*bell(y+.0040-.05*(x-.03),.0062),slit=bell(x-.0300,.0135)*bell(y+.0068+3.5*(x-.03)*(x-.03),.0013),mouth=bell(p.x,.0170)*(bell(y+.0552,.0048)+1.2*bell(y+.0655,.0055)),part_=bell(p.x,.0190)*bell(y+.0603,.0015);
return on*(a*(-.0046*eye*eyes+.0022*brow+.80*nose+.0022*bell(x-.044,.016)*bell(y+.019,.014)*eyes-.0022*bell(x-.040,.015)*bell(y+.050,.018)*eyes)+.0016*bell(p.x,.022)*bell(y+.0610,.016)*eyes
+lips*(.0030*mouth-.0014*bell(p.x,.014)*bell(y+.0765,.0055)+.0026*bell(p.x,.015)*bell(y+.0920,.010))+fine*(.0034*lid-.0011*slit-.0016*part_+.0028*wing-.0010*bell(p.x,.0035)*bell(y+.0478,.0045)));}`;
const VERT = `#version 300 es
precision highp float;
in vec3 p,n,t;in vec2 uv;in uvec4 bi;in vec4 bw;in float mt;in vec3 ht;uniform vec4 B[210];uniform vec3 R,U,V,LR,LU,L;uniform vec4 cam,view;uniform highp int pass;uniform float mir,face,toon,sexF;uniform vec4 headC,live;
out vec3 Q0,XA,YA;out vec3 N,T,P,S;out vec2 tx;out float M,W;out vec3 h;
float bell(float x,float s){x/=s;return exp(-x*x);}
${FACE}
void main(){mat3x4 m=mat3x4(0.);for(int i=0;i<4;i++){int b=int(bi[i])*3;m+=bw[i]*mat3x4(B[b],B[b+1],B[b+2]);}
Q0=p;XA=vec4(1,0,0,0)*m;YA=vec4(0,1,0,0)*m;vec3 pp=p;pp.z+=faceH((p-headC.xyz)/headC.w)*headC.w;vec3 q=vec4(pp,1.)*m;N=vec4(n,0.)*m;T=vec4(t,0.)*m;tx=uv;M=mt;h=ht;vec3 c=q-vec3(0,.87,0);S=vec3(dot(c,LR),dot(c,LU),dot(c,L));P=q;
if(pass==1){gl_Position=vec4(S.xy/1.25,-S.z/2.,1);return;}
if(mir>.5){q.y=-q.y;N.y=-N.y;T.y=-T.y;c=q-vec3(0,.87,0);}W=q.y;
float w=1.-cam.w*dot(c,V);gl_Position=vec4((cam.x*w+cam.z*dot(c,R))*view.x,(cam.y*w+cam.z*dot(c,U))*view.y,-dot(c,V)*.5*w,w);}`;
const FRAG = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 N,T,P,S,h,Q0,XA,YA;in vec2 tx;in float M,W;out vec4 O;uniform sampler2D skin,mask;uniform sampler2DShadow sh;uniform highp int pass;uniform vec3 V,L,R,U,ramp[5],body0,rimC;uniform float detail,mir,light,gain,soft,rimK,bodyK,gloss,fibK,refl,face,toon,beard,wear,sexF,solid,tint;uniform vec4 headC,cut,live;uniform vec4 blob[5];
float bell(float x,float s){x/=s;return exp(-x*x);}
${FACE}
// sports clothes, painted on: distance inside the cloth in metres; band = distance to the nearest seam
float band;float wearD(vec3 p){float x=abs(p.x),y=p.y-cut.x,f=step(.5,sexF),b;
if(f<.5){float top=.085+p.z*.10-y;band=abs(top-.030);b=min(y+.135,top);}
else{float top=.168+p.z*.06-y;band=abs(top-.068-.012*smoothstep(.12,.0,x)*step(0.,p.z));b=min(y+.128,top);}   // high waist, short legs
b=min(b,.25-x);
if(f>.5){float c=p.y-cut.y,fr=smoothstep(-.045,.045,p.z),W=mix(.070,.080,fr),D=mix(.050,.072,fr),t=D+pow(x/W,3.4)*.100-c,ts=.34/W*pow(x/W,2.4),s=mix(.098,.107,fr)+.046*(1.-smoothstep(-.012,.080,c))-x,lo=c+.120,q=min(min(lo,t/sqrt(1.+ts*ts)),s);   // scoop neck, wide band under the chest
if(q>b){b=q;band=abs(lo-.036);}}return b;}
vec3 heatC(float t){t=clamp(t,0.,1.)*4.;vec3 c=ramp[0];for(int i=1;i<5;i++)c=mix(c,ramp[i],smoothstep(0.,1.,t-float(i-1)));return c;}
float lit(){vec3 c=vec3(S.xy/1.25*.5+.5,-S.z/4.+.5-.004);float s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(sh,c+vec3(x,y,0)*vec3(3.4/1024.));return s/9.;}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ggx(float nh,float r){float a=r*r,d=nh*nh*(a*a-1.)+1.;return a*a/(3.14*d*d);}
void main(){if(pass==1)return;
vec4 k=texture(skin,tx);float hair=step(4.5,M),iron=step(1.5,M)*(1.-hair),far=pass==3?1.:0.;vec3 n0=normalize(N),t=normalize(T-n0*dot(n0,T)),b=cross(n0,t);
vec2 g=atanh(clamp((k.xy*255.-128.)/127.,-.97,.97))*(1.-iron)*detail;vec3 n=normalize(n0-g.x*t-g.y*b);
float valley=(1.-smoothstep(.08,.62,k.z))*(1.-iron),fib=.5+(k.a-.5)*(1.-iron)*fibK;
vec3 hp=(Q0-headC.xyz)/headC.w;float fh=0.,wd=hair>.5?-1.:wearD(Q0),wa=max(fwidth(wd),.0004),wc=smoothstep(-wa,wa,wd)*(1.-iron)*wear,hem=wc*max(1.-smoothstep(.0035,.0035+2.*wa,wd),.55*(1.-smoothstep(.0008,.0008+1.5*wa,band)));
if(face>0.&&iron+hair<.5&&hp.y>-.13&&hp.z>.0){float e=.0007;fh=faceH(hp);vec3 gw=(XA*(faceH(hp+vec3(e,0,0))-fh)+YA*(faceH(hp+vec3(0,e,0))-fh))/e;float gl=length(gw);gw*=toon>.5?1./(1.+.30*gl):mix(.62,.95,smoothstep(.5,1.,face))/(1.+mix(.8,.45,smoothstep(.5,1.,face))*gl);n=normalize(n-gw);}
if(hair>.5){float ps=atan(hp.x,hp.y+.035),r1=sin(ps*46.+sin(hp.z*38.)*.9+noise(hp*70.)*2.2),r2=sin(ps*117.+noise(hp*55.)*4.);n=normalize(n0-(XA*cos(ps)-YA*sin(ps))*(r1*.16+r2*.08)*min(1.,length(hp.xy)*14.));fib=.5+.22*r1+.12*r2;valley=0.;}
n=normalize(mix(n,n0,wc*.88));valley*=1.-.9*wc;fib=mix(fib,.5,wc);
if(!gl_FrontFacing){n=-n;n0=-n0;}
float v=clamp(dot(n,V),0.,1.),v0=clamp(dot(n0,V),0.,1.),s=mir>.5?1.:lit(),d=dot(n,L);
float ao=1.;for(int i=0;i<5;i++){vec3 r=blob[i].xyz-P;float l=length(r),q=blob[i].w;ao*=1.-.5*clamp(dot(n,r/l)*.6+.4,0.,1.)*q*q/(l*l+q*q);}
ao*=(1.-.42*valley*detail)*(1.-clamp(-fh*60.,0.,.30)*min(face*2.,1.));
float grain=noise(P*420.)*.5+noise(P*160.)*.5,rough=mix(.44+.16*(grain-.5)-.14*(fib-.5),.34,iron);
// key light wraps around the shape (soft skin), two strong lights from behind draw the edges
float key=pow(clamp(d*.6+.4,0.,1.),1.6)*mix(.4,1.,s);vec3 hv=normalize(L+V);
float sp=ggx(max(dot(n,hv),0.),rough)*s*.055,fr=pow(1.-v,3.2),fr0=pow(1.-v0,2.3);
vec3 bl=normalize(-V*.35+R*.9+U*.35),br=normalize(-V*.35-R*.9+U*.15);
float rim=fr0*(.30+1.25*pow(clamp(dot(n,br)*.5+.5,0.,1.),2.)+.80*pow(clamp(dot(n,bl)*.5+.5,0.,1.),2.));
rim*=mix(1.,smoothstep(.08,.17,length(P-blob[0].xyz)),1.-smoothstep(.0,.3,abs(n.x)-.5));float cf=1.-wc*(1.-smoothstep(.030,.075,abs(Q0.x)))*(1.-smoothstep(.02,.08,Q0.y-cut.x));rim*=cf;vec3 r=reflect(-V,n);float box=smoothstep(.35,.9,dot(r,normalize(U*.8+V*.5-R*.35)))*.5+smoothstep(.55,.95,dot(r,normalize(R*.95+V*.2+U*.2)))*.32;
vec3 base=iron>.5?vec3(.020,.026,.040):body0*(1.+.35*(fib-.5)*(1.-valley));
base=mix(base,vec3(.0085,.009,.011)/bodyK,wc);base*=1.-.62*hair;float eyeM=0.;vec3 eyeC=vec3(0.);
if(toon>.5&&face>0.&&iron+hair<.5&&hp.z>.0&&hp.y>-.13){float w=max(fwidth(hp.x)+fwidth(hp.y),.0002),on=smoothstep(.015,.045,hp.z)*smoothstep(0.,.4,face);vec2 q=hp.xy;vec4 e=eyeQ(q);
float dk=0.;vec2 l=lipD(q);dk=max(dk,.42*smoothstep(-.0004-w,.0006+w,l.x));dk=max(dk,.85*bell(l.y,.0008+w*.6)*smoothstep(.0225,.0190,abs(q.x)));
if(beard>.5&&sexF<.5){float g=(noise(hp*480.)-.5)*.0022,ax=abs(q.x),top=-.0478-.10*ax+.95*max(ax-.027,0.)+g;dk=max(dk,.72*smoothstep(-.0010,.0035,top-q.y)*smoothstep(.0002,.0030,-l.x+g*.5)*(.86+.28*noise(hp*vec3(900.,260.,260.))));}
dk=max(dk,.90*smoothstep(-w,w+.0005,browD(q)));
float in_=step(abs(e.x),.0158),d1=min(e.y-e.z,e.w-e.y);eyeM=smoothstep(-w*.5,w*.5+.0001,d1)*in_*on;
float lash=in_*smoothstep(.0021+.0007*sexF+w,.0010,abs(e.y-e.w-.0006));if(live.x>.9)lash=in_*smoothstep(.0014+w,.0004,abs(e.y-e.w));dk=max(dk,.94*lash);dk=max(dk,.40*in_*smoothstep(.0009+w,.0002,abs(e.y-e.z)));
dk=max(dk,.30*smoothstep(.0012+w,.0002,abs(e.y-e.w-.0046))*smoothstep(.0150,.0110,abs(e.x)));
base*=1.-dk*on;vec2 c0=vec2((q.x<0.?-1.:1.)*.0293+live.z,-.0022+live.w),z=q-c0;float ir=length(z);
eyeC=vec3(.40,.52,.74)*(1.-.55*smoothstep(.0050,.0,e.w-e.y))*(1.-.35*smoothstep(.008,.0158,abs(e.x)));vec3 irc=mix(vec3(.012,.05,.20),vec3(.05,.24,.62),smoothstep(.004,-.006,z.y))*(.75+.5*noise(vec3(atan(z.y,z.x)*5.,ir*300.,1.)));
irc=mix(irc,vec3(.004,.010,.035),smoothstep(.0060,.0076,ir));irc=mix(irc,vec3(.002,.004,.012),smoothstep(.0040+w*.5,.0036-w*.5,ir));eyeC=mix(eyeC,irc,smoothstep(.0077+w*.5,.0077-w*.5,ir));eyeC*=.30+1.25*key;eyeC=mix(eyeC,vec3(1.1,1.25,1.5),smoothstep(.0019+w*.5,.0019-w*.5,length(z-vec2(-.0027,.0030))));}
vec3 c=base*bodyK*(.10+2.5*key)*ao+rimC*(rim*rimK*.95*mix(1.,.07,iron)*mix(.45,1.,ao)+gloss*(1.-.80*wc)*cf*(box*(.05+.4*fr)*ao+sp*(.8+.6*fib)*(1.-.6*min(1.,abs(fh)*300.))));
c=mix(c,eyeC,eyeM);
// light from inside: h.x strength, h.y how far into the muscle, h.z wide soft spread under the skin
vec2 mk=texture(mask,tx).xy;float st=clamp(mk.x/max(mk.y,.03),0.,1.),a=mix(smoothstep(.10,.92,mk.y*.55+h.y*.45),smoothstep(.16,.80,h.y),soft)*(1.-iron),vl=valley*detail*mix(1.,.35,soft),fb=(fib-.5)*mix(1.,.6,soft);st=mix(st,clamp(h.x/max(h.y,.05),0.,1.),soft);
float core=mix(smoothstep(.25,1.,h.y),smoothstep(.30,.92,h.y),soft),e=st*mix(.50,1.,core)*mix(1.,.72,vl)*(.93+.14*fb);
float inner=(.30+.85*pow(v,1.3))*(1.+1.2*fb)*(1.-.66*vl)*mix(.30,1.2,pow(clamp(d*.5+.5,0.,1.),1.4))*mix(.45,1.,core)*mix(.6,1.,ao);
vec3 em=heatC(e)*(.30+.80*st+.62*st*st*st)*inner*a*gain;
em+=heatC(min(1.,h.z*1.1))*h.z*mix(.13,.34,soft)*(1.-a)*(1.-iron)*gain;      // light spreading under the skin next to the muscle
em*=1.+.55*light;vec3 hq=heatC(.5);hq/=max(hq.r,max(hq.g,hq.b));c=mix(c,c*mix(vec3(.55,.6,.7),hq*.55,tint),a*mix(.6,1.,tint))+em*mix(vec3(1.),.72*mix(vec3(1.),hq,.65),wc)+rimC*hem*(.02+.07*key+.10*fr);
float al=iron+hair>.5?1.:mix(mix(.74,.95,light)+mix(.26,.05,light)*max(max(a,fr0),clamp(key,0.,1.)*.4),.0,far);
if(far>.5){c=rimC*(.22*fr0*rimK)+vec3(.02,.10,.42)*st*a*.10*gain;al=.10*fr0;O=hp.y>-.14?vec4(0.):vec4(c,al);}
else O=vec4(c*al,mix(al,1.,solid));
if(mir>.5){float f=.20*refl*exp(W*4.2)*(1.-light*.4);O*=f;}
}`;
const QV = `#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(q*2.-1.,0,1);}`;
const DOWN = `#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform sampler2D im;uniform vec2 px;uniform float first;
vec3 s(vec2 o){vec3 c=min(texture(im,q+o*px).rgb,vec3(6.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.25,1.1,l);}return c;}
void main(){O=vec4(s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625,1);}`;
const UP = `#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform sampler2D im;uniform vec2 px;uniform float k;
void main(){vec3 c=texture(im,q).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.);c+=texture(im,q+o*px).rgb;c+=2.*texture(im,q+(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px).rgb;}O=vec4(c/16.*k,1);}`;
const END = `#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform sampler2D im,bl;uniform vec3 bg,fogC;uniform float bloom,light,asp,time,cut;uniform vec2 mid;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 s=texture(im,q);vec3 b=texture(bl,q).rgb*bloom;vec2 e=(q-mid)*vec2(asp,1.);
float edge=smoothstep(0.,.14,q.x)*smoothstep(1.,.86,q.x),f=exp(-e.y*e.y*4.)*(.62+edge*exp(-e.x*e.x*7.)*.22*(ns(e*3.+time*.05)*.6+ns(e*7.5-time*.07)*.4));b*=edge;
if(cut>.5){ // cut-out for pictures: figure and its glow on nothing
vec3 c=pow(aces((s.rgb/max(s.a,1e-3)+b)*.92),vec3(1./2.2)),g=pow(aces(b*.92),vec3(1./2.2));float ga=max(g.r,max(g.g,g.b))*(1.-light);ga*=smoothstep(.02,.12,ga);g/=max(max(g.r,max(g.g,g.b)),1e-3);O=vec4(c*s.a+g*ga*(1.-s.a),s.a+ga*(1.-s.a));return;}
vec3 o;if(light<.5){o=aces((s.rgb+(bg+fogC*f)*(1.-s.a)+b)*.92);o=pow(o,vec3(1./2.2));}
else{vec3 c=pow(aces(s.rgb/max(s.a,1e-3)+b*.5),vec3(1./2.2));float g=1.-exp(-dot(b,vec3(.33))*1.5);vec3 back=mix(pow(bg,vec3(1./2.2)),vec3(.36,.66,1.),clamp(g*.75,0.,.6)*edge);back=mix(back,vec3(.80,.88,.98),f*.38);o=mix(back,c,s.a);}
O=vec4(o+(hs(gl_FragCoord.xy)-.5)/255.*1.6,1);}`;
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
// weak to strong: from just above the body's own blue to almost white. The same on dark and light screens
const RAMP = ['#1236a0', '#1454ea', '#1c8dff', '#5cc8ff', '#cdf3ff'], LOOK = {body: '#0b1b45', rim: '#6fb0ff', bg: ['#05080f', '#f4f7fb'], fog: '#0b2047'};
// strength and depth per point of the body, spread along the surface, so the light has no seams
const cache = new WeakMap();
const done = new WeakMap(); function spread(M, heat, soft) { const m = done.get(M) || {}, k = JSON.stringify(heat) + soft; done.set(M, m); return m.k === k ? m.v : (m.k = k, m.v = spread_(M, heat, soft)); }
function spread_(M, heat, soft) {
  let A = cache.get(M); if (!A) { const {cp, n, c, ix, t} = M, sets = Array.from({length: n}, () => new Set()); for (let i = 0; i < t; i += 3) { const [a, b, d] = [cp[ix[i]], cp[ix[i + 1]], cp[ix[i + 2]]]; sets[a].add(b).add(d); sets[b].add(a).add(d); sets[d].add(a).add(b); }
    const at = new Uint32Array(n + 1), nb = []; sets.forEach((s, i) => { nb.push(...s); at[i + 1] = nb.length; }); const id = new Uint8Array(n), w = M.iw; for (let i = 0; i < c; i++) { const x = Math.min(w - 1, M.uq[i] / 65535 * w | 0), y = Math.min(w - 1, (65535 - M.uq[c + i]) / 65535 * w | 0); id[cp[i]] = M.idt[(M.flip ? w - 1 - y : y) * w + x]; } cache.set(M, A = {at, nb: Uint32Array.from(nb), id}); }
  const {cp, n, c} = M, val = LEAN.groups.map(g => heat[g] || 0), run = (f, k) => { let a = Float32Array.from(A.id, g => f(g) || 0), b = new Float32Array(n); for (let j = 0; j < k * (M.fine || 1); j++) { for (let i = 0; i < n; i++) { let s = 0; const e = A.at[i + 1], o = A.at[i]; for (let q = o; q < e; q++) s += a[A.nb[q]]; b[i] = e > o ? .4 * a[i] + .6 * s / (e - o) : a[i]; } [a, b] = [b, a]; } return a; };
  const s = run(g => val[g], Math.round(6 + 20 * soft)), y = run(g => val[g] > 0 ? 1 : 0, Math.round(13 + 13 * soft)), z = run(g => val[g] ** 1.5, 60), o = new Float32Array(3 * (M.buf.byteLength / 52)); for (let i = 0; i < c; i++) { const p = cp[i]; o[3 * i] = s[p]; o[3 * i + 1] = y[p]; o[3 * i + 2] = z[p]; } return o; }
async function create(canvas, sex, pose, opt = {}) {
  const M = await Fig2.load(sex), gl = canvas.getContext('webgl2', {antialias: false, alpha: false, ...opt}); if (!gl) return null;
  const hi = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear'); const FMT = hi ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return {p, u: n => u[n] ??= gl.getUniformLocation(p, n)}; };
  const A = prog(VERT, FRAG), Dn = prog(QV, DOWN), Up = prog(QV, UP), En = prog(QV, END), vao = gl.createVertexArray(), none = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.buf, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.ix, gl.STATIC_DRAW);
  const at = (n, size, type, norm, off, int) => { const l = gl.getAttribLocation(A.p, n); if (l < 0) return; gl.enableVertexAttribArray(l); int ? gl.vertexAttribIPointer(l, size, type, 52, off) : gl.vertexAttribPointer(l, size, type, norm, 52, off); };
  at('p', 3, gl.FLOAT, false, 0); at('n', 3, gl.FLOAT, false, 12); at('t', 3, gl.FLOAT, false, 24); at('uv', 2, gl.UNSIGNED_SHORT, true, 36); at('bi', 4, gl.UNSIGNED_BYTE, false, 40, true); at('bw', 4, gl.UNSIGNED_BYTE, true, 44); at('mt', 1, gl.FLOAT, false, 48);
  const hb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, hb); { const l = gl.getAttribLocation(A.p, 'ht'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); }
  const E = gl.CLAMP_TO_EDGE, set = o => { for (const k in o) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], o[k]); }, soft = {MIN_FILTER: gl.LINEAR, MAG_FILTER: gl.LINEAR, WRAP_S: E, WRAP_T: E}, tex = u => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); return t; };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); tex(0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, M.w, M.w, 0, gl.RGBA, gl.UNSIGNED_BYTE, M.tex); gl.generateMipmap(gl.TEXTURE_2D); set({...soft, MIN_FILTER: gl.LINEAR_MIPMAP_LINEAR}); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  tex(1); set(soft); const dt = tex(2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT16, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_SHORT, null); set({...soft, COMPARE_MODE: gl.COMPARE_REF_TO_TEXTURE, COMPARE_FUNC: gl.LEQUAL});
  const sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]);
  // the picture in high range (smooth edges), then five smaller copies for the bloom
  let W = 0, HH = 0, ms, main, lv = []; const target = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, FMT[0], w, h, 0, FMT[1], FMT[2], null); set(soft); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f, w, h}; };
  const room = () => { if (W === canvas.width && HH === canvas.height) return; for (const x of [main, ...lv]) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } if (ms) { gl.deleteFramebuffer(ms.f); ms.r.forEach(r => gl.deleteRenderbuffer(r)); } W = canvas.width; HH = canvas.height; const f = gl.createFramebuffer(), r = [gl.createRenderbuffer(), gl.createRenderbuffer()]; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    const n = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, FMT[0], gl.SAMPLES)[0] || 0); [[FMT[0], gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([q, a], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, r[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, q, W, HH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r[i]); }); ms = {f, r}; main = target(W, HH); lv = []; for (let i = 0, w = W, h = HH; i < 6 && Math.min(w, h) > 12; i++) { w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); lv.push(target(w, h)); } };
  let shown = null; const mats = new Float32Array(840), {cross, unit, app, sub, I} = pose, H = M.H;
  return {gl, hi: !!hi, draw(K, cam, crop, o = {}) {
    room(); K.R.forEach((R, b) => { const t = sub(K.pos[b], app(R, H[b])); for (let r = 0; r < 3; r++) mats.set([...R[r], t[r]], (b * 3 + r) * 4); });
    for (let r = 0; r < 3; r++) { mats.set([+(r === 0), +(r === 1), +(r === 2), (K.bar || [0, 0, 0])[r]], (204 + r) * 4); mats[(207 + r) * 4 + r] = 1; }
    const [nv, nh] = M.part, el = (a, n) => gl.drawElements(gl.TRIANGLES, n, M.ix.BYTES_PER_ELEMENT > 2 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, a * M.ix.BYTES_PER_ELEMENT), metal = () => K.bar && el(M.t, K.bench ? M.iron : M.bar), hairAt = M.part[0] + M.part[1] + M.part[2], body = () => { el(0, nv + nh); if (o.hair !== false) el(hairAt, M.part[3]); };
    const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), a = Math.cos(cam.pitch), b = Math.sin(cam.pitch), R = [c, 0, -s], V = [s * a, b, c * a], U = [-s * b, a, -c * b], L = unit([0, 1, 2].map(i => V[i] * .50 + U[i] * .80 - R[i] * .50)), LR = unit(cross([0, 1, 0], L)), LU = cross(L, LR), heat = o.heat || {}, key = JSON.stringify(heat) + (o.soft || 0), look = {...LOOK, ...o.look}, light = o.light ? 1 : 0;
    if (key !== shown) { shown = key; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, M.iw / 2, M.iw / 2, 0, gl.RG, gl.UNSIGNED_BYTE, Fig2.maskOf(M.idt, M.iw, heat)); gl.bindBuffer(gl.ARRAY_BUFFER, hb); gl.bufferData(gl.ARRAY_BUFFER, spread(M, heat, o.soft || 0), gl.DYNAMIC_DRAW); }
    gl.useProgram(A.p); gl.bindVertexArray(vao); const f1 = (n, v) => gl.uniform1f(A.u(n), v), i1 = (n, v) => gl.uniform1i(A.u(n), v), j = n => K.pos[I[n]], mid = (p, q, u = .5) => p.map((v, i) => v + (q[i] - v) * u);
    gl.uniform4fv(A.u('B'), mats); for (const [n, v] of Object.entries({R, U, V, LR, LU, L, body0: lin(look.body), rimC: lin(look.rim)})) gl.uniform3fv(A.u(n), v); gl.uniform4fv(A.u('cam'), [cam.ox - crop[0] - crop[2] / 2, crop[1] + crop[3] / 2 - cam.oy, cam.scale, cam.near]); gl.uniform4fv(A.u('view'), [2 / crop[2], 2 / crop[3], 0, 0]);
    gl.uniform3fv(A.u('ramp'), (o.ramp || RAMP).flatMap(c => typeof c === 'string' ? lin(c) : c)); f1('detail', (o.relief ?? 1) * (sex === 'm' ? 1.1 : .5)); f1('light', light); f1('gain', o.gain ?? 1); f1('soft', o.soft ?? 0); f1('rimK', o.rim ?? 1); f1('bodyK', o.body ?? 1); f1('gloss', o.gloss ?? 1); f1('fibK', o.fibres ?? 1); f1('refl', o.reflection ?? 1); f1('face', o.face ?? .5); f1('toon', o.toon ? 1 : 0); f1('beard', o.beard === false ? 0 : 1); gl.uniform4fv(A.u('live'), o.live || [0, 0, 0, 0]); f1('wear', o.wear ?? 1); f1('sexF', sex === 'f' ? 1 : 0); { const q = H[I.head]; gl.uniform4f(A.u('headC'), 0, q[1] + .040, q[2] + .020, sex === 'm' ? 1.08 : 1.075); gl.uniform4f(A.u('cut'), H[I['upperleg01.L']][1], H[I.spine01][1], 0, 0); } f1('mir', 0); f1('tint', o.tint || 0); f1('solid', K.bar || o.cut ? 1 : 0); i1('skin', 0); i1('mask', 1);
    gl.uniform4fv(A.u('blob'), [...mid(j('upperleg01.L'), j('upperleg01.R')), .13, ...mid(j('upperleg01.L'), j('lowerleg01.L'), .6), .07, ...mid(j('upperleg01.R'), j('lowerleg01.R'), .6), .07, ...j('spine02'), .12, 0, 9, 0, .01]);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); i1('sh', 3); i1('pass', 1); gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); body(); metal(); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, W, HH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); i1('sh', 2); gl.enable(gl.CULL_FACE);
    const layers = m => { gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); i1('pass', 4); metal(); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (!m) { gl.depthMask(false); gl.cullFace(gl.FRONT); i1('pass', 3); body(); gl.depthMask(true); i1('pass', 4); }
      gl.cullFace(m ? gl.FRONT : gl.BACK); gl.colorMask(false, false, false, false); body(); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); body(); gl.depthFunc(gl.LESS); };
    if (o.floor !== false && cam.pitch > 0) { f1('mir', 1); layers(true); f1('mir', 0); gl.clear(gl.DEPTH_BUFFER_BIT); } layers(false); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.f); gl.blitFramebuffer(0, 0, W, HH, 0, 0, W, HH, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindVertexArray(none);
    const tri = (P, from, to, u) => { gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform1i(P.u('im'), 4); gl.uniform2f(P.u('px'), 1 / from.w, 1 / from.h); for (const k in u) gl.uniform1f(P.u(k), u[k]); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : HH); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    lv.forEach((l, i) => tri(Dn, i ? lv[i - 1] : main, l, {first: i ? 0 : 1})); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = lv.length - 1; i > 0; i--) tri(Up, lv[i], lv[i - 1], {k: .82}); gl.disable(gl.BLEND);
    gl.useProgram(En.p); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, lv[0].t); gl.uniform1i(En.u('bl'), 5); gl.uniform3fv(En.u('bg'), lin(look.bg[light])); gl.uniform3fv(En.u('fogC'), lin(look.fog).map(v => v * (o.haze ?? 1))); gl.uniform2f(En.u('mid'), .5, .56); tri(En, main, null, {cut: o.cut ? 1 : 0, bloom: o.bloom ?? .11, light, asp: W / HH, time: o.time || 0});
  }};
}
globalThis.Fig3 = {create, RAMP, LOOK, lin};
})();
