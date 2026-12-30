// The AI tab's other provider (#ai): an OpenAI-compatible API instead of the person's own Claude Code.
// The work happens in Rust (core/src/ai.rs); this is the box, the steps it took and the answer.
import { useEffect, useState } from "react";
import { aiAsk, aiConfig, aiProvider, setAiProvider, type AiConfig, type AiProvider, type AiStep } from "./engine";
import { useLocale } from "./locale";
import { AiConnection } from "./aiconnection";

/** Claude Code (a program on this computer) or an API (a key and an address, in Settings › AI). */
export function AiProviderSwitch({ value, onChange }: { value: AiProvider; onChange: (p: AiProvider) => void }) {
  const { t } = useLocale();
  const pick = (p: AiProvider) => {
    setAiProvider(p);
    onChange(p);
  };
  return (
    <div className="seg ai-provider" role="radiogroup" aria-label={t("ai.provider")} data-testid="ai-provider">
      {(["claude", "api"] as const).map((p) => (
        <button key={p} role="radio" aria-checked={value === p} className={value === p ? "on" : ""} onClick={() => pick(p)} data-testid={`ai-provider-${p}`}>
          {p === "claude" ? t("ai.providerClaude") : t("ai.providerApi")}
        </button>
      ))}
    </div>
  );
}

export function ApiChat({ refresh }: { refresh: () => Promise<void> }) {
  const { t } = useLocale();
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [steps, setSteps] = useState<AiStep[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void aiConfig().then(setConfig, () => setConfig(null));
  }, []);

  const ask = async () => {
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError(null);
    setSaid(null);
    setSteps([]);
    try {
      const r = await aiAsk(draft.trim());
      setSteps(r.steps ?? []);
      if (r.ok) setSaid(r.text ?? "");
      else setError(r.error ?? t("ai.failed"));
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
      setDraft("");
      await refresh();
    }
  };

  return (
    <div className="ai-api" data-testid="ai-api">
      {/* the connection is edited right here: address, model, key, Test and Save (aiconnection.tsx) */}
      <AiConnection onChanged={(c) => setConfig(c)} />
      {config && !config.has_key && <p className="ai-note">{t("ai.noKey")}</p>}
      {config && config.has_key && (
        <div className="ai-who">
          <i className={`ai-dot${busy ? "" : " on"}`} />
          <b>{config.model}</b>
          <span className="muted">{busy ? t("ai.working") : t("ai.ready")}</span>
        </div>
      )}
      {steps.length > 0 && (
        <ol className="ai-steps" data-testid="ai-api-steps">
          {steps.map((s, i) => (
            <li key={i} className={s.failed ? "bad" : ""}>
              <code>{s.tool}</code> <span className="muted">{s.arguments}</span>
            </li>
          ))}
        </ol>
      )}
      {said != null && <p className="ai-said" data-testid="ai-api-said">{said}</p>}
      {error && <p className="ai-bad" data-testid="ai-api-error">{error}</p>}
      <form
        className="ai-ask"
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <textarea value={draft} rows={2} placeholder={t("ai.placeholder")} disabled={busy} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => (e.key === "Enter" && !e.shiftKey ? (e.preventDefault(), void ask()) : undefined)} data-testid="ai-api-input" />
        <button className="btn" type="submit" disabled={busy || !draft.trim()} data-testid="ai-api-send">
          {busy ? t("ai.working") : t("ai.send")}
        </button>
      </form>
    </div>
  );
}

/** Which provider the tab is on, kept for the next time. */
export const startProvider = aiProvider;
