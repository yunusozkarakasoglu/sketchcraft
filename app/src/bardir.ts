// The direction of a bar on the page (#atolye): a single row or a single column. Kept here, by the bar's own id, so it
// is never lost through the placement bookkeeping — the direction is the person's choice and nothing else's.

import { useSyncExternalStore } from "react";

const KEY = "sketchcraft.barDir";
type Dir = Record<string, boolean>;

let dirs: Dir = read();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function read(): Dir {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Record<string, unknown> | null;
    const out: Dir = {};
    for (const [id, v] of Object.entries(raw ?? {}).slice(0, 200)) if (v === true) out[id] = true;
    return out;
  } catch {
    return {};
  }
}

/** A column (true) or a row (false) for this bar. */
export const isVertical = (id: string): boolean => dirs[id] === true;

export function setVertical(id: string, vertical: boolean) {
  dirs = vertical ? { ...dirs, [id]: true } : Object.fromEntries(Object.entries(dirs).filter(([k]) => k !== id));
  try {
    localStorage.setItem(KEY, JSON.stringify(dirs));
  } catch {
    /* private window: this session only */
  }
  emit();
}

export function useBarDir(id: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => dirs[id] === true,
    () => false,
  );
}

/** For a list of bars: the direction of each, re-read when one changes. */
export function useBarDirs(): Dir {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => dirs,
    () => ({}),
  );
}
