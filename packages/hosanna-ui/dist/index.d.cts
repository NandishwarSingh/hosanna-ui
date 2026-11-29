import * as React from 'react';

type Theme = "light" | "dark" | "system";
type Density = "compact" | "default" | "comfortable";
/**
 * The product's accent hue.
 *
 * Accent is orthogonal to theme: each one ships a dark and a light palette, so
 * switching hue never means re-picking a theme. `blue` is the default and is
 * defined by the theme partials themselves rather than by an accent rule.
 */
type Accent = "blue" | "violet" | "teal" | "green" | "amber" | "rose";
declare const ACCENTS: readonly Accent[];
interface ThemeContextValue {
    theme: Theme;
    /** What `system` actually resolved to. Never "system". */
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
    density: Density;
    setDensity: (density: Density) => void;
    accent: Accent;
    setAccent: (accent: Accent) => void;
}
interface ThemeProviderProps {
    children: React.ReactNode;
    defaultTheme?: Theme;
    defaultDensity?: Density;
    defaultAccent?: Accent;
    /** localStorage key. Set to `null` to disable persistence. */
    storageKey?: string | null;
    /** Element the attributes are written to. Defaults to <html>. */
    target?: () => HTMLElement;
}
/**
 * Owns the `data-theme` and `data-density` attributes.
 *
 * These are written to `<html>` rather than kept in React state alone, because
 * the token layer is plain CSS keyed on those attributes — portalled overlays
 * live outside the React tree but inside `<html>`, so an attribute is the only
 * placement that reaches all of them.
 *
 * Pair with `<ThemeScript>` in your document head to avoid a flash on load.
 */
declare function ThemeProvider({ children, defaultTheme, defaultDensity, defaultAccent, storageKey, target, }: ThemeProviderProps): React.JSX.Element;
declare function useTheme(): ThemeContextValue;
interface ThemeScriptProps {
    defaultTheme?: Theme;
    defaultAccent?: Accent;
    storageKey?: string;
}
/**
 * A blocking inline script that sets the theme before first paint.
 *
 * Without it the page renders with the default theme, then React's first
 * effect corrects it — a visible flash of the wrong colours on every load.
 * Nothing in React can fix this, because React runs after the browser has
 * already painted. Render it inside `<head>`.
 */
declare function ThemeScript({ defaultTheme, defaultAccent, storageKey, }: ThemeScriptProps): React.JSX.Element;

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link";
type ButtonSize = "sm" | "md" | "lg";
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Swaps the label for a spinner and blocks activation. */
    loading?: boolean;
    /** Announced while loading. Defaults to the button's own label. */
    loadingLabel?: string;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    fullWidth?: boolean;
    /** Render the child element instead of a <button> — for links. */
    asChild?: boolean;
}
declare const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>;

type Side = "top" | "right" | "bottom" | "left";
type Align$1 = "start" | "center" | "end";
interface UseAnchorPositionOptions {
    anchorRef: React.RefObject<HTMLElement | null>;
    floatingRef: React.RefObject<HTMLElement | null>;
    enabled: boolean;
    side?: Side;
    align?: Align$1;
    /** Gap between anchor and panel, along the main axis. */
    sideOffset?: number;
    /** Nudge along the cross axis. */
    alignOffset?: number;
    /** Keep-out margin from the viewport edge. */
    collisionPadding?: number;
    /** Flip to the opposite side when the preferred one does not fit. */
    flip?: boolean;
    /** Slide along the cross axis to stay on screen. */
    shift?: boolean;
    /** Expose the anchor's width as --hos-anchor-width (select menus). */
    matchAnchorWidth?: boolean;
}
/**
 * Positions a floating panel against an anchor element.
 *
 * A deliberately small alternative to a full positioning library: absolute
 * placement, collision flip, cross-axis shift, arrow offset. It writes results
 * as CSS custom properties on the floating element rather than as inline
 * geometry, so stylesheets stay in control of how the panel actually renders:
 *
 *   --hos-arrow-x / --hos-arrow-y   arrow offset within the panel
 *   --hos-anchor-width              anchor's width, for width-matched menus
 *   --hos-available-height          space left before the viewport edge
 *   --hos-transform-origin          so open/close animations scale from the anchor
 *
 * The panel must be `position: fixed` — placement is computed in viewport
 * coordinates, which is what makes it immune to ancestor overflow and
 * transforms.
 */
declare function useAnchorPosition({ anchorRef, floatingRef, enabled, side, align, sideOffset, alignOffset, collisionPadding, flip, shift, matchAnchorWidth, }: UseAnchorPositionOptions): {
    side: Side;
    align: Align$1;
};

interface IconButtonProps extends Omit<ButtonProps, "startIcon" | "endIcon" | "children" | "fullWidth"> {
    /** The icon to render. Marked aria-hidden — `label` carries the meaning. */
    icon: React.ReactNode;
    /**
     * Required. An icon-only control has no accessible name otherwise, which
     * makes it unusable with a screen reader and unreachable by voice control.
     */
    label: string;
    /**
     * Show `label` in a real tooltip on hover and on keyboard focus.
     *
     * Pass a node instead of `true` when the hint should say more than the
     * accessible name does. The name still comes from `label` either way — the
     * tooltip is never the only copy of it.
     */
    tooltip?: boolean | React.ReactNode;
    /** Which side the tooltip sits on. */
    tooltipSide?: Side;
    /**
     * Render `label` as a native `title` attribute.
     *
     * Prefer `tooltip`: the native one cannot be styled, takes about a second to
     * appear, and never shows on keyboard focus.
     */
    showTitle?: boolean;
}
/** A square button containing a single icon. */
declare const IconButton: React.ForwardRefExoticComponent<IconButtonProps & React.RefAttributes<HTMLButtonElement>>;

type InputSize = "sm" | "md" | "lg";
interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
    size?: InputSize;
    invalid?: boolean;
    /** Leading adornment — an icon, a prefix like "https://", a currency symbol. */
    startSlot?: React.ReactNode;
    /** Trailing adornment. Interactive content here stays keyboard reachable. */
    endSlot?: React.ReactNode;
    /** Applied to the bordered wrapper rather than the bare <input>. */
    wrapperClassName?: string;
}
declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    invalid?: boolean;
    /** Grow with content instead of scrolling. */
    autoResize?: boolean;
    /** Upper bound for autoResize, in rows. Beyond this it scrolls. */
    maxRows?: number;
    /** Show a live "n / max" counter. Requires maxLength. */
    showCount?: boolean;
}
declare const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
    /** Partially-checked state, for "select all" over a mixed selection. */
    indeterminate?: boolean;
    invalid?: boolean;
    size?: "sm" | "md";
    /** Inline label. Omit and use `<Field>` for a labelled block instead. */
    label?: React.ReactNode;
    description?: React.ReactNode;
}
declare const Checkbox: React.ForwardRefExoticComponent<CheckboxProps & React.RefAttributes<HTMLInputElement>>;

interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
    name?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    invalid?: boolean;
    size?: "sm" | "md";
    orientation?: "vertical" | "horizontal";
    children: React.ReactNode;
}
/**
 * A set of mutually exclusive options.
 *
 * Arrow-key navigation and the roving tab stop come from the browser's native
 * radio grouping — every child is a real `<input type="radio">` sharing a
 * `name`, so Tab enters the group once and the arrows move within it without
 * any JavaScript.
 */
declare const RadioGroup: React.ForwardRefExoticComponent<RadioGroupProps & React.RefAttributes<HTMLDivElement>>;
interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
    value: string;
    label?: React.ReactNode;
    description?: React.ReactNode;
    size?: "sm" | "md";
}
declare const Radio: React.ForwardRefExoticComponent<RadioProps & React.RefAttributes<HTMLInputElement>>;

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
    size?: "sm" | "md";
    label?: React.ReactNode;
    description?: React.ReactNode;
    /** Put the label before the control — the usual shape for a settings row. */
    labelPosition?: "start" | "end";
}
/**
 * An immediate on/off toggle.
 *
 * Built on a real checkbox with `role="switch"` so it keeps native form
 * participation and the space key, while being announced as "on/off" rather
 * than "checked/unchecked".
 *
 * Use it only for settings that apply the moment they change. Anything that
 * needs a Save button should be a Checkbox — a switch that does not take effect
 * immediately is misleading.
 */
declare const Switch: React.ForwardRefExoticComponent<SwitchProps & React.RefAttributes<HTMLInputElement>>;

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    /** Adds the required marker. */
    required?: boolean;
    /** Adds an "optional" hint — use in forms where most fields are required. */
    optional?: boolean;
    size?: "sm" | "md";
}
declare const Label: React.ForwardRefExoticComponent<LabelProps & React.RefAttributes<HTMLLabelElement>>;

interface FieldContextValue {
    /** id given to the control, referenced by the label's htmlFor. */
    controlId: string;
    descriptionId: string | undefined;
    errorId: string | undefined;
    invalid: boolean;
    required: boolean;
    disabled: boolean;
}
/**
 * Wires a control into its surrounding `<Field>`.
 *
 * Returns the id, ARIA description links, and invalid/required/disabled state
 * that the field established, so `<Field label="Email"><Input/></Field>` is
 * fully labelled and described with no ids written by hand. Controls used
 * outside a Field get an empty object and behave normally.
 *
 * Props passed directly to a control always win over the field's values —
 * inheritance is a default, not an override.
 */
declare function useFieldControl(overrides?: {
    id?: string | undefined;
    disabled?: boolean | undefined;
    required?: boolean | undefined;
    invalid?: boolean | undefined;
    "aria-describedby"?: string | undefined;
}): {
    id: string | undefined;
    disabled: boolean | undefined;
    required: boolean | undefined;
    "aria-invalid": true | undefined;
    "aria-required": true | undefined;
    "aria-describedby": string | undefined;
};

interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    label?: React.ReactNode;
    /** Persistent helper text. Always announced with the control. */
    description?: React.ReactNode;
    /** Presence marks the field invalid; announced politely on appearance. */
    error?: React.ReactNode;
    required?: boolean;
    optional?: boolean;
    disabled?: boolean;
    /** Override the generated control id. */
    id?: string;
    orientation?: "vertical" | "horizontal";
    children: React.ReactNode;
}
/**
 * Label + control + description + error, correctly associated.
 *
 * Everything a control needs to be accessible — `id`/`htmlFor`,
 * `aria-describedby`, `aria-invalid`, `aria-required` — is derived here and
 * handed to the child through context, so getting it right is the default
 * rather than something each form has to remember.
 */
declare const Field: React.ForwardRefExoticComponent<FieldProps & React.RefAttributes<HTMLDivElement>>;

interface SelectItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    value: string;
    disabled?: boolean;
    /** Shown under the label in the list; not used for the trigger's text. */
    description?: React.ReactNode;
    /** Overrides the text used for typeahead matching. */
    textValue?: string;
}
interface SelectGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    label: React.ReactNode;
}
interface SelectProps {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
    size?: "sm" | "md" | "lg";
    /** Submitted with the surrounding form via a mirrored native <select>. */
    name?: string;
    id?: string;
    className?: string;
    /** Preferred side for the list; flips automatically when it does not fit. */
    side?: "top" | "bottom";
    children: React.ReactNode;
}
declare const Select: React.ForwardRefExoticComponent<SelectProps & React.RefAttributes<HTMLButtonElement>>;
declare const SelectItem: React.ForwardRefExoticComponent<SelectItemProps & React.RefAttributes<HTMLDivElement>>;
declare const SelectGroup: React.ForwardRefExoticComponent<SelectGroupProps & React.RefAttributes<HTMLDivElement>>;
declare function SelectSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;

type Align = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around" | "evenly";
interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
    direction?: "row" | "column";
    /** Step on the 4px scale, or any CSS length. */
    gap?: number | string;
    align?: Align;
    justify?: Justify;
    wrap?: boolean;
    /** Fill the cross axis. */
    grow?: boolean;
    as?: React.ElementType;
}
/**
 * One-dimensional flex layout.
 *
 * Values are written as CSS custom properties rather than inline `display` /
 * `flex-direction`, so a stylesheet can still override the layout at a
 * breakpoint — inline styles would win over any media query.
 */
declare const Stack: React.ForwardRefExoticComponent<StackProps & React.RefAttributes<HTMLDivElement>>;

interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Fixed column count. Ignored when `minItemWidth` is set. */
    columns?: number;
    /**
     * Responsive mode: fit as many columns of at least this width as will
     * fit. Reflows on container width without a single media query.
     */
    minItemWidth?: string;
    gap?: number | string;
    /** Overrides `gap` on one axis. */
    rowGap?: number | string;
    columnGap?: number | string;
    align?: "start" | "center" | "end" | "stretch";
    as?: React.ElementType;
}
declare const Grid: React.ForwardRefExoticComponent<GridProps & React.RefAttributes<HTMLDivElement>>;

/**
 * Gradient palettes and tunings.
 *
 * This is the whole colour surface. To retint a gradient, change values here or
 * pass `config` — never the GLSL. The ramp is walked perceptually and the four
 * stops are chosen against each other rather than independently, so editing the
 * shader to change a colour reliably produces mud.
 */
