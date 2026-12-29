// The little pictures in the split view picker (#atolye): one box per pane, drawn the way splitBoxes puts them,
// so the button shows the arrangement it gives.
import type { SplitLayout } from "./viewport/split";

const RECTS: Record<SplitLayout, [number, number, number, number][]> = {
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

export function SplitGlyph({ layout }: { layout: SplitLayout }) {
  return (
    <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" aria-hidden="true">
      {RECTS[layout].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" />
      ))}
    </svg>
  );
}
