// Command buttons on the tool bars (#atolye): buttons that run an action of the app rather than picking a modeling
// tool. They take the same place a plugin's button does (`plugin:<plugin>:<command>` ids, toolbar.tsx), so one can be
// dragged off the bar into a set of its own, docked to an edge or left floating — the user decides where it lives.
//
// The first ones are the split view's arrangements: the same five pictures the view bar's picker shows, so a person
// who splits the view all day can keep them on a bar of their own, without the view bar.

import { SPLIT_RECTS, type SplitLayout } from "./viewport/split";

export interface CmdButton {
  id: string;
  name: string;
  /** an image the tool bar can draw: an SVG data URL, as a plugin's button carries (toolbar.tsx) */
  icon: string;
  run: () => void;
  /** shown ticked in a bar's edit sheet (the arrangement in use) */
  on?: boolean;
}

export const SPLIT_CMD_ID = (l: SplitLayout) => `cmd:split.${l}`;

/** The five arrangements as bar buttons: picking one splits the view that way (or puts it back together). */
export function splitButtons(current: SplitLayout, choose: (l: SplitLayout) => void, name: (l: SplitLayout) => string): CmdButton[] {
  const layouts: SplitLayout[] = ["one", "cols", "leftRows", "rightRows", "grid"];
  return layouts.map((l) => ({ id: SPLIT_CMD_ID(l), name: name(l), icon: splitIcon(l), run: () => choose(l), on: current === l }));
}

/** The arrangement drawn as one small picture, inline so the bar needs no file. */
export function splitIcon(l: SplitLayout): string {
  const rects = SPLIT_RECTS[l].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="#6b7280" stroke-width="1.15" stroke-linejoin="round">${rects}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ---- the views bar (#atolye): an icon per standard view, plus fit-all and focus-the-selection ----

const svgUrl = (body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5b6472" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
  )}`;

const CUBE = `<path d="M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9z"/><path d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9"/>`;
/** an arrow out of the cube, the way the eye looks at it */
const arrow = (dx: number, dy: number) => {
  const x = 12 + dx * 8.5;
  const y = 12 + dy * 8.5;
  return `<path d="M12 12 ${x} ${y}" stroke="#2f6fed" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.1" fill="#2f6fed" stroke="none"/>`;
};

export const viewIcon = {
  top: () => svgUrl(CUBE + arrow(0, -1)),
  bottom: () => svgUrl(CUBE + arrow(0, 1)),
  front: () => svgUrl(CUBE + arrow(0, 0.55)),
  back: () => svgUrl(CUBE + arrow(0, -0.55)),
  left: () => svgUrl(CUBE + arrow(-1, 0)),
  right: () => svgUrl(CUBE + arrow(1, 0)),
  iso: () => svgUrl(`<path d="M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9z"/><path d="M4.5 7.5 12 11.5l7.5-4" fill="none"/><path d="M4.5 7.5 12 11.5v9l-7.5-4z" fill="#cfe0ff" stroke="#2f6fed"/><path d="M19.5 7.5 12 11.5v9l7.5-4z" fill="#a9c6ff" stroke="#2f6fed"/>`),
  fit: () => svgUrl(`<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/>`),
  focus: () => svgUrl(`<circle cx="11" cy="11" r="6.2"/><path d="m15.6 15.6 4 4M8.6 11h4.8M11 8.6v4.8"/>`),
};

export interface ViewButton extends CmdButton {}

/** The eight view buttons: the six sides, the isometric ring, fit-all (the whole model centred) and the selection. */
export function viewButtons(api: { setView: (id: string) => void; fit: () => void; fitOwners: (ids: number[]) => void }, picked: number[], name: (k: string) => string): ViewButton[] {
  const go = (id: string) => () => api.setView(id);
  return [
    { id: "cmd:view.top", name: name("menu.view.top"), icon: viewIcon.top(), run: go("top") },
    { id: "cmd:view.bottom", name: name("vp.pane.bottom"), icon: viewIcon.bottom(), run: go("bottom") },
    { id: "cmd:view.front", name: name("menu.view.front"), icon: viewIcon.front(), run: go("front") },
    { id: "cmd:view.back", name: name("menu.view.back"), icon: viewIcon.back(), run: go("back") },
    { id: "cmd:view.left", name: name("menu.view.left"), icon: viewIcon.left(), run: go("left") },
    { id: "cmd:view.right", name: name("menu.view.right"), icon: viewIcon.right(), run: go("right") },
    { id: "cmd:view.iso", name: name("menu.view.iso"), icon: viewIcon.iso(), run: go("iso") },
    // the four corners of the isometric ring (45° apart), as the panes' own menus offer them
    { id: "cmd:view.iso-sw", name: name("vp.iso.sw"), icon: viewIcon.iso(), run: go("iso-sw") },
    { id: "cmd:view.iso-se", name: name("vp.iso.se"), icon: viewIcon.iso(), run: go("iso-se") },
    { id: "cmd:view.iso-ne", name: name("vp.iso.ne"), icon: viewIcon.iso(), run: go("iso-ne") },
    { id: "cmd:view.iso-nw", name: name("vp.iso.nw"), icon: viewIcon.iso(), run: go("iso-nw") },
    { id: "cmd:view.fit", name: name("cmd.view.fit"), icon: viewIcon.fit(), run: () => api.fit() },
    { id: "cmd:view.focus", name: name("cmd.view.focus"), icon: viewIcon.focus(), run: () => api.fitOwners(picked) },
  ];
}
