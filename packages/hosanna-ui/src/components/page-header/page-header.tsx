"use client";

import * as React from "react";
import { cx } from "../../lib/cx";

// `title` is omitted from the base attributes: the HTML attribute is a string
// tooltip, whereas here it is the page's heading content and takes any node.
export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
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
export const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  function PageHeader(
    {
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
    },
    ref,
  ) {
    const Heading = `h${headingLevel}` as React.ElementType;

    return (
      <Component
        ref={ref}
        className={cx("hos-page-header", className)}
        data-sticky={sticky || undefined}
        {...props}
      >
        {breadcrumb && <div className="hos-page-header__breadcrumb">{breadcrumb}</div>}

        <div className="hos-page-header__main">
          <div className="hos-page-header__text">
            <div className="hos-page-header__title-row">
              <Heading className="hos-page-header__title">{title}</Heading>
              {meta && <div className="hos-page-header__meta">{meta}</div>}
            </div>
            {description && (
              <p className="hos-page-header__description">{description}</p>
            )}
          </div>

          {actions && <div className="hos-page-header__actions">{actions}</div>}
        </div>

        {footer && <div className="hos-page-header__footer">{footer}</div>}
      </Component>
    );
  },
);
