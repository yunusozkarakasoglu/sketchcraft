// What the person has put into their own library (#atolye): a texture or a model, under a category they choose.
// A small store of its own, so a category can be made while adding and is there next time.
import { useSyncExternalStore } from "react";

export type LibKind = "tex" | "model";

export interface LibItem {
  id: string;
  kind: LibKind;
  name: string;
  category: string;
  /** which glyph shows the tile (see the icon set in kutuphane.tsx) */
  icon: string;
  /** a texture's colour, as #rrggbb */
  color?: string;
  /** where the file lives in the library folder — set when a file was picked and copied there */
  path?: string;
}

const KEY = "sketchcraft.kutuphane";
const subs = new Set<() => void>();
let items: LibItem[] | null = null;
let custom: Record<LibKind, string[]> | null = null;

function read(): { items: LibItem[]; custom: Record<LibKind, string[]> } {
  if (items && custom) return { items, custom };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}") as { items?: LibItem[]; custom?: Record<LibKind, string[]> };
    items = Array.isArray(raw.items) ? raw.items : [];
    custom = { tex: raw.custom?.tex ?? [], model: raw.custom?.model ?? [] };
  } catch {
    items = [];
    custom = { tex: [], model: [] };
  }
  return { items, custom };
}

function write(next: { items: LibItem[]; custom: Record<LibKind, string[]> }) {
  items = next.items;
  custom = next.custom;
  localStorage.setItem(KEY, JSON.stringify(next));
  for (const f of subs) f();
}

export function libItems(kind?: LibKind): LibItem[] {
  const all = read().items;
  return kind ? all.filter((i) => i.kind === kind) : all;
}

/** the categories made by hand, beside the ready-made ones */
export function libCustom(kind: LibKind): string[] {
  return read().custom[kind];
}

export function addLibItem(it: Omit<LibItem, "id">): LibItem {
  const made: LibItem = { ...it, id: `m${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}` };
  const now = read();
  const known = now.custom[it.kind].includes(it.category);
  write({ items: [...now.items, made], custom: { ...now.custom, [it.kind]: known ? now.custom[it.kind] : [...now.custom[it.kind], it.category] } });
  return made;
}

export function removeLibItem(id: string) {
  const now = read();
  write({ ...now, items: now.items.filter((i) => i.id !== id) });
}

export function useLib() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => read().items,
  );
}
