// A small WebGL2 renderer that knows how to draw exactly two things:
// struck coins, and the engraved table they land on.

import { strike, strikeSoon } from "./faces.js";

let fonts;
const lettering = () => (fonts ||= Promise.race([document.fonts.load("700 20px Khand"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}));

export const METALS = {
  copper: { name: "Copper", core: [0.93, 0.5, 0.33], ring: [0.93, 0.5, 0.33], split: 2, tone: 0.55, pitch: 1 },
  silver: { name: "Silver", core: [0.93, 0.94, 0.92], ring: [0.93, 0.94, 0.92], split: 2, tone: 0.12, pitch: 1.22 },
  gold: { name: "Gold", core: [1.0, 0.77, 0.32], ring: [1.0, 0.77, 0.32], split: 2, tone: 0.08, pitch: 0.86 },
  bimetal: { name: "Two-metal", core: [0.92, 0.93, 0.91], ring: [1.0, 0.74, 0.34], split: 0.7, tone: 0.1, pitch: 1.1 },
  aged: { name: "Old copper", core: [0.62, 0.38, 0.27], ring: [0.62, 0.38, 0.27], split: 2, tone: 1.6, pitch: 0.92 },
};

const COIN_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 k;
uniform mat4 uVP; uniform mat3 uR; uniform vec3 uPos; uniform float uS;
out vec3 vW; out vec3 vL; out vec3 vN; out vec3 vK;
void main(){ vL=p; vK=k; vN=n; vW=uR*(p*uS)+uPos; gl_Position=uVP*vec4(vW,1.); }`;

const COIN_FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vL; in vec3 vN; in vec3 vK; out vec4 o;
uniform sampler2D uA; uniform sampler2D uB; uniform mat3 uR; uniform vec3 uCam; uniform vec3 uLight;
uniform vec3 uCore; uniform vec3 uRing; uniform float uSplit; uniform float uTone; uniform vec3 uTable; uniform float uGlow;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec3 room(vec3 r, vec3 l){
  float up=r.y;
  vec3 c=mix(uTable*.32, vec3(.5,.54,.53), smoothstep(-.25,.35,up));
  c=mix(c, vec3(.17,.19,.19), smoothstep(.18,.5,up)*(1.-smoothstep(.5,.86,up)));
  float box=smoothstep(.55,.98,dot(r,l));
  c+=vec3(.4,.39,.36)*box;
  vec3 l2=normalize(vec3(-l.x*.9-.35,.55,.55));
  c+=vec3(.34,.42,.42)*smoothstep(.8,.97,dot(r,l2));
  c+=.12*smoothstep(.86,1.,up);
  return c;
}
void main(){
  vec3 N; float ht=1.; float deep=.5; float rad=length(vL.xz); vec3 aniso=vec3(0);
  if(vK.z>1.5){
    float a=atan(vL.z,vL.x); float s=sin(a*110.);
    vec3 tan_=vec3(-vL.z,0,vL.x);
    N=normalize(vec3(vL.x,0,vL.z)+tan_*s*.75*smoothstep(.075,.055,abs(vL.y))); deep=.5-.3*smoothstep(.2,-1.,cos(a*110.));
    rad=1.;
  } else {
    bool top=vK.z<.5;
    vec4 t= top? texture(uA,vK.xy):texture(uB,vK.xy);
    vec2 m=t.rg*2.-1.; float z=sqrt(max(.05,1.-dot(m,m)));
    N= top? vec3(m.x,z,-m.y): vec3(m.x,-z,m.y);
    ht=t.b; deep=t.a; aniso=normalize(vec3(vL.x,0,vL.z)+1e-4);
  }
  vec3 n=normalize(uR*N), v=normalize(uCam-vW), l=normalize(uLight);
  vec3 base=mix(uCore,uRing,smoothstep(uSplit-.006,uSplit+.006,rad));
  float seam=1.-smoothstep(.0,.014,abs(rad-uSplit));
  vec3 r=reflect(-v,n);
  vec3 c=base*room(r,l);
  float nv=max(dot(n,v),0.);
  c+=(base*.4+.6)*pow(1.-nv,5.)*.5;
  vec3 h=normalize(l+v);
  c+=(base*.6+.4)*pow(max(dot(n,h),0.),90.)*.5;
  if(vK.z<1.5){
    vec3 t=normalize(uR*aniso); float th=dot(t,h);
    float field=1.-smoothstep(.34,.5,ht);
    c+=base*pow(max(0.,1.-th*th),34.)*.95*field*step(.05,rad);
    c+=base*pow(max(0.,1.-dot(t,normalize(vec3(-l.x,l.y,l.z)+v))*dot(t,normalize(vec3(-l.x,l.y,l.z)+v))),40.)*.4*field;
  }
  float grain=noise(vL.xz*7.+vL.y*40.)*.5+noise(vL.xz*19.+3.)*.3+noise(vL.xz*53.)*.2;
  float rec=smoothstep(.42,.72,deep+(grain-.5)*.18);
  c*=mix(1.,.5,smoothstep(.5,.8,deep)*.85);
  vec3 green=vec3(.24,.55,.47)*(.35+.65*max(dot(n,l),0.));
  c=mix(c,green,clamp(uTone*(rec*.55+max(0.,grain-.62)*1.5)*step(.3,uTone),0.,.85));
  c*=1.-seam*.55;
  c*=mix(.62,1.,smoothstep(-.1,.5,vW.y+.35+n.y*.5));
  c+=base*uGlow*.35;
  float pk=max(c.r,max(c.g,c.b)); float np=pk<.66?pk:.66+(1.-exp(-(pk-.66)*1.6))*.34; c*=np/max(pk,1e-3); c=mix(c,vec3(np),smoothstep(1.1,2.4,pk)*.45);
  o=vec4(c,1.);
}`;

const TABLE_VS = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uInv; out vec3 vA; out vec3 vB;
void main(){ vec4 a=uInv*vec4(p,-1,1), b=uInv*vec4(p,1,1); vA=a.xyz/a.w; vB=b.xyz/b.w; gl_Position=vec4(p,0,1); }`;

// The table is engine-turned: two sets of waved rings, the way a rose engine
// cuts watch dials and banknote plates. Landings push a ripple through them.
const TABLE_FS = `#version 300 es
precision highp float;
in vec3 vA; in vec3 vB; out vec4 o;
uniform vec3 uBase; uniform vec3 uLine; uniform vec3 uTint; uniform vec4 uRip[4]; uniform float uSpan; uniform float uTurn; uniform float uVig;
void main(){
  vec3 d=vB-vA; float t=-vA.y/d.y; vec2 p=(vA+d*t).xz;
  float push=0., lit=0.;
  for(int i=0;i<4;i++){ vec4 k=uRip[i]; if(k.w<=0.) continue; float r=distance(p,k.xy); float e=r-k.z;
    float q=exp(-e*e*3.)*k.w; push+=q*sin(e*7.)*.16; lit+=q; }
  float r=length(p)/uSpan, a=atan(p.y,p.x);
  float d1=(r*uSpan*3.6+ .95*sin(a*18.+uTurn)*smoothstep(.1,1.5,r) + push*5.);
  float d2=(r*uSpan*3.6+ .95*sin(a*18.-uTurn+3.14159)*smoothstep(.1,1.5,r) + push*5.);
  float fw=max(fwidth(d1),fwidth(d2)); float keep=1.-smoothstep(.35,.9,fw);
  float ln=max(1.-smoothstep(.022,.022+fw*1.3,abs(fract(d1)-.5)), 1.-smoothstep(.022,.022+fw*1.3,abs(fract(d2)-.5)));
  float amt=(.5+lit*.9)*keep*(1.-smoothstep(1.4,4.6,r)*.75);
  vec3 c=mix(uBase, uLine, clamp(ln*amt,0.,1.));
  c=mix(c,uTint,clamp(lit*.22,0.,.4));
  c*=mix(1.,.72,uVig*smoothstep(1.2,4.4,r));
  c+=uVig*.05*(1.-smoothstep(0.,1.8,r));
  o=vec4(c,1.);
}`;

const SHADE_VS = `#version 300 es
layout(location=0) in vec2 p; uniform mat4 uVP; uniform vec4 uAt; uniform vec4 uAx; out vec2 v;
void main(){ v=p; vec2 q=uAx.xy*p.x*uAt.z+uAx.zw*p.y*uAt.w; gl_Position=uVP*vec4(uAt.x+q.x,.002,uAt.y+q.y,1.); }`;
const SHADE_FS = `#version 300 es
precision mediump float; in vec2 v; out vec4 o; uniform float uK; uniform float uSoft; uniform vec3 uCol;
void main(){ float r=length(v); float a=1.-smoothstep(1.-uSoft,1.,r); o=vec4(uCol,a*uK); }`;

function begin(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return { p, u: {} };
}
function finish(gl, { p, u }) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) || "shader failed");
  const many = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < many; i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
  }
}

const THICK = 0.085; // half height
const SEG = 96;

function coinMesh() {
  const v = [];
  const idx = [];
  const add = (x, y, z, nx, ny, nz, a, b, c) => v.push(x, y, z, nx, ny, nz, a, b, c) / 9 - 1;
  for (const top of [1, 0]) {
    const y = top ? THICK : -THICK;
    const mid = add(0, y, 0, 0, top ? 1 : -1, 0, 0.5, 0.5, top ? 0 : 1);
    let prev = 0;
    for (let i = 0; i <= SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const x = Math.cos(a);
      const z = Math.sin(a);
      const at = add(x, y, z, 0, top ? 1 : -1, 0, 0.5 + x / 2, top ? 0.5 + z / 2 : 0.5 - z / 2, top ? 0 : 1);
      if (i) top ? idx.push(mid, at, prev) : idx.push(mid, prev, at);
      prev = at;
    }
  }
  let last = 0;
  for (let i = 0; i <= SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    const x = Math.cos(a);
    const z = Math.sin(a);
    const hi = add(x, THICK, z, x, 0, z, i / SEG, 1, 2);
    add(x, -THICK, z, x, 0, z, i / SEG, 0, 2);
    if (i) idx.push(last, hi, last + 1, last + 1, hi, hi + 1);
    last = hi;
  }
  return { v: new Float32Array(v), i: new Uint16Array(idx) };
}

export function invert(m) {
  // general 4x4 inverse
  const o = new Float32Array(16);
  const [a, b, c, d, e, f, g, h, i, j, k, l, n, q, r, s] = m;
  const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g;
  const G = i * q - j * n, H = i * r - k * n, I = i * s - l * n, J = j * r - k * q, K = j * s - l * q, L = k * s - l * r;
  const det = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
  o[0] = (f * L - g * K + h * J) * det; o[1] = (c * K - b * L - d * J) * det; o[2] = (q * F - r * E + s * D) * det; o[3] = (k * E - j * F - l * D) * det;
  o[4] = (g * I - e * L - h * H) * det; o[5] = (a * L - c * I + d * H) * det; o[6] = (r * C - n * F - s * B) * det; o[7] = (i * F - k * C + l * B) * det;
  o[8] = (e * K - f * I + h * G) * det; o[9] = (b * I - a * K - d * G) * det; o[10] = (n * E - q * C + s * A) * det; o[11] = (j * C - i * E - l * A) * det;
  o[12] = (f * H - e * J - g * G) * det; o[13] = (a * J - b * H + c * G) * det; o[14] = (q * B - n * D - r * A) * det; o[15] = (i * D - j * B + k * A) * det;
  return o;
}

export class Renderer {
  /** With onReady, nothing blocks: shaders and faces turn up when they are done. */
  constructor(canvas, onReady) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    // 3D faked on the processor runs at a few frames a second. The flat coin is far better there
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      throw new Error("software webgl");
    }
    this.gl = gl;
    this.canvas = canvas;
    this.faces = new Map();
    this.onReady = onReady;
    this.setup();
  }

  setup() {
    const gl = this.gl;
    this.coin = begin(gl, COIN_VS, COIN_FS);
    this.table = begin(gl, TABLE_VS, TABLE_FS);
    this.shade = begin(gl, SHADE_VS, SHADE_FS);
    const mesh = coinMesh();
    this.many = mesh.i.length;
    this.coinVao = gl.createVertexArray();
    gl.bindVertexArray(this.coinVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.v, gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.i, gl.STATIC_DRAW);
    this.quadVao = gl.createVertexArray();
    gl.bindVertexArray(this.quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.faces.clear();
    this.linked = false;
    this.async = this.onReady && gl.getExtension("KHR_parallel_shader_compile");
  }

  ready() {
    if (this.linked) return true;
    const { gl } = this;
    const all = [this.coin, this.table, this.shade];
    if (this.async && !all.every(({ p }) => gl.getProgramParameter(p, this.async.COMPLETION_STATUS_KHR))) return false;
    all.forEach((p) => finish(gl, p));
    return (this.linked = true);
  }

  face(design, custom) {
    const key = design === "custom" ? `custom|${custom.join("|")}` : design;
    if (this.faces.has(key)) return this.faces.get(key);
    const gl = this.gl;
    const size = Math.min(window.devicePixelRatio, 2) * Math.min(innerWidth, innerHeight) > 900 ? 768 : 512;
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const pair = [0, 1].map((side) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      const put = (n, bytes) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes); gl.generateMipmap(gl.TEXTURE_2D); };
      if (this.onReady) {
        put(1, new Uint8Array([128, 128, 255, 128])); // a blank, until the die comes down
        lettering().then(() => strikeSoon(design, side, custom, size)).then((bytes) => { if (gl.isTexture(t)) { put(size, bytes); this.onReady(true); } });
      } else put(size, strike(design, side, custom, size));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    });
    if (this.faces.size > 6) {
      const [old, gone] = this.faces.entries().next().value;
      gone.forEach((t) => gl.deleteTexture(t));
      this.faces.delete(old);
    }
    this.faces.set(key, pair);
    return pair;
  }

  /** scene: { vp, cam, light, coins, colors, ripples, span, turn } */
  render(s) {
    const gl = this.gl;
    if (!this.ready()) return false;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    const { table, line, tint, shadow, vignette } = s.colors;

    let u = this.table.u;
    gl.useProgram(this.table.p);
    gl.bindVertexArray(this.quadVao);
    gl.uniformMatrix4fv(u.uInv, false, invert(s.vp));
    gl.uniform3fv(u.uBase, table);
    gl.uniform3fv(u.uLine, line);
    gl.uniform3fv(u.uTint, tint);
    gl.uniform4fv(u.uRip, s.ripples);
    gl.uniform1f(u.uSpan, s.span);
    gl.uniform1f(u.uTurn, s.turn);
    gl.uniform1f(u.uVig, vignette);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    u = this.shade.u;
    gl.useProgram(this.shade.p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(u.uVP, false, s.vp);
    gl.uniform3fv(u.uCol, shadow);
    for (const c of s.coins) {
      const high = Math.max(0, c.pos[1] - THICK);
      const n = [c.rot[3], c.rot[4], c.rot[5]];
      const flat = Math.abs(n[1]);
      const len = Math.hypot(n[0], n[2]) || 1;
      const ax = n[0] / len;
      const az = n[2] / len;
      const grow = c.size * (1 + high * 0.1);
      const lx = -s.light[0] / s.light[1];
      const lz = -s.light[2] / s.light[1];
      gl.uniform4f(u.uAx, -az, ax, ax, az);
      gl.uniform4f(u.uAt, c.pos[0] + lx * high * 0.5, c.pos[2] + lz * high * 0.5, grow * 1.12 + 0.05, grow * (0.14 + 0.98 * flat) + 0.05);
      gl.uniform1f(u.uK, (0.62 / (1 + high * 0.9)) * (c.alpha ?? 1));
      gl.uniform1f(u.uSoft, Math.min(0.98, 0.22 + high * 0.35));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    u = this.coin.u;
    gl.useProgram(this.coin.p);
    gl.bindVertexArray(this.coinVao);
    gl.uniformMatrix4fv(u.uVP, false, s.vp);
    gl.uniform3fv(u.uCam, s.cam);
    gl.uniform3fv(u.uLight, s.light);
    gl.uniform3fv(u.uTable, table);
    gl.uniform1i(u.uA, 0);
    gl.uniform1i(u.uB, 1);
    for (const c of s.coins) {
      const m = METALS[c.metal] || METALS.copper;
      const [a, b] = this.face(c.design, c.custom);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b);
      gl.uniformMatrix3fv(u.uR, false, c.rot);
      gl.uniform3fv(u.uPos, c.pos);
      gl.uniform1f(u.uS, c.size);
      gl.uniform3fv(u.uCore, m.core);
      gl.uniform3fv(u.uRing, m.ring);
      gl.uniform1f(u.uSplit, m.split);
      gl.uniform1f(u.uTone, m.tone);
      gl.uniform1f(u.uGlow, c.glow || 0);
      gl.drawElements(gl.TRIANGLES, this.many, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
    return true;
  }
}

export { THICK };
