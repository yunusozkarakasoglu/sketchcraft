// Settings › AI (#ai): the same connection the AI tab edits (aiconnection.tsx) — address, model, key, Test, Save.
// The key is written to `ai.json` beside the live model and never comes back.
import { AiConnection } from "./aiconnection";
import { useLocale } from "./locale";

export function AiSettings() {
  const { t } = useLocale();
  return (
    <>
      <p className="muted small">{t("ai.note")}</p>
      <AiConnection />
    </>
  );
}
