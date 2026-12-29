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
