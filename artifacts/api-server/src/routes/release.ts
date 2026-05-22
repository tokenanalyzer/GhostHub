import { Router, type IRouter } from "express";
import { GenerateReleaseNotesBody, LockWorkspaceBody } from "@workspace/api-zod";
import { readData, writeData } from "../lib/persistence.js";
import { randomUUID } from "crypto";

const router: IRouter = Router();

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  category: string;
}

interface LockMarker {
  locked: boolean;
  version: string;
  lockedAt: string;
  marker: string;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: "test-pass", label: "All tests passing", checked: false, category: "Quality" },
  { id: "build-clean", label: "Build completes without errors", checked: false, category: "Quality" },
  { id: "lint-pass", label: "Linting passes with no warnings", checked: false, category: "Quality" },
  { id: "review-done", label: "Code review approved", checked: false, category: "Process" },
  { id: "deps-updated", label: "Dependencies are up to date", checked: false, category: "Process" },
  { id: "changelog-ready", label: "Changelog is written", checked: false, category: "Documentation" },
  { id: "docs-updated", label: "Documentation updated", checked: false, category: "Documentation" },
  { id: "rollback-plan", label: "Rollback plan documented", checked: false, category: "Safety" },
  { id: "staging-verified", label: "Tested on staging environment", checked: false, category: "Safety" },
  { id: "db-migrations-safe", label: "DB migrations are backward compatible", checked: false, category: "Safety" },
];

router.get("/release/checklist", (req, res) => {
  const stored = readData<{ items: ChecklistItem[]; lastLockVersion?: string }>("release_checklist", {
    items: DEFAULT_CHECKLIST,
  });

  const items = stored.items || DEFAULT_CHECKLIST;
  const checkedCount = items.filter((i) => i.checked).length;
  const readinessScore = Math.round((checkedCount / items.length) * 100);

  res.json({
    items,
    readinessScore,
    isReady: readinessScore >= 80,
    lastStableVersion: stored.lastLockVersion || null,
  });
});

router.post("/release/notes", (req, res) => {
  const parsed = GenerateReleaseNotesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { version, diffText, description } = parsed.data;
  const ver = version || `v1.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 100)}`;

  const features: string[] = [];
  const fixes: string[] = [];
  const breaking: string[] = [];

  if (diffText) {
    const lines = diffText.split("\n");
    const addedFiles = lines.filter((l) => l.startsWith("+++ b/")).map((l) => l.replace("+++ b/", ""));
    if (addedFiles.length > 0) {
      features.push(`Updated ${addedFiles.slice(0, 2).join(", ")}${addedFiles.length > 2 ? ` and ${addedFiles.length - 2} more files` : ""}`);
    }
    if (lines.some((l) => l.toLowerCase().includes("fix") || l.toLowerCase().includes("bug"))) {
      fixes.push("Addressed issues identified in previous session");
    }
  }

  if (description) {
    features.push(description);
  }

  if (features.length === 0) features.push("General improvements and maintenance");
  if (fixes.length === 0) fixes.push("Minor stability improvements");

  res.json({
    version: ver,
    summary: `Release ${ver} — ${features[0]}`,
    features,
    fixes,
    breaking,
    generatedAt: new Date().toISOString(),
  });
});

router.post("/release/lock", (req, res) => {
  const parsed = LockWorkspaceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { version, notes } = parsed.data;
  const marker = `LOCKED:${version}:${Date.now()}:${randomUUID().slice(0, 8)}`;
  const lockedAt = new Date().toISOString();

  const existing = readData<{ items: ChecklistItem[] }>("release_checklist", { items: DEFAULT_CHECKLIST });
  writeData("release_checklist", { items: existing.items, lastLockVersion: version });

  const lockResult: LockMarker = {
    locked: true,
    version,
    lockedAt,
    marker,
  };

  writeData("last_lock", lockResult);

  res.json(lockResult);
});

export default router;
