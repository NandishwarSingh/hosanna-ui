"use client";

/**
 * The docs hero.
 *
 * Assembled only from shipped components: the point is that the page you land
 * on is itself made of the thing being documented. The card on the right holds
 * real, working controls rather than a screenshot of them, because a component
 * library's hero should be falsifiable: click it.
 */

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  Gradient,
  Heading,
  Select,
  SelectItem,
  Separator,
  Stack,
  Switch,
  Text,
  Tooltip,
} from "hosanna-ui";
import "./hero.css";

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FACTS = [
  { value: "40", label: "components" },
  { value: "6", label: "accents" },
  { value: "0", label: "dependencies" },
];

export function Hero() {
  return (
    <section className="hero">
      {/* palette="accent" means the accent picker in the topbar repaints this
        * too: the hero is not a fixed image of the system, it is the system. */}
      <div className="hero__field">
        <Gradient preset="haze" palette="accent" speed={0.05} />
      </div>

      <div className="hero__grid">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <Badge tone="accent">v0.1.0</Badge>
            <Text size="xs" tone="subtle">
              Dark first · Light is a derivation
            </Text>
          </div>

          <Heading level={1} size="display-sm" className="hero__title">
            Quiet components for dark interfaces.
          </Heading>

          <Text tone="muted" className="hero__lede">
            Vanilla CSS custom properties, hand-built accessible behaviour, and no
            styling-framework dependency. Focus traps, roving tabindex and dismissal
            layering are shared primitives, so every overlay inherits the same correct
            semantics instead of reimplementing them.
          </Text>

          <div className="hero__cta">
            <Button variant="primary" size="lg" endIcon={<ArrowRight />}>
              Get started
            </Button>
            <Tooltip content="Forms, layout, data, overlays">
              <Button variant="secondary" size="lg">
                Browse components
              </Button>
            </Tooltip>
          </div>

          <ul className="hero__facts">
            {FACTS.map((fact, i) => (
              <li key={fact.label}>
                {i > 0 && <Separator orientation="vertical" />}
                <span>
                  <strong>{fact.value}</strong> {fact.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__panel">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Every control here is the real component: click it.
              </CardDescription>
            </CardHeader>

            <CardBody>
              <Stack gap={4}>
                <Switch
                  labelPosition="start"
                  label="Email digests"
                  description="A summary each morning."
                  defaultChecked
                />
                <Switch
                  labelPosition="start"
                  label="Mentions only"
                  description="Skip everything else."
                />
                <Field label="Frequency">
                  <Select defaultValue="daily" size="sm">
                    <SelectItem value="realtime">As it happens</SelectItem>
                    <SelectItem value="daily">Once a day</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </Select>
                </Field>
              </Stack>
            </CardBody>

            <CardFooter>
              <Button variant="ghost" size="sm">
                Reset
              </Button>
              <Button variant="primary" size="sm">
                Save
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
