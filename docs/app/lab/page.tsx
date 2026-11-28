"use client";

/**
 * Isolation page for chasing interaction jank.
 *
 * Deliberately not built like the rest of the docs: no Section, no Demo, and,
 * more to the point, no page-level state. Every block below is its own
 * component with its own state, so opening a menu here cannot re-render
 * anything outside it. If a stutter shows up on a docs page but not here, the
 * cause is the page rather than the component.
 */

import * as React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Button,
  ConfirmDialog,
  Dialog,
  Drawer,
  Field,
  IconButton,
  Input,
  Kbd,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Popover,
  Select,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Tooltip,
  TooltipProvider,
  useTheme,
  useToast,
  ACCENTS,
} from "hosanna-ui";

/* -------------------------------------------------------------------------- */
/* diagnostics                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Worst frame time over the last second.
 *
 * "Stutter" splits into two very different faults and this tells them apart. A
 * worst-frame that stays near 17ms means the browser is keeping up and what
 * looks wrong is the design of the movement itself; spikes into the hundreds
 * mean frames are genuinely being dropped.
 */
function FrameMeter() {
  const [stats, setStats] = React.useState({ fps: 0, worst: 0 });

  React.useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let worst = 0;
    let count = 0;
    let windowStart = last;

    const tick = (now: number) => {
      const delta = now - last;
      last = now;
      if (delta > worst) worst = delta;
      count += 1;

      if (now - windowStart >= 1000) {
        setStats({ fps: count, worst: Math.round(worst) });
        worst = 0;
        count = 0;
        windowStart = now;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span className="lab__stat">
      {stats.fps} fps · worst frame{" "}
      <b data-bad={stats.worst > 34 || undefined}>{stats.worst}ms</b>
    </span>
  );
}

/**
 * Counts this island's renders. A number that climbs while you are not
 * interacting with the island is a re-render loop, and re-render loops look
 * like jank.
 *
 * Written straight to the DOM from an effect rather than held in state: state
 * would re-render the very thing being counted, and rendering the number would
 * put a different value in the server's HTML than in the client's first pass,
 * which is a hydration mismatch. The span starts empty in both.
 */
function RenderCount() {
  const count = React.useRef(0);
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    count.current += 1;
    if (ref.current) ref.current.textContent = `${count.current} renders`;
  });

  return <span className="lab__renders" ref={ref} />;
}

function Block({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="lab__block">
      <header className="lab__head">
        <h2 className="lab__title">{title}</h2>
        <RenderCount />
      </header>
      {hint && <p className="lab__hint">{hint}</p>}
      <div className="lab__stage">{children}</div>
    </section>
  );
}


/* -------------------------------------------------------------------------- */
/* tiny icons for the toolbar                                                  */
/* -------------------------------------------------------------------------- */

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BOLD = icon("M5 3h4a2.5 2.5 0 010 5H5V3zm0 5h4.5a2.5 2.5 0 010 5H5V8z");
const ITALIC = icon("M10 3H6.5M9.5 13H6M9.5 3L7 13");
const LINK = icon("M6.5 9.5l3-3M7 4.5L8.5 3a2.5 2.5 0 013.5 3.5L10.5 8M9 11.5L7.5 13A2.5 2.5 0 014 9.5L5.5 8");
const LEFT = icon("M2.5 4h11M2.5 8h7M2.5 12h9");
const CENTRE = icon("M2.5 4h11M4.5 8h7M3.5 12h9");
const RIGHT = icon("M2.5 4h11M6.5 8h7M4.5 12h9");

/* -------------------------------------------------------------------------- */
/* islands                                                                     */
/* -------------------------------------------------------------------------- */

function SelectControlled() {
  const [plan, setPlan] = React.useState("team");
  return (
    <Block
      title="Select: controlled, groups, disabled option"
      hint="Exactly one row should be highlighted at any moment. Move the pointer down the list, then arrow with the pointer left resting on it."
    >
      <div style={{ maxWidth: 420, width: "100%" }}>
        <Field label="Plan" description="Type to jump: try pressing E.">
          <Select value={plan} onValueChange={setPlan} name="plan">
            <SelectGroup label="Individual">
              <SelectItem value="free" description="Up to 3 projects">
                Free
              </SelectItem>
              <SelectItem value="pro" description="Unlimited projects">
                Pro
              </SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup label="Organisation">
              <SelectItem value="team" description="Shared workspaces and roles">
                Team
              </SelectItem>
              <SelectItem value="enterprise" description="SSO, audit log, SLA">
                Enterprise
              </SelectItem>
              <SelectItem value="legacy" disabled>
                Legacy (no longer sold)
              </SelectItem>
            </SelectGroup>
          </Select>
        </Field>
      </div>
    </Block>
  );
}

