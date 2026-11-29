"use client";
import * as React10 from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import { createPortal } from 'react-dom';

// src/components/theme/theme-provider.tsx
var useIsomorphicLayoutEffect = typeof document !== "undefined" ? React10.useLayoutEffect : React10.useEffect;
var ACCENTS = [
  "blue",
  "violet",
  "teal",
  "green",
  "amber",
  "rose"
];
var ThemeContext = React10.createContext(null);
function systemTheme() {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultDensity = "default",
  defaultAccent = "blue",
  storageKey = "hosanna-theme",
  target
}) {
  const [theme, setThemeState] = React10.useState(defaultTheme);
  const [density, setDensityState] = React10.useState(defaultDensity);
  const [accent, setAccentState] = React10.useState(defaultAccent);
  const [resolvedTheme, setResolvedTheme] = React10.useState(
    defaultTheme === "system" ? "dark" : defaultTheme
  );
  React10.useEffect(() => {
    if (!storageKey) return;
    try {
      const storedTheme = localStorage.getItem(storageKey);
      const storedDensity = localStorage.getItem(
        `${storageKey}-density`
      );
      const storedAccent = localStorage.getItem(
        `${storageKey}-accent`
      );
      if (storedTheme) setThemeState(storedTheme);
      if (storedDensity) setDensityState(storedDensity);
      if (storedAccent) setAccentState(storedAccent);
    } catch {
    }
  }, [storageKey]);
  useIsomorphicLayoutEffect(() => {
    const element = target?.() ?? document.documentElement;
    const resolved = theme === "system" ? systemTheme() : theme;
    element.setAttribute("data-theme", resolved);
    element.setAttribute("data-density", density);
    element.setAttribute("data-accent", accent);
    setResolvedTheme(resolved);
  }, [theme, density, accent, target]);
  React10.useEffect(() => {
    if (theme !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      const resolved = systemTheme();
      (target?.() ?? document.documentElement).setAttribute("data-theme", resolved);
      setResolvedTheme(resolved);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [theme, target]);
  const setTheme = React10.useCallback(
    (next) => {
      setThemeState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, next);
      } catch {
      }
    },
    [storageKey]
  );
  const setDensity = React10.useCallback(
    (next) => {
      setDensityState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(`${storageKey}-density`, next);
      } catch {
      }
    },
    [storageKey]
  );
  const setAccent = React10.useCallback(
    (next) => {
      setAccentState(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(`${storageKey}-accent`, next);
      } catch {
      }
    },
    [storageKey]
  );
  const context = React10.useMemo(
    () => ({ theme, resolvedTheme, setTheme, density, setDensity, accent, setAccent }),
    [theme, resolvedTheme, setTheme, density, setDensity, accent, setAccent]
  );
  return /* @__PURE__ */ jsx(ThemeContext.Provider, { value: context, children });
}
function useTheme() {
  const context = React10.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme() requires a <ThemeProvider> ancestor.");
  }
  return context;
}
function ThemeScript({
  defaultTheme = "system",
  defaultAccent = "blue",
  storageKey = "hosanna-theme"
}) {
  const script = `
(function(){try{
  var t = localStorage.getItem(${JSON.stringify(storageKey)}) || ${JSON.stringify(defaultTheme)};
  var d = localStorage.getItem(${JSON.stringify(`${storageKey}-density`)}) || "default";
  var a = localStorage.getItem(${JSON.stringify(`${storageKey}-accent`)}) || ${JSON.stringify(defaultAccent)};
  if (t === "system") {
    t = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.setAttribute("data-density", d);
  document.documentElement.setAttribute("data-accent", a);
}catch(e){}})();`.trim();
  return /* @__PURE__ */ jsx("script", { dangerouslySetInnerHTML: { __html: script }, suppressHydrationWarning: true });
}

// src/lib/cx.ts
function cx(...inputs) {
  let out = "";
  for (const input of inputs) {
    if (!input && input !== 0) continue;
    const part = Array.isArray(input) ? cx(...input) : String(input);
    if (!part) continue;
    out = out ? `${out} ${part}` : part;
  }
  return out || void 0;
}
function setRef(ref, value) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref !== null && ref !== void 0) {
    ref.current = value;
  }
}
function composeRefs(...refs) {
  return (node) => {
    for (const ref of refs) setRef(ref, node);
  };
}
function useComposedRefs(...refs) {
  return React10.useCallback(composeRefs(...refs), refs);
}

// src/primitives/slot.tsx
var Slot = React10.forwardRef(
  function Slot2(props, forwardedRef) {
    const { children, ...slotProps } = props;
    if (!React10.isValidElement(children)) {
      if (process.env.NODE_ENV !== "production" && children != null) {
        console.error(
          "[hosanna-ui] `asChild` expects exactly one React element child. Received: " + typeof children
        );
      }
      return null;
    }
    const childProps = children.props;
    const childRef = children.ref;
    return React10.cloneElement(children, {
      ...mergeProps(slotProps, childProps),
      ref: forwardedRef ? composeRefs(forwardedRef, childRef) : childRef
    });
  }
);
function mergeProps(slotProps, childProps) {
  const merged = { ...slotProps, ...childProps };
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];
    const isHandler = /^on[A-Z]/.test(key);
    if (isHandler) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args) => {
          childValue(...args);
          slotValue(...args);
        };
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue;
      }
    } else if (key === "style") {
      merged[key] = {
        ...slotValue,
        ...childValue
      };
    } else if (key === "className") {
      merged[key] = cx(slotValue, childValue);
    }
  }
  return merged;
}
var SIZE_PX = { xs: 12, sm: 14, md: 16, lg: 20 };
var Spinner = React10.forwardRef(
  function Spinner2({ variant = "ring", size = "md", label = "Loading", className, ...props }, ref) {
    const px = SIZE_PX[size];
    const a11y = label === null ? { "aria-hidden": true } : { role: "status", "aria-label": label };
    return /* @__PURE__ */ jsxs(
      "svg",
      {
        ref,
        className: cx("hos-spinner", className),
        "data-variant": variant,
        "data-size": size,
        width: px,
        height: px,
        viewBox: "0 0 24 24",
        fill: "none",
        ...a11y,
        ...props,
        children: [
          variant === "ring" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(
              "circle",
              {
                className: "hos-spinner__track",
                cx: "12",
                cy: "12",
                r: "9",
                strokeWidth: "2.5"
              }
            ),
            /* @__PURE__ */ jsx(
              "circle",
              {
                className: "hos-spinner__indicator",
                cx: "12",
                cy: "12",
                r: "9",
                strokeWidth: "2.5",
                strokeLinecap: "round"
              }
            )
          ] }),
          variant === "dots" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("circle", { className: "hos-spinner__dot", cx: "5", cy: "12", r: "2.5" }),
            /* @__PURE__ */ jsx("circle", { className: "hos-spinner__dot", cx: "12", cy: "12", r: "2.5" }),
            /* @__PURE__ */ jsx("circle", { className: "hos-spinner__dot", cx: "19", cy: "12", r: "2.5" })
          ] }),
          variant === "bars" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("rect", { className: "hos-spinner__bar", x: "3", y: "8", width: "3.5", height: "8", rx: "1.75" }),
            /* @__PURE__ */ jsx("rect", { className: "hos-spinner__bar", x: "10.25", y: "8", width: "3.5", height: "8", rx: "1.75" }),
            /* @__PURE__ */ jsx("rect", { className: "hos-spinner__bar", x: "17.5", y: "8", width: "3.5", height: "8", rx: "1.75" })
          ] })
        ]
      }
    );
  }
);
var Button = React10.forwardRef(
  function Button2({
    variant = "secondary",
    size = "md",
    loading = false,
    loadingLabel,
    startIcon,
    endIcon,
    fullWidth,
    asChild,
    className,
    children,
    disabled,
    onClick,
    type,
    ...props
  }, ref) {
    const blocked = loading || disabled;
    const handleClick = (event) => {
      if (blocked) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    };
    const decorate = (label) => /* @__PURE__ */ jsxs(Fragment, { children: [
      loading ? /* @__PURE__ */ jsx(
        Spinner,
        {
          className: "hos-button__spinner",
          size: size === "lg" ? "md" : "sm",
          label: null
        }
      ) : startIcon !== void 0 && startIcon !== null && /* @__PURE__ */ jsx("span", { className: "hos-button__icon", "aria-hidden": "true", children: startIcon }),
      label !== void 0 && label !== null && /* @__PURE__ */ jsx("span", { className: "hos-button__label", children: label }),
      !loading && endIcon !== void 0 && endIcon !== null && /* @__PURE__ */ jsx("span", { className: "hos-button__icon", "aria-hidden": "true", children: endIcon }),
      loading && /* @__PURE__ */ jsx("span", { className: "hos-sr-only", children: loadingLabel ?? "Loading" })
    ] });
    const shared = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref,
      className: cx("hos-button", className),
      "data-variant": variant,
      "data-size": size,
      "data-loading": loading || void 0,
      "data-full-width": fullWidth || void 0,
      "data-hos-focus": "",
      "aria-disabled": loading || void 0,
      "aria-busy": loading || void 0,
      onClick: handleClick,
      ...props
    };
    if (asChild) {
      const child = React10.Children.only(children);
      return /* @__PURE__ */ jsx(Slot, { ...shared, children: React10.cloneElement(child, void 0, decorate(child.props.children)) });
    }
    return /* @__PURE__ */ jsx(
      "button",
      {
        ...shared,
        type: type ?? "button",
        disabled,
        children: decorate(children)
      }
    );
  }
);

// src/lib/dom.ts
var canUseDOM = typeof document !== "undefined";
function ownerDocument(node) {
  return node?.ownerDocument ?? document;
}
function ownerWindow(node) {
  return ownerDocument(node).defaultView ?? window;
}
function contains(container, node) {
  if (!container || !node) return false;
  if (container.contains(node)) return true;
  let current = node;
  while (current) {
    if (current === container) return true;
    const root = current.getRootNode?.();
    current = root instanceof ShadowRoot ? root.host : null;
  }
  return false;
}
function activeElement(doc = document) {
  let active = doc.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}
