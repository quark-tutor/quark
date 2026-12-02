// Where the writing stands, in the words /parent/writing shows first (docs/author-live-slice.md, item 3; Brandon, 1 Dec
// 2026: "it should have some visibility (10 days are currently written, write more by December 5th or api will)"; and
// at the first touch: "it doesn't give any status for where we are pre-run. meaning how many days are currently saved,
// when we need to build more before API steps in"). Also the app's own firing times, which the command reads to leave
// the coming week to the app while the app works on it (stop 1, question 2). Pure: the database and the clock come in.

import type { DaySlot } from "../../lib/lenses.ts";
import { tileWhole, type DayCount } from "./cron.ts";
import { addDays } from "./week.ts";

// --- The app's own times, Hawaii (vercel.json; a test holds the two together) ---

// The lesson writer fires on Saturdays only (Brandon, 1 Dec 2026: "it's fine pausing the api writer until just
// saturdays to give us this week to get the new process up to speed"), and the Sunday build every hour from 6 am to 9 pm.
export const LESSON_HOURS = [1, 5, 9, 13, 17, 21] as const;
export const SUNDAY_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;
// Vercel's Hobby plan fires an entry anywhere within its hour, and a firing runs up to five minutes: the last of a
// day's firings is over by 10:30 pm.
export const APP_DONE_MINUTES = 22 * 60 + 30;

