"use client";

import * as React from "react";
import {
  Button,
  Card,
  CardBody,
  GRADIENT_PRESET_NAMES,
  Gradient,
  Heading,
  PageHeader,
  Stack,
  Text,
  type GradientPreset,
} from "hosanna-ui";
import { Demo, PropsTable, Section } from "@/components/demo";

export default function GradientPage() {
  const [preset, setPreset] = React.useState<GradientPreset>("soffit");
  const [speed, setSpeed] = React.useState(0.1);

  return (
    <>
      <PageHeader
        title="Gradient"
        description="An animated WebGL2 gradient: one fullscreen triangle, one fragment shader, no dependencies. Every transformation happens on the GPU: per frame the CPU lerps two pointer scalars, uploads two uniforms and issues one draw call."
      />

      <Section
        id="hero"
        title="As a backdrop"
        note="It fills whatever you put it in and sizes itself from a ResizeObserver, not the window, so the same component works behind a whole page and inside a 200px card. Move the pointer: the light is steered, not tracked, so it trails the cursor rather than sticking to it."
      >
        <Demo block>
          <div style={{ position: "relative", height: 320, borderRadius: "var(--hos-radius-lg)", overflow: "hidden" }}>
            <Gradient preset={preset} speed={speed} />
            {/* A scrim, not a darker gradient: text over any image needs its own
              * contrast guarantee, and tuning the field until the copy happens to
              * be legible makes the field a hostage to the copy. */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                gap: "var(--hos-space-2)",
                padding: "var(--hos-space-6)",
                background:
                  "linear-gradient(to top, rgb(0 0 0 / 0.72) 0%, rgb(0 0 0 / 0.45) 38%, transparent 72%)",
              }}
            >
              <Heading level={2} size="xl" style={{ color: "#fff" }}>Soffit</Heading>
              <Text size="sm" style={{ maxWidth: "42ch", color: "rgb(255 255 255 / 0.82)" }}>
                The underside of an overhang: one long fall from the opening into
                the shade, and a bounce coming back the other way so the deep end
                lifts off the floor instead of dying flat.
              </Text>
            </div>
          </div>
        </Demo>

        <Demo caption="Presets differ in the light, not only the palette: the opening's width, the falloff curve and how much of the dark end the bounce carries.">
          {GRADIENT_PRESET_NAMES.map((name) => (
            <Button
              key={name}
              size="sm"
              variant={name === preset ? "primary" : "secondary"}
              onClick={() => setPreset(name)}
            >
              {name}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setSpeed(speed === 0 ? 0.1 : 0)}>
            {speed === 0 ? "Resume" : "Freeze"}
          </Button>
        </Demo>
      </Section>

      <Section
        id="presets"
        title="The eight presets"
        note="They differ in the light before they differ in the palette: how wide the opening is, how hard the falloff, how far out the field is zoomed, and how much the noise is allowed to perturb the axis. Blade and Haze are the two extremes: a shaft across a black frame, and a sheet with no dark end at all."
      >
        <Demo block>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--hos-space-3)" }}>
            {GRADIENT_PRESET_NAMES.map((name) => (
              <div key={name} style={{ position: "relative", height: 190, borderRadius: "var(--hos-radius-md)", overflow: "hidden" }}>
                <Gradient preset={name} interactive={false} />
                <span
                  style={{
                    position: "absolute",
                    left: "var(--hos-space-2-5)",
                    top: "var(--hos-space-2)",
                    fontFamily: "var(--hos-font-mono)",
                    fontSize: "var(--hos-text-2xs)",
                    letterSpacing: "var(--hos-tracking-wide)",
                    color: "#fff",
                    textShadow: "0 1px 3px rgb(0 0 0 / 0.75)",
                  }}
                >
                  {name}
                </span>
              </div>
            ))}
          </div>
        </Demo>

        <PropsTable
          label="What each one is for"
          rows={[
            { name: "soffit", type: "—", description: "The reference tuning. A long fall from the opening into shade, with the bounce lifting the deep end off the floor." },
            { name: "ember", type: "—", description: "A narrow opening and a hard falloff, so most of the frame is shade and the lit part is a seam." },
            { name: "haze", type: "—", description: "Wide opening, high floor, near-monochrome and almost still. For sitting behind text, where anything busier competes." },
            { name: "aurora", type: "—", description: "The one preset that lets the noise nearly win, so the falloff folds into curtains. Its grain re-seeds, so they shimmer." },
            { name: "marble", type: "—", description: "Zoomed out far enough that the fbm reads as veining, with the lighting nearly even. A material, not a scene." },
            { name: "blade", type: "—", description: "One hard shaft across a genuinely dark frame. The only preset allowed a black end: the bounce is kept small." },
            { name: "dusk", type: "—", description: "A vertical axis that stays vertical. What makes it a sunset and not a two-stop CSS gradient is the bounce carrying the bottom third." },
            { name: "ink", type: "—", description: "Monochrome, and the only one where the grain is the point. It reads as paper because houseGrain is weighted into the midtones." },
          ]}
        />
      </Section>

      <Section
        id="accent"
        title="Following the accent"
        note="palette='accent' reads --hos-bg-sunken and the accent ramp off the DOM instead of using the preset's own colours, then watches data-theme and data-accent on <html>. Change the accent in the topbar and these retint live. The highlight stop is picked by luminance rather than by branching on the theme, so it stays the light end in both."
      >
        <Demo block>
          <div>
            <div style={{ position: "relative", height: 200, borderRadius: "var(--hos-radius-md)", overflow: "hidden" }}>
              <Gradient preset="aurora" palette="accent" interactive={false} />
            </div>
          </div>
        </Demo>
      </Section>

      <Section
        id="small"
        title="At any size"
        note="Nothing about it assumes a full page. uv is built from gl_FragCoord scaled by height, so the field reflows at any aspect ratio rather than stretching: a 72px circle and a full-bleed hero run the same shader."
      >
        <Demo block>
          <Stack gap={3}>
            <Card style={{ position: "relative", overflow: "hidden" }}>
              <Gradient preset="ember" style={{ position: "absolute", inset: 0 }} />
              <CardBody style={{ position: "relative" }}>
                <Text size="sm">A card with a gradient behind its content.</Text>
              </CardBody>
            </Card>

          </Stack>
        </Demo>
      </Section>

      <Section
        id="api"
        title="Tuning"
        note="Four first-class props cover the common case; the other ~35 CONFIG keys go through `config`, shallow-merged over the preset. Change colours here: never the GLSL. The ramp is walked perceptually and the stops are placed against each other, so editing the shader to recolour it produces mud."
      >
        <Demo
          block
          code={`<Gradient
  preset="soffit"
  palette="accent"
  speed={0.05}
  config={{ warp: 3.4, vignette: 0.2, grain: 0.06 }}
/>`}
        >
          <div style={{ position: "relative", height: 200, borderRadius: "var(--hos-radius-md)", overflow: "hidden" }}>
            <Gradient preset="soffit" speed={0.05} config={{ warp: 3.4, vignette: 0.2, grain: 0.06 }} />
          </div>
        </Demo>

        <PropsTable
          label="Props"
          rows={[
            { name: "preset", type: "GradientPreset", description: "One of the eight above. Default soffit." },
            { name: "palette", type: `"preset" | "accent"`, description: "Where the five colours come from. accent tracks the theme." },
            { name: "speed", type: "number", description: "Shorthand for config.speed. 0 freezes the field without unmounting it." },
            { name: "interactive", type: "boolean", description: "Whether the pointer steers the light. Off eases it back to rest and goes fully ambient." },
            { name: "config", type: "Partial<GradientConfig>", description: "Shallow-merged over the preset: the remaining ~35 keys." },
          ]}
        />

        <PropsTable
          label="What it does on its own"
          rows={[
            { name: "Reduced motion", type: "—", description: "Renders one still frame and stops the loop outright, rather than animating invisibly and burning a GPU." },
            { name: "Offscreen", type: "—", description: "An IntersectionObserver pauses the loop; a hidden tab pauses it too, and the shader clock accumulates from a clamped interval so returning costs a pause, never a lurch." },
            { name: "No WebGL2", type: "—", description: "Paints the preset's background colour and stops. Nothing throws." },
            { name: "Device pixel ratio", type: "maxDpr: 1", description: "Cost is quadratic in DPR for a full-screen fragment shader. Raise it only if the look demands it." },
            { name: "Context budget", type: "—", description: "Browsers cap WebGL contexts at roughly 16 per page and silently drop the oldest past that. A context is only taken within a viewport and a half of the fold and handed back on the way out, so a page can hold many of these without the ones at the top quietly freezing." },
          ]}
        />
      </Section>
    </>
  );
}
