// The Library tab (#atolye): two shelves — the ready-made textures and the models — each a stack of shut drawers.
// Every category starts closed, so the list is short until the person opens the one they want, and either shelf takes
// something of their own through the small add window (name, category, an icon).
import { useEffect, useState, type ReactElement } from "react";
import { BuiltinMaterials, loadBuiltinIndex } from "./builtinmaterials";
import { FIXTURES, FIXTURE_GROUPS, sizeText } from "./fixtures";
import { useLocale } from "./locale";
import { addLibItem, libCustom, removeLibItem, useLib, type LibItem, type LibKind } from "./kutuphanestore";
import { pickLibraryFile } from "./files";
import type { Scene } from "./engine";
import type { Run } from "./panelkit";

const ICONS: Record<string, () => ReactElement> = {
  cube: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 21 7.5v9L12 21 3 16.5v-9z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </svg>
  ),
  chair: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4v9h8V4M8 13h8v4H8zM9 17v3M15 17v3" />
    </svg>
  ),
  table: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9h18M6 9v11M18 9v11M4 9l1-3h14l1 3" />
    </svg>
  ),
  lamp: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3h8l4 9H4zM12 12v7M8 21h8" />
    </svg>
  ),
  door: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h12v18H6zM15 12h.01" />
    </svg>
  ),
  plant: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21V9M12 9c0-4 3-6 6-6 0 4-3 6-6 6zM12 12c0-3-2-5-5-5 0 3 2 5 5 5zM8 21h8" />
    </svg>
  ),
  car: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 15h18M5 15V9h14v6M7 18h.01M17 18h.01" />
    </svg>
  ),
  person: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v7M9 21l3-7 3 7M8 10h8" />
    </svg>
  ),
  sofa: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13h16v5H4zM4 13V8h16v5M6 18v2M18 18v2" />
    </svg>
  ),
  closet: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 3h14v18H5zM12 3v18M10 12h.01M14 12h.01" />
    </svg>
  ),
  window: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 3h16v18H4zM12 3v18M4 12h16" />
    </svg>
  ),
  box: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h16v14H4zM4 10h16M10 10v9" />
    </svg>
  ),
};
const ICON_IDS = Object.keys(ICONS);

