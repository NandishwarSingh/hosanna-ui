"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { Portal } from "../../primitives/portal";
import { Slot } from "../../primitives/slot";
import {
  useAnchorPosition,
  type Align,
  type Side,
} from "../../primitives/use-anchor-position";
import { usePresence } from "../../primitives/use-presence";

/**
 * Shared open/close timing for a whole tree of tooltips.
 *
 * Optional — a `<Tooltip>` without a provider keeps its own delay and nothing
 * else changes.
 */
interface TooltipConfig {
  delayDuration: number;
  disabled: boolean;
  /** True while a tooltip was on screen recently enough to skip the delay. */
  isWarm: () => boolean;
  onOpen: () => void;
  onClose: () => void;
}

const NO_PROVIDER: TooltipConfig = {
  delayDuration: 400,
  disabled: false,
  isWarm: () => false,
  onOpen: () => {},
  onClose: () => {},
};

const TooltipConfigContext = React.createContext<TooltipConfig>(NO_PROVIDER);

export interface TooltipProviderProps {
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

export function TooltipProvider({
  children,
  delayDuration = 400,
  skipDelayDuration = 300,
  disabled = false,
}: TooltipProviderProps) {
  const warmRef = React.useRef(false);
  const coolTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCool = () => {
    if (coolTimerRef.current) {
      clearTimeout(coolTimerRef.current);
      coolTimerRef.current = null;
    }
  };

  React.useEffect(() => () => clearCool(), []);

  const config = React.useMemo<TooltipConfig>(
    () => ({
      delayDuration,
      disabled,
      isWarm: () => warmRef.current,
      onOpen: () => {
        clearCool();
        warmRef.current = true;
      },
      onClose: () => {
        clearCool();
        if (skipDelayDuration <= 0) {
          warmRef.current = false;
          return;
        }
        coolTimerRef.current = setTimeout(() => {
          warmRef.current = false;
          coolTimerRef.current = null;
        }, skipDelayDuration);
      },
    }),
    [delayDuration, skipDelayDuration, disabled],
  );

  return (
    <TooltipConfigContext.Provider value={config}>
      {children}
    </TooltipConfigContext.Provider>
  );
}

export interface TooltipProps {
  /** The element the tooltip describes. */
  children: React.ReactElement;
  /** Tooltip text. Keep it short — this is a hint, not documentation. */
  content: React.ReactNode;
  side?: Side;
  align?: Align;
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
export function Tooltip({
  children,
  content,
  side = "top",
  align = "center",
  sideOffset = 6,
  delay,
  showArrow = true,
  disabled = false,
  className,
}: TooltipProps) {
  const config = React.useContext(TooltipConfigContext);
  const resolvedDelay = delay ?? config.delayDuration;
  const isDisabled = disabled || config.disabled;

  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLElement>(null);
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = React.useId();

  const { isPresent, ref: presenceRef } = usePresence(open && !isDisabled);

  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: tooltipRef,
    enabled: isPresent,
    side,
    align,
    sideOffset,
    collisionPadding: 8,
  });

  const clear = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clear, [clear]);

  // The provider is told about open and close *synchronously*, not from an
  // effect. Moving between two adjacent triggers dispatches pointerleave and
  // pointerenter in the same batch, so an effect cleanup would still be pending
  // when the next tooltip asks whether the group is warm — and every tooltip
  // would read as warm no matter what `skipDelayDuration` said.
  const openRef = React.useRef(false);

  const reveal = React.useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    config.onOpen();
    setOpen(true);
  }, [config]);

  const show = React.useCallback(
    (immediate = false) => {
      if (isDisabled) return;
      clear();
      // `isWarm` is what turns a row of icons into one continuous read: the
      // group already paid the delay, so the next one is not a fresh intent.
      if (immediate || resolvedDelay <= 0 || config.isWarm()) {
        reveal();
        return;
      }
      timerRef.current = setTimeout(reveal, resolvedDelay);
    },
    [clear, resolvedDelay, isDisabled, config, reveal],
  );

  const hide = React.useCallback(() => {
    clear();
    if (openRef.current) {
      openRef.current = false;
      config.onClose();
    }
    setOpen(false);
  }, [clear, config]);

  // Unmounting while open must still release the group, or it stays warm for
  // ever and every later tooltip skips its delay.
  React.useEffect(
    () => () => {
      if (openRef.current) {
        openRef.current = false;
        config.onClose();
      }
    },
    [config],
  );

  // Escape dismisses the tooltip without moving focus — the user may want to
  // read what is underneath it while keeping the control focused.
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, hide]);

  return (
    <>
      <Slot
        ref={triggerRef}
        // `describedby`, not `labelledby`: the tooltip adds detail to a control
        // that must already have a name of its own.
        aria-describedby={isPresent ? tooltipId : undefined}
        onPointerEnter={() => show()}
        onPointerLeave={hide}
        // Keyboard focus shows it immediately — a user who tabbed here has
        // already committed to this control and should not wait.
        onFocus={() => show(true)}
        onBlur={hide}
        onPointerDown={hide}
      >
        {children}
      </Slot>

      {isPresent && (
        <Portal>
          <div
            ref={(node) => {
              tooltipRef.current = node;
              presenceRef(node);
            }}
            id={tooltipId}
            role="tooltip"
            className={cx("hos-tooltip", className)}
            data-state={open ? "open" : "closed"}
            data-side={resolved.side}
          >
            {content}
            {showArrow && <span className="hos-tooltip__arrow" aria-hidden="true" />}
          </div>
        </Portal>
      )}
    </>
  );
}
