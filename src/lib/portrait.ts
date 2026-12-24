/**
 * Banknote portraits. Each animal is a small solid built from blended shapes; a ray finds its surface, and slices through
 * the solid become the engraver's lines, swelling where the light falls away. No textures, no pictures.
 */
export type Animal = 'owl' | 'heron' | 'hound'

const vertex = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p; gl_Position = vec4(p, 0.0, 1.0); }`

const fragment = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 uSize, uLook;
uniform float uAnimal, uPitch, uUv, uSnarl;
uniform vec3 uInk, uSecond, uThird, uPaper;

float ell(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.0) / length(p / (r * r)); }
float cap(vec3 p, vec3 a, vec3 b, float r, float s) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * h) - mix(r, s, h); }
float un(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float cut(float a, float b, float k) { return -un(-a, b, k); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// what: 1 body, 2 eye, 3 beak or nose
vec2 pick(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

vec2 hound(vec3 p) {
  vec3 q = p; q.x = abs(q.x);
  float d = ell(p - vec3(0.0, 0.30, -0.06), vec3(0.44, 0.42, 0.50));
  d = un(d, ell(q - vec3(0.17, 0.42, 0.24), vec3(0.17, 0.13, 0.17)), 0.13);               // brow
  d = un(d, cap(p, vec3(0.0, 0.17, 0.25), vec3(0.0, 0.03, 0.86), 0.245, 0.165), 0.18);    // muzzle
  d = un(d, ell(q - vec3(0.10, -0.08, 0.72), vec3(0.135, 0.17, 0.25)), 0.09);             // jowls
  d = un(d, cap(p, vec3(0.0, -0.15, 0.22), vec3(0.0, -0.17 - 0.05 * uSnarl, 0.70), 0.15, 0.08), 0.07);
  d = cut(d, ell(q - vec3(0.20, 0.29, 0.47), vec3(0.10, 0.075, 0.09)), 0.08);
  d = un(d, cap(p, vec3(0.0, -0.05, -0.25), vec3(0.0, -1.5, -0.45), 0.36, 0.62), 0.26);   // neck
  vec3 e = q - vec3(0.43, 0.10, -0.03);
  e.xy = rot(-0.20) * e.xy; e.xz = rot(0.35) * e.xz;
  float ear = ell(e - vec3(0.02, -0.26, 0.0), vec3(0.105, 0.52, 0.27));
  d = un(d, ear, 0.07);
  vec2 r = vec2(d, 1.0);
  r = pick(r, vec2(length(q - vec3(0.185, 0.285, 0.425)) - 0.074, 2.0));
  r = pick(r, vec2(ell(p - vec3(0.0, 0.085, 1.0), vec3(0.115, 0.082, 0.075)), 3.0));
  return r;
}
vec2 owl(vec3 p) {
  vec3 q = p; q.x = abs(q.x);
  float d = ell(p - vec3(0.0, 0.18, 0.0), vec3(0.64, 0.56, 0.52));
  d = un(d, ell(p - vec3(0.0, -1.05, -0.12), vec3(0.78, 1.02, 0.56)), 0.22);
  d = un(d, cap(q, vec3(0.32, 0.56, 0.05), vec3(0.54, 0.98, -0.04), 0.13, 0.015), 0.14);
  d = cut(d, ell(q - vec3(0.255, 0.20, 0.60), vec3(0.285, 0.285, 0.15)), 0.06);
  d = un(d, cap(q, vec3(0.03, 0.12, 0.46), vec3(0.38, 0.52, 0.40), 0.05, 0.06), 0.09);
  vec2 r = vec2(d, 1.0);
  r = pick(r, vec2(length(q - vec3(0.245, 0.19, 0.385)) - 0.150, 2.0));
  r = pick(r, vec2(cap(p, vec3(0.0, 0.10, 0.50), vec3(0.0, -0.13, 0.60), 0.075, 0.012), 3.0));
  return r;
}
vec2 heron(vec3 p) {
  vec3 q = p; q.x = abs(q.x);
  float d = ell(p - vec3(0.0, 0.46, -0.02), vec3(0.205, 0.20, 0.34));
  d = un(d, cap(p, vec3(0.0, 0.40, -0.18), vec3(0.0, 0.02, -0.40), 0.13, 0.12), 0.12);
  d = un(d, cap(p, vec3(0.0, 0.02, -0.40), vec3(0.0, -0.42, -0.12), 0.12, 0.15), 0.12);
  d = un(d, cap(p, vec3(0.0, -0.42, -0.12), vec3(0.0, -1.5, -0.28), 0.15, 0.62), 0.22);
  d = un(d, cap(p, vec3(0.0, 0.58, -0.22), vec3(0.05, 0.50, -1.0), 0.065, 0.006), 0.06);
  d = un(d, cap(p, vec3(0.0, 0.54, -0.20), vec3(-0.05, 0.36, -0.95), 0.05, 0.006), 0.06);
  vec2 r = vec2(d, 1.0);
  r = pick(r, vec2(length(q - vec3(0.150, 0.505, 0.14)) - 0.060, 2.0));
  r = pick(r, vec2(cap(p, vec3(0.0, 0.44, 0.22), vec3(0.0, 0.33, 1.42), 0.095, 0.010), 3.0));
  return r;
}
vec3 turn(vec3 p) {
  float yaw = uAnimal < 0.5 ? 0.0 : uAnimal < 1.5 ? -0.95 : -0.52;
  float keep = smoothstep(-1.1, 0.1, p.y);           // the head turns, the shoulders stay
  p.xz = rot(yaw + uLook.x * 0.42 * keep) * p.xz;
  p.yz = rot((uLook.y * 0.22 - 0.05) * keep) * p.yz;
  return p;
}
vec2 map(vec3 p) { p = turn(p); return uAnimal < 0.5 ? owl(p) : uAnimal < 1.5 ? heron(p) : hound(p); }

// Slices: planes through the solid, bent a little so the lines wrap like fur or feather.
float slice(vec3 p, float what) {
  vec3 b = turn(p);
  if (what == 3.0) return b.y * 1.3 + b.z * 0.2;
  return uAnimal < 0.5 ? length(b.xy * vec2(1.0, 0.9) - vec2(0.0, 0.12)) * 1.15 + b.z * 0.25
       : uAnimal < 1.5 ? b.y * 0.62 - b.z * 0.72 + 0.05 * sin(b.x * 9.0)
       : b.z * 0.86 - b.y * 0.46 + 0.10 * b.x * b.x + 0.012 * sin(b.y * 14.0);
}

void main() {
  float grow = max(1.0, 0.88 * uSize.y / uSize.x);      // narrow frames step back, but keep the shoulders on the bottom edge
  vec2 s = uv * vec2(uSize.x / uSize.y, 1.0) * 1.12 * grow;
  s.y += 1.12 * (grow - 1.0);
  s += uAnimal < 0.5 ? vec2(0.0, 0.02) : uAnimal < 1.5 ? vec2(0.28, -0.08) : vec2(0.10, -0.17);
  vec3 ro = vec3(s, 4.0), rd = vec3(0.0, 0.0, -1.0);
  float t = 0.0; vec2 h = vec2(1.0, 0.0); float closest = 9.0;
  for (int i = 0; i < 90; i++) { h = map(ro + rd * t); closest = min(closest, h.x); if (h.x < 0.0006 || t > 7.0) break; t += h.x * 0.75; }
  float px = 2.24 * grow / uSize.y;
  if (t > 7.0) {
    float line = smoothstep(px * 2.2, px * 1.0, closest);
    o = vec4(uInk * line, line);
    return;
  }
  vec3 p = ro + rd * t;
  vec2 e = vec2(0.0012, 0.0);
  vec3 n = normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x, map(p + e.yyx).x - map(p - e.yyx).x));
  vec3 light = normalize(vec3(-0.55, 0.75, 0.62));
  float lit = clamp(dot(n, light), 0.0, 1.0);
  float hidden = 0.0;
  for (int i = 1; i <= 5; i++) { float r = 0.05 * float(i); hidden += (r - map(p + n * r).x) / r; }
  float shade = clamp(lit * 0.92 + 0.10 + 0.12 * n.y - hidden * 0.12, 0.0, 1.0);

  vec3 b = turn(p);
  if (h.y == 2.0) {                                         // eyes: a lit ring and a pupil that follows you
    vec3 view = normalize(vec3(uLook.x * 0.5, uLook.y * 0.35, 1.0));
    float a = dot(n, view);
    float pupil = smoothstep(0.80, 0.84, a);
    float glint = smoothstep(0.955, 0.975, dot(n, normalize(vec3(-0.35, 0.45, 0.85))));
    float rim = smoothstep(0.38, 0.30, n.z);
    vec3 c = mix(uThird, uInk, max(pupil, rim));
    o = vec4(mix(c, uPaper, glint), 1.0);
    return;
  }
  float f = slice(p, h.y) * uPitch;
  // where the lines would crowd into grey, engrave every second one, then every fourth
  // (measured from the surface itself, not from neighbouring pixels, so the steps stay clean)
  vec3 gq = vec3(slice(p + e.xyy, h.y) - slice(p - e.xyy, h.y), slice(p + e.yxy, h.y) - slice(p - e.yxy, h.y), slice(p + e.yyx, h.y) - slice(p - e.yyx, h.y)) / (2.0 * e.x);
  vec2 lean = n.xy / max(n.z, 0.08);
  float w = max((abs(gq.x - gq.z * lean.x) + abs(gq.y - gq.z * lean.y)) * px * uPitch, 1e-4);
  float skip = exp2(max(0.0, ceil(log2(w / 0.24))));
  f /= skip; w /= skip;
  float dark = 1.0 - shade;
  float thick = clamp(0.08 + dark * dark * 0.92, 0.05, 0.94);
  if (h.y == 3.0) thick = clamp(thick + 0.32, 0.0, 0.95);
  thick = max(thick, 1.1 * smoothstep(0.36, 0.12, n.z));     // lines swell shut where the form turns away
  float cell = abs(fract(f) - 0.5) * 2.0;
  float line = smoothstep(thick + w * 1.4, thick - w * 1.4, cell);
  line = mix(line, thick, smoothstep(0.55, 1.1, w));
  float g = (b.x * 0.8 + b.y * 0.62 + b.z * 0.5) * uPitch * 0.9;
  float gw = max(fwidth(g), 1e-4);
  float cross_ = smoothstep(0.42 + gw * 1.4, 0.42 - gw * 1.4, abs(fract(g) - 0.5) * 2.0) * smoothstep(0.62, 0.80, dark) * (1.0 - smoothstep(0.55, 1.1, gw));
  line = max(line, cross_);
  // Underprint: a flat second ink wherever the light has gone, a third where it lands.
  vec3 under = mix(uPaper, uThird, smoothstep(0.62, 0.64, shade) * 0.0);
  under = mix(under, uSecond, smoothstep(0.50, 0.48, shade));
  o = vec4(mix(under, uInk, line), 1.0);
}`

