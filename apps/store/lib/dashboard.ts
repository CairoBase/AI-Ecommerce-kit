/** Parts of the dashboard, in their standard order. Each has a component in components/dashboard.tsx. */
export const widgets = ["checklist", "stats", "sales", "todo", "recent", "top", "stock", "regions", "note"] as const;
export type Widget = (typeof widgets)[number];

/** Names under which the dashboard's choices are saved. */
export const DASHBOARD = "dashboard";
export const NOTE = "dashboard-note";

export const periods = [7, 30, 90, 360] as const;
/** Days in one bar of the sales chart. Each period divides evenly. */
export const barDays = { 7: 1, 30: 1, 90: 5, 360: 30 } as const;
