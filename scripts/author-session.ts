// Starting a Claude Code session with no person in it, on the subscription (docs/author-proof-slice.md, stop 1, design
// 1, as changed at go: Brandon, 1 Dec 2026). Used by scripts/author.mts only.
//
// - `claude -p`, with the task on stdin, in its own folder outside the repository.
// - `--restricted`: Brandon's settings files are not read, and only the tools named exist; the file tools are held to the
//   session's folder. `--strict-mcp-config` with none given: no connector (BUTLR, Docs) is offered.
// - `--permission-mode acceptEdits` and `--permission-prompts none`: a write inside the folder goes through; anything
//   else that would ask is refused on the spot, so nothing waits on a prompt. (`dontAsk` refused even those writes on
//   this machine's Claude Code 2.1.333, so acceptEdits is the flag to the same effect; checked 1 Dec 2026.)
// - The environment without the API key, any database, Google or cron secret, or Claude Code's own nesting marker: a
//   session cannot bill the API or reach a database. Its first line says how it is signed in, and anything but the
//   subscription stops the run.
// - `--max-budget-usd`: a runaway guard, priced as the API would price the tokens.

import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Setting } from "../core/curation/author.ts";

const SECRET = /(SUPABASE|SECRET|_KEY$|KEY_|TOKEN|PASSWORD|GOOGLE|CRON|RESEND|QUARK_|DATABASE|DB_URL|VERCEL)/i;

export function sessionEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const out = {} as NodeJS.ProcessEnv;
  for (const [k, v] of Object.entries(env)) {
    if (/^ANTHROPIC_/i.test(k) || k === "CLAUDECODE" || k === "CLAUDE_CODE_ENTRYPOINT" || SECRET.test(k)) continue;
    out[k] = v;
  }
  return out;
}

export type Account = { method: string; plan: string; email: string; org: string };

// Which Claude account a session will run as: `claude auth status --json`, with the session's own environment.
export function signedIn(): Account {
  const r = spawnSync("claude", ["auth", "status", "--json"], { env: sessionEnv(), encoding: "utf8", windowsHide: true });
  if (r.status !== 0) throw new Error(`claude auth status failed: ${(r.stderr || r.stdout || "").trim().slice(0, 200)}`);
  const j = JSON.parse(r.stdout) as { loggedIn?: boolean; authMethod?: string; subscriptionType?: string; email?: string; orgName?: string };
  if (!j.loggedIn) throw new Error("Claude Code is not signed in: run claude, then /login, with the subscription.");
  return { method: j.authMethod ?? "unknown", plan: j.subscriptionType ?? "unknown", email: j.email ?? "unknown", org: j.orgName ?? "" };
}

export type Usage = { input: number; cacheRead: number; cacheWrite: number; output: number };

export type SessionRun = {
  label: string;
  sessionId: string;
  model: string;
  effort: string;
  seconds: number;
  turns: number;
  usage: Usage;
  price: number; // what these tokens would have cost on the API, as Claude Code prices them
  billing: string; // the session's own word on how it was signed in: "none" means the subscription, not a key
  outcome: string; // success, or where it stopped
  asked: number; // questions put to a person: the question tool, which a session is not given
  denied: { tool: string; input: string }[];
  finds: number; // the find command run
  text: string; // its last message
};

export type SessionInput = {
  label: string;
  cwd: string;
  logDir: string;
  system: string;
  prompt: string;
  setting: Setting;
  tools: string[];
  allow?: string[];
  resume?: string;
  maxBudget?: number;
  minutes?: number;
};

const add = (a: Usage, u: Record<string, number | undefined>): Usage => ({
  input: a.input + (u.input_tokens ?? 0),
  cacheRead: a.cacheRead + (u.cache_read_input_tokens ?? 0),
  cacheWrite: a.cacheWrite + (u.cache_creation_input_tokens ?? 0),
  output: a.output + (u.output_tokens ?? 0),
});

export class NotSubscription extends Error {}

