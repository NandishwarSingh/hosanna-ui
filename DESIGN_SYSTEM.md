# hosanna ui: design architecture

The rules behind the components. This document is the source of truth; if a
component disagrees with it, the component is wrong.

---

## 1. The four layers

Each layer only knows about the layer below it. That constraint is what keeps a
theme change from becoming a component change.

```text
┌─ Components ─────────────────────────────────────────────┐
│  Markup + CSS. Own no colours, own no focus logic.       │
├─ Behaviour primitives ───────────────────────────────────┤
│  useFocusTrap · useDismissable · useRovingFocus           │
│  usePresence · useAnchorPosition · Portal · Slot          │
├─ System tokens ──────────────────────────────────────────┤
│  ~45 semantic names. The only colours a component reads. │
├─ Reference tokens ───────────────────────────────────────┤
│  Raw ramps: sand, sky, status hues, dimensions.          │
└──────────────────────────────────────────────────────────┘
```

**Nothing skips a layer.** A component that reads `--hos-sky-500` instead of
`--hos-accent` has broken the system: it will not follow a re-theme, and it will
be wrong in light mode.

### Where each layer lives

| Layer | Files |
| --- | --- |
| Reference tokens | `src/styles/tokens.css` |
| System tokens | `src/styles/_theme-dark.css`, `_theme-light.css` |
| Primitives | `src/primitives/*` |
| Components | `src/components/<name>/<name>.{tsx,css}` |

---

## 2. Tokens

### Naming

`--hos-<category>-<role>[-<modifier>]`

Everything is prefixed `--hos-` because the package is published and consumed
inside applications that have custom properties of their own.

### Reference vs system

**Reference** tokens are raw values. The system palette is helm's: warm sand
neutrals, a sky accent and a terracotta danger, set directly on the semantic
layer in `_theme-dark.css` and `_theme-light.css`.
They describe what a colour *is*.

**System** tokens are semantic: `--hos-surface`, `--hos-accent`,
`--hos-fg-muted`. They describe what a colour is *for*.

Components read system tokens only. Retargeting a theme means remapping ~45
names, not auditing every rule in the library.

### Colour is defined in OKLCH

Perceptual lightness is the same number across hues, so a ramp step means the
same thing at every hue, and interpolation does not pass through grey.

### The status token quartet

Each status colour ships with four companions, and using the wrong one is the
most common way to produce unreadable text:

| Token | Use |
| --- | --- |
| `--hos-danger` | The solid fill |
| `--hos-danger-subtle` | Tinted background |
| `--hos-danger-fg` | Text **on** the subtle background or the page |
| `--hos-danger-on` | Text **on** the solid fill |

### Theme derivation

Dark is the default: it is what the components were drawn against. Light is a
real derivation, not an inversion: accents move **down** the ramp
(`#38bdf8` → `#0284c7`) so they keep contrast against white.

Both theme bodies live in single declaration-only partials that the CSS build
splices into their selectors. `[data-theme="light"]` and the
`prefers-color-scheme` fallback are therefore physically the same source, and
cannot drift apart.

`data-theme` on `<html>` always beats the OS preference, in both directions.
That is what makes a user-facing theme toggle reliable.

### Density

Density changes **control geometry only**: heights, control padding, row
padding. It never touches the type or spacing scales, so switching density can
never reflow page-level layout.

It applies per subtree: a compact `<Table data-density="compact">` inside a
comfortable app is valid and expected.

---

## 3. Styling contract

### Cascade layers

```css
@layer hosanna.reset, hosanna.tokens, hosanna.base,
       hosanna.components, hosanna.utilities;
```

Declared once, up front. Consequence: **anything an app writes outside these
layers wins automatically**, because unlayered styles beat layered ones
regardless of specificity. No `!important`, no specificity escalation, no
`:where()` tricks.

### Class names

BEM-ish, prefixed: `.hos-<block>__<element>`.

### Variants are attributes, never classes

```css
.hos-button[data-variant="primary"] { … }
.hos-button[data-size="sm"] { … }
```

Reasons: they are inspectable in devtools, they cannot collide with app classes,
they compose with `[data-state]` without a combinatorial class explosion, and
state written by the behaviour primitives (`data-state="open"`,
`data-side="top"`, `data-disabled`) uses the same mechanism.

### Reserved data attributes

| Attribute | Meaning |
| --- | --- |
| `data-state="open" \| "closed"` | Presence state. CSS attaches enter/exit keyframes to it. |
| `data-side` / `data-align` | Resolved placement from the positioner, after collision flipping. |
| `data-hos-item` | Marks an element as arrow-key navigable within a roving-focus container. |
| `data-hos-label` | Overrides the text used for typeahead matching. |
| `data-hos-autofocus` | Element a focus trap should focus first. |
| `data-disabled` | Styling hook. Always paired with real `disabled` or `aria-disabled`. |