/** a colour of its own for a hand-made texture, so its tile reads as a swatch */
const swatch = (name: string) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 32% 62%)`;
};

export function Kutuphane({
  scene,
  run,
  onToast,
  place,
  placing,
  chosen,
  choose,
}: {
  scene: Scene;
  run: Run;
  onToast: (t: string, bad?: boolean) => void;
  place: (k: string | null) => void;
  placing: string | null;
  /** the paint bucket's material, and picking one up (the Design workspace) */
  chosen: string | null;
  choose: (name: string) => void;
}) {
  const { t } = useLocale();
  const [kind, setKind] = useState<LibKind>("tex");
  const [q, setQ] = useState("");
  const [add, setAdd] = useState<LibKind | null>(null);
  const mine = useLib();
  const [texCats, setTexCats] = useState<string[]>([]);

  useEffect(() => {
    void loadBuiltinIndex().then((i) => setTexCats(i?.categories ?? []));
  }, []);

  const needle = q.trim().toLowerCase();
  const hit = (s: string) => needle === "" || s.toLowerCase().includes(needle);
  const own = (k: LibKind) => mine.filter((i) => i.kind === k && hit(i.name));
  const catLabel = (k: LibKind, c: string) => (k === "tex" ? t(`builtin.cat.${c}`) : t(`fixtures.${c}`));

  const pickOwn = (it: LibItem) => {
    if (it.kind !== "tex") {
      onToast(t("kt.savedEntry").replace("{name}", () => it.name));
      return;
    }
    const name = it.name;
    const hex = it.color ?? "#b9a98f";
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    void (async () => {
      if (!scene.materials.some((m) => m.name === name)) await run({ cmd: "material", name, color: rgb });
      choose(name);
    })();
  };

  return (
    <div className="kt" data-testid="kutuphane">
      <input className="lib-search" placeholder={t("kt.search")} value={q} onChange={(e) => setQ(e.target.value)} data-testid="kt-search" />
      <div className="kt-tabs" role="tablist">
        {(["tex", "model"] as const).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? "on" : ""} onClick={() => setKind(k)} data-testid={`kt-tab-${k}`}>
            {t(k === "tex" ? "kt.tabTex" : "kt.tabModels")}
          </button>
        ))}
      </div>
      <button className="kt-add" onClick={() => setAdd(kind)} data-testid="kt-add">
        + {t(kind === "tex" ? "kt.addTex" : "kt.addModel")}
      </button>

      {kind === "tex" ? (
        <>
          <div className="section-title sub">
            <span>{t("kt.materials")}</span>
          </div>
          <BuiltinMaterials scene={scene} run={run} choose={choose} onToast={onToast} q={q} chosen={chosen} />
        </>
      ) : (
        <div className="kt-models">
          {FIXTURE_GROUPS.map((g) => {
            const items = FIXTURES.filter((f) => f.group === g && (hit(t(`fixture.${f.key}`)) || hit(t(`fixtures.${g}`))));
            if (!items.length) return null;
            return (
              <details key={g} className="collection" open={needle !== ""} data-cat={g}>
                <summary>{t(`fixtures.${g}`)}</summary>
                <div className="tiles">
                  {items.map((f) => (
                    <div key={f.key} className={`tile comp ${placing === f.key ? "on" : ""}`} title={`${t(`fixture.${f.key}`)} · ${sizeText(f)}`}>
                      <button className="tile-hit" onClick={() => place(placing === f.key ? null : f.key)}>
                        <span className="tile-art kt-glyph">{ICONS.sofa()}</span>
                        <span className="tile-name">{t(`fixture.${f.key}`)}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      )}

      {/* what the person added themselves, under the category they chose — shut like the rest */}
      {(["tex", "model"] as const)
        .filter((k) => k === kind)
        .map((k) => {
          const groups = new Map<string, LibItem[]>();
          for (const it of own(k)) groups.set(it.category, [...(groups.get(it.category) ?? []), it]);
          if (!groups.size) return null;
          return [...groups.entries()].map(([cat, list]) => (
            <details key={`${k}-${cat}`} className="collection kt-mine" open={needle !== ""} data-cat={cat}>
              <summary>{texCats.includes(cat) || k === "model" ? catLabel(k, cat) : cat}</summary>
              <div className="tiles">
                {list.map((it) => (
                  <div key={it.id} className={`tile comp ${chosen === it.name ? "on" : ""}`} title={it.name}>
                    <button className="tile-hit" onClick={() => pickOwn(it)}>
                      <span className="tile-art kt-glyph" style={it.kind === "tex" ? { background: it.color ?? swatch(it.name) } : undefined}>
                        {(ICONS[it.icon] ?? ICONS.box)()}
                      </span>
                      <span className="tile-name">{it.name}</span>
                    </button>
                    <button className="tile-act" title={t("kt.remove")} onClick={() => removeLibItem(it.id)}>
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </details>
          ));
        })}

      {add && (
        <AddWindow
          kind={add}
          cats={add === "tex" ? [...texCats, ...libCustom("tex")] : [...FIXTURE_GROUPS, ...libCustom("model")]}
          label={(c) => (add === "tex" && texCats.includes(c) ? t(`builtin.cat.${c}`) : add === "model" && (FIXTURE_GROUPS as readonly string[]).includes(c) ? t(`fixtures.${c}`) : c)}
          onClose={() => setAdd(null)}
          onSave={(name, category, icon, file) => {
            void (async () => {
              // the file is copied into the library folder, under the category as a sub-folder (#atolye): that is what
              // the folder listing reads, so the item shows up there too — the JSON beside it only holds the tile's
              // name and icon
              let path: string | undefined;
              if (file) {
                const r = await run({ cmd: "library_add", paths: [file], dir: category });
                path = r.ok ? String(r.path ?? file) : undefined;
                if (!r.ok) {
                  onToast(`${t("kt.copyFailed")}: ${String(r.error ?? "")}`, true);
                  return;
                }
              }
              addLibItem({ kind: add, name, category, icon, path });
              setAdd(null);
              onToast(t("kt.added").replace("{name}", () => name));
            })();
          }}
        />
      )}
    </div>
  );
}

/** The small window a texture or a model is added through: a name, the category it goes under, its icon. */
function AddWindow({
  kind,
  cats,
  label,
  onSave,
  onClose,
}: {
  kind: LibKind;
  cats: string[];
  label: (c: string) => string;
  onSave: (name: string, category: string, icon: string, file: string | null) => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const [cat, setCat] = useState("");
  const [fresh, setFresh] = useState("");
  const [icon, setIcon] = useState("cube");
  const [file, setFile] = useState<string | null>(null);
  const category = cat === "::new" ? fresh.trim() : cat;
  return (
    <div className="bar-edit-back" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kt-add-win" role="dialog" aria-label={t(kind === "tex" ? "kt.addTexTitle" : "kt.addModelTitle")}>
        <header>
          <b>{t(kind === "tex" ? "kt.addTexTitle" : "kt.addModelTitle")}</b>
          <button className="link" onClick={onClose} aria-label={t("kt.cancel")}>
            ✕
          </button>
        </header>
        <div className="kt-field">
          <span>{t("kt.file")}</span>
          <div className="kt-file">
            <button className="btn small ghost" onClick={() => void pickLibraryFile(kind).then((p) => p && setFile(p))} data-testid="kt-file">
              {t("kt.chooseFile")}
            </button>
            <i title={file ?? undefined}>{file ? file.split("/").pop() : t("kt.noFile")}</i>
          </div>
        </div>
        <label className="kt-field">
          <span>{t("kt.name")}</span>
          <input value={name} placeholder={t("kt.nameHint")} onChange={(e) => setName(e.target.value)} data-testid="kt-name" autoFocus />
        </label>
        <label className="kt-field">
          <span>
            {t("kt.category")} <em>*</em>
          </span>
          <select value={cat} onChange={(e) => setCat(e.target.value)} data-testid="kt-cat">
            <option value="">{t("kt.pickCat")}</option>
            {cats.map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
            <option value="::new">{t("kt.newCat")}</option>
          </select>
          {cat === "::new" && <input value={fresh} placeholder={t("kt.newCatHint")} onChange={(e) => setFresh(e.target.value)} data-testid="kt-newcat" />}
        </label>
        <div className="kt-field">
          <span>{t("kt.icon")}</span>
          <div className="kt-icons">
            {ICON_IDS.map((id) => (
              <button key={id} className={icon === id ? "on" : ""} title={id} onClick={() => setIcon(id)} data-testid={`kt-icon-${id}`}>
                {ICONS[id]()}
              </button>
            ))}
          </div>
        </div>
        <footer>
          <button className="btn" disabled={!name.trim() || !category || !file} onClick={() => onSave(name.trim(), category, icon, file)} data-testid="kt-save">
            {t("kt.save")}
          </button>
          <button className="btn ghost" onClick={onClose}>
            {t("kt.cancel")}
          </button>
        </footer>
      </div>
    </div>
  );
}
