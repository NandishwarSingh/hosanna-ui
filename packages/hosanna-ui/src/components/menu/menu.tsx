"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useControllableState } from "../../lib/use-controllable-state";
import { Portal } from "../../primitives/portal";
import { Slot } from "../../primitives/slot";
import {
  useAnchorPosition,
  type Align,
  type Side,
} from "../../primitives/use-anchor-position";
import { useDismissable } from "../../primitives/use-dismissable";
import { usePresence } from "../../primitives/use-presence";
import { useRovingFocus } from "../../primitives/use-roving-focus";

interface MenuContextValue {
  close: () => void;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

export interface MenuProps {
  trigger: React.ReactElement;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: Side;
  align?: Align;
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
export function Menu({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  label,
  className,
}: MenuProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const triggerRef = React.useRef<HTMLElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const menuId = React.useId();

  const { isPresent, node: contentNode, ref: presenceRef } = usePresence(isOpen);

  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: contentRef,
    enabled: isPresent,
    side,
    align,
    sideOffset,
  });

  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [triggerRef, contentRef],
  });

  const roving = useRovingFocus({
    containerRef: contentRef,
    orientation: "vertical",
    typeahead: true,
    loop: true,
    focusOnHover: true,
  });

  const close = React.useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, [setOpen]);

  // Which end to start from depends on how the menu was opened: ArrowUp on the
  // trigger should land on the last item, everything else on the first.
  const openFrom = React.useRef<"first" | "last">("first");

  // Keyed on `contentNode`, not on `isOpen` alone: the menu is portalled, so on
  // the commit that opens it there is nothing in the DOM yet to focus.
  React.useEffect(() => {
    if (!isOpen || !contentNode) return;
    const frame = requestAnimationFrame(() => {
      const items = roving.getItems();
      roving.focusItemAt(openFrom.current === "last" ? items.length - 1 : 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, contentNode, roving]);

  const onTriggerKeyDown = (event: React.KeyboardEvent) => {
    if (isOpen) return;
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFrom.current = "first";
      setOpen(true);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openFrom.current = "last";
      setOpen(true);
    }
  };

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      close();
      return;
    }
    roving.onKeyDown(event);
  };

  const state = isOpen ? "open" : "closed";
  const context = React.useMemo<MenuContextValue>(() => ({ close }), [close]);

  return (
    <MenuContext.Provider value={context}>
      <Slot
        ref={triggerRef}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => {
          openFrom.current = "first";
          setOpen((previous) => !previous);
        }}
        onKeyDown={onTriggerKeyDown}
      >
        {trigger}
      </Slot>

      {isPresent && (
        <Portal>
          <div
            ref={(node) => {
              contentRef.current = node;
              presenceRef(node);
            }}
            id={menuId}
            role="menu"
            aria-label={label}
            aria-orientation="vertical"
            className={cx("hos-menu", className)}
            data-state={state}
            data-side={resolved.side}
            onKeyDown={onMenuKeyDown}
            onMouseDown={roving.onMouseDown}
            onPointerMove={roving.onPointerMove}
            tabIndex={-1}
          >
            {children}
          </div>
        </Portal>
      )}
    </MenuContext.Provider>
  );
}

export interface MenuItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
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

export const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(
  function MenuItem(
    {
      onSelect,
      disabled,
      destructive,
      icon,
      shortcut,
      closeOnSelect = true,
      textValue,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const menu = React.useContext(MenuContext);

    const activate = () => {
      if (disabled) return;
      onSelect?.();
      if (closeOnSelect) menu?.close();
    };

    return (
      <div
        ref={ref}
        role="menuitem"
        className={cx("hos-menu__item", className)}
        data-hos-item=""
        data-disabled={disabled || undefined}
        data-destructive={destructive || undefined}
        data-hos-label={
          textValue ?? (typeof children === "string" ? children : undefined)
        }
        aria-disabled={disabled}
        tabIndex={-1}
        onClick={activate}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            activate();
          }
        }}
        {...props}
      >
        {icon && (
          <span className="hos-menu__item-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="hos-menu__item-label">{children}</span>
        {shortcut && <span className="hos-menu__item-shortcut">{shortcut}</span>}
      </div>
    );
  },
);

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, "icon"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(
  function MenuCheckboxItem(
    { checked = false, onCheckedChange, onSelect, className, children, ...props },
    ref,
  ) {
    return (
      <MenuItem
        ref={ref}
        role="menuitemcheckbox"
        aria-checked={checked}
        className={cx("hos-menu__item--checkbox", className)}
        // A toggle stays open: the user is usually setting several at once.
        closeOnSelect={false}
        onSelect={() => {
          onCheckedChange?.(!checked);
          onSelect?.();
        }}
        icon={
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            data-checked={checked || undefined}
            className="hos-menu__check"
          >
            <path
              d="M3 8.5l3.5 3.5L13 5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        }
        {...props}
      >
        {children}
      </MenuItem>
    );
  },
);

export function MenuLabel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("hos-menu__label", className)} {...props} />;
}

export function MenuSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      className={cx("hos-menu__separator", className)}
      {...props}
    />
  );
}

export function MenuGroup({
  label,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { label?: React.ReactNode }) {
  const labelId = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={cx("hos-menu__group", className)}
      {...props}
    >
      {label && (
        <div className="hos-menu__label" id={labelId}>
          {label}
        </div>
      )}
      {children}
    </div>
  );
}
