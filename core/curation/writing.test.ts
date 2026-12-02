import { describe, expect, it } from "vitest";
import type { DayCount } from "./cron";
import { appWorking, calendar, dayWritten, deadlineFor, MEASURED_COSTS, momentIn, standingLines, type DayState, type WeekView } from "./writing";

const kids = ["c1", "c2"];
const SLOTS = ["look", "wonder", "listen", "then"] as const;
const tile = (n = 4) => ({ ideas: 4, cards: { c1: n, c2: 4 }, questions: { c1: n, c2: 4 } });
const day = (tiles: Partial<Record<(typeof SLOTS)[number], ReturnType<typeof tile>>>): DayCount => ({
  ideas: Object.values(tiles).reduce((a, t) => a + t!.ideas, 0),
  cards: { c1: Object.values(tiles).reduce((a, t) => a + t!.cards.c1, 0), c2: Object.values(tiles).reduce((a, t) => a + t!.cards.c2, 0) },
  questions: { c1: 0, c2: 0 },
  tiles,
});
const all = (s: DayState): DayState[] => Array(7).fill(s);
const week6: WeekView = { week: 6, start: "2026-11-30", status: "live", days: all("written"), tiles: 4, lessonsIn: 28, gaps: 0 };
const week7 = (over: Partial<WeekView> = {}): WeekView => ({ week: 7, start: "2026-12-07", status: null, days: all("empty"), tiles: 4, lessonsIn: 16, gaps: 12, ...over });
const tuesday = { date: "2026-12-01", minutes: 16 * 60 + 40 };

describe("a day's state", () => {
  it("is written only when every tile has its four layers and each child's four cards", () => {
    expect(dayWritten(undefined, SLOTS, kids)).toBe("empty");
    expect(dayWritten(day({ look: tile(), wonder: tile(), listen: tile(), then: tile() }), SLOTS, kids)).toBe("written");
    expect(dayWritten(day({ look: tile(), wonder: tile(), listen: tile() }), SLOTS, kids)).toBe("partial");
    expect(dayWritten(day({ look: tile(), wonder: tile(), listen: tile(2), then: tile() }), SLOTS, kids)).toBe("partial");
  });
});

describe("the app's times, Hawaii", () => {
  it("names the first moment the app spends on a week: Saturday 1 am while a lesson is missing, else Sunday 6 am", () => {
    expect(deadlineFor("2026-12-07", true)).toEqual({ date: "2026-12-05", hour: 1, by: "lessons" });
    expect(deadlineFor("2026-12-07", false)).toEqual({ date: "2026-12-06", hour: 6, by: "build" });
  });

  it("leaves the coming week to the app on Saturday from 1 am while it lacks a lesson, and on Sunday from 6 am to 10:30 pm", () => {
    const at = (date: string, h: number, m = 0) => ({ date, minutes: h * 60 + m });
    expect(appWorking("2026-12-07", true, at("2026-12-05", 0, 59))).toBeNull();
    expect(appWorking("2026-12-07", true, at("2026-12-05", 1))).toMatch(/writing its missing short lessons/);
    expect(appWorking("2026-12-07", false, at("2026-12-05", 9))).toBeNull(); // every lesson in: nothing for the firings to write
    expect(appWorking("2026-12-07", true, at("2026-12-05", 22, 30))).toBeNull();
    expect(appWorking("2026-12-07", false, at("2026-12-06", 5, 59))).toBeNull();
    expect(appWorking("2026-12-07", false, at("2026-12-06", 6))).toMatch(/Sunday build is building it/);
    expect(appWorking("2026-12-07", false, at("2026-12-06", 22, 29))).toMatch(/Sunday build/);
    expect(appWorking("2026-12-07", false, at("2026-12-06", 22, 30))).toBeNull();
    expect(appWorking("2026-12-14", false, at("2026-12-06", 9))).toBeNull(); // the week after is never the app's on this Sunday
  });

  it("reads the moment where the family lives", () => {
    expect(momentIn("Pacific/Honolulu", new Date("2026-12-02T02:40:00Z"))).toEqual({ date: "2026-12-01", minutes: 16 * 60 + 40 });
  });
});

