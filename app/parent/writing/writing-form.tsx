"use client";

import { startTransition, useActionState, useState } from "react";
import { saveWritingSettings, type WritingState } from "./actions";
import styles from "./writing.module.css";

// What a run does: the days a run writes when given no number, and each role's model and effort, with its line.
// The choices come from the server (core/curation/author.ts): a role that is an API call is never offered Fable 5.2.

export type RoleRow = { role: string; label: string; line: string; runs: "session" | "api"; model: string; effort: string; models: { id: string; name: string; ownEffort: string }[] };

const EFFORT_LABELS: Record<string, string> = { low: "Low", medium: "Medium", high: "High", xhigh: "Extra high", max: "Max" };
const start: WritingState = {};

export function WritingForm({ days, daysMax, rows, efforts }: { days: number; daysMax: number; rows: RoleRow[]; efforts: string[] }) {
  const [state, action, pending] = useActionState(saveWritingSettings, start);
  // Controlled, and sent by onSubmit rather than the form's action, so React does not reset the form after a save: what
  // the form shows after a save is what was saved.
  const [models, setModels] = useState<Record<string, string>>(Object.fromEntries(rows.map((r) => [r.role, r.model])));
  const [effortOf, setEffortOf] = useState<Record<string, string>>(Object.fromEntries(rows.map((r) => [r.role, r.effort])));
  const [dayCount, setDayCount] = useState(String(days));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label className={styles.days}>
        Days a run writes when you give it no number
        <input type="number" name="days" min={1} max={daysMax} value={dayCount} onChange={(e) => setDayCount(e.target.value)} className={styles.number} />
      </label>
      <div className={styles.roles}>
        {rows.map((r) => {
          const own = r.models.find((m) => m.id === models[r.role])?.ownEffort ?? "";
          return (
            <fieldset key={r.role} className={styles.role}>
              <legend className={styles.roleName}>
                {r.label} <span className={styles.runs}>{r.runs === "session" ? "a session on your subscription" : "an API call"}</span>
              </legend>
              <p className={styles.line}>{r.line}</p>
              <div className={styles.pickers}>
                <label className={styles.picker}>
                  Model
                  <select name={`${r.role}.model`} value={models[r.role]} className={styles.select} onChange={(e) => setModels({ ...models, [r.role]: e.target.value })}>
                    {r.models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.picker}>
                  Effort
                  <select name={`${r.role}.effort`} value={effortOf[r.role]} className={styles.select} onChange={(e) => setEffortOf({ ...effortOf, [r.role]: e.target.value })}>
                    {efforts.map((e) => (
                      <option key={e} value={e}>
                        {e === "default" ? `The model's own (${own})` : EFFORT_LABELS[e] ?? e}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>
          );
        })}
      </div>
      <p className={styles.saveRow}>
        <button className={styles.button} disabled={pending}>
          {pending ? "Saving…" : "Save what a run does"}
        </button>
        {state.saved && !pending ? <span className={styles.muted}>Saved. The next run reads it.</span> : null}
      </p>
      {state.problems?.length ? (
        <ul className={styles.error}>
          {state.problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
