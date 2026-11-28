"use client";

import * as React from "react";
import {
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
  MenuSeparator,
  PageHeader,
  Popover,
  Select,
  SelectItem,
  Stack,
  Text,
  Tooltip,
  useToast,
} from "hosanna-ui";
import { Demo, Section } from "@/components/demo";

export default function OverlaysPage() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [wrap, setWrap] = React.useState(true);
  const { toast } = useToast();

  return (
    <>
      <PageHeader
        title="Overlays"
        description="Everything that renders above the page. All of it sits on one shared behaviour layer (a focus trap, a dismissal stack, a presence hook and a positioner) so nesting these correctly is the default."
      />

      <Section
        id="layering"
        title="Layering"
        note="Escape and click-outside only ever close the topmost layer, because every layer registers on a shared stack and checks whether it is on top before acting. Open the menu inside the dialog below and press Escape twice: the menu closes first, then the dialog."
      >
        <Demo>
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <Button onClick={() => setConfirmOpen(true)}>Confirm an action</Button>
          <Button onClick={() => setDrawerOpen(true)}>Open drawer</Button>
          <Button onClick={() => setPanelOpen(true)}>Non-modal panel</Button>
        </Demo>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Invite members"
          description="They will receive an email with a link to join this workspace."
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setDialogOpen(false);
                  toast({ title: "Invitations sent", description: "2 people were invited.", tone: "success" });
                }}
              >
                Send invitations
              </Button>
            </>
          }
        >
          <Stack gap={4}>
            <Field label="Email addresses" description="Separate multiple addresses with a comma.">
              <Input placeholder="name@company.com" />
            </Field>
            <Field label="Role">
              <Select defaultValue="member">
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </Select>
            </Field>
            <Menu
              label="More options"
              trigger={<Button variant="secondary">Menu inside a dialog</Button>}
            >
              <MenuItem onSelect={() => {}}>Press Escape once</MenuItem>
              <MenuItem onSelect={() => {}}>The menu closes, not the dialog</MenuItem>
            </Menu>
          </Stack>
        </Dialog>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete this project?"
          description="All 1,284 records and their history will be permanently removed. This cannot be undone."
          confirmLabel="Delete project"
          destructive
          onConfirm={async () => {
            await new Promise((resolve) => setTimeout(resolve, 900));
            toast({ title: "Project deleted", tone: "danger" });
          }}
        />

        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="Filters"
          description="Narrow the results without leaving the page."
          footer={
            <>
              <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
                Reset
              </Button>
              <Button variant="primary" onClick={() => setDrawerOpen(false)}>
                Apply
              </Button>
            </>
          }
        >
          <Stack gap={4}>
            <Field label="Region">
              <Select defaultValue="eu">
                <SelectItem value="eu">Europe</SelectItem>
                <SelectItem value="us">North America</SelectItem>
                <SelectItem value="apac">Asia Pacific</SelectItem>
              </Select>
            </Field>
            <Field label="Search">
              <Input placeholder="Filter by name" />
            </Field>
          </Stack>
        </Drawer>

        <Drawer
          open={panelOpen}
          onOpenChange={setPanelOpen}
          modal={false}
          side="right"
          size="sm"
          title="Inspector"
          description="modal={false}: the page behind stays fully usable. No focus trap, no scroll lock, no backdrop."
        >
          <Text size="sm" tone="muted">
            Try scrolling and clicking the page behind this panel. Both still work.
          </Text>
        </Drawer>
      </Section>

      <Section
        id="menu"
        title="Menu"
        note="A menu fires commands; a Select edits a value. That is why items are menuitem (activated, then the menu closes) rather than option, which stays selected. Screen readers describe the two very differently."
      >
        <Demo>
          <Menu
            label="Document actions"
            trigger={<Button endIcon={<ChevronDown />}>Actions</Button>}
          >
            <MenuItem onSelect={() => {}} shortcut={<Kbd keys="mod+d" size="sm" />}>
              Duplicate
            </MenuItem>
            <MenuItem onSelect={() => {}} shortcut={<Kbd keys="mod+shift+e" size="sm" />}>
              Export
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

          <Text size="sm" tone="subtle">
            Try arrow keys, Home/End, and typing “ex”.
          </Text>
        </Demo>
      </Section>

      <Section
        id="popover-tooltip"
        title="Popover & Tooltip"
        note="A tooltip appears on keyboard focus too, never holds information the user needs, and contains nothing interactive: there is no way to move a pointer into it, and it does not exist on touch. For an icon-only control, prefer IconButton's label: a tooltip supplements a name, it is not one."
      >
        <Demo>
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
                  <path d="M3.5 6v6a1 1 0 001 1h7a1 1 0 001-1V6M6.5 9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              }
            />
          </Tooltip>
        </Demo>
      </Section>

      <Section
        id="feedback"
        title="Alert & Toast"
        note="Alerts are inline and persistent; toasts are transient and vanish. danger and warning get role=alert, which interrupts a screen reader: everything else gets role=status, which waits for a pause. Marking every message urgent trains users to ignore all of them."
      >
        <Demo block>
          <Stack gap={3}>
            <Alert tone="info" title="Scheduled maintenance">
              The API will be read-only on Sunday between 02:00 and 04:00 UTC.
            </Alert>
            <Alert tone="success" title="Domain verified" onDismiss={() => {}} />
            <Alert
              tone="warning"
              title="Your card expires this month"
              actions={<Button size="sm" variant="secondary">Update payment method</Button>}
            >
              Renewals will fail after 31 August.
            </Alert>
            <Alert tone="danger" variant="outline" title="Deployment failed">
              Build step exited with code 1. Check the logs for the failing test.
            </Alert>
          </Stack>
        </Demo>

        <Demo caption="Toasts pause on hover and on focus: a keyboard user tabbing to the action needs it to stay put too.">
          <Button onClick={() => toast({ title: "Changes saved" })}>Neutral</Button>
          <Button
            onClick={() => toast({ title: "Deployed to production", description: "Build 4821 is live.", tone: "success" })}
          >
            Success
          </Button>
          <Button
            onClick={() =>
              toast({
                title: "Could not save",
                description: "The connection dropped. Your draft is kept locally.",
                tone: "danger",
                duration: 0,
                action: { label: "Retry", onClick: () => {} },
              })
            }
          >
            Error, with an action
          </Button>
        </Demo>
      </Section>
    </>
  );
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