describe("where the writing stands", () => {
  it("reads today on live, as stop 1 wrote it: week 6 live, week 7 with some lessons and no day", () => {
    const s = standingLines({ now: tuesday, weeks: [week6, week7()], costs: MEASURED_COSTS, last: null });
    expect(s.ahead).toBe("The boys have days written through Sunday 6 December: 6 days, today included. Week 6 is live.");
    expect(s.next).toBe("Week 7 (Monday 7 December to Sunday 13 December): no day written yet. 16 of its 28 short lessons are in.");
    expect(s.deadline).toBe(
      "Write week 7 before 1 am on Saturday 5 December. From then the app writes the 12 short lessons it still lacks (about $0.48 each), and from 6 am on Sunday 6 December it builds each day not written (about $1.64 a day): about $17 if you write none of it.",
    );
    expect(s.cutoff).toEqual({ date: "2026-12-05", hour: 1 });
    expect(s.cutoffLine).toBe(
      "◆ Saturday 5 December, 1 am: the app starts writing week 7 on its own, the 12 short lessons it still lacks, then from 6 am on Sunday 6 December each day not written. About $17 if you write none of it.",
    );
    expect(s.last).toBe("Last run: none yet on this copy of Quark.");
    expect(s.short).toBe("Days are written through Sunday 6 December. Week 7: write it before 1 am on Saturday 5 December, or the app will.");
  });

  it("names Sunday 6 am once the week's lessons are all in", () => {
    const s = standingLines({ now: tuesday, weeks: [week6, week7({ lessonsIn: 28, gaps: 0 })], costs: MEASURED_COSTS, last: null });
    expect(s.next).toBe("Week 7 (Monday 7 December to Sunday 13 December): no day written yet. All 28 of its short lessons are in.");
    expect(s.deadline).toBe("Write week 7's days before 6 am on Sunday 6 December. From then the app builds each day not written: about $1.64 a day, $11 for the 7 days left.");
    expect(s.cutoff).toEqual({ date: "2026-12-06", hour: 6 });
    expect(s.cutoffLine).toBe("◆ Sunday 6 December, 6 am: the app starts building week 7 on its own, each day not written: about $11 for the 7 days left.");
    expect(s.short).toMatch(/Week 7: write it before 6 am on Sunday 6 December, or the app will\.$/);
  });

  it("draws a small calendar: written days, half-written days, days not written, today and the cutoff (fix round 1)", () => {
    const half = week7({ status: "generating", days: ["written", "written", "partial", "empty", "empty", "empty", "empty"] });
    const s = standingLines({ now: tuesday, weeks: [week6, half], costs: MEASURED_COSTS, last: null });
    const [december, ...more] = calendar({ now: tuesday, weeks: [week6, half], cutoff: s.cutoff });
    expect(december.title).toBe("December 2026");
    expect(more).toEqual([]); // nothing written or due in January
    expect(december.rows[0].map((c) => c?.day ?? null)).toEqual([null, 1, 2, 3, 4, 5, 6]); // 1 December 2026 is a Tuesday; weeks run Monday first
    const cell = (day: number) => december.rows.flat().find((c) => c?.day === day)!;
    expect(cell(1)).toMatchObject({ state: "written", today: true, cutoff: false });
    expect(cell(5)).toMatchObject({ state: "written", cutoff: true }); // Saturday 1 am: week 7 still lacks lessons
    expect([7, 8, 9, 10].map((n) => cell(n).state)).toEqual(["written", "written", "partial", "empty"]);
    expect(cell(31).state).toBe("empty");
    const later = calendar({ now: { date: "2026-12-29", minutes: 600 }, weeks: [], cutoff: { date: "2027-01-02" } });
    expect(later.map((m) => m.title)).toEqual(["December 2026", "January 2027"]);
    expect(later[0].rows.flat().find((c) => c?.day === 28)!.state).toBe("past");
  });

  it("counts written days across weeks, names a half-written day, and moves to the next week once one is whole", () => {
    const half = week7({ status: "generating", days: ["written", "written", "written", "partial", "empty", "empty", "empty"], gaps: 9, lessonsIn: 19 });
    const s = standingLines({ now: tuesday, weeks: [week6, half], costs: MEASURED_COSTS, last: null });
    expect(s.ahead).toBe("The boys have days written through Thursday 10 December: 10 days, today included. Week 6 is live; week 7 is being written.");
    expect(s.next).toBe("Week 7 (Monday 7 December to Sunday 13 December): days 1 to 3 written, and day 4 with a tile still to write. 19 of its 28 short lessons are in.");

    const whole = week7({ status: "review", days: all("written"), gaps: 0, lessonsIn: 28 });
    const week8: WeekView = { week: 8, start: "2026-12-14", status: null, days: all("empty"), tiles: 4, lessonsIn: 0, gaps: 28 };
    const t = standingLines({ now: tuesday, weeks: [week6, whole, week8], costs: MEASURED_COSTS, last: null });
    expect(t.ahead).toBe("The boys have days written through Sunday 13 December: 13 days, today included. Week 6 is live; week 7 is ready for you to read.");
    expect(t.next).toBe("Week 8 (Monday 14 December to Sunday 20 December): no day written yet. 0 of its 28 short lessons are in.");
    expect(t.deadline).toMatch(/^Write week 8 before 1 am on Saturday 12 December\./);
  });

  it("says when the app is working on the week, and when Sunday's build is over with days left", () => {
    const saturday = standingLines({ now: { date: "2026-12-05", minutes: 9 * 60 }, weeks: [week6, week7()], costs: MEASURED_COSTS, last: null });
    expect(saturday.deadline).toMatch(/^The app is working on week 7 now: the app is writing its missing short lessons today/);
    expect(saturday.short).toMatch(/The app is working on week 7 now\.$/);
    const days = ["written", "written", "written", "written", "written", "empty", "empty"] as DayState[];
    const late = standingLines({ now: { date: "2026-12-06", minutes: 23 * 60 }, weeks: [week6, week7({ days, gaps: 0 })], costs: MEASURED_COSTS, last: null });
    expect(late.deadline).toBe("Sunday's build is over, and week 7 still has 2 days not written. The command can write them now, before Monday.");
  });

  it("says the last run in a line, with no account address and no child", () => {
    const days = [1, 2, 3].map((n) => ({ week: 7, day: n, date: `2026-12-0${6 + n}` }));
    const s = standingLines({ now: tuesday, weeks: [week6, week7()], costs: MEASURED_COSTS, last: { at: "2026-12-05T05:12:00Z", outcome: "wrote", plan: "max", api: { flags: 0.15, gate: 2.31 }, days } });
    expect(s.last).toBe(
      "Last run: Friday 4 December at 7:12 pm, wrote days 1 to 3 of week 7 (Monday 7 December to Wednesday 9 December), on the Claude Max subscription. API money $2.46: the gate $2.31, item flags $0.15.",
    );
    const one = [{ week: 7, day: 1, date: "2026-12-07" }];
    const stopped = standingLines({ now: tuesday, weeks: [week6], costs: MEASURED_COSTS, last: { at: "2026-12-05T05:12:00Z", outcome: "stopped", plan: "max", api: { flags: 0.05, gate: 0.77 }, reason: "the listen tile has no lesson", days: one } });
    expect(stopped.last).toMatch(/wrote day 1 of week 7 \(Monday 7 December\), on the Claude Max subscription\. It stopped: the listen tile has no lesson\. API money \$0\.82/);
  });

  it("says plainly when nothing is written from today on", () => {
    const s = standingLines({ now: tuesday, weeks: [{ ...week6, days: all("empty") }, week7()], costs: MEASURED_COSTS, last: null });
    expect(s.ahead).toBe("No day is written from today on: the boys' wall is empty until one is.");
    const two = standingLines({ now: tuesday, weeks: [week6, week7({ status: "generating", days: ["written", "written", "empty", "empty", "empty", "empty", "empty"] })], costs: MEASURED_COSTS, last: null });
    expect(two.next).toMatch(/: days 1 and 2 written\./);
    const gap = standingLines({ now: tuesday, weeks: [{ ...week6, days: all("empty") }, week7({ status: "review", days: all("written") })], costs: MEASURED_COSTS, last: null });
    expect(gap.ahead).toBe("No day is written from today on: the boys' wall is empty until one is. The next written day is Monday 7 December.");
  });
});