function SelectUncontrolled() {
  return (
    <Block
      title="Select: uncontrolled, flat, long list"
      hint="No parent state at all, and long enough to scroll. Compare this against the controlled one above."
    >
      <div style={{ maxWidth: 420, width: "100%" }}>
        <Select defaultValue="r08">
          {Array.from({ length: 24 }, (_, i) => (
            <SelectItem key={i} value={`r${String(i).padStart(2, "0")}`}>
              Region {String(i + 1).padStart(2, "0")}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Block>
  );
}

function MenuIsland() {
  const [wrap, setWrap] = React.useState(true);
  const { toast } = useToast();
  return (
    <Block
      title="Menu"
      hint="Same highlight rule as the Select. Arrow keys, Home/End, and typing “ex” should all move the one highlight."
    >
      <Menu label="Document actions" trigger={<Button>Actions</Button>}>
        <MenuLabel>Editing</MenuLabel>
        <MenuItem onSelect={() => {}} shortcut={<Kbd keys="mod+d" size="sm" />}>
          Duplicate
        </MenuItem>
        <MenuItem onSelect={() => {}} shortcut={<Kbd keys="mod+shift+e" size="sm" />}>
          Export
        </MenuItem>
        <MenuItem disabled onSelect={() => {}}>
          Publish (unavailable)
        </MenuItem>
        <MenuSeparator />
        <MenuCheckboxItem checked={wrap} onCheckedChange={setWrap}>
          Wrap long lines
        </MenuCheckboxItem>
        <MenuSeparator />
        <MenuItem destructive onSelect={() => toast({ title: "Moved to trash", tone: "danger" })}>
          Move to trash
        </MenuItem>
      </Menu>
      <Menu label="Long menu" trigger={<Button variant="secondary">Long menu</Button>}>
        {Array.from({ length: 18 }, (_, i) => (
          <MenuItem key={i} onSelect={() => {}}>
            Command {String(i + 1).padStart(2, "0")}
          </MenuItem>
        ))}
      </Menu>
    </Block>
  );
}

function PopoverTooltipIsland() {
  return (
    <Block
      title="Popover & Tooltip"
      hint="Both should appear already in position (no first frame in the corner of the page) and the tooltip should not flicker while the pointer sits still."
    >
      <Popover
        label="Column settings"
        showArrow
        trigger={<Button variant="secondary">Popover with a form</Button>}
      >
        <Stack gap={3}>
          <Text size="sm" weight="medium">
            Column settings
          </Text>
          <Field label="Width">
            <Input size="sm" defaultValue="240" />
          </Field>
          <Button size="sm" variant="primary" fullWidth>
            Apply
          </Button>
        </Stack>
      </Popover>

      <Tooltip content="Sorts ascending, then descending">
        <Button variant="ghost">Hover or focus me</Button>
      </Tooltip>

      <Tooltip content="Archive" side="right">
        <IconButton
          label="Archive"
          variant="ghost"
          icon={
            <svg viewBox="0 0 16 16" fill="none">
              <rect x="2" y="3" width="12" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M3.5 6v6a1 1 0 001 1h7a1 1 0 001-1V6M6.5 9h3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          }
        />
      </Tooltip>

      <Tooltip content="Top" side="top">
        <Button variant="ghost">Top</Button>
      </Tooltip>
      <Tooltip content="Bottom" side="bottom">
        <Button variant="ghost">Bottom</Button>
      </Tooltip>
      <Tooltip content="Left" side="left">
        <Button variant="ghost">Left</Button>
      </Tooltip>
    </Block>
  );
}

function TabsIsland() {
  return (
    <Block
      title="Tabs"
      hint="The underline should travel to the tab you clicked, and be simply present under the first tab on load rather than sliding in from the left."
    >
      <div style={{ width: "100%" }}>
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
            <Text size="sm" tone="muted">Overview panel.</Text>
          </TabPanel>
          <TabPanel value="activity">
            <Text size="sm" tone="muted">Activity panel.</Text>
          </TabPanel>
          <TabPanel value="settings">
            <Text size="sm" tone="muted">Settings panel.</Text>
          </TabPanel>
        </Tabs>

        <div style={{ height: 24 }} />

        <Tabs defaultValue="week" variant="solid">
          <TabList aria-label="Range">
            <Tab value="day">Day</Tab>
            <Tab value="week">Week</Tab>
            <Tab value="month">Month</Tab>
          </TabList>
        </Tabs>

        <div style={{ height: 24 }} />

        <Tabs defaultValue="general" orientation="vertical">
          <TabList aria-label="Settings sections">
            <Tab value="general">General</Tab>
            <Tab value="members">Members</Tab>
            <Tab value="billing">Billing</Tab>
          </TabList>
          <TabPanel value="general">
            <Text size="sm" tone="muted">Vertical: the indicator runs down the edge.</Text>
          </TabPanel>
          <TabPanel value="members">
            <Text size="sm" tone="muted">Members.</Text>
          </TabPanel>
          <TabPanel value="billing">
            <Text size="sm" tone="muted">Billing.</Text>
          </TabPanel>
        </Tabs>
      </div>
    </Block>
  );
}

function LayeredIsland() {
  const [dialog, setDialog] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [drawer, setDrawer] = React.useState(false);
  const { toast } = useToast();

  return (
    <Block
      title="Dialog, Drawer & Toast"
      hint="Open the dialog, then the Select inside it: a listbox layered over a modal is where positioning bugs show up first."
    >
      <Button variant="primary" onClick={() => setDialog(true)}>
        Open dialog
      </Button>
      <Button onClick={() => setConfirm(true)}>Confirm an action</Button>
      <Button onClick={() => setDrawer(true)}>Open drawer</Button>
      <Button onClick={() => toast({ title: "Changes saved" })}>Toast</Button>

      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        title="Invite members"
        description="They will receive an email with a link to join this workspace."
        footer={
          <Button variant="primary" onClick={() => setDialog(false)}>
            Done
          </Button>
        }
      >
        <Stack gap={4}>
          <Field label="Role">
            <Select defaultValue="member">
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="billing">Billing manager</SelectItem>
            </Select>
          </Field>
          <Menu label="More" trigger={<Button variant="secondary">Menu inside a dialog</Button>}>
            <MenuItem onSelect={() => {}}>Escape closes the menu first</MenuItem>
            <MenuItem onSelect={() => {}}>Then the dialog</MenuItem>
          </Menu>
        </Stack>
      </Dialog>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this project?"
        description="This cannot be undone."
        confirmLabel="Delete project"
        destructive
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
          toast({ title: "Project deleted", tone: "danger" });
        }}
      />

      <Drawer open={drawer} onOpenChange={setDrawer} title="Filters">
        <Stack gap={4}>
          <Field label="Region">
            <Select defaultValue="eu">
              <SelectItem value="eu">Europe</SelectItem>
              <SelectItem value="us">North America</SelectItem>
              <SelectItem value="apac">Asia Pacific</SelectItem>
            </Select>
          </Field>
        </Stack>
      </Drawer>
    </Block>
  );
}

function AlertAccordionIsland() {
  return (
    <Block title="Alert & Accordion">
      <div style={{ width: "100%" }}>
        <Stack gap={3}>
          <Alert tone="info" title="Scheduled maintenance">
            The API will be read-only on Sunday between 02:00 and 04:00 UTC.
          </Alert>
          <Alert tone="danger" variant="outline" title="Deployment failed">
            Build step exited with code 1.
          </Alert>
        </Stack>

        <div style={{ height: 24 }} />

        <Accordion type="single" defaultValue={["one"]}>
          <AccordionItem value="one">
            <AccordionTrigger>First section</AccordionTrigger>
            <AccordionContent>
              <Text size="sm" tone="muted">Height animates via grid-template-rows.</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="two">
            <AccordionTrigger>Second section</AccordionTrigger>
            <AccordionContent>
              <Text size="sm" tone="muted">Open and close it repeatedly and watch the frame meter.</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </Block>
  );
}


function AccentIsland() {
  const { accent, setAccent, resolvedTheme } = useTheme();
  return (
    <Block
      title="Accent"
      hint={`Six accents, each with its own dark and light palette. Currently ${accent} on ${resolvedTheme}. The choice is an attribute on <html>, so it reaches portalled overlays too: open a Select and the highlight follows.`}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, width: "100%" }}>
        {ACCENTS.map((option) => (
          <Button
            key={option}
            variant={option === accent ? "primary" : "secondary"}
            size="sm"
            onClick={() => setAccent(option)}
          >
            {option}
          </Button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", width: "100%" }}>
        <Button variant="primary">Primary</Button>
        <Button variant="link">A link</Button>
        <Tabs defaultValue="a">
          <TabList aria-label="Accent sample">
            <Tab value="a">Selected</Tab>
            <Tab value="b">Other</Tab>
          </TabList>
        </Tabs>
        <Select defaultValue="two" >
          <SelectItem value="one">First</SelectItem>
          <SelectItem value="two">Second</SelectItem>
        </Select>
      </div>

      <Alert tone="info" title="Info stays blue on purpose">
        Accent is the product&apos;s colour; info, success, warning and danger are
        meanings. Recolouring a warning to match a brand is how a warning stops
        reading as one.
      </Alert>
    </Block>
  );
}

function TooltipErgonomicsIsland() {
  return (
    <Block
      title="Tooltips: one prop, shared delay"
      hint="Hover the first icon, wait for its tooltip, then slide along the row: the rest appear instantly while the group stays warm. Stop for a moment and the delay comes back. The second toolbar opts out."
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
        <TooltipProvider delayDuration={400} skipDelayDuration={600}>
          <Toolbar aria-label="Formatting" variant="bordered">
            <ToolbarButton defaultTabStop tooltip="Bold">{BOLD}</ToolbarButton>
            <ToolbarButton tooltip="Italic">{ITALIC}</ToolbarButton>
            <ToolbarButton tooltip="Insert link">{LINK}</ToolbarButton>
            <ToolbarSeparator />
            <ToolbarButton pressed tooltip="Align left">{LEFT}</ToolbarButton>
            <ToolbarButton tooltip="Align centre">{CENTRE}</ToolbarButton>
            <ToolbarButton tooltip="Align right">{RIGHT}</ToolbarButton>
          </Toolbar>
        </TooltipProvider>

        <TooltipProvider skipDelayDuration={0}>
          <Toolbar aria-label="No warm window" variant="bordered">
            <ToolbarButton defaultTabStop tooltip="Every one waits">{BOLD}</ToolbarButton>
            <ToolbarButton tooltip="its full delay">{ITALIC}</ToolbarButton>
            <ToolbarButton tooltip="skipDelayDuration={0}">{LINK}</ToolbarButton>
          </Toolbar>
        </TooltipProvider>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <IconButton label="Archive" tooltip icon={BOLD} variant="ghost" />
          <IconButton label="Italic" tooltip="Custom hint, not the label" icon={ITALIC} variant="ghost" />
          <IconButton label="Link" tooltip tooltipSide="right" icon={LINK} variant="ghost" />
          <Text size="sm" tone="subtle">
            IconButton takes <code>tooltip</code>: <code>true</code> reuses its label.
          </Text>
        </div>
      </div>
    </Block>
  );
}

/* -------------------------------------------------------------------------- */

export default function LabPage() {
  const [noMotion, setNoMotion] = React.useState(false);

  // On <html>, not on this subtree: every overlay here is portalled to
  // document.body, so an attribute scoped to the page would miss exactly the
  // components the toggle exists to test.
  React.useEffect(() => {
    const root = document.documentElement;
    if (noMotion) root.setAttribute("data-no-motion", "");
    else root.removeAttribute("data-no-motion");
    return () => root.removeAttribute("data-no-motion");
  }, [noMotion]);

  return (
    <div className="lab">
      <div className="lab__bar">
        <strong className="lab__brand">interaction lab</strong>
        <FrameMeter />
        <label className="lab__toggle">
          <input
            type="checkbox"
            checked={noMotion}
            onChange={(event) => setNoMotion(event.target.checked)}
          />
          {/* Collapses every duration token to 1ms for the subtree. If the
              stutter survives this, it is not the enter/exit animations. */}
          kill all motion
        </label>
      </div>

      <AccentIsland />
      <TooltipErgonomicsIsland />
      <SelectControlled />
      <SelectUncontrolled />
      <MenuIsland />
      <PopoverTooltipIsland />
      <TabsIsland />
      <LayeredIsland />
      <AlertAccordionIsland />
    </div>
  );
}
