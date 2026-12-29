// Split view (#atolye): the model view divided into one, two, three or four panes, as Blender splits its editor.
// Four shapes are offered (see LAYOUTS); each pane keeps its own camera and the pane the pointer last clicked in is
// the one the tools and the camera controls work in (Viewport.tsx swaps its camera in).
//
// One renderer draws every pane, so a pane is a box in the canvas: `splitBoxes` gives them and `paneAtPoint` says
// which one a click landed in. The choice is kept for next time.

export type SplitLayout = "one" | "cols" | "leftRows" | "rightRows" | "grid";

export const SPLIT_LAYOUTS: SplitLayout[] = ["one", "cols", "leftRows", "rightRows", "grid"];

/** How many panes a layout has. */
export const paneCount = (l: SplitLayout): number => (l === "one" ? 1 : l === "cols" ? 2 : l === "grid" ? 4 : 3);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Pane `i`'s box in a view `w` × `h` CSS pixels, from its top-left corner, whole pixels only:
 *  - one: the whole view
 *  - cols: two columns, equal
 *  - leftRows: the left column in two rows, the right one whole (3 panes)
 *  - rightRows: the left one whole, the right column in two rows (3 panes)
 *  - grid: two columns and two rows (4 panes)
 */
export function splitBoxes(layout: SplitLayout, w: number, h: number): Box[] {
  const w0 = Math.floor(w / 2);
  const h0 = Math.floor(h / 2);
  const L = { x: 0, y: 0, w: w0, h };
  const R = { x: w0, y: 0, w: w - w0, h };
  switch (layout) {
    case "one":
      return [{ x: 0, y: 0, w, h }];
    case "cols":
      return [L, R];
    case "leftRows":
      return [
        { x: 0, y: 0, w: w0, h: h0 },
        { x: 0, y: h0, w: w0, h: h - h0 },
        R,
      ];
    case "rightRows":
      return [
        L,
        { x: w0, y: 0, w: w - w0, h: h0 },
        { x: w0, y: h0, w: w - w0, h: h - h0 },
      ];
    case "grid":
      return [
        { x: 0, y: 0, w: w0, h: h0 },
        { x: w0, y: 0, w: w - w0, h: h0 },
        { x: 0, y: h0, w: w0, h: h - h0 },
        { x: w0, y: h0, w: w - w0, h: h - h0 },
      ];
  }
}

/** Which pane the point (x, y), from the view's top-left corner, is in (0 when the point is outside them all). */
export function paneAtPoint(layout: SplitLayout, x: number, y: number, w: number, h: number): number {
  const boxes = splitBoxes(layout, w, h);
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return i;
  }
  return 0;
}

/** One box per pane for the little pictures in the picker, on a 20 × 16 grid (the same shapes splitBoxes draws). */
export const SPLIT_RECTS: Record<SplitLayout, [number, number, number, number][]> = {
  one: [[1, 1, 18, 14]],
  cols: [
    [1, 1, 8, 14],
    [10, 1, 8, 14],
  ],
  leftRows: [
    [1, 1, 8, 6],
    [1, 8, 8, 7],
    [10, 1, 8, 14],
  ],
  rightRows: [
    [1, 1, 8, 14],
    [10, 1, 8, 6],
    [10, 8, 8, 7],
  ],
  grid: [
    [1, 1, 8, 6],
    [10, 1, 8, 6],
    [1, 8, 8, 7],
    [10, 8, 8, 7],
  ],
};

/** The flat views the extra panes start with, in order (the first pane is the view as it was). */
export const STARTER_VIEWS = ["top", "front", "right", "left"] as const;

const KEY = "sketchcraft.split";
const KNOWN = new Set<string>(SPLIT_LAYOUTS);

export function cleanLayout(raw: unknown): SplitLayout {
  return typeof raw === "string" && KNOWN.has(raw) ? (raw as SplitLayout) : "one";
}

export function readSplit(): SplitLayout {
  try {
    return cleanLayout(localStorage.getItem(KEY));
  } catch {
    return "one";
  }
}

export function saveSplit(layout: SplitLayout) {
  try {
    localStorage.setItem(KEY, layout);
  } catch {
    /* private window: not kept */
  }
}
