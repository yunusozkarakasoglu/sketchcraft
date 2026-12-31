// The person's own tool bars (#atolye): named lists of buttons — modeling tools, the view buttons, the split view's
// arrangements, a plugin's commands — that are drawn as tool sets and can be dragged anywhere, docked to an edge or
// hidden. They live beside the model in `~/Documents/SketchCraft` ... no: they are a way of working, not part of the
// model, so they are kept in the app's own store (localStorage), like the skin and the layout.

/** A button: a tool id (`line`), a command button (`cmd:view.top`) or a plugin's (`plugin:<plugin>:<command>`). */
export type BarButton = string;

/** A bar of the person's own. `groups` is what is drawn (a new group starts where the editor put a separator). */
export interface CustomBar {
  id: string;
  name: string;
  shown: boolean;
  groups: BarButton[][];
  /** the size the person dragged out at its corner (CSS pixels); unset: as wide as its buttons need */
  w?: number;
  h?: number;
  /** pinned where it is: the grip no longer moves it */
  locked?: boolean;
  /** hand-laid buttons: per row, and one column */
  cols?: number;
  vertical?: boolean;
  /** where it starts out on the page: the four sides, as the editor's Konum asks (#atolye) */
  dock?: "bottom" | "top" | "left" | "right";
}

const KEY = "sketchcraft.customBars";
const MAX_BARS = 24;
const MAX_BUTTONS = 60;

const cleanGroups = (raw: unknown): BarButton[][] => {
  if (!Array.isArray(raw)) return [];
  const out: BarButton[][] = [];
  let n = 0;
  for (const g of raw.slice(0, 12)) {
    if (!Array.isArray(g)) continue;
    const group: BarButton[] = [];
    for (const b of g) {
      if (typeof b !== "string" || !b.trim() || b.length > 120 || n >= MAX_BUTTONS) continue;
      group.push(b);
      n++;
    }
    if (group.length) out.push(group);
  }
  return out;
};

/** Bars read back from the store: only well-formed ones (a bad value must never stop the app starting). */
export function cleanBars(raw: unknown): CustomBar[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomBar[] = [];
  const seen = new Set<string>();
  for (const b of raw.slice(0, MAX_BARS)) {
    if (!b || typeof b !== "object") continue;
    const r = b as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) : "";
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v) : undefined);
    out.push({
      id,
      name: typeof r.name === "string" && r.name.trim() ? r.name.trim().slice(0, 60) : "Toolbar",
      shown: r.shown !== false,
      groups: cleanGroups(r.groups),
      w: num(r.w, 80, 4000),
      h: num(r.h, 30, 3000),
      locked: r.locked === true,
      cols: typeof r.cols === "number" && r.cols >= 1 && r.cols <= 12 ? Math.round(r.cols) : undefined,
      vertical: r.vertical === true,
      dock: r.dock === "top" || r.dock === "left" || r.dock === "right" ? r.dock : "bottom",
    });
  }
  return out;
}

export function readBars(): CustomBar[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? cleanBars(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function writeBars(bars: CustomBar[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(bars.slice(0, MAX_BARS)));
    window.dispatchEvent(new Event("sketchcraft:bars"));
  } catch {
    /* private window: not kept */
  }
}

/** A new bar's id: unique among the ones there (`bar-1`, `bar-2`, ...). */
export function newBarId(bars: CustomBar[]): string {
  for (let i = 1; i < 999; i++) if (!bars.some((b) => b.id === `bar-${i}`)) return `bar-${i}`;
  return `bar-${Date.now() % 100000}`;
}

/** Everything on a bar, flat (for "is this button already there?"). */
export const flatButtons = (b: CustomBar): BarButton[] => b.groups.flat();

/** Add a button to the last group unless it is there already; a separator starts a new group. */
export function addButton(b: CustomBar, id: BarButton): CustomBar {
  if (id === "|") return { ...b, groups: [...b.groups, []] };
  if (flatButtons(b).includes(id)) return b;
  const groups = b.groups.length ? b.groups.map((g) => [...g]) : [[]];
  groups[groups.length - 1].push(id);
  return { ...b, groups };
}

/** Take a button out; a group left empty is dropped. */
export function removeButton(b: CustomBar, id: BarButton): CustomBar {
  return { ...b, groups: b.groups.map((g) => g.filter((x) => x !== id)).filter((g) => g.length) };
}

/** Set a bar's size (the corner handle) or pin it where it is. */
export function resizeBar(b: CustomBar, w: number, h: number): CustomBar {
  return { ...b, w: Math.max(80, Math.min(4000, Math.round(w))), h: Math.max(30, Math.min(3000, Math.round(h))) };
}
export const toggleLock = (b: CustomBar): CustomBar => ({ ...b, locked: !b.locked });

/** Move a button one place left (-1) or right (+1) inside its own group. */
export function moveButton(b: CustomBar, id: BarButton, dir: -1 | 1): CustomBar {
  return {
    ...b,
    groups: b.groups.map((g) => {
      const i = g.indexOf(id);
      if (i < 0) return g;
      const j = i + dir;
      if (j < 0 || j >= g.length) return g;
      const copy = [...g];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    }),
  };
}