interface GradientConfig {
    bgColor: string;
    colorA: string;
    colorB: string;
    colorC: string;
    colorD: string;
    /** Zoom of the whole picture — uv and the pointer together. */
    scale: number;
    speed: number;
    tilt: number;
    rock: number;
    horizon: number;
    breathe: number;
    spread: number;
    curve: number;
    direct: number;
    /** Light that has already been in the shade: falls off the *other* way, so
     *  the deep end lifts off the floor rather than dying to a flat black. */
    bounce: number;
    bounceCurve: number;
    spillCentre: number;
    spillWidth: number;
    spillFloor: number;
    amount: number;
    warp: number;
    warpScale: number;
    flow: number;
    roughness: number;
    lacunarity: number;
    motes: number;
    moteScale: number;
    ambient: number;
    contrast: number;
    midpoint: number;
    sink: number;
    glow: number;
    grain: number;
    grainAnim: number;
    /** Not decoration: a field this smooth bands visibly on an 8-bit display. */
    dither: number;
    vignette: number;
    steer: number;
    lift: number;
    sweep: number;
    cursor: number;
    parallax: number;
    /** Capped at 1 by default. Cost is quadratic in DPR for a full-screen shader. */
    maxDpr: number;
}
declare const GRADIENT_PRESETS: {
    readonly soffit: GradientConfig;
    readonly ember: GradientConfig;
    readonly haze: GradientConfig;
    readonly aurora: GradientConfig;
    readonly marble: GradientConfig;
    readonly blade: GradientConfig;
    readonly dusk: GradientConfig;
    readonly ink: GradientConfig;
};
type GradientPreset = keyof typeof GRADIENT_PRESETS;
declare const GRADIENT_PRESET_NAMES: GradientPreset[];

interface GradientProps extends Omit<React.HTMLAttributes<HTMLCanvasElement>, "children"> {
    /** Which tuning to start from. */
    preset?: GradientPreset;
    /**
     * `"preset"` uses the preset's own five colours. `"accent"` reads the theme's
     * accent tokens off the DOM instead, so the gradient retints with the accent
     * picker and with light/dark without a second set of palettes to maintain.
     */
    palette?: "preset" | "accent";
    /** Shorthand for `config.speed`. 0 freezes the field without unmounting it. */
    speed?: number;
    /** Whether the pointer steers the light. */
    interactive?: boolean;
    /** Shallow-merged over the preset — the other ~35 keys live here. */
    config?: Partial<GradientConfig>;
}
/**
 * An animated WebGL2 gradient.
 *
 * One fullscreen triangle, one fragment shader, no dependencies. Every
 * transformation happens in the shader: per frame the CPU lerps two pointer
 * scalars, uploads two uniforms and issues one `drawArrays`. That is what keeps
 * a full-screen fragment shader cheap enough to sit above the fold.
 *
 * It fills whatever you put it in — a full-height hero, a card, a sidebar — and
 * sizes itself from a `ResizeObserver` rather than the window. Where WebGL2 is
 * unavailable it paints the preset's background colour and stops; where the
 * reader has asked for reduced motion it renders one still frame instead of
 * animating.
 */
declare const Gradient: React.ForwardRefExoticComponent<GradientProps & React.RefAttributes<HTMLCanvasElement>>;

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
    /** Horizontal padding. Defaults to 4 (16px). */
    padding?: number | string;
    as?: React.ElementType;
}
/** Centred, width-limited page column. */
declare const Container: React.ForwardRefExoticComponent<ContainerProps & React.RefAttributes<HTMLDivElement>>;

interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    /** Optional text set into the rule ("or", "Advanced"). */
    label?: React.ReactNode;
    /**
     * Whether the rule carries meaning. A separator that merely tidies up the
     * visuals should stay `false` so screen readers do not announce it.
     */
    semantic?: boolean;
}
declare const Separator: React.ForwardRefExoticComponent<SeparatorProps & React.RefAttributes<HTMLDivElement>>;

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * `outlined` is the default and the right answer nearly always. `raised` adds
     * a shadow and should be reserved for surfaces that genuinely float.
     */
    variant?: "outlined" | "raised" | "ghost";
    /** Adds hover/active affordances. Requires the card to be actionable. */
    interactive?: boolean;
    as?: React.ElementType;
}
/**
 * A framed surface.
 *
 * Use it for repeated items in a collection, or for a genuinely separate tool
 * on the page. Do not use it to decorate a single block of content, and never
 * nest one card inside another — at that point the border is adding a line
 * without adding meaning.
 */
declare const Card: React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLDivElement>>;
declare const CardHeader: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    /** Pick the level that fits the page outline — not the one that looks right. */
    as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}
declare const CardTitle: React.ForwardRefExoticComponent<CardTitleProps & React.RefAttributes<HTMLHeadingElement>>;
declare const CardDescription: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>>;
declare const CardBody: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const CardFooter: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;

interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    orientation?: "horizontal" | "vertical";
    /**
     * `automatic` selects a tab as soon as the arrow keys focus it — right when
     * panels are cheap. Switch to `manual` when a panel fetches data, so arrowing
     * past three tabs does not fire three requests.
     */
    activationMode?: "automatic" | "manual";
    variant?: "line" | "solid";
}
declare const Tabs: React.ForwardRefExoticComponent<TabsProps & React.RefAttributes<HTMLDivElement>>;
interface TabListProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Required: names the tab set for screen readers. */
    "aria-label"?: string;
}
declare const TabList: React.ForwardRefExoticComponent<TabListProps & React.RefAttributes<HTMLDivElement>>;
interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    value: string;
    /** Trailing content — a count badge, a status dot. */
    badge?: React.ReactNode;
}
declare const Tab: React.ForwardRefExoticComponent<TabProps & React.RefAttributes<HTMLButtonElement>>;
interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
    value: string;
    /** Keep the panel mounted while hidden — preserves scroll position and state. */
    keepMounted?: boolean;
}
declare const TabPanel: React.ForwardRefExoticComponent<TabPanelProps & React.RefAttributes<HTMLDivElement>>;

interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
    /** `single` closes the previous section when a new one opens. */
    type?: "single" | "multiple";
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    /** In `single` mode, allow closing the open section by clicking it again. */
    collapsible?: boolean;
}
declare const Accordion: React.ForwardRefExoticComponent<AccordionProps & React.RefAttributes<HTMLDivElement>>;
interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
    value: string;
    disabled?: boolean;
}
declare const AccordionItem: React.ForwardRefExoticComponent<AccordionItemProps & React.RefAttributes<HTMLDivElement>>;
declare const AccordionTrigger: React.ForwardRefExoticComponent<React.ButtonHTMLAttributes<HTMLButtonElement> & React.RefAttributes<HTMLButtonElement>>;
declare const AccordionContent: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;

interface BreadcrumbItem {
    label: React.ReactNode;
    href?: string;
    onClick?: () => void;
}
interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
    items: BreadcrumbItem[];
    /**
     * Collapse the middle of a long trail behind an ellipsis, keeping the first
     * crumb and this many trailing ones. `0` disables collapsing.
     */
    maxVisible?: number;
    separator?: React.ReactNode;
}
/**
 * Hierarchical trail to the current page.
 *
 * The last item is rendered as text with `aria-current="page"` rather than a
 * link — linking to the page you are already on is a dead control.
 */
