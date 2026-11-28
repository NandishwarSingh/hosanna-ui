/**
 * Gradient palettes and tunings.
 *
 * This is the whole colour surface. To retint a gradient, change values here or
 * pass `config` — never the GLSL. The ramp is walked perceptually and the four
 * stops are chosen against each other rather than independently, so editing the
 * shader to change a colour reliably produces mud.
 */

export interface GradientConfig {
  // --- palette. Four ramp stops, dark to light, over a background. ----------
  bgColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;

  // --- framing --------------------------------------------------------------
  /** Zoom of the whole picture — uv and the pointer together. */
  scale: number;
  speed: number;

  // --- the light. Everything the eye reads as direction lives here. ---------
  tilt: number;
  rock: number;
  horizon: number;
  breathe: number;
  spread: number;
  curve: number;
  direct: number;
  /** Light that has already been in the shade: falls off the *other* way, so
   *  the deep end lifts off the floor rather than dying to a flat black. */
  bounce: number;
  bounceCurve: number;

  // --- the opening. A band across the light axis, never a disc. -------------
  spillCentre: number;
  spillWidth: number;
  spillFloor: number;

  // --- the air the light crosses ------------------------------------------
  amount: number;
  warp: number;
  warpScale: number;
  flow: number;
  roughness: number;
  lacunarity: number;
  motes: number;
  moteScale: number;

  // --- tone ----------------------------------------------------------------
  ambient: number;
  contrast: number;
  midpoint: number;
  sink: number;
  glow: number;

  // --- surface -------------------------------------------------------------
  grain: number;
  grainAnim: number;
  /** Not decoration: a field this smooth bands visibly on an 8-bit display. */
  dither: number;
  vignette: number;

  // --- what the pointer does ----------------------------------------------
  steer: number;
  lift: number;
  sweep: number;
  cursor: number;
  parallax: number;

  /** Capped at 1 by default. Cost is quadratic in DPR for a full-screen shader. */
  maxDpr: number;
}

/**
 * Soffit — the underside of an overhang.
 *
 * One long fall from the opening into the shade, and a bounce coming back the
 * other way so the deep end lifts off the floor instead of dying flat.
 */
const soffit: GradientConfig = {
  bgColor: "#08153a",
  colorA: "#2b4be8",
  colorB: "#5f8fff",
  colorC: "#c8d8ff",
  colorD: "#ffffff",
  scale: 0.13,
  speed: 0.1,
  tilt: 5.06,
  rock: 0.3,
  horizon: 0.15,
  breathe: 0.165,
  spread: -2.03,
  curve: 3.14,
  direct: 0.6,
  bounce: 0.64,
  bounceCurve: 2.2,
  spillCentre: 0.12,
  spillWidth: 1.91,
  spillFloor: 0.66,
  amount: 0.47,
  warp: 2.83,
  warpScale: 1.2,
  flow: 0.2,
  roughness: 0.53,
  lacunarity: 2.23,
  motes: 0.074,
  moteScale: 18,
  ambient: 0.16,
  contrast: 0.95,
  midpoint: 0.78,
  sink: 0.1,
  glow: 0.29,
  grain: 0.038,
  grainAnim: 0,
  dither: 1.11,
  vignette: 0.07,
  steer: -0.24,
  lift: 0.09,
  sweep: 0.32,
  cursor: 1,
  parallax: 0.01,
  maxDpr: 1,
};

/**
 * Ember — the same overhang at the other end of the day.
 *
 * A narrower opening and a much harder falloff, so most of the frame is shade
 * and the lit part is a seam rather than a wash. The bounce carries nearly all
 * of the dark end, which is what keeps embers from reading as a black hole.
 */
const ember: GradientConfig = {
  ...soffit,
  bgColor: "#14060a",
  colorA: "#6d1f18",
  colorB: "#c9541f",
  colorC: "#f5a24b",
  colorD: "#ffe9c4",
  scale: 0.17,
  speed: 0.07,
  tilt: 2.35,
  rock: 0.18,
  horizon: -0.1,
  spread: 1.55,
  curve: 4.2,
  direct: 0.72,
  bounce: 0.42,
  bounceCurve: 3.1,
  spillWidth: 0.9,
  spillFloor: 0.22,
  amount: 0.34,
  warp: 2.1,
  motes: 0.05,
  moteScale: 12,
  ambient: 0.1,
  contrast: 1.25,
  midpoint: 0.6,
  glow: 0.42,
  grain: 0.05,
  vignette: 0.24,
};

