"use client";

import { useActionState } from "react";
import { addEntry, changeEntry, type AgendaState } from "./actions";
import styles from "./agenda.module.css";

// The two forms on /parent/agenda that take words: an entry's change, and an entry of the family's own. The limits are
// checked again on the server (entryFromForm in core/agenda/agenda.ts).

const start: AgendaState = {};
type Option = { id: string; label: string };

function Problems({ state }: { state: AgendaState }) {
  if (!state.problems?.length) return null;
  return (
    <ul className={styles.problems} role="alert">
      {state.problems.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}

export function ChangeForm({ entryKey, name, lines, names }: { entryKey: string; name: string; lines: string; names: string[] }) {
  const [state, action, pending] = useActionState(changeEntry, start);
  return (
    <form action={action} className={styles.form}>
      <input type="hidden" name="key" value={entryKey} />
      <label className={styles.field}>
        Name
        <input name="name" defaultValue={name} maxLength={80} className={styles.input} />
      </label>
      <label className={styles.field}>
        What it is for and why it matters
        <textarea name="lines" defaultValue={lines} rows={3} className={styles.input} />
      </label>
      <label className={styles.field}>
        What it names, one a line
        <textarea name="names" defaultValue={names.join("\n")} rows={Math.min(8, Math.max(2, names.length))} className={styles.input} />
      </label>
      <Problems state={state} />
      <p className={styles.formRow}>
        <button type="submit" className={styles.button} disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        {state.saved && !pending ? <span className={styles.muted}>Saved.</span> : null}
      </p>
    </form>
  );
}

export function AddForm({ grades, domains, ways, grade }: { grades: number[]; domains: Option[]; ways: Option[]; grade: number | null }) {
  const [state, action, pending] = useActionState(addEntry, start);
  return (
    <form action={action} className={styles.form} key={state.saved ? state.key : "new"}>
      <label className={styles.field}>
        Name
        <input name="name" maxLength={80} className={styles.input} required />
      </label>
      <div className={styles.pickers}>
        <label className={styles.field}>
          Grade
          <select name="grade" defaultValue={grade === null ? "any" : String(grade)} className={styles.input}>
            <option value="any">Any</option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Domain
          <select name="domain" className={styles.input}>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={styles.field}>
        What it is for and why it matters, in a line or two
        <textarea name="lines" rows={3} className={styles.input} required />
      </label>
      <label className={styles.field}>
        What it names, one a line (works, people, places)
        <textarea name="names" rows={3} className={styles.input} />
      </label>
      <fieldset className={styles.ways}>
        <legend>Good for practising (up to three)</legend>
        {ways.map((w) => (
          <label key={w.id} className={styles.way}>
            <input type="checkbox" name="practises" value={w.id} /> {w.label}
          </label>
        ))}
      </fieldset>
      <Problems state={state} />
      <p className={styles.formRow}>
        <button type="submit" className={styles.button} disabled={pending}>
          {pending ? "Adding…" : "Add it"}
        </button>
        {state.saved && !pending ? <span className={styles.muted}>Added.</span> : null}
      </p>
    </form>
  );
}
