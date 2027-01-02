'use strict';
// ───────────────────────── 數學 ─────────────────────────
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const hyp = (a, b, c) => c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c);
function RNG(seed) { let s = seed >>> 0 || 1; const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(a + (b - a + 1) * f()); f.pick = a => a[Math.floor(f() * a.length)]; f.ch = p => f() < p; return f; }
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const M4 = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b, o = new Float32Array(16)) { const r = MT; for (let c = 0; c < 4; c++)for (let i = 0; i < 4; i++)r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; o.set(r); return o; },
  t: (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
  s: (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  chain(...m) { let r = m[0]; for (let i = 1; i < m.length; i++)r = M4.mul(r, m[i]); return r; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  ortho: (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]),
  // 剛體（含等比縮放）反矩陣
  inv(m) {
    const a = m, o = new Float32Array(16);
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  },
  pt: (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]],
  dir: (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z],
};
const MT = new Float32Array(16);
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], vmul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vnorm = a => { const l = hyp(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vlerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// 由軸向量建立矩陣（欄向量 x,y,z,位置）
const basis = (x, y, z, p) => new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]);

// ───────────────────────── 材質層 ─────────────────────────
const TX = {}; 'plain grass dirt asphalt concrete brick plaster planks corrug bark leaf conifer tile fabric gunmetal polymer skin rust walnut marble litter crate chain webbing rooftile carpet sign0 sign1 sign2 hole blood bush wallpaper mark mark2 sign3'.split(' ').forEach((n, i) => TX[n] = i);
const TXN = Object.keys(TX).length;
const TEXGEN = {
  plain: `h=fbm(uv,32.,4)*.4; c=vec3(.93)+.07*(h-.2); r=.9;`,
  grass: `float n=fbm(uv,6.,6),mm=fbm(uv+.3,48.,3),w=fbm(uv*vec2(1.,1.)+.7,90.,2); c=mix(vec3(.29,.275,.17),vec3(.36,.335,.215),n); c=mix(c,vec3(.42,.37,.26),smoothstep(.5,.75,mm)*.7); c*=.7+.6*w; h=n*.5+w*.6+mm*.3; r=.97;`,
  dirt: `float n=fbm(uv,5.,7); vec3 w=wor(uv,26.); float p=smoothstep(.34,.12,w.x)*step(.55,w.z); c=mix(vec3(.33,.27,.20),vec3(.46,.38,.29),n)*(.82+.3*fbm(uv,70.,2)); c=mix(c,vec3(.50,.47,.42)*(.7+.5*w.z),p); h=n*.8+p*.35; r=.95;`,
  asphalt: `float n=fbm(uv,4.,6),g=vn(uv*230.,230.),g2=vn(uv*120.+3.,120.); vec2 q=uv+.03*vec2(fbm(uv,8.,3),fbm(uv+.5,8.,3)); vec3 w=wor(q,4.); float ck=smoothstep(.035,.0,w.y-w.x)*smoothstep(.45,.6,fbm(uv+.2,3.,3)); c=vec3(.325,.315,.30)*(.72+.35*n)*(.72+.5*g*g2+.12*g); c=mix(c,vec3(.09),ck*.85); h=.5+.22*g*g2+.12*n-ck*.7; r=.88;`,
  concrete: `float n=fbm(uv,4.,7),s=fbm(uv*vec2(1.,1.)+.4,2.,4); vec3 w=wor(uv,40.); float pit=smoothstep(.16,.03,w.x)*step(.72,w.z); c=vec3(.60,.59,.565)*(.72+.42*n); c=mix(c,c*vec3(.72,.70,.64),smoothstep(.45,.7,s)*.7); c*=1.-.5*pit; float k=fbm(uv*vec2(1.,1.),24.,3); h=.6+.25*n-.4*pit+.1*k; r=.86+.1*n;`,
  brick: `vec2 g=uv*vec2(6.,16.); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 id=floor(g); id.x=mod(id.x,6.); vec2 f=fract(g); float wob=.02*fbm(uv,40.,3); float mx=min(min(f.x,1.-f.x)*2.6,min(f.y,1.-f.y)); float b=smoothstep(.05,.12,mx+wob); float t=h21(id,64.); float n=fbm(uv,20.,5); vec3 bc=mix(vec3(.46,.25,.19),vec3(.57,.35,.26),t); bc=mix(bc,vec3(.36,.22,.19),step(.86,h21(id+7.,64.))); bc*=.68+.6*n; vec3 mo=vec3(.55,.52,.47)*(.65+.5*fbm(uv,60.,2)); c=mix(mo,bc,b); c*=.82+.3*fbm(uv+.1,3.,4); h=b*.8+n*.25; r=.92;`,
  plaster: `float n=fbm(uv,3.,6),f=fbm(uv,60.,3),mm=fbm(uv+.6,5.,5); c=vec3(.86,.845,.80)*(.84+.22*n)*(.94+.1*f); float ch=smoothstep(.655,.68,mm*.75+.25*fbm(uv+.2,22.,4)+.02); c=mix(c,vec3(.60,.56,.50)*(.7+.4*f),ch); vec2 q=uv+.04*vec2(fbm(uv,6.,3),fbm(uv+.5,6.,3)); vec3 w=wor(q,3.); float ck=smoothstep(.014,.0,w.y-w.x)*smoothstep(.48,.6,fbm(uv+.9,3.,3)); c*=1.-.55*ck; h=.7+.12*f-.35*ch-.3*ck+.1*n; r=.92;`,
  planks: `float k=floor(uv.x*8.); float f=fract(uv.x*8.); float id=h21(vec2(k,3.),64.); vec2 q=vec2(uv.x*8.,uv.y+id); float gr=fba(uv+floor(id*16.)/16.,vec2(64.,4.),4); float gn=vn2(vec2(uv.x*220.,uv.y*8.+floor(id*8.)),vec2(220.,8.)); float gap=smoothstep(.0,.035,min(f,1.-f)); float e=smoothstep(.0,.004,abs(fract(uv.y+id)-.5)); c=mix(vec3(.41,.33,.245),vec3(.58,.49,.38),.55*gr+.45*id); c*=.72+.35*gn; c*=mix(.25,1.,gap*e); h=gap*e*.7+.12*gn+.15*gr; r=.84;`,
  corrug: `float a=uv.x*16.*6.28318; float w=sin(a)*.5+.5; float n=fbm(uv,4.,6),s=fba(uv,vec2(32.,8.),4); c=vec3(.72,.73,.73)*(.8+.25*n); float ru=smoothstep(.56,.72,.6*n+.45*s); c=mix(c,vec3(.36,.21,.13)*(.6+.8*s),ru); h=w*1.6; r=mix(.5,.95,ru); m=1.-ru;`,
  bark: `float n=fba(uv,vec2(12.,3.),6); vec3 w=wor(uv+.06*n,9.); float k=smoothstep(.0,.35,w.y-w.x); c=mix(vec3(.14,.115,.095),vec3(.40,.345,.29),k*(.5+.7*n)); c=mix(c,vec3(.33,.36,.25),smoothstep(.6,.75,fbm(uv+.2,5.,4))*.5); h=k*1.1+n*.4; r=.96;`,
  tile: `vec2 g=uv*6.,f=fract(g); vec2 id=mod(floor(g),6.); float e=smoothstep(.0,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); float n=fbm(uv,8.,5),t=h21(id,64.); c=vec3(.78,.77,.73)*(.86+.12*t)*(.86+.2*n); c=mix(vec3(.30,.28,.26),c,e); c*=.9+.15*fbm(uv,2.,3); h=e*.5; r=mix(.95,.28+.35*n,e);`,
  fabric: `float a=sin(uv.x*6.28318*150.),b=sin(uv.y*6.28318*150.); float n=fbm(uv,5.,5),fo=fbm(uv+.3,6.,3); float we=.5+.25*a*sign(b)+.25*b*sign(a); c=vec3(.80)*(.78+.28*n)*(.86+.18*we); h=.10*we+1.25*fo; r=.96;`,
  gunmetal: `float n=fbm(uv,24.,5),f=vn(uv*256.,256.),l=vn2(vec2(uv.x*6.,uv.y*256.),vec2(6.,256.)); float sc=smoothstep(.985,1.,1.-abs(fbm(uv*vec2(1.,1.),5.,4)-.5)*3.)*smoothstep(.5,.7,fbm(uv+.4,7.,3)); c=vec3(.90,.91,.93)*(.93+.09*n)*(.97+.05*f); c=mix(c,vec3(1.),sc*.35); h=.035*f+.02*l+.03*n-.05*sc; r=.40+.10*n+.05*l-.12*sc; m=1.;`,
  polymer: `vec3 w=wor(uv,150.); float st=smoothstep(.55,.1,w.x); float n=fbm(uv,10.,4); c=vec3(.9)*(.92+.12*n); h=.055*st; r=.62+.1*n;`,
  skin: `vec3 w=wor(uv,90.); float n=fbm(uv,6.,5); c=vec3(.93,.87,.84)*(.84+.24*n); c=mix(c,vec3(.95,.72,.66),smoothstep(.5,.7,fbm(uv+.3,4.,4))*.35); h=.12*smoothstep(.0,.4,w.y-w.x)+.1*n; r=.56;`,
  rust: `float n=fbm(uv,9.,6),k=fbm(uv+.4,40.,5); float ru=smoothstep(.56,.68,n+.30*(k-.5))+.25*smoothstep(.5,.8,k);ru=clamp(ru,0.,1.); c=mix(vec3(.80)*(.82+.2*k),mix(vec3(.24,.125,.075),vec3(.50,.27,.145),k),ru); h=.5-.25*ru+.35*k*ru; r=mix(.52,.97,ru); m=(1.-ru)*.7;`,
  walnut: `float d=fba(uv,vec2(2.,8.),5); float ri=sin((uv.y*5.+d*2.2)*6.28318)*.5+.5; float fi=vn2(vec2(uv.x*16.,uv.y*240.),vec2(16.,240.)); c=mix(vec3(.66,.54,.44),vec3(.92,.80,.66),ri*.5+.4*d); c*=.80+.24*fi; h=.10*fi+.05*ri; r=.44+.14*fi;`,
  marble: `vec2 g=uv*3.,f=fract(g); vec2 id=mod(floor(g),3.); float e=smoothstep(.0,.008,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); float n=fbm(uv+h21(id,64.),5.,6); float v=smoothstep(.06,.0,abs(n-.5)); c=vec3(.80,.77,.72)*(.9+.12*h21(id,64.)); c=mix(c,vec3(.52,.48,.44),v*.35); c*=.93+.1*fbm(uv,40.,2); c=mix(vec3(.35),c,e); h=e*.25; r=mix(.9,.17+.2*fbm(uv+.5,6.,4),e);`,
  litter: `float n=fbm(uv,5.,6); vec3 w=wor(uv+.02*n,34.),w2=wor(uv+.37,58.); float l=smoothstep(.0,.25,w.y-w.x); c=mix(vec3(.20,.155,.11),vec3(.46,.32,.19),w.z*l); c=mix(c,vec3(.28,.28,.16),step(.8,w2.z)*.55); c*=.66+.55*fbm(uv,80.,2); h=l*.5*w.z+n*.5; r=.96;`,
  crate: `float k=floor(uv.y*5.),f=fract(uv.y*5.); float id=h21(vec2(k,9.),64.); float gn=vn2(vec2(uv.x*10.,uv.y*240.),vec2(10.,240.)); float n=fbm(uv,7.,5); float gap=smoothstep(.0,.05,min(f,1.-f)); c=mix(vec3(.50,.41,.28),vec3(.66,.56,.41),id)*(.68+.4*gn)*(.75+.35*n)*mix(.25,1.,gap); h=gap*.7+.12*gn; r=.9;`,
  webbing: `float a=sin(uv.x*6.28318*90.),b=sin(uv.y*6.28318*90.); float n=fbm(uv,5.,5); float st=abs(fract(uv.y*6.)-.5); float s=smoothstep(.28,.25,st); float di=smoothstep(.02,.0,abs(st-.22))*step(.5,fract(uv.x*40.)); c=vec3(.84)*(.78+.25*n)*(.84+.16*a*b); c*=mix(.9,1.06,s); c=mix(c,c*.6,di); h=.12*a*b+.55*s+.35*fbm(uv+.4,6.,3); r=.95;`,
  rooftile: `vec2 g=uv*vec2(8.,10.); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 f=fract(g); vec2 id=vec2(mod(floor(g.x),8.),row); float t=h21(id,64.); float n=fbm(uv,14.,5); float e=smoothstep(.0,.06,min(f.x,1.-f.x)); c=mix(vec3(.72),vec3(.98),t)*(.62+.55*n); c*=mix(.4,1.,e)*mix(.45,1.,smoothstep(.0,.16,f.y)); c=mix(c,vec3(.42,.44,.30),smoothstep(.58,.75,fbm(uv+.6,5.,5))*.6); h=(1.-f.y)*1.1*e+.15*n; r=.9;`,
  carpet: `float n=fbm(uv,90.,2),b=fbm(uv,4.,5); vec2 g=abs(fract(uv*4.)-.5); float p=smoothstep(.02,.0,abs(g.x+g.y-.42)); c=vec3(.80)*(.62+.5*n)*(.72+.36*b); c=mix(c,c*1.35,p*.5); h=.5*n; r=1.;`,
  wallpaper: `float s=smoothstep(.46,.5,abs(fract(uv.x*10.)-.5)); vec2 g=fract(uv*vec2(10.,10.)+vec2(0.,.5*mod(floor(uv.x*10.),2.)))-.5; float d=smoothstep(.14,.10,length(g*vec2(1.3,.8))); float n=fbm(uv,3.,6); c=vec3(.84,.80,.71)*(.78+.28*n); c=mix(c,c*vec3(.82,.84,.80),d*.7); c*=1.-.2*s; float st=smoothstep(.56,.7,fbm(uv+.5,2.,5)); c=mix(c,c*vec3(.66,.58,.45),st); h=.1*n; r=.9;`,
};
const GLN = `
float h21(vec2 p,float per){p=mod(p,per);vec3 q=fract(vec3(p.xyx)*.1031+SEED);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i,per),h21(i+vec2(1,0),per),f.x),mix(h21(i+vec2(0,1),per),h21(i+1.,per),f.x),f.y);}
float h22(vec2 p,vec2 per){p=mod(p,per);vec3 q=fract(vec3(p.xyx)*.1031+SEED);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn2(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h22(i,per),h22(i+vec2(1,0),per),f.x),mix(h22(i+vec2(0,1),per),h22(i+1.,per),f.x),f.y);}
float fba(vec2 uv,vec2 per,int o){float a=.5,s=0.,t=0.;for(int i=0;i<o;i++){s+=a*vn2(uv*per+float(i)*17.,per);t+=a;per*=2.;a*=.5;}return s/t;}
float fbm(vec2 uv,float per,int o){float a=.5,s=0.,t=0.;for(int i=0;i<o;i++){s+=a*vn(uv*per+float(i)*17.,per);t+=a;per*=2.;a*=.5;}return s/t;}
vec3 wor(vec2 uv,float per){vec2 p=uv*per,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=i+g;vec2 o=vec2(h21(c,per),h21(c+37.,per));float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(c+11.,per);}else if(d<b)b=d;}return vec3(a,b,id);}`;

