// Settings › AI (#ai): the address, the model and the key for the API provider the AI tab can use.
// The key is written to `ai.json` beside the live model (readable only by its owner) and never comes back:
// the dialog only learns whether one is there.
import { useEffect, useState } from "react";
import { aiConfig, aiConfigSet, aiTest, type AiConfig } from "./engine";
import { useLocale } from "./locale";

export function AiSettings() {
  const { t } = useLocale();
  const [saved, setSaved] = useState<AiConfig | null>(null);
  const [base, setBase] = useState("");
  const [model, setModel] = useState("");
  const [key, setKey] = useState("");
  const [temperature, setTemperature] = useState(0.2);
  const [tokens, setTokens] = useState(4096);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const take = (c: AiConfig) => {
    setSaved(c);
    setBase(c.base_url);
    setModel(c.model);
    setTemperature(c.temperature);
    setTokens(c.max_tokens);
  };

  useEffect(() => {
    void aiConfig().then(take, () => setSaved(null));
  }, []);

  if (!saved) return <p className="muted small">{t("ai.noKey")}</p>;

  const save = async () => {
    const c = await aiConfigSet({ base_url: base, model, temperature, max_tokens: tokens, ...(key.trim() ? { key: key.trim() } : {}) });
    take(c);
    setKey("");
    setNote({ ok: true, text: t("ai.saved") });
  };

  const test = async () => {
    setBusy(true);
    setNote(null);
    const r: { ok: boolean; model?: string; text?: string; error?: string } = await aiTest().catch((e) => ({ ok: false, error: String(e) }));
    setBusy(false);
    setNote(r.ok ? { ok: true, text: t("ai.testOk").replace("{model}", () => String(r.model ?? model)) } : { ok: false, text: r.error ?? t("ai.failed") });
  };

  const forget = async () => {
    take(await aiConfigSet({ clear_key: true }));
    setKey("");
    setNote({ ok: true, text: t("ai.saved") });
  };

  const row = (label: string, control: React.ReactNode) => (
    <label className="field">
      <span>{label}</span>
      {control}
    </label>
  );

  return (
    <>
      <p className="muted small">{t("ai.note")}</p>
      {row(
        t("ai.baseUrl"),
        <input type="text" value={base} spellCheck={false} onChange={(e) => setBase(e.target.value)} placeholder={saved.defaults.base_url} data-testid="ai-base-url" />
      )}
      {row(t("ai.model"), <input type="text" value={model} spellCheck={false} onChange={(e) => setModel(e.target.value)} placeholder={saved.defaults.model} data-testid="ai-model" />)}
      {row(
        t("ai.key"),
        <input
          type="password"
          value={key}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setKey(e.target.value)}
          placeholder={saved.key_from === "env" ? t("ai.keyEnv").replace("{env}", () => saved.defaults.key_env) : saved.has_key ? t("ai.keySet") : ""}
          data-testid="ai-key"
        />
      )}
      {row(
        t("ai.temperature"),
        <input type="number" min={0} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} data-testid="ai-temperature" />
      )}
      {row(
        t("ai.maxTokens"),
        <input type="number" min={256} max={32768} step={256} value={tokens} onChange={(e) => setTokens(Number(e.target.value))} data-testid="ai-max-tokens" />
      )}
      <div className="seg">
        <button className="btn small" onClick={() => void save()} data-testid="ai-save">
          {t("menu.save")}
        </button>
        <button className="btn small" disabled={busy || !saved.has_key} onClick={() => void test()} data-testid="ai-test">
          {busy ? t("ai.working") : t("ai.test")}
        </button>
        {saved.key_from === "settings" && (
          <button className="btn small ghost" onClick={() => void forget()} data-testid="ai-clear-key">
            {t("ai.clearKey")}
          </button>
        )}
      </div>
      {note && <p className={note.ok ? "muted small" : "muted small bad"} data-testid="ai-note">{note.text}</p>}
    </>
  );
}
