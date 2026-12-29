// The little pictures in the split view picker (#atolye): one box per pane, drawn the way splitBoxes puts them,
// so the button shows the arrangement it gives.
import { SPLIT_RECTS, type SplitLayout } from "./viewport/split";

const RECTS = SPLIT_RECTS;

export function SplitGlyph({ layout }: { layout: SplitLayout }) {
  return (
    <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" aria-hidden="true">
      {RECTS[layout].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" />
      ))}
    </svg>
  );
}
