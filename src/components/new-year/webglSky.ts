/**
 * GPU WebGL GLSL volumetric cosmic nebula, solar aurora horizon, and suspense flash shader.
 * Zero dependencies; returns null gracefully if WebGL is unavailable so the 2D engine takes over.
 */
export interface WebGLSky {
  render: (
    time: number,
    tension: number,
    flash: number,
    solarPower: number,
    px: number,
    py: number,
  ) => void;
  resize: () => void;
  destroy: () => void;
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_tension;
uniform float u_flash;
uniform float u_solar;
uniform vec2 u_pointer;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  uv -= u_pointer * 0.12;
  vec2 normUv = gl_FragCoord.xy / u_res;

  // Deep obsidian-midnight cosmic base
  vec3 col = mix(vec3(0.008, 0.016, 0.048), vec3(0.025, 0.062, 0.17), smoothstep(0.0, 1.15, length(uv)));
  col = mix(vec3(0.04, 0.09, 0.24), col, smoothstep(0.0, 0.95, length(uv - vec2(0.0, -0.08))));

  // Flowing volumetric nebula clouds (sapphire + emerald + champagne gold)
  vec2 flow = uv * 1.45 + vec2(u_time * 0.035, -u_time * 0.022);
  float n1 = fbm(flow);
  float n2 = fbm(flow * 1.65 - vec2(u_time * 0.04, u_time * 0.018) + n1 * 0.7);
  float nebula = smoothstep(0.28, 0.88, n2);

  vec3 sapphire = vec3(0.09, 0.36, 0.88);
  vec3 gold = vec3(0.96, 0.74, 0.24);
  vec3 emerald = vec3(0.06, 0.68, 0.48);
  vec3 rose = vec3(0.88, 0.28, 0.55);

  col += nebula * sapphire * (0.20 + 0.14 * u_solar);
  col += smoothstep(0.45, 0.92, n1) * rose * (0.08 * u_solar);

  // Sweeping aurora ribbon across upper sky
  float waveY = 0.24 + sin(normUv.x * 5.2 + u_time * 0.45) * 0.065 + (n1 - 0.5) * 0.16;
  float aurora = exp(-abs(uv.y - waveY) * 8.5) * (0.35 + 0.65 * u_solar);
  vec3 auroraCol = mix(emerald, vec3(0.22, 0.74, 0.98), smoothstep(0.15, 0.85, normUv.x));
  auroraCol = mix(auroraCol, gold, smoothstep(0.55, 1.0, sin(normUv.x * 3.14 + u_time * 0.3) * 0.5 + 0.5));
  col += aurora * auroraCol * 0.32;

  // Pulsing central core / solar corona (builds during suspense tension!)
  float d = length(uv - vec2(0.0, 0.02));
  float corona = exp(-d * (3.2 - 1.2 * u_tension)) * (0.18 + 0.38 * u_tension + 0.22 * u_solar);
  col += corona * mix(vec3(0.18, 0.55, 1.0), gold, 0.45 + 0.45 * u_solar);

  // Subtle rotating solar crepuscular rays
  float ang = atan(uv.y - 0.02, uv.x);
  float ray = pow(max(0.0, sin(ang * 10.0 + u_time * 0.22)), 6.0);
  float ray2 = pow(max(0.0, sin(ang * 16.0 - u_time * 0.15)), 8.0);
  col += (ray * 0.05 + ray2 * 0.03) * exp(-d * 1.45) * mix(gold, vec3(0.45, 0.8, 1.0), 0.35) * (0.4 + 0.8 * u_solar);

  // Warm solar horizon glow at bottom
  float horizon = exp(-abs(normUv.y - 0.05) * 9.0);
  col += horizon * mix(gold, emerald, 0.42) * (0.12 + 0.18 * u_solar);

  // Suspense tension chromatic vignette + golden surge
  float vig = smoothstep(0.32, 1.18, length(uv * vec2(0.85, 1.05)));
  col *= mix(1.0, 0.28 + 0.12 * (1.0 - u_tension), vig);

  // Dramatic reveal flash bloom
  vec3 flashCol = mix(vec3(1.0, 0.92, 0.72), vec3(1.0), 0.55);
  col += flashCol * u_flash * (0.42 + 0.58 * exp(-d * 1.8));

  // Subtle filmic tone-mapping + dithering
  col = col / (1.0 + col * 0.35);
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.008;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function createWebGLSky(canvas: HTMLCanvasElement): WebGLSky | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uTension = gl.getUniformLocation(prog, 'u_tension');
  const uFlash = gl.getUniformLocation(prog, 'u_flash');
  const uSolar = gl.getUniformLocation(prog, 'u_solar');
  const uPointer = gl.getUniformLocation(prog, 'u_pointer');

  const resize = () => {
    // Render shader at balanced resolution (0.75x DPR capped at 1.25) for ultra-smooth 60fps
    const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.85;
    const width = Math.max(1, Math.floor(window.innerWidth * scale));
    const height = Math.max(1, Math.floor(window.innerHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  };
  resize();

  return {
    render: (time, tension, flash, solarPower, px, py) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uTension, tension);
      gl.uniform1f(uFlash, flash);
      gl.uniform1f(uSolar, solarPower);
      gl.uniform2f(uPointer, px, py);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    resize,
    destroy: () => {
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
