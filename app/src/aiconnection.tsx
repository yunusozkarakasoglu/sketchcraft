// The AI connection, editable where it is used (#atolye): address, model and key, with Test, Save and an Edit
// toggle. The same block is drawn in the AI tab and in Settings › AI, so a person can set it up from either place;
// the key is only ever written (a saved one shows as "saved", never comes back).
import { useEffect, useState } from "react";
import { aiConfig, aiConfigSet, aiTest, type AiConfig } from "./engine";
import { useLocale } from "./locale";

export function AiConnection({ onChanged }: { onChanged?: (c: AiConfig) => void }) {
  const { t } = useLocale();
  const [saved, setSaved] = useState<AiConfig | null>(null);
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState("");
  const [model, setModel] = useState("");
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const take = (c: AiConfig) => {
    setSaved(c);
    setBase(c.base_url);
    setModel(c.model);
    onChanged?.(c);
  };

  useEffect(() => {
    void aiConfig().then(
      (c) => {
        take(c);
        // nothing set up yet: open the fields so it can be done right here
        if (!c.has_key) setOpen(true);
      },
      () => setSaved(null),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!saved) return <p className="ai-note">{t("ai.noKey")}</p>;

  const save = async () => {
    setBusy(true);
    const c = await aiConfigSet({ base_url: base, model, ...(key.trim() ? { key: key.trim() } : {}) }).catch(() => null);
    setBusy(false);
    if (!c) return setNote({ ok: false, text: t("ai.failed") });
    take(c);
    setKey("");
    setNote({ ok: true, text: t("ai.saved") });
    setOpen(false);
  };

  const test = async () => {
    setBusy(true);
    setNote(null);
    const r: { ok: boolean; model?: string; error?: string } = await aiTest().catch((e) => ({ ok: false, error: String(e) }));
    setBusy(false);
    setNote(r.ok ? { ok: true, text: t("ai.testOk").replace("{model}", () => String(r.model ?? model)) } : { ok: false, text: r.error ?? t("ai.failed") });
  };

  const row = (label: string, control: React.ReactNode) => (
    <label className="field">
      <span>{label}</span>
      {control}
    </label>
  );

  return (
    <div className="ai-conn" data-testid="ai-connection">
      <div className="ai-conn-head">
        <b>{saved.model}</b>
        <span className="muted">{saved.has_key ? (saved.key_from === "env" ? t("ai.keyEnv").replace("{env}", () => saved.defaults.key_env) : t("ai.keySet")) : t("ai.noKey")}</span>
        <button className="btn small ghost" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="ai-conn-edit">
          {open ? t("tb.cancel") : t("tb.edit")}
        </button>
      </div>
      {open && (
        <>
          {row(
            t("ai.baseUrl"),
            <input type="text" value={base} spellCheck={false} onChange={(e) => setBase(e.target.value)} placeholder={saved.defaults.base_url} data-testid="ai-conn-base" />,
          )}
          {row(t("ai.model"), <input type="text" value={model} spellCheck={false} onChange={(e) => setModel(e.target.value)} placeholder={saved.defaults.model} data-testid="ai-conn-model" />)}
          {row(
            t("ai.key"),
            <input
              type="password"
              value={key}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setKey(e.target.value)}
              placeholder={saved.has_key ? t("ai.keySet") : t("ai.key")}
              data-testid="ai-conn-key"
            />,
          )}
          <div className="seg">
            <button className="btn small primary" disabled={busy} onClick={() => void save()} data-testid="ai-conn-save">
              {t("menu.save")}
            </button>
            <button className="btn small" disabled={busy || !saved.has_key} onClick={() => void test()} data-testid="ai-conn-test">
              {busy ? t("ai.working") : t("ai.test")}
            </button>
          </div>
        </>
      )}
      {note && <p className={`muted small${note.ok ? "" : " bad"}`}>{note.text}</p>}
    </div>
  );
}