/**
 * Haze — near-monochrome, and deliberately almost still.
 *
 * The opening is wide and the floor is high, so there is no dark end to speak
 * of: a flat sheet of light with just enough structure to avoid reading as a
 * CSS gradient. For sitting behind text, where anything busier competes.
 */
const haze: GradientConfig = {
  ...soffit,
  bgColor: "#0d1014",
  colorA: "#232d38",
  colorB: "#48596a",
  colorC: "#94a7b8",
  colorD: "#e6eef5",
  scale: 0.09,
  speed: 0.05,
  tilt: 4.1,
  rock: 0.08,
  horizon: 0.05,
  breathe: 0.08,
  spread: -1.2,
  curve: 2.1,
  direct: 0.52,
  bounce: 0.3,
  bounceCurve: 1.6,
  spillWidth: 2.8,
  spillFloor: 0.7,
  amount: 0.36,
  warp: 1.4,
  warpScale: 0.8,
  flow: 0.1,
  motes: 0.02,
  ambient: 0.2,
  contrast: 1.6,
  midpoint: 0.5,
  glow: 0.12,
  grain: 0.03,
  vignette: 0.03,
  steer: -0.12,
  sweep: 0.16,
};

/**
 * Aurora — curtains rather than a wash.
 *
 * The one preset that lets the noise nearly win: `amount` is high enough that
 * the air stops perturbing the light axis and starts shaping it, which is what
 * folds a flat falloff into vertical sheets. `rock` is large so the whole
 * direction swings, and the grain re-seeds so the sheets shimmer.
 */
const aurora: GradientConfig = {
  ...soffit,
  bgColor: "#04101a",
  colorA: "#0d3050",
  colorB: "#17b58a",
  colorC: "#6ff0e2",
  colorD: "#f2fbff",
  scale: 0.22,
  speed: 0.16,
  tilt: 1.9,
  rock: 0.45,
  horizon: -0.05,
  breathe: 0.2,
  spread: 1.4,
  curve: 2.6,
  direct: 0.9,
  bounce: 0.06,
  bounceCurve: 2.6,
  spillCentre: 0,
  spillWidth: 1.2,
  spillFloor: 0.3,
  amount: 0.62,
  warp: 3.4,
  warpScale: 0.55,
  flow: 0.32,
  roughness: 0.6,
  lacunarity: 2.1,
  motes: 0.11,
  moteScale: 26,
  ambient: 0.05,
  contrast: 1.9,
  midpoint: 0.33,
  sink: 0.2,
  glow: 0.5,
  grain: 0.03,
  grainAnim: 1,
  vignette: 0.22,
  steer: -0.35,
  lift: 0.14,
  sweep: 0.4,
};

/**
 * Marble — a material, not a lit scene.
 *
 * Zoomed out far enough that the fbm reads as veining instead of cloud, with
 * the opening opened right up so the lighting is nearly even: the interest is
 * all in the structure. Slow enough that it looks still until you watch it.
 */
const marble: GradientConfig = {
  ...soffit,
  bgColor: "#17130e",
  colorA: "#3d332a",
  colorB: "#8a7660",
  colorC: "#d8c8b0",
  colorD: "#fff8ee",
  scale: 0.55,
  speed: 0.04,
  tilt: 0.6,
  rock: 0.06,
  horizon: 0,
  breathe: 0.05,
  spread: 1.1,
  curve: 1.6,
  direct: 0.6,
  bounce: 0.5,
  bounceCurve: 1.4,
  spillCentre: 0,
  spillWidth: 3.2,
  spillFloor: 0.8,
  amount: 0.55,
  warp: 3.6,
  warpScale: 1.9,
  flow: 0.08,
  roughness: 0.6,
  lacunarity: 2.6,
  motes: 0,
  moteScale: 10,
  ambient: 0.14,
  contrast: 1.5,
  midpoint: 0.62,
  sink: 0.06,
  glow: 0.06,
  grain: 0.055,
  vignette: 0.12,
  steer: -0.1,
  lift: 0.05,
  sweep: 0.12,
};