// ───────────────────────── 著色器 ─────────────────────────
const SKYFN = `
uniform vec3 uSun,uSunC,uZen,uHor,uGnd;
vec3 skyCol(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uZen,pow(h,.42));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.035+pow(s,48.)*.06);return mix(c,uGnd,smoothstep(0.,-.18,d.y));}`;
const VS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aUV;layout(location=3) in vec4 aC;layout(location=4) in vec4 aM;layout(location=5) in vec4 aB;layout(location=6) in vec4 aI;layout(location=7) in vec4 aJ;
uniform mat4 uVP;uniform float uT;uniform vec3 uCam;
#ifdef DYN
uniform mat4 uModel;
#endif
#ifdef SKIN
uniform mat4 uBones[16];
#endif
#ifdef GRASS
uniform sampler2D uHgt,uSplat;uniform float uMap;uniform float uGR;uniform float uGN;uniform float uHN;uniform float uWat;uniform vec3 uGB;
#endif
out vec3 vP;out vec3 vN;out vec2 vUV;out vec4 vC;flat out vec4 vM;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec3 p=aP,n=aN.xyz;vUV=aUV;vC=aC;vM=aM;
#ifdef SKIN
 int a=int(aB.x),b=int(aB.y);float w=aB.z/255.;mat4 m=uBones[a]*(1.-w)+uBones[b]*w;p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;
#endif
#ifdef DYN
 p=(uModel*vec4(p,1.)).xyz;n=mat3(uModel)*n;
#endif
#ifdef INST
 float c=cos(aI.w),s=sin(aI.w);p*=aJ.x;p.y*=aJ.y;p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;
 if(aM.w==1.){float sw=.012*aP.y;p.xz+=vec2(sin(uT*1.1+aI.x+aP.y),cos(uT*.9+aI.z))*sw+.02*vec2(sin(uT*3.1+aP.x*3.+aI.z),sin(uT*2.7+aP.z*3.));}
 p+=aI.xyz;vC.rgb*=aJ.z;
#endif
#ifdef GRASS
 float gn=uGN;float id=float(gl_InstanceID);float gj=floor((id+.5)/uGB.z);vec2 g=vec2(id-gj*uGB.z,gj)+uGB.xy;float st=2.*uGR/gn;
 vec2 base=floor(uCam.xz/st)*st+(g-gn*.5)*st;vec2 k=floor(base/st+.5);base+=(vec2(hs(k),hs(k+91.7))-.5)*st*1.3;
 vec2 tuv=base/uMap+.5;vec4 sp=texture(uSplat,tuv);float dens=1.-max(sp.g*1.6,max(sp.r*.9,sp.b*.75));float keep=step(hs(k+5.1),dens*1.15-.12);
 float dist=distance(base,uCam.xz);float fd=smoothstep(uGR,uGR*.62,dist);float sc=(.45+.75*hs(k+3.3))*keep*fd*(.55+.65*sp.a);
 float ra=hs(k+1.7)*6.283;float c=cos(ra),s=sin(ra);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;
 float wv=sin(uT*1.6+base.x*.35+base.y*.22)*.5+sin(uT*3.3+base.x*1.3)*.2;p.xz+=aP.y*aP.y*wv*vec2(.55,.3);p*=sc;
 float gh=texture(uHgt,tuv*(uHN-1.)/uHN+.5/uHN).r;p+=vec3(base.x,gh-.02,base.y);if(sc<.05||gh<uWat)p.y-=50.;float tn=hs(k+8.8);vC.rgb*=mix(vec3(.82,.86,.72),vec3(1.25,1.1,.8),tn);n=normalize(n*.35+vec3(0,1,0));
#endif
 vP=p;vN=n;gl_Position=uVP*vec4(p,1.);
}`;
const FS = `#version 300 es
#ifdef LQ
#define T0 3
#define T1 2
#else
#define T0 5
#define T1 4
#endif
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec2 vUV;in vec4 vC;flat in vec4 vM;
uniform sampler2DArray uTA,uTN;
#ifdef SHADOW
void main(){
#ifdef CUT
 if(vM.w==1.||vM.w==3.){if(texture(uTA,vec3(vUV,vM.x)).a<.4)discard;}
 if(vM.w>=4.)discard;
#endif
}
#else
layout(location=0) out vec4 O;
uniform vec3 uCam;uniform float uT;uniform float uWet;uniform float uFog;uniform float uMap;uniform float uAmb;
uniform mat4 uSM0,uSM1;uniform sampler2DShadow uS0,uS1;uniform float uSTex;
uniform sampler2D uCov;uniform sampler3D uVol;uniform vec4 uVolS;uniform float uIndoor;
uniform vec4 uLP[6];uniform vec4 uLC[6];uniform int uLNum;uniform vec4 uSpP;uniform vec4 uSpD;uniform vec3 uSpC;
uniform float uGlass;uniform float uExpo;
#ifdef TERRAIN
uniform sampler2D uSplat;uniform vec4 uTL;uniform vec3 uTint;
#endif
${SKYFN}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(vec3 p,vec3 n,float nl){
 float d=distance(p,uCam);vec3 q=p+n*(.03+.05*(1.-nl));
 vec3 s=(uSM0*vec4(q,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);
 float r=ign(gl_FragCoord.xy)*6.283;mat2 R=mat2(cos(r),-sin(r),sin(r),cos(r));float sum=0.;
 if(max(e.x,e.y)<.48&&s.z<1.){float b=.0006;for(int i=0;i<T0;i++){float a=float(i)*2.4,rr=sqrt((float(i)+.5)/float(T0))*1.9;sum+=texture(uS0,vec3(s.xy+R*vec2(cos(a),sin(a))*rr/uSTex,s.z-b));}return sum/float(T0);}
 q=p+n*.18;s=(uSM1*vec4(q,1.)).xyz*.5+.5;e=abs(s.xy-.5);if(max(e.x,e.y)>.495||s.z>1.)return 1.;
 for(int i=0;i<T1;i++){float a=float(i)*2.4,rr=sqrt((float(i)+.5)/float(T1))*1.5;sum+=texture(uS1,vec3(s.xy+R*vec2(cos(a),sin(a))*rr/uSTex,s.z-.0008));}
 return mix(sum/float(T1),1.,smoothstep(.42,.495,max(e.x,e.y)));}
vec3 brdf(vec3 n,vec3 v,vec3 l,vec3 alb,float ro,vec3 f0,float metal){
 float nl=max(dot(n,l),0.);if(nl<=0.)return vec3(0);vec3 h=normalize(v+l);float nv=max(dot(n,v),1e-3),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
 float a=ro*ro,a2=a*a,dn=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*dn*dn+1e-7);float k=(ro+1.);k=k*k/8.;float G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.);
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);return (alb*(1.-metal)*(1.-F)*.3183+D*G*F)*nl;}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){
 vec3 V=normalize(uCam-vP);float dist=distance(uCam,vP);vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 gN=N;
 vec3 alb;float ro,me=0.,ao=1.;float fl=vM.w;
#ifdef TERRAIN
 vec2 uv=vP.xz;vec4 sp=texture(uSplat,uv/uMap+.5);
 #ifdef LQ
 float no=wn(uv*1.7)*.6+wn(uv*7.1)*.4;
 #else
 float no=wn(uv*1.7)*.5+wn(uv*6.3)*.3+wn(uv*19.)*.2;
 #endif
 sp.rgb=smoothstep(.5-.28,.5+.28,sp.rgb+(no-.5)*vec3(.7,.16,.8));
 vec4 w=vec4(1.-max(sp.r,max(sp.g,sp.b)),sp.r,sp.g,sp.b);w.y*=1.-w.z;w.w*=(1.-w.z)*(1.-w.y);w/=dot(w,vec4(1))+1e-4;
 vec3 al=vec3(0);vec4 nr=vec4(0);vec2 du=dFdx(uv),dv=dFdy(uv);
 for(int i=0;i<4;i++){if(w[i]<.02)continue;float sc=i==2?.27:.41;vec3 q=vec3(uv*sc,uTL[i]);vec3 ta=textureGrad(uTA,q,du*sc,dv*sc).rgb;vec3 tb=textureGrad(uTA,vec3(uv.yx*sc*.23,uTL[i]),du.yx*sc*.23,dv.yx*sc*.23).rgb;ta=ta*ta;tb=tb*tb;al+=w[i]*mix(ta,tb,.42);nr+=w[i]*textureGrad(uTN,q,du*sc,dv*sc);}
 alb=al*mix(vec3(1),uTint,w.x)*(.72+.5*wn(uv*.11)+.14*wn(uv*.6));vec2 nn=(nr.xy*2.-1.);N=normalize(N+vec3(nn.x,0,nn.y)*1.15);ro=nr.z;
 float pud=uWet*smoothstep(.55,.72,wn(uv*.35)+.25*wn(uv*1.3))*w.z;ro=mix(ro,.06,pud);N=normalize(mix(N,gN,pud));alb*=1.-.5*pud;
#else
 vec4 t=texture(uTA,vec3(vUV,vM.x));
 if(fl==1.||fl==3.){float lod=textureQueryLodX();if(t.a*(1.+lod*.28)<.42)discard;}
 vec4 tn=texture(uTN,vec3(vUV,vM.x));alb=t.rgb*t.rgb*vC.rgb*vC.rgb;ro=vM.y<24.?.06:clamp(tn.z*vM.y/128.,.04,1.);me=tn.w*vM.z/255.;
 if(fl==5.){vec2 q=vP.xz;float a=wn(q*.7+uT*.35)+.5*wn(q*1.9-uT*.5)+.25*wn(q*5.1+uT*.8),b=wn(q*.7+9.+uT*.3)+.5*wn(q*1.9+5.-uT*.45)+.25*wn(q*5.1+3.+uT*.7);N=normalize(vec3((a-.87)*.10,1.,(b-.87)*.10));ro=.05;me=0.;alb=vec3(.012,.018,.016);}
 else if(uGlass<.5&&vM.y>24.
 #ifdef LQ
 &&fl!=1.
 #endif
 ){vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 d1=dFdx(vUV),d2=dFdy(vUV);vec3 p2=cross(dp2,N),p1=cross(N,dp1);vec3 T=p2*d1.x+p1*d2.x,B=p2*d1.y+p1*d2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));vec2 nn=tn.xy*2.-1.;N=normalize(N+(T*nn.x+B*nn.y)*im);}
 #ifdef WORLD
 #ifdef LQ
 if(fl==0.){float g=wn(vP.xz*.45+vP.zy*.9+vP.x*.4);alb*=.74+.42*g;}
 #else
 if(fl==0.){float g=wn(vP.xz*.45+vP.y*.3)*.6+wn(vP.zy*1.3+vP.x)*.4;alb*=.74+.42*g;if(abs(gN.y)<.5){float st=wn(vec2((vP.x+vP.z)*2.3,vP.y*.22));alb*=1.-.28*smoothstep(.5,.9,st);}}
 #endif
 #endif
