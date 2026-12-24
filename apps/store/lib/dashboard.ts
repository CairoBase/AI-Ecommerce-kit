/** What the dashboard can show. Each has a component in components/dashboard.tsx. */
export const widgets = [
  "checklist", "stats", "sales", "todo", "recent", "funnel", "searches", "top", "stock", "regions", "tasks", "links", "note",
] as const;
export type Widget = (typeof widgets)[number];

export const groups = ["sales", "customers", "stock", "tools"] as const;
export const sizes = ["small", "medium", "wide"] as const;
export type Size = (typeof sizes)[number];
export const periods = [7, 30, 90, 360] as const;
export type Days = (typeof periods)[number];
/** Days in one bar of the sales chart. Each period divides evenly. */
export const barDays = { 7: 1, 30: 1, 90: 5, 360: 30 } as const;

/** "period" marks widgets that report on a number of days. */
export const widgetInfo: Record<Widget, { group: (typeof groups)[number]; size: Size; period?: true }> = {
  checklist: { group: "tools", size: "wide" },
  stats: { group: "sales", size: "wide", period: true },
  sales: { group: "sales", size: "wide", period: true },
  todo: { group: "sales", size: "medium" },
  recent: { group: "sales", size: "medium" },
  funnel: { group: "customers", size: "medium", period: true },
  searches: { group: "customers", size: "medium", period: true },
  top: { group: "sales", size: "small", period: true },
  stock: { group: "stock", size: "small" },
  regions: { group: "customers", size: "small", period: true },
  tasks: { group: "tools", size: "small" },
  links: { group: "tools", size: "small" },
  note: { group: "tools", size: "small" },
};

export interface Placed {
  id: string;
  type: Widget;
  size: Size;
  /** Its own period. Without one, it follows the choice at the top of the page. */
  days?: Days;
}
export const MAX_WIDGETS = 30;

export interface Task {
  id: string;
  text: string;
  done: boolean;
}
export interface SavedLink {
  id: string;
  label: string;
  href: string;
}

/** Names under which the dashboard's contents are saved. */
export const DASHBOARD = "dashboard";
export const NOTE = "dashboard-note";
export const TASKS = "dashboard-tasks";
export const LINKS = "dashboard-links";

const place = (type: Widget): Placed => ({ id: type, type, size: widgetInfo[type].size });

/** Reads a saved layout, skipping widgets that no longer exist. Early versions saved only names. */
export function readLayout(saved: unknown): Placed[] {
  if (!Array.isArray(saved)) return widgets.map(place);
  const known = (type: unknown): type is Widget => (widgets as readonly unknown[]).includes(type);
  return saved.flatMap((item): Placed[] => (known(item) ? [place(item)] : known(item?.type) ? [item as Placed] : []));
}