declare const Breadcrumb: React.ForwardRefExoticComponent<BreadcrumbProps & React.RefAttributes<HTMLElement>>;

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
    title: React.ReactNode;
    description?: React.ReactNode;
    /** Rendered above the title — usually a `<Breadcrumb>`. */
    breadcrumb?: React.ReactNode;
    /** Primary and secondary actions, right-aligned. */
    actions?: React.ReactNode;
    /** Status content shown beside the title — a Badge, a live indicator. */
    meta?: React.ReactNode;
    /** Tabs or a toolbar attached to the bottom edge. */
    footer?: React.ReactNode;
    /** Stick to the top of the scroll container. */
    sticky?: boolean;
    as?: React.ElementType;
    headingLevel?: 1 | 2 | 3;
}
/**
 * The standard top-of-page block: where you are, what this is, what you can do.
 *
 * Actions come before the title in the DOM only when they must; here they come
 * after, so screen-reader and keyboard users reach the page's name before its
 * controls. Visual order is handled by the layout, not the markup.
 */
declare const PageHeader: React.ForwardRefExoticComponent<PageHeaderProps & React.RefAttributes<HTMLElement>>;

interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    /** Visually group the controls into a single connected bar. */
    variant?: "plain" | "bordered";
    "aria-label"?: string;
}
/**
 * A grouped set of controls sharing one tab stop.
 *
 * Toolbars use the roving-tabindex pattern: Tab enters the toolbar once and
 * leaves it once, with the arrow keys moving between controls inside. Without
 * it, a formatting bar of fifteen buttons costs fifteen presses to tab past.
 *
 * Mark each control with `data-hos-item` to include it in the arrow-key order.
 * `<ToolbarButton>` does this for you.
 */
declare const Toolbar: React.ForwardRefExoticComponent<ToolbarProps & React.RefAttributes<HTMLDivElement>>;
interface ToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Toggle state — renders as aria-pressed. */
    pressed?: boolean;
    /** Only one control in the toolbar should have this. */
    defaultTabStop?: boolean;
    /**
     * A hint shown on hover and on keyboard focus.
     *
     * Toolbar controls are usually icon-only, so this is where a tooltip earns
     * its place. Wrap the toolbar in a `<TooltipProvider>` and reading along the
     * row costs one delay rather than one per button.
     */
    tooltip?: React.ReactNode;
    /** Which side the tooltip sits on. */
    tooltipSide?: Side;
}
declare const ToolbarButton: React.ForwardRefExoticComponent<ToolbarButtonProps & React.RefAttributes<HTMLButtonElement>>;
declare function ToolbarSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
/** Pushes everything after it to the far end of the toolbar. */
declare function ToolbarSpacer({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;

/**
 * Product sizes run 2xs..3xl. The four display steps are the marketing
 * layer — a hero, a section opener, a landing page. They carry their own
 * leading and negative tracking, so they are not interchangeable with the
 * product scale and should not appear inside an app surface.
 */
type TextSize = "display-xl" | "display-lg" | "display-md" | "display-sm" | "2xs" | "xs" | "sm" | "base" | "md" | "lg" | "xl" | "2xl" | "3xl";
type TextTone = "default" | "muted" | "subtle" | "accent" | "danger" | "success" | "warning";
interface TextProps extends React.HTMLAttributes<HTMLElement> {
    size?: TextSize;
    tone?: TextTone;
    weight?: "normal" | "medium" | "semibold";
    /** Tabular figures — for anything in a column that should line up. */
    numeric?: boolean;
    mono?: boolean;
    truncate?: boolean;
    /** Clamp to N lines. */
    clamp?: number;
    as?: React.ElementType;
}
/** Body text with the design system's scale and tones applied. */
declare const Text: React.ForwardRefExoticComponent<TextProps & React.RefAttributes<HTMLElement>>;
interface HeadingProps extends Omit<TextProps, "as"> {
    /**
     * Heading level. Choose it from the document outline, then set `size`
     * separately if the visual weight needs to differ — a page must not skip
     * levels just to get smaller text.
     */
    level?: 1 | 2 | 3 | 4 | 5 | 6;
}
declare const Heading: React.ForwardRefExoticComponent<HeadingProps & React.RefAttributes<HTMLHeadingElement>>;

interface KbdProps extends React.HTMLAttributes<HTMLElement> {
    /**
     * Shortcut written with `mod` for the platform's primary modifier, e.g.
     * "mod+k". Rendered as ⌘K on Apple platforms and Ctrl+K elsewhere.
     */
    keys?: string;
    size?: "sm" | "md";
}
/**
 * Renders a keyboard shortcut.
 *
 * Platform detection runs in an effect rather than during render: the server
 * has no way to know the client's platform, and branching on it during the
 * first render would produce a hydration mismatch. The non-Apple spelling is
 * rendered first and swapped after mount.
 */
declare const Kbd: React.ForwardRefExoticComponent<KbdProps & React.RefAttributes<HTMLElement>>;

interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
    /** Keeps the header visible while the body scrolls. Requires a bounded height. */
    stickyHeader?: boolean;
    /** Alternate row backgrounds. Off by default — borders usually read better. */
    zebra?: boolean;
    /** Overrides the ambient density for this table only. */
    density?: "compact" | "default" | "comfortable";
    /** Accessible name. Required unless an aria-labelledby is supplied. */
    "aria-label"?: string;
    /** Container className — the scroll wrapper, not the <table>. */
    wrapperClassName?: string;
}
/**
 * Data table.
 *
 * The table is always wrapped in its own horizontally scrollable region, which
 * is the only reliable way to keep a wide table from forcing the whole page to
 * scroll sideways. The wrapper is focusable and labelled so keyboard users can
 * actually reach that scroll area — a scrollable region with no tab stop is
 * unusable without a mouse.
 */
declare const Table: React.ForwardRefExoticComponent<TableProps & React.RefAttributes<HTMLTableElement>>;
declare const TableHead: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLTableSectionElement> & React.RefAttributes<HTMLTableSectionElement>>;
declare const TableBody: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLTableSectionElement> & React.RefAttributes<HTMLTableSectionElement>>;
declare const TableFoot: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLTableSectionElement> & React.RefAttributes<HTMLTableSectionElement>>;
interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
    selected?: boolean;
    /** Adds hover styling. Only set it when the row really does something. */
    interactive?: boolean;
}
declare const TableRow: React.ForwardRefExoticComponent<TableRowProps & React.RefAttributes<HTMLTableRowElement>>;
type SortDirection = "asc" | "desc" | null;
interface TableHeaderCellProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
    align?: "start" | "center" | "end";
    /** Right-align and use tabular figures. */
    numeric?: boolean;
    sortable?: boolean;
    /** Current sort for this column. `null` means unsorted. */
    sortDirection?: SortDirection;
    onSort?: () => void;
    /** Stop the column shrinking below this. */
    width?: number | string;
}
declare const TableHeaderCell: React.ForwardRefExoticComponent<TableHeaderCellProps & React.RefAttributes<HTMLTableCellElement>>;
interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, "align"> {
    align?: "start" | "center" | "end";
    numeric?: boolean;
    /** Truncate with an ellipsis instead of wrapping. */
    truncate?: boolean;
}
declare const TableCell: React.ForwardRefExoticComponent<TableCellProps & React.RefAttributes<HTMLTableCellElement>>;
declare function TableCaption({ className, ...props }: React.HTMLAttributes<HTMLTableCaptionElement>): React.JSX.Element;

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    tone?: BadgeTone;
    variant?: "subtle" | "solid" | "outline";
    size?: "sm" | "md";
    /** Leading status dot. */
    dot?: boolean;
    /** Renders a removal button. Makes the badge a control, not just a label. */
    onRemove?: () => void;
    removeLabel?: string;
}
/**
 * A short status or category label.
 *
 * Colour alone never carries the meaning — the text does. A tone is a
 * reinforcement, which is what keeps the component readable for the ~8% of men
 * with a colour vision deficiency.
 */
