"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { FRAG, VERT } from "./shader";
import {
  GRADIENT_PRESETS,
  type GradientConfig,
  type GradientPreset,
} from "./presets";

export type { GradientConfig, GradientPreset } from "./presets";
export { GRADIENT_PRESETS, GRADIENT_PRESET_NAMES } from "./presets";


/**
 * A page-wide budget for WebGL contexts.
 *
 * Browsers cap them at roughly sixteen and silently drop the oldest past that:
 * the failure is not an exception, it is the gradient at the top of the page
 * quietly freezing while everything below it looks fine. Proximity alone cannot
 * prevent that — on a dense page every instance is near something — so the
 * count is held here and instances that cannot get one wait their turn.
 *
 * Eight rather than sixteen: the rest of the page may want a context too, and
 * nothing is served by being the tab that spends the last one.
 */
const MAX_LIVE_CONTEXTS = 12;
let liveContexts = 0;
const waitingForContext = new Set<() => void>();

function acquireContext(): boolean {
  if (liveContexts >= MAX_LIVE_CONTEXTS) return false;
  liveContexts += 1;
  return true;
}

function releaseContext(): void {
  liveContexts = Math.max(0, liveContexts - 1);
  // Hand the slot to one waiter. Copied first, because the retry mutates the set.
  for (const retry of [...waitingForContext]) {
    waitingForContext.delete(retry);
    retry();
    break;
  }
}

/** Accent mode reads these off the DOM rather than hard-coding a palette. */
const ACCENT_TOKENS = [
  "--hos-bg-sunken",
  "--hos-accent-active",
  "--hos-accent",
  "--hos-accent-hover",
  "--hos-fg",
  "--hos-fg-inverted",
] as const;

export interface GradientProps
  extends Omit<React.HTMLAttributes<HTMLCanvasElement>, "children"> {
  /** Which tuning to start from. */
  preset?: GradientPreset;
  /**
   * `"preset"` uses the preset's own five colours. `"accent"` reads the theme's
   * accent tokens off the DOM instead, so the gradient retints with the accent
   * picker and with light/dark without a second set of palettes to maintain.
   */
  palette?: "preset" | "accent";
  /** Shorthand for `config.speed`. 0 freezes the field without unmounting it. */
  speed?: number;
  /** Whether the pointer steers the light. */
  interactive?: boolean;
  /** Shallow-merged over the preset — the other ~35 keys live here. */
  config?: Partial<GradientConfig>;
}

