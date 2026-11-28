"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useComposedRefs } from "../../lib/compose-refs";
import { useControllableState } from "../../lib/use-controllable-state";
import { useEventCallback } from "../../lib/use-event-callback";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useRovingFocus } from "../../primitives/use-roving-focus";

interface TabsContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
  baseId: string;
  orientation: "horizontal" | "vertical";
  activationMode: "automatic" | "manual";
  variant: "line" | "solid";
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabs(component: string): TabsContextValue {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error(`<${component}> must be rendered inside <Tabs>.`);
  }
  return context;
}

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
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

export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value,
    defaultValue,
    onValueChange,
    orientation = "horizontal",
    activationMode = "automatic",
    variant = "line",
    className,
    children,
    ...props
  },
  ref,
) {
  const baseId = React.useId();
  const [selected, setSelected] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: onValueChange as ((v: string | undefined) => void) | undefined,
  });

  const context = React.useMemo<TabsContextValue>(
    () => ({
      value: selected,
      setValue: setSelected,
      baseId,
      orientation,
      activationMode,
      variant,
    }),
    [selected, setSelected, baseId, orientation, activationMode, variant],
  );

  return (
    <TabsContext.Provider value={context}>
      <div
        ref={ref}
        className={cx("hos-tabs", className)}
        data-orientation={orientation}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

export interface TabListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Required: names the tab set for screen readers. */
  "aria-label"?: string;
}

export const TabList = React.forwardRef<HTMLDivElement, TabListProps>(
  function TabList({ className, children, ...props }, ref) {
    const {
      value: selected,
      orientation,
      activationMode,
      setValue,
      variant,
    } = useTabs("TabList");
    const listRef = React.useRef<HTMLDivElement>(null);
    const composedRef = useComposedRefs(ref, listRef);

    const roving = useRovingFocus({
      containerRef: listRef,
      orientation,
      loop: true,
      onFocusItem: (item) => {
        if (activationMode !== "automatic") return;
        const next = item.dataset.value;
        if (next) setValue(next);
      },
    });

    /**
     * Parks the one indicator on the selected tab.
     *
     * The list owns a single line rather than every tab owning its own,
     * because those are different gestures: n underlines means the old one
     * disappears and a new one appears somewhere else, while one underline
     * travels — and travel is what the eye already expects from a thing that
     * moved. All this writes is the geometry; the CSS does the moving.
     */
    const measure = useEventCallback(() => {
      const list = listRef.current;
      if (!list) return;

      const tab =
        variant === "line"
          ? list.querySelector<HTMLElement>('[role="tab"][data-selected]')
          : null;

      // No selection yet, or a variant that draws its own selected state.
      if (!tab) {
        list.removeAttribute("data-indicator");
        return;
      }

      const vertical = orientation === "vertical";
      // offsetTop/offsetLeft are measured against the list, which `position:
      // relative` makes the offset parent. Unlike getBoundingClientRect they
      // are layout coordinates, so a horizontally scrolled tablist needs no
      // correction: the absolutely positioned indicator scrolls with them.
      const pos = vertical ? tab.offsetTop : tab.offsetLeft;
      const size = vertical ? tab.offsetHeight : tab.offsetWidth;

      list.style.setProperty("--hos-tabs-indicator-pos", `${pos}px`);
      list.style.setProperty("--hos-tabs-indicator-size", `${size}px`);
      list.setAttribute("data-indicator", "");
    });

    // Before paint, so a selection never shows for a frame at the old spot.
    // `children` covers tabs being added, removed, or relabelled.
    useIsomorphicLayoutEffect(measure, [selected, orientation, variant, children, measure]);

    React.useEffect(() => {
      const list = listRef.current;
      if (!list) return;

      let cancelled = false;
      let frame = 0;

      // Travel stays off until a frame after the first measurement, otherwise
      // the indicator's entrance is a slide across the tablist from x=0.
      const enableTravel = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (!cancelled) list.setAttribute("data-animate", "");
        });
      };

      // A relayout moves the target without the selection changing, and
      // nothing about that reads as travel — so snap, then re-arm.
      const resync = () => {
        if (cancelled) return;
        list.removeAttribute("data-animate");
        measure();
        enableTravel();
      };

      enableTravel();

      const observer =
        typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resync);
      observer?.observe(list);

      // A webfont swapping in resizes the tabs, and where the list's width is
      // set by its container that is a resize the observer never sees.
      document.fonts?.ready.then(resync, () => {});

      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        observer?.disconnect();
      };
    }, [measure]);

    return (
      <div
        ref={composedRef}
        role="tablist"
        aria-orientation={orientation}
        className={cx("hos-tabs__list", className)}
        data-orientation={orientation}
        data-variant={variant}
        onKeyDown={roving.onKeyDown}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  /** Trailing content — a count badge, a status dot. */
  badge?: React.ReactNode;
}

export const Tab = React.forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { value, badge, className, children, disabled, ...props },
  ref,
) {
  const { value: selected, setValue, baseId, variant } = useTabs("Tab");
  const isSelected = selected === value;

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      className={cx("hos-tabs__tab", className)}
      data-hos-item=""
      data-value={value}
      data-variant={variant}
      data-selected={isSelected || undefined}
      data-disabled={disabled || undefined}
      aria-selected={isSelected}
      aria-controls={`${baseId}-panel-${value}`}
      // The roving tab stop: only the selected tab is reachable with Tab, so
      // the key moves past the whole tablist into the panel rather than
      // stepping through every tab in it.
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      onClick={() => setValue(value)}
      {...props}
    >
      <span className="hos-tabs__tab-label">{children}</span>
      {badge != null && <span className="hos-tabs__tab-badge">{badge}</span>}
    </button>
  );
});

export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel mounted while hidden — preserves scroll position and state. */
  keepMounted?: boolean;
}

export const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(
  function TabPanel({ value, keepMounted, className, children, ...props }, ref) {
    const { value: selected, baseId } = useTabs("TabPanel");
    const isSelected = selected === value;

    if (!isSelected && !keepMounted) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`${baseId}-panel-${value}`}
        aria-labelledby={`${baseId}-tab-${value}`}
        className={cx("hos-tabs__panel", className)}
        hidden={!isSelected}
        // Panels are focusable so that Tab out of the tablist lands on the
        // content it controls; -1 keeps them out of the tab sequence otherwise.
        tabIndex={isSelected ? 0 : -1}
        {...props}
      >
        {children}
      </div>
    );
  },
);