declare const Badge: React.ForwardRefExoticComponent<BadgeProps & React.RefAttributes<HTMLSpanElement>>;

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
    src?: string;
    /** Person or entity the avatar represents. Drives the alt text and initials. */
    name?: string;
    size?: AvatarSize;
    shape?: "circle" | "square";
    /** Overrides the initials derived from `name`. */
    initials?: string;
    /** Presence indicator. */
    status?: "online" | "offline" | "busy" | "away";
}
/**
 * Profile image with an initials fallback.
 *
 * The image is swapped out on error rather than left showing a broken-image
 * icon, and the fallback renders first so there is never a blank hole while the
 * image loads.
 */
declare const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLSpanElement>>;
interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Show at most this many, then a "+n" counter. */
    max?: number;
    size?: AvatarSize;
}
/** Overlapping row of avatars with an overflow count. */
declare const AvatarGroup: React.ForwardRefExoticComponent<AvatarGroupProps & React.RefAttributes<HTMLDivElement>>;

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    /** `text` sizes itself to the line-height so it sits on the text baseline. */
    variant?: "text" | "rect" | "circle";
    width?: number | string;
    height?: number | string;
    /** For `text`: render N lines, the last one short. */
    lines?: number;
    /** Static shape with no shimmer — for long lists where motion would swarm. */
    still?: boolean;
}
/**
 * Placeholder for content that has not arrived.
 *
 * Skeletons must match the shape of what replaces them. A placeholder of the
 * wrong size is worse than a spinner: the page visibly jumps when the real
 * content lands, and the user loses their place.
 *
 * The whole group is hidden from assistive tech — a screen reader announcing
 * eight empty boxes is noise. Put `aria-busy` on the region instead.
 */
declare const Skeleton: React.ForwardRefExoticComponent<SkeletonProps & React.RefAttributes<HTMLDivElement>>;

type SpinnerVariant = "ring" | "dots" | "bars";
type SpinnerSize = "xs" | "sm" | "md" | "lg";
interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
    variant?: SpinnerVariant;
    size?: SpinnerSize;
    /**
     * Announced to assistive tech. Pass `null` when the spinner sits inside
     * something that already announces the busy state (a loading Button, a
     * container with aria-busy) — otherwise screen readers say it twice.
     */
    label?: string | null;
}
/**
 * Indeterminate loading indicator.
 *
 * Pure SVG + CSS: no JS ticking a frame loop, and the animation runs on the
 * compositor, so it keeps spinning smoothly even while the main thread is busy
 * doing the very work the spinner is reporting on.
 */
declare const Spinner: React.ForwardRefExoticComponent<SpinnerProps & React.RefAttributes<SVGSVGElement>>;

interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
    /** What is missing, in the user's terms — not "No data". */
    title: React.ReactNode;
    /** Why it is empty, and what to do about it. */
    description?: React.ReactNode;
    icon?: React.ReactNode;
    /** The action that resolves the emptiness. */
    action?: {
        label: string;
        onClick: () => void;
    } | React.ReactNode;
    secondaryAction?: {
        label: string;
        onClick: () => void;
    } | React.ReactNode;
    size?: "sm" | "md";
}
/**
 * The state a collection is in before it has anything in it.
 *
 * Worth designing properly: it is the first thing every new user sees, and it
 * is the only screen that gets to explain what the feature is for.
 */
declare const EmptyState: React.ForwardRefExoticComponent<EmptyStateProps & React.RefAttributes<HTMLDivElement>>;
interface ErrorStateProps extends Omit<EmptyStateProps, "action"> {
    /** Shown in a details block — for a request id or error code, not a stack. */
    detail?: string;
    onRetry?: () => void;
    retryLabel?: string;
}
/**
 * A failed load, presented as something the user can act on.
 *
 * `detail` is for an error code or request id that support can trace. Never put
 * raw exception text, SQL, or a stack trace here — it tells the user nothing
 * and leaks the shape of the system.
 */
declare const ErrorState: React.ForwardRefExoticComponent<ErrorStateProps & React.RefAttributes<HTMLDivElement>>;

interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
    page: number;
    pageCount: number;
    onPageChange: (page: number) => void;
    /** How many pages to show either side of the current one. */
    siblingCount?: number;
    /** Hide the numbered buttons, leaving only prev/next and a count. */
    compact?: boolean;
    disabled?: boolean;
}
declare const Pagination: React.ForwardRefExoticComponent<PaginationProps & React.RefAttributes<HTMLElement>>;

interface DialogProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Accessible name. Required — a dialog with no name is unidentifiable. */
    title: React.ReactNode;
    /** Supporting text, wired to aria-describedby. */
    description?: React.ReactNode;
    children?: React.ReactNode;
    /** Buttons for the footer. Primary action last, matching platform order. */
    footer?: React.ReactNode;
    size?: "sm" | "md" | "lg" | "xl";
    /** Suppress the close button — only for flows the user must complete. */
    hideCloseButton?: boolean;
    /** Block Escape and outside-click. Use sparingly and never without a reason. */
    dismissible?: boolean;
    /** Focus this on open instead of the first tabbable element. */
    initialFocusRef?: React.RefObject<HTMLElement | null>;
    className?: string;
}
/**
 * A modal dialog.
 *
 * Modal means three things, all handled here: focus is trapped inside, the page
 * behind cannot be scrolled, and the content behind is inert to pointer input.
 * A "modal" missing any of those traps keyboard users behind a visual barrier
 * they cannot get past.
 */
