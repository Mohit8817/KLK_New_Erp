/**
 * GPU WebGL GLSL Starry Midnight Sky & Dynamic Firework Glow Shader.
 * Clean, feel-good festive night atmosphere (no harsh eclipse glare).
 */
export interface WebGLSky {
  render: (
    time: number,
    tension: number,
    flash: number,
    solarPower: number,
    blackout: number,
    pulse: number,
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
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 normUv = gl_FragCoord.xy / u_res;
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  uv -= u_pointer * 0.06;

  // Clean, rich midnight sky gradient (top deep navy-charcoal -> warm horizon above city)
  vec3 topSky = vec3(0.024, 0.035, 0.072);
  vec3 midSky = vec3(0.045, 0.072, 0.145);
  vec3 horizonSky = mix(vec3(0.06, 0.095, 0.18), vec3(0.14, 0.11, 0.08), u_solar * 0.65);

  vec3 col = mix(horizonSky, midSky, smoothstep(0.12, 0.55, normUv.y));
  col = mix(col, topSky, smoothstep(0.5, 0.96, normUv.y));

  // Subtle drifting night mist / nebula veil
  float mist = fbm(uv * 1.5 + vec2(u_time * 0.02, -u_time * 0.01));
  col += smoothstep(0.35, 0.92, mist) * vec3(0.03, 0.07, 0.15) * (0.45 + 0.55 * u_solar);

  // Soft city horizon ambient glow around y = 0.20 (above waterfront)
  float cityGlow = exp(-abs(normUv.y - 0.22) * 8.5);
  col += cityGlow * vec3(0.24, 0.17, 0.08) * (0.28 + 0.52 * u_solar);

  // Gentle cyan-gold firework sky illumination on bursts
  float centerDist = length(uv - vec2(0.0, 0.08));
  col += vec3(0.95, 0.82, 0.52) * u_flash * 0.34 * exp(-centerDist * 1.35);

  // Soft edge vignette
  float vig = smoothstep(0.48, 1.3, length(uv * vec2(0.78, 1.0)));
  col *= mix(1.0, 0.55, vig);

  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.007;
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
  const uFlash = gl.getUniformLocation(prog, 'u_flash');
  const uSolar = gl.getUniformLocation(prog, 'u_solar');
  const uPointer = gl.getUniformLocation(prog, 'u_pointer');

  const resize = () => {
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
    render: (time, _tension, flash, solarPower, _blackout, _pulse, px, py) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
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