/**
 * Blade — one hard shaft across a dark frame.
 *
 * The opposite extreme to Haze: a narrow opening, a floor near zero and a steep
 * curve, so the lit part is a seam and the rest of the frame is genuinely dark.
 * The bounce is kept small on purpose — this one is allowed to have a black end.
 */
const blade: GradientConfig = {
  ...soffit,
  bgColor: "#050507",
  colorA: "#1a1f2e",
  colorB: "#4d6fb5",
  colorC: "#c3d4f0",
  colorD: "#ffffff",
  scale: 0.2,
  speed: 0.08,
  tilt: 5.9,
  rock: 0.05,
  horizon: -0.3,
  breathe: 0.07,
  spread: 0.9,
  curve: 1.1,
  direct: 0.75,
  bounce: 0.1,
  bounceCurve: 3.4,
  spillCentre: 0,
  spillWidth: 0.045,
  spillFloor: 0.02,
  amount: 0.22,
  warp: 1.6,
  warpScale: 1,
  flow: 0.14,
  motes: 0.04,
  moteScale: 22,
  ambient: 0.04,
  contrast: 1.5,
  midpoint: 0.5,
  sink: 0.22,
  glow: 0.55,
  grain: 0.03,
  vignette: 0.3,
  steer: -0.3,
  lift: 0.12,
  sweep: 0.5,
};

/**
 * Dusk — a sky, so the axis is vertical and stays there.
 *
 * `tilt` sits at -π/2 with almost no rock, and the opening is wide enough to be
 * no opening at all. What makes it a sunset rather than a two-stop CSS gradient
 * is the bounce carrying the bottom third and the ramp turning warm as it goes.
 */
const dusk: GradientConfig = {
  ...soffit,
  bgColor: "#120a1c",
  colorA: "#4a1b46",
  colorB: "#c4485f",
  colorC: "#f4a259",
  colorD: "#ffe8c9",
  scale: 0.16,
  speed: 0.06,
  tilt: 4.712,
  rock: 0.04,
  horizon: 0.1,
  breathe: 0.14,
  spread: -1.5,
  curve: 1.9,
  direct: 0.7,
  bounce: 0.55,
  bounceCurve: 1.8,
  spillCentre: 0,
  spillWidth: 3.4,
  spillFloor: 0.85,
  amount: 0.3,
  warp: 1.9,
  warpScale: 0.7,
  flow: 0.12,
  motes: 0.02,
  moteScale: 14,
  ambient: 0.18,
  contrast: 1.05,
  midpoint: 0.7,
  sink: 0.12,
  glow: 0.22,
  grain: 0.03,
  vignette: 0.16,
  steer: -0.08,
  lift: 0.16,
  sweep: 0.1,
};

/**
 * Ink — monochrome, and the only preset where the grain is the point.
 *
 * High contrast over a mid-scale field with the grain pushed to where it reads
 * as paper rather than noise. Because `houseGrain` is weighted into the
 * midtones it never crusts the black or the white, which is what keeps this
 * from looking like a broken JPEG.
 */
const ink: GradientConfig = {
  ...soffit,
  bgColor: "#0a0a0a",
  colorA: "#1c1c1c",
  colorB: "#4a4a4a",
  colorC: "#a3a3a3",
  colorD: "#f4f4f4",
  scale: 0.3,
  speed: 0.05,
  tilt: 3.6,
  rock: 0.1,
  horizon: 0,
  breathe: 0.1,
  spread: 1.5,
  curve: 2.2,
  direct: 0.65,
  bounce: 0.22,
  bounceCurve: 2,
  spillCentre: 0,
  spillWidth: 2.2,
  spillFloor: 0.55,
  amount: 0.5,
  warp: 2.6,
  warpScale: 1.5,
  flow: 0.1,
  roughness: 0.58,
  lacunarity: 2.5,
  motes: 0,
  moteScale: 10,
  ambient: 0.12,
  contrast: 1.5,
  midpoint: 0.42,
  sink: 0.05,
  glow: 0.05,
  grain: 0.065,
  vignette: 0.18,
  steer: -0.2,
  lift: 0.08,
  sweep: 0.2,
};

export const GRADIENT_PRESETS = { soffit, ember, haze, aurora, marble, blade, dusk, ink } as const;

export type GradientPreset = keyof typeof GRADIENT_PRESETS;

export const GRADIENT_PRESET_NAMES = Object.keys(
  GRADIENT_PRESETS,
) as GradientPreset[];