declare function Dialog({ open, defaultOpen, onOpenChange, title, description, children, footer, size, hideCloseButton, dismissible, initialFocusRef, className, }: DialogProps): React.JSX.Element | null;
interface ConfirmDialogProps extends Omit<DialogProps, "footer" | "children"> {
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void | Promise<void>;
    onCancel?: () => void;
    /** Styles the confirm button as destructive. */
    destructive?: boolean;
    children?: React.ReactNode;
}
/**
 * A dialog asking the user to confirm one action.
 *
 * Focus starts on Cancel rather than Confirm: for a destructive action, the
 * default should be the safe one, so a stray Enter cannot delete anything.
 */
declare function ConfirmDialog({ confirmLabel, cancelLabel, onConfirm, onCancel, destructive, onOpenChange, children, ...props }: ConfirmDialogProps): React.JSX.Element;

interface DrawerProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Which edge it slides from. */
    side?: "left" | "right" | "top" | "bottom";
    title: React.ReactNode;
    description?: React.ReactNode;
    children?: React.ReactNode;
    footer?: React.ReactNode;
    size?: "sm" | "md" | "lg" | "full";
    hideCloseButton?: boolean;
    dismissible?: boolean;
    /**
     * Leave the page interactive behind the drawer. Turns off the focus trap,
     * the scroll lock and the backdrop — for an inspector panel the user works
     * alongside, rather than a modal task.
     */
    modal?: boolean;
    initialFocusRef?: React.RefObject<HTMLElement | null>;
    className?: string;
}
/**
 * A panel anchored to one edge of the viewport.
 *
 * Modal by default, with the same three obligations as `Dialog`. Set
 * `modal={false}` for a non-blocking side panel — and when you do, the page
 * behind stays fully usable, which is the entire point.
 */
declare function Drawer({ open, defaultOpen, onOpenChange, side, title, description, children, footer, size, hideCloseButton, dismissible, modal, initialFocusRef, className, }: DrawerProps): React.JSX.Element | null;

interface PopoverProps {
    /** The element the popover anchors to. Must accept a ref and props. */
    trigger: React.ReactElement;
    children: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    side?: Side;
    align?: Align$1;
    sideOffset?: number;
    alignOffset?: number;
    showArrow?: boolean;
    /**
     * Trap focus inside while open. Correct for a popover containing a form;
     * leave off for one that is purely informational.
     */
    trapFocus?: boolean;
    /** Accessible name for the popover surface. */
    label?: string;
    className?: string;
}
/**
 * A non-modal panel anchored to a trigger.
 *
 * The trigger is part of the layer for dismissal purposes — without that, a
 * click on an open popover's own trigger would be seen as an outside click,
 * closing it on pointerdown, and the trigger's click handler would immediately
 * reopen it. The panel appears to flicker and never closes.
 */
declare function Popover({ trigger, children, open, defaultOpen, onOpenChange, side, align, sideOffset, alignOffset, showArrow, trapFocus, label, className, }: PopoverProps): React.JSX.Element;

interface MenuProps {
    trigger: React.ReactElement;
    children: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    side?: Side;
    align?: Align$1;
    sideOffset?: number;
    label?: string;
    className?: string;
}
/**
 * A dropdown list of actions.
 *
 * Distinct from a Select: a menu fires commands, a select edits a value. That
 * difference is why menu items are `menuitem` (activated, then the menu closes)
 * rather than `option` (selected, and the choice persists) — screen readers
 * describe the two very differently.
 */
declare function Menu({ trigger, children, open, defaultOpen, onOpenChange, side, align, sideOffset, label, className, }: MenuProps): React.JSX.Element;
interface MenuItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    onSelect?: () => void;
    disabled?: boolean;
    /** Styles the item as destructive. */
    destructive?: boolean;
    icon?: React.ReactNode;
    /** Right-aligned hint — usually a `<Kbd>`. */
    shortcut?: React.ReactNode;
    /** Keep the menu open after activation, for a toggle. */
    closeOnSelect?: boolean;
    textValue?: string;
}
declare const MenuItem: React.ForwardRefExoticComponent<MenuItemProps & React.RefAttributes<HTMLDivElement>>;
interface MenuCheckboxItemProps extends Omit<MenuItemProps, "icon"> {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}
declare const MenuCheckboxItem: React.ForwardRefExoticComponent<MenuCheckboxItemProps & React.RefAttributes<HTMLDivElement>>;
declare function MenuLabel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
declare function MenuSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element;
declare function MenuGroup({ label, className, children, ...props }: React.HTMLAttributes<HTMLDivElement> & {
    label?: React.ReactNode;
}): React.JSX.Element;

interface TooltipProviderProps {
    children: React.ReactNode;
    /** How long to wait before the first tooltip in a group appears. */
    delayDuration?: number;
    /**
     * How long the group stays "warm" after one closes. Move to another control
     * inside this window and its tooltip appears at once.
     *
     * This is what makes tooltips usable on a toolbar. Without it, reading a row
     * of eight icons means eight separate waits, and people stop reading them.
     * Set to 0 to make every tooltip serve its full delay.
     */
    skipDelayDuration?: number;
    /** Turn every tooltip in the subtree off — for touch-first surfaces. */
    disabled?: boolean;
}
declare function TooltipProvider({ children, delayDuration, skipDelayDuration, disabled, }: TooltipProviderProps): React.JSX.Element;
interface TooltipProps {
    /** The element the tooltip describes. */
    children: React.ReactElement;
    /** Tooltip text. Keep it short — this is a hint, not documentation. */
    content: React.ReactNode;
    side?: Side;
    align?: Align$1;
    sideOffset?: number;
    /** Delay before showing, in ms. Overrides the provider's `delayDuration`. */
    delay?: number;
    showArrow?: boolean;
    disabled?: boolean;
    className?: string;
}
/**
 * A hint shown on hover or focus.
 *
 * Two rules this component enforces, both of which tooltips routinely get
 * wrong:
 *
 * 1. It appears on keyboard focus, not only on hover — a hover-only tooltip
 *    is invisible to anyone not using a mouse.
 * 2. It never holds the only copy of information the user needs, and never
 *    anything interactive. There is no way to move a pointer into it, and it
 *    does not exist at all on touch devices.
 *
 * For an icon-only button, prefer `IconButton`'s `label`: that gives the
 * control a real accessible name. A tooltip supplements a name; it is not one.
 */
declare function Tooltip({ children, content, side, align, sideOffset, delay, showArrow, disabled, className, }: TooltipProps): React.JSX.Element;

