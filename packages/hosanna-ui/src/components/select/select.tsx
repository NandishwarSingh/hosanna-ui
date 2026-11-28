"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { Portal } from "../../primitives/portal";
import { useAnchorPosition } from "../../primitives/use-anchor-position";
import { useDismissable } from "../../primitives/use-dismissable";
import { usePresence } from "../../primitives/use-presence";
import { useRovingFocus } from "../../primitives/use-roving-focus";
import { useFieldControl } from "../field/field-context";

interface SelectContextValue {
  value: string | undefined;
  select: (value: string) => void;
  close: () => void;
  size: "sm" | "md" | "lg";
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

export interface SelectItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  value: string;
  disabled?: boolean;
  /** Shown under the label in the list; not used for the trigger's text. */
  description?: React.ReactNode;
  /** Overrides the text used for typeahead matching. */
  textValue?: string;
}

export interface SelectGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
}

export interface SelectProps {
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

interface OptionMeta {
  value: string;
  label: React.ReactNode;
  disabled: boolean;
}

/**
 * Walks the children for `<SelectItem>` elements.
 *
 * The trigger has to display the selected option's label before the list has
 * ever opened, and items only mount while the list is open — so a
 * register-on-mount approach cannot work here. Reading the tree at render time
 * instead means the trigger is correct on first paint, including during SSR.
 *
 * The trade-off: items produced by a wrapper component rather than written as
 * `<SelectItem>` directly are invisible to this walk. Pass such options through
 * a plain array instead.
 */
function collectOptions(
  children: React.ReactNode,
  out: OptionMeta[] = [],
): OptionMeta[] {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;

    if (child.type === SelectItem) {
      const props = child.props as SelectItemProps;
      out.push({
        value: props.value,
        label: props.children,
        disabled: Boolean(props.disabled),
      });
      return;
    }

    const nested = (child.props as { children?: React.ReactNode })?.children;
    if (nested) collectOptions(nested, out);
  });
  return out;
}

