// The AI tab's other provider (#ai): an OpenAI-compatible API instead of the person's own Claude Code.
// The work happens in Rust (core/src/ai.rs) and the running turn is kept OUTSIDE this panel (aichatstore.ts), so
// opening another tab — or another panel — never cancels an answer that was asked for (#atolye).
import { useEffect, useState } from "react";
import { aiConfig, aiProvider, setAiProvider, type AiConfig, type AiProvider } from "./engine";
import { aiClear, aiQueued, aiStart, useAiTask } from "./aichatstore";
import { AiConnection } from "./aiconnection";
import { useLocale } from "./locale";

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

/** What is picked, as ids the engine can hold a task to (groups and components: a face alone has no id of its own). */
export interface AiPins {
  ids: number[];
  names: string[];
}

export function ApiChat({ refresh, pins }: { refresh: () => Promise<void>; pins?: AiPins }) {
  const { t } = useLocale();
  const task = useAiTask();
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [draft, setDraft] = useState("");
  const busy = task?.state === "working";
  const only = pins?.ids ?? [];

  useEffect(() => {
    void aiConfig().then(setConfig, () => setConfig(null));
  }, []);

  // a finished answer changes the model: bring the view up to date wherever the panel is
  useEffect(() => {
    const done = () => void refresh();
    window.addEventListener("sketchcraft:ai-model", done);
    return () => window.removeEventListener("sketchcraft:ai-model", done);
  }, [refresh]);

  const ask = async () => {
    if (!draft.trim() || busy) return;
    const text = draft.trim();
    setDraft("");
    await aiStart(text, only);
    await refresh();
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
          <span className="muted">{busy ? t("ai.working") : aiQueued() ? t("ai.queued") : t("ai.ready")}</span>
        </div>
      )}
      {pins && pins.ids.length > 0 && (
        <div className="ai-pins">
          <span className="ai-chip" data-testid="ai-pins">
            <b>{pins.names.slice(0, 3).join(", ") || t("ai.unnamed")}</b>
            <small>{t("ai.onlyThis")}</small>
          </span>
        </div>
      )}
      {task && task.state !== "done" && (
        <>
          {task.steps.length > 0 && (
            <ol className="ai-steps" data-testid="ai-api-steps">
              {task.steps.map((s, i) => (
                <li key={i} className={s.failed ? "bad" : ""}>
                  <code>{s.tool}</code> <span className="muted">{s.arguments}</span>
                </li>
              ))}
            </ol>
          )}
          {task.state === "working" && <p className="muted small">{t("ai.working")} · “{task.ask}”</p>}
          {task.state === "failed" && <p className="ai-bad" data-testid="ai-api-error">{task.error}</p>}
        </>
      )}
      {task?.state === "done" && task.said && <p className="ai-said" data-testid="ai-api-said">{task.said}</p>}
      {task && task.state !== "working" && (
        <button className="btn small ghost" onClick={aiClear} data-testid="ai-api-clear">
          {t("ai.new")}
        </button>
      )}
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
