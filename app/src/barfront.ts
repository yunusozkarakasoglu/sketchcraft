// Which floating bar is in front (#atolye): bars overlap, and the one the person last touched (or is pointing at)
// must be the one on top — otherwise a bar underneath can be seen but not used.

import { useSyncExternalStore } from "react";

let front: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Bring this bar to the front: it gets the highest stacking order until another is touched. */
export function raiseBar(id: string) {
  if (front === id) return;
  front = id;
  emit();
}

export function useFrontBar(): string | null {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => front,
    () => null,
  );
}

/** The stacking order a bar is drawn at: the one in front, or the ordinary one. */
/**
 * Stacking of a bar against the rest of the window. The top menus (31/32) and every dropdown (30) must be drawn over
 * the bars, so a bar stays well under them; the front one only lifts a step, enough to keep it above its neighbours.
 */
export const BAR_Z = 24;
export const BAR_Z_FRONT = 26;
export const barZ = (id: string, front: string | null): number => (front === id ? BAR_Z_FRONT : BAR_Z);
