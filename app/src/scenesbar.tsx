// The Scenes bar (#atolye): a thin strip under the header, one tab per saved scene, the way the Atölye
// workspace asks for it. A scene is a camera plus the style it was saved with (`save_view`); picking a tab
// puts both back, "Update view" saves the one on screen over it, and a tab whose camera or look has moved
// since shows a dot until it is saved again.
//
// The rest of the app keeps its scenes where they were (the Views panel, the Previz strip): this bar is
// only drawn for the workspace whose `scenesBar` is set (workspace.ts).

import { useEffect, useRef, useState } from "react";
import { confirm as askYesNo } from "./ask";
import type { Reply, SavedView, Vec3 } from "./engine";
import { useLocale } from "./locale";

/** What the viewport holds now: compared with a saved scene to show the "changed" dot. */
export type Shot = { eye: Vec3; target: Vec3; fov: number; style?: Record<string, unknown> };

export interface ScenesBarProps {
  views: SavedView[];
  /** the camera and look on screen now, or null before the view is ready */
  shot: () => Shot | null;
  onShow: (v: SavedView) => void;
  /** add the scene on screen under a name asked for; answers the name, or null when it was cancelled */
  onAdd: () => Promise<string | null>;
  /** save the scene on screen over the saved one */
  onUpdate: (name: string) => Promise<void>;
  onRename: (from: string, to: string) => Promise<Reply>;
  onDelete: (name: string) => Promise<void>;
}

/** The style keys a scene does not bring back (Live render is a way of looking, not part of the look). */
const VOLATILE = ["live", "liveQuality", "liveExposure", "liveEdges", "render"];

const styleKey = (style: Record<string, unknown> | undefined): string => {
  if (!style) return "";
  const copy: Record<string, unknown> = {};
  for (const k of Object.keys(style).sort()) if (!VOLATILE.includes(k)) copy[k] = style[k];
  return JSON.stringify(copy);
};

const near = (a: Vec3, b: Vec3, mm = 1) => Math.abs(a[0] - b[0]) < mm / 1000 && Math.abs(a[1] - b[1]) < mm / 1000 && Math.abs(a[2] - b[2]) < mm / 1000;

/** Has the view on screen moved away from the scene (camera or look)? */export function sceneChanged(v: SavedView, s: Shot | null): boolean {
  if (!s) return false;
  if (!near(v.eye, s.eye) || !near(v.target, s.target)) return true;
  if (Math.abs(v.fov - s.fov) > 0.05) return true;
  return styleKey(v.style) !== styleKey(s.style);
}

export function ScenesBar({ views, shot, onShow, onAdd, onUpdate, onRename, onDelete }: ScenesBarProps) {
  const { t } = useLocale();
  const [active, setActive] = useState<string | null>(views[0]?.name ?? null);
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ name: string; draft: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const shown = views.find((v) => v.name === active) ?? null;

  // the tab that was picked may be gone (deleted, undone, another model): fall back to the first
  useEffect(() => {
    if (!views.some((v) => v.name === active)) setActive(views[0]?.name ?? null);
  }, [views, active]);

  // a moving camera does not re-render the app: look again now and then while a scene is showing
  useEffect(() => {
    if (!shown) return setChanged(false);
    const look = () => setChanged(sceneChanged(shown, shot()));
    look();
    const timer = window.setInterval(look, 500);
    return () => window.clearInterval(timer);
  }, [shown, shot]);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  const add = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const name = await onAdd();
      if (name) setActive(name);
    } finally {
      setBusy(false);
    }
  };

  const update = async () => {
    if (!shown || busy) return;
    setBusy(true);
    try {
      await onUpdate(shown.name);
      setChanged(false);
    } finally {
      setBusy(false);
    }
  };

  const rename = async () => {
    const e = editing;
    if (!e) return;
    const to = e.draft.trim();
    setEditing(null);
    if (!to || to === e.name) return;
    const r = await onRename(e.name, to);
    if (r.ok) setActive(to);
  };

  const remove = async (v: SavedView) => {
    if (views.length < 2) return; // a model keeps at least one scene
    if (!(await askYesNo(t("scenes.deleteAsk").replace("{name}", () => v.name), t("menu.delete")))) return;
    await onDelete(v.name);
    if (active === v.name) setActive(views.find((x) => x.name !== v.name)?.name ?? null);
  };

  return (
    <div className="scenes-bar" role="toolbar" aria-label={t("wsstrip.scenes")} data-testid="scenes-bar">
      <span className="scenes-lbl">{t("wsstrip.scenes")}</span>
      <div className="scenes-tabs" role="tablist" aria-label={t("wsstrip.scenes")}>
        {views.length === 0 && <span className="scenes-empty">{t("views.empty")}</span>}
        {views.map((v) =>
          editing?.name === v.name ? (
            <input
              key={v.name}
              ref={input}
              className="scenes-rename"
              value={editing.draft}
              onChange={(e) => setEditing({ name: v.name, draft: e.target.value })}
              onBlur={() => void rename()}
              onKeyDown={(e) => {
                if (e.key === "Enter") void rename();
                else if (e.key === "Escape") setEditing(null);
              }}
              data-testid="scenes-rename-input"
            />
          ) : (
            <span key={v.name} className={`scenes-tab${active === v.name ? " on" : ""}`}>
              <button
                role="tab"
                aria-selected={active === v.name}
                className="scenes-name"
                title={v.name}
                onClick={() => {
                  setActive(v.name);
                  onShow(v);
                }}
                onDoubleClick={() => setEditing({ name: v.name, draft: v.name })}
                data-testid={`scenes-tab-${v.name}`}
              >
                {v.name}
                {active === v.name && changed && <i className="scenes-dot" title={t("scenes.changed")} aria-label={t("scenes.changed")} />}
              </button>
              {views.length > 1 && (
                <button className="scenes-x" title={t("menu.delete")} aria-label={`${t("menu.delete")}: ${v.name}`} onClick={() => void remove(v)}>
                  ✕
                </button>
              )}
            </span>
          )
        )}
      </div>
      <button className="scenes-add" onClick={() => void add()} disabled={busy} title={t("wsstrip.saveSceneTip")} data-testid="scenes-add">
        {t("wsstrip.addScene")}
      </button>
      {shown && changed && (
        <button className="scenes-update" onClick={() => void update()} disabled={busy} title={t("scenes.updateTip")} data-testid="scenes-update">
          {t("scenes.update")}
        </button>
      )}
    </div>
  );
}

/** Ask for a name the way the Views panel does, for the bar's "+ scene". */
