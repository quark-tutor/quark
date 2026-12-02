"use server";

import { refresh } from "next/cache";
import { savedFromForm } from "@/core/curation/author";
import { audit } from "@/lib/audit";
import { requireGuardian } from "@/lib/guardian";
import { createAdminClient } from "@/lib/supabase/admin";

// What a run of the command does (docs/author-live-slice.md, item 2): any guardian sets it (rule 2). Only the server
// writes author_settings, after checking every model and effort against what the command accepts (savedFromForm), so
// the page cannot store a setting a run would refuse. The audit row holds the settings, never a child.

export type WritingState = { saved?: boolean; problems?: string[] };

export async function saveWritingSettings(_prev: WritingState, formData: FormData): Promise<WritingState> {
  const guardian = await requireGuardian();
  if (!guardian) return { problems: ["This account isn't a guardian."] };

  const checked = savedFromForm((name) => {
    const v = formData.get(name);
    return typeof v === "string" ? v : null;
  });
  if ("problems" in checked) return { problems: checked.problems };

  const { error } = await createAdminClient()
    .from("author_settings")
    .upsert({ family_id: guardian.familyId, days: checked.days, roles: checked.roles, updated_at: new Date().toISOString(), updated_by: guardian.id }, { onConflict: "family_id" });
  if (error) return { problems: [`Couldn't save: ${error.message}`] };

  await audit(guardian, "author.settings", { days: checked.days, roles: checked.roles });
  refresh();
  return { saved: true };
}
