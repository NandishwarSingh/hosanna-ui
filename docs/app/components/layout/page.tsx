"use client";

import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Heading,
  Kbd,
  PageHeader,
  Separator,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarSpacer,
} from "hosanna-ui";
import { Demo, Section } from "@/components/demo";

export default function LayoutPage() {
  const [bold, setBold] = React.useState(true);

  return (
    <>
      <PageHeader
        title="Layout"
        description="Structural components. These own arrangement and hierarchy; none of them own colour beyond the surface they sit on."
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Docs", href: "#" },
              { label: "Components", href: "#" },
              { label: "Layout" },
            ]}
          />
        }
      />

      <Section
        id="stack-grid"
        title="Stack & Grid"
        note="Layout props are written as CSS custom properties rather than inline display/flex-direction, so a stylesheet can still override the layout at a breakpoint. Inline styles would beat any media query."
      >
        <Demo block code={`<Grid minItemWidth="200px" gap={3}> … </Grid>`}>
          <Grid minItemWidth="200px" gap={3}>
            {["Requests", "Latency p99", "Error rate", "Uptime"].map((label) => (
              <Card key={label}>
                <CardBody>
                  <Text size="xs" tone="subtle">
                    {label}
                  </Text>
                  <Text size="2xl" weight="semibold" numeric>
                    {label === "Uptime" ? "99.98%" : label === "Error rate" ? "0.04%" : "184ms"}
                  </Text>
                </CardBody>
              </Card>
            ))}
          </Grid>
        </Demo>

        <Demo caption="Stack, direction=row, with a vertical separator.">
          <Stack direction="row" gap={3} align="center">
            <Text size="sm">Draft</Text>
            <Separator orientation="vertical" />
            <Text size="sm">Edited 4 minutes ago</Text>
            <Separator orientation="vertical" />
            <Badge tone="warning" dot>
              Unpublished
            </Badge>
          </Stack>
        </Demo>
      </Section>

      <Section
        id="card"
        title="Card"
        note="For repeated items in a collection, or a genuinely separate tool. Not for decorating a single block of content, and never nested: at that point the border adds a line without adding meaning."
      >
        <Demo block>
          <Card style={{ maxWidth: 460 }}>
            <CardHeader>
              <CardTitle>Transfer ownership</CardTitle>
              <CardDescription>
                The new owner gets full control of billing and members. You keep admin access.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button variant="ghost">Cancel</Button>
              <Button variant="primary">Continue</Button>
            </CardFooter>
          </Card>
        </Demo>
      </Section>

      <Section
        id="tabs"
        title="Tabs"
        note="Roving tabindex: Tab moves past the whole tablist, and the arrows move within it. activationMode=automatic selects on arrow: switch to manual when a panel fetches data, so arrowing past three tabs does not fire three requests."
      >
        <Demo block>
          <Tabs defaultValue="overview">
            <TabList aria-label="Project sections">
              <Tab value="overview">Overview</Tab>
              <Tab value="activity" badge="12">
                Activity
              </Tab>
              <Tab value="settings">Settings</Tab>
              <Tab value="archived" disabled>
                Archived
              </Tab>
            </TabList>
            <TabPanel value="overview">
              <Text tone="muted" size="sm">
                Arrow keys move between tabs. Tab moves out of the tablist and into this panel.
              </Text>
            </TabPanel>
            <TabPanel value="activity">
              <Text tone="muted" size="sm">
                Twelve events since your last visit.
              </Text>
            </TabPanel>
            <TabPanel value="settings">
              <Text tone="muted" size="sm">
                Project configuration lives here.
              </Text>
            </TabPanel>
          </Tabs>
        </Demo>

        <Demo block caption="variant='solid': for switching a view rather than navigating a page.">
          <Tabs defaultValue="week" variant="solid">
            <TabList aria-label="Range">
              <Tab value="day">Day</Tab>
              <Tab value="week">Week</Tab>
              <Tab value="month">Month</Tab>
            </TabList>
          </Tabs>
        </Demo>
      </Section>

      <Section
        id="accordion"
        title="Accordion"
        note="Height animates via grid-template-rows 0fr → 1fr, which interpolates to the content's real height with no JS measurement and no max-height magic number that silently clips. Closed sections use inert rather than hidden, so the collapse animates instead of snapping."
      >
        <Demo block>
          <Accordion type="single" defaultValue={["what"]}>
            <AccordionItem value="what">
              <AccordionTrigger>Why build the primitives from scratch?</AccordionTrigger>
              <AccordionContent>
                Because the behaviour layer is shared. Focus trapping, dismissal ordering and
                roving focus are written once and inherited by every overlay, rather than each
                component reimplementing them slightly differently.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="layers">
              <AccordionTrigger>How do I override a component style?</AccordionTrigger>
              <AccordionContent>
                Write a plain class selector in your app. Everything the library ships lives
                inside cascade layers, and unlayered styles beat layered ones regardless of
                specificity: no !important needed.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="theme">
              <AccordionTrigger>Can I change the accent colour?</AccordionTrigger>
              <AccordionContent>
                Override --hos-accent and its -hover, -active, -subtle and -fg companions. No
                component reads a raw colour, so that is the entire change.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Demo>
      </Section>

      <Section
        id="toolbar"
        title="Toolbar"
        note="One tab stop for the whole group. Without it, a formatting bar of fifteen buttons costs fifteen presses to tab past."
      >
        <Demo block>
          <Toolbar variant="bordered" aria-label="Text formatting">
            <ToolbarButton defaultTabStop pressed={bold} onClick={() => setBold((v) => !v)}>
              Bold
            </ToolbarButton>
            <ToolbarButton>Italic</ToolbarButton>
            <ToolbarButton>Underline</ToolbarButton>
            <ToolbarSeparator />
            <ToolbarButton>Link</ToolbarButton>
            <ToolbarButton>Code</ToolbarButton>
            <ToolbarSpacer />
            <ToolbarButton>
              Save <Kbd keys="mod+s" size="sm" />
            </ToolbarButton>
          </Toolbar>
        </Demo>
      </Section>

      <Section id="typography" title="Typography">
        <Demo block>
          <Stack gap={2}>
            <Heading level={1}>Page title</Heading>
            <Heading level={2}>Section heading</Heading>
            <Heading level={3}>Subsection</Heading>
            <Text>
              Body text at the 14px base. Choose a heading level from the document outline, then
              set size separately if the visual weight needs to differ: a page must not skip
              levels just to get smaller text.
            </Text>
            <Text tone="muted" size="sm">
              Muted secondary text.
            </Text>
            <Text tone="subtle" size="xs">
              Subtle metadata.
            </Text>
            <Separator label="or" />
            <Text mono size="sm">
              Monospace for identifiers and codes.
            </Text>
          </Stack>
        </Demo>
      </Section>
    </>
  );
}