function Portal({ children, container, disabled }) {
  const [mounted, setMounted] = React10.useState(false);
  React10.useEffect(() => setMounted(true), []);
  if (disabled) return /* @__PURE__ */ jsx(Fragment, { children });
  if (!mounted || !canUseDOM) return null;
  return createPortal(children, container ?? document.body);
}
var OPPOSITE = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left"
};
function useAnchorPosition({
  anchorRef,
  floatingRef,
  enabled,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 8,
  flip = true,
  shift = true,
  matchAnchorWidth = false
}) {
  const [resolved, setResolved] = React10.useState({
    side,
    align
  });
  const optionsRef = React10.useRef({
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    flip,
    shift,
    matchAnchorWidth
  });
  optionsRef.current = {
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    flip,
    shift,
    matchAnchorWidth
  };
  const update = React10.useCallback(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!anchor || !floating) return;
    const opts = optionsRef.current;
    const win = ownerWindow(floating);
    const viewportWidth = win.document.documentElement.clientWidth;
    const viewportHeight = win.document.documentElement.clientHeight;
    const anchorRect = anchor.getBoundingClientRect();
    const floatWidth = floating.offsetWidth;
    const floatHeight = floating.offsetHeight;
    const pad = opts.collisionPadding;
    const space2 = {
      top: anchorRect.top - pad,
      bottom: viewportHeight - anchorRect.bottom - pad,
      left: anchorRect.left - pad,
      right: viewportWidth - anchorRect.right - pad
    };
    let finalSide = opts.side;
    const isVertical = (s) => s === "top" || s === "bottom";
    const needed = (isVertical(finalSide) ? floatHeight : floatWidth) + opts.sideOffset;
    if (opts.flip && space2[finalSide] < needed) {
      const opposite = OPPOSITE[finalSide];
      if (space2[opposite] > space2[finalSide]) finalSide = opposite;
    }
    const vertical = isVertical(finalSide);
    let x;
    let y;
    if (finalSide === "top") {
      y = anchorRect.top - floatHeight - opts.sideOffset;
      x = 0;
    } else if (finalSide === "bottom") {
      y = anchorRect.bottom + opts.sideOffset;
      x = 0;
    } else if (finalSide === "left") {
      x = anchorRect.left - floatWidth - opts.sideOffset;
      y = 0;
    } else {
      x = anchorRect.right + opts.sideOffset;
      y = 0;
    }
    const crossSize = vertical ? floatWidth : floatHeight;
    const anchorStart = vertical ? anchorRect.left : anchorRect.top;
    const anchorSize = vertical ? anchorRect.width : anchorRect.height;
    let cross;
    if (opts.align === "start") {
      cross = anchorStart + opts.alignOffset;
    } else if (opts.align === "end") {
      cross = anchorStart + anchorSize - crossSize - opts.alignOffset;
    } else {
      cross = anchorStart + anchorSize / 2 - crossSize / 2 + opts.alignOffset;
    }
    if (opts.shift) {
      const limit = vertical ? viewportWidth : viewportHeight;
      cross = Math.max(pad, Math.min(cross, limit - crossSize - pad));
    }
    if (vertical) x = cross;
    else y = cross;
    if (vertical) {
      y = Math.max(pad, Math.min(y, viewportHeight - floatHeight - pad));
    } else {
      x = Math.max(pad, Math.min(x, viewportWidth - floatWidth - pad));
    }
    const dpr = win.devicePixelRatio || 1;
    const snap = (value) => Math.round(value * dpr) / dpr;
    floating.style.position = "fixed";
    floating.style.top = "0";
    floating.style.left = "0";
    floating.style.transform = `translate3d(${snap(x)}px, ${snap(y)}px, 0)`;
    const anchorCentre = anchorStart + anchorSize / 2;
    const arrowInset = 12;
    const arrowPos = Math.max(
      arrowInset,
      Math.min(anchorCentre - cross, crossSize - arrowInset)
    );
    floating.style.setProperty(
      vertical ? "--hos-arrow-x" : "--hos-arrow-y",
      `${snap(arrowPos)}px`
    );
    const availableHeight = vertical ? finalSide === "bottom" ? viewportHeight - anchorRect.bottom - opts.sideOffset - pad : anchorRect.top - opts.sideOffset - pad : viewportHeight - 2 * pad;
    floating.style.setProperty(
      "--hos-available-height",
      `${Math.max(0, Math.floor(availableHeight))}px`
    );
    if (opts.matchAnchorWidth) {
      floating.style.setProperty("--hos-anchor-width", `${anchorRect.width}px`);
    }
    const originX = vertical ? `${snap(arrowPos)}px` : finalSide === "left" ? "100%" : "0";
    const originY = vertical ? finalSide === "top" ? "100%" : "0" : `${snap(arrowPos)}px`;
    floating.style.setProperty("--hos-transform-origin", `${originX} ${originY}`);
    setResolved(
      (prev) => prev.side === finalSide && prev.align === opts.align ? prev : { side: finalSide, align: opts.align }
    );
  }, [anchorRef, floatingRef]);
  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let frame = 0;
    let waitFrame = 0;
    let teardown;
    const start = () => {
      if (cancelled) return;
      const anchor = anchorRef.current;
      const floating = floatingRef.current;
      if (!anchor || !floating) {
        waitFrame = requestAnimationFrame(start);
        return;
      }
      update();
      const win = ownerWindow(floating);
      const schedule = () => {
        if (frame) return;
        frame = win.requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      };
      win.addEventListener("scroll", schedule, true);
      win.addEventListener("resize", schedule);
      const observer = new ResizeObserver(schedule);
      observer.observe(anchor);
      observer.observe(floating);
      teardown = () => {
        if (frame) win.cancelAnimationFrame(frame);
        win.removeEventListener("scroll", schedule, true);
        win.removeEventListener("resize", schedule);
        observer.disconnect();
      };
    };
    start();
    return () => {
      cancelled = true;
      if (waitFrame) cancelAnimationFrame(waitFrame);
      teardown?.();
    };
  }, [enabled, update, anchorRef, floatingRef]);
  useIsomorphicLayoutEffect(() => {
    if (enabled) update();
  });
  return resolved;
}
function usePresence(present) {
  const [node, setNode] = React10.useState(null);
  const [isPresent, setIsPresent] = React10.useState(present);
  useIsomorphicLayoutEffect(() => {
    if (present) {
      setIsPresent(true);
      return;
    }
    if (!node) {
      setIsPresent(false);
      return;
    }
    const styles = getComputedStyle(node);
    const hasExitAnimation = styles.animationName !== "none" && styles.display !== "none" && parseFloat(styles.animationDuration) > 0;
    if (!hasExitAnimation) {
      setIsPresent(false);
      return;
    }
    const handleEnd = (event) => {
      if (event.target !== node) return;
      setIsPresent(false);
    };
    node.addEventListener("animationend", handleEnd);
    node.addEventListener("animationcancel", handleEnd);
    return () => {
      node.removeEventListener("animationend", handleEnd);
      node.removeEventListener("animationcancel", handleEnd);
    };
  }, [present, node]);
  return { isPresent, node, ref: setNode };
}
var NO_PROVIDER = {
  delayDuration: 400,
  disabled: false,
  isWarm: () => false,
  onOpen: () => {
  },
  onClose: () => {
  }
};
var TooltipConfigContext = React10.createContext(NO_PROVIDER);
function TooltipProvider({
  children,
  delayDuration = 400,
  skipDelayDuration = 300,
  disabled = false
}) {
  const warmRef = React10.useRef(false);
  const coolTimerRef = React10.useRef(null);
  const clearCool = () => {
    if (coolTimerRef.current) {
      clearTimeout(coolTimerRef.current);
      coolTimerRef.current = null;
    }
  };
  React10.useEffect(() => () => clearCool(), []);
  const config = React10.useMemo(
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
      }
    }),
    [delayDuration, skipDelayDuration, disabled]
  );
  return /* @__PURE__ */ jsx(TooltipConfigContext.Provider, { value: config, children });
}
function Tooltip({
  children,
  content,
  side = "top",
  align = "center",
  sideOffset = 6,
  delay,
  showArrow = true,
  disabled = false,
  className
}) {
  const config = React10.useContext(TooltipConfigContext);
  const resolvedDelay = delay ?? config.delayDuration;
  const isDisabled2 = disabled || config.disabled;
  const [open, setOpen] = React10.useState(false);
  const triggerRef = React10.useRef(null);
  const tooltipRef = React10.useRef(null);
  const timerRef = React10.useRef(null);
  const tooltipId = React10.useId();
  const { isPresent, ref: presenceRef } = usePresence(open && !isDisabled2);
  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: tooltipRef,
    enabled: isPresent,
    side,
    align,
    sideOffset,
    collisionPadding: 8
  });
  const clear = React10.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);
  React10.useEffect(() => clear, [clear]);
  const openRef = React10.useRef(false);
  const reveal = React10.useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    config.onOpen();
    setOpen(true);
  }, [config]);
  const show = React10.useCallback(
    (immediate = false) => {
      if (isDisabled2) return;
      clear();
      if (immediate || resolvedDelay <= 0 || config.isWarm()) {
        reveal();
        return;
      }
      timerRef.current = setTimeout(reveal, resolvedDelay);
    },
    [clear, resolvedDelay, isDisabled2, config, reveal]
  );
  const hide = React10.useCallback(() => {
    clear();
    if (openRef.current) {
      openRef.current = false;
      config.onClose();
    }
    setOpen(false);
  }, [clear, config]);
  React10.useEffect(
    () => () => {
      if (openRef.current) {
        openRef.current = false;
        config.onClose();
      }
    },
    [config]
  );
  React10.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, hide]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      Slot,
      {
        ref: triggerRef,
        "aria-describedby": isPresent ? tooltipId : void 0,
        onPointerEnter: () => show(),
        onPointerLeave: hide,
        onFocus: () => show(true),
        onBlur: hide,
        onPointerDown: hide,
        children
      }
    ),
    isPresent && /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsxs(
      "div",
      {
        ref: (node) => {
          tooltipRef.current = node;
          presenceRef(node);
        },
        id: tooltipId,
        role: "tooltip",
        className: cx("hos-tooltip", className),
        "data-state": open ? "open" : "closed",
        "data-side": resolved.side,
        children: [
          content,
          showArrow && /* @__PURE__ */ jsx("span", { className: "hos-tooltip__arrow", "aria-hidden": "true" })
        ]
      }
    ) })
  ] });
}
var IconButton = React10.forwardRef(
  function IconButton2({ icon, label, tooltip, tooltipSide = "top", showTitle, className, ...props }, ref) {
    const button = /* @__PURE__ */ jsx(
      Button,
      {
        ref,
        className: cx("hos-icon-button", className),
        "aria-label": label,
        title: showTitle ? label : void 0,
        ...props,
        children: /* @__PURE__ */ jsx("span", { className: "hos-icon-button__icon", "aria-hidden": "true", children: icon })
      }
    );
    if (!tooltip) return button;
    return /* @__PURE__ */ jsx(Tooltip, { content: tooltip === true ? label : tooltip, side: tooltipSide, children: button });
  }
);
var FieldContext = React10.createContext(null);
function useFieldControl(overrides) {
  const field = React10.useContext(FieldContext);
  const describedBy = [
    overrides?.["aria-describedby"],
    field?.descriptionId,
    // The error is referenced rather than made the label, so screen readers
    // read "Email, edit text, must be a school address" instead of losing
    // the field's actual name.
    field?.invalid ? field.errorId : void 0
  ].filter(Boolean).join(" ") || void 0;
  const invalid = overrides?.invalid ?? field?.invalid ?? false;
  const required = overrides?.required ?? field?.required;
  const disabled = overrides?.disabled ?? field?.disabled;
  return {
    id: overrides?.id ?? field?.controlId,
    disabled,
    required,
    "aria-invalid": invalid || void 0,
    "aria-required": required || void 0,
    "aria-describedby": describedBy
  };
}
var Input = React10.forwardRef(
  function Input2({
    size = "md",
    invalid,
    startSlot,
    endSlot,
    className,
    wrapperClassName,
    disabled,
    required,
    id,
    "aria-describedby": describedBy,
    ...props
  }, ref) {
    const field = useFieldControl({ id, disabled, required, invalid, "aria-describedby": describedBy });
    const innerRef = React10.useRef(null);
    const focusInput = (event) => {
      if (event.target === event.currentTarget) innerRef.current?.focus();
    };
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("hos-input", wrapperClassName),
        "data-size": size,
        "data-invalid": field["aria-invalid"] || void 0,
        "data-disabled": field.disabled || void 0,
        onMouseDown: focusInput,
        children: [
          startSlot != null && /* @__PURE__ */ jsx("span", { className: "hos-input__slot", "data-position": "start", children: startSlot }),
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: (node) => {
                innerRef.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
              },
              className: cx("hos-input__control", className),
              ...field,
              ...props
            }
          ),
          endSlot != null && /* @__PURE__ */ jsx("span", { className: "hos-input__slot", "data-position": "end", children: endSlot })
        ]
      }
    );
  }
);
var Textarea = React10.forwardRef(
  function Textarea2({
    invalid,
    autoResize = false,
    maxRows,
    showCount = false,
    className,
    disabled,
    required,
    id,
    rows = 3,
    maxLength,
    value,
    defaultValue,
    onChange,
    "aria-describedby": describedBy,
    ...props
  }, ref) {
    const field = useFieldControl({ id, disabled, required, invalid, "aria-describedby": describedBy });
    const innerRef = React10.useRef(null);
    const composedRef = useComposedRefs(ref, innerRef);
    const [count, setCount] = React10.useState(
      () => String(value ?? defaultValue ?? "").length
    );
    const resize = React10.useCallback(() => {
      const node = innerRef.current;
      if (!node || !autoResize) return;
      node.style.height = "auto";
      let next = node.scrollHeight;
      if (maxRows) {
        const styles = getComputedStyle(node);
        const lineHeight = parseFloat(styles.lineHeight) || 20;
        const vertical = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom) + parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
        const max = lineHeight * maxRows + vertical;
        next = Math.min(next, max);
        node.style.overflowY = node.scrollHeight > max ? "auto" : "hidden";
      }
      node.style.height = `${next}px`;
    }, [autoResize, maxRows]);
    useIsomorphicLayoutEffect(resize, [resize, value]);
    const handleChange = (event) => {
      setCount(event.target.value.length);
      resize();
      onChange?.(event);
    };
    const counterId = showCount && maxLength ? `${field.id}-count` : void 0;
    const describedByWithCount = [field["aria-describedby"], counterId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: "hos-textarea",
        "data-invalid": field["aria-invalid"] || void 0,
        "data-disabled": field.disabled || void 0,
        "data-auto-resize": autoResize || void 0,
        children: [
          /* @__PURE__ */ jsx(
            "textarea",
            {
              ref: composedRef,
              className: cx("hos-textarea__control", className),
              rows,
              maxLength,
              value,
              defaultValue,
              onChange: handleChange,
              ...field,
              "aria-describedby": describedByWithCount,
              ...props
            }
          ),
          showCount && maxLength !== void 0 && /* @__PURE__ */ jsxs(
            "div",
            {
              className: "hos-textarea__count",
              id: counterId,
              "data-near-limit": count / maxLength > 0.9 || void 0,
              "aria-live": "off",
              children: [
                count,
                " / ",
                maxLength
              ]
            }
          )
        ]
      }
    );
  }
);
var Checkbox = React10.forwardRef(
  function Checkbox2({
    indeterminate = false,
    invalid,
    size = "md",
    label,
    description,
    className,
    disabled,
    required,
    id,
    "aria-describedby": describedBy,
    ...props
  }, ref) {
    const field = useFieldControl({ id, disabled, required, invalid, "aria-describedby": describedBy });
    const innerRef = React10.useRef(null);
    const composedRef = useComposedRefs(ref, innerRef);
    const generatedId = React10.useId();
    const controlId = field.id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : void 0;
    useIsomorphicLayoutEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);
    const control = /* @__PURE__ */ jsx("span", { className: "hos-checkbox__box", "aria-hidden": "true", children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", className: "hos-checkbox__mark", children: indeterminate ? /* @__PURE__ */ jsx(
      "path",
      {
        d: "M4 8h8",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round"
      }
    ) : /* @__PURE__ */ jsx(
      "path",
      {
        d: "M3.5 8.5l3 3 6-6.5",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ) }) });
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("hos-checkbox", className),
        "data-size": size,
        "data-disabled": field.disabled || void 0,
        "data-invalid": field["aria-invalid"] || void 0,
        children: [
          /* @__PURE__ */ jsxs("span", { className: "hos-checkbox__control", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: composedRef,
                type: "checkbox",
                className: "hos-checkbox__input",
                ...field,
                id: controlId,
                "aria-describedby": [field["aria-describedby"], descriptionId].filter(Boolean).join(" ") || void 0,
                "aria-checked": indeterminate ? "mixed" : void 0,
                ...props
              }
            ),
            control
          ] }),
          (label || description) && /* @__PURE__ */ jsxs("span", { className: "hos-checkbox__text", children: [
            label && /* @__PURE__ */ jsx("label", { className: "hos-checkbox__label", htmlFor: controlId, children: label }),
            description && /* @__PURE__ */ jsx("span", { className: "hos-checkbox__description", id: descriptionId, children: description })
          ] })
        ]
      }
    );
  }
);
function useEventCallback(fn) {
  const ref = React10.useRef(fn);
  useIsomorphicLayoutEffect(() => {
    ref.current = fn;
  });
  return React10.useCallback((...args) => ref.current?.(...args), []);
}

// src/lib/use-controllable-state.ts
function useControllableState({
  value,
  defaultValue,
  onChange
}) {
  const [uncontrolled, setUncontrolled] = React10.useState(defaultValue);
  const isControlled = value !== void 0;
  const resolved = isControlled ? value : uncontrolled;
  const handleChange = useEventCallback(onChange);
  const resolvedRef = React10.useRef(resolved);
  resolvedRef.current = resolved;
  const isControlledRef = React10.useRef(isControlled);
  isControlledRef.current = isControlled;
  const setValue = React10.useCallback(
    (next) => {
      const nextValue = typeof next === "function" ? next(resolvedRef.current) : next;
      if (Object.is(nextValue, resolvedRef.current)) return;
      if (!isControlledRef.current) setUncontrolled(nextValue);
      handleChange(nextValue);
    },
    [handleChange]
  );
  return [resolved, setValue];
}
var RadioGroupContext = React10.createContext(null);
var RadioGroup = React10.forwardRef(
  function RadioGroup2({
    name,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    invalid = false,
    size = "md",
    orientation = "vertical",
    className,
    children,
    ...props
  }, ref) {
    const field = useFieldControl({ disabled, invalid });
    const generatedName = React10.useId();
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange
    });
    const context = React10.useMemo(
      () => ({
        name: name ?? generatedName,
        value: selected,
        setValue: setSelected,
        disabled: field.disabled ?? false,
        invalid: Boolean(field["aria-invalid"]),
        size
      }),
      [name, generatedName, selected, setSelected, field.disabled, field, size]
    );
    return /* @__PURE__ */ jsx(RadioGroupContext.Provider, { value: context, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "radiogroup",
        className: cx("hos-radio-group", className),
        "data-orientation": orientation,
        "aria-invalid": field["aria-invalid"],
        "aria-required": field["aria-required"],
        "aria-describedby": field["aria-describedby"],
        ...props,
        children
      }
    ) });
  }
);
var Radio = React10.forwardRef(
  function Radio2({ value, label, description, size, className, disabled, id, ...props }, ref) {
    const group = React10.useContext(RadioGroupContext);
    const generatedId = React10.useId();
    const controlId = id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : void 0;
    const isDisabled2 = disabled || group?.disabled;
    const resolvedSize = size ?? group?.size ?? "md";
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("hos-radio", className),
        "data-size": resolvedSize,
        "data-disabled": isDisabled2 || void 0,
        "data-invalid": group?.invalid || void 0,
        children: [
          /* @__PURE__ */ jsxs("span", { className: "hos-radio__control", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                type: "radio",
                className: "hos-radio__input",
                id: controlId,
                name: group?.name,
                value,
                checked: group ? group.value === value : void 0,
                onChange: (event) => {
                  group?.setValue(value);
                  props.onChange?.(event);
                },
                disabled: isDisabled2,
                "aria-describedby": descriptionId,
                ...props
              }
            ),
            /* @__PURE__ */ jsx("span", { className: "hos-radio__dot", "aria-hidden": "true" })
          ] }),
          (label || description) && /* @__PURE__ */ jsxs("span", { className: "hos-radio__text", children: [
            label && /* @__PURE__ */ jsx("label", { className: "hos-radio__label", htmlFor: controlId, children: label }),
            description && /* @__PURE__ */ jsx("span", { className: "hos-radio__description", id: descriptionId, children: description })
          ] })
        ]
      }
    );
  }
);
var Switch = React10.forwardRef(
  function Switch2({
    size = "md",
    label,
    description,
    labelPosition = "end",
    className,
    disabled,
    id,
    "aria-describedby": describedBy,
    ...props
  }, ref) {
    const field = useFieldControl({ id, disabled, "aria-describedby": describedBy });
    const generatedId = React10.useId();
    const controlId = field.id ?? generatedId;
    const descriptionId = description ? `${controlId}-description` : void 0;
    const text = (label || description) && /* @__PURE__ */ jsxs("span", { className: "hos-switch__text", children: [
      label && /* @__PURE__ */ jsx("label", { className: "hos-switch__label", htmlFor: controlId, children: label }),
      description && /* @__PURE__ */ jsx("span", { className: "hos-switch__description", id: descriptionId, children: description })
    ] });
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("hos-switch", className),
        "data-size": size,
        "data-label-position": labelPosition,
        "data-disabled": field.disabled || void 0,
        children: [
          labelPosition === "start" && text,
          /* @__PURE__ */ jsxs("span", { className: "hos-switch__control", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                type: "checkbox",
                role: "switch",
                className: "hos-switch__input",
                ...field,
                id: controlId,
                "aria-describedby": [field["aria-describedby"], descriptionId].filter(Boolean).join(" ") || void 0,
                ...props
              }
            ),
            /* @__PURE__ */ jsx("span", { className: "hos-switch__track", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "hos-switch__thumb" }) })
          ] }),
          labelPosition === "end" && text
        ]
      }
    );
  }
);
var Label = React10.forwardRef(
  function Label2({ required, optional, size = "md", className, children, ...props }, ref) {
    return /* @__PURE__ */ jsxs(
      "label",
      {
        ref,
        className: cx("hos-label", className),
        "data-size": size,
        ...props,
        children: [
          children,
          required && /* @__PURE__ */ jsx("span", { className: "hos-label__required", "aria-hidden": "true", children: "*" }),
          optional && !required && /* @__PURE__ */ jsx("span", { className: "hos-label__optional", children: "optional" })
        ]
      }
    );
  }
);
var Field = React10.forwardRef(
  function Field2({
    label,
    description,
    error,
    required = false,
    optional,
    disabled = false,
    id,
    orientation = "vertical",
    className,
    children,
    ...props
  }, ref) {
    const generatedId = React10.useId();
    const controlId = id ?? `${generatedId}-control`;
    const invalid = Boolean(error);
    const context = React10.useMemo(
      () => ({
        controlId,
        descriptionId: description ? `${controlId}-description` : void 0,
        errorId: error ? `${controlId}-error` : void 0,
        invalid,
        required,
        disabled
      }),
      [controlId, description, error, invalid, required, disabled]
    );
    return /* @__PURE__ */ jsx(FieldContext.Provider, { value: context, children: /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        className: cx("hos-field", className),
        "data-orientation": orientation,
        "data-invalid": invalid || void 0,
        "data-disabled": disabled || void 0,
        ...props,
        children: [
          label !== void 0 && label !== null && /* @__PURE__ */ jsx(
            Label,
            {
              htmlFor: controlId,
              required,
              optional,
              "data-disabled": disabled || void 0,
              children: label
            }
          ),
          /* @__PURE__ */ jsx("div", { className: "hos-field__control", children }),
          description && /* @__PURE__ */ jsx("p", { className: "hos-field__description", id: context.descriptionId, children: description }),
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "hos-field__error",
              id: context.errorId,
              role: "alert",
              "aria-live": "polite",
              hidden: !invalid,
              children: error
            }
          )
        ]
      }
    ) });
  }
);

