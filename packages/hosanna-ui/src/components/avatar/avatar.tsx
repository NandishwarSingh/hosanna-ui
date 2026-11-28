"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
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

function initialsFrom(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  // First and last, not first two — "Ada Byron Lovelace" reads better as AL.
  return (words[0]![0]! + words[words.length - 1]![0]!).toUpperCase();
}

/**
 * Profile image with an initials fallback.
 *
 * The image is swapped out on error rather than left showing a broken-image
 * icon, and the fallback renders first so there is never a blank hole while the
 * image loads.
 */
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  function Avatar(
    { src, name, size = "md", shape = "circle", initials, status, className, ...props },
    ref,
  ) {
    const [failed, setFailed] = React.useState(false);

    // A new src deserves a fresh attempt — otherwise one failure poisons the
    // component for every later image.
    React.useEffect(() => setFailed(false), [src]);

    const text = initials ?? (name ? initialsFrom(name) : "");
    const showImage = src && !failed;

    return (
      <span
        ref={ref}
        className={cx("hos-avatar", className)}
        data-size={size}
        data-shape={shape}
        {...props}
      >
        {showImage ? (
          <img
            className="hos-avatar__image"
            src={src}
            alt={name ?? ""}
            onError={() => setFailed(true)}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span
            className="hos-avatar__fallback"
            // The name is on the wrapper's title/aria where needed; the
            // initials themselves are decorative and would be read as noise.
            aria-hidden={text ? "true" : undefined}
            role={text ? undefined : "img"}
            aria-label={text ? undefined : (name ?? "Avatar")}
          >
            {text || <PersonIcon />}
          </span>
        )}

        {!showImage && text && <span className="hos-sr-only">{name}</span>}

        {status && (
          <span
            className="hos-avatar__status"
            data-status={status}
            role="img"
            aria-label={status}
          />
        )}
      </span>
    );
  },
);

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show at most this many, then a "+n" counter. */
  max?: number;
  size?: AvatarSize;
}

/** Overlapping row of avatars with an overflow count. */
export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup({ max = 4, size = "md", className, children, ...props }, ref) {
    const items = React.Children.toArray(children).filter(React.isValidElement);
    const visible = items.slice(0, max);
    const overflow = items.length - visible.length;

    return (
      <div
        ref={ref}
        className={cx("hos-avatar-group", className)}
        data-size={size}
        {...props}
      >
        {visible.map((child, index) => (
          <span className="hos-avatar-group__item" key={index}>
            {React.cloneElement(child as React.ReactElement<AvatarProps>, { size })}
          </span>
        ))}

        {overflow > 0 && (
          <span className="hos-avatar-group__item">
            <span className="hos-avatar" data-size={size} data-shape="circle">
              <span className="hos-avatar__fallback">+{overflow}</span>
            </span>
          </span>
        )}
      </div>
    );
  },
);

function PersonIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="hos-avatar__icon">
      <circle cx="8" cy="5.5" r="2.75" fill="currentColor" />
      <path
        d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5"
        fill="currentColor"
      />
    </svg>
  );
}