#endif
 ro=mix(ro,ro*.42,uWet*(gN.y*.5+.5)*(1.-uIndoor));alb*=1.-.35*uWet*(1.-me);
 float ind=0.;vec3 lamp=vec3(0);float vis=1.;
 #ifndef DYNAMIC_IND
 {vec3 q=vP+gN*.34;vec2 cu=q.xz/uMap+.5;float rf=texture(uCov,cu).r;
  if(vP.y+gN.y*.1<rf-.12){ind=1.;vec3 vq=vP+gN*.7;vec4 vo=texture(uVol,vec3(vq.x/uMap+.5,(vq.y-uVolS.x)/uVolS.y,vq.z/uMap+.5));vis=vo.a*vo.a;lamp=vo.rgb*vo.rgb*uVolS.z;}}
 #else
 vis=1.;
 #endif
 vec3 f0=mix(vec3(.04),alb,me);float nl=dot(N,uSun);
 vec3 c=vec3(0);
 if(fl==1.){float sh=shadow(vP,gN,.5);float wrap=clamp(nl*.5+.5,0.,1.);float tr=pow(max(dot(-V,uSun),0.),3.)*.8;c+=alb*uSunC*sh*(.3183*(wrap*wrap*.85)+tr*.22);ro=.8;vis*=.85;}
 else if(nl>0.){c+=brdf(N,V,uSun,alb,ro,f0,me)*uSunC*shadow(vP,gN,max(dot(gN,uSun),0.));}
 vec3 sky=mix(uHor,uZen,.45);float up=ind>.5?1.-.55*clamp(N.y,0.,1.):1.;vec3 irr=mix(uGnd*1.25,sky,N.y*.5+.5)*vis*up*uAmb+lamp*(.75+.25*N.y);
 vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 env=mix(skyCol(R),sky*.8+uGnd*.2,ro)*vis*(ind>.5?1.-.75*clamp(R.y+.15,0.,1.):1.)*uAmb+lamp*.9;
 vec4 rr=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw;
 c+=(alb*(1.-me)*irr+env*(f0*ab.x+ab.y))*ao;
 for(int i=0;i<6;i++){if(i>=uLNum)break;vec3 l=uLP[i].xyz-vP;float d=length(l);if(d>uLP[i].w)continue;float at=pow(clamp(1.-pow(d/uLP[i].w,4.),0.,1.),2.)/(d*d+.06);c+=brdf(N,V,l/d,alb,ro,f0,me)*uLC[i].rgb*at*3.1416;}
 if(uSpC.r>0.){vec3 l=uSpP.xyz-vP;float d=length(l);l/=d;float cs=dot(-l,uSpD.xyz);float co=smoothstep(uSpD.w,uSpD.w+.06,cs)*.75+smoothstep(.86,.99,cs)*.16;c+=brdf(N,V,l,alb,ro,f0,me)*uSpC*co/(1.+d*d*.018)*3.;}
 #ifndef TERRAIN
 if(fl==2.)c+=vC.rgb*vC.rgb*t.rgb*(3.+vM.z*.12);
 #endif
 #ifndef DYNAMIC_IND
 {float hf=exp(-max(vP.y,0.)*.035);float f=1.-exp(-dist*uFog*hf);f*=1.-.7*ind*smoothstep(60.,0.,dist);vec3 D=-V;vec3 fc=mix(uHor,skyCol(vec3(D.x,max(D.y,.02),D.z)),.6);c=mix(c,fc,f);}
 #endif
 float al2=1.;if(uGlass>.5){float fr=.04+.96*pow(1.-nv,5.);al2=clamp(vC.a+fr,0.,1.);}
 #ifdef ICON
 c*=uExpo;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));O=vec4(c*al2,al2);
 #else
 O=vec4(min(c,vec3(60.)),al2);
 #endif
}
#endif
`.replace('textureQueryLodX()', '(log2(max(length(dFdx(vUV)),length(dFdy(vUV)))*512.+1.))');
const FSQ = `#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,UZ,1.);}`;
const SKYFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform mat4 uIVP;uniform vec3 uCam;uniform float uT,uCloud,uNight;${SKYFN}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec4 a=uIVP*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec3 c=skyCol(d);float s=max(dot(d,uSun),0.);
 c+=uSunC*smoothstep(.9994,.9998,s)*(uNight>.5?5.:9.)+uSunC*pow(s,400.)*.3;
 if(uNight>.5&&d.y>0.){vec2 q=d.xz/(d.y+.35)*90.;float st=step(.985,h(floor(q)))*smoothstep(.35,.0,length(fract(q)-.5));c+=vec3(.05,.055,.07)*st;}
 if(d.y>.01){vec2 p=d.xz/(d.y+.12)*1.15+uT*.004;float q=fb(p+.4*fb(p*1.7));float cv=smoothstep(.62-uCloud*.4,.95-uCloud*.25,q+.12);float q2=fb(p+uSun.xz*.22);float li=clamp(.55+(q-q2)*2.6,.12,1.);vec3 cc=mix(uHor*.72+uZen*.12,uSunC*.20+uHor*.75,li)*(1.+pow(s,8.)*.8);c=mix(c,cc,cv*smoothstep(.01,.16,d.y)*.94);}
 O=vec4(c,1.);}`;
const AOFS = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 O;uniform sampler2D uD;uniform vec4 uPr;uniform vec2 uPx;
float lz(float d){return uPr.w/(uPr.z+(d*2.-1.));}
vec3 vp(vec2 u){float d=textureLod(uD,u,0.).r;float z=lz(d);return vec3((u*2.-1.)*uPr.xy*z,-z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float d=textureLod(uD,uv,0.).r;vec3 p=vp(uv);if(d>=1.||d<.055||-p.z>90.){O=vec4(1.,min(-p.z/200.,1.),0,1);return;}
 vec3 px=vp(uv+vec2(uPx.x,0.))-p,pxm=p-vp(uv-vec2(uPx.x,0.)),py=vp(uv+vec2(0.,uPx.y))-p,pym=p-vp(uv-vec2(0.,uPx.y));px=abs(px.z)<abs(pxm.z)?px:pxm;py=abs(py.z)<abs(pym.z)?py:pym;
 vec3 n=normalize(cross(px,py));float r0=ign(gl_FragCoord.xy)*6.283;float s=0.;float R=.75;float pr=R/(-p.z*uPr.y)*.5;pr=min(pr,.18);
 for(int i=0;i<10;i++){float a=r0+float(i)*2.3999,r=sqrt((float(i)+.5)/10.)*pr;vec3 q=vp(uv+vec2(cos(a)*uPr.y/uPr.x,sin(a))*r)-p;float l=length(q);s+=max(dot(q,n)-.02-.002*-p.z,0.)/(l+.02)*smoothstep(R*1.6,R*.2,l);}
 O=vec4(clamp(1.-s/10.*2.4,0.,1.),min(-p.z/200.,1.),0,1);}`;
const BLFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform sampler2D uA;uniform vec2 uDr;void main(){vec2 c=textureLod(uA,uv,0.).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 t=textureLod(uA,uv+uDr*float(i),0.).rg;float k=exp(-abs(t.g-c.g)*260.)*(1.-abs(float(i))*.2);s+=t.r*k;w+=k;}O=vec4(s/w,c.g,0,1);}`;
const DSFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=min(textureLod(uA,uv+o*uPx,0.).rgb,vec3(30.));}c*=.25;float l=max(c.r,max(c.g,c.b));c*=uTh>0.?max(l-uTh,0.)/(l+.001):1.;O=vec4(c,1);}`;
const USFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform sampler2D uA,uB;uniform vec2 uPx;void main(){vec3 c=vec3(0);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=textureLod(uA,uv+vec2(cos(a),sin(a))*uPx*1.4,0.).rgb;}O=vec4(c*.125+textureLod(uB,uv,0.).rgb,1);}`;
const COMPFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform sampler2D uA,uAO,uBl,uScp;uniform vec4 uLens;uniform vec2 uLOf;uniform float uExpo,uT,uNV,uPain,uTun,uBlur,uDark,uAsp,uHit,uUseAO,uSat;uniform vec2 uPx;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=uv;vec2 q=uv-.5;if(uBlur>.01)u+=vec2(sin(uT*1.7+uv.y*5.),cos(uT*1.3+uv.x*4.))*.006*uBlur;
 vec3 c=textureLod(uA,u,0.).rgb;if(uBlur>.01){vec3 s=c;for(int i=0;i<10;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.0042*uBlur;s+=textureLod(uA,u+vec2(cos(a),sin(a)*uAsp)*r,0.).rgb;}c=s/11.;}
 float ca=.0004*dot(q,q)*4.;c.r=mix(c.r,textureLod(uA,u+q*ca,0.).r,.8);c.b=mix(c.b,textureLod(uA,u-q*ca,0.).b,.8);
 if(uUseAO>.5)c*=textureLod(uAO,u,0.).r;
 vec2 le=vec2((uv.x-uLens.x)/uAsp,uv.y-uLens.y)/max(uLens.z,1e-4);float lr=uLens.w>.01?length(le):9.;if(lr<1.){vec3 sc=textureLod(uScp,le*(.5-.018*lr*lr)+.5,0.).rgb;c=mix(c,sc,smoothstep(1.,.985,lr)*uLens.w);}
 vec3 b=textureLod(uBl,u,0.).rgb;c+=b*(lr<1.?.02:.055);c*=uExpo;if(lr<1.)c*=mix(1.,smoothstep(1.03,.84,length(le-uLOf))*(1.-.35*smoothstep(.6,1.,lr)),uLens.w);float vig=1.-dot(q,q)*.36;
 float gr=h(gl_FragCoord.xy+fract(uT*7.13)*313.)-.5;
 if(uNV>.5){float l=dot(c,vec3(.45,.45,.1))*26.;l=l/(1.+l*.75);l=pow(l,.72);l+=dot(b,vec3(1))*1.2*uExpo;l+=gr*.16*(1.3-min(l,1.));vec2 e=q*vec2(uAsp>1.?1.:1./uAsp*1.,1.);e=vec2(q.x/uAsp*1.,q.y);
  float m;if(uNV>2.5){m=min(min(length(e-vec2(.17,0)),length(e+vec2(.17,0))),min(length(e-vec2(.48,0)),length(e+vec2(.48,0))));m=smoothstep(.5,.455,m);}else if(uNV>1.5){m=smoothstep(.5,.455,min(length(e-vec2(.14,0)),length(e+vec2(.14,0))));}else m=smoothstep(.49,.45,length(e));
  vec3 ph=uNV>2.5?vec3(.78,1.,.98):vec3(.30,1.,.36);c=ph*clamp(l,0.,1.15)*m;O=vec4(pow(c,vec3(.8)),1);return;}
 c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),.42);c*=mix(vec3(.94,.985,1.05),vec3(1.03,1.0,.95),smoothstep(.1,.75,l));
 c=pow(max(c,0.),vec3(.4545));c*=vig;
 float d2=length(q*vec2(1.,1.)*1.55);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.,.85,.82),uPain*.5);c*=1.-uTun*smoothstep(.25,.85,d2);c=mix(c,vec3(.32,.01,.01),uHit*smoothstep(.35,1.05,d2)*.75);c*=1.-uDark;
 c+=gr*.013;O=vec4(c,1);}`;