### Motion

- Working range is **100–180ms**. Anything slower gets in the way of the task.
- Animate `transform`, `opacity`, `translate`, `scale`, `rotate`. Never animate
  layout properties.
- Overlays animate with `@keyframes`, never `transition`: `usePresence`
  unmounts on `animationend`, and a transition on an unmounting element
  frequently never completes.
- `prefers-reduced-motion` collapses the duration tokens **at the source**, so
  every component that reads `var(--hos-dur-*)` is covered without its own media
  query. They go to `1ms`, not `0`, so `animationend` still fires.

---

## 4. Accessibility contract

Non-negotiable, and the reason the behaviour layer exists at all.

### Every interactive element

- Visible `:focus-visible` ring from the shared `--hos-ring` tokens. There is
  exactly one focus style in the library.
- Real `hover`, `active`, `disabled`, and where applicable `loading` states.
- An accessible name. Icon-only controls take a **required** `label` prop.

### Overlays

Every overlay gets all of this, inherited rather than reimplemented:

1. **Focus moves in** on open, so the next Tab starts inside the layer.
2. **Tab wraps** at the boundaries, with a `focusin` guard for focus arriving
   without a keypress (find-in-page, autofill, programmatic `.focus()`).
3. **Focus returns** to the trigger on close.
4. **Escape and outside-click close only the topmost layer**, via a shared
   module-level stack. A popover inside a dialog closes the popover; a second
   Escape closes the dialog.
5. **The trigger counts as inside.** Without that, clicking an open panel's
   trigger reads as an outside click, closes on pointerdown, and the trigger's
   click handler immediately reopens it.

### Forms

`<Field>` derives `id`, `aria-describedby`, `aria-invalid` and `aria-required`
and passes them through context. Getting this right is the default, not
something each form remembers.

Controls are **real inputs**, visually hidden but hit-testable and focusable,
never a `div` with a role. That preserves native form submission, autofill, the
space key, and screen-reader semantics.

### Live regions

Regions exist in the tree **before** their content arrives. A live region
inserted at the same moment as its message is frequently never announced: the
single most common reason hand-rolled toasts are silent.

Urgency is chosen deliberately: `role="alert"` (interrupts) for danger and
warning; `role="status"` (waits for a pause) for everything else. Marking every
message urgent trains users to ignore all of them.

---

## 5. Component rules

- **Cards** are for repeated items in a collection or a genuinely separate tool.
  Never nest one inside another.
- **Radii** stay at 4–8px. `--hos-radius-xl` (12px) is reserved for
  viewport-edge surfaces (drawers, mobile sheets) where a larger corner is
  structural rather than decorative.
- **No glassmorphism**, gradient orbs, bokeh, or emoji as icons. A backdrop is a
  flat scrim: blur costs a full-screen repaint per frame and makes the content
  behind harder to read, not easier to ignore.
- **Colour never carries meaning alone.** A tone reinforces text that already
  says it.
- **Empty, loading and error states** get the same care as the happy path. The
  empty state is the first thing every new user sees.
- **Skeletons match the shape of what replaces them.** A placeholder of the wrong
  size is worse than a spinner: the page jumps and the user loses their place.
- **Never expose raw exception text**, stack traces, or SQL to a user.
  `ErrorState`'s `detail` is for a traceable request id.

---

## 6. Adding a component

1. `src/components/<name>/<name>.tsx` and `<name>.css`.
2. `"use client"` at the top of the `.tsx`.
3. CSS opens with `@layer hosanna.components { … }`.
4. Add the `@import` to `src/styles/index.css`.
5. Read **system** tokens only. If you need a value that does not exist, add a
   system token: do not reach for a reference token.
6. Variants as `data-*`, never as classes.
7. `React.forwardRef`, and spread the rest of the props onto the root element.
8. Behaviour comes from `src/primitives/`. If you are writing a `keydown`
   handler that manages focus, stop: that is a primitive's job.
9. Export from `src/index.ts`, types included.
10. Add a section to the relevant docs page.

## 7. Checklist before shipping one

- [ ] Keyboard-only: reachable, operable, visible focus at every step
- [ ] Correct in dark **and** light
- [ ] Correct at all three densities
- [ ] Legible at 200% browser zoom
- [ ] `prefers-reduced-motion` respected
- [ ] Long content truncates or wraps: never widens the page
- [ ] Loading, empty, error and disabled states all designed
- [ ] Works uncontrolled *and* controlled
- [ ] Types exported
