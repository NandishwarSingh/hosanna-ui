import { PageHeader, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Text } from "hosanna-ui";
import { Demo, Section } from "@/components/demo";

const SURFACES = [
  ["--hos-bg", "Page background"],
  ["--hos-bg-sunken", "Recessed areas, table headers, footers"],
  ["--hos-surface", "Cards, inputs, the default panel"],
  ["--hos-surface-raised", "Elevated within a surface"],
  ["--hos-surface-overlay", "Dialogs, menus, popovers"],
  ["--hos-surface-hover", "Hover wash (translucent)"],
  ["--hos-surface-selected", "Selected row or option"],
];

const TEXT = [
  ["--hos-fg", "Primary text"],
  ["--hos-fg-muted", "Secondary text, descriptions"],
  ["--hos-fg-subtle", "Placeholders, disabled, metadata"],
  ["--hos-fg-on-accent", "Text on an accent fill"],
];

const LINES = [
  ["--hos-border", "Default border"],
  ["--hos-border-subtle", "Internal dividers"],
  ["--hos-border-strong", "Hover, emphasis"],
  ["--hos-border-accent", "Accent-tinted border"],
];

const STATUS = [
  ["--hos-accent", "Primary action, focus, selection"],
  ["--hos-danger", "Destructive, errors"],
  ["--hos-success", "Confirmation"],
  ["--hos-warning", "Caution"],
  ["--hos-info", "Neutral information"],
];

const TYPE_SCALE = [
  ["2xs", "11 / 16", "Dense metadata, keycaps"],
  ["xs", "12 / 16", "Table headers, badges, captions"],
  ["sm", "13 / 20", "Descriptions, secondary text"],
  ["base", "14 / 20", "Body and control text: the default"],
  ["md", "15 / 24", "Card titles, large controls"],
  ["lg", "17 / 24", "Dialog titles, section headings"],
  ["xl", "20 / 28", "Page section headings"],
  ["2xl", "24 / 32", "Page titles"],
  ["3xl", "30 / 36", "Display"],
];

const MOTION = [
  ["--hos-dur-instant", "80ms", "Tooltips, menu highlights"],
  ["--hos-dur-fast", "120ms", "Hover, focus, colour changes"],
  ["--hos-dur-base", "160ms", "Panels opening, height changes"],
  ["--hos-dur-slow", "240ms", "Large surfaces only"],
];

export default function FoundationsPage() {
  return (
    <>
      <PageHeader
        title="Foundations"
        description="Every value the components draw from. Switch the theme and density controls above: everything on this page is live, so the swatches show whichever theme is actually active."
      />

      <Section
        id="surfaces"
        title="Surfaces"
        note="A depth ramp rather than a shadow system. On dark backgrounds elevation reads better as a lighter surface than as a drop shadow, which just looks like a smudge."
      >
        <Swatches tokens={SURFACES} />
      </Section>

      <Section id="text" title="Text">
        <Swatches tokens={TEXT} />
      </Section>

      <Section id="lines" title="Borders">
        <Swatches tokens={LINES} />
      </Section>

      <Section
        id="status"
        title="Status"
        note="Each status colour has three companions: a -subtle background, a -fg text colour readable on that background, and an -on colour for text sitting on the solid fill."
      >
        <Swatches tokens={STATUS} />
      </Section>

      <Section
        id="type"
        title="Type scale"
        note="14px base: sized for dense product surfaces, not marketing pages. Every step ships with its intended line-height, so pairing them is never a caller's decision."
      >
        <Table aria-label="Type scale">
          <TableHead>
            <TableRow>
              <TableHeaderCell width="14%">Token</TableHeaderCell>
              <TableHeaderCell width="16%">Size / line</TableHeaderCell>
              <TableHeaderCell width="34%">Sample</TableHeaderCell>
              <TableHeaderCell>Use</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {TYPE_SCALE.map(([name, size, use]) => (
              <TableRow key={name}>
                <TableCell>
                  <code style={{ fontFamily: "var(--hos-font-mono)", fontSize: 12 }}>
                    {name}
                  </code>
                </TableCell>
                <TableCell numeric>{size}</TableCell>
                <TableCell>
                  <span
                    style={{
                      fontSize: `var(--hos-text-${name})`,
                      lineHeight: `var(--hos-text-${name}-lh)`,
                    }}
                  >
                    Sphinx of black quartz
                  </span>
                </TableCell>
                <TableCell>{use}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section
        id="space"
        title="Spacing"
        note="A 4px grid. Half-steps exist only where control geometry genuinely needs them."
      >
        <Demo block>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[1, 2, 3, 4, 6, 8, 12, 16].map((step) => (
              <div key={step} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <code
                  style={{
                    fontFamily: "var(--hos-font-mono)",
                    fontSize: 11,
                    color: "var(--hos-fg-subtle)",
                    width: 120,
                  }}
                >
                  --hos-space-{step}
                </code>
                <div
                  style={{
                    width: `var(--hos-space-${step})`,
                    height: 16,
                    background: "var(--hos-accent)",
                    borderRadius: 2,
                  }}
                />
                <Text size="xs" tone="subtle">
                  {step * 4}px
                </Text>
              </div>
            ))}
          </div>
        </Demo>
      </Section>

      <Section
        id="radius"
        title="Radius"
        note="Restrained by policy. 4–8px covers every product surface; --radius-xl is reserved for viewport-edge surfaces like drawers, where a larger corner is structural rather than decorative."
      >
        <Demo>
          {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
            <div key={size} style={{ textAlign: "center" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  background: "var(--hos-surface-raised)",
                  border: "1px solid var(--hos-border-strong)",
                  borderRadius: `var(--hos-radius-${size})`,
                  marginBottom: 6,
                }}
              />
              <code style={{ fontFamily: "var(--hos-font-mono)", fontSize: 11, color: "var(--hos-fg-subtle)" }}>
                {size}
              </code>
            </div>
          ))}
        </Demo>
      </Section>

      <Section
        id="motion"
        title="Motion"
        note="100–180ms is the working range. Slower than that and the interface starts getting in the way of the task. Under prefers-reduced-motion these tokens collapse to 1ms at the source: not 0, so animationend still fires and presence logic keeps working."
      >
        <Table aria-label="Motion tokens">
          <TableHead>
            <TableRow>
              <TableHeaderCell width="26%">Token</TableHeaderCell>
              <TableHeaderCell width="14%">Value</TableHeaderCell>
              <TableHeaderCell>Used for</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {MOTION.map(([token, value, use]) => (
              <TableRow key={token}>
                <TableCell>
                  <code style={{ fontFamily: "var(--hos-font-mono)", fontSize: 12 }}>{token}</code>
                </TableCell>
                <TableCell numeric>{value}</TableCell>
                <TableCell>{use}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section
        id="density"
        title="Density"
        note="Density changes control geometry only (never the type or spacing scales) so switching it can never reflow page-level layout. It scopes to any subtree, so a compact table inside a comfortable app is valid."
      >
        <Demo
          block
          code={`<div data-density="compact">
  <Button>Compact controls in here</Button>
</div>`}
        />
      </Section>
    </>
  );
}

function Swatches({ tokens }: { tokens: string[][] }) {
  return (
    <div className="swatches">
      {tokens.map(([token, role]) => (
        <div className="swatch" key={token}>
          <div className="swatch__chip" style={{ background: `var(${token})` }} />
          <div className="swatch__meta">
            <span className="swatch__name">{token!.replace("--hos-", "")}</span>
            <span className="swatch__role">{role}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
