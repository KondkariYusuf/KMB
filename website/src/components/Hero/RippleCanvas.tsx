"use client";

import { useEffect, useRef } from "react";

/*
 * Water-ripple background (same idea as the Webflow "water ripple" reference / jquery.ripples):
 * a height-field wave simulation runs on the GPU in two ping-pong float textures, and the
 * final pass refracts a procedurally drawn gradient through the wave normals + adds a soft
 * specular glint. The gradient colours are lerped toward the active slide's theme, so the
 * ripple surface also handles the colour cross-fade between products.
 *
 * Falls back silently (canvas hidden → CSS gradient on the hero shows) when WebGL2 or
 * renderable float textures are unavailable.
 */

type Theme = { bgTop: string; bgBottom: string; glow: string };

type Props = {
  theme: Theme;
  /** Element that receives pointer events (the hero section) */
  eventTarget: React.RefObject<HTMLElement | null>;
  /** Element whose centre the glow follows (the product stage) */
  glowAnchor: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
};

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const DROP = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uStrength;
uniform float uAspect;
in vec2 vUv;
out vec4 outColor;
const float PI = 3.141592653589793;
void main() {
  vec4 info = texture(uState, vUv);
  vec2 d = vUv - uCenter;
  d.x *= uAspect;
  float drop = max(0.0, 1.0 - length(d) / uRadius);
  drop = 0.5 - cos(drop * PI) * 0.5;
  info.r += drop * uStrength;
  outColor = info;
}`;

const UPDATE = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uDelta;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 info = texture(uState, vUv);
  vec2 dx = vec2(uDelta.x, 0.0);
  vec2 dy = vec2(0.0, uDelta.y);
  float average = (
    texture(uState, vUv - dx).r +
    texture(uState, vUv - dy).r +
    texture(uState, vUv + dx).r +
    texture(uState, vUv + dy).r
  ) * 0.25;
  info.g += (average - info.r) * 2.0;
  info.g *= 0.985;
  info.r += info.g;
  info.r *= 0.999;
  outColor = info;
}`;

const RENDER = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uDelta;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uGlow;
uniform vec2 uGlowPos;
uniform float uAspect;
uniform float uTime;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 background(vec2 uv) {
  vec3 c = mix(uBottom, uTop, smoothstep(-0.1, 1.05, uv.y));

  // product glow (slowly breathing)
  vec2 g = uv - uGlowPos;
  g.x *= uAspect;
  float breathe = 0.92 + 0.08 * sin(uTime * 0.6);
  c = mix(c, uGlow, exp(-dot(g, g) * 4.2) * 0.6 * breathe);

  // soft light leak, top-left
  vec2 h = uv - vec2(0.1, 1.0);
  h.x *= uAspect;
  c = mix(c, vec3(1.0), exp(-dot(h, h) * 3.2) * 0.42);

  // faint secondary bloom, bottom-right
  vec2 b = uv - vec2(1.0, 0.0);
  b.x *= uAspect;
  c = mix(c, uGlow, exp(-dot(b, b) * 5.0) * 0.18);
  return c;
}

void main() {
  float height = texture(uState, vUv).r;
  float hx = texture(uState, vUv + vec2(uDelta.x, 0.0)).r;
  float hy = texture(uState, vUv + vec2(0.0, uDelta.y)).r;
  vec3 dx = vec3(uDelta.x, hx - height, 0.0);
  vec3 dy = vec3(0.0, hy - height, uDelta.y);
  vec2 offset = -normalize(cross(dy, dx)).xz;

  float specular = pow(max(0.0, dot(offset, normalize(vec2(-0.6, 1.0)))), 4.0);
  vec3 col = background(vUv + offset * 0.05) + specular * 0.45;

  // dither to kill gradient banding
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) ?? "shader compile failed");
    }
    return s;
  };
  const p = gl.createProgram()!;
  const vs = make(gl.VERTEX_SHADER, vsSrc);
  const fs = make(gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? "program link failed");
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(p, i)!;
    uniforms[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u: uniforms };
}