const FXFS = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform sampler2D uA;uniform vec2 uPx;uniform float uSharp;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=textureLod(uA,uv,0.).rgb;vec3 a=textureLod(uA,uv+vec2(-1,-1)*uPx,0.).rgb,b=textureLod(uA,uv+vec2(1,-1)*uPx,0.).rgb,c=textureLod(uA,uv+vec2(-1,1)*uPx,0.).rgb,d=textureLod(uA,uv+vec2(1,1)*uPx,0.).rgb;
 float la=L(a),lb=L(b),lc=L(c),ld=L(d),lm=L(m);float mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
 if(mx-mn<max(.04,mx*.11)){vec3 s=m*(1.+uSharp)-(a+b+c+d)*.25*uSharp;O=vec4(clamp(s,0.,1.),1);return;}
 vec2 dr=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float rd=max((la+lb+lc+ld)*.03,.008);dr=clamp(dr/(min(abs(dr.x),abs(dr.y))+rd),-8.,8.)*uPx;
 vec3 A=.5*(textureLod(uA,uv+dr*(1./3.-.5),0.).rgb+textureLod(uA,uv+dr*(2./3.-.5),0.).rgb);vec3 B=A*.5+.25*(textureLod(uA,uv-dr*.5,0.).rgb+textureLod(uA,uv+dr*.5,0.).rgb);float lB=L(B);O=vec4((lB<mn||lB>mx)?A:B,1);}`;
const PVS = `#version 300 es
precision highp float;layout(location=0) in vec4 iA;layout(location=1) in vec4 iC;layout(location=2) in vec4 iD;uniform mat4 uVP;uniform vec3 uRt,uUp;out vec2 q;out vec4 c;out vec4 vd;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;c=iC;vd=iD;float s=sin(iD.x),o=cos(iD.x);vec2 r=vec2(k.x*o-k.y*s,k.x*s+k.y*o);vec3 p=iA.xyz+(uRt*r.x+uUp*r.y*iD.z)*iA.w;gl_Position=uVP*vec4(p,1.);}`;
const PFS = `#version 300 es
precision highp float;in vec2 q;in vec4 c;in vec4 vd;out vec4 O;uniform vec3 uLit;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float r=length(q);if(r>1.)discard;float a;vec3 k=c.rgb;
 if(vd.y<.5){float f=n(q*2.3+vd.x*7.)*.6+n(q*5.+vd.x*3.)*.4;a=smoothstep(1.,.15,r+.55*(f-.35))*c.a;k*=uLit;O=vec4(k*a,a);}
 else if(vd.y<1.5){float an=atan(q.y,q.x);float f=.55+.45*sin(an*5.+vd.x*9.)*sin(an*3.+vd.x*4.);float e=smoothstep(f,0.,r)*(.4+.6*smoothstep(.6,0.,r));O=vec4(k*e*c.a*2.,0.);}
 else if(vd.y<2.5){a=smoothstep(1.,.5,r)*c.a;O=vec4(k*uLit*a,a);}
 else {a=smoothstep(1.,0.,abs(q.x))*c.a*(1.-abs(q.y));O=vec4(k*a,a*.3);}}`;

// ───────────────────────── 網格建構器 ─────────────────────────
const STRIDE = 36;
class MB {
  constructor(cap = 256) { this.f = new Float32Array(cap * 9); this.u = new Uint8Array(this.f.buffer); this.i8 = new Int8Array(this.f.buffer); this.n = 0; this.idx = new Uint32Array(cap * 2); this.ni = 0; this.m = null; this.c = [1, 1, 1]; this.a = 1; this.l = 0; this.ro = 1; this.me = 0; this.fl = 0; this.b0 = 0; this.b1 = 0; this.bw = 0; this.uvs = .5; this.stack = []; }
  // 設定材質：層、顏色、粗糙倍率、金屬度、旗標
  mat(l, c, ro = 1, me = 0, fl = 0) { this.l = TX[l]; if (c) this.c = c; this.ro = ro; this.me = me; this.fl = fl; return this; }
  push(m) { this.stack.push(this.m); this.m = this.m ? M4.mul(this.m, m) : m; return this; }
  pop() { this.m = this.stack.pop(); return this; }
  bone(a, b = a, w = 0) { this.b0 = a; this.b1 = b; this.bw = w; return this; }
  v(x, y, z, nx, ny, nz, u, w) {
    if ((this.n + 1) * 9 > this.f.length) { const g = new Float32Array(this.f.length * 2); g.set(this.f); this.f = g; this.u = new Uint8Array(g.buffer); this.i8 = new Int8Array(g.buffer); }
    const m = this.m; if (m) { const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14]; const a = m[0] * nx + m[4] * ny + m[8] * nz, b = m[1] * nx + m[5] * ny + m[9] * nz, c = m[2] * nx + m[6] * ny + m[10] * nz; x = X; y = Y; z = Z; nx = a; ny = b; nz = c; }
    const l = 127 / (hyp(nx, ny, nz) || 1), o = this.n * 9, k = o * 4, f = this.f, U = this.u; f[o] = x; f[o + 1] = y; f[o + 2] = z; this.i8[k + 12] = nx * l; this.i8[k + 13] = ny * l; this.i8[k + 14] = nz * l; f[o + 4] = u; f[o + 5] = w;
    U[k + 24] = clamp(this.c[0]) * 255; U[k + 25] = clamp(this.c[1]) * 255; U[k + 26] = clamp(this.c[2]) * 255; U[k + 27] = this.a * 255; U[k + 28] = this.l; U[k + 29] = clamp(this.ro * 128, 0, 255); U[k + 30] = this.me * 255; U[k + 31] = this.fl; U[k + 32] = this.b0; U[k + 33] = this.b1; U[k + 34] = this.bw * 255; return this.n++;
  }
  // 盒狀投影 UV（用變換後座標）
  vb(x, y, z, nx, ny, nz, tn) { let X = x, Y = y, Z = z, n = tn || [nx, ny, nz]; const m = this.m; if (m && this.world) { X = m[0] * x + m[4] * y + m[8] * z + m[12]; Y = m[1] * x + m[5] * y + m[9] * z + m[13]; Z = m[2] * x + m[6] * y + m[10] * z + m[14]; n = M4.dir(m, n[0], n[1], n[2]); } const s = this.uvs, ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]); return ay >= ax && ay >= az ? this.v(x, y, z, nx, ny, nz, X * s, Z * s) : ax > az ? this.v(x, y, z, nx, ny, nz, Z * s, Y * s) : this.v(x, y, z, nx, ny, nz, X * s, Y * s); }
  tri(a, b, c) { if (this.ni + 3 > this.idx.length) { const g = new Uint32Array(this.idx.length * 2); g.set(this.idx); this.idx = g; } this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
  q4(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  quad(a, b, c, d, uv) { const n = vnorm(vcross(vsub(b, a), vsub(d, a))); if (uv) { const i = [a, b, c, d].map((p, k) => this.v(p[0], p[1], p[2], n[0], n[1], n[2], uv[k][0], uv[k][1])); this.q4(...i); } else { const i = [a, b, c, d].map(p => this.vb(p[0], p[1], p[2], n[0], n[1], n[2])); this.q4(...i); } return this; }
  // 軸對齊盒（中心, 尺寸）；skip 為要略過的面字串，如 'd'(底) 't'(頂)
  box(cx, cy, cz, sx, sy, sz, skip = '') {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2; const F = (n, a, b, c, d) => { const i = [a, b, c, d].map(p => this.vb(p[0], p[1], p[2], n[0], n[1], n[2])); this.q4(...i); };
    if (!skip.includes('r')) F([1, 0, 0], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); if (!skip.includes('l')) F([-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!skip.includes('t')) F([0, 1, 0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); if (!skip.includes('d')) F([0, -1, 0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!skip.includes('f')) F([0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); if (!skip.includes('b')) F([0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); return this;
  }
  rbox(cx, cy, cz, sx, sy, sz, b) { const x = sx / 2, y = sy / 2; b = Math.min(b, x * .95, y * .95, sz * .48); return this.push(M4.t(cx, cy, cz)).ext([[-x + b, -y], [x - b, -y], [x, -y + b], [x, y - b], [x - b, y], [-x + b, y], [-x, y - b], [-x, -y + b]], -sz / 2, sz / 2, b).pop(); }
  // 將 XY 平面多邊形沿 Z 擠出，帶倒角
  ext(p, z0, z1, bev = 0, caps = 3) {
    let A = 0; const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) p = p.slice().reverse();
    const en = []; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; en.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
    const ins = p.map((q, i) => { const a = en[(i + n - 1) % n], b = en[i]; const d = 1 + a[0] * b[0] + a[1] * b[1]; const k = bev / Math.max(d, .35); return [q[0] - (a[0] + b[0]) * k, q[1] - (a[1] + b[1]) * k]; });
    const sm = i => { const a = en[(i + n - 1) % n], b = en[i]; return a[0] * b[0] + a[1] * b[1] > .8; }; const vn = (i, e) => sm(i) ? vnorm([en[(i + n - 1) % n][0] + en[i][0], en[(i + n - 1) % n][1] + en[i][1], 0]) : [en[e][0], en[e][1], 0];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, na = vn(i, i), nb = vn(j, i), a = p[i], b = p[j], e = [en[i][0], en[i][1], 0]; const f0 = z0 + bev, f1 = z1 - bev;
      this.q4(this.vb(a[0], a[1], f0, na[0], na[1], 0, e), this.vb(b[0], b[1], f0, nb[0], nb[1], 0, e), this.vb(b[0], b[1], f1, nb[0], nb[1], 0, e), this.vb(a[0], a[1], f1, na[0], na[1], 0, e));
      if (bev && this.hq) { // 圓弧倒角＋稜線磨損亮邊
        const K = bev > .16 ? 3 : 2, c0 = this.c, r0 = this.ro, wr = this.me > .5 ? 1.34 : this.l === TX.polymer ? 1.16 : 1, pt = (q, c, f) => [lerp(q[0], c[0], f), lerp(q[1], c[1], f)]; for (const sd of [1, -1]) { if (!(caps & (sd > 0 ? 2 : 1))) continue; for (let k = 0; k < K; k++) { const V = []; for (const t of [k / K, (k + 1) / K]) { const g = t * PI / 2, f = 1 - Math.cos(g), z = sd > 0 ? f1 + bev * Math.sin(g) : f0 - bev * Math.sin(g), cs = Math.cos(g), sn = Math.sin(g) * sd, w = lerp(1, wr, Math.sin(g * 2)); this.c = w === 1 ? c0 : [c0[0] * w, c0[1] * w, c0[2] * w]; this.ro = w > 1.1 && this.me > .5 ? r0 * .8 : r0; const A = pt(a, ins[i], f), B = pt(b, ins[j], f); V.push(this.vb(A[0], A[1], z, na[0] * cs, na[1] * cs, sn, e), this.vb(B[0], B[1], z, nb[0] * cs, nb[1] * cs, sn, e)); } sd > 0 ? this.q4(V[0], V[1], V[3], V[2]) : this.q4(V[1], V[0], V[2], V[3]); } } this.c = c0; this.ro = r0; }
      else if (bev) { const c = ins[i], d = ins[j]; if (caps & 2) this.q4(this.vb(a[0], a[1], f1, na[0], na[1], .8, e), this.vb(b[0], b[1], f1, nb[0], nb[1], .8, e), this.vb(d[0], d[1], z1, nb[0], nb[1], 1, e), this.vb(c[0], c[1], z1, na[0], na[1], 1, e)); if (caps & 1) this.q4(this.vb(b[0], b[1], f0, nb[0], nb[1], -.8, e), this.vb(a[0], a[1], f0, na[0], na[1], -.8, e), this.vb(c[0], c[1], z0, na[0], na[1], -1, e), this.vb(d[0], d[1], z0, nb[0], nb[1], -1, e)); }
    }
    const t = earcut(p); if (caps & 2) { const o = this.n; ins.forEach(q => this.vb(q[0], q[1], z1, 0, 0, 1)); t.forEach(k => this.tri(o + k[0], o + k[1], o + k[2])); } if (caps & 1) { const o = this.n; ins.forEach(q => this.vb(q[0], q[1], z0, 0, 0, -1)); t.forEach(k => this.tri(o + k[0], o + k[2], o + k[1])); } return this;
  }
  // 沿 X 軸旋轉體：profile [[x,r],...]，r 為半徑
  lathe(pr, seg = 16, a0 = 0, a1 = TAU) { const c = this.uvs; let L = 0; for (let k = 0; k < pr.length - 1; k++) { const [x0, r0] = pr[k], [x1, r1] = pr[k + 1], dx = x1 - x0, dr = r1 - r0, l = hyp(dx, dr); if (l < 1e-7) continue; const nx = -dr / l, nr = dx / l, sg = 1, o = this.n, R = Math.max(r0, r1, 1e-4); for (let s = 0; s <= seg; s++) { const a = a0 + (a1 - a0) * s / seg, y = Math.cos(a), z = Math.sin(a), u = s / seg * Math.max(1, Math.round(TAU * R * c)); this.v(x0, y * r0, z * r0, nx, y * nr, z * nr, u, L * c); this.v(x1, y * r1, z * r1, nx, y * nr, z * nr, u, (L + l) * c); } for (let s = 0; s < seg; s++) { const i = o + s * 2; this.q4(i, i + 2, i + 3, i + 1); } L += l; } return this; }
  // 任意軸圓柱
  cyl(a, b, r0, r1 = r0, seg = 12, caps = true) { const d = vsub(b, a), L = hyp(...d), x = vmul(d, 1 / L), up = Math.abs(x[1]) < .9 ? [0, 1, 0] : [1, 0, 0], z = vnorm(vcross(x, up)), y = vcross(z, x); this.push(basis(x, y, z, a)); this.lathe(caps ? [[0, 0], [0, r0], [L, r1], [L, 0]] : [[0, r0], [L, r1]], seg); return this.pop(); }
  sph(cx, cy, cz, rx, ry = rx, rz = rx, su = 14, sv = 10, v0 = 0, v1 = PI, fn) { const o = this.n; for (let j = 0; j <= sv; j++) { const p = v0 + (v1 - v0) * j / sv; for (let i = 0; i <= su; i++) { const t = TAU * i / su; let x = Math.sin(p) * Math.cos(t), y = Math.cos(p), z = Math.sin(p) * Math.sin(t); let k = fn ? fn(x, y, z) : 1; this.v(cx + x * rx * k, cy + y * ry * k, cz + z * rz * k, x / rx, y / ry, z / rz, i / su * TAU * rx * this.uvs, p * ry * this.uvs); } } for (let j = 0; j < sv; j++)for (let i = 0; i < su; i++) { const a = o + j * (su + 1) + i, b = a + su + 1; this.q4(a, a + 1, b + 1, b); } if (fn) this.renorm(o); return this; }
  // 以環放樣：rings=[{c:[x,y,z],pts:[[x,y,z]...]}]，pts 為環上絕對座標
  loft(rings, caps = 0, uvL) { const o = this.n, n = rings[0].length; let L = 0; rings.forEach((r, k) => { if (k) L += hyp(...vsub(r[0], rings[k - 1][0])); let P = 0; for (let i = 0; i <= n; i++) { const p = r[i % n]; if (i) P += hyp(...vsub(p, r[i - 1])); if (r.bone) this.bone(...r.bone); this.v(p[0], p[1], p[2], 0, 1, 0, P * this.uvs, L * this.uvs); } }); for (let k = 0; k < rings.length - 1; k++)for (let i = 0; i < n; i++) { const a = o + k * (n + 1) + i, b = a + n + 1; this.q4(a, a + 1, b + 1, b); } this.renorm(o, n + 1, rings.length); for (const e of [caps & 1 ? 0 : -1, caps & 2 ? rings.length - 1 : -1]) { if (e < 0) continue; const r = rings[e]; if (r.bone) this.bone(...r.bone); const c = [0, 0, 0]; r.forEach(p => { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; }); const nn = vmul(vnorm(vcross(vsub(r[1], r[0]), vsub(r[2], r[1]))), e ? 1 : -1), ci = this.v(c[0], c[1], c[2], ...nn, 0, 0), b = this.n; r.forEach(p => this.v(p[0], p[1], p[2], ...nn, (p[0] - c[0]) * this.uvs, (p[2] - c[2] + p[1] - c[1]) * this.uvs)); for (let i = 0; i < n; i++)e ? this.tri(ci, b + i, b + (i + 1) % n) : this.tri(ci, b + (i + 1) % n, b + i); } return this; }
  // 重新計算平滑法線（網格狀）
  renorm(o, w, h) { const f = this.f, N = new Float32Array((this.n - o) * 3); for (let t = this.ni - 3; t >= 0; t -= 3) { const a = this.idx[t], b = this.idx[t + 1], c = this.idx[t + 2]; if (a < o) break; const A = a * 9, B = b * 9, C = c * 9; const ux = f[B] - f[A], uy = f[B + 1] - f[A + 1], uz = f[B + 2] - f[A + 2], vx = f[C] - f[A], vy = f[C + 1] - f[A + 1], vz = f[C + 2] - f[A + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const k of [a, b, c]) { const j = (k - o) * 3; N[j] += nx; N[j + 1] += ny; N[j + 2] += nz; } } if (w) for (let k = 0; k < h; k++) { const a = k * w * 3, b = (k * w + w - 1) * 3; for (let j = 0; j < 3; j++) { const s = N[a + j] + N[b + j]; N[a + j] = N[b + j] = s; } } for (let i = 0; i < N.length / 3; i++) { const l = 127 / (hyp(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1), k = (o + i) * STRIDE + 12; this.i8[k] = N[i * 3] * l; this.i8[k + 1] = N[i * 3 + 1] * l; this.i8[k + 2] = N[i * 3 + 2] * l; } }
  // 圓管沿路徑
  tube(path, r, seg = 8, caps = 3) { const R = path.map((p, i) => { const a = path[Math.max(i - 1, 0)], b = path[Math.min(i + 1, path.length - 1)], x = vnorm(vsub(b, a)), up = Math.abs(x[2]) < .9 ? [0, 0, 1] : [0, 1, 0], y = vnorm(vcross(up, x)), z = vcross(x, y), rr = typeof r === 'function' ? r(i / (path.length - 1)) : r; const o = []; for (let s = 0; s < seg; s++) { const t = TAU * s / seg, c = Math.cos(t) * rr, d = Math.sin(t) * rr; o.push([p[0] + y[0] * c + z[0] * d, p[1] + y[1] * c + z[1] * d, p[2] + y[2] * c + z[2] * d]); } return o; }); return this.loft(R, caps); }
  append(o, m) { const b = this.n, f = o.f; while ((this.n + o.n) * 9 > this.f.length) { const g = new Float32Array(this.f.length * 2); g.set(this.f); this.f = g; this.u = new Uint8Array(g.buffer); this.i8 = new Int8Array(g.buffer); } this.f.set(f.subarray(0, o.n * 9), b * 9); this.n += o.n; for (let i = 0; i < o.ni; i += 3)this.tri(o.idx[i] + b, o.idx[i + 1] + b, o.idx[i + 2] + b); if (m) for (let i = b; i < this.n; i++) { const k = i * 9, p = M4.pt(m, this.f[k], this.f[k + 1], this.f[k + 2]); this.f[k] = p[0]; this.f[k + 1] = p[1]; this.f[k + 2] = p[2]; const q = k * 4 + 12, n = vnorm(M4.dir(m, this.i8[q], this.i8[q + 1], this.i8[q + 2])); this.i8[q] = n[0] * 127; this.i8[q + 1] = n[1] * 127; this.i8[q + 2] = n[2] * 127; } return this; }
  bounds() { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < this.n; i++)for (let j = 0; j < 3; j++) { const v = this.f[i * 9 + j]; if (v < a[j]) a[j] = v; if (v > b[j]) b[j] = v; } return [a, b]; }
}
function earcut(p) { const n = p.length, V = [...Array(n).keys()], out = []; const ar = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]); let g = 0; while (V.length > 3 && g++ < 2000) { let ok = false; for (let i = 0; i < V.length; i++) { const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (ar(a, b, c) <= 1e-12) continue; let inn = false; for (const k of V) { if (k === a || k === b || k === c) continue; if (ar(a, b, k) >= -1e-12 && ar(b, c, k) >= -1e-12 && ar(c, a, k) >= -1e-12) { inn = true; break; } } if (inn) continue; out.push([a, b, c]); V.splice(i, 1); ok = true; break; } if (!ok) V.splice(0, 1); } if (V.length === 3) out.push(V); return out; }

// 零件大小分級（公尺，面積開根號）
const LBA = new Float32Array(24), LBB = new Float32Array(24);
const LODS = [1.2, .8, .53, .35, .23, .15, .10, .067, .044, .030, .020, .013, .008];
// ───────────────────────── 渲染器 ─────────────────────────
const G = {
  init(canvas, q) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('此瀏覽器不支援 WebGL 2');
    this.cv = canvas; this.q = q; this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear'); this.an = gl.getExtension('EXT_texture_filter_anisotropic');
    this.P = {}; this.evao = gl.createVertexArray(); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); this.scale = 1; this.decals = []; return this;
  },
  sh(t, s) { const gl = this.gl, o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; },
  link0(vs, fs) { const gl = this.gl, p = gl.createProgram(), a = this.sh(gl.VERTEX_SHADER, vs), b = this.sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { p, a, b }; },
  fin(P) { const gl = this.gl, { p, a, b } = P; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p); throw new Error('Shader: ' + e.slice(0, 600)); } const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i), k = q.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, q.name); } return { p, u }; },
  link(vs, fs) { return this.fin(this.link0(vs, fs)); },
  src(defs) { const d = (this.q.lq ? 'LQ ' : '').concat(defs).split(' ').filter(Boolean).map(x => '#define ' + x + '\n').join(''); const ins = s => s.replace('#version 300 es\n', '#version 300 es\n' + d); return [ins(VS), ins(FS)]; },
  warm() { const W = this.W = {}; this.gl.getExtension('KHR_parallel_shader_compile'); for (const d of ['WORLD', 'DYN', 'SKIN', 'INST', 'TERRAIN', 'GRASS', 'SHADOW WORLD CUT', 'SHADOW DYN CUT', 'SHADOW SKIN CUT', 'SHADOW INST CUT', 'DYN ICON DYNAMIC_IND']) W['main' + d] = this.link0(...this.src(d)); for (const [n, f, z] of [['ao', AOFS, '0.'], ['blur', BLFS, '0.'], ['down', DSFS, '0.'], ['up', USFS, '0.'], ['comp', COMPFS, '0.'], ['fx', FXFS, '0.'], ['sky', SKYFS, '1.']]) if (this.q.ao || (n !== 'ao' && n !== 'blur')) W[n] = this.link0(FSQ.replace('UZ', z), f); W.part = this.link0(PVS, PFS); },
  take(k) { const w = this.W && this.W[k]; if (!w) return null; delete this.W[k]; return this.P[k] = this.fin(w); },
  *ready() { for (const k in this.W || {}) { this.take(k); yield; } },
  prog(defs, kind = 'main') { const k = kind + defs; return this.P[k] || this.take(k) || (this.P[k] = this.link(...this.src(defs))); },
  fsq(name, fs, z = '0.') { return this.P[name] || this.take(name) || (this.P[name] = this.link(FSQ.replace('UZ', z), fs)); },
  tex2(w, h, i, f, t, data = null, fl = this.gl.LINEAR, wrap = this.gl.CLAMP_TO_EDGE) { const gl = this.gl, x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return x; },
  fbo(c, d) { const gl = this.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; },
  // 產生所有程序材質
  *genTextures(size) {
    const gl = this.gl, lv = Math.log2(size) + 1; const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, gl.RGBA8, size, size, TXN); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (this.an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, this.an.TEXTURE_MAX_ANISOTROPY_EXT, this.q.aniso); return t; };
    this.tA = mk(); this.tN = mk(); const f = gl.createFramebuffer(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(this.evao);
    let k = 0; for (const n in TEXGEN) {
      const fs = `#version 300 es\nprecision highp float;in vec2 uv;layout(location=0) out vec4 A;layout(location=1) out vec4 B;uniform float uS;\n#define SEED ${(k * .137 % 1).toFixed(3)}\n${GLN}
