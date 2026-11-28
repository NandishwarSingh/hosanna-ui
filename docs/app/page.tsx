import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Stack,
} from "hosanna-ui";
import { Demo, Section } from "@/components/demo";
import { Hero } from "@/components/hero";

const PRINCIPLES = [
  {
    title: "Dark first",
    body: "Components were drawn against the dark surface ramp. Light is a real derivation, not an inversion: accents move down the ramp so they keep contrast against white.",
  },
  {
    title: "Tokens, not values",
    body: "No component reads a raw colour. They read ~45 semantic names, so retargeting a theme means remapping those names rather than auditing every rule.",
  },
  {
    title: "Behaviour before appearance",
    body: "Focus traps, roving tabindex, dismissal layering and presence are shared primitives. Every overlay inherits the same correct semantics instead of reimplementing them.",
  },
  {
    title: "Restraint is the style",
    body: "4–8px radii, hairline borders, 120–160ms motion, no glassmorphism, no gradient decoration. The interface should be quiet enough to disappear.",
  },
];

export default function OverviewPage() {
  return (
    <>
      <Hero />

      <Section
        id="install"
        title="Install"
        note="One package, one stylesheet. The stylesheet is a separate entry point because a JS module cannot import CSS without forcing a bundler on every consumer."
      >
        <Demo
          block
          code={`pnpm add hosanna-ui

// app/layout.tsx
import "hosanna-ui/styles.css";
import { ThemeProvider, ThemeScript } from "hosanna-ui";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><ThemeScript defaultTheme="dark" /></head>
      <body>
        <ThemeProvider defaultTheme="dark">{children}</ThemeProvider>
      </body>
    </html>
  );
}`}
        >
          <Alert tone="info" title="ThemeScript prevents the flash">
            It writes <code>data-theme</code> onto <code>&lt;html&gt;</code>{" "}
            before first paint. React runs after the browser has already
            painted, so without it every load shows the wrong theme for a frame.
          </Alert>
        </Demo>
      </Section>

      <Section id="principles" title="Principles">
        <Grid minItemWidth="260px" gap={3}>
          {PRINCIPLES.map((principle) => (
            <Card key={principle.title}>
              <CardHeader>
                <CardTitle>{principle.title}</CardTitle>
                <CardDescription>{principle.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section
        id="architecture"
        title="Architecture"
        note="Four layers. Each one only knows about the layer below it, which is what keeps a theme change from becoming a component change."
      >
        <Card>
          <CardBody>
            <Stack gap={3}>
              <LayerRow
                name="Reference tokens"
                detail="Raw ramps: graphite, cyan, status hues. Never read by a component."
              />
              <LayerRow
                name="System tokens"
                detail="Semantic names: surface, fg-muted, border, accent, danger. The only colours components read."
              />
              <LayerRow
                name="Behaviour primitives"
                detail="useFocusTrap, useDismissable, useRovingFocus, usePresence, useAnchorPosition, Portal, Slot."
              />
              <LayerRow
                name="Components"
                detail="Markup and CSS composed from the two layers above. No component owns a colour or a focus implementation."
              />
            </Stack>
          </CardBody>
        </Card>
      </Section>

      <Section
        id="cascade"
        title="Overriding styles"
        note="Everything ships inside CSS cascade layers, declared in a fixed order up front. Anything your app writes outside those layers wins automatically: unlayered styles beat layered ones, regardless of specificity."
      >
        <Demo
          block
          code={`@layer hosanna.reset, hosanna.tokens, hosanna.base,
       hosanna.components, hosanna.utilities;

/* Your app, unlayered: wins with no !important
   and no specificity escalation. */
.hos-button { border-radius: 2px; }`}
        />
      </Section>
    </>
  );
}

function LayerRow({ name, detail }: { name: string; detail: string }) {
  return (
    <Stack direction="row" gap={3} align="baseline">
      <Badge tone="neutral" variant="outline">
        {name}
      </Badge>
      <span style={{ color: "var(--hos-fg-muted)", fontSize: "var(--hos-text-sm)" }}>
        {detail}
      </span>
    </Stack>
  );
}