// src/primitives/layer-stack.ts
var stack = [];
function pushLayer(id) {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
  stack.push(id);
}
function removeLayer(id) {
  const index = stack.indexOf(id);
  if (index !== -1) stack.splice(index, 1);
}
function isTopLayer(id) {
  return stack.length > 0 && stack[stack.length - 1] === id;
}

// src/primitives/use-dismissable.ts
function useDismissable({
  enabled,
  onDismiss,
  refs,
  closeOnEscape = true,
  closeOnOutsidePointer = true,
  closeOnFocusOutside = false,
  onEscapeKeyDown,
  onPointerDownOutside
}) {
  const dismiss = useEventCallback(onDismiss);
  const handleEscapeKeyDown = useEventCallback(onEscapeKeyDown);
  const handlePointerDownOutside = useEventCallback(onPointerDownOutside);
  const refsRef = React10.useRef(refs);
  refsRef.current = refs;
  const layerId = React10.useMemo(() => /* @__PURE__ */ Symbol("hos-layer"), []);
  React10.useEffect(() => {
    if (!enabled) return;
    pushLayer(layerId);
    return () => removeLayer(layerId);
  }, [enabled, layerId]);
  React10.useEffect(() => {
    if (!enabled) return;
    const doc = ownerDocument(refsRef.current[0]?.current);
    const isInside = (target) => refsRef.current.some((ref) => contains(ref.current, target));
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (!isTopLayer(layerId)) return;
      handleEscapeKeyDown(event);
      if (event.defaultPrevented) return;
      if (!closeOnEscape) return;
      event.stopPropagation();
      dismiss();
    };
    const onPointerDown = (event) => {
      if (!closeOnOutsidePointer) return;
      if (!isTopLayer(layerId)) return;
      if (isInside(event.target)) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      handlePointerDownOutside(event);
      if (event.defaultPrevented) return;
      dismiss();
    };
    const onFocusIn = (event) => {
      if (!closeOnFocusOutside) return;
      if (!isTopLayer(layerId)) return;
      if (isInside(event.target)) return;
      dismiss();
    };
    doc.addEventListener("keydown", onKeyDown, true);
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("focusin", onFocusIn, true);
    return () => {
      doc.removeEventListener("keydown", onKeyDown, true);
      doc.removeEventListener("pointerdown", onPointerDown, true);
      doc.removeEventListener("focusin", onFocusIn, true);
    };
  }, [
    enabled,
    layerId,
    closeOnEscape,
    closeOnOutsidePointer,
    closeOnFocusOutside,
    dismiss,
    handleEscapeKeyDown,
    handlePointerDownOutside
  ]);
}
var DEFAULT_ITEM_SELECTOR = "[data-hos-item]:not([data-disabled])";
function useRovingFocus({
  containerRef,
  orientation = "vertical",
  loop = true,
  typeahead = false,
  itemSelector = DEFAULT_ITEM_SELECTOR,
  focusOnHover = false,
  onFocusItem
}) {
  const searchRef = React10.useRef("");
  const searchTimerRef = React10.useRef(null);
  React10.useEffect(
    () => () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    },
    []
  );
  const getItems = React10.useCallback(() => {
    const container = containerRef.current;
    if (!container) return [];
    return Array.from(container.querySelectorAll(itemSelector));
  }, [containerRef, itemSelector]);
  const focusItemAt = React10.useCallback(
    (index) => {
      const items = getItems();
      if (items.length === 0) return;
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      const item = items[clamped];
      if (!item) return;
      item.focus({ preventScroll: true });
      item.scrollIntoView({ block: "nearest", inline: "nearest" });
      onFocusItem?.(item, clamped);
    },
    [getItems, onFocusItem]
  );
  const move = React10.useCallback(
    (delta) => {
      const items = getItems();
      if (items.length === 0) return;
      const doc = ownerDocument(containerRef.current);
      const current = activeElement(doc);
      const currentIndex = current ? items.indexOf(current) : -1;
      let next = currentIndex + delta;
      if (currentIndex === -1) next = delta > 0 ? 0 : items.length - 1;
      if (next < 0) next = loop ? items.length - 1 : 0;
      if (next >= items.length) next = loop ? 0 : items.length - 1;
      focusItemAt(next);
    },
    [containerRef, focusItemAt, getItems, loop]
  );
  const runTypeahead = React10.useCallback(
    (char) => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      searchRef.current += char.toLowerCase();
      searchTimerRef.current = setTimeout(() => {
        searchRef.current = "";
      }, 500);
      const items = getItems();
      const query = searchRef.current;
      const doc = ownerDocument(containerRef.current);
      const currentIndex = items.indexOf(activeElement(doc));
      const ordered = [
        ...items.slice(currentIndex + 1),
        ...items.slice(0, currentIndex + 1)
      ];
      const match = ordered.find((item) => {
        const label = item.dataset.hosLabel ?? item.textContent?.trim().toLowerCase() ?? "";
        return label.toLowerCase().startsWith(query);
      });
      if (match) {
        match.focus({ preventScroll: true });
        match.scrollIntoView({ block: "nearest" });
      }
    },
    [containerRef, getItems]
  );
  const onKeyDown = React10.useCallback(
    (event) => {
      if (event.defaultPrevented) return;
      const vertical = orientation === "vertical" || orientation === "both";
      const horizontal = orientation === "horizontal" || orientation === "both";
      const rtl = containerRef.current !== null && getComputedStyle(containerRef.current).direction === "rtl";
      const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
      const backwardKey = rtl ? "ArrowRight" : "ArrowLeft";
      switch (event.key) {
        case "ArrowDown":
          if (!vertical) return;
          event.preventDefault();
          move(1);
          return;
        case "ArrowUp":
          if (!vertical) return;
          event.preventDefault();
          move(-1);
          return;
        case forwardKey:
          if (!horizontal) return;
          event.preventDefault();
          move(1);
          return;
        case backwardKey:
          if (!horizontal) return;
          event.preventDefault();
          move(-1);
          return;
        case "Home":
          event.preventDefault();
          focusItemAt(0);
          return;
        case "End":
          event.preventDefault();
          focusItemAt(getItems().length - 1);
          return;
      }
      if (typeahead && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && /\S/.test(event.key)) {
        event.preventDefault();
        runTypeahead(event.key);
      }
    },
    [containerRef, focusItemAt, getItems, move, orientation, runTypeahead, typeahead]
  );
  const onMouseDown = React10.useCallback(
    (event) => {
      if (event.target?.closest(itemSelector)) return;
      event.preventDefault();
    },
    [itemSelector]
  );
  const onPointerMove = React10.useCallback(
    (event) => {
      if (!focusOnHover) return;
      if (event.pointerType === "touch") return;
      const item = event.target?.closest(
        itemSelector
      );
      if (!item) return;
      if (item === activeElement(ownerDocument(item))) return;
      item.focus({ preventScroll: true });
    },
    [focusOnHover, itemSelector]
  );
  return React10.useMemo(
    () => ({ onKeyDown, onMouseDown, onPointerMove, focusItemAt, getItems }),
    [onKeyDown, onMouseDown, onPointerMove, focusItemAt, getItems]
  );
}
var SelectContext = React10.createContext(null);
function collectOptions(children, out = []) {
  React10.Children.forEach(children, (child) => {
    if (!React10.isValidElement(child)) return;
    if (child.type === SelectItem) {
      const props = child.props;
      out.push({
        value: props.value,
        label: props.children,
        disabled: Boolean(props.disabled)
      });
      return;
    }
    const nested = child.props?.children;
    if (nested) collectOptions(nested, out);
  });
  return out;
}
var Select = React10.forwardRef(
  function Select2({
    value,
    defaultValue,
    onValueChange,
    placeholder = "Select\u2026",
    disabled,
    invalid,
    required,
    size = "md",
    name,
    id,
    className,
    side = "bottom",
    children
  }, forwardedRef) {
    const field = useFieldControl({ id, disabled, required, invalid });
    const [open, setOpen] = React10.useState(false);
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange
    });
    const triggerRef = React10.useRef(null);
    const listRef = React10.useRef(null);
    const listboxId = React10.useId();
    const options = React10.useMemo(() => collectOptions(children), [children]);
    const selectedOption = options.find((option) => option.value === selected);
    const { isPresent, node: listNode, ref: presenceRef } = usePresence(open);
    const resolved = useAnchorPosition({
      anchorRef: triggerRef,
      floatingRef: listRef,
      enabled: isPresent,
      side,
      align: "start",
      sideOffset: 4,
      matchAnchorWidth: true
    });
    useDismissable({
      enabled: isPresent,
      onDismiss: () => setOpen(false),
      refs: [triggerRef, listRef]
    });
    const roving = useRovingFocus({
      containerRef: listRef,
      orientation: "vertical",
      typeahead: true,
      loop: true,
      focusOnHover: true
    });
    const close = React10.useCallback(() => {
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }, []);
    const select = React10.useCallback(
      (next) => {
        setSelected(next);
        close();
      },
      [setSelected, close]
    );
    const selectedRef = React10.useRef(selected);
    selectedRef.current = selected;
    React10.useEffect(() => {
      if (!open || !listNode) return;
      const frame = requestAnimationFrame(() => {
        const items = roving.getItems();
        const index = items.findIndex(
          (item) => item.dataset.value === selectedRef.current
        );
        roving.focusItemAt(index >= 0 ? index : 0);
      });
      return () => cancelAnimationFrame(frame);
    }, [open, listNode, roving]);
    const onTriggerKeyDown = (event) => {
      if (open) return;
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    const onListKeyDown = (event) => {
      if (event.key === "Tab") {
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
    const context = React10.useMemo(
      () => ({ value: selected, select, close, size }),
      [selected, select, close, size]
    );
    return /* @__PURE__ */ jsxs(SelectContext.Provider, { value: context, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          ref: (node) => {
            triggerRef.current = node;
            if (typeof forwardedRef === "function") forwardedRef(node);
            else if (forwardedRef) forwardedRef.current = node;
          },
          type: "button",
          role: "combobox",
          className: cx("hos-select", className),
          "data-size": size,
          "data-open": open || void 0,
          "data-placeholder": selectedOption ? void 0 : "",
          "data-invalid": field["aria-invalid"] || void 0,
          "aria-haspopup": "listbox",
          "aria-expanded": open,
          "aria-controls": open ? listboxId : void 0,
          ...field,
          onClick: () => setOpen((previous) => !previous),
          onKeyDown: onTriggerKeyDown,
          children: [
            /* @__PURE__ */ jsx("span", { className: "hos-select__value", children: selectedOption ? selectedOption.label : placeholder }),
            /* @__PURE__ */ jsx(ChevronIcon, { className: "hos-select__chevron" })
          ]
        }
      ),
      name && /* @__PURE__ */ jsxs(
        "select",
        {
          className: "hos-sr-only",
          tabIndex: -1,
          "aria-hidden": "true",
          name,
          required,
          disabled: field.disabled,
          value: selected ?? "",
          onChange: (event) => setSelected(event.target.value),
          children: [
            /* @__PURE__ */ jsx("option", { value: "" }),
            options.map((option) => /* @__PURE__ */ jsx("option", { value: option.value }, option.value))
          ]
        }
      ),
      isPresent && /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsx(
        "div",
        {
          ref: (node) => {
            listRef.current = node;
            presenceRef(node);
          },
          id: listboxId,
          role: "listbox",
          className: "hos-select__list",
          "data-state": open ? "open" : "closed",
          "data-side": resolved.side,
          "data-size": size,
          "aria-label": placeholder,
          onKeyDown: onListKeyDown,
          onMouseDown: roving.onMouseDown,
          onPointerMove: roving.onPointerMove,
          children
        }
      ) })
    ] });
  }
);
var SelectItem = React10.forwardRef(
  function SelectItem2({ value, disabled, description, textValue, className, children, ...props }, ref) {
    const context = React10.useContext(SelectContext);
    const isSelected = context?.value === value;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        role: "option",
        className: cx("hos-select__item", className),
        "data-hos-item": "",
        "data-value": value,
        "data-disabled": disabled || void 0,
        "data-selected": isSelected || void 0,
        "data-hos-label": textValue ?? (typeof children === "string" ? children : void 0),
        "aria-selected": isSelected,
        tabIndex: disabled ? void 0 : -1,
        onClick: () => {
          if (disabled) return;
          context?.select(value);
        },
        onKeyDown: (event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            context?.select(value);
          }
        },
        ...props,
        children: [
          /* @__PURE__ */ jsxs("span", { className: "hos-select__item-text", children: [
            /* @__PURE__ */ jsx("span", { className: "hos-select__item-label", children }),
            description && /* @__PURE__ */ jsx("span", { className: "hos-select__item-description", children: description })
          ] }),
          /* @__PURE__ */ jsx(CheckIcon, { className: "hos-select__item-check" })
        ]
      }
    );
  }
);
var SelectGroup = React10.forwardRef(
  function SelectGroup2({ label, className, children, ...props }, ref) {
    const labelId = React10.useId();
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        role: "group",
        "aria-labelledby": labelId,
        className: cx("hos-select__group", className),
        ...props,
        children: [
          /* @__PURE__ */ jsx("div", { className: "hos-select__group-label", id: labelId, children: label }),
          children
        ]
      }
    );
  }
);
function SelectSeparator({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "presentation",
      className: cx("hos-select__separator", className),
      ...props
    }
  );
}
function ChevronIcon({ className }) {
  return /* @__PURE__ */ jsx("svg", { className, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M4 6l4 4 4-4",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function CheckIcon({ className }) {
  return /* @__PURE__ */ jsx("svg", { className, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M3 8.5l3.5 3.5L13 5",
      stroke: "currentColor",
      strokeWidth: "1.75",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}

// src/lib/space.ts
function space(value) {
  if (value === void 0 || value === null) return void 0;
  if (typeof value === "string") return value;
  return `var(--hos-space-${String(value).replace(".", "-")})`;
}
var ALIGN = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
  baseline: "baseline"
};
var JUSTIFY = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly"
};
var Stack = React10.forwardRef(
  function Stack2({
    direction = "column",
    gap = 2,
    align,
    justify,
    wrap,
    grow,
    as: Component = "div",
    className,
    style,
    ...props
  }, ref) {
    return /* @__PURE__ */ jsx(
      Component,
      {
        ref,
        className: cx("hos-stack", className),
        "data-direction": direction,
        "data-wrap": wrap || void 0,
        "data-grow": grow || void 0,
        style: {
          "--hos-stack-gap": space(gap),
          "--hos-stack-align": align ? ALIGN[align] : void 0,
          "--hos-stack-justify": justify ? JUSTIFY[justify] : void 0,
          ...style
        },
        ...props
      }
    );
  }
);
var Grid = React10.forwardRef(function Grid2({
  columns,
  minItemWidth,
  gap = 4,
  rowGap,
  columnGap,
  align,
  as: Component = "div",
  className,
  style,
  ...props
}, ref) {
  const template = minItemWidth ? `repeat(auto-fit, minmax(min(${minItemWidth}, 100%), 1fr))` : columns ? `repeat(${columns}, minmax(0, 1fr))` : void 0;
  return /* @__PURE__ */ jsx(
    Component,
    {
      ref,
      className: cx("hos-grid", className),
      style: {
        "--hos-grid-template": template,
        "--hos-grid-gap": space(gap),
        "--hos-grid-row-gap": space(rowGap),
        "--hos-grid-column-gap": space(columnGap),
        "--hos-grid-align": align,
        ...style
      },
      ...props
    }
  );
});

// src/components/gradient/shader.ts
var VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
var FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;

uniform vec2  iResolution;
uniform float iTime;
uniform vec2  iMouse;          // aspect-corrected units, same space as uv
uniform float uScale;          // zoom of the whole picture \u2014 uv and the pointer together

uniform vec3  uBg, uColorA, uColorB, uColorC, uColorD;
uniform float uSpeed, uTilt, uRock, uHorizon, uBreathe, uSpread, uCurve, uDirect;
uniform float uBounce, uBounceCurve;
uniform float uSpillCentre, uSpillWidth, uSpillFloor;
uniform float uAmount, uWarp, uWarpScale, uFlow, uRoughness, uLacunarity, uMotes, uMoteScale;
uniform float uAmbient, uContrast, uMidpoint, uSink, uGlow;
uniform float uGrain, uDither, uVignette;
uniform float uSteer, uLift, uSweep, uParallax;

#define OCTAVES 4

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float snoise(vec2 p) {
  const float K1 = 0.366025404, K2 = 0.211324865;
  vec2 i = floor(p + (p.x + p.y) * K1);
  vec2 a = p - i + (i.x + i.y) * K2;
  float m = step(a.y, a.x);
  vec2 o = vec2(m, 1.0 - m);
  vec2 b = a - o + K2;
  vec2 c = a - 1.0 + 2.0 * K2;
  vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
  vec3 n = h * h * h * h * vec3(dot(a, hash2(i)), dot(b, hash2(i + o)), dot(c, hash2(i + 1.0)));
  return dot(n, vec3(70.0));
}

float fbm(vec2 p) {
  float v = 0.0, amp = 0.5;
  for (int i = 0; i < OCTAVES; i++) {
    v += amp * snoise(p);
    p *= uLacunarity;
    amp *= uRoughness;
  }
  return v;
}

vec3 ramp4(float t) {
  vec3 c = mix(uColorA, uColorB, smoothstep(0.00, 0.36, t));
  c = mix(c, uColorC, smoothstep(0.32, 0.70, t));
  c = mix(c, uColorD, smoothstep(0.66, 1.00, t));
  return c;
}

float triDither(vec2 fc) {
  float a = fract(sin(dot(fc, vec2(12.9898, 78.233))) * 43758.5453);
  float b = fract(sin(dot(fc + 17.0, vec2(12.9898, 78.233))) * 43758.5453);
  return (a + b - 1.0) / 255.0;
}


// ---- house grain. ONE look across the collection: an integer hash (no sin() streaks),
// triangular so it reads as film rather than static, weighted into the midtones so it
// never crusts a black or a white. Static by default; uGrainAnim re-seeds it 24\xD7/s.
uniform float uGrainAnim;
float houseGrain(vec2 fc) {
  uvec2 q = uvec2(fc) * uvec2(1597334677u, 3812015801u)
          + uint(floor(iTime * 24.0 * uGrainAnim)) * 2654435769u;
  uint n = q.x ^ q.y; n = n * 1664525u + 1013904223u; n ^= n >> 16u; n *= 2246822519u; n ^= n >> 13u;
  float a = float(n & 0xffffu) / 65535.0;
  n *= 3266489917u; n ^= n >> 16u;
  float b = float(n & 0xffffu) / 65535.0;
  return a + b - 1.0;
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution) / iResolution.y;
  uv *= uScale;                             // scale: zoom of the whole picture
  vec2 iM = iMouse * uScale;                // the pointer, in the same zoomed space
  float t = iTime * uSpeed;

  vec2 p = uv - iM * uParallax;

  // THE LIGHT HAS A DIRECTION and the picture is that direction, not a pattern. Everything
  // below is a function of ONE number: how far along the light axis this pixel is. The noise
  // is only allowed to perturb that number, which is the difference between a lit surface
  // and a noise field with a nice palette on it.
  float tilt = uTilt + sin(t * 0.13) * uRock + iM.x * uSteer;
  vec2 dir = vec2(cos(tilt), sin(tilt));
  float axis = dot(p, dir);
  float across = dot(p, vec2(-dir.y, dir.x));

  // the air the light crosses, as a domain-warped field. Held to uAmount: past about a third
  // it stops perturbing the light and starts being the subject, and the direction dissolves.
  vec2 q = vec2(fbm(p * uWarpScale + vec2(0.0, t * uFlow)),
                fbm(p * uWarpScale + vec2(5.2, 1.3) - t * uFlow * 0.7));
  float air = fbm(p + uWarp * q + vec2(t * 0.12, -t * 0.09)) * 0.5 + 0.5;

  float horizon = uHorizon + sin(t * 0.09 + 2.1) * uBreathe - iM.y * uLift;
  float alt = clamp(0.5 + (axis - horizon) * uSpread + (air - 0.5) * uAmount, 0.0, 1.0);

  // THE OPENING IS NOT INFINITELY WIDE. A band across the light axis \u2014 never a disc \u2014 so the
  // brightest part of the frame sits off to one side and the composition has a long empty end.
  float ac = (across - uSpillCentre - iM.x * uSweep) / max(0.05, uSpillWidth);
  float spill = mix(uSpillFloor, 1.0, exp(-ac * ac));

  float direct = pow(alt, max(0.05, uCurve)) * uDirect * spill;

  // THE BOUNCE. Light that has already been in the shade and come back out of it: it falls off
  // the OTHER way, so the deep end lifts off the floor instead of dying to a flat black. This
  // is the whole reason a shadow can be a subject rather than an absence.
  float bounce = uBounce * pow(1.0 - alt, max(0.05, uBounceCurve));

  float f = uAmbient + direct + bounce;
  f += uMotes * snoise(p * uMoteScale + vec2(-t * 0.5, t * 0.35)) * 0.5 * alt;

  f = clamp((f - uMidpoint) * uContrast + 0.5, 0.0, 1.0);

  vec3 col = ramp4(f);
  col += uColorD * uGlow * pow(f, 4.0);
  col = mix(uBg, col, smoothstep(0.0, max(0.01, uSink), f) * 0.90 + 0.10);

  col *= 1.0 - uVignette * dot(uv, uv);
  { float hgL = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    col += houseGrain(gl_FragCoord.xy) * uGrain * mix(1.0, 4.0 * hgL * (1.0 - hgL), 0.6); }
  col += triDither(gl_FragCoord.xy) * uDither;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// src/components/gradient/presets.ts
var soffit = {
  bgColor: "#08153a",
  colorA: "#2b4be8",
  colorB: "#5f8fff",
  colorC: "#c8d8ff",
  colorD: "#ffffff",
  scale: 0.13,
  speed: 0.1,
  tilt: 5.06,
  rock: 0.3,
  horizon: 0.15,
  breathe: 0.165,
  spread: -2.03,
  curve: 3.14,
  direct: 0.6,
  bounce: 0.64,
  bounceCurve: 2.2,
  spillCentre: 0.12,
  spillWidth: 1.91,
  spillFloor: 0.66,
  amount: 0.47,
  warp: 2.83,
  warpScale: 1.2,
  flow: 0.2,
  roughness: 0.53,
  lacunarity: 2.23,
  motes: 0.074,
  moteScale: 18,
  ambient: 0.16,
  contrast: 0.95,
  midpoint: 0.78,
  sink: 0.1,
  glow: 0.29,
  grain: 0.038,
  grainAnim: 0,
  dither: 1.11,
  vignette: 0.07,
  steer: -0.24,
  lift: 0.09,
  sweep: 0.32,
  cursor: 1,
  parallax: 0.01,
  maxDpr: 1
};
var ember = {
  ...soffit,
  bgColor: "#14060a",
  colorA: "#6d1f18",
  colorB: "#c9541f",
  colorC: "#f5a24b",
  colorD: "#ffe9c4",
  scale: 0.17,
  speed: 0.07,
  tilt: 2.35,
  rock: 0.18,
  horizon: -0.1,
  spread: 1.55,
  curve: 4.2,
  direct: 0.72,
  bounce: 0.42,
  bounceCurve: 3.1,
  spillWidth: 0.9,
  spillFloor: 0.22,
  amount: 0.34,
  warp: 2.1,
  motes: 0.05,
  moteScale: 12,
  ambient: 0.1,
  contrast: 1.25,
  midpoint: 0.6,
  glow: 0.42,
  grain: 0.05,
  vignette: 0.24
};
var haze = {
  ...soffit,
  bgColor: "#0d1014",
  colorA: "#232d38",
  colorB: "#48596a",
  colorC: "#94a7b8",
  colorD: "#e6eef5",
  scale: 0.09,
  speed: 0.05,
  tilt: 4.1,
  rock: 0.08,
  horizon: 0.05,
  breathe: 0.08,
  spread: -1.2,
  curve: 2.1,
  direct: 0.52,
  bounce: 0.3,
  bounceCurve: 1.6,
  spillWidth: 2.8,
  spillFloor: 0.7,
  amount: 0.36,
  warp: 1.4,
  warpScale: 0.8,
  flow: 0.1,
  motes: 0.02,
  ambient: 0.2,
  contrast: 1.6,
  midpoint: 0.5,
  glow: 0.12,
  grain: 0.03,
  vignette: 0.03,
  steer: -0.12,
  sweep: 0.16
};
var aurora = {
  ...soffit,
  bgColor: "#04101a",
  colorA: "#0d3050",
  colorB: "#17b58a",
  colorC: "#6ff0e2",
  colorD: "#f2fbff",
  scale: 0.22,
  speed: 0.16,
  tilt: 1.9,
  rock: 0.45,
  horizon: -0.05,
  breathe: 0.2,
  spread: 1.4,
  curve: 2.6,
  direct: 0.9,
  bounce: 0.06,
  bounceCurve: 2.6,
  spillCentre: 0,
  spillWidth: 1.2,
  spillFloor: 0.3,
  amount: 0.62,
  warp: 3.4,
  warpScale: 0.55,
  flow: 0.32,
  roughness: 0.6,
  lacunarity: 2.1,
  motes: 0.11,
  moteScale: 26,
  ambient: 0.05,
  contrast: 1.9,
  midpoint: 0.33,
  sink: 0.2,
  glow: 0.5,
  grain: 0.03,
  grainAnim: 1,
  vignette: 0.22,
  steer: -0.35,
  lift: 0.14,
  sweep: 0.4
};
var marble = {
  ...soffit,
  bgColor: "#17130e",
  colorA: "#3d332a",
  colorB: "#8a7660",
  colorC: "#d8c8b0",
  colorD: "#fff8ee",
  scale: 0.55,
  speed: 0.04,
  tilt: 0.6,
  rock: 0.06,
  horizon: 0,
  breathe: 0.05,
  spread: 1.1,
  curve: 1.6,
  direct: 0.6,
  bounce: 0.5,
  bounceCurve: 1.4,
  spillCentre: 0,
  spillWidth: 3.2,
  spillFloor: 0.8,
  amount: 0.55,
  warp: 3.6,
  warpScale: 1.9,
  flow: 0.08,
  roughness: 0.6,
  lacunarity: 2.6,
  motes: 0,
  moteScale: 10,
  ambient: 0.14,
  contrast: 1.5,
  midpoint: 0.62,
  sink: 0.06,
  glow: 0.06,
  grain: 0.055,
  vignette: 0.12,
  steer: -0.1,
  lift: 0.05,
  sweep: 0.12
};
var blade = {
  ...soffit,
  bgColor: "#050507",
  colorA: "#1a1f2e",
  colorB: "#4d6fb5",
  colorC: "#c3d4f0",
  colorD: "#ffffff",
  scale: 0.2,
  speed: 0.08,
  tilt: 5.9,
  rock: 0.05,
  horizon: -0.3,
  breathe: 0.07,
  spread: 0.9,
  curve: 1.1,
  direct: 0.75,
  bounce: 0.1,
  bounceCurve: 3.4,
  spillCentre: 0,
  spillWidth: 0.045,
  spillFloor: 0.02,
  amount: 0.22,
  warp: 1.6,
  warpScale: 1,
  flow: 0.14,
  motes: 0.04,
  moteScale: 22,
  ambient: 0.04,
  contrast: 1.5,
  midpoint: 0.5,
  sink: 0.22,
  glow: 0.55,
  grain: 0.03,
  vignette: 0.3,
  steer: -0.3,
  lift: 0.12,
  sweep: 0.5
};
var dusk = {
  ...soffit,
  bgColor: "#120a1c",
  colorA: "#4a1b46",
  colorB: "#c4485f",
  colorC: "#f4a259",
  colorD: "#ffe8c9",
  scale: 0.16,
  speed: 0.06,
  tilt: 4.712,
  rock: 0.04,
  horizon: 0.1,
  breathe: 0.14,
  spread: -1.5,
  curve: 1.9,
  direct: 0.7,
  bounce: 0.55,
  bounceCurve: 1.8,
  spillCentre: 0,
  spillWidth: 3.4,
  spillFloor: 0.85,
  amount: 0.3,
  warp: 1.9,
  warpScale: 0.7,
  flow: 0.12,
  motes: 0.02,
  moteScale: 14,
  ambient: 0.18,
  contrast: 1.05,
  midpoint: 0.7,
  sink: 0.12,
  glow: 0.22,
  grain: 0.03,
  vignette: 0.16,
  steer: -0.08,
  lift: 0.16,
  sweep: 0.1
};
var ink = {
  ...soffit,
  bgColor: "#0a0a0a",
  colorA: "#1c1c1c",
  colorB: "#4a4a4a",
  colorC: "#a3a3a3",
  colorD: "#f4f4f4",
  scale: 0.3,
  speed: 0.05,
  tilt: 3.6,
  rock: 0.1,
  horizon: 0,
  breathe: 0.1,
  spread: 1.5,
  curve: 2.2,
  direct: 0.65,
  bounce: 0.22,
  bounceCurve: 2,
  spillCentre: 0,
  spillWidth: 2.2,
  spillFloor: 0.55,
  amount: 0.5,
  warp: 2.6,
  warpScale: 1.5,
  flow: 0.1,
  roughness: 0.58,
  lacunarity: 2.5,
  motes: 0,
  moteScale: 10,
  ambient: 0.12,
  contrast: 1.5,
  midpoint: 0.42,
  sink: 0.05,
  glow: 0.05,
  grain: 0.065,
  vignette: 0.18,
  steer: -0.2,
  lift: 0.08,
  sweep: 0.2
};
var GRADIENT_PRESETS = { soffit, ember, haze, aurora, marble, blade, dusk, ink };
var GRADIENT_PRESET_NAMES = Object.keys(
  GRADIENT_PRESETS
);
var MAX_LIVE_CONTEXTS = 12;
var liveContexts = 0;
var waitingForContext = /* @__PURE__ */ new Set();
function acquireContext() {
  if (liveContexts >= MAX_LIVE_CONTEXTS) return false;
  liveContexts += 1;
  return true;
}
function releaseContext() {
  liveContexts = Math.max(0, liveContexts - 1);
  for (const retry of [...waitingForContext]) {
    waitingForContext.delete(retry);
    retry();
    break;
  }
}
var ACCENT_TOKENS = [
  "--hos-bg-sunken",
  "--hos-accent-active",
  "--hos-accent",
  "--hos-accent-hover",
  "--hos-fg",
  "--hos-fg-inverted"
];
function hexToVec3(hex) {
  const h = hex.trim().replace("#", "");
  const full = h.length === 3 ? h.replace(/./g, (ch) => ch + ch) : h.slice(0, 6).padEnd(6, "0");
  const n = parseInt(full, 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
function luminance(hex) {
  const [r, g, b] = hexToVec3(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}
function toHex(value) {
  const v = value.trim();
  if (!v) return null;
  if (v.startsWith("#")) return v;
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = (m[1] ?? "").split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;
  const [r = 0, g = 0, b = 0] = parts;
  const hx = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${hx(r)}${hx(g)}${hx(b)}`;
}
var Gradient = React10.forwardRef(
  function Gradient2({
    preset = "soffit",
    palette = "preset",
    speed,
    interactive = true,
    config,
    className,
    style,
    ...props
  }, forwardedRef) {
    const canvasRef = React10.useRef(null);
    const [failed, setFailed] = React10.useState(false);
    const [activated, setActivated] = React10.useState(false);
    const [attempt, setAttempt] = React10.useState(0);
    React10.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (typeof IntersectionObserver === "undefined") {
        setActivated(true);
        return;
      }
      const io = new IntersectionObserver(
        (es) => {
          if (!es[0]?.isIntersecting) return;
          setActivated(true);
          io.disconnect();
        },
        { rootMargin: "50%" }
      );
      io.observe(canvas);
      return () => io.disconnect();
    }, []);
    const configKey = JSON.stringify(config ?? {});
    const resolved = React10.useMemo(() => {
      const base = GRADIENT_PRESETS[preset] ?? GRADIENT_PRESETS.soffit;
      const merged = { ...base, ...JSON.parse(configKey) };
      if (speed !== void 0) merged.speed = speed;
      if (!interactive) merged.cursor = 0;
      return merged;
    }, [preset, configKey, speed, interactive]);
    const configRef = React10.useRef(resolved);
    configRef.current = resolved;
    const applyRef = React10.useRef(null);
    useIsomorphicLayoutEffect(() => {
      applyRef.current?.();
    }, [resolved, palette]);
    React10.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || !activated) return;
      if (!acquireContext()) {
        const retry = () => setAttempt((n) => n + 1);
        waitingForContext.add(retry);
        return () => {
          waitingForContext.delete(retry);
        };
      }
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance"
      });
      if (!gl) {
        setFailed(true);
        releaseContext();
        return;
      }
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(sh) ?? "shader compile failed");
        }
        return sh;
      };
      let program;
      let vs;
      let fs;
      try {
        program = gl.createProgram();
        vs = compile(gl.VERTEX_SHADER, VERT);
        fs = compile(gl.FRAGMENT_SHADER, FRAG);
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
        }
      } catch (error) {
        if (process.env.NODE_ENV !== "production") console.error("[hosanna-ui] Gradient:", error);
        setFailed(true);
        releaseContext();
        return;
      }
      gl.useProgram(program);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const LOC = /* @__PURE__ */ new Map();
      const loc = (n) => {
        if (!LOC.has(n)) LOC.set(n, gl.getUniformLocation(program, n));
        return LOC.get(n);
      };
      const u1f = (n, v) => gl.uniform1f(loc(n), v);
      const u2f = (n, x, y) => gl.uniform2f(loc(n), x, y);
      const u3c = (n, hex) => {
        const c = hexToVec3(hex);
        gl.uniform3f(loc(n), c[0], c[1], c[2]);
      };
      const readAccentPalette = () => {
        const cs = getComputedStyle(canvas);
        const [bg, a, b, c, fg, fgInv] = ACCENT_TOKENS.map(
          (t) => toHex(cs.getPropertyValue(t)) ?? null
        );
        if (!bg || !a || !b || !c) return null;
        const light = [fg, fgInv].filter(Boolean);
        const d = light.sort((x, y) => luminance(y) - luminance(x))[0] ?? "#ffffff";
        return { bgColor: bg, colorA: a, colorB: b, colorC: c, colorD: d };
      };
      const applyConfig = () => {
        const cfg = configRef.current;
        gl.useProgram(program);
        const colours = palette === "accent" ? readAccentPalette() ?? cfg : cfg;
        u3c("uBg", colours.bgColor);
        u3c("uColorA", colours.colorA);
        u3c("uColorB", colours.colorB);
        u3c("uColorC", colours.colorC);
        u3c("uColorD", colours.colorD);
        u1f("uScale", cfg.scale);
        u1f("uSpeed", cfg.speed);
        u1f("uTilt", cfg.tilt);
        u1f("uRock", cfg.rock);
        u1f("uHorizon", cfg.horizon);
        u1f("uBreathe", cfg.breathe);
        u1f("uSpread", cfg.spread);
        u1f("uCurve", cfg.curve);
        u1f("uDirect", cfg.direct);
        u1f("uBounce", cfg.bounce);
        u1f("uBounceCurve", cfg.bounceCurve);
        u1f("uSpillCentre", cfg.spillCentre);
        u1f("uSpillWidth", cfg.spillWidth);
        u1f("uSpillFloor", cfg.spillFloor);
        u1f("uAmount", cfg.amount);
        u1f("uWarp", cfg.warp);
        u1f("uWarpScale", cfg.warpScale);
        u1f("uFlow", cfg.flow);
        u1f("uRoughness", cfg.roughness);
        u1f("uLacunarity", cfg.lacunarity);
        u1f("uMotes", cfg.motes);
        u1f("uMoteScale", cfg.moteScale);
        u1f("uAmbient", cfg.ambient);
        u1f("uContrast", cfg.contrast);
        u1f("uMidpoint", cfg.midpoint);
        u1f("uSink", cfg.sink);
        u1f("uGlow", cfg.glow);
        u1f("uGrain", cfg.grain);
        u1f("uGrainAnim", cfg.grainAnim);
        u1f("uDither", cfg.dither);
        u1f("uVignette", cfg.vignette);
        u1f("uSteer", cfg.steer);
        u1f("uLift", cfg.lift);
        u1f("uSweep", cfg.sweep);
        u1f("uParallax", cfg.parallax);
        resize();
        draw();
      };
      applyRef.current = applyConfig;
      let cssW = 0;
      let cssH = 0;
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, configRef.current.maxDpr);
        const rect = canvas.getBoundingClientRect();
        cssW = rect.width;
        cssH = rect.height;
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        gl.useProgram(program);
        u2f("iResolution", w, h);
      };
      let resizeQueued = false;
      const onResize = () => {
        if (resizeQueued) return;
        resizeQueued = true;
        requestAnimationFrame(() => {
          resizeQueued = false;
          resize();
          if (!animating) draw();
        });
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(canvas);
      const mouse = { x: 0, y: 0, ax: 0, ay: 0, tx: 0, ty: 0 };
      const aim = (e) => {
        if (!cssW || !cssH) return;
        const rect = canvas.getBoundingClientRect();
        const a = rect.width / rect.height;
        mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * a;
        mouse.ty = 0.5 - (e.clientY - rect.top) / rect.height;
      };
      window.addEventListener("pointermove", aim, { passive: true });
      window.addEventListener("pointerdown", aim, { passive: true });
      const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
      let visible = true;
      const io = new IntersectionObserver(
        (es) => {
          visible = es[0]?.isIntersecting ?? visible;
        },
        { threshold: 0 }
      );
      io.observe(canvas);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      let animating = !reduced.matches;
      let raf = 0;
      let prevT = performance.now();
      let clock = 0;
      const rest = { x: 0, y: 0 };
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        const raw = now - prevT;
        prevT = now;
        if (!visible || document.hidden) return;
        const ms = raw > 50 ? 50 : raw < 4.167 ? 4.167 : raw;
        const s = ms > 36.7 ? 2.2 : ms * 0.06;
        clock += ms * 1e-3;
        const kLead = 0.105 * s;
        const kBody = 0.043 * s;
        if (!configRef.current.cursor) {
          mouse.tx = rest.x;
          mouse.ty = rest.y;
        }
        mouse.ax += (mouse.tx - mouse.ax) * kLead;
        mouse.ay += (mouse.ty - mouse.ay) * kLead;
        mouse.x += (mouse.ax - mouse.x) * kBody;
        mouse.y += (mouse.ay - mouse.y) * kBody;
        u1f("iTime", clock);
        u2f("iMouse", mouse.x, mouse.y);
        draw();
      };
      const start = () => {
        if (raf) return;
        prevT = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const stop = () => {
        if (!raf) return;
        cancelAnimationFrame(raf);
        raf = 0;
      };
      const onMotionChange = () => {
        animating = !reduced.matches;
        if (animating) start();
        else {
          stop();
          resize();
          draw();
        }
      };
      reduced.addEventListener("change", onMotionChange);
      applyConfig();
      if (animating) start();
      let mo;
      if (palette === "accent") {
        mo = new MutationObserver(() => applyConfig());
        mo.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme", "data-accent"]
        });
      }
      return () => {
        applyRef.current = null;
        stop();
        reduced.removeEventListener("change", onMotionChange);
        window.removeEventListener("pointermove", aim);
        window.removeEventListener("pointerdown", aim);
        ro.disconnect();
        io.disconnect();
        mo?.disconnect();
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        releaseContext();
      };
    }, [palette, activated, attempt]);
    return /* @__PURE__ */ jsx(
      "canvas",
      {
        ref: (node) => {
          canvasRef.current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        },
        className: cx("hos-gradient", className),
        style: { backgroundColor: resolved.bgColor, ...style },
        "data-failed": failed || void 0,
        "aria-hidden": "true",
        ...props
      }
    );
  }
);
var Container = React10.forwardRef(
  function Container2({ size = "xl", padding = 4, as: Component = "div", className, style, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      Component,
      {
        ref,
        className: cx("hos-container", className),
        "data-size": size,
        style: { "--hos-container-padding": space(padding), ...style },
        ...props
      }
    );
  }
);
var Separator = React10.forwardRef(
  function Separator2({ orientation = "horizontal", label, semantic = false, className, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        className: cx("hos-separator", className),
        "data-orientation": orientation,
        "data-labelled": label ? "" : void 0,
        role: semantic ? "separator" : "none",
        "aria-orientation": semantic ? orientation : void 0,
        ...props,
        children: label && /* @__PURE__ */ jsx("span", { className: "hos-separator__label", children: label })
      }
    );
  }
);
var Card = React10.forwardRef(function Card2({ variant = "outlined", interactive, as: Component = "div", className, ...props }, ref) {
  return /* @__PURE__ */ jsx(
    Component,
    {
      ref,
      className: cx("hos-card", className),
      "data-variant": variant,
      "data-interactive": interactive || void 0,
      ...props
    }
  );
});
var CardHeader = React10.forwardRef(function CardHeader2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("div", { ref, className: cx("hos-card__header", className), ...props });
});
var CardTitle = React10.forwardRef(
  function CardTitle2({ as: Component = "h3", className, ...props }, ref) {
    return /* @__PURE__ */ jsx(Component, { ref, className: cx("hos-card__title", className), ...props });
  }
);
var CardDescription = React10.forwardRef(function CardDescription2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("p", { ref, className: cx("hos-card__description", className), ...props });
});
var CardBody = React10.forwardRef(function CardBody2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("div", { ref, className: cx("hos-card__body", className), ...props });
});
var CardFooter = React10.forwardRef(function CardFooter2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("div", { ref, className: cx("hos-card__footer", className), ...props });
});
var TabsContext = React10.createContext(null);
function useTabs(component) {
  const context = React10.useContext(TabsContext);
  if (!context) {
    throw new Error(`<${component}> must be rendered inside <Tabs>.`);
  }
  return context;
}
var Tabs = React10.forwardRef(function Tabs2({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  activationMode = "automatic",
  variant = "line",
  className,
  children,
  ...props
}, ref) {
  const baseId = React10.useId();
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange
  });
  const context = React10.useMemo(
    () => ({
      value: selected,
      setValue: setSelected,
      baseId,
      orientation,
      activationMode,
      variant
    }),
    [selected, setSelected, baseId, orientation, activationMode, variant]
  );
  return /* @__PURE__ */ jsx(TabsContext.Provider, { value: context, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      className: cx("hos-tabs", className),
      "data-orientation": orientation,
      ...props,
      children
    }
  ) });
});
var TabList = React10.forwardRef(
  function TabList2({ className, children, ...props }, ref) {
    const {
      value: selected,
      orientation,
      activationMode,
      setValue,
      variant
    } = useTabs("TabList");
    const listRef = React10.useRef(null);
    const composedRef = useComposedRefs(ref, listRef);
    const roving = useRovingFocus({
      containerRef: listRef,
      orientation,
      loop: true,
      onFocusItem: (item) => {
        if (activationMode !== "automatic") return;
        const next = item.dataset.value;
        if (next) setValue(next);
      }
    });
    const measure = useEventCallback(() => {
      const list = listRef.current;
      if (!list) return;
      const tab = variant === "line" ? list.querySelector('[role="tab"][data-selected]') : null;
      if (!tab) {
        list.removeAttribute("data-indicator");
        return;
      }
      const vertical = orientation === "vertical";
      const pos = vertical ? tab.offsetTop : tab.offsetLeft;
      const size = vertical ? tab.offsetHeight : tab.offsetWidth;
      list.style.setProperty("--hos-tabs-indicator-pos", `${pos}px`);
      list.style.setProperty("--hos-tabs-indicator-size", `${size}px`);
      list.setAttribute("data-indicator", "");
    });
    useIsomorphicLayoutEffect(measure, [selected, orientation, variant, children, measure]);
    React10.useEffect(() => {
      const list = listRef.current;
      if (!list) return;
      let cancelled = false;
      let frame = 0;
      const enableTravel = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (!cancelled) list.setAttribute("data-animate", "");
        });
      };
      const resync = () => {
        if (cancelled) return;
        list.removeAttribute("data-animate");
        measure();
        enableTravel();
      };
      enableTravel();
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resync);
      observer?.observe(list);
      document.fonts?.ready.then(resync, () => {
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        observer?.disconnect();
      };
    }, [measure]);
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: composedRef,
        role: "tablist",
        "aria-orientation": orientation,
        className: cx("hos-tabs__list", className),
        "data-orientation": orientation,
        "data-variant": variant,
        onKeyDown: roving.onKeyDown,
        ...props,
        children
      }
    );
  }
);
var Tab = React10.forwardRef(function Tab2({ value, badge, className, children, disabled, ...props }, ref) {
  const { value: selected, setValue, baseId, variant } = useTabs("Tab");
  const isSelected = selected === value;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      ref,
      type: "button",
      role: "tab",
      id: `${baseId}-tab-${value}`,
      className: cx("hos-tabs__tab", className),
      "data-hos-item": "",
      "data-value": value,
      "data-variant": variant,
      "data-selected": isSelected || void 0,
      "data-disabled": disabled || void 0,
      "aria-selected": isSelected,
      "aria-controls": `${baseId}-panel-${value}`,
      tabIndex: isSelected ? 0 : -1,
      disabled,
      onClick: () => setValue(value),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { className: "hos-tabs__tab-label", children }),
        badge != null && /* @__PURE__ */ jsx("span", { className: "hos-tabs__tab-badge", children: badge })
      ]
    }
  );
});
var TabPanel = React10.forwardRef(
  function TabPanel2({ value, keepMounted, className, children, ...props }, ref) {
    const { value: selected, baseId } = useTabs("TabPanel");
    const isSelected = selected === value;
    if (!isSelected && !keepMounted) return null;
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "tabpanel",
        id: `${baseId}-panel-${value}`,
        "aria-labelledby": `${baseId}-tab-${value}`,
        className: cx("hos-tabs__panel", className),
        hidden: !isSelected,
        tabIndex: isSelected ? 0 : -1,
        ...props,
        children
      }
    );
  }
);
var AccordionContext = React10.createContext(null);
var ItemContext = React10.createContext(null);
var Accordion = React10.forwardRef(
  function Accordion2({
    type = "single",
    value,
    defaultValue = [],
    onValueChange,
    collapsible = true,
    className,
    children,
    ...props
  }, ref) {
    const baseId = React10.useId();
    const [open, setOpen] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange
    });
    const toggle = React10.useCallback(
      (item) => {
        setOpen((current) => {
          const isOpen = current.includes(item);
          if (type === "single") {
            if (isOpen) return collapsible ? [] : current;
            return [item];
          }
          return isOpen ? current.filter((v) => v !== item) : [...current, item];
        });
      },
      [setOpen, type, collapsible]
    );
    const context = React10.useMemo(
      () => ({ isOpen: (item) => open.includes(item), toggle, baseId }),
      [open, toggle, baseId]
    );
    return /* @__PURE__ */ jsx(AccordionContext.Provider, { value: context, children: /* @__PURE__ */ jsx("div", { ref, className: cx("hos-accordion", className), ...props, children }) });
  }
);
var AccordionItem = React10.forwardRef(
  function AccordionItem2({ value, disabled, className, children, ...props }, ref) {
    const accordion = React10.useContext(AccordionContext);
    if (!accordion) {
      throw new Error("<AccordionItem> must be rendered inside <Accordion>.");
    }
    const open = accordion.isOpen(value);
    return /* @__PURE__ */ jsx(ItemContext.Provider, { value: { value, open }, children: /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        className: cx("hos-accordion__item", className),
        "data-state": open ? "open" : "closed",
        "data-disabled": disabled || void 0,
        ...props,
        children
      }
    ) });
  }
);
var AccordionTrigger = React10.forwardRef(function AccordionTrigger2({ className, children, ...props }, ref) {
  const accordion = React10.useContext(AccordionContext);
  const item = React10.useContext(ItemContext);
  if (!accordion || !item) {
    throw new Error("<AccordionTrigger> must be rendered inside <AccordionItem>.");
  }
  return (
    // The heading wrapper is required: without it, screen-reader users cannot
    // jump between sections with the heading navigation shortcut, which is the
    // main way an accordion is actually navigated.
    /* @__PURE__ */ jsx("h3", { className: "hos-accordion__heading", children: /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: "button",
        className: cx("hos-accordion__trigger", className),
        id: `${accordion.baseId}-trigger-${item.value}`,
        "aria-expanded": item.open,
        "aria-controls": `${accordion.baseId}-content-${item.value}`,
        onClick: () => accordion.toggle(item.value),
        ...props,
        children: [
          /* @__PURE__ */ jsx("span", { className: "hos-accordion__trigger-label", children }),
          /* @__PURE__ */ jsx(
            "svg",
            {
              className: "hos-accordion__chevron",
              viewBox: "0 0 16 16",
              fill: "none",
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsx(
                "path",
                {
                  d: "M4 6l4 4 4-4",
                  stroke: "currentColor",
                  strokeWidth: "1.5",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                }
              )
            }
          )
        ]
      }
    ) })
  );
});
var AccordionContent = React10.forwardRef(function AccordionContent2({ className, children, ...props }, ref) {
  const accordion = React10.useContext(AccordionContext);
  const item = React10.useContext(ItemContext);
  if (!accordion || !item) {
    throw new Error("<AccordionContent> must be rendered inside <AccordionItem>.");
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      role: "region",
      id: `${accordion.baseId}-content-${item.value}`,
      "aria-labelledby": `${accordion.baseId}-trigger-${item.value}`,
      className: cx("hos-accordion__content", className),
      "data-state": item.open ? "open" : "closed",
      inert: !item.open,
      ...props,
      children: /* @__PURE__ */ jsx("div", { className: "hos-accordion__content-inner", children })
    }
  );
});
var Breadcrumb = React10.forwardRef(
  function Breadcrumb2({ items, maxVisible = 4, separator, className, ...props }, ref) {
    const [expanded, setExpanded] = React10.useState(false);
    const collapsed = maxVisible > 0 && items.length > maxVisible && !expanded;
    const visible = collapsed ? [items[0], ...items.slice(items.length - (maxVisible - 1))] : items;
    const hiddenCount = items.length - visible.length;
    return /* @__PURE__ */ jsx(
      "nav",
      {
        ref,
        "aria-label": "Breadcrumb",
        className: cx("hos-breadcrumb", className),
        ...props,
        children: /* @__PURE__ */ jsx("ol", { className: "hos-breadcrumb__list", children: visible.map((item, index) => {
          const isLast = index === visible.length - 1;
          const showEllipsis = collapsed && index === 0;
          return /* @__PURE__ */ jsxs(React10.Fragment, { children: [
            /* @__PURE__ */ jsx("li", { className: "hos-breadcrumb__item", children: isLast ? /* @__PURE__ */ jsx("span", { className: "hos-breadcrumb__current", "aria-current": "page", children: item.label }) : item.href ? /* @__PURE__ */ jsx("a", { className: "hos-breadcrumb__link", href: item.href, children: item.label }) : /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "hos-breadcrumb__link",
                onClick: item.onClick,
                children: item.label
              }
            ) }),
            showEllipsis && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("li", { "aria-hidden": "true", className: "hos-breadcrumb__separator", children: separator ?? /* @__PURE__ */ jsx(SlashIcon, {}) }),
              /* @__PURE__ */ jsx("li", { className: "hos-breadcrumb__item", children: /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "hos-breadcrumb__expand",
                  onClick: () => setExpanded(true),
                  "aria-label": `Show ${hiddenCount} hidden ${hiddenCount === 1 ? "level" : "levels"}`,
                  children: "\u2026"
                }
              ) })
            ] }),
            !isLast && /* @__PURE__ */ jsx("li", { "aria-hidden": "true", className: "hos-breadcrumb__separator", children: separator ?? /* @__PURE__ */ jsx(SlashIcon, {}) })
          ] }, index);
        }) })
      }
    );
  }
);
function SlashIcon() {
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M6 13L10 3", stroke: "currentColor", strokeWidth: "1.25", strokeLinecap: "round" }) });
}
var PageHeader = React10.forwardRef(
  function PageHeader2({
    title,
    description,
    breadcrumb,
    actions,
    meta,
    footer,
    sticky,
    as: Component = "header",
    headingLevel = 1,
    className,
    ...props
  }, ref) {
    const Heading3 = `h${headingLevel}`;
    return /* @__PURE__ */ jsxs(
      Component,
      {
        ref,
        className: cx("hos-page-header", className),
        "data-sticky": sticky || void 0,
        ...props,
        children: [
          breadcrumb && /* @__PURE__ */ jsx("div", { className: "hos-page-header__breadcrumb", children: breadcrumb }),
          /* @__PURE__ */ jsxs("div", { className: "hos-page-header__main", children: [
            /* @__PURE__ */ jsxs("div", { className: "hos-page-header__text", children: [
              /* @__PURE__ */ jsxs("div", { className: "hos-page-header__title-row", children: [
                /* @__PURE__ */ jsx(Heading3, { className: "hos-page-header__title", children: title }),
                meta && /* @__PURE__ */ jsx("div", { className: "hos-page-header__meta", children: meta })
              ] }),
              description && /* @__PURE__ */ jsx("p", { className: "hos-page-header__description", children: description })
            ] }),
            actions && /* @__PURE__ */ jsx("div", { className: "hos-page-header__actions", children: actions })
          ] }),
          footer && /* @__PURE__ */ jsx("div", { className: "hos-page-header__footer", children: footer })
        ]
      }
    );
  }
);
var Toolbar = React10.forwardRef(
  function Toolbar2({ orientation = "horizontal", variant = "plain", className, children, ...props }, ref) {
    const containerRef = React10.useRef(null);
    const roving = useRovingFocus({
      containerRef,
      orientation,
      loop: false
    });
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: (node) => {
          containerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        },
        role: "toolbar",
        "aria-orientation": orientation,
        className: cx("hos-toolbar", className),
        "data-orientation": orientation,
        "data-variant": variant,
        onKeyDown: roving.onKeyDown,
        ...props,
        children
      }
    );
  }
);
var ToolbarButton = React10.forwardRef(
  function ToolbarButton2({ pressed, defaultTabStop, tooltip, tooltipSide = "top", className, disabled, ...props }, ref) {
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: "button",
        className: cx("hos-toolbar__button", className),
        "data-hos-item": "",
        "data-disabled": disabled || void 0,
        "data-pressed": pressed || void 0,
        "aria-pressed": pressed,
        disabled,
        tabIndex: defaultTabStop ? 0 : -1,
        ...props
      }
    );
    if (!tooltip) return button;
    return /* @__PURE__ */ jsx(Tooltip, { content: tooltip, side: tooltipSide, children: button });
  }
);
function ToolbarSeparator({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "separator",
      "aria-orientation": "vertical",
      className: cx("hos-toolbar__separator", className),
      ...props
    }
  );
}
function ToolbarSpacer({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: cx("hos-toolbar__spacer", className), ...props });
}
var Text = React10.forwardRef(function Text2({
  size = "base",
  tone = "default",
  weight,
  numeric,
  mono,
  truncate,
  clamp,
  as: Component = "p",
  className,
  style,
  ...props
}, ref) {
  return /* @__PURE__ */ jsx(
    Component,
    {
      ref,
      className: cx(
        "hos-text",
        truncate && "hos-truncate",
        clamp && "hos-clamp",
        mono && "hos-mono",
        numeric && "hos-tabular",
        className
      ),
      "data-size": size,
      "data-tone": tone,
      "data-weight": weight,
      style: clamp ? { "--hos-clamp-lines": clamp, ...style } : style,
      ...props
    }
  );
});
var Heading = React10.forwardRef(
  function Heading2({ level = 2, size, weight = "semibold", className, ...props }, ref) {
    const Component = `h${level}`;
    const defaultSize = level === 1 ? "2xl" : level === 2 ? "xl" : level === 3 ? "lg" : "md";
    return /* @__PURE__ */ jsx(
      Text,
      {
        ref,
        as: Component,
        size: size ?? defaultSize,
        weight,
        className: cx("hos-heading", className),
        ...props
      }
    );
  }
);
var SYMBOLS = {
  mod: { mac: "\u2318", other: "Ctrl" },
  cmd: { mac: "\u2318", other: "Ctrl" },
  meta: { mac: "\u2318", other: "Win" },
  ctrl: { mac: "\u2303", other: "Ctrl" },
  alt: { mac: "\u2325", other: "Alt" },
  option: { mac: "\u2325", other: "Alt" },
  shift: { mac: "\u21E7", other: "Shift" },
  enter: { mac: "\u21B5", other: "Enter" },
  backspace: { mac: "\u232B", other: "Backspace" },
  escape: { mac: "esc", other: "Esc" },
  esc: { mac: "esc", other: "Esc" },
  tab: { mac: "\u21E5", other: "Tab" },
  space: { mac: "\u2423", other: "Space" },
  up: { mac: "\u2191", other: "\u2191" },
  down: { mac: "\u2193", other: "\u2193" },
  left: { mac: "\u2190", other: "\u2190" },
  right: { mac: "\u2192", other: "\u2192" }
};
function isApplePlatform() {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}
var Kbd = React10.forwardRef(function Kbd2({ keys, size = "md", className, children, ...props }, ref) {
  const [isApple, setIsApple] = React10.useState(false);
  React10.useEffect(() => setIsApple(isApplePlatform()), []);
  if (!keys) {
    return /* @__PURE__ */ jsx("kbd", { ref, className: cx("hos-kbd", className), "data-size": size, ...props, children });
  }
  const parts = keys.split("+").map((part) => part.trim().toLowerCase());
  const rendered = parts.map((part) => {
    const symbol = SYMBOLS[part];
    if (symbol) return isApple ? symbol.mac : symbol.other;
    return part.length === 1 ? part.toUpperCase() : part;
  });
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref,
      className: cx("hos-kbd-group", className),
      "data-size": size,
      "aria-label": parts.join(" plus "),
      ...props,
      children: rendered.map((key, index) => /* @__PURE__ */ jsx("kbd", { className: "hos-kbd", "data-size": size, "aria-hidden": "true", children: key }, index))
    }
  );
});
var Table = React10.forwardRef(
  function Table2({ stickyHeader, zebra, density, className, wrapperClassName, children, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: cx("hos-table__wrapper", wrapperClassName),
        "data-sticky-header": stickyHeader || void 0,
        "data-density": density,
        tabIndex: 0,
        role: "region",
        "aria-label": props["aria-label"],
        children: /* @__PURE__ */ jsx(
          "table",
          {
            ref,
            className: cx("hos-table", className),
            "data-zebra": zebra || void 0,
            ...props,
            children
          }
        )
      }
    );
  }
);
var TableHead = React10.forwardRef(function TableHead2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("thead", { ref, className: cx("hos-table__head", className), ...props });
});
var TableBody = React10.forwardRef(function TableBody2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("tbody", { ref, className: cx("hos-table__body", className), ...props });
});
var TableFoot = React10.forwardRef(function TableFoot2({ className, ...props }, ref) {
  return /* @__PURE__ */ jsx("tfoot", { ref, className: cx("hos-table__foot", className), ...props });
});
var TableRow = React10.forwardRef(
  function TableRow2({ selected, interactive, className, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      "tr",
      {
        ref,
        className: cx("hos-table__row", className),
        "data-selected": selected || void 0,
        "data-interactive": interactive || void 0,
        "aria-selected": selected,
        ...props
      }
    );
  }
);
var TableHeaderCell = React10.forwardRef(function TableHeaderCell2({
  align,
  numeric,
  sortable,
  sortDirection = null,
  onSort,
  width,
  className,
  children,
  style,
  ...props
}, ref) {
  const resolvedAlign = align ?? (numeric ? "end" : "start");
  return /* @__PURE__ */ jsx(
    "th",
    {
      ref,
      scope: "col",
      className: cx("hos-table__header-cell", className),
      "data-align": resolvedAlign,
      "data-numeric": numeric || void 0,
      "data-sortable": sortable || void 0,
      "aria-sort": sortable ? sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none" : void 0,
      style: { width, ...style },
      ...props,
      children: sortable ? /* @__PURE__ */ jsxs("button", { type: "button", className: "hos-table__sort", onClick: onSort, children: [
        /* @__PURE__ */ jsx("span", { children }),
        /* @__PURE__ */ jsx(SortIcon, { direction: sortDirection })
      ] }) : children
    }
  );
});
var TableCell = React10.forwardRef(
  function TableCell2({ align, numeric, truncate, className, ...props }, ref) {
    const resolvedAlign = align ?? (numeric ? "end" : "start");
    return /* @__PURE__ */ jsx(
      "td",
      {
        ref,
        className: cx("hos-table__cell", truncate && "hos-truncate", className),
        "data-align": resolvedAlign,
        "data-numeric": numeric || void 0,
        ...props
      }
    );
  }
);
function TableCaption({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx("caption", { className: cx("hos-table__caption", className), ...props });
}
function SortIcon({ direction }) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: "hos-table__sort-icon",
      "data-direction": direction ?? "none",
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsx(
          "path",
          {
            className: "hos-table__sort-up",
            d: "M8 3.5l3 3.5H5l3-3.5z",
            fill: "currentColor"
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            className: "hos-table__sort-down",
            d: "M8 12.5l-3-3.5h6l-3 3.5z",
            fill: "currentColor"
          }
        )
      ]
    }
  );
}
var Badge = React10.forwardRef(
  function Badge2({
    tone = "neutral",
    variant = "subtle",
    size = "md",
    dot,
    onRemove,
    removeLabel,
    className,
    children,
    ...props
  }, ref) {
    return /* @__PURE__ */ jsxs(
      "span",
      {
        ref,
        className: cx("hos-badge", className),
        "data-tone": tone,
        "data-variant": variant,
        "data-size": size,
        ...props,
        children: [
          dot && /* @__PURE__ */ jsx("span", { className: "hos-badge__dot", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "hos-badge__label", children }),
          onRemove && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "hos-badge__remove",
              onClick: onRemove,
              "aria-label": removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove"),
              children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                "path",
                {
                  d: "M4 4l8 8M12 4l-8 8",
                  stroke: "currentColor",
                  strokeWidth: "1.5",
                  strokeLinecap: "round"
                }
              ) })
            }
          )
        ]
      }
    );
  }
);
function initialsFrom(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}
var Avatar = React10.forwardRef(
  function Avatar2({ src, name, size = "md", shape = "circle", initials, status, className, ...props }, ref) {
    const [failed, setFailed] = React10.useState(false);
    React10.useEffect(() => setFailed(false), [src]);
    const text = initials ?? (name ? initialsFrom(name) : "");
    const showImage = src && !failed;
    return /* @__PURE__ */ jsxs(
      "span",
      {
        ref,
        className: cx("hos-avatar", className),
        "data-size": size,
        "data-shape": shape,
        ...props,
        children: [
          showImage ? /* @__PURE__ */ jsx(
            "img",
            {
              className: "hos-avatar__image",
              src,
              alt: name ?? "",
              onError: () => setFailed(true),
              loading: "lazy",
              decoding: "async"
            }
          ) : /* @__PURE__ */ jsx(
            "span",
            {
              className: "hos-avatar__fallback",
              "aria-hidden": text ? "true" : void 0,
              role: text ? void 0 : "img",
              "aria-label": text ? void 0 : name ?? "Avatar",
              children: text || /* @__PURE__ */ jsx(PersonIcon, {})
            }
          ),
          !showImage && text && /* @__PURE__ */ jsx("span", { className: "hos-sr-only", children: name }),
          status && /* @__PURE__ */ jsx(
            "span",
            {
              className: "hos-avatar__status",
              "data-status": status,
              role: "img",
              "aria-label": status
            }
          )
        ]
      }
    );
  }
);
var AvatarGroup = React10.forwardRef(
  function AvatarGroup2({ max = 4, size = "md", className, children, ...props }, ref) {
    const items = React10.Children.toArray(children).filter(React10.isValidElement);
    const visible = items.slice(0, max);
    const overflow = items.length - visible.length;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        className: cx("hos-avatar-group", className),
        "data-size": size,
        ...props,
        children: [
          visible.map((child, index) => /* @__PURE__ */ jsx("span", { className: "hos-avatar-group__item", children: React10.cloneElement(child, { size }) }, index)),
          overflow > 0 && /* @__PURE__ */ jsx("span", { className: "hos-avatar-group__item", children: /* @__PURE__ */ jsx("span", { className: "hos-avatar", "data-size": size, "data-shape": "circle", children: /* @__PURE__ */ jsxs("span", { className: "hos-avatar__fallback", children: [
            "+",
            overflow
          ] }) }) })
        ]
      }
    );
  }
);
function PersonIcon() {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", className: "hos-avatar__icon", children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "5.5", r: "2.75", fill: "currentColor" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5",
        fill: "currentColor"
      }
    )
  ] });
}
var Skeleton = React10.forwardRef(
  function Skeleton2({ variant = "text", width, height, lines = 1, still, className, style, ...props }, ref) {
    const shared = {
      className: cx("hos-skeleton", className),
      "data-variant": variant,
      "data-still": still || void 0,
      "aria-hidden": true,
      style: {
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        ...style
      }
    };
    if (variant === "text" && lines > 1) {
      return /* @__PURE__ */ jsx("div", { ref, className: "hos-skeleton__lines", "aria-hidden": "true", ...props, children: Array.from({ length: lines }, (_, index) => /* @__PURE__ */ jsx(
        "div",
        {
          ...shared,
          style: {
            ...shared.style,
            width: index === lines - 1 ? "62%" : shared.style.width
          }
        },
        index
      )) });
    }
    return /* @__PURE__ */ jsx("div", { ref, ...shared, ...props });
  }
);
function renderAction(action, variant) {
  if (!action) return null;
  if (React10.isValidElement(action)) return action;
  const config = action;
  return /* @__PURE__ */ jsx(Button, { variant, onClick: config.onClick, children: config.label });
}
var EmptyState = React10.forwardRef(
  function EmptyState2({ title, description, icon, action, secondaryAction, size = "md", className, children, ...props }, ref) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        className: cx("hos-empty-state", className),
        "data-size": size,
        ...props,
        children: [
          icon && /* @__PURE__ */ jsx("div", { className: "hos-empty-state__icon", "aria-hidden": "true", children: icon }),
          /* @__PURE__ */ jsxs("div", { className: "hos-empty-state__text", children: [
            /* @__PURE__ */ jsx("p", { className: "hos-empty-state__title", children: title }),
            description && /* @__PURE__ */ jsx("p", { className: "hos-empty-state__description", children: description })
          ] }),
          children,
          (action || secondaryAction) && /* @__PURE__ */ jsxs("div", { className: "hos-empty-state__actions", children: [
            renderAction(action, "primary"),
            renderAction(secondaryAction, "ghost")
          ] })
        ]
      }
    );
  }
);
var ErrorState = React10.forwardRef(
  function ErrorState2({
    title = "Something went wrong",
    description,
    detail,
    onRetry,
    retryLabel = "Try again",
    icon,
    className,
    ...props
  }, ref) {
    return /* @__PURE__ */ jsx(
      EmptyState,
      {
        ref,
        className: cx("hos-error-state", className),
        title,
        description,
        icon: icon ?? /* @__PURE__ */ jsx(AlertIcon, {}),
        role: "alert",
        action: onRetry ? /* @__PURE__ */ jsx(Button, { variant: "secondary", onClick: onRetry, children: retryLabel }) : void 0,
        ...props,
        children: detail && /* @__PURE__ */ jsx("code", { className: "hos-error-state__detail", children: detail })
      }
    );
  }
);
function AlertIcon() {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M12 8v5M12 16.5v.01",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "9", stroke: "currentColor", strokeWidth: "1.5" })
  ] });
}
var ELLIPSIS = "ellipsis";
function buildPages(page, pageCount, siblingCount) {
  const start = Math.max(2, page - siblingCount);
  const end = Math.min(pageCount - 1, page + siblingCount);
  const items = [1];
  if (start > 2) items.push(start === 3 ? 2 : ELLIPSIS);
  for (let i = start; i <= end; i++) items.push(i);
  if (end < pageCount - 1) {
    items.push(end === pageCount - 2 ? pageCount - 1 : ELLIPSIS);
  }
  if (pageCount > 1) items.push(pageCount);
  return items;
}
var Pagination = React10.forwardRef(
  function Pagination2({
    page,
    pageCount,
    onPageChange,
    siblingCount = 1,
    compact = false,
    disabled = false,
    className,
    ...props
  }, ref) {
    const clamped = Math.min(Math.max(page, 1), Math.max(pageCount, 1));
    const items = React10.useMemo(
      () => buildPages(clamped, pageCount, siblingCount),
      [clamped, pageCount, siblingCount]
    );
    const go = (next) => {
      if (disabled) return;
      const target = Math.min(Math.max(next, 1), pageCount);
      if (target !== clamped) onPageChange(target);
    };
    if (pageCount <= 1) return null;
    return /* @__PURE__ */ jsxs(
      "nav",
      {
        ref,
        "aria-label": "Pagination",
        className: cx("hos-pagination", className),
        "data-disabled": disabled || void 0,
        ...props,
        children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "hos-pagination__arrow",
              onClick: () => go(clamped - 1),
              disabled: disabled || clamped <= 1,
              "aria-label": "Previous page",
              children: /* @__PURE__ */ jsx(ChevronIcon2, { direction: "left" })
            }
          ),
          compact ? /* @__PURE__ */ jsxs("span", { className: "hos-pagination__summary", "aria-live": "polite", children: [
            "Page ",
            clamped,
            " of ",
            pageCount
          ] }) : /* @__PURE__ */ jsx("ul", { className: "hos-pagination__list", children: items.map(
            (item, index) => item === ELLIPSIS ? /* @__PURE__ */ jsx("li", { className: "hos-pagination__ellipsis", "aria-hidden": "true", children: "\u2026" }, `gap-${index}`) : /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "hos-pagination__page",
                onClick: () => go(item),
                disabled,
                "data-current": item === clamped || void 0,
                "aria-current": item === clamped ? "page" : void 0,
                "aria-label": `Page ${item}`,
                children: item
              }
            ) }, item)
          ) }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "hos-pagination__arrow",
              onClick: () => go(clamped + 1),
              disabled: disabled || clamped >= pageCount,
              "aria-label": "Next page",
              children: /* @__PURE__ */ jsx(ChevronIcon2, { direction: "right" })
            }
          )
        ]
      }
    );
  }
);
function ChevronIcon2({ direction }) {
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: direction === "left" ? "M10 3L5.5 8l4.5 5" : "M6 3l4.5 5L6 13",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}

// src/lib/tabbable.ts
var CANDIDATE_SELECTOR = [
  "a[href]",
  "area[href]",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "button",
  "iframe",
  "object",
  "embed",
  "audio[controls]",
  "video[controls]",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]"
].join(",");
function isDisabled(element) {
  if (element.hasAttribute("disabled")) return true;
  if (element.getAttribute("aria-disabled") === "true") return true;
  return element.closest("[inert]") !== null;
}
function isHidden(element) {
  if (typeof element.checkVisibility === "function") {
    return !element.checkVisibility({
      checkOpacity: false,
      checkVisibilityCSS: true
    });
  }
  return element.offsetParent === null && getComputedStyle(element).position !== "fixed";
}
function isFocusable(element) {
  if (!element.matches(CANDIDATE_SELECTOR)) return false;
  if (isDisabled(element)) return false;
  return !isHidden(element);
}
function isTabbable(element) {
  if (!isFocusable(element)) return false;
  return (element.tabIndex ?? -1) >= 0;
}
function getTabbable(container) {
  if (!container) return [];
  const nodes = Array.from(
    container.querySelectorAll(CANDIDATE_SELECTOR)
  );
  if (isTabbable(container)) nodes.unshift(container);
  return nodes.filter(isTabbable);
}
function getInitialFocus(container) {
  if (!container) return null;
  const explicit = container.querySelector("[data-hos-autofocus]");
  if (explicit && isFocusable(explicit)) return explicit;
  return getTabbable(container)[0] ?? container;
}

// src/primitives/use-focus-trap.ts
function useFocusTrap({
  enabled,
  containerRef,
  initialFocusRef,
  returnFocusRef,
  autoFocus = true,
  returnFocus = true
}) {
  const previouslyFocused = React10.useRef(null);
  const layerId = React10.useMemo(() => /* @__PURE__ */ Symbol("hos-focus-trap"), []);
  const getInitialTarget = useEventCallback(() => {
    const explicit = initialFocusRef?.current;
    if (explicit) return explicit;
    return getInitialFocus(containerRef.current);
  });
  React10.useEffect(() => {
    if (!enabled) return;
    pushLayer(layerId);
    return () => removeLayer(layerId);
  }, [enabled, layerId]);
  React10.useEffect(() => {
    if (!enabled) return;
    const doc = ownerDocument(containerRef.current);
    previouslyFocused.current = activeElement(doc);
    let frame = 0;
    if (autoFocus) {
      frame = requestAnimationFrame(() => {
        const target = getInitialTarget();
        target?.focus({ preventScroll: true });
      });
    }
    return () => {
      cancelAnimationFrame(frame);
      if (!returnFocus) return;
      const target = returnFocusRef?.current ?? previouslyFocused.current;
      const current = activeElement(doc);
      const focusIsLoose = current === null || current === doc.body || contains(containerRef.current, current);
      if (target?.isConnected && focusIsLoose) {
        target.focus({ preventScroll: true });
      }
    };
  }, [enabled, autoFocus, returnFocus, containerRef, returnFocusRef, getInitialTarget, layerId]);
  React10.useEffect(() => {
    if (!enabled) return;
    const doc = ownerDocument(containerRef.current);
    const onKeyDown = (event) => {
      if (event.key !== "Tab" || event.defaultPrevented) return;
      if (!isTopLayer(layerId)) return;
      const container = containerRef.current;
      if (!container) return;
      const tabbables = getTabbable(container);
      if (tabbables.length === 0) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }
      const first = tabbables[0];
      const last = tabbables[tabbables.length - 1];
      const current = activeElement(doc);
      if (event.shiftKey && (current === first || current === container)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    const onFocusIn = (event) => {
      if (!isTopLayer(layerId)) return;
      const container = containerRef.current;
      if (!container) return;
      if (contains(container, event.target)) return;
      (getInitialTarget() ?? container).focus({ preventScroll: true });
    };
    doc.addEventListener("keydown", onKeyDown, true);
    doc.addEventListener("focusin", onFocusIn, true);
    return () => {
      doc.removeEventListener("keydown", onKeyDown, true);
      doc.removeEventListener("focusin", onFocusIn, true);
    };
  }, [enabled, containerRef, layerId, getInitialTarget]);
}

// src/primitives/use-scroll-lock.ts
var lockCount = 0;
var restore = null;
function lock() {
  if (lockCount++ > 0) return;
  const body = document.body;
  const previousOverflow = body.style.overflow;
  const previousPaddingRight = body.style.paddingRight;
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbarWidth > 0) {
    const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbarWidth}px`;
  }
  body.style.overflow = "hidden";
  restore = () => {
    body.style.overflow = previousOverflow;
    body.style.paddingRight = previousPaddingRight;
  };
}
function unlock() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  restore?.();
  restore = null;
}
function useScrollLock(enabled) {
  useIsomorphicLayoutEffect(() => {
    if (!enabled || !canUseDOM) return;
    lock();
    return unlock;
  }, [enabled]);
}
var scrollLock = { lock, unlock };
function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  hideCloseButton,
  dismissible = true,
  initialFocusRef,
  className
}) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });
  const panelRef = React10.useRef(null);
  const titleId = React10.useId();
  const descriptionId = React10.useId();
  const { isPresent, ref: presenceRef } = usePresence(isOpen);
  useScrollLock(isPresent);
  useFocusTrap({
    enabled: isPresent,
    containerRef: panelRef,
    initialFocusRef
  });
  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [panelRef],
    closeOnEscape: dismissible,
    // The backdrop handles outside clicks itself, so that a pointerdown that
    // began inside the panel and ended on the backdrop (a drag-select that
    // overshoots) does not count as clicking away.
    closeOnOutsidePointer: false
  });
  if (!isPresent) return null;
  const state = isOpen ? "open" : "closed";
  return /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsxs("div", { className: "hos-dialog__layer", "data-state": state, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "hos-dialog__backdrop",
        "data-state": state,
        "aria-hidden": "true",
        onClick: () => {
          if (dismissible) setOpen(false);
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: (node) => {
          panelRef.current = node;
          presenceRef(node);
        },
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": titleId,
        "aria-describedby": description ? descriptionId : void 0,
        className: cx("hos-dialog", className),
        "data-state": state,
        "data-size": size,
        tabIndex: -1,
        children: [
          /* @__PURE__ */ jsxs("div", { className: "hos-dialog__header", children: [
            /* @__PURE__ */ jsxs("div", { className: "hos-dialog__heading", children: [
              /* @__PURE__ */ jsx("h2", { className: "hos-dialog__title", id: titleId, children: title }),
              description && /* @__PURE__ */ jsx("p", { className: "hos-dialog__description", id: descriptionId, children: description })
            ] }),
            !hideCloseButton && /* @__PURE__ */ jsx(
              IconButton,
              {
                className: "hos-dialog__close",
                variant: "ghost",
                size: "sm",
                label: "Close dialog",
                onClick: () => setOpen(false),
                icon: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: "M4 4l8 8M12 4l-8 8",
                    stroke: "currentColor",
                    strokeWidth: "1.5",
                    strokeLinecap: "round"
                  }
                ) })
              }
            )
          ] }),
          children && /* @__PURE__ */ jsx("div", { className: "hos-dialog__body", children }),
          footer && /* @__PURE__ */ jsx("div", { className: "hos-dialog__footer", children: footer })
        ]
      }
    )
  ] }) });
}
function ConfirmDialog({
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  destructive = false,
  onOpenChange,
  children,
  ...props
}) {
  const cancelRef = React10.useRef(null);
  const [pending, setPending] = React10.useState(false);
  const close = () => onOpenChange?.(false);
  const handleConfirm = async () => {
    try {
      setPending(true);
      await onConfirm();
      close();
    } finally {
      setPending(false);
    }
  };
  return /* @__PURE__ */ jsx(
    Dialog,
    {
      ...props,
      size: props.size ?? "sm",
      onOpenChange,
      initialFocusRef: cancelRef,
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            ref: cancelRef,
            variant: "secondary",
            disabled: pending,
            onClick: () => {
              onCancel?.();
              close();
            },
            children: cancelLabel
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: destructive ? "danger" : "primary",
            loading: pending,
            onClick: handleConfirm,
            children: confirmLabel
          }
        )
      ] }),
      children
    }
  );
}
function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  side = "right",
  title,
  description,
  children,
  footer,
  size = "md",
  hideCloseButton,
  dismissible = true,
  modal = true,
  initialFocusRef,
  className
}) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });
  const panelRef = React10.useRef(null);
  const titleId = React10.useId();
  const descriptionId = React10.useId();
  const { isPresent, ref: presenceRef } = usePresence(isOpen);
  useScrollLock(isPresent && modal);
  useFocusTrap({
    enabled: isPresent && modal,
    containerRef: panelRef,
    initialFocusRef
  });
  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [panelRef],
    closeOnEscape: dismissible,
    // Non-modal drawers have no backdrop to catch the click, so the layer
    // handles outside pointers itself.
    closeOnOutsidePointer: dismissible && !modal
  });
  if (!isPresent) return null;
  const state = isOpen ? "open" : "closed";
  return /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hos-drawer__layer",
      "data-state": state,
      "data-side": side,
      "data-modal": modal || void 0,
      children: [
        modal && /* @__PURE__ */ jsx(
          "div",
          {
            className: "hos-drawer__backdrop",
            "data-state": state,
            "aria-hidden": "true",
            onClick: () => {
              if (dismissible) setOpen(false);
            }
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: (node) => {
              panelRef.current = node;
              presenceRef(node);
            },
            role: "dialog",
            "aria-modal": modal,
            "aria-labelledby": titleId,
            "aria-describedby": description ? descriptionId : void 0,
            className: cx("hos-drawer", className),
            "data-state": state,
            "data-side": side,
            "data-size": size,
            tabIndex: -1,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "hos-drawer__header", children: [
                /* @__PURE__ */ jsxs("div", { className: "hos-drawer__heading", children: [
                  /* @__PURE__ */ jsx("h2", { className: "hos-drawer__title", id: titleId, children: title }),
                  description && /* @__PURE__ */ jsx("p", { className: "hos-drawer__description", id: descriptionId, children: description })
                ] }),
                !hideCloseButton && /* @__PURE__ */ jsx(
                  IconButton,
                  {
                    className: "hos-drawer__close",
                    variant: "ghost",
                    size: "sm",
                    label: "Close panel",
                    onClick: () => setOpen(false),
                    icon: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                      "path",
                      {
                        d: "M4 4l8 8M12 4l-8 8",
                        stroke: "currentColor",
                        strokeWidth: "1.5",
                        strokeLinecap: "round"
                      }
                    ) })
                  }
                )
              ] }),
              children && /* @__PURE__ */ jsx("div", { className: "hos-drawer__body", children }),
              footer && /* @__PURE__ */ jsx("div", { className: "hos-drawer__footer", children: footer })
            ]
          }
        )
      ]
    }
  ) });
}
function Popover({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  showArrow = false,
  trapFocus = true,
  label,
  className
}) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });
  const triggerRef = React10.useRef(null);
  const contentRef = React10.useRef(null);
  const contentId = React10.useId();
  const { isPresent, ref: presenceRef } = usePresence(isOpen);
  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: contentRef,
    enabled: isPresent,
    side,
    align,
    sideOffset,
    alignOffset
  });
  useFocusTrap({
    enabled: isPresent && trapFocus,
    containerRef: contentRef,
    returnFocusRef: triggerRef
  });
  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [triggerRef, contentRef]
  });
  const state = isOpen ? "open" : "closed";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      Slot,
      {
        ref: triggerRef,
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? contentId : void 0,
        onClick: () => setOpen((previous) => !previous),
        children: trigger
      }
    ),
    isPresent && /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsxs(
      "div",
      {
        ref: (node) => {
          contentRef.current = node;
          presenceRef(node);
        },
        id: contentId,
        role: "dialog",
        "aria-label": label,
        className: cx("hos-popover", className),
        "data-state": state,
        "data-side": resolved.side,
        "data-align": resolved.align,
        tabIndex: -1,
        children: [
          showArrow && /* @__PURE__ */ jsx("span", { className: "hos-popover__arrow", "aria-hidden": "true" }),
          children
        ]
      }
    ) })
  ] });
}
var MenuContext = React10.createContext(null);
function Menu({
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  label,
  className
}) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });
  const triggerRef = React10.useRef(null);
  const contentRef = React10.useRef(null);
  const menuId = React10.useId();
  const { isPresent, node: contentNode, ref: presenceRef } = usePresence(isOpen);
  const resolved = useAnchorPosition({
    anchorRef: triggerRef,
    floatingRef: contentRef,
    enabled: isPresent,
    side,
    align,
    sideOffset
  });
  useDismissable({
    enabled: isPresent,
    onDismiss: () => setOpen(false),
    refs: [triggerRef, contentRef]
  });
  const roving = useRovingFocus({
    containerRef: contentRef,
    orientation: "vertical",
    typeahead: true,
    loop: true,
    focusOnHover: true
  });
  const close = React10.useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, [setOpen]);
  const openFrom = React10.useRef("first");
  React10.useEffect(() => {
    if (!isOpen || !contentNode) return;
    const frame = requestAnimationFrame(() => {
      const items = roving.getItems();
      roving.focusItemAt(openFrom.current === "last" ? items.length - 1 : 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, contentNode, roving]);
  const onTriggerKeyDown = (event) => {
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
  const onMenuKeyDown = (event) => {
    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      close();
      return;
    }
    roving.onKeyDown(event);
  };
  const state = isOpen ? "open" : "closed";
  const context = React10.useMemo(() => ({ close }), [close]);
  return /* @__PURE__ */ jsxs(MenuContext.Provider, { value: context, children: [
    /* @__PURE__ */ jsx(
      Slot,
      {
        ref: triggerRef,
        "aria-haspopup": "menu",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? menuId : void 0,
        onClick: () => {
          openFrom.current = "first";
          setOpen((previous) => !previous);
        },
        onKeyDown: onTriggerKeyDown,
        children: trigger
      }
    ),
    isPresent && /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsx(
      "div",
      {
        ref: (node) => {
          contentRef.current = node;
          presenceRef(node);
        },
        id: menuId,
        role: "menu",
        "aria-label": label,
        "aria-orientation": "vertical",
        className: cx("hos-menu", className),
        "data-state": state,
        "data-side": resolved.side,
        onKeyDown: onMenuKeyDown,
        onMouseDown: roving.onMouseDown,
        onPointerMove: roving.onPointerMove,
        tabIndex: -1,
        children
      }
    ) })
  ] });
}
var MenuItem = React10.forwardRef(
  function MenuItem2({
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
  }, ref) {
    const menu = React10.useContext(MenuContext);
    const activate = () => {
      if (disabled) return;
      onSelect?.();
      if (closeOnSelect) menu?.close();
    };
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        role: "menuitem",
        className: cx("hos-menu__item", className),
        "data-hos-item": "",
        "data-disabled": disabled || void 0,
        "data-destructive": destructive || void 0,
        "data-hos-label": textValue ?? (typeof children === "string" ? children : void 0),
        "aria-disabled": disabled,
        tabIndex: -1,
        onClick: activate,
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            activate();
          }
        },
        ...props,
        children: [
          icon && /* @__PURE__ */ jsx("span", { className: "hos-menu__item-icon", "aria-hidden": "true", children: icon }),
          /* @__PURE__ */ jsx("span", { className: "hos-menu__item-label", children }),
          shortcut && /* @__PURE__ */ jsx("span", { className: "hos-menu__item-shortcut", children: shortcut })
        ]
      }
    );
  }
);
var MenuCheckboxItem = React10.forwardRef(
  function MenuCheckboxItem2({ checked = false, onCheckedChange, onSelect, className, children, ...props }, ref) {
    return /* @__PURE__ */ jsx(
      MenuItem,
      {
        ref,
        role: "menuitemcheckbox",
        "aria-checked": checked,
        className: cx("hos-menu__item--checkbox", className),
        closeOnSelect: false,
        onSelect: () => {
          onCheckedChange?.(!checked);
          onSelect?.();
        },
        icon: /* @__PURE__ */ jsx(
          "svg",
          {
            viewBox: "0 0 16 16",
            fill: "none",
            "aria-hidden": "true",
            "data-checked": checked || void 0,
            className: "hos-menu__check",
            children: /* @__PURE__ */ jsx(
              "path",
              {
                d: "M3 8.5l3.5 3.5L13 5",
                stroke: "currentColor",
                strokeWidth: "1.75",
                strokeLinecap: "round",
                strokeLinejoin: "round"
              }
            )
          }
        ),
        ...props,
        children
      }
    );
  }
);
function MenuLabel({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cx("hos-menu__label", className), ...props });
}
function MenuSeparator({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "separator",
      className: cx("hos-menu__separator", className),
      ...props
    }
  );
}
function MenuGroup({
  label,
  className,
  children,
  ...props
}) {
  const labelId = React10.useId();
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-labelledby": label ? labelId : void 0,
      className: cx("hos-menu__group", className),
      ...props,
      children: [
        label && /* @__PURE__ */ jsx("div", { className: "hos-menu__label", id: labelId, children: label }),
        children
      ]
    }
  );
}
var ToastContext = React10.createContext(null);
function ToastProvider({
  children,
  position = "bottom-right",
  max = 4,
  defaultDuration = 5e3
}) {
  const [toasts, setToasts] = React10.useState([]);
  const counter = React10.useRef(0);
  const dismiss = React10.useCallback((id) => {
    setToasts(
      (current) => current.map((item) => item.id === id ? { ...item, open: false } : item)
    );
  }, []);
  const remove = React10.useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);
  const toast = React10.useCallback(
    (options) => {
      const id = options.id ?? `hos-toast-${++counter.current}`;
      setToasts((current) => {
        const next = current.filter((item) => item.id !== id);
        next.push({ ...options, id, open: true });
        return next.slice(-max);
      });
      return id;
    },
    [max]
  );
  const dismissAll = React10.useCallback(() => {
    setToasts((current) => current.map((item) => ({ ...item, open: false })));
  }, []);
  const context = React10.useMemo(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll]
  );
  const isTop = position.startsWith("top");
  return /* @__PURE__ */ jsxs(ToastContext.Provider, { value: context, children: [
    children,
    /* @__PURE__ */ jsx(Portal, { children: /* @__PURE__ */ jsxs(
      "div",
      {
        className: "hos-toast__viewport",
        "data-position": position,
        role: "region",
        "aria-label": "Notifications",
        tabIndex: -1,
        children: [
          /* @__PURE__ */ jsx("div", { "aria-live": "polite", "aria-atomic": "false", className: "hos-toast__live", children: toasts.filter((item) => item.tone !== "danger").map((item) => /* @__PURE__ */ jsx(
            Toast,
            {
              record: item,
              isTop,
              defaultDuration,
              onDismiss: dismiss,
              onRemove: remove
            },
            item.id
          )) }),
          /* @__PURE__ */ jsx("div", { "aria-live": "assertive", "aria-atomic": "false", className: "hos-toast__live", children: toasts.filter((item) => item.tone === "danger").map((item) => /* @__PURE__ */ jsx(
            Toast,
            {
              record: item,
              isTop,
              defaultDuration,
              onDismiss: dismiss,
              onRemove: remove
            },
            item.id
          )) })
        ]
      }
    ) })
  ] });
}
function Toast({ record, isTop, defaultDuration, onDismiss, onRemove }) {
  const { isPresent, ref: presenceRef } = usePresence(record.open);
  const [paused, setPaused] = React10.useState(false);
  const duration = record.duration ?? defaultDuration;
  React10.useEffect(() => {
    if (!isPresent) onRemove(record.id);
  }, [isPresent, record.id, onRemove]);
  React10.useEffect(() => {
    if (!record.open || duration <= 0 || paused) return;
    const timer = setTimeout(() => onDismiss(record.id), duration);
    return () => clearTimeout(timer);
  }, [record.open, record.id, duration, paused, onDismiss]);
  if (!isPresent) return null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: presenceRef,
      className: "hos-toast",
      "data-state": record.open ? "open" : "closed",
      "data-tone": record.tone ?? "neutral",
      "data-side": isTop ? "top" : "bottom",
      onPointerEnter: () => setPaused(true),
      onPointerLeave: () => setPaused(false),
      onFocusCapture: () => setPaused(true),
      onBlurCapture: () => setPaused(false),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "hos-toast__content", children: [
          /* @__PURE__ */ jsx("p", { className: "hos-toast__title", children: record.title }),
          record.description && /* @__PURE__ */ jsx("p", { className: "hos-toast__description", children: record.description })
        ] }),
        record.action && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "hos-toast__action",
            onClick: () => {
              record.action?.onClick();
              onDismiss(record.id);
            },
            children: record.action.label
          }
        ),
        /* @__PURE__ */ jsx(
          IconButton,
          {
            className: "hos-toast__close",
            variant: "ghost",
            size: "sm",
            label: "Dismiss notification",
            onClick: () => onDismiss(record.id),
            icon: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
              "path",
              {
                d: "M4 4l8 8M12 4l-8 8",
                stroke: "currentColor",
                strokeWidth: "1.5",
                strokeLinecap: "round"
              }
            ) })
          }
        )
      ]
    }
  );
}
function useToast() {
  const context = React10.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast() requires a <ToastProvider> ancestor.");
  }
  return context;
}
var Alert = React10.forwardRef(function Alert2({
  tone = "info",
  title,
  icon,
  onDismiss,
  actions,
  variant = "subtle",
  className,
  children,
  ...props
}, ref) {
  const urgent = tone === "danger" || tone === "warning";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      role: urgent ? "alert" : "status",
      "aria-live": urgent ? "assertive" : "polite",
      className: cx("hos-alert", className),
      "data-tone": tone,
      "data-variant": variant,
      ...props,
      children: [
        icon !== null && /* @__PURE__ */ jsx("span", { className: "hos-alert__icon", "aria-hidden": "true", children: icon ?? /* @__PURE__ */ jsx(AlertIcon2, { tone }) }),
        /* @__PURE__ */ jsxs("div", { className: "hos-alert__content", children: [
          title && /* @__PURE__ */ jsx("p", { className: "hos-alert__title", children: title }),
          children && /* @__PURE__ */ jsx("div", { className: "hos-alert__body", children }),
          actions && /* @__PURE__ */ jsx("div", { className: "hos-alert__actions", children: actions })
        ] }),
        onDismiss && /* @__PURE__ */ jsx(
          IconButton,
          {
            className: "hos-alert__dismiss",
            variant: "ghost",
            size: "sm",
            label: "Dismiss",
            onClick: onDismiss,
            icon: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
              "path",
              {
                d: "M4 4l8 8M12 4l-8 8",
                stroke: "currentColor",
                strokeWidth: "1.5",
                strokeLinecap: "round"
              }
            ) })
          }
        )
      ]
    }
  );
});
function AlertIcon2({ tone }) {
  if (tone === "success") {
    return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "7", stroke: "currentColor", strokeWidth: "1.5" }),
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M5 8.5l2 2 4-4.5",
          stroke: "currentColor",
          strokeWidth: "1.75",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ] });
  }
  if (tone === "warning") {
    return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M8 2.2L15 14H1L8 2.2z",
          stroke: "currentColor",
          strokeWidth: "1.5",
          strokeLinejoin: "round"
        }
      ),
      /* @__PURE__ */ jsx("path", { d: "M8 6.5v3.2", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx("circle", { cx: "8", cy: "11.8", r: "0.9", fill: "currentColor" })
    ] });
  }
  if (tone === "danger") {
    return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "7", stroke: "currentColor", strokeWidth: "1.5" }),
      /* @__PURE__ */ jsx("path", { d: "M8 4.5v4", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }),
      /* @__PURE__ */ jsx("circle", { cx: "8", cy: "11.2", r: "0.95", fill: "currentColor" })
    ] });
  }
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "7", stroke: "currentColor", strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M8 7.2v4.3", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx("circle", { cx: "8", cy: "4.7", r: "0.95", fill: "currentColor" })
  ] });
}

export { ACCENTS, Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, Avatar, AvatarGroup, Badge, Breadcrumb, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, ConfirmDialog, Container, Dialog, Drawer, EmptyState, ErrorState, Field, GRADIENT_PRESETS, GRADIENT_PRESET_NAMES, Gradient, Grid, Heading, IconButton, Input, Kbd, Label, Menu, MenuCheckboxItem, MenuGroup, MenuItem, MenuLabel, MenuSeparator, PageHeader, Pagination, Popover, Portal, Radio, RadioGroup, Select, SelectGroup, SelectItem, SelectSeparator, Separator, Skeleton, Slot, Spinner, Stack, Switch, Tab, TabList, TabPanel, Table, TableBody, TableCaption, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow, Tabs, Text, Textarea, ThemeProvider, ThemeScript, ToastProvider, Toolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer, Tooltip, TooltipProvider, composeRefs, cx, scrollLock, useAnchorPosition, useComposedRefs, useControllableState, useDismissable, useFieldControl, useFocusTrap, usePresence, useRovingFocus, useScrollLock, useTheme, useToast };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map