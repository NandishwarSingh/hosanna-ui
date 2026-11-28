"use client";

import * as React from "react";
import { cx } from "../../lib/cx";
import { useComposedRefs } from "../../lib/compose-refs";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useFieldControl } from "../field/field-context";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** Grow with content instead of scrolling. */
  autoResize?: boolean;
  /** Upper bound for autoResize, in rows. Beyond this it scrolls. */
  maxRows?: number;
  /** Show a live "n / max" counter. Requires maxLength. */
  showCount?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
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
    },
    ref,
  ) {
    const field = useFieldControl({ id, disabled, required, invalid, "aria-describedby": describedBy });
    const innerRef = React.useRef<HTMLTextAreaElement>(null);
    const composedRef = useComposedRefs(ref, innerRef);

    const [count, setCount] = React.useState(
      () => String(value ?? defaultValue ?? "").length,
    );

    const resize = React.useCallback(() => {
      const node = innerRef.current;
      if (!node || !autoResize) return;

      // Collapse first: scrollHeight only shrinks if the element is not already
      // being held open by its current height.
      node.style.height = "auto";

      let next = node.scrollHeight;
      if (maxRows) {
        const styles = getComputedStyle(node);
        const lineHeight = parseFloat(styles.lineHeight) || 20;
        const vertical =
          parseFloat(styles.paddingTop) +
          parseFloat(styles.paddingBottom) +
          parseFloat(styles.borderTopWidth) +
          parseFloat(styles.borderBottomWidth);
        const max = lineHeight * maxRows + vertical;
        next = Math.min(next, max);
        node.style.overflowY = node.scrollHeight > max ? "auto" : "hidden";
      }

      node.style.height = `${next}px`;
    }, [autoResize, maxRows]);

    // Runs before paint so the box is never briefly the wrong size, and re-runs
    // on controlled value changes made from outside (a reset, a paste handler).
    useIsomorphicLayoutEffect(resize, [resize, value]);

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCount(event.target.value.length);
      resize();
      onChange?.(event);
    };

    const counterId = showCount && maxLength ? `${field.id}-count` : undefined;
    const describedByWithCount =
      [field["aria-describedby"], counterId].filter(Boolean).join(" ") || undefined;

    return (
      <div
        className="hos-textarea"
        data-invalid={field["aria-invalid"] || undefined}
        data-disabled={field.disabled || undefined}
        data-auto-resize={autoResize || undefined}
      >
        <textarea
          ref={composedRef}
          className={cx("hos-textarea__control", className)}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          {...field}
          aria-describedby={describedByWithCount}
          {...props}
        />

        {showCount && maxLength !== undefined && (
          <div
            className="hos-textarea__count"
            id={counterId}
            data-near-limit={count / maxLength > 0.9 || undefined}
            // Polite would interrupt on every keystroke; the count is visible,
            // and it is read on demand when the field is described.
            aria-live="off"
          >
            {count} / {maxLength}
          </div>
        )}
      </div>
    );
  },
);
