import { Router, type IRouter } from "express";
import { readData } from "../lib/persistence.js";

const router: IRouter = Router();

interface PatchSession {
  sessionId: string;
  errorType: string;
  severity: string;
  processedAt: string;
}

interface DiffEntry {
  summary: string;
  processedAt: string;
}

interface MemoryItem {
  id: string;
  type: string;
  content: string;
  createdAt: string;
}

interface MemoryStore {
  items: MemoryItem[];
}

interface ApiKeyStore {
  gemini?: string;
  groq?: string;
  sambanova?: string;
}

interface LockMarker {
  version: string;
  lockedAt: string;
}

router.get("/dashboard/summary", (req, res) => {
  const patches = readData<PatchSession[]>("patch_sessions", []);
  const diffs = readData<DiffEntry[]>("diff_history", []);
  const memoryStore = readData<MemoryStore>("memory", { items: [] });
  const keys = readData<ApiKeyStore>("api_keys", {});
  const lastLock = readData<LockMarker | null>("last_lock", null);

  const configuredCount = [keys.gemini, keys.groq, keys.sambanova].filter(Boolean).length;
  const councilStatus: "healthy" | "degraded" | "offline" =
    configuredCount === 3 ? "healthy" : configuredCount > 0 ? "degraded" : "offline";

  // Build recent activity from all sources
  type ActivityItem = {
    id: string;
    type: string;
    description: string;
    timestamp: string;
  };

  const activity: ActivityItem[] = [];

  patches.slice(0, 5).forEach((p, i) => {
    activity.push({
      id: `patch-${p.sessionId || i}`,
      type: "patch",
      description: `Phantom Patch: ${p.errorType} (${p.severity})`,
      timestamp: p.processedAt,
    });
  });

  diffs.slice(0, 5).forEach((d, i) => {
    activity.push({
      id: `diff-${i}`,
      type: "diff",
      description: `Spectral Diff: ${d.summary}`,
      timestamp: d.processedAt,
    });
  });

  activity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  res.json({
    totalPatchSessions: patches.length,
    totalDiffProcessed: diffs.length,
    totalMemoryItems: memoryStore.items?.length || 0,
    councilStatus,
    recentActivity: activity.slice(0, 8),
    lastLockVersion: lastLock?.version || null,
  });
});

export default router;
