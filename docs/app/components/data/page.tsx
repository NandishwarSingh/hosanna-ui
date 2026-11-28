"use client";

import * as React from "react";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Card,
  CardBody,
  EmptyState,
  ErrorState,
  Grid,
  PageHeader,
  Pagination,
  Skeleton,
  Spinner,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  type SortDirection,
} from "hosanna-ui";
import { Demo, Section } from "@/components/demo";

const ROWS = [
  { name: "Ada Lovelace", email: "ada@analytical.dev", role: "Owner", status: "active", spend: 4820 },
  { name: "Grace Hopper", email: "grace@navy.mil", role: "Admin", status: "active", spend: 3110 },
  { name: "Alan Turing", email: "alan@bletchley.uk", role: "Member", status: "invited", spend: 0 },
  { name: "Katherine Johnson", email: "kj@nasa.gov", role: "Member", status: "active", spend: 1975 },
  { name: "Radia Perlman", email: "radia@spanning.net", role: "Member", status: "suspended", spend: 640 },
];

const STATUS_TONE = {
  active: "success",
  invited: "info",
  suspended: "danger",
} as const;

export default function DataPage() {
  const [sort, setSort] = React.useState<SortDirection>("asc");
  const [page, setPage] = React.useState(3);

  const sorted = React.useMemo(() => {
    if (!sort) return ROWS;
    return [...ROWS].sort((a, b) =>
      sort === "asc" ? a.spend - b.spend : b.spend - a.spend,
    );
  }, [sort]);

  return (
    <>
      <PageHeader
        title="Data & states"
        description="Tables, indicators, and the three states every collection has besides the happy path: loading, empty, and failed."
      />

      <Section
        id="table"
        title="Table"
        note="Always wrapped in its own horizontally scrollable region: the only reliable way to stop a wide table forcing the whole page to scroll sideways. The wrapper is focusable and labelled, because a scrollable region with no tab stop is unusable without a mouse."
      >
        <Demo block>
          <Table aria-label="Team members" stickyHeader>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Member</TableHeaderCell>
                <TableHeaderCell width="18%">Role</TableHeaderCell>
                <TableHeaderCell width="16%">Status</TableHeaderCell>
                <TableHeaderCell
                  width="16%"
                  numeric
                  sortable
                  sortDirection={sort}
                  onSort={() => setSort(sort === "asc" ? "desc" : "asc")}
                >
                  Spend
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((row) => (
                <TableRow key={row.email} interactive>
                  <TableCell>
                    <Stack direction="row" gap={2} align="center">
                      <Avatar size="sm" name={row.name} />
                      <Stack gap={0}>
                        <Text size="sm">{row.name}</Text>
                        <Text size="xs" tone="subtle">
                          {row.email}
                        </Text>
                      </Stack>
                    </Stack>
                  </TableCell>
                  <TableCell>{row.role}</TableCell>
                  <TableCell>
                    <Badge tone={STATUS_TONE[row.status as keyof typeof STATUS_TONE]} dot>
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell numeric>${row.spend.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Demo>

        <Demo block>
          <Pagination page={page} pageCount={24} onPageChange={setPage} />
        </Demo>
      </Section>

      <Section
        id="badge-avatar"
        title="Badge & Avatar"
        note="Colour never carries the meaning on its own: the text does. A tone reinforces it, which is what keeps these readable for the roughly 8% of men with a colour vision deficiency."
      >
        <Demo>
          <Badge tone="neutral">Draft</Badge>
          <Badge tone="accent">Beta</Badge>
          <Badge tone="success" dot>
            Deployed
          </Badge>
          <Badge tone="warning" variant="outline">
            Degraded
          </Badge>
          <Badge tone="danger" variant="solid">
            Incident
          </Badge>
          <Badge tone="info" onRemove={() => {}}>
            filter: region=eu
          </Badge>
        </Demo>

        <Demo>
          <Avatar name="Ada Lovelace" status="online" />
          <Avatar name="Grace Hopper" size="lg" status="busy" />
          <Avatar name="Alan Turing" shape="square" />
          <Avatar src="/broken.png" name="Fallback Person" />
          <AvatarGroup max={3}>
            <Avatar name="Ada Lovelace" />
            <Avatar name="Grace Hopper" />
            <Avatar name="Alan Turing" />
            <Avatar name="Katherine Johnson" />
            <Avatar name="Radia Perlman" />
          </AvatarGroup>
        </Demo>
      </Section>

      <Section
        id="loading"
        title="Loading"
        note="Skeletons must match the shape of what replaces them. A placeholder of the wrong size is worse than a spinner: the page visibly jumps when the content lands and the user loses their place."
      >
        <Demo>
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
          <Spinner variant="dots" size="lg" />
          <Spinner variant="bars" size="lg" />
        </Demo>

        <Demo block>
          <Grid minItemWidth="240px" gap={3}>
            {[0, 1].map((index) => (
              <Card key={index}>
                <CardBody>
                  <Stack direction="row" gap={3} align="center">
                    <Skeleton variant="circle" width={32} height={32} />
                    <Stack gap={1} grow>
                      <Skeleton variant="text" width="55%" />
                      <Skeleton variant="text" width="35%" />
                    </Stack>
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </Grid>
        </Demo>
      </Section>

      <Section
        id="empty"
        title="Empty & error"
        note="Worth designing properly: the empty state is the first thing every new user sees, and the only screen that gets to explain what the feature is for."
      >
        <Demo block>
          <Card>
            <EmptyState
              title="No integrations yet"
              description="Connect a service to start syncing events into this workspace. You can change or remove it at any time."
              action={{ label: "Browse integrations", onClick: () => {} }}
              secondaryAction={{ label: "Read the docs", onClick: () => {} }}
              icon={
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10 6.5h4a3 3 0 013 3v4" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              }
            />
          </Card>
        </Demo>

        <Demo block caption="detail is for a request id support can trace: never raw exception text or a stack trace.">
          <Card>
            <ErrorState
              title="Could not load members"
              description="The request timed out. Your connection may be unstable, or the service may be under load."
              detail="req_8f2a41c9be7d"
              onRetry={() => {}}
            />
          </Card>
        </Demo>
      </Section>
    </>
  );
}
