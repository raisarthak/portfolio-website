/* Vanilla JS port of React Bits <SpecularButton />. Enhances every .specular-button element. */
(() => {
  const PAD = 24;
  // Same values as the component's usage example and defaults
  const S = { line: [1, 0.69, 0.52], base: [0.54, 0.35, 0.27], intensity: 1, idle: 0.7,
    size: 20, fade: 34, thickness: 1.8, glow: 1, proximity: 250 };

  const VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;

  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter, uHalf, uEntry, uWindow;
uniform float uRadius, uPx, uSpot, uIntensity, uThickness, uGlow;
uniform vec3 uLineColor, uBaseColor;
out vec4 outColor;
float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r;
  float arc = 1.5707963 * r;
  float quarter = inner.x + inner.y + arc;
  vec2 a = abs(p);
  vec2 q = a - inner;
  float s = q.x > 0.0 && q.y > 0.0
    ? inner.y + atan(q.y, q.x) * r
    : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}
float lobe(float position, float center) {
  float gap = abs(fract(position - center + 0.5) - 0.5);
  return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
}
void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius);
  float position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot);
  float back = lobe(position, uSpot + 0.5);
  float streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
  float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float inside = 1.0 - smoothstep(-0.6, 0.6, d);
  vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
  float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
  float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
  vec4 base = vec4(uBaseColor, 1.0) * hair * 0.6;
  outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
}`;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = v => v - Math.floor(v);

  const loopPosition = (x, y, hx, hy, r) => {
    const ix = hx - r, iy = hy - r, arc = (Math.PI / 2) * r, q = ix + iy + arc;
    const ax = Math.abs(x), ay = Math.abs(y);
    let s;
    if (ax > ix && ay > iy) s = iy + Math.atan2(ay - iy, ax - ix) * r;
    else if (ax - ix > ay - iy) s = Math.min(ay, iy);
    else s = iy + arc + ix - Math.min(ax, ix);
    if (x < 0) s = y >= 0 ? 2 * q - s : 2 * q + s;
    else if (y < 0) s = 4 * q - s;
    return wrap(s / Math.max(4 * q, 0.0001));
  };

  const rimPoint = (pos, hx, hy, r) => {
    const ix = hx - r, iy = hy - r, arc = (Math.PI / 2) * r, q = ix + iy + arc;
    let s = wrap(pos) * 4 * q, sx = 1, sy = 1;
    if (s > 3 * q) { s = 4 * q - s; sy = -1; }
    else if (s > 2 * q) { s -= 2 * q; sx = -1; sy = -1; }
    else if (s > q) { s = 2 * q - s; sx = -1; }
    let x = ix - (s - iy - arc), y = hy;
    if (s <= iy) { x = hx; y = s; }
    else if (s <= iy + arc) {
      const a = (s - iy) / Math.max(r, 0.0001);
      x = ix + Math.cos(a) * r;
      y = iy + Math.sin(a) * r;
    }
    return [x * sx, y * sy];
  };

  function init(button) {
    const label = document.createElement('span');
    label.className = 'specular-button__label';
    label.append(...button.childNodes);
    const canvas = document.createElement('canvas');
    canvas.className = 'specular-button__light';
    canvas.setAttribute('aria-hidden', 'true');
    button.append(canvas, label);

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    const fail = () => button.classList.add('specular-button--fallback');
    if (!gl) return fail();
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = name => gl.getUniformLocation(program, name);

    let w = 1, h = 1, ratio = 1, raf = 0, last = 0, spot = 0, level = S.idle, press = 0, ready = false;
    let pointer = null;
    const radius = () => Math.min(parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0, w / 2, h / 2);
    const restSpot = () => {
      const inset = radius() * (1 - Math.SQRT1_2);
      return loopPosition(inset - w / 2, h / 2 - inset, w / 2, h / 2, radius());
    };

    const aim = () => {
      if (!pointer) return null;
      const rect = button.getBoundingClientRect();
      const scale = rect.width / w || 1;
      const hx = w / 2, hy = h / 2;
      const x = (pointer.x - rect.left - rect.width / 2) / scale;
      const y = (rect.top + rect.height / 2 - pointer.y) / scale;
      const dist = Math.hypot(Math.max(Math.abs(x) - hx, 0), Math.max(Math.abs(y) - hy, 0));
      const t = clamp(1 - dist / S.proximity, 0, 1);
      const near = t * t * (3 - 2 * t);
      const nearest = loopPosition(x, y, hx, hy, radius());
      if (dist > 0) return { spot: nearest, near };
      const depth = clamp(Math.min(hx - Math.abs(x), hy - Math.abs(y)) / (hy * 0.8), 0, 1);
      const sway = restSpot() - (x / hx) * 0.06 - (y / hy) * 0.02;
      const off = sway - nearest - Math.round(sway - nearest);
      return { spot: wrap(nearest + off * depth * depth * (3 - 2 * depth)), near };
    };

    const draw = () => {
      const kx = canvas.width / (w + PAD * 2), ky = canvas.height / (h + PAD * 2);
      const r = radius();
      const [rx, ry] = rimPoint(spot, w / 2, h / 2, r);
      const len = Math.max(Math.hypot(rx, ry), 0.0001);
      const pull = 1 - Math.min(0.35 * (h / 2), len) / len;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u('uCenter'), (PAD + w / 2) * kx, (PAD + h / 2) * ky);
      gl.uniform2f(u('uHalf'), (w / 2) * kx, (h / 2) * ky);
      gl.uniform1f(u('uRadius'), r * kx);
      gl.uniform1f(u('uPx'), ratio);
      gl.uniform1f(u('uSpot'), spot);
      gl.uniform2f(u('uEntry'), rx * pull * kx, ry * pull * ky);
      gl.uniform3fv(u('uLineColor'), S.line);
      gl.uniform3fv(u('uBaseColor'), S.base);
      gl.uniform1f(u('uIntensity'), S.intensity * (level + press * 0.8));
      gl.uniform2f(u('uWindow'), S.size / 360 + press * 0.06, S.fade / 360 + 0.0001);
      gl.uniform1f(u('uThickness'), S.thickness);
      gl.uniform1f(u('uGlow'), S.glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = now => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = aim();
      if (!ready) { spot = restSpot(); ready = true; }
      let diff = (target && target.near > 0 ? target.spot : restSpot()) - spot;
      diff -= Math.round(diff);
      spot = wrap(spot + diff * (1 - Math.exp(-dt * 8)));
      const goal = S.idle + (1 - S.idle) * (target ? target.near : 0);
      level += (goal - level) * (1 - Math.exp(-dt * 7));
      press *= Math.exp(-dt * 5);
      draw();
      if (Math.abs(diff) > 0.0002 || Math.abs(goal - level) > 0.001 || press > 0.002) wake();
      else last = 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    new ResizeObserver(() => {
      w = Math.max(1, button.offsetWidth);
      h = Math.max(1, button.offsetHeight);
      ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round((w + PAD * 2) * ratio);
      canvas.height = Math.round((h + PAD * 2) * ratio);
      wake();
    }).observe(button);

    const move = e => { pointer = { x: e.clientX, y: e.clientY }; wake(); };
    const leave = () => { pointer = null; wake(); };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
    addEventListener('scroll', wake, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    button.addEventListener('pointerdown', e => { press = 1; move(e); });
  }

  const start = () => document.querySelectorAll('.specular-button').forEach(init);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
})();
