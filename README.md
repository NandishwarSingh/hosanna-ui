# hosanna ui

A dark-first React component library and design system. Vanilla CSS custom
properties, hand-built accessible behaviour, no styling-framework dependency.

- 38 components across forms, layout, data display and overlays
- Plain CSS: no Tailwind, no CSS-in-JS, no PostCSS
- No runtime dependencies. React is a peer dependency
- Dark first, with light as a real derivation and a density setting per subtree
- Accessible behaviour built from scratch: focus trapping, dismissal layering,
  roving tabindex, presence, anchored positioning

Read [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) for the architecture and the rules
components are held to.

---

## Install

It isn't on npm yet. Install it straight from GitHub; the built package is
committed, so there's nothing to build:

```sh
pnpm add "github:NandishwarSingh/hosanna-ui#path:packages/hosanna-ui"
```

To work on it, clone the repo, `pnpm install`, then `pnpm build` after every
change; CI fails if the committed `packages/hosanna-ui/dist` is out of date.

```tsx
// app/layout.tsx
import "hosanna-ui/styles.css";
import { ThemeProvider, ThemeScript, ToastProvider } from "hosanna-ui";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="dark" />
      </head>
      <body>
        <ThemeProvider defaultTheme="dark">
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

`<ThemeScript>` is what prevents the flash of the wrong theme on load. It writes
`data-theme` onto `<html>` before first paint; React runs after the browser has
already painted, so nothing in React can fix this.

Want the tokens without the components? Import `hosanna-ui/tokens.css` instead.

---

## Use

```tsx
import { Button, Field, Input, useToast } from "hosanna-ui";

function InviteForm() {
  const { toast } = useToast();

  return (
    <form onSubmit={...}>
      <Field
        label="Work email"
        description="We only use this for account recovery."
        error={error}
        required
      >
        <Input type="email" name="email" placeholder="name@company.com" />
      </Field>

      <Button type="submit" variant="primary" loading={pending}>
        Send invitation
      </Button>
    </form>
  );
}
```

`<Field>` derives the `id`, `aria-describedby`, `aria-invalid` and
`aria-required` and passes them to the control through context, so there are
no ids to wire by hand.

---

## Theming

No component reads a raw colour. Retargeting the system means overriding the
semantic tokens:

```css
:root {
  --hos-accent: #38bdf8;
  --hos-accent-hover: #7dd3fc;
  --hos-accent-active: #0ea5e9;
  --hos-accent-subtle: #122a3a;
  --hos-accent-fg: oklch(72% 0.16 275);
  --hos-ring: var(--hos-accent);
}
```

Overriding a component style needs no `!important`. Everything ships inside
cascade layers, and unlayered app styles beat layered ones regardless of
specificity:

```css
.hos-button {
  border-radius: 2px;
}
```

Density applies to any subtree:

```tsx
<div data-density="compact">
  <Table aria-label="Results">…</Table>
</div>
```

---

## Repository

```text
packages/hosanna-ui/     the published package
  src/styles/            reset, tokens, base, animations, utilities
  src/lib/               internal helpers (cx, refs, controllable state)
  src/primitives/        behaviour: focus trap, dismissal, roving focus, …
  src/components/        one directory per component (.tsx + .css)
docs/                    Next.js documentation site
```

| Command | What it does |
| --- | --- |
| `pnpm build` | Build the package (JS, types, CSS) |
| `pnpm dev` | Rebuild the package on change |
| `pnpm docs` | Run the docs site on http://localhost:4321 |
| `pnpm typecheck` | Typecheck everything |
| `pnpm release` | Build and publish to npm |

The CSS build flattens the `@import` graph into one stylesheet and supports
declaration-level partials. That's how both light-theme selectors come from
one source file, so they can't drift apart.

---

## Components

Forms: Button, IconButton, Input, Textarea, Select, Checkbox, Radio,
RadioGroup, Switch, Label, Field

Layout: Stack, Grid, Container, Separator, Card, Tabs, Accordion,
Breadcrumb, PageHeader, Toolbar, Text, Heading, Kbd

Data and states: Table, Badge, Avatar, AvatarGroup, Skeleton, Spinner,
EmptyState, ErrorState, Pagination

Overlays: Dialog, ConfirmDialog, Drawer, Popover, Menu, Tooltip, Toast,
Alert

Primitives: Portal, Slot, `usePresence`, `useFocusTrap`, `useDismissable`,
`useRovingFocus`, `useScrollLock`, `useAnchorPosition`

---

## License

MIT, see [LICENSE](./LICENSE).
