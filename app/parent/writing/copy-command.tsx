"use client";

import { useState } from "react";
import styles from "./writing.module.css";

// A command to run in PowerShell or Claude Code, with a button that copies it.
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <p className={styles.command}>
      <code>{command}</code>
      <button
        type="button"
        className={styles.copy}
        onClick={async () => {
          await navigator.clipboard.writeText(command);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </p>
  );
}
