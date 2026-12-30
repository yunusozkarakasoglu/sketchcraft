// The AI tab's running turn, kept OUTSIDE the panel (#atolye): a person who asks for something and then goes on
// working — opening another tab, another panel — must come back to an answer, not a cancelled one. The store is a
// module singleton, so unmounting the panel stops nothing; it is read with `useSyncExternalStore`.
//
// A task can be aimed at what is picked: `only` holds the ids of the selection, and the engine then refuses anything
// else (agentscope.rs), so "make it wider" changes the picked thing and nothing more.

import { useSyncExternalStore } from "react";
import { aiAsk, type AiReply, type AiStep } from "./engine";

export interface AiTask {
  ask: string;
  /** the ids the task is held to (empty: the whole model) */
  only: number[];
  steps: AiStep[];
  state: "working" | "done" | "failed";
  said: string;
  error: string;
  /** when it began, for a running time in the button */
  began: number;
}

const EMPTY: AiTask = { ask: "", only: [], steps: [], state: "done", said: "", error: "", began: 0 };

let task: AiTask | null = null;
let next: AiTask | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const announce = (t: AiTask | null) => {
  task = t;
  emit();
  // a finished answer is worth a word, wherever the person is in the app
  if (t && t.state !== "working") window.dispatchEvent(new CustomEvent("sketchcraft:ai-done", { detail: t }));
};

/** What the panel (and the floating button) show. */
export const aiTaskNow = (): AiTask | null => task;
export const aiWorking = (): boolean => task?.state === "working";

/** Start a task over an ask. One runs at a time: a second ask is queued and starts when the first ends. */
export async function aiStart(ask: string, only: number[] = []): Promise<void> {
  if (!ask.trim()) return;
  const start = (): Promise<void> => {
    const t: AiTask = { ask: ask.trim(), only, steps: [], state: "working", said: "", error: "", began: Date.now() };
    announce(t);
    return aiAsk(t.ask, only)
      .then((r: AiReply) => {
        announce({ ...t, steps: r.steps ?? [], state: r.ok ? "done" : "failed", said: r.text ?? "", error: r.ok ? "" : (r.error ?? "failed") });
        window.dispatchEvent(new CustomEvent("sketchcraft:ai-model"));
      })
      .catch((e) => {
        announce({ ...t, state: "failed", error: String(e) });
      });
  };
  if (task?.state === "working") {
    // queued: the panel shows "waiting" until the one running is over
    next = { ...EMPTY, ask: ask.trim(), only, state: "working", began: Date.now() };
    emit();
    const wait = window.setInterval(() => {
      if (task?.state === "working") return;
      window.clearInterval(wait);
      const queued = next;
      next = null;
      void start().then(() => {
        if (queued) return;
      });
    }, 400);
    return;
  }
  await start();
}

/** Forget the answer (the panel's ✕). A running task is left alone. */
export function aiClear() {
  if (task?.state === "working") return;
  announce(null);
}

/** Is another ask waiting behind the running one? */
export const aiQueued = (): boolean => next !== null;

export function useAiTask(): AiTask | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    aiTaskNow,
    () => null,
  );
}
