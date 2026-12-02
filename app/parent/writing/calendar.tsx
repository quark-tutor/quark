import type { CalMonth } from "@/core/curation/writing";
import styles from "./writing.module.css";

// Where the writing stands, as a small calendar (Brandon, 1 Dec 2026, fix round 1: "we should just have a small calendar.
// if cards are already written for a day it has one color on it, if they're not written it's blank. for the cutoff date
// where API writes automatically a diamond or something"). A day whose cards are written is filled; a day with some tiles
// written is filled lightly; a day not written is blank; today is ringed; the day the app starts writing on its own
// carries a diamond. Days before today are greyed: they are behind the boys.
const HEAD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WritingCalendar({ months }: { months: CalMonth[] }) {
  const partial = months.some((m) => m.rows.some((r) => r.some((c) => c?.state === "partial")));
  return (
    <div className={styles.calendar}>
      <div className={styles.months}>
        {months.map((m) => (
          <table key={m.title} className={styles.month}>
            <caption>{m.title}</caption>
            <thead>
              <tr>
                {HEAD.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((c, j) =>
                    c ? (
                      <td
                        key={c.date}
                        className={[styles.cell, styles[c.state], c.today ? styles.today : ""].join(" ")}
                        title={`${c.date}: ${c.state === "written" ? "cards written" : c.state === "partial" ? "some tiles written" : c.state === "past" ? "past" : "not written"}${c.cutoff ? "; the app starts writing on its own" : ""}`}
                      >
                        <span>{c.day}</span>
                        {c.cutoff ? <span className={styles.diamond} aria-label="the app starts writing on its own">◆</span> : null}
                      </td>
                    ) : (
                      <td key={`e${j}`} />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <ul className={styles.legend}>
        <li>
          <span className={[styles.key, styles.written].join(" ")} /> cards written
        </li>
        {partial ? (
          <li>
            <span className={[styles.key, styles.partial].join(" ")} /> some tiles written
          </li>
        ) : null}
        <li>
          <span className={[styles.key, styles.empty].join(" ")} /> not written
        </li>
        <li>
          <span className={[styles.key, styles.empty, styles.today].join(" ")} /> today
        </li>
        <li>
          <span className={styles.diamond}>◆</span> the app starts writing on its own
        </li>
      </ul>
    </div>
  );
}