type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";
interface ToastOptions {
    title: React.ReactNode;
    description?: React.ReactNode;
    tone?: ToastTone;
    /** Milliseconds before auto-dismiss. `0` keeps it until dismissed. */
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Supply your own to replace an existing toast instead of stacking one. */
    id?: string;
}
interface ToastContextValue {
    toast: (options: ToastOptions) => string;
    dismiss: (id: string) => void;
    dismissAll: () => void;
}
type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
interface ToastProviderProps {
    children: React.ReactNode;
    position?: ToastPosition;
    /** Oldest toasts are dropped past this many. */
    max?: number;
    defaultDuration?: number;
}
/**
 * Transient feedback about something that just happened.
 *
 * The viewport is a single `aria-live` region that exists from mount, rather
 * than one created per toast: a live region inserted at the same moment as its
 * content is frequently never announced, which is the most common reason
 * hand-rolled toasts are silent to screen readers.
 *
 * Never put information here that the user must act on — toasts vanish, cannot
 * be recalled, and are easy to miss. Use an Alert or a Dialog for that.
 */
declare function ToastProvider({ children, position, max, defaultDuration, }: ToastProviderProps): React.JSX.Element;
/**
 * Access the toast queue.
 *
 * Throws when there is no `<ToastProvider>` above it — silently doing nothing
 * would mean a feature that works locally and drops messages in production.
 */
declare function useToast(): ToastContextValue;

type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";
interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
    tone?: AlertTone;
    title?: React.ReactNode;
    /** Replaces the default tone icon. Pass `null` to remove it. */
    icon?: React.ReactNode | null;
    /** Renders a dismiss button. */
    onDismiss?: () => void;
    /** Buttons or links. Keep to one or two. */
    actions?: React.ReactNode;
    variant?: "subtle" | "outline";
}
/**
 * An inline message about the state of the page or a piece of it.
 *
 * `danger` and `warning` get `role="alert"`, which interrupts a screen reader
 * immediately; everything else gets `role="status"`, which waits for a natural
 * pause. Marking every message as an alert trains users to ignore all of them.
 *
 * For transient feedback about something the user just did, use a Toast.
 */
declare const Alert: React.ForwardRefExoticComponent<AlertProps & React.RefAttributes<HTMLDivElement>>;

interface PortalProps {
    children: React.ReactNode;
    /** Defaults to `document.body`. */
    container?: Element | null;
    /** Render in place instead of portalling — useful inside an existing layer. */
    disabled?: boolean;
}
/**
 * Renders children into another part of the DOM tree.
 *
 * Overlays portal to `document.body` so they escape ancestor `overflow: hidden`
 * and stacking contexts — a `transform` or `filter` anywhere above them would
 * otherwise trap a `position: fixed` panel inside that ancestor's box.
 *
 * Mounting is deferred to an effect so the server and the first client render
 * agree (both emit nothing), avoiding a hydration mismatch.
 */
declare function Portal({ children, container, disabled }: PortalProps): React.JSX.Element | null;

interface SlotProps extends React.HTMLAttributes<HTMLElement> {
    children?: React.ReactNode;
}
/**
 * Renders its props onto its single child instead of emitting a wrapper.
 *
 * Powers `asChild` across the library: `<Button asChild><Link/></Button>` gives
 * a real anchor with the button's styling, keyboard behaviour and ARIA, instead
 * of an anchor nested inside a button — which is invalid HTML and breaks
 * activation semantics.
 */
declare const Slot: React.ForwardRefExoticComponent<SlotProps & React.RefAttributes<HTMLElement>>;

/**
 * Keeps an element mounted until its exit animation finishes.
 *
 * The contract every overlay in this library follows:
 *   1. the component renders `data-state="open" | "closed"` from the *prop*
 *   2. CSS attaches enter/exit `@keyframes` to those two states
 *   3. this hook unmounts on `animationend`
 *
 * Exit transitions are deliberately animation-based rather than
 * transition-based: `animationend` fires reliably even when the element is
 * being removed, whereas a transition on an unmounting node frequently never
 * completes. If the element has no exit animation, unmount is synchronous.
 */
declare function usePresence(present: boolean): {
    isPresent: boolean;
    /**
     * The mounted element, or null before it exists.
     *
     * `Portal` mounts its children a commit later than the one that flipped
     * `present`, so an effect keyed only on `present` runs while the panel is
     * still absent from the DOM. Depend on this instead when the work needs the
     * element — focusing an item, measuring it — and it will run on the commit
     * where the element actually appears.
     */
    node: HTMLElement | null;
    ref: (node: HTMLElement | null) => void;
};

interface UseFocusTrapOptions {
    enabled: boolean;
    containerRef: React.RefObject<HTMLElement | null>;
    /** Focus this instead of the first tabbable when the trap engages. */
    initialFocusRef?: React.RefObject<HTMLElement | null>;
    /** Focus this on release instead of whatever was focused before. */
    returnFocusRef?: React.RefObject<HTMLElement | null>;
    /** Skip moving focus in on open (a menu that keeps focus on its trigger). */
    autoFocus?: boolean;
    /** Skip restoring focus on close. */
    returnFocus?: boolean;
}
/**
 * Confines Tab focus to a container while it is open, then gives focus back.
 *
 * Three separate obligations, all required for a modal to be usable by keyboard
 * and screen-reader users:
 *   1. move focus in on open, so the next Tab starts inside the layer
 *   2. wrap Tab / Shift+Tab at the boundaries
 *   3. restore focus to the trigger on close, so the user is not dumped at the
 *      top of the document
 *
 * A `focusin` guard backs up (2), because focus can also arrive from outside
 * without a keypress — browser find-in-page, autofill dropdowns, and
 * programmatic `.focus()` calls in application code.
 */
declare function useFocusTrap({ enabled, containerRef, initialFocusRef, returnFocusRef, autoFocus, returnFocus, }: UseFocusTrapOptions): void;

interface UseDismissableOptions {
    enabled: boolean;
    onDismiss: () => void;
    /**
     * Everything that counts as "inside". Always include the trigger as well as
     * the panel — otherwise clicking an open popover's trigger dismisses on
     * pointerdown and the trigger's own click handler immediately reopens it.
     */
    refs: Array<React.RefObject<HTMLElement | null>>;
    closeOnEscape?: boolean;
    closeOnOutsidePointer?: boolean;
    closeOnFocusOutside?: boolean;
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    onPointerDownOutside?: (event: PointerEvent) => void;
}
/**
 * Escape-to-close and click-outside-to-close, layered correctly.
 *
 * Both behaviours check the shared layer stack first, so a menu opened inside a
 * dialog closes only the menu; a second Escape then closes the dialog.
 *
 * A component that also traps focus must call `useFocusTrap` *before* this
 * hook. Layers are pushed in effect order, which is hook-call order, and this
 * one only acts while its layer is on top — so a trap registered afterwards
 * buries it and silently kills both Escape and click-outside.
 */