void M(vec2 uv,out vec3 c,out float h,out float r,out float m){m=0.;r=1.;h=0.;${TEXGEN[n]}}
void main(){vec3 c,d;float h,r,m,hx,hy,q,w;M(uv,c,h,r,m);float e=1./uS;M(uv+vec2(e,0),d,hx,q,w);M(uv+vec2(0,e),d,hy,q,w);vec2 g=vec2(h-hx,h-hy)*uS/170.;vec3 n=normalize(vec3(g*3.,1.));A=vec4(clamp(c,0.,1.),1.);B=vec4(n.xy*.5+.5,clamp(r,0.,1.),m);}`;
      const p = this.link(FSQ.replace('UZ', '0.'), fs); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.tA, 0, TX[n]); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, this.tN, 0, TX[n]); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, size, size); gl.useProgram(p.p); gl.uniform1f(p.u.uS, size); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteProgram(p.p); k++; yield k / 40;
    }
    gl.deleteFramebuffer(f); for (const n in CANVTEX) { const im = CANVTEX[n](size); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tA); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, TX[n], size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, im.a); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tN); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, TX[n], size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, im.n); k++; yield k / 40; }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tA); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tN); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.enable(gl.DEPTH_TEST); yield 1;
  },
  // 把索引依「連續曲面的面積」由大到小分級（頂點不動），回傳 [索引, 各級累計數]
  lodIdx(b) {
    const I = b.idx, f = b.f, T = b.ni / 3, C = new Uint8Array(T), nc = LODS.length, cnt = new Int32Array(nc + 1); let s0 = 0, mx = -1, A = 0;
    const end = e => { const q = Math.sqrt(A); let c = 0; while (c < nc && q < LODS[c]) c++; for (let t = s0; t < e; t++) C[t] = c; cnt[c] += e - s0; s0 = e; A = 0; };
    for (let t = 0, k = 0; t < T; t++, k += 3) { const i = I[k], j = I[k + 1], l = I[k + 2]; if (t && i > mx && j > mx && l > mx) end(t); if (i > mx) mx = i; if (j > mx) mx = j; if (l > mx) mx = l; const a = i * 9, c = j * 9, d = l * 9, ux = f[c] - f[a], uy = f[c + 1] - f[a + 1], uz = f[c + 2] - f[a + 2], vx = f[d] - f[a], vy = f[d + 1] - f[a + 1], vz = f[d + 2] - f[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; A += Math.sqrt(X * X + Y * Y + Z * Z) / 2; } end(T);
    const L = new Int32Array(nc + 1), o = new Int32Array(nc + 1); let n = 0; for (let c = 0; c <= nc; c++) { o[c] = n * 3; n += cnt[c]; L[c] = n * 3; } const S = b.n < 65536, O = S ? new Uint16Array(b.ni) : new Uint32Array(b.ni), mp = b.world ? new Uint32Array(T) : null; for (let t = 0, k = 0; t < T; t++, k += 3) { const c = C[t], q = o[c]; O[q] = I[k]; O[q + 1] = I[k + 1]; O[q + 2] = I[k + 2]; o[c] = q + 3; if (mp) mp[t] = q; } return [O, L, mp];
  },
  // 原本的索引範圍 [i0, n] 重新排序後落在哪些區段
  runs(m, i0, n) { if (!m.mp) return [[i0, n]]; const q = [...m.mp.subarray(i0 / 3, (i0 + n) / 3)].sort((a, b) => a - b), R = []; for (const k of q) { const e = R[R.length - 1]; if (e && e[0] + e[1] === k) e[1] += 3; else R.push([k, 3]); } return R; },
  // 從網格中移除這些區段（碎掉的玻璃、打開的箱門）
  hide(m, R) { const gl = this.gl, A = m.it === gl.UNSIGNED_SHORT ? Uint16Array : Uint32Array; gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bufs[1]); for (const [o, n] of R) gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, o * A.BYTES_PER_ELEMENT, new A(n)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); },
  // 小於 s 公尺的零件不畫：回傳要畫的索引數
  lod(m, s) { const L = m.L; if (!L || s < LODS[LODS.length - 1]) return m.n; let c = 0; while (c < LODS.length && LODS[c] > s) c++; return L[c]; },
  mesh(b, inst, usage) {
    const LI = !inst && !usage && b.ni > 900 ? this.lodIdx(b) : null, ix = LI ? LI[0] : b.n < 65536 ? Uint16Array.from(b.idx.subarray(0, b.ni)) : b.idx.subarray(0, b.ni);
    const gl = this.gl, m = { n: b.ni, L: LI && LI[1], mp: LI && LI[2], it: ix.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, vao: gl.createVertexArray(), bufs: [] }; gl.bindVertexArray(m.vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b.f.subarray(0, b.n * 9), usage || gl.STATIC_DRAW); this.attr(); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); m.bufs.push(vb, ib); m.vb = vb;
    if (inst) { const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(6, 1); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(7, 1); m.ib = nb; m.bufs.push(nb); m.cnt = inst.length / 8; } gl.bindVertexArray(null); const B = b.bounds(); m.bb = B; m.ctr = vmul(vadd(B[0], B[1]), .5); m.rad = hyp(...vsub(B[1], B[0])) / 2; return m;
  },
  attr() { const gl = this.gl; const A = (i, n, t, nm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, nm, STRIDE, o); }; A(0, 3, gl.FLOAT, false, 0); A(1, 4, gl.BYTE, true, 12); A(2, 2, gl.FLOAT, false, 16); A(3, 4, gl.UNSIGNED_BYTE, true, 24); A(4, 4, gl.UNSIGNED_BYTE, false, 28); A(5, 4, gl.UNSIGNED_BYTE, false, 32); },
  free(m) { if (!m) return; const gl = this.gl; gl.deleteVertexArray(m.vao); m.bufs.forEach(b => gl.deleteBuffer(b)); },
  resize(w, h) {
    const gl = this.gl; w = Math.max(8, w | 0); h = Math.max(8, h | 0); if (this.w === w && this.h === h) return; (this.rt || []).forEach(t => gl.deleteTexture(t)); (this.fb || []).forEach(t => gl.deleteFramebuffer(t)); (this.rb || []).forEach(t => gl.deleteRenderbuffer(t)); this.rt = []; this.fb = []; this.rb = []; this.w = w; this.h = h;
    const HF = this.hdr ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]; const C = (w, h, f = HF) => { const t = this.tex2(Math.max(1, w | 0), Math.max(1, h | 0), ...f); this.rt.push(t); return t; }, F = (c, d) => { const f = this.fbo(c, d); this.fb.push(f); return f; };
    this.cT = C(w, h); this.dT = this.tex2(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.NEAREST); this.rt.push(this.dT); this.fM = F(this.cT, this.dT); this.fS = null;
    if (this.q.msaa > 1) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); this.fb.push(f); const s = Math.min(this.q.msaa, gl.getParameter(gl.MAX_SAMPLES)); const rb = (fmt, at) => { const r = gl.createRenderbuffer(); this.rb.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); }; rb(HF[0], gl.COLOR_ATTACHMENT0); rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) this.fS = f; }
    const R8 = [gl.RG8, gl.RG, gl.UNSIGNED_BYTE]; this.aw = w >> 1; this.ah = h >> 1; this.aoA = C(this.aw, this.ah, R8); this.aoB = C(this.aw, this.ah, R8); this.fAA = F(this.aoA); this.fAB = F(this.aoB);
    this.bl = []; let bw = w >> 1, bh = h >> 1; for (let i = 0; i < 5; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); const a = C(bw, bh), b = C(bw, bh); this.bl.push({ w: bw, h: bh, a, b, fa: F(a), fb: F(b) }); }
    this.lT = C(w, h, [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]); this.fL = F(this.lT);
  },
  initShadow(sz) { const gl = this.gl; this.ssz = sz; this.sT = []; this.sF = []; for (let i = 0; i < 2; i++) { const t = this.tex2(sz, sz, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); this.sT.push(t); const f = this.fbo(null, t); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); this.sF.push(f); } this.sM = [M4.id(), M4.id()]; },
  bindTex(u, t, target = this.gl.TEXTURE_2D) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(target, t); },
  // 設定共同 uniform
  common(P, S) {
    const gl = this.gl, u = P.u, e = S.env; gl.useProgram(P.p); const f = (n, v) => u[n] !== undefined && gl.uniform1f(u[n], v), v3 = (n, v) => u[n] !== undefined && gl.uniform3fv(u[n], v), t = (n, v) => u[n] !== undefined && gl.uniform1i(u[n], v), m = (n, v) => u[n] !== undefined && gl.uniformMatrix4fv(u[n], false, v);
    m('uVP', S.vp); v3('uCam', S.cam); f('uT', S.t); v3('uSun', e.sun); v3('uSunC', e.sunC); v3('uZen', e.zen); v3('uHor', e.hor); v3('uGnd', e.gnd); f('uWet', e.wet || 0); f('uFog', e.fog); f('uMap', S.map || 400); f('uAmb', e.amb); f('uIndoor', S.indoor || 0); m('uSM0', this.sM[0]); m('uSM1', this.sM[1]); f('uSTex', this.ssz); f('uGlass', 0); f('uExpo', e.expo);
    t('uTA', 0); t('uTN', 1); t('uS0', 2); t('uS1', 3); t('uCov', 4); t('uVol', 5); t('uSplat', 6); t('uHgt', 7); if (u.uVolS !== undefined) gl.uniform4fv(u.uVolS, S.volS || [0, 1, 0, 0]);
    const L = S.lights || []; t('uLNum', Math.min(6, L.length)); if (u.uLP !== undefined) { const a = LBA, b = LBB, n = Math.min(6, L.length); for (let i = 0; i < n; i++) { const l = L[i], k = i * 4; a[k] = l.p[0]; a[k + 1] = l.p[1]; a[k + 2] = l.p[2]; a[k + 3] = l.r; b[k] = l.c[0]; b[k + 1] = l.c[1]; b[k + 2] = l.c[2]; } if (n) { gl.uniform4fv(u.uLP, a); gl.uniform4fv(u.uLC, b); } }
    const sp = S.spot; if (u.uSpP !== undefined) { gl.uniform4fv(u.uSpP, sp ? [...sp.p, 0] : [0, 0, 0, 0]); gl.uniform4fv(u.uSpD, sp ? [...sp.d, sp.cos] : [0, 0, 1, 1]); gl.uniform3fv(u.uSpC, sp ? sp.c : [0, 0, 0]); }
    if (u.uTL !== undefined && S.tl) { gl.uniform4fv(u.uTL, S.tl); v3('uTint', S.tint); } f('uHN', S.hn || 100); f('uWat', S.water === undefined || S.water === null ? -999 : S.water); f('uGR', this.q.grassR); f('uGN', this.q.grassN);
  },
  draw(m, k = m.n) { if (!k) return; const gl = this.gl; gl.bindVertexArray(m.vao); if (m.cnt !== undefined) { if (!m.cnt) return; gl.drawElementsInstanced(gl.TRIANGLES, k, m.it, 0, m.cnt); this.tri += k / 3 * m.cnt; } else { gl.drawElements(gl.TRIANGLES, k, m.it, 0); this.tri += k / 3; } this.dc++; },
  frustum(vp) { const p = []; for (const [s, i] of [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2]]) { const a = vp[3] + s * vp[i], b = vp[7] + s * vp[4 + i], c = vp[11] + s * vp[8 + i], d = vp[15] + s * vp[12 + i], l = hyp(a, b, c); p.push([a / l, b / l, c / l, d / l]); } return p; },
  vis: (F, c, r) => { for (const p of F) if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; return true; },
  /* S: {env,cam,fwd,rt,up,fov,t,map, world:[mesh], inst:[mesh], terrain:[mesh], glass:[mesh], dyn:[{m,mat}], skin:[{m,bones,ctr}], view:[{m,mat}], vfov, parts, lights, spot, post} */
  scene(S, fb, W, H, main) {
    const gl = this.gl;
    // 主場景
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H); gl.clearDepth(1); gl.depthRange(0, 1); gl.clear(gl.DEPTH_BUFFER_BIT); if (main) this.viewm(S); gl.enable(gl.CULL_FACE); gl.depthRange(.06, 1); const F = this.frustum(S.vp), c = S.cam; const fz = Math.max(1, hyp(S.vp[1], S.vp[5], S.vp[9]) / 1.7), far = (m, d) => hyp(m.ctr[0] - S.cam[0], m.ctr[2] - S.cam[2]) - m.rad < d * fz;
    // px：距離 1 公尺處，小於此尺寸的零件不到約一個像素
    const px = (this.q.px || 1.2) * 2 / (H * hyp(S.vp[1], S.vp[5], S.vp[9])), dist = (x, r) => Math.max(0, Math.sqrt((x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2 + (x[2] - c[2]) ** 2) - r);
    let P = this.prog('WORLD'); this.common(P, S); gl.disable(gl.CULL_FACE); const V = this.near(S.world, F, c, m => !m.maxd || far(m, m.maxd)); for (const m of V) this.draw(m, this.lod(m, m.dd * px));
    P = this.prog('DYN'); this.common(P, S); for (const d of S.dyn) { const b = this.ball(d); if (!this.vis(F, b, b[3])) continue; const D = dist(b, b[3]); if (b[3] * 2 < D * px) continue; gl.uniformMatrix4fv(P.u.uModel, false, d.mat); this.draw(d.m, this.lod(d.m, D * px / b[4])); }
    if (S.skin.length) { P = this.prog('SKIN'); this.common(P, S); for (const d of S.skin) if (this.vis(F, d.ctr, 1.4)) { gl.uniformMatrix4fv(P.u.uBones, false, d.bones); this.draw(d.m, this.lod(d.m, dist(d.ctr, 1.1) * px)); } }
    if (S.inst.length) { P = this.prog('INST'); this.common(P, S); for (const m of S.inst) if (this.vis(F, m.ictr, m.irad)) this.draw(m); }
    if (S.terrain) { P = this.prog('TERRAIN'); this.common(P, S); gl.enable(gl.CULL_FACE); for (const m of this.near(S.terrain, F, c)) m.T ? this.drawT(m, m.E[3] < m.dd * px * 1.5 ? 3 : m.E[2] < m.dd * px * 1.5 ? 2 : m.E[1] < m.dd * px * 1.5 ? 1 : 0) : this.draw(m); gl.disable(gl.CULL_FACE); }
    if (S.grass && this.q.grassN) { const B = this.gbox(S); if (B) { P = this.prog('GRASS'); this.common(P, S); gl.uniform3f(P.u.uGB, B[0], B[1], B[2]); S.grass.cnt = B[2] * B[3]; this.draw(S.grass); } }
    if (S.decal && S.decal.n) { P = this.prog('WORLD'); this.common(P, S); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -6); this.draw(S.decal); gl.disable(gl.POLYGON_OFFSET_FILL); }
    // 天空
    P = this.fsq('sky', SKYFS, '1.'); gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uIVP, false, M4.inv(S.vp)); gl.uniform3fv(P.u.uCam, S.cam); gl.uniform1f(P.u.uT, S.t); gl.uniform1f(P.u.uCloud, S.env.cloud); gl.uniform1f(P.u.uNight, S.env.night ? 1 : 0); for (const [k, v] of [['uSun', 'sun'], ['uSunC', 'sunC'], ['uZen', 'zen'], ['uHor', 'hor'], ['uGnd', 'gnd']]) gl.uniform3fv(P.u[k], S.env[v]); gl.depthFunc(gl.LEQUAL); gl.depthRange(1, 1); gl.depthMask(false); gl.bindVertexArray(this.evao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthRange(.06, 1); gl.depthFunc(gl.LESS);
    // 玻璃與粒子
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); if (S.glass && S.glass.length) { P = this.prog('WORLD'); this.common(P, S); gl.uniform1f(P.u.uGlass, 1); for (const m of S.glass) if (this.vis(F, m.ctr, m.rad)) this.draw(m); }
    if (S.parts && S.parts.n) { const q = S.parts; if (!this.pv) { this.pv = gl.createVertexArray(); gl.bindVertexArray(this.pv); this.pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, q.data.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); } } gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, q.data.subarray(0, q.n * 12)); P = this.P.part || this.take('part') || (this.P.part = this.link(PVS, PFS)); gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, S.vp); gl.uniform3fv(P.u.uRt, S.rt); gl.uniform3fv(P.u.uUp, S.up); gl.uniform3fv(P.u.uLit, vadd(vmul(S.env.sunC, .12), vmul(vlerp(S.env.hor, S.env.zen, .4), .9))); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, q.n); } gl.disable(gl.BLEND); gl.depthMask(true);
  },
  // 第一人稱模型：最先畫，擋住的場景像素就不必計算
  viewm(S) { const gl = this.gl; if (S.view && S.view.length) { gl.depthRange(0, .05); let P; const asp = this.w / this.h, view = S.viewM, vp = S.vp, sp0 = S.spot; S.spot = null; S.vp = M4.mul(M4.persp(S.vfov, asp, .015, 10), view); P = this.prog('DYN'); this.common(P, S); gl.disable(gl.CULL_FACE); for (const d of S.view) { if (d.bones || d.m.hp) continue; gl.uniformMatrix4fv(P.u.uModel, false, d.mat); gl.uniform1f(P.u.uGlass, 0); this.draw(d.m); } if (S.view.some(d => d.bones)) { P = this.prog('SKIN'); this.common(P, S); gl.disable(gl.CULL_FACE); for (const d of S.view) if (d.bones) { gl.uniformMatrix4fv(P.u.uBones, false, d.bones); gl.uniform1f(P.u.uGlass, 0); this.draw(d.m); } } gl.depthRange(0, 1); S.vp = vp; S.spot = sp0; } },
  // 可見清單，由近到遠
  near(L, F, c, ok) { const V = []; for (const m of L) { if (!this.vis(F, m.ctr, m.rad) || (ok && !ok(m))) continue; const a = m.bb, x = Math.max(a[0][0] - c[0], 0, c[0] - a[1][0]), y = Math.max(a[0][1] - c[1], 0, c[1] - a[1][1]), z = Math.max(a[0][2] - c[2], 0, c[2] - a[1][2]); m.dd = Math.sqrt(x * x + y * y + z * z); V.push(m); } return V.sort((a, b) => a.dd - b.dd); },
  // 物件的世界包圍球 [x,y,z,半徑,縮放]
  ball(d) { if (d.B) return d.B; const M = d.mat, c = d.m.ctr, s = Math.sqrt(M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) || 1; return d.B = [M[0] * c[0] + M[4] * c[1] + M[8] * c[2] + M[12], M[1] * c[0] + M[5] * c[1] + M[9] * c[2] + M[13], M[2] * c[0] + M[6] * c[1] + M[10] * c[2] + M[14], d.m.rad * s, s]; },
  // 地形：遠處改用 4 公尺、8 公尺的粗網格（四周加裙邊補縫）
  drawT(m, l) { const gl = this.gl, t = m.T[l]; gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, t[1], m.it, t[0]); this.dc++; this.tri += t[1] / 3; },
  // 草地：格網中落在視野扇形內的矩形 [i0, j0, 寬, 高]
  gbox(S) {
    const n = this.q.grassN, R = this.q.grassR, st = 2 * R / n, c = S.cam, f = S.fwd, ty = Math.tan(S.fov / 2), tx = ty * this.w / this.h; let x0 = 0, x1 = 0, z0 = 0, z1 = 0; const fl = hyp(f[0], f[2]); let full = fl < .15, am = 0; const fa = Math.atan2(f[2], f[0]);
    if (!full) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = f[0] + S.rt[0] * tx * i + S.up[0] * ty * j, z = f[2] + S.rt[2] * tx * i + S.up[2] * ty * j; if (x * f[0] + z * f[2] < .08 * fl) { full = true; break; } let a = Math.atan2(z, x) - fa; a = Math.abs(a - TAU * Math.round(a / TAU)); am = Math.max(am, a); } if (full) return [0, 0, n, n];
    am += .05; for (let k = -8; k <= 8; k++) { const a = fa + am * k / 8, x = Math.cos(a) * R * 1.03, z = Math.sin(a) * R * 1.03; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const q = (v, e) => clamp(Math.floor((v + e) / st + n / 2), 0, n), e = .8 + st * 1.7, i0 = q(x0, -e), j0 = q(z0, -e), i1 = Math.min(n, q(x1, e) + 1), j1 = Math.min(n, q(z1, e) + 1); return i1 > i0 && j1 > j0 ? [i0, j0, i1 - i0, j1 - j0] : null;
  },
  render(S) {
    const gl = this.gl, W = this.w, H = this.h, asp = W / H; this.dc = 0; this.tri = 0; const tanv = Math.tan(S.fov / 2); const view = M4.inv(basis(S.rt, S.up, vmul(S.fwd, -1), S.cam)); const pr = M4.persp(S.fov, asp, .12, 1400); S.vp = M4.mul(pr, view); S.viewM = view; for (const d of S.dyn) d.B = null;
    for (const [i, t, k] of [[0, this.tA, gl.TEXTURE_2D_ARRAY], [1, this.tN, gl.TEXTURE_2D_ARRAY], [4, S.cov, gl.TEXTURE_2D], [5, S.vol, gl.TEXTURE_3D], [6, S.splat, gl.TEXTURE_2D], [7, S.hgt, gl.TEXTURE_2D]]) this.bindTex(i, t || null, k);
    // 陰影
    this.fr = (this.fr || 0) + 1; gl.colorMask(false, false, false, false); gl.disable(gl.BLEND); this.bindTex(2, null); this.bindTex(3, null);
    for (let i = 0; i < 2; i++) {
      if (!S.fresh && (i ? this.fr % (this.q.shF || 6) !== 1 : this.q.shN && this.fr % 2)) continue; const R = i ? this.q.shR1 : this.q.shR0, D = 260; const L = S.env.sun, z = L, x = vnorm(vcross(Math.abs(L[1]) > .99 ? [1, 0, 0] : [0, 1, 0], z)), y = vcross(z, x); let c = vadd(S.cam, vmul([S.fwd[0], 0, S.fwd[2]], R * .55)); const tx = 2 * R / this.ssz; const a = Math.round(vdot(c, x) / tx) * tx, b = Math.round(vdot(c, y) / tx) * tx, d = Math.round(vdot(c, z)); c = vadd(vadd(vmul(x, a), vmul(y, b)), vmul(z, d)); const lv = M4.inv(basis(x, y, z, vadd(c, vmul(z, D)))); const lp = M4.ortho(R, R, 1, D * 2); const vp = M4.mul(lp, lv); this.sM[i] = vp; const F = this.frustum(vp);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sF[i]); gl.viewport(0, 0, this.ssz, this.ssz); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.disable(gl.CULL_FACE); const s2 = { ...S, vp };
      let P = this.prog('SHADOW WORLD CUT'); this.common(P, s2); const sm = tx * 1.5; for (const m of S.world) if (!m.maxd && this.vis(F, m.ctr, m.rad)) this.draw(m, this.lod(m, sm)); if (S.terrain && i) for (const m of S.terrain) if (this.vis(F, m.ctr, m.rad)) m.T ? this.drawT(m, 0) : this.draw(m);
      P = this.prog('SHADOW INST CUT'); this.common(P, s2); for (const m of S.inst) if (m.cast !== 0 && this.vis(F, m.ictr, m.irad) && (i || !m.far)) this.draw(m);
      P = this.prog('SHADOW DYN CUT'); this.common(P, s2); for (const d of S.dyn) { const b = this.ball(d); if (b[3] < (i ? .3 : .03) || !this.vis(F, b, b[3])) continue; gl.uniformMatrix4fv(P.u.uModel, false, d.mat); this.draw(d.m, this.lod(d.m, sm / b[4])); } if (S.skin.length) { P = this.prog('SHADOW SKIN CUT'); this.common(P, s2); for (const d of S.skin) if (!d.self && this.vis(F, d.ctr, 1.5)) { gl.uniformMatrix4fv(P.u.uBones, false, d.bones); this.draw(d.m, this.lod(d.m, sm)); } } gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.colorMask(true, true, true, true); this.bindTex(2, this.sT[0]); this.bindTex(3, this.sT[1]);
    // 瞄準鏡畫中畫：鏡內另以高倍率渲染到小型緩衝區
    const lens = S.lens && S.lens.k > .01 ? S.lens : null; if (lens) { const Z = clamp(Math.ceil(lens.r * 2 * H * 1.25 / 32) * 32, 128, 896); if (!this.zN || this.zN !== Z) { if (this.zN) { gl.deleteTexture(this.zT); gl.deleteRenderbuffer(this.zD); gl.deleteFramebuffer(this.zF); } this.zN = Z; gl.activeTexture(gl.TEXTURE12); this.zT = this.tex2(Z, Z, ...(this.hdr ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE])); this.zF = this.fbo(this.zT); this.zD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.zD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, Z, Z); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.zD); } gl.enable(gl.DEPTH_TEST); this.scene({ ...S, fov: lens.fov, vp: M4.mul(M4.persp(lens.fov, 1, .12, 1400), view) }, this.zF, Z, Z); gl.depthRange(0, 1); }
    this.scene(S, this.fS || this.fM, W, H, 1); gl.depthRange(0, 1); let P;
    if (this.fS) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fM); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.DEPTH_BUFFER_BIT, gl.NEAREST); }
    // 後處理
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.evao); const Q = (p, f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(p.p); }, T = (p, n, u, t) => { this.bindTex(u, t); gl.uniform1i(p.u[n], u); }, go = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.q.ao) { P = this.fsq('ao', AOFS); Q(P, this.fAA, this.aw, this.ah); T(P, 'uD', 8, this.dT); const n = .12, f = 1400; const A = (f + n) / (n - f), B = 2 * f * n / (n - f); gl.uniform4f(P.u.uPr, tanv * asp, tanv, A, B); gl.uniform2f(P.u.uPx, 1 / W, 1 / H); this.aoFix = 1; go(); P = this.fsq('blur', BLFS); Q(P, this.fAB, this.aw, this.ah); T(P, 'uA', 8, this.aoA); gl.uniform2f(P.u.uDr, 1 / this.aw, 0); go(); Q(P, this.fAA, this.aw, this.ah); T(P, 'uA', 8, this.aoB); gl.uniform2f(P.u.uDr, 0, 1 / this.ah); go(); }
    P = this.fsq('down', DSFS); let src = this.cT, sw = W, sh = H; this.bl.forEach((b, i) => { Q(P, b.fa, b.w, b.h); T(P, 'uA', 8, src); gl.uniform2f(P.u.uPx, 1 / sw, 1 / sh); gl.uniform1f(P.u.uTh, i ? 0 : .9 / S.expo); go(); src = b.a; sw = b.w; sh = b.h; }); P = this.fsq('up', USFS); let prev = this.bl[4].a, pw = this.bl[4]; for (let i = 3; i >= 0; i--) { const b = this.bl[i]; Q(P, b.fb, b.w, b.h); T(P, 'uA', 8, prev); T(P, 'uB', 9, b.a); gl.uniform2f(P.u.uPx, 1 / pw.w, 1 / pw.h); go(); prev = b.b; pw = b; }
    P = this.fsq('comp', COMPFS); Q(P, this.fL, W, H); T(P, 'uA', 8, this.cT); T(P, 'uAO', 9, this.aoA); T(P, 'uBl', 10, prev); const p = S.post || {}; const f1 = (n, v) => P.u[n] !== undefined && gl.uniform1f(P.u[n], v || 0); f1('uExpo', S.expo); f1('uT', S.t); f1('uNV', p.nv); f1('uPain', p.pain); f1('uTun', p.tun); f1('uBlur', p.blur); f1('uDark', p.dark); f1('uAsp', H / W); f1('uHit', p.hit); f1('uUseAO', this.q.ao ? 1 : 0); gl.uniform4fv(P.u.uLens, lens ? [lens.x, lens.y, lens.r, lens.k] : [0, 0, 1, 0]); gl.uniform2fv(P.u.uLOf, lens ? lens.o : [0, 0]); T(P, 'uScp', 11, lens ? this.zT : this.cT); f1('uSat', p.sat === undefined ? .9 : p.sat); go();
    P = this.fsq('fx', FXFS); Q(P, null, this.cv.width, this.cv.height); T(P, 'uA', 8, this.lT); gl.uniform2f(P.u.uPx, 1 / W, 1 / H); gl.uniform1f(P.u.uSharp, .35); go(); gl.enable(gl.DEPTH_TEST);
  },
  // 圖示／預覽：把物件渲染到主畫布後複製到 2D 畫布
  shot(list, w, h, o = {}) {
    const gl = this.gl, c = this.cv; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthRange(0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; const R = o.rot || M4.id();
    list.forEach(d => { const [p, q] = d.m.bb; const M = M4.mul(R, d.mat || M4.id()); for (let i = 0; i < 8; i++) { const v = M4.pt(M, i & 1 ? q[0] : p[0], i & 2 ? q[1] : p[1], i & 4 ? q[2] : p[2]); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], v[k]); b[k] = Math.max(b[k], v[k]); } } }); const ct = o.ctr || vmul(vadd(a, b), .5); const sx = (b[0] - a[0]) / 2, sy = (b[1] - a[1]) / 2, rad = o.rad || Math.max(sy, sx * h / w) * 1.1 || .01; const D = rad * 12; const vp = M4.chain(M4.persp(2 * Math.atan(rad / D), w / h, D * .3, D * 3), M4.t(-ct[0] + (o.ox || 0), -ct[1], -ct[2] - D));
    const env = { sun: vnorm([-.45, .75, .6]), sunC: [5.2, 5, 4.7], zen: [.75, .85, 1.0], hor: [1.25, 1.2, 1.15], gnd: [.30, .29, .28], amb: 1.1, fog: 0, expo: .78 }; for (const [i, t] of [[0, this.tA], [1, this.tN]]) this.bindTex(i, t, gl.TEXTURE_2D_ARRAY); this.bindTex(2, null); this.bindTex(3, null); this.bindTex(4, null); this.bindTex(5, null, gl.TEXTURE_3D); this.sM[0] = M4.t(9, 9, 9); this.sM[1] = M4.t(9, 9, 9); this.bindTex(2, this.sT[0]); this.bindTex(3, this.sT[1]); const P = this.prog('DYN ICON DYNAMIC_IND'); this.common(P, { env, vp, cam: [ct[0] - rad * .5, ct[1] + rad * 1.2, ct[2] + D], t: 0, map: 1 }); this.dc = this.tri = 0; list.forEach(d => { gl.uniformMatrix4fv(P.u.uModel, false, M4.mul(R, d.mat || M4.id())); this.draw(d.m); });
  },
};
const QUAL = {
  low: { name: '低', tex: 512, aniso: 2, msaa: 0, ao: 0, sh: 1024, shR0: 16, shR1: 70, grassR: 15, grassN: 44, res: .62, leaf: .5, lq: 1, px: 1.6, shN: 1, shF: 10 },
  mid: { name: '中', tex: 512, aniso: 4, msaa: 0, ao: 1, sh: 2048, shR0: 16, shR1: 90, grassR: 24, grassN: 84, res: .8, leaf: .75, px: 1.35, shN: 1, shF: 8 },
  high: { name: '高', tex: 1024, aniso: 8, msaa: 0, ao: 1, sh: 2048, shR0: 15, shR1: 100, grassR: 34, grassN: 150, res: 1, leaf: 1, px: 1.1 },
  ultra: { name: '極致', tex: 1024, aniso: 16, msaa: 4, ao: 1, sh: 4096, shR0: 20, shR1: 130, grassR: 46, grassN: 220, res: 1.25, leaf: 1, px: .8 },
};
