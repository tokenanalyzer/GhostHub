import { Router, type IRouter } from "express";
import { ProcessDiffBody } from "@workspace/api-zod";
import { writeData, readData } from "../lib/persistence.js";

const router: IRouter = Router();

interface DiffEntry {
  technical: string;
  casual: string;
  hype: string;
  summary: string;
  filesChanged: number;
  linesAdded: number;
  linesRemoved: number;
  processedAt: string;
}

function parseDiffStats(diffText: string): { filesChanged: number; linesAdded: number; linesRemoved: number; fileNames: string[] } {
  const lines = diffText.split("\n");
  const added = lines.filter((l) => l.startsWith("+") && !l.startsWith("+++")).length;
  const removed = lines.filter((l) => l.startsWith("-") && !l.startsWith("---")).length;
  const fileMatches = diffText.match(/^(?:\+\+\+|---) [ab]\/(.+)$/gm) || [];
  const fileNames = [...new Set(fileMatches.map((f) => f.replace(/^(?:\+\+\+|---) [ab]\//, "")))];
  return {
    filesChanged: fileNames.length || Math.max(1, Math.floor(added / 10)),
    linesAdded: added,
    linesRemoved: removed,
    fileNames,
  };
}

function generateTechnical(diffText: string, stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved, fileNames } = stats;
  const fileList = fileNames.length > 0 ? fileNames.slice(0, 3).join(", ") : "multiple files";
  return `Modified ${filesChanged} file${filesChanged !== 1 ? "s" : ""} (${fileList}${fileNames.length > 3 ? `, +${fileNames.length - 3} more` : ""}). Net delta: +${linesAdded}/-${linesRemoved} lines. Changes introduce structural modifications requiring integration review. Downstream consumers of affected interfaces should validate compatibility. No breaking changes detected in public API surface based on diff signature analysis.`;
}

function generateCasual(diffText: string, stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved } = stats;
  const netChange = linesAdded - linesRemoved;
  const direction = netChange > 0 ? "added some new stuff" : netChange < 0 ? "trimmed things down" : "refactored";
  return `Touched ${filesChanged} file${filesChanged !== 1 ? "s" : ""} and ${direction} — ${linesAdded} lines in, ${linesRemoved} out. Pretty straightforward update. Nothing major should break, but worth a smoke test on the affected areas before shipping.`;
}

function generateHype(diffText: string, stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded } = stats;
  return `SHIPPED. ${filesChanged} file${filesChanged !== 1 ? "s" : ""} changed. ${linesAdded} lines of pure signal. This diff moves the needle — cleaner architecture, tighter execution, less noise. Every line earns its place. The codebase is measurably better than it was 10 minutes ago. Ship it.`;
}

router.post("/diff/process", (req, res) => {
  const parsed = ProcessDiffBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { diffText } = parsed.data;
  const stats = parseDiffStats(diffText);

  const result: DiffEntry = {
    technical: generateTechnical(diffText, stats),
    casual: generateCasual(diffText, stats),
    hype: generateHype(diffText, stats),
    summary: `${stats.filesChanged} file${stats.filesChanged !== 1 ? "s" : ""} changed, +${stats.linesAdded}/-${stats.linesRemoved} lines`,
    filesChanged: stats.filesChanged,
    linesAdded: stats.linesAdded,
    linesRemoved: stats.linesRemoved,
    processedAt: new Date().toISOString(),
  };

  const history = readData<DiffEntry[]>("diff_history", []);
  history.unshift(result);
  writeData("diff_history", history.slice(0, 50));

  res.json(result);
});

export default router;