export default function RippleCanvas({ theme, eventTarget, glowAnchor, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetColors = useRef({ top: hexToRgb(theme.bgTop), bottom: hexToRgb(theme.bgBottom), glow: hexToRgb(theme.glow) });

  useEffect(() => {
    targetColors.current = { top: hexToRgb(theme.bgTop), bottom: hexToRgb(theme.bgBottom), glow: hexToRgb(theme.glow) };
  }, [theme.bgTop, theme.bgBottom, theme.glow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) {
      canvas.style.display = "none";
      return;
    }
    const hasFloat = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    if (!hasFloat) {
      canvas.style.display = "none";
      return;
    }

    let progs: { drop: ReturnType<typeof compile>; update: ReturnType<typeof compile>; render: ReturnType<typeof compile> };
    try {
      progs = { drop: compile(gl, VERT, DROP), update: compile(gl, VERT, UPDATE), render: compile(gl, VERT, RENDER) };
    } catch (err) {
      console.warn("[ripple] disabled:", err);
      canvas.style.display = "none";
      return;
    }

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // ---- simulation targets ----
    let simW = 256;
    let simH = 256;
    let textures: WebGLTexture[] = [];
    let fbos: WebGLFramebuffer[] = [];
    let read = 0;

    const freeTargets = () => {
      textures.forEach((t) => gl.deleteTexture(t));
      fbos.forEach((f) => gl.deleteFramebuffer(f));
      textures = [];
      fbos = [];
    };

    const makeTargets = () => {
      freeTargets();
      for (let i = 0; i < 2; i++) {
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, simW, simH, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fbo = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        textures.push(tex);
        fbos.push(fbo);
      }
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return ok;
    };

    const pass = (prog: ReturnType<typeof compile>, setUniforms: () => void) => {
      const write = 1 - read;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbos[write]);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(prog.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[read]);
      gl.uniform1i(prog.u.uState, 0);
      setUniforms();
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      read = write;
    };

    // ---- sizing ----
    let width = 1;
    let height = 1;
    const glowPos = [0.69, 0.5];

    const measureGlow = () => {
      const anchor = glowAnchor.current;
      if (!anchor) return;
      const c = canvas.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      glowPos[0] = (a.left + a.width / 2 - c.left) / c.width;
      glowPos[1] = 1 - (a.top + a.height / 2 - c.top) / c.height;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // ~256 cells on the short side keeps ripple scale consistent across devices
      const base = 256;
      if (width >= height) {
        simH = base;
        simW = Math.min(640, Math.round((base * width) / height));
      } else {
        simW = base;
        simH = Math.min(640, Math.round((base * height) / width));
      }
      if (!makeTargets()) {
        canvas.style.display = "none";
      }
      measureGlow();
    };

    resize();
    if (canvas.style.display === "none") return;

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // ---- drops ----
    const pending: { x: number; y: number; r: number; s: number }[] = [];
    let lastPointer = 0;

    const addDrop = (clientX: number, clientY: number, radiusPx: number, strength: number) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = 1 - (clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      pending.push({ x, y, r: radiusPx / rect.height, s: strength });
      if (pending.length > 24) pending.shift();
    };

    const target = eventTarget.current ?? canvas;
    const onMove = (e: PointerEvent) => {
      lastPointer = performance.now();
      const big = e.pointerType !== "mouse";
      addDrop(e.clientX, e.clientY, big ? 26 : 20, big ? 0.06 : 0.038);
    };
    const onDown = (e: PointerEvent) => {
      lastPointer = performance.now();
      addDrop(e.clientX, e.clientY, 36, 0.16);
    };
    target.addEventListener("pointermove", onMove, { passive: true });
    target.addEventListener("pointerdown", onDown, { passive: true });

    // ---- loop ----
    const cur = {
      top: [...targetColors.current.top],
      bottom: [...targetColors.current.bottom],
      glow: [...targetColors.current.glow],
    };
    let raf = 0;
    let running = true;
    let last = performance.now();
    let acc = 0;
    let nextIdle = last + 1800;
    let glowMeasureAt = 0;
    const start = last;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      // colour cross-fade
      const k = 1 - Math.pow(0.02, dt);
      (["top", "bottom", "glow"] as const).forEach((key) => {
        const t = targetColors.current[key];
        for (let i = 0; i < 3; i++) cur[key][i] += (t[i] - cur[key][i]) * k;
      });

      // ambient drops so the surface feels alive on touch devices / when idle
      if (!reducedMotion && now > nextIdle && now - lastPointer > 2500) {
        const rect = canvas.getBoundingClientRect();
        addDrop(rect.left + Math.random() * rect.width, rect.top + Math.random() * rect.height, 28 + Math.random() * 22, 0.06);
        nextIdle = now + 2200 + Math.random() * 2600;
      }

      if (now > glowMeasureAt) {
        measureGlow();
        glowMeasureAt = now + 1000;
      }

      // fixed 60 Hz simulation step, independent of display refresh rate
      acc += dt;
      let steps = 0;
      while (acc >= 1 / 60 && steps < 3) {
        while (pending.length) {
          const d = pending.shift()!;
          pass(progs.drop, () => {
            gl.uniform2f(progs.drop.u.uCenter, d.x, d.y);
            gl.uniform1f(progs.drop.u.uRadius, d.r);
            gl.uniform1f(progs.drop.u.uStrength, d.s);
            gl.uniform1f(progs.drop.u.uAspect, width / height);
          });
        }
        pass(progs.update, () => {
          gl.uniform2f(progs.update.u.uDelta, 1 / simW, 1 / simH);
        });
        acc -= 1 / 60;
        steps++;
      }
      if (steps === 3) acc = 0;

      // render to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const r = progs.render;
      gl.useProgram(r.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[read]);
      gl.uniform1i(r.u.uState, 0);
      gl.uniform2f(r.u.uDelta, 1 / simW, 1 / simH);
      gl.uniform3fv(r.u.uTop, cur.top);
      gl.uniform3fv(r.u.uBottom, cur.bottom);
      gl.uniform3fv(r.u.uGlow, cur.glow);
      gl.uniform2f(r.u.uGlowPos, glowPos[0], glowPos[1]);
      gl.uniform1f(r.u.uAspect, width / height);
      gl.uniform1f(r.u.uTime, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    // pause when off-screen or tab hidden
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting && !document.hidden;
      last = performance.now();
    });
    io.observe(canvas);
    const onVis = () => {
      running = !document.hidden;
      last = performance.now();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerdown", onDown);
      freeTargets();
      gl.deleteBuffer(quad);
      gl.deleteProgram(progs.drop.p);
      gl.deleteProgram(progs.update.p);
      gl.deleteProgram(progs.render.p);
    };
  }, [eventTarget, glowAnchor, reducedMotion]);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}