// A moment where the family lives: the date, and minutes since midnight.
export type Moment = { date: string; minutes: number };
export function momentIn(timeZone: string, at = new Date()): Moment {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at).map((p) => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

// The first moment the app spends on the week starting `monday`: the Saturday before at 1 am when a tile still has no
// lesson, else the Sunday before at 6 am.
export function deadlineFor(monday: string, hasGaps: boolean): { date: string; hour: number; by: "lessons" | "build" } {
  return hasGaps ? { date: addDays(monday, -2), hour: LESSON_HOURS[0], by: "lessons" } : { date: addDays(monday, -1), hour: SUNDAY_HOURS[0], by: "build" };
}

// Why the command must leave the week starting `monday` to the app right now, or null (stop 1, question 2; Brandon, 1 Dec
// 2026: "Question 2: yes"): on the Saturday before, from 1 am, while the week has a tile with no lesson; on the Sunday
// before, from 6 am until the last firing is over.
export function appWorking(monday: string, hasGaps: boolean, now: Moment): string | null {
  const done = now.minutes >= APP_DONE_MINUTES;
  if (now.date === addDays(monday, -2) && hasGaps && now.minutes >= LESSON_HOURS[0] * 60 && !done) {
    return "the app is writing its missing short lessons today, Saturday, from 1 am until about 10:30 pm";
  }
  if (now.date === addDays(monday, -1) && now.minutes >= SUNDAY_HOURS[0] * 60 && !done) {
    return "the Sunday build is building it today, from 6 am until about 10:30 pm";
  }
  return null;
}

// --- A day, and a week ---

export type DayState = "written" | "partial" | "empty";
// Written: every tile of the week has its four layers and each child's four cards. Partial: something, not all.
export function dayWritten(count: DayCount | undefined, slots: readonly DaySlot[], childIds: string[]): DayState {
  if (!count || count.ideas + Object.values(count.cards).reduce((a, b) => a + b, 0) === 0) return "empty";
  return count.tiles && slots.every((s) => tileWhole(count.tiles![s], childIds)) ? "written" : "partial";
}

export type WeekView = {
  week: number;
  start: string; // its Monday
  status: "live" | "done" | "review" | "generating" | null; // null: no theme yet
  days: DayState[]; // seven
  tiles: number; // tiles a day
  lessonsIn: number | null; // short lessons in, for the whole week; null when not read
  gaps: number | null; // day-slots with no lesson yet
};

// --- Money ---

// What the app's own writing costs on the API: a short lesson from its writer, a day from its build. From the family's
// own runs where there are any; these are the measured fallbacks (docs/04). What a day costs on your Claude is worked
// out from the gate's and the item flag's settings (core/curation/author.ts, dayCost), not from here.
export type Costs = { lessonEach: number; appDay: number };
export const MEASURED_COSTS: Costs = { lessonEach: 0.48, appDay: 1.64 };

// --- The last run ---

export type LastRun = { at: string; outcome: "wrote" | "stopped" | "failed"; days: { week: number; day: number; date: string }[]; plan: string | null; api: { flags: number; gate: number } | null; reason?: string };

// --- The words ---

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const d = (date: string) => new Date(`${date}T00:00:00Z`);
export const dayWords = (date: string) => `${WEEKDAYS[d(date).getUTCDay()]} ${d(date).getUTCDate()} ${MONTHS[d(date).getUTCMonth()]}`;
const hourWords = (h: number) => (h === 0 ? "midnight" : h < 12 ? `${h} am` : h === 12 ? "noon" : `${h - 12} pm`);
const money = (n: number) => `$${n < 10 ? n.toFixed(2) : n.toFixed(0)}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const range = (days: number[]) => {
  if (days.length === 0) return "";
  const runs: string[] = [];
  let a = days[0];
  for (let i = 1; i <= days.length; i++) {
    if (i < days.length && days[i] === days[i - 1] + 1) continue;
    const b = days[i - 1];
    runs.push(a === b ? `${a}` : b === a + 1 ? `${a} and ${b}` : `${a} to ${b}`);
    a = days[i];
  }
  return runs.join(", ");
};
const statusWords = (s: WeekView["status"]) => (s === "live" ? "live" : s === "review" ? "ready for you to read" : s === "done" ? "done" : "being written");
const planWords = (p: string | null) => (p ? `the Claude ${p[0].toUpperCase()}${p.slice(1)} subscription` : "the subscription");

// --- The calendar (fix round 1; Brandon, 1 Dec 2026: "we should just have a small calendar. if cards are already
// written for a day it has one color on it, if they're not written it's blank. for the cutoff date where API writes
// automatically a diamond or something") ---

export type CalCell = { date: string; day: number; state: "past" | DayState; today: boolean; cutoff: boolean };
export type CalMonth = { title: string; rows: (CalCell | null)[][] }; // weeks Monday first, as Quark's weeks run

// Today's month, and each month after it up to the last day written or the cutoff, whichever is later.
export function calendar(input: { now: Moment; weeks: WeekView[]; cutoff: { date: string } | null }): CalMonth[] {
  const today = input.now.date;
  const stateOf = (date: string): CalCell["state"] => {
    if (date < today) return "past";
    const w = input.weeks.find((x) => x.start <= date && date < addDays(x.start, 7));
    if (!w || w.status === null) return "empty";
    return w.days[(d(date).getTime() - d(w.start).getTime()) / 86_400_000];
  };
  const marked = input.weeks.flatMap((w) => (w.status === null ? [] : w.days.flatMap((st, i) => (st !== "empty" ? [addDays(w.start, i)] : []))));
  const last = [today, input.cutoff?.date ?? today, ...marked].sort().at(-1)!;
  const months: CalMonth[] = [];
  let y = d(today).getUTCFullYear();
  let m = d(today).getUTCMonth();
  while (y * 12 + m <= d(last).getUTCFullYear() * 12 + d(last).getUTCMonth()) {
    const first = new Date(Date.UTC(y, m, 1));
    const daysIn = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells: (CalCell | null)[] = Array((first.getUTCDay() + 6) % 7).fill(null);
    for (let day = 1; day <= daysIn; day++) {
      const date = new Date(Date.UTC(y, m, day)).toISOString().slice(0, 10);
      cells.push({ date, day, state: stateOf(date), today: date === today, cutoff: date === input.cutoff?.date });
    }
    while (cells.length % 7) cells.push(null);
    const rows: (CalCell | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    months.push({ title: `${MONTHS[m]} ${y}`, rows });
    m += 1;
    if (m === 12) {
      m = 0;
      y += 1;
    }
  }
  return months;
}

export type Standing = {
  ahead: string; // how far ahead the days are written
  next: string | null; // the first week not begun and not wholly written
  deadline: string | null; // by when, or the app writes it, and about what that costs
  cutoff: { date: string; hour: number } | null; // the day the app starts writing on its own: the calendar's diamond
  cutoffLine: string; // the one line under the calendar
  last: string; // the last run
  short: string; // the one line /parent shows
  target: WeekView | null;
};

// The lines, true to the moment given. `weeks` holds every week from the one today falls in, in order, with the first
// week not begun included even when it has no theme yet.
export function standingLines(input: { now: Moment; weeks: WeekView[]; costs: Costs; last: LastRun | null }): Standing {
  const { now, weeks, costs, last } = input;
  const today = now.date;

  // How far ahead: the days from today on that have cards, in a row.
  let through: string | null = null;
  let count = 0;
  const covered = new Set<number>();
  for (let i = 0; i < 7 * 12; i++) {
    const date = addDays(today, i);
    const w = weeks.find((x) => x.start <= date && date < addDays(x.start, 7));
    const state = w ? w.days[(d(date).getTime() - d(w.start).getTime()) / 86_400_000] : "empty";
    if (!w || state === "empty" || w.status === null) break;
    through = date;
    count += 1;
    covered.add(w.week);
  }
  const coveredWords = weeks.filter((w) => covered.has(w.week)).map((w) => `week ${w.week} is ${statusWords(w.status)}`);
  // With nothing from today, the next written days, if any are (a week written ahead of a gap).
  const later = weeks.flatMap((w) => (w.status === null ? [] : w.days.flatMap((s, i) => (s !== "empty" && addDays(w.start, i) > today ? [addDays(w.start, i)] : []))));
  const ahead = through
    ? `The boys have days written through ${dayWords(through)}: ${plural(count, "day")}, today included. ${coveredWords.join("; ").replace(/^w/, "W")}.`
    : `No day is written from today on: the boys' wall is empty until one is.${later.length ? ` The next written day is ${dayWords(later[0])}.` : ""}`;

  // The first week not begun that is not wholly written.
  const target = weeks.find((w) => w.start > today && w.status !== "live" && w.status !== "done" && w.days.some((s) => s !== "written")) ?? null;
  let next: string | null = null;
  let deadline: string | null = null;
  let cutoff: { date: string; hour: number } | null = null;
  let cutoffLine = "Every week not begun is written: the app has nothing to write on its own.";
  if (target) {
    const written = target.days.flatMap((s, i) => (s === "written" ? [i + 1] : []));
    const partial = target.days.flatMap((s, i) => (s === "partial" ? [i + 1] : []));
    const left = 7 - written.length;
    const all = target.tiles * 7;
    const lessons = target.gaps === null ? "" : target.gaps === 0 ? ` All ${all} of its short lessons are in.` : ` ${target.lessonsIn ?? all - target.gaps} of its ${all} short lessons are in.`;
    next =
      `Week ${target.week} (${dayWords(target.start)} to ${dayWords(addDays(target.start, 6))}): ` +
      (written.length === 0 ? "no day written yet" : `${written.length === 1 ? "day" : "days"} ${range(written)} written`) +
      (partial.length ? `, and ${partial.length === 1 ? "day" : "days"} ${range(partial)} with a tile still to write` : "") +
      `.${lessons}`;
    const gaps = target.gaps ?? 0;
    const due = deadlineFor(target.start, gaps > 0);
    const appCost = gaps * costs.lessonEach + left * costs.appDay;
    const working = appWorking(target.start, gaps > 0, now);
    const sunday = addDays(target.start, -1);
    const passed = today > due.date || (today === due.date && now.minutes >= due.hour * 60);
    // The calendar's diamond and its line (fix round 1): the day and time the app starts writing on its own.
    const sundayLeft = left * costs.appDay;
    if (!working && today === sunday && now.minutes >= APP_DONE_MINUTES) {
      cutoffLine = `Sunday's build is over, and week ${target.week} still has ${plural(left, "day")} not written. The command can write ${left === 1 ? "it" : "them"} now, before Monday.`;
    } else if (working) {
      cutoff = { date: today, hour: now.minutes >= SUNDAY_HOURS[0] * 60 && today === sunday ? SUNDAY_HOURS[0] : LESSON_HOURS[0] };
      cutoffLine = `◆ Today: the app is writing week ${target.week} on its own now, until about 10:30 pm.`;
    } else if (passed && today < target.start) {
      cutoff = { date: sunday, hour: SUNDAY_HOURS[0] };
      cutoffLine = `◆ ${dayWords(sunday)}, 6 am: the app builds each day of week ${target.week} not written, on its own: about ${money(sundayLeft)} for the ${plural(left, "day")} left.`;
    } else if (due.by === "lessons") {
      cutoff = { date: due.date, hour: due.hour };
      cutoffLine = `◆ ${dayWords(due.date)}, 1 am: the app starts writing week ${target.week} on its own, the ${plural(gaps, "short lesson")} it still lacks, then from 6 am on ${dayWords(sunday)} each day not written. About ${money(appCost)} if you write none of it.`;
    } else {
      cutoff = { date: due.date, hour: due.hour };
      cutoffLine = `◆ ${dayWords(due.date)}, 6 am: the app starts building week ${target.week} on its own, each day not written: about ${money(appCost)} for the ${plural(left, "day")} left.`;
    }
    if (!working && today === sunday && now.minutes >= APP_DONE_MINUTES) {
      deadline = `Sunday's build is over, and week ${target.week} still has ${plural(left, "day")} not written. The command can write ${left === 1 ? "it" : "them"} now, before Monday.`;
    } else if (working) {
      deadline = `The app is working on week ${target.week} now: ${working}. The command leaves week ${target.week} to it until then; week ${target.week + 1} can be written.`;
    } else if (passed && today < target.start) {
      deadline = `Week ${target.week}'s Saturday writing is over. Write its days before 6 am on ${dayWords(sunday)}, or the app builds each day not written then (about ${money(costs.appDay)} a day).`;
    } else if (due.by === "lessons") {
      deadline = `Write week ${target.week} before 1 am on ${dayWords(due.date)}. From then the app writes the ${plural(gaps, "short lesson")} it still lacks (about ${money(costs.lessonEach)} each), and from 6 am on ${dayWords(sunday)} it builds each day not written (about ${money(costs.appDay)} a day): about ${money(appCost)} if you write none of it.`;
    } else {
      deadline = `Write week ${target.week}'s days before 6 am on ${dayWords(sunday)}. From then the app builds each day not written: about ${money(costs.appDay)} a day, ${money(appCost)} for the ${plural(left, "day")} left.`;
    }
  }
  let lastLine = "Last run: none yet on this copy of Quark.";
  if (last) {
    const at = new Date(last.at).toLocaleString("en-US", { timeZone: "Pacific/Honolulu", hour: "numeric", minute: "2-digit" }).toLowerCase();
    const atDate = momentIn("Pacific/Honolulu", new Date(last.at)).date;
    const byWeek = new Map<number, { day: number; date: string }[]>();
    for (const x of last.days) byWeek.set(x.week, [...(byWeek.get(x.week) ?? []), x]);
    const daysWords = [...byWeek].map(([wk, ds]) => `${ds.length === 1 ? "day" : "days"} ${range(ds.map((x) => x.day))} of week ${wk}`).join(" and ");
    const dates = last.days.length ? ` (${last.days.length === 1 ? dayWords(last.days[0].date) : `${dayWords(last.days[0].date)} to ${dayWords(last.days.at(-1)!.date)}`})` : "";
    const what = last.days.length ? `wrote ${daysWords}${dates}` : "wrote no day";
    const api = last.api ? ` API money ${money(last.api.flags + last.api.gate)}: the gate ${money(last.api.gate)}, item flags ${money(last.api.flags)}.` : "";
    const stopped = last.outcome === "wrote" ? "" : ` It ${last.outcome === "failed" ? "failed" : "stopped"}${last.reason ? `: ${last.reason}` : ""}.`;
    lastLine = `Last run: ${dayWords(atDate)} at ${at}, ${what}, on ${planWords(last.plan)}.${stopped}${api}`;
  }

  let shortNext = "Every week not begun is written.";
  if (target) {
    const due = deadlineFor(target.start, (target.gaps ?? 0) > 0);
    shortNext = appWorking(target.start, (target.gaps ?? 0) > 0, now)
      ? `The app is working on week ${target.week} now.`
      : `Week ${target.week}: write it before ${hourWords(due.hour)} on ${dayWords(due.date)}, or the app will.`;
  }
  const short = `${through ? `Days are written through ${dayWords(through)}.` : "No day is written from today on."} ${shortNext}`;
  return { ahead, next, deadline, cutoff, cutoffLine, last: lastLine, short, target };
}