export function runSession(input: SessionInput): Promise<SessionRun> {
  if (input.system.length > 30_000) throw new Error(`${input.label}: the system prompt is ${input.system.length} characters, too long for one Windows command line`);
  mkdirSync(input.logDir, { recursive: true });
  const args = [
    "-p",
    "--restricted",
    "--strict-mcp-config",
    "--tools",
    input.tools.join(","),
    "--permission-mode",
    "acceptEdits",
    "--permission-prompts",
    "none",
    "--model",
    input.setting.model,
    ...(input.setting.effort === "default" ? [] : ["--effort", input.setting.effort]),
    "--system-prompt",
    input.system,
    "--output-format",
    "stream-json",
    "--verbose",
    "--max-budget-usd",
    String(input.maxBudget ?? 15),
    ...(input.allow?.length ? ["--allowedTools", ...input.allow] : []),
    ...(input.resume ? ["--resume", input.resume] : []),
  ];
  const began = Date.now();
  const log = createWriteStream(join(input.logDir, `${input.label}.jsonl`), { flags: "a" });
  return new Promise((resolve, reject) => {
    const child = spawn("claude", args, { cwd: input.cwd, env: sessionEnv(), windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
    const run: SessionRun = {
      label: input.label,
      sessionId: input.resume ?? "",
      model: input.setting.model,
      effort: input.setting.effort,
      seconds: 0,
      turns: 0,
      usage: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 },
      price: 0,
      billing: "unknown",
      outcome: "no result",
      asked: 0,
      denied: [],
      finds: 0,
      text: "",
    };
    let buffer = "";
    let stderr = "";
    let failed: Error | null = null;
    const timer = setTimeout(() => {
      run.outcome = `stopped after ${input.minutes ?? 45} minutes`;
      child.kill();
    }, (input.minutes ?? 45) * 60_000);
    const line = (l: string) => {
      if (!l.trim()) return;
      log.write(`${l}\n`);
      let m: Record<string, unknown>;
      try {
        m = JSON.parse(l);
      } catch {
        return;
      }
      if (m.type === "system" && m.subtype === "init") {
        run.sessionId = String(m.session_id ?? run.sessionId);
        run.billing = String(m.apiKeySource ?? "unknown");
        if (run.billing !== "none") {
          failed = new NotSubscription(`${input.label}: the session reports it is billed through "${run.billing}", not the subscription; it was stopped`);
          child.kill();
        }
      }
      if (m.type === "assistant") {
        const content = ((m.message as { content?: { type: string; name?: string; input?: { command?: string } }[] })?.content ?? []);
        for (const c of content) {
          if (c.type !== "tool_use") continue;
          if (c.name === "AskUserQuestion") run.asked += 1;
          if (c.name === "Bash" && /author-find\.mts/.test(c.input?.command ?? "")) run.finds += 1;
        }
      }
      if (m.type === "result") {
        run.turns = Number(m.num_turns ?? 0);
        run.price = Number(m.total_cost_usd ?? 0);
        run.usage = add(run.usage, (m.usage ?? {}) as Record<string, number>);
        run.outcome = m.is_error ? `stopped: ${String(m.subtype ?? "error")}` : String(m.subtype ?? "success");
        run.text = String(m.result ?? "");
        run.denied = ((m.permission_denials ?? []) as { tool_name: string; tool_input: unknown }[]).map((d) => ({ tool: d.tool_name, input: JSON.stringify(d.tool_input).slice(0, 200) }));
      }
    };
    child.stdout.on("data", (d: Buffer) => {
      buffer += d.toString("utf8");
      let i: number;
      while ((i = buffer.indexOf("\n")) >= 0) {
        line(buffer.slice(0, i));
        buffer = buffer.slice(i + 1);
      }
    });
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString("utf8")));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      line(buffer);
      log.end();
      run.seconds = Math.round((Date.now() - began) / 1000);
      if (failed) return reject(failed);
      if (run.outcome === "no result") run.outcome = `ended with no result (exit ${code}${stderr.trim() ? `: ${stderr.trim().split("\n").at(-1)!.slice(0, 200)}` : ""})`;
      resolve(run);
    });
    child.stdin.end(input.prompt);
  });
}