export interface Inks { ink: string; second: string; third: string; paper: string }
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]

export class Portrait {
  private gl: WebGL2RenderingContext | null
  private at: Record<string, WebGLUniformLocation | null> = {}
  look: [number, number] = [0, 0]
  constructor(private canvas: HTMLCanvasElement, public animal: Animal, public inks: Inks) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true })
    if (!gl) return
    const id = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? '')
      gl.attachShader(id, s)
    }
    gl.linkProgram(id); gl.useProgram(id)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(id, 'p')
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['uSize', 'uLook', 'uAnimal', 'uPitch', 'uSnarl', 'uInk', 'uSecond', 'uThird', 'uPaper']) this.at[n] = gl.getUniformLocation(id, n)
  }
  /** `size` is for drawing off the page, in device pixels. */
  draw(size?: [number, number]) {
    const { gl, canvas, at } = this
    if (!gl) return
    const ratio = size ? 2 : Math.min(devicePixelRatio || 1, 2)
    const [w, h] = size ?? [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)]
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    gl.uniform2f(at.uSize, w, h)
    gl.uniform2f(at.uLook, ...this.look)
    gl.uniform1f(at.uAnimal, ['owl', 'heron', 'hound'].indexOf(this.animal))
    gl.uniform1f(at.uPitch, Math.min(Math.max(Math.min(h, w / 0.88) / ratio / 12, 12), 52))
    gl.uniform1f(at.uSnarl, 0)
    gl.uniform3fv(at.uInk, rgb(this.inks.ink)); gl.uniform3fv(at.uSecond, rgb(this.inks.second))
    gl.uniform3fv(at.uThird, rgb(this.inks.third)); gl.uniform3fv(at.uPaper, rgb(this.inks.paper))
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  /** A canvas keeps its context for life, so this only lets the browser reclaim it early. */
  free() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext() }
}
