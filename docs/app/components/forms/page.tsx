"use client";

import * as React from "react";
import {
  Button,
  Checkbox,
  Field,
  IconButton,
  Input,
  PageHeader,
  Radio,
  RadioGroup,
  Select,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  Stack,
  Switch,
  Textarea,
} from "hosanna-ui";
import { Demo, PropsTable, Section } from "@/components/demo";

export default function FormsPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [plan, setPlan] = React.useState("team");
  const [notify, setNotify] = React.useState("mentions");

  const emailError =
    email.length > 0 && !email.includes("@") ? "Enter a valid email address." : undefined;

  return (
    <>
      <PageHeader
        title="Forms"
        description="Controls, and the wiring that makes them accessible. Every control here participates in native form submission and reads its label, description and error state from the surrounding Field."
      />

      <Section
        id="button"
        title="Button"
        note="Five variants. Loading is deliberately not the same as disabled: a disabled button leaves the tab order, which is correct for a permanently unavailable action but throws keyboard focus to the top of the document mid-interaction. A loading button stays focusable and blocks activation with aria-disabled."
      >
        <Demo code={`<Button variant="primary">Save changes</Button>`}>
          <Button variant="primary">Save changes</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="ghost">Dismiss</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="link">Learn more</Button>
        </Demo>

        <Demo caption="Sizes follow the density tokens, so they all shift together.">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Demo>

        <Demo caption="The label keeps its box while loading, so the button never changes width under the cursor.">
          <Button
            variant="primary"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 2000);
            }}
          >
            Deploy to production
          </Button>
          <Button disabled>Disabled</Button>
          <IconButton
            label="Add item"
            icon={
              <svg viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            }
          />
        </Demo>

        <PropsTable
          label="Button props"
          rows={[
            { name: "variant", type: `"primary" | "secondary" | "ghost" | "danger" | "link"`, default: `"secondary"`, description: "Visual weight. One primary per surface." },
            { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Height and padding, resolved through density tokens." },
            { name: "loading", type: "boolean", default: "false", description: "Shows a spinner and blocks activation while staying focusable." },
            { name: "startIcon / endIcon", type: "ReactNode", description: "Decorative icons, marked aria-hidden." },
            { name: "asChild", type: "boolean", default: "false", description: "Render the child element instead of a <button>: for links." },
          ]}
        />
      </Section>

      <Section
        id="field"
        title="Field"
        note="The wrapper that makes a control accessible. It derives the id, aria-describedby, aria-invalid and aria-required and hands them to its child through context, so getting this right is the default rather than something every form has to remember."
      >
        <Demo
          block
          code={`<Field
  label="Work email"
  description="We only use this for account recovery."
  error={emailError}
  required
>
  <Input value={email} onChange={...} placeholder="name@company.com" />
</Field>`}
        >
          <Stack gap={4} style={{ maxWidth: 420 }}>
            <Field
              label="Work email"
              description="We only use this for account recovery."
              error={emailError}
              required
            >
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@company.com"
              />
            </Field>

            <Field label="Workspace URL" description="Lowercase letters and hyphens only.">
              <Input startSlot="hosanna.app/" placeholder="acme-design" />
            </Field>

            <Field label="Release notes">
              <Textarea
                autoResize
                maxRows={8}
                showCount
                maxLength={280}
                placeholder="What changed in this release?"
              />
            </Field>
          </Stack>
        </Demo>
      </Section>

      <Section
        id="select"
        title="Select"
        note="Built from scratch: a listbox with roving focus, typeahead, collision-aware positioning, and a mirrored native <select> underneath so the control still participates in form submission, reset and browser autofill."
      >
        <Demo block>
          <Stack gap={4} style={{ maxWidth: 420 }}>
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
          </Stack>
        </Demo>
      </Section>

      <Section
        id="choice"
        title="Checkbox, Radio, Switch"
        note="All three are real inputs, visually hidden but still hit-testable and focusable. That keeps native form participation, autofill, the space key and screen-reader semantics: none of which a div with a role gets without reimplementation."
      >
        <Demo block>
          <Stack gap={5}>
            <Stack gap={2}>
              <Checkbox label="Email me about product updates" defaultChecked />
              <Checkbox
                label="Select all"
                description="Some items in this list are already selected."
                indeterminate
              />
              <Checkbox label="Unavailable option" disabled />
            </Stack>

            <Field label="Notify me about">
              <RadioGroup value={notify} onValueChange={setNotify}>
                <Radio value="all" label="Everything" description="Every message in every channel." />
                <Radio value="mentions" label="Mentions" description="Only when someone names me." />
                <Radio value="none" label="Nothing" />
              </RadioGroup>
            </Field>

            <Stack gap={2} style={{ maxWidth: 420 }}>
              <Switch
                labelPosition="start"
                label="Two-factor authentication"
                description="Require a code from your phone at sign-in."
                defaultChecked
              />
              <Switch labelPosition="start" label="Public profile" />
            </Stack>
          </Stack>
        </Demo>

        <PropsTable
          label="Switch guidance"
          rows={[
            { name: "Switch", type: "—", description: "For settings that apply the moment they change." },
            { name: "Checkbox", type: "—", description: "For anything that needs a Save button. A switch that does not take effect immediately is misleading." },
          ]}
        />
      </Section>
    </>
  );
}