function hexToVec3(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const full =
    h.length === 3 ? h.replace(/./g, (ch) => ch + ch) : h.slice(0, 6).padEnd(6, "0");
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** sRGB relative luminance, good enough to answer "which of these is lighter". */
function luminance(hex: string): number {
  const [r, g, b] = hexToVec3(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/** Accepts anything getComputedStyle hands back for a colour token. */
function toHex(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (v.startsWith("#")) return v;
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = (m[1] ?? "").split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;
  const [r = 0, g = 0, b = 0] = parts;
  const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${hx(r)}${hx(g)}${hx(b)}`;
}

/**
 * An animated WebGL2 gradient.
 *
 * One fullscreen triangle, one fragment shader, no dependencies. Every
 * transformation happens in the shader: per frame the CPU lerps two pointer
 * scalars, uploads two uniforms and issues one `drawArrays`. That is what keeps
 * a full-screen fragment shader cheap enough to sit above the fold.
 *
 * It fills whatever you put it in — a full-height hero, a card, a sidebar — and
 * sizes itself from a `ResizeObserver` rather than the window. Where WebGL2 is
 * unavailable it paints the preset's background colour and stops; where the
 * reader has asked for reduced motion it renders one still frame instead of
 * animating.
 */
export const Gradient = React.forwardRef<HTMLCanvasElement, GradientProps>(
  function Gradient(
    {
      preset = "soffit",
      palette = "preset",
      speed,
      interactive = true,
      config,
      className,
      style,
      ...props
    },
    forwardedRef,
  ) {
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const [failed, setFailed] = React.useState(false);

    /**
     * Whether this instance is close enough to the viewport to be worth a GPU
     * context.
     *
     * Whether this instance has come close enough to the viewport to be worth
     * a context. Deliberately one-way.
     *
     * A context cannot be handed back and taken again: `loseContext()` kills it
     * for that canvas permanently, and a later `getContext` returns the dead one
     * — so recycling on scroll gives you a page of gradients that work until you
     * scroll away and never again. What is cheap to recycle is the *render
     * loop*, and the observer below already pauses that. So this latch only
     * decides when to start, keeping the ones below the fold from spending the
     * budget before anyone has seen them.
     */
    const [activated, setActivated] = React.useState(false);
    /** Bumped when a slot frees up, to re-run the effect that wanted one. */
    const [attempt, setAttempt] = React.useState(0);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (typeof IntersectionObserver === "undefined") {
        setActivated(true);
        return;
      }
      const io = new IntersectionObserver(
        (es) => {
          if (!es[0]?.isIntersecting) return;
          setActivated(true);
          io.disconnect();
        },
        { rootMargin: "50%" },
      );
      io.observe(canvas);
      return () => io.disconnect();
    }, []);

    // The merged config, recomputed only when something in it actually changes.
    // `config` is almost always an object literal, so it is serialised rather
    // than compared by identity — otherwise every parent render would re-upload
    // forty uniforms.
    const configKey = JSON.stringify(config ?? {});
    const resolved = React.useMemo<GradientConfig>(() => {
      const base = GRADIENT_PRESETS[preset] ?? GRADIENT_PRESETS.soffit;
      const merged: GradientConfig = { ...base, ...(JSON.parse(configKey) as Partial<GradientConfig>) };
      if (speed !== undefined) merged.speed = speed;
      if (!interactive) merged.cursor = 0;
      return merged;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preset, configKey, speed, interactive]);

    // Live handles, so the render loop reads the newest values without being
    // torn down and restarted on every prop change.
    const configRef = React.useRef(resolved);
    configRef.current = resolved;
    const applyRef = React.useRef<(() => void) | null>(null);

    useIsomorphicLayoutEffect(() => {
      applyRef.current?.();
    }, [resolved, palette]);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || !activated) return;

      // Out of budget: queue, and try again when something releases. Painting
      // the background colour and waiting is a far better failure than taking
      // the context that kills a gradient somewhere else on the page.
      if (!acquireContext()) {
        const retry = () => setAttempt((n) => n + 1);
        waitingForContext.add(retry);
        return () => { waitingForContext.delete(retry); };
      }

      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      });
      if (!gl) {
        setFailed(true);
        releaseContext();
        return;
      }

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(sh) ?? "shader compile failed");
        }
        return sh;
      };

      let program: WebGLProgram;
      let vs: WebGLShader;
      let fs: WebGLShader;
      try {
        program = gl.createProgram()!;
        vs = compile(gl.VERTEX_SHADER, VERT);
        fs = compile(gl.FRAGMENT_SHADER, FRAG);
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
        }
      } catch (error) {
        if (process.env.NODE_ENV !== "production") console.error("[hosanna-ui] Gradient:", error);
        setFailed(true);
        releaseContext();
        return;
      }

      gl.useProgram(program);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const LOC = new Map<string, WebGLUniformLocation | null>();
      const loc = (n: string) => {
        if (!LOC.has(n)) LOC.set(n, gl.getUniformLocation(program, n));
        return LOC.get(n)!;
      };
      const u1f = (n: string, v: number) => gl.uniform1f(loc(n), v);
      const u2f = (n: string, x: number, y: number) => gl.uniform2f(loc(n), x, y);
      const u3c = (n: string, hex: string) => {
        const c = hexToVec3(hex);
        gl.uniform3f(loc(n), c[0], c[1], c[2]);
      };

      /* ====== PALETTE ====== */
      const readAccentPalette = () => {
        const cs = getComputedStyle(canvas);
        const [bg, a, b, c, fg, fgInv] = ACCENT_TOKENS.map(
          (t) => toHex(cs.getPropertyValue(t)) ?? null,
        );
        if (!bg || !a || !b || !c) return null;
        // colorD is the highlight, so it must be the light end whichever theme
        // is active: `--hos-fg` is near-white on dark and near-black on light,
        // and its inverse is the other way round. Pick by luminance rather than
        // by branching on the theme, which a portalled canvas cannot see.
        const light = [fg, fgInv].filter(Boolean) as string[];
        const d = light.sort((x, y) => luminance(y) - luminance(x))[0] ?? "#ffffff";
        return { bgColor: bg, colorA: a, colorB: b, colorC: c, colorD: d };
      };

      /* ====== CONFIG → UNIFORMS ====== */
      const applyConfig = () => {
        const cfg = configRef.current;
        gl.useProgram(program);

        const colours =
          palette === "accent"
            ? readAccentPalette() ?? cfg
            : cfg;

        u3c("uBg", colours.bgColor);
        u3c("uColorA", colours.colorA);
        u3c("uColorB", colours.colorB);
        u3c("uColorC", colours.colorC);
        u3c("uColorD", colours.colorD);

        u1f("uScale", cfg.scale);
        u1f("uSpeed", cfg.speed);
        u1f("uTilt", cfg.tilt);
        u1f("uRock", cfg.rock);
        u1f("uHorizon", cfg.horizon);
        u1f("uBreathe", cfg.breathe);
        u1f("uSpread", cfg.spread);
        u1f("uCurve", cfg.curve);
        u1f("uDirect", cfg.direct);
        u1f("uBounce", cfg.bounce);
        u1f("uBounceCurve", cfg.bounceCurve);
        u1f("uSpillCentre", cfg.spillCentre);
        u1f("uSpillWidth", cfg.spillWidth);
        u1f("uSpillFloor", cfg.spillFloor);
        u1f("uAmount", cfg.amount);
        u1f("uWarp", cfg.warp);
        u1f("uWarpScale", cfg.warpScale);
        u1f("uFlow", cfg.flow);
        u1f("uRoughness", cfg.roughness);
        u1f("uLacunarity", cfg.lacunarity);
        u1f("uMotes", cfg.motes);
        u1f("uMoteScale", cfg.moteScale);
        u1f("uAmbient", cfg.ambient);
        u1f("uContrast", cfg.contrast);
        u1f("uMidpoint", cfg.midpoint);
        u1f("uSink", cfg.sink);
        u1f("uGlow", cfg.glow);
        u1f("uGrain", cfg.grain);
        u1f("uGrainAnim", cfg.grainAnim);
        u1f("uDither", cfg.dither);
        u1f("uVignette", cfg.vignette);
        u1f("uSteer", cfg.steer);
        u1f("uLift", cfg.lift);
        u1f("uSweep", cfg.sweep);
        u1f("uParallax", cfg.parallax);

        resize();
        draw();
      };
      applyRef.current = applyConfig;

      /* ====== RESIZE ====== */
      // Sized from the element, not the window: this is a component, and it has
      // to be as correct in a 240px card as behind a whole page. Setting the
      // drawing buffer does not affect layout — CSS owns the box — so the
      // observer cannot feed back into itself.
      let cssW = 0;
      let cssH = 0;
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, configRef.current.maxDpr);
        const rect = canvas.getBoundingClientRect();
        cssW = rect.width;
        cssH = rect.height;
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        gl.useProgram(program);
        u2f("iResolution", w, h);
      };

      // Coalesced to one resize per frame. A window drag fires far faster than
      // the display refreshes, and every raw call reallocates the drawing buffer
      // and re-uploads iResolution — that burst is the hitch you feel dragging.
      let resizeQueued = false;
      const onResize = () => {
        if (resizeQueued) return;
        resizeQueued = true;
        requestAnimationFrame(() => {
          resizeQueued = false;
          resize();
          if (!animating) draw();
        });
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(canvas);

      /* ====== POINTER ====== */
      const mouse = { x: 0, y: 0, ax: 0, ay: 0, tx: 0, ty: 0 };
      // One handler for both events, doing exactly one job: write the target.
      // Everything that moves is integrated in the loop, so a flick that fires
      // forty events inside one frame costs the same as one that fires one —
      // and a touch aims on contact instead of staying dead until the drag.
      const aim = (e: PointerEvent) => {
        if (!cssW || !cssH) return;
        const rect = canvas.getBoundingClientRect();
        const a = rect.width / rect.height;
        mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * a;
        mouse.ty = 0.5 - (e.clientY - rect.top) / rect.height;
      };
      window.addEventListener("pointermove", aim, { passive: true });
      window.addEventListener("pointerdown", aim, { passive: true });

      const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

      /* ====== RENDER LOOP ====== */
      let visible = true;
      const io = new IntersectionObserver(
        (es) => { visible = es[0]?.isIntersecting ?? visible; },
        { threshold: 0 },
      );
      io.observe(canvas);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      let animating = !reduced.matches;
      let raf = 0;
      let prevT = performance.now();
      let clock = 0;
      const rest = { x: 0, y: 0 };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);

        /* PACING — one clamped clock drives everything below it. `ms` is the
           real frame interval pinned to [4.17, 50] and `s` is that interval in
           60 Hz frames, so every ease advances by elapsed TIME rather than by
           frame count — the same follow-lag on a 60, 120 or 144 Hz panel. The
           upper clamp stops a dropped frame or a GC pause from flinging the
           chain across the screen in one step. The shader clock accumulates
           from the SAME clamped interval instead of reading the wall clock:
           rAF stops in a background tab but wall time does not, and handing the
           shader that gap is exactly what makes a field lurch on the way back.
           Clamped, an alt-tab costs a pause and never a jump. */
        const raw = now - prevT;
        prevT = now;
        if (!visible || document.hidden) return;
        const ms = raw > 50 ? 50 : raw < 4.167 ? 4.167 : raw;
        const s = ms > 36.7 ? 2.2 : ms * 0.06;
        clock += ms * 0.001;

        /* Two poles, not one. A single lerp can only decelerate INTO its
           target: a direction change hinges on a corner and the tail of every
           move reads as dead weight. A quick lead node feeding a slower body
           swings through the turn and coasts for a beat after the hand stops —
           the field chases the cursor instead of hanging off it. */
        const kLead = 0.105 * s;
        const kBody = 0.043 * s;
        // cursor 0: the hand is ignored and the pointer eases back to rest, so
        // the gradient goes fully ambient. Nothing else changes — live-flippable.
        if (!configRef.current.cursor) {
          mouse.tx = rest.x;
          mouse.ty = rest.y;
        }
        mouse.ax += (mouse.tx - mouse.ax) * kLead;
        mouse.ay += (mouse.ty - mouse.ay) * kLead;
        mouse.x += (mouse.ax - mouse.x) * kBody;
        mouse.y += (mouse.ay - mouse.y) * kBody;

        u1f("iTime", clock);
        u2f("iMouse", mouse.x, mouse.y);
        draw();
      };

      const start = () => {
        if (raf) return;
        prevT = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const stop = () => {
        if (!raf) return;
        cancelAnimationFrame(raf);
        raf = 0;
      };

      // Reduced motion renders one still frame and stops the loop outright,
      // rather than animating invisibly and burning a GPU for nothing.
      const onMotionChange = () => {
        animating = !reduced.matches;
        if (animating) start();
        else { stop(); resize(); draw(); }
      };
      reduced.addEventListener("change", onMotionChange);

      applyConfig();
      if (animating) start();

      /* ====== ACCENT TRACKING ====== */
      // The theme lives as attributes on <html>, so that is what to watch.
      let mo: MutationObserver | undefined;
      if (palette === "accent") {
        mo = new MutationObserver(() => applyConfig());
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme", "data-accent"],
        });
      }

      return () => {
        applyRef.current = null;
        stop();
        reduced.removeEventListener("change", onMotionChange);
        window.removeEventListener("pointermove", aim);
        window.removeEventListener("pointerdown", aim);
        ro.disconnect();
        io.disconnect();
        mo?.disconnect();
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        // Hand the GPU memory back now rather than at the next GC. A page that
        // mounts several of these otherwise walks into the browser's context
        // limit and starts losing the oldest ones.
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        releaseContext();
      };
      // Re-initialising on `palette` is deliberate: it decides which observers
      // exist. Everything else reaches the loop through `configRef`.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [palette, activated, attempt]);

    return (
      <canvas
        ref={(node) => {
          canvasRef.current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        className={cx("hos-gradient", className)}
        // Painted behind the canvas, so the box is never a white flash before
        // the first frame — and it is the whole picture where WebGL2 is absent.
        style={{ backgroundColor: resolved.bgColor, ...style }}
        data-failed={failed || undefined}
        aria-hidden="true"
        {...props}
      />
    );
  },
);
