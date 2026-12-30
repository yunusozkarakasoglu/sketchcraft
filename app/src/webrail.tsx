// The Web layout's right edge: a rail of panel tiles, each with a pill label,
// like SketchUp for Web's tray. Picking a tile slides its panel out; picking
// the open one puts it away. The icons are our own drawings.

import type { ReactNode } from "react";
import { useLocale } from "./locale";
import type { SideTab } from "./sidetabs";

const svg = (body: ReactNode) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {body}
  </svg>
);

/** One drawing per panel: thin ink outlines on a 24px grid. */
export const RAIL_ICONS: Record<SideTab, () => ReactNode> = {
  properties: () =>
    svg(
      <>
        <path d="M12 3.5 19.5 7.8v8.4L12 20.5 4.5 16.2V7.8Z" />
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 10.9v2.6M12 9.6v.1" />
      </>,
    ),
  outliner: () =>
    svg(
      <>
        <rect x="4" y="4.5" width="5" height="4" rx=".6" />
        <rect x="10" y="10" width="5" height="4" rx=".6" />
        <rect x="10" y="15.5" width="5" height="4" rx=".6" />
        <path d="M6.5 8.5v9h3.5M6.5 12h3.5M11 6.5h9" />
      </>,
    ),
  shapes: () =>
    svg(
      <>
        <rect x="3.5" y="11.5" width="9" height="9" rx=".6" />
        <circle cx="16" cy="16" r="4.5" />
        <path d="M12 3.5 16 9.5H8Z" />
      </>,
    ),
  library: () =>
    svg(
      <>
        <path d="M12 3.5 16.5 6v5L12 13.5 7.5 11V6Z" />
        <path d="M7.5 11 3.5 13.3v5L8 20.8l4-2.3v-5M16.5 11l4 2.3v5L16 20.8l-4-2.3" />
      </>,
    ),
  views: () =>
    svg(
      <>
        <rect x="3.5" y="6" width="17" height="12" rx="1.5" />
        <path d="m10 9.5 5 2.5-5 2.5Z" />
      </>,
    ),
  pages: () =>
    svg(
      <>
        <rect x="5.5" y="3.5" width="13" height="17" rx="1" />
        <path d="M8.5 8h7M8.5 11h7M8.5 14h4" />
      </>,
    ),
  floors: () =>
    svg(
      <>
        <path d="M12 4.5 20 8.2 12 12 4 8.2Z" />
        <path d="m4 12 8 3.8 8-3.8M4 15.8l8 3.7 8-3.7" />
      </>,
    ),
  materials: () =>
    svg(
      <>
        <path d="M12 3.5c4 2.2 6 5.2 6 8.5a6 6 0 0 1-12 0c0-3.3 2-6.3 6-8.5Z" />
        <path d="M9.5 13a2.5 2.5 0 0 0 2.5 2.5" />
      </>,
    ),
  toolbars: () =>
    svg(
      <>
        <path d="M3.5 8.5h17M3.5 15.5h17" />
        <path d="M7 5.5v6M12 5.5v6M17 5.5v6M7 12.5v6M12 12.5v6M17 12.5v6" />
      </>,
    ),
  ai: () =>
    svg(
      <>
        <path d="M11 4.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z" />
        <path d="M18 3.5v3M16.5 5h3" />
      </>,
    ),
};

export function WebRail({ tabs, cur, open, label, onPick, text }: { tabs: readonly SideTab[]; cur: SideTab; open: boolean; label: (t: SideTab) => string; onPick: (t: SideTab) => void; /** writing turned on its side, no icons (the Atölye workspace) */ text?: boolean }) {
  const { t: tr } = useLocale();
  // the icon tray moves the open panel's tile into the panel's header; the written rail keeps every tab,
  // because picking the open one again is how the panel is put away (#atolye)
  const shown = text || !open ? tabs : tabs.filter((t) => t !== cur);
  return (
    <nav className={`web-rail${text ? " text" : ""}`} aria-label={tr("webrail.panels")}>
      {shown.map((t) => (
        <button key={t} className={`web-tile${open && t === cur ? " on" : ""}`} onClick={() => onPick(t)} aria-label={label(t)} data-testid={`rail-${t}`}>
          <span className="web-pill">{label(t)}</span>
          {!text && <span className="web-icon">{RAIL_ICONS[t]()}</span>}
        </button>
      ))}
    </nav>
  );
}
