"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";

interface AccordionContextValue {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
  baseId: string;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);
const ItemContext = React.createContext<{ value: string; open: boolean } | null>(null);

export interface AccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** `single` closes the previous section when a new one opens. */
  type?: "single" | "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** In `single` mode, allow closing the open section by clicking it again. */
  collapsible?: boolean;
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  function Accordion(
    {
      type = "single",
      value,
      defaultValue = [],
      onValueChange,
      collapsible = true,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const baseId = React.useId();
    const [open, setOpen] = useControllableState<string[]>({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const toggle = React.useCallback(
      (item: string) => {
        setOpen((current) => {
          const isOpen = current.includes(item);

          if (type === "single") {
            if (isOpen) return collapsible ? [] : current;
            return [item];
          }

          return isOpen ? current.filter((v) => v !== item) : [...current, item];
        });
      },
      [setOpen, type, collapsible],
    );

    const context = React.useMemo<AccordionContextValue>(
      () => ({ isOpen: (item) => open.includes(item), toggle, baseId }),
      [open, toggle, baseId],
    );

    return (
      <AccordionContext.Provider value={context}>
        <div ref={ref} className={cx("hos-accordion", className)} {...props}>
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  function AccordionItem({ value, disabled, className, children, ...props }, ref) {
    const accordion = React.useContext(AccordionContext);
    if (!accordion) {
      throw new Error("<AccordionItem> must be rendered inside <Accordion>.");
    }

    const open = accordion.isOpen(value);

    return (
      <ItemContext.Provider value={{ value, open }}>
        <div
          ref={ref}
          className={cx("hos-accordion__item", className)}
          data-state={open ? "open" : "closed"}
          data-disabled={disabled || undefined}
          {...props}
        >
          {children}
        </div>
      </ItemContext.Provider>
    );
  },
);

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(function AccordionTrigger({ className, children, ...props }, ref) {
  const accordion = React.useContext(AccordionContext);
  const item = React.useContext(ItemContext);
  if (!accordion || !item) {
    throw new Error("<AccordionTrigger> must be rendered inside <AccordionItem>.");
  }

  return (
    // The heading wrapper is required: without it, screen-reader users cannot
    // jump between sections with the heading navigation shortcut, which is the
    // main way an accordion is actually navigated.
    <h3 className="hos-accordion__heading">
      <button
        ref={ref}
        type="button"
        className={cx("hos-accordion__trigger", className)}
        id={`${accordion.baseId}-trigger-${item.value}`}
        aria-expanded={item.open}
        aria-controls={`${accordion.baseId}-content-${item.value}`}
        onClick={() => accordion.toggle(item.value)}
        {...props}
      >
        <span className="hos-accordion__trigger-label">{children}</span>
        <svg
          className="hos-accordion__chevron"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </h3>
  );
});

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function AccordionContent({ className, children, ...props }, ref) {
  const accordion = React.useContext(AccordionContext);
  const item = React.useContext(ItemContext);
  if (!accordion || !item) {
    throw new Error("<AccordionContent> must be rendered inside <AccordionItem>.");
  }

  return (
    <div
      ref={ref}
      role="region"
      id={`${accordion.baseId}-content-${item.value}`}
      aria-labelledby={`${accordion.baseId}-trigger-${item.value}`}
      className={cx("hos-accordion__content", className)}
      data-state={item.open ? "open" : "closed"}
      // Stays mounted so the height animation has something to collapse.
      // `inert` — not `hidden` — removes it from the tab order and the
      // accessibility tree: `hidden` implies display:none, which would kill the
      // transition and make closing snap shut instead of animating.
      inert={!item.open}
      {...props}
    >
      <div className="hos-accordion__content-inner">{children}</div>
    </div>
  );
});