export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  function Select(
    {
      value,
      defaultValue,
      onValueChange,
      placeholder = "Select…",
      disabled,
      invalid,
      required,
      size = "md",
      name,
      id,
      className,
      side = "bottom",
      children,
    },
    forwardedRef,
  ) {
    const field = useFieldControl({ id, disabled, required, invalid });
    const [open, setOpen] = React.useState(false);
    const [selected, setSelected] = useControllableState<string | undefined>({
      value,
      defaultValue,
      onChange: onValueChange as ((v: string | undefined) => void) | undefined,
    });

    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const listRef = React.useRef<HTMLDivElement>(null);
    const listboxId = React.useId();

    const options = React.useMemo(() => collectOptions(children), [children]);
    const selectedOption = options.find((option) => option.value === selected);

    const { isPresent, node: listNode, ref: presenceRef } = usePresence(open);

    const resolved = useAnchorPosition({
      anchorRef: triggerRef,
      floatingRef: listRef,
      enabled: isPresent,
      side,
      align: "start",
      sideOffset: 4,
      matchAnchorWidth: true,
    });

    useDismissable({
      enabled: isPresent,
      onDismiss: () => setOpen(false),
      refs: [triggerRef, listRef],
    });

    const roving = useRovingFocus({
      containerRef: listRef,
      orientation: "vertical",
      typeahead: true,
      loop: true,
      focusOnHover: true,
    });

    const close = React.useCallback(() => {
      setOpen(false);
      // Focus must come back to the trigger — otherwise it is left on a node
      // that is about to be removed, and the browser drops it to <body>.
      triggerRef.current?.focus({ preventScroll: true });
    }, []);

    const select = React.useCallback(
      (next: string) => {
        setSelected(next);
        close();
      },
      [setSelected, close],
    );

    // Read through a ref below: this should happen when the list opens, and
    // only then. Depending on `selected` directly meant a selection change
    // while open re-ran it and dragged focus off whatever the user had arrowed
    // or typed their way to.
    const selectedRef = React.useRef(selected);
    selectedRef.current = selected;

    // Focus the selected option when the list opens, so arrow keys continue
    // from where the user is rather than from the top. Keyed on `listNode`
    // rather than on `open` alone: the list is portalled, so on the commit that
    // opens it there is nothing in the DOM yet to focus.
    React.useEffect(() => {
      if (!open || !listNode) return;
      const frame = requestAnimationFrame(() => {
        const items = roving.getItems();
        const index = items.findIndex(
          (item) => item.dataset.value === selectedRef.current,
        );
        roving.focusItemAt(index >= 0 ? index : 0);
      });
      return () => cancelAnimationFrame(frame);
    }, [open, listNode, roving]);

    const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (open) return;
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
      }
    };

    const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Tab") {
        // The list is portalled to <body>, so letting Tab through would jump
        // focus to the end of the document. Close and hand focus back instead.
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      roving.onKeyDown(event);
    };

    const context = React.useMemo<SelectContextValue>(
      () => ({ value: selected, select, close, size }),
      [selected, select, close, size],
    );

    return (
      <SelectContext.Provider value={context}>
        <button
          ref={(node) => {
            triggerRef.current = node;
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          }}
          type="button"
          role="combobox"
          className={cx("hos-select", className)}
          data-size={size}
          data-open={open || undefined}
          data-placeholder={selectedOption ? undefined : ""}
          data-invalid={field["aria-invalid"] || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          {...field}
          onClick={() => setOpen((previous) => !previous)}
          onKeyDown={onTriggerKeyDown}
        >
          <span className="hos-select__value">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronIcon className="hos-select__chevron" />
        </button>

        {/* A real <select> mirrors the value so the control participates in
         * native form submission, reset, and browser autofill — none of which a
         * button plus a listbox provides on its own. */}
        {name && (
          <select
            className="hos-sr-only"
            tabIndex={-1}
            aria-hidden="true"
            name={name}
            required={required}
            disabled={field.disabled}
            value={selected ?? ""}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="" />
            {options.map((option) => (
              <option key={option.value} value={option.value} />
            ))}
          </select>
        )}

        {isPresent && (
          <Portal>
            <div
              ref={(node) => {
                listRef.current = node;
                presenceRef(node);
              }}
              id={listboxId}
              role="listbox"
              className="hos-select__list"
              data-state={open ? "open" : "closed"}
              data-side={resolved.side}
              data-size={size}
              aria-label={placeholder}
              onKeyDown={onListKeyDown}
              onMouseDown={roving.onMouseDown}
              onPointerMove={roving.onPointerMove}
            >
              {children}
            </div>
          </Portal>
        )}
      </SelectContext.Provider>
    );
  },
);

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  function SelectItem(
    { value, disabled, description, textValue, className, children, ...props },
    ref,
  ) {
    const context = React.useContext(SelectContext);
    const isSelected = context?.value === value;

    return (
      <div
        ref={ref}
        role="option"
        className={cx("hos-select__item", className)}
        data-hos-item=""
        data-value={value}
        data-disabled={disabled || undefined}
        data-selected={isSelected || undefined}
        data-hos-label={
          textValue ?? (typeof children === "string" ? children : undefined)
        }
        aria-selected={isSelected}
        // Every option is focusable but none is tabbable — the roving-focus
        // pattern. Tab leaves the list; the arrows move within it.
        tabIndex={disabled ? undefined : -1}
        onClick={() => {
          if (disabled) return;
          context?.select(value);
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            context?.select(value);
          }
        }}
        {...props}
      >
        <span className="hos-select__item-text">
          <span className="hos-select__item-label">{children}</span>
          {description && (
            <span className="hos-select__item-description">{description}</span>
          )}
        </span>
        <CheckIcon className="hos-select__item-check" />
      </div>
    );
  },
);

export const SelectGroup = React.forwardRef<HTMLDivElement, SelectGroupProps>(
  function SelectGroup({ label, className, children, ...props }, ref) {
    const labelId = React.useId();
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={labelId}
        className={cx("hos-select__group", className)}
        {...props}
      >
        <div className="hos-select__group-label" id={labelId}>
          {label}
        </div>
        {children}
      </div>
    );
  },
);

export function SelectSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="presentation"
      className={cx("hos-select__separator", className)}
      {...props}
    />
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8.5l3.5 3.5L13 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
