// The Toolbars tab (#atolye): the person's own tool bars. A bar is a named list of buttons picked from the pool —
// modeling tools, the view buttons, the split view's arrangements, a plugin's commands — drawn beside the model as a
// tool set, where a grip drags it anywhere and the arrangement store keeps where it was left.
import { useEffect, useState } from "react";
import { Grip, type Arranger } from "./arranger";
import { barZ, raiseBar, useFrontBar } from "./barfront";
import { viewIcon } from "./cmdbuttons";
import { TOOL_INFO } from "./workspace";
import { ToolButtons } from "./toolbar";
import { useLocale } from "./locale";
import { addButton, flatButtons, moveButton, newBarId, readBars, removeButton, writeBars, type CustomBar } from "./toolbarstore";
import { SPLIT_LAYOUTS } from "./viewport/split";
import { splitIcon } from "./cmdbuttons";

/** The buttons a bar may hold, in the pool at the left of the editor: grouped, each with its name. */
interface PoolItem {
  id: string;
  name: string;
  /** a picture: an <img> src, or nothing for a plain button */
  icon?: string;
}

export function ToolbarsPanel({
  arr,
  docks,
  onDock,
  pluginButtons,
}: {
  arr: Arranger;
  /** which dock panels are on (#atolye) */
  docks: Record<"top" | "bottom" | "left" | "right", boolean>;
  onDock: (e: "top" | "bottom" | "left" | "right", on: boolean) => void;
  pluginButtons: { id: string; name: string; icon: string }[];
}) {
  const { t } = useLocale();
  const [bars, setBars] = useState<CustomBar[]>([]);
  const [editing, setEditing] = useState<CustomBar | null>(null);

  useEffect(() => setBars(readBars()), []);
  const save = (next: CustomBar[]) => {
    setBars(next);
    writeBars(next);
  };

  const add = () => {
    const bar: CustomBar = { id: newBarId(bars), name: t("tb.newName"), shown: true, groups: [], dock: "bottom" };
    setEditing(bar);
  };

  const pool: { title: string; items: PoolItem[] }[] = [
    { title: t("tb.pool.tools"), items: Object.keys(TOOL_INFO).map((id) => ({ id, name: TOOL_INFO[id as keyof typeof TOOL_INFO].name })) },
    {
      title: t("tb.pool.views"),
      items: ["top", "bottom", "front", "back", "left", "right", "iso", "fit", "focus"].map((k) => ({
        id: `cmd:view.${k}`,
        name: t(`cmd.view.${k}`),
        icon: (viewIcon as Record<string, () => string>)[k](),
      })),
    },
    { title: t("tb.pool.split"), items: SPLIT_LAYOUTS.map((l) => ({ id: `cmd:split.${l}`, name: t(`menu.split.${l}`), icon: splitIcon(l) })) },
    { title: t("tb.pool.plugins"), items: pluginButtons.map((b) => ({ id: b.id, name: b.name, icon: b.icon })) },
  ];

  const preview = (bar: CustomBar) => (
    <div className="tb-mini">
      {bar.groups.map((g, i) => (
        <span key={i} className="tb-mini-group">
          {g.slice(0, 8).map((id) => {
            const item = pool.flatMap((p) => p.items).find((x) => x.id === id);
            return <i key={id} title={item?.name ?? id}>{item?.icon ? <img src={item.icon} alt="" /> : <em>{(TOOL_INFO as Record<string, { name: string }>)[id]?.name?.slice(0, 1) ?? "?"}</em>}</i>;
          })}
        </span>
      ))}
    </div>
  );

  if (editing) {
    const set = (b: CustomBar) => setEditing(b);
    const here = flatButtons(editing);
    return (
      <div className="tb-editor" data-testid="toolbar-editor">
        <label className="field">
          <span>{t("tb.name")}</span>
          <input value={editing.name} onChange={(e) => set({ ...editing, name: e.target.value })} maxLength={60} data-testid="tb-name" />
        </label>
        {/* where the bar starts out: the four sides of the model; it stays floating there, and a drag moves it anywhere */}
        <div className="field">
          <span>{t("tb.position")}</span>
          <div className="seg tb-pos" role="radiogroup" aria-label={t("tb.position")}>
            {(["bottom", "top", "left", "right"] as const).map((d) => (
              <button
                key={d}
                role="radio"
                aria-checked={(editing.dock ?? "bottom") === d}
                className={(editing.dock ?? "bottom") === d ? "on" : ""}
                onClick={() => set({ ...editing, dock: d })}
                data-testid={`tb-pos-${d}`}
              >
                {t(d === "bottom" ? "tb.pos.bottom" : d === "top" ? "tb.pos.top" : d === "left" ? "tb.pos.left" : "tb.pos.right")}
              </button>
            ))}
          </div>
        </div>
        <div className="tb-cart" data-testid="tb-cart">
          <div className="section-title sub">{t("tb.cart")}</div>
          {editing.groups.length === 0 && <p className="muted small">{t("tb.cartEmpty")}</p>}
          {editing.groups.map((g, gi) => (
            <div key={gi} className="tb-cart-group">
              {g.map((id) => (
                <span key={id} className="tb-chip">
                  <button title={t("tb.left")} aria-label={t("tb.left")} onClick={() => set(moveButton(editing, id, -1))}>
                    ‹
                  </button>
                  <b>{(TOOL_INFO as Record<string, { name: string }>)[id]?.name ?? id.replace(/^cmd:/, "")}</b>
                  <button title={t("tb.right")} aria-label={t("tb.right")} onClick={() => set(moveButton(editing, id, 1))}>
                    ›
                  </button>
                  <button title={t("menu.delete")} aria-label={t("menu.delete")} onClick={() => set(removeButton(editing, id))}>
                    ✕
                  </button>
                </span>
              ))}
            </div>
          ))}
          <button className="btn small" onClick={() => set(addButton(editing, "|"))} data-testid="tb-sep">
            {t("tb.sep")}
          </button>
        </div>
        <div className="tb-pool" data-testid="tb-pool">
          <div className="section-title sub">{t("tb.pool")}</div>
          {pool.map((p) => (
            <details key={p.title} open={p.title === pool[0].title}>
              <summary>{p.title}</summary>
              <div className="tb-pool-grid">
                {p.items.map((it) => (
                  <button key={it.id} className={here.includes(it.id) ? "on" : ""} title={it.name} onClick={() => set(addButton(editing, it.id))}>
                    {it.icon ? <img src={it.icon} alt="" /> : <em>{it.name.slice(0, 2)}</em>}
                    <small>{it.name}</small>
                  </button>
                ))}
              </div>
            </details>
          ))}
        </div>
        <div className="seg">
          <button
            className="btn small primary"
            data-testid="tb-save"
            onClick={() => {
              save([...bars.filter((b) => b.id !== editing.id), editing]);
              setEditing(null);
            }}
          >
            {t("tb.save")}
          </button>
          <button className="btn small" onClick={() => setEditing(null)}>
            {t("tb.cancel")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tb-list" data-testid="toolbars-panel">
      {/* the dock panels: shown or hidden from here, as the whole system starts with none (#atolye) */}
      <div className="tb-docks" data-testid="tb-docks">
        <div className="section-title sub">{t("tb.docks")}</div>
        <div className="seg">
          {(["top", "bottom", "left", "right"] as const).map((e) => (
            <button key={e} className={docks[e] ? "on" : ""} aria-pressed={docks[e]} onClick={() => onDock(e, !docks[e])} data-testid={`tb-dock-${e}`}>
              {t(e === "top" ? "tb.dock.top" : e === "bottom" ? "tb.dock.bottom" : e === "left" ? "tb.dock.left" : "tb.dock.right")}
            </button>
          ))}
        </div>
      </div>
      <button className="btn small primary" onClick={add} data-testid="tb-new">
        {t("tb.new")}
      </button>
      {bars.length === 0 && <p className="muted small">{t("tb.empty")}</p>}
      {bars.map((b) => (
        <div key={b.id} className={`tb-row${b.shown ? "" : " off"}`} data-testid={`tb-row-${b.id}`}>
          <b>{b.name}</b>
          {preview(b)}
          <div className="seg">
            <button className="btn small" onClick={() => save(bars.map((x) => (x.id === b.id ? { ...x, shown: !x.shown } : x)))}>
              {b.shown ? t("tb.hide") : t("tb.show")}
            </button>
            <button className="btn small" onClick={() => setEditing(b)}>
              {t("tb.edit")}
            </button>
            <button className="btn small" onClick={() => save(bars.filter((x) => x.id !== b.id))}>
              ✕
            </button>
          </div>
        </div>
      ))}
      {/* the built-in bars put away with their ×: they come back from here */}
      {Object.keys(arr.a.hidden ?? {}).length > 0 && (
        <details className="panel-fold" open>
          <summary>{t("tb.hidden")}</summary>
          {Object.keys(arr.a.hidden ?? {}).map((id) => (
            <div key={id} className="tb-row off">
              <b>{id === "main" ? t("tb.mainBar") : id === "plugins" ? t("tb.pluginBar") : id === "atolye-views-bar" ? t("tb.viewsBar") : id === "atolye-views" ? t("tb.splitBar") : id}</b>
              <button className="btn small" onClick={() => arr.flags(id, { hidden: false })} data-testid={`tb-unhide-${id}`}>
                {t("tb.show")}
              </button>
            </div>
          ))}
        </details>
      )}
      <p className="muted small">{t("tb.tip")}</p>
      {arr.locked ? <p className="muted small">{t("tb.locked")}</p> : null}
    </div>
  );
}

/** One of the person's bars, drawn beside the model (App mounts these among the tool sets). */
export function CustomBarSet({
  bar,
  arr,
  look,
  place,
  onResize,
  onClose,
  onLock,
  onLayout,
}: {
  bar: CustomBar;
  arr: Arranger;
  look: { tool: string; choose: (id: string) => void; iconStyle: "default" | "workshop"; chip?: React.ReactNode };
  place: { at: "float"; x: number; y: number } | { at: "left" | "right" | "top" | "bottom"; n: number };
  /** the corner handle was dragged: the size to keep */
  onResize: (w: number, h: number) => void;
  /** the × : the bar goes back to the Toolbars list */
  onClose: () => void;
  /** the padlock: pinned where it is */
  onLock: () => void;
  /** the ⚙: one column, or laid out by the bar's own width */
  onLayout: (vertical: boolean) => void;
}) {
  // a bar dragged to an edge is drawn by ToolDocks, not here
  if (place.at !== "float") return null;
  // the corner handle: press, drag, keep the size (a bar narrower than its buttons wraps them)
  const corner = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const move = (m: PointerEvent) => onResize(m.clientX - el.left, m.clientY - el.top);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const { t } = useLocale();
  const tools = bar.groups.flat();
  const front = useFrontBar();
  if (!tools.length) return null;
  const cols = bar.vertical ? 1 : bar.w ? Math.max(1, Math.floor((bar.w - 10) / 35)) : tools.length > 6 ? 4 : tools.length;
  return (
    <div
      className="tool-set float custom-bar"
      data-set={bar.id}
      role="group"
      aria-label={bar.name}
      style={{ left: place.x, top: place.y, width: bar.w, height: bar.h, zIndex: barZ(bar.id, front) }}
      onPointerDownCapture={() => raiseBar(bar.id)}
      onFocusCapture={() => raiseBar(bar.id)}
      onMouseEnter={() => raiseBar(bar.id)}
    >
      {!bar.locked && <Grip unit={{ kind: "set", id: bar.id }} label={bar.name} arr={arr} of=".tool-set" className="bar" tools={tools} isMoved />}
      <span className="bar-name" aria-hidden="true">{bar.name || t("tb.untitled")}</span>
      <div className="bar-body">
        <ToolButtons
          groups={bar.groups}
          tool={look.tool}
          choose={look.choose}
          iconStyle={look.iconStyle}
          /* the same rule as the built-in bars: the width decides the columns, so a narrow bar is a column */
          cols={cols}
          chip={look.chip}
        />
      </div>
      {!bar.locked && <span className="bar-resize" onPointerDown={corner} title={t("tb.resize")} aria-label={t("tb.resize")} data-testid={`bar-resize-${bar.id}`} />}
    </div>
  );
}
