import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "hosanna-ui";

export function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="docs__section" id={id}>
      <h2 className="docs__section-title">{title}</h2>
      {note && <p className="docs__section-note">{note}</p>}
      {children}
    </section>
  );
}

export function Demo({
  children,
  code,
  caption,
  block = false,
}: {
  /** Optional: a Demo may be code-only, for a snippet with nothing to render. */
  children?: React.ReactNode;
  code?: string;
  caption?: string;
  block?: boolean;
}) {
  return (
    <div className="demo">
      {children !== undefined && (
        <div className="demo__stage" data-block={block || undefined}>
          {children}
        </div>
      )}
      {caption && <p className="demo__caption">{caption}</p>}
      {code && <pre className="demo__code">{code.trim()}</pre>}
    </div>
  );
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export function PropsTable({ rows, label }: { rows: PropRow[]; label: string }) {
  return (
    <div className="props">
      <Table aria-label={label}>
        <TableHead>
          <TableRow>
            <TableHeaderCell width="22%">Prop</TableHeaderCell>
            <TableHeaderCell width="26%">Type</TableHeaderCell>
            <TableHeaderCell width="14%">Default</TableHeaderCell>
            <TableHeaderCell>Description</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>
                <code>{row.name}</code>
              </TableCell>
              <TableCell>
                <span className="props__type">{row.type}</span>
              </TableCell>
              <TableCell>
                <span className="props__type">{row.default ?? "—"}</span>
              </TableCell>
              <TableCell>{row.description}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