declare function useDismissable({ enabled, onDismiss, refs, closeOnEscape, closeOnOutsidePointer, closeOnFocusOutside, onEscapeKeyDown, onPointerDownOutside, }: UseDismissableOptions): void;

type Orientation = "horizontal" | "vertical" | "both";
interface UseRovingFocusOptions {
    containerRef: React.RefObject<HTMLElement | null>;
    /** Which arrow keys move focus. Menus are vertical, tabs usually horizontal. */
    orientation?: Orientation;
    /** Wrap from last to first. */
    loop?: boolean;
    /** Jump to an item by typing its label. Menus and selects want this. */
    typeahead?: boolean;
    /** Overridable so a component can scope to its own items. */
    itemSelector?: string;
    /**
     * Move focus to the item under the pointer.
     *
     * Menus and listboxes need this. Without it the mouse lights one row through
     * `:hover` while the keyboard's focus lights another, and the user sees two
     * highlighted rows at once — one following the cursor, one left behind.
     * Tab strips and toolbars do not want it: there, hovering a tab is not the
     * same act as selecting it.
     */
    focusOnHover?: boolean;
    /** Called with the item that received focus. */
    onFocusItem?: (item: HTMLElement, index: number) => void;
}
/**
 * Arrow-key navigation over a group of items.
 *
 * "Roving" refers to the tabindex pattern behind it: exactly one item in the
 * group is tabbable at a time, so Tab moves *past* the whole group rather than
 * through every item in it, and the arrows move within. Components own the
 * `tabIndex` values; this hook owns the key handling and focus movement.
 */
declare function useRovingFocus({ containerRef, orientation, loop, typeahead, itemSelector, focusOnHover, onFocusItem, }: UseRovingFocusOptions): {
    onKeyDown: (event: React.KeyboardEvent) => void;
    onMouseDown: (event: React.MouseEvent) => void;
    onPointerMove: (event: React.PointerEvent) => void;
    focusItemAt: (index: number) => void;
    getItems: () => HTMLElement[];
};

declare function lock(): void;
declare function unlock(): void;
/** Prevents background scroll while a modal layer is open. */
declare function useScrollLock(enabled: boolean): void;
/** Escape hatch for imperative flows outside React's lifecycle. */
declare const scrollLock: {
    lock: typeof lock;
    unlock: typeof unlock;
};

type ClassValue = string | number | null | undefined | false | ClassValue[];
/**
 * Joins class names, skipping falsy values.
 *
 * Returns `undefined` rather than `""` when nothing survives, so React omits
 * the attribute entirely instead of emitting `class=""` into the markup.
 */
declare function cx(...inputs: ClassValue[]): string | undefined;

interface UseControllableStateParams<T> {
    /** Controlled value. Passing anything other than `undefined` takes control. */
    value?: T | undefined;
    /** Initial value when uncontrolled. */
    defaultValue: T;
    onChange?: ((value: T) => void) | undefined;
}
/**
 * One state hook that works controlled or uncontrolled, chosen by whether
 * `value` is `undefined`. Every stateful component in the library uses it, so
 * `<Dialog open onOpenChange>` and `<Dialog defaultOpen>` are both valid without
 * the component branching on it.
 */
declare function useControllableState<T>({ value, defaultValue, onChange, }: UseControllableStateParams<T>): [T, (next: React.SetStateAction<T>) => void];

type PossibleRef<T> = React.Ref<T> | undefined;
/** Fans one node out to several refs (a forwarded ref plus an internal one). */
declare function composeRefs<T>(...refs: PossibleRef<T>[]): (node: T | null) => void;
declare function useComposedRefs<T>(...refs: PossibleRef<T>[]): (node: T | null) => void;

export { ACCENTS, type Accent, Accordion, AccordionContent, AccordionItem, type AccordionItemProps, type AccordionProps, AccordionTrigger, Alert, type AlertProps, type AlertTone, type Align$1 as Align, Avatar, AvatarGroup, type AvatarGroupProps, type AvatarProps, type AvatarSize, Badge, type BadgeProps, type BadgeTone, Breadcrumb, type BreadcrumbItem, type BreadcrumbProps, Button, type ButtonProps, type ButtonSize, type ButtonVariant, Card, CardBody, CardDescription, CardFooter, CardHeader, type CardProps, CardTitle, type CardTitleProps, Checkbox, type CheckboxProps, type ClassValue, ConfirmDialog, type ConfirmDialogProps, Container, type ContainerProps, type Density, Dialog, type DialogProps, Drawer, type DrawerProps, EmptyState, type EmptyStateProps, ErrorState, type ErrorStateProps, Field, type FieldContextValue, type FieldProps, GRADIENT_PRESETS, GRADIENT_PRESET_NAMES, Gradient, type GradientConfig, type GradientPreset, type GradientProps, Grid, type GridProps, Heading, type HeadingProps, IconButton, type IconButtonProps, Input, type InputProps, type InputSize, Kbd, type KbdProps, Label, type LabelProps, Menu, MenuCheckboxItem, type MenuCheckboxItemProps, MenuGroup, MenuItem, type MenuItemProps, MenuLabel, type MenuProps, MenuSeparator, PageHeader, type PageHeaderProps, Pagination, type PaginationProps, Popover, type PopoverProps, Portal, type PortalProps, Radio, RadioGroup, type RadioGroupProps, type RadioProps, Select, SelectGroup, type SelectGroupProps, SelectItem, type SelectItemProps, type SelectProps, SelectSeparator, Separator, type SeparatorProps, type Side, Skeleton, type SkeletonProps, Slot, type SlotProps, type SortDirection, Spinner, type SpinnerProps, type SpinnerSize, type SpinnerVariant, Stack, type StackProps, Switch, type SwitchProps, Tab, TabList, type TabListProps, TabPanel, type TabPanelProps, type TabProps, Table, TableBody, TableCaption, TableCell, type TableCellProps, TableFoot, TableHead, TableHeaderCell, type TableHeaderCellProps, type TableProps, TableRow, type TableRowProps, Tabs, type TabsProps, Text, type TextProps, type TextSize, type TextTone, Textarea, type TextareaProps, type Theme, ThemeProvider, type ThemeProviderProps, ThemeScript, type ThemeScriptProps, type ToastOptions, type ToastPosition, ToastProvider, type ToastProviderProps, type ToastTone, Toolbar, ToolbarButton, type ToolbarButtonProps, type ToolbarProps, ToolbarSeparator, ToolbarSpacer, Tooltip, type TooltipProps, TooltipProvider, type TooltipProviderProps, type UseAnchorPositionOptions, type UseDismissableOptions, type UseFocusTrapOptions, type UseRovingFocusOptions, composeRefs, cx, scrollLock, useAnchorPosition, useComposedRefs, useControllableState, useDismissable, useFieldControl, useFocusTrap, usePresence, useRovingFocus, useScrollLock, useTheme, useToast };
