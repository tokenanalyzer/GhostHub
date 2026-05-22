import { Router, type IRouter } from "express";
import { ProcessDiffBody } from "@workspace/api-zod";
import { writeData, readData } from "../lib/persistence.js";
import { callGemini, callGroq, openClawDiff } from "../lib/providers.js";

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
  aiPowered: boolean;
  providersUsed: string[];
}

// ─── Diff stats ───────────────────────────────────────────────────────────────

function parseDiffStats(diffText: string): { filesChanged: number; linesAdded: number; linesRemoved: number; fileNames: string[] } {
  const lines = diffText.split("\n");
  const added = lines.filter((l) => l.startsWith("+") && !l.startsWith("+++")).length;
  const removed = lines.filter((l) => l.startsWith("-") && !l.startsWith("---")).length;
  const fileMatches = diffText.match(/^(?:\+\+\+|---) [ab]\/(.+)$/gm) || [];
  const fileNames = [...new Set(fileMatches.map((f) => f.replace(/^(?:\+\+\+|---) [ab]\//, "")))];
  return {
    filesChanged: fileNames.length || Math.max(1, Math.ceil(added / 15)),
    linesAdded: added,
    linesRemoved: removed,
    fileNames,
  };
}

// ─── Fallback generators ──────────────────────────────────────────────────────

function fallbackTechnical(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved, fileNames } = stats;
  const list = fileNames.slice(0, 3).join(", ") || "multiple files";
  return `Modified ${filesChanged} file${filesChanged !== 1 ? "s" : ""} (${list}${fileNames.length > 3 ? `, +${fileNames.length - 3} more` : ""}). Net delta: +${linesAdded}/-${linesRemoved} lines. Changes introduce structural modifications requiring integration review.`;
}

function fallbackCasual(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved } = stats;
  const net = linesAdded - linesRemoved;
  const dir = net > 0 ? "added some new stuff" : net < 0 ? "trimmed things down" : "refactored";
  return `Touched ${filesChanged} file${filesChanged !== 1 ? "s" : ""} and ${dir} — ${linesAdded} lines in, ${linesRemoved} out. Worth a smoke test before shipping.`;
}

function fallbackHype(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded } = stats;
  return `SHIPPED. ${filesChanged} file${filesChanged !== 1 ? "s" : ""} changed. ${linesAdded} lines of pure signal. Cleaner, faster, tighter. The codebase is measurably better. Ship it.`;
}

// ─── AI narrative parsing ─────────────────────────────────────────────────────

interface AINarratives { technical: string; casual: string; hype: string }

function parseNarratives(text: string): AINarratives | null {
  try {
    const m = text.match(/```json\s*([\s\S]*?)```/) || text.match(/\{[\s\S]*"technical"[\s\S]*"casual"[\s\S]*"hype"[\s\S]*\}/);
    const raw = m ? (m[1] ?? m[0]) : text;
    const p = JSON.parse(raw.trim()) as Partial<AINarratives>;
    if (p.technical && p.casual && p.hype) return { technical: p.technical, casual: p.casual, hype: p.hype };
  } catch { /* fall through */ }
  return null;
}

async function runStandardDiff(
  diffText: string,
  stats: ReturnType<typeof parseDiffStats>
): Promise<{ narratives: AINarratives | null; providersUsed: string[] }> {
  const providersUsed: string[] = [];
  const fileList = stats.fileNames.slice(0, 5).join(", ") || "multiple files";
  const statsDesc = `${stats.filesChanged} files changed, +${stats.linesAdded}/-${stats.linesRemoved} lines (${fileList})`;

  const system = `You are a developer communication expert. Write three versions of this code change for different audiences.
Return ONLY a JSON object:
{
  "technical": "2-3 precise sentences for senior engineers — architecture impact, interface changes, integration notes",
  "casual": "2-3 conversational sentences for teammates — what changed, what to watch, friendly tone",
  "hype": "2-4 punchy sentences for a public announcement — confident, sharp, no emojis, no cringe"
}`;
  const prompt = `Diff stats: ${statsDesc}\n\nGit diff:\n${diffText.substring(0, 2000)}`;

  // Gemini primary
  const geminiResult = await callGemini(system, prompt);
  if (geminiResult.success && geminiResult.text) {
    providersUsed.push("Gemini");
    const n = parseNarratives(geminiResult.text);
    if (n) return { narratives: n, providersUsed };
  }

  // Groq fallback
  const groqResult = await callGroq(system, prompt);
  if (groqResult.success && groqResult.text) {
    providersUsed.push("Groq");
    const n = parseNarratives(groqResult.text);
    if (n) return { narratives: n, providersUsed };
  }

  return { narratives: null, providersUsed };
}

// ─── Route ────────────────────────────────────────────────────────────────────

router.post("/diff/process", async (req, res) => {
  const parsed = ProcessDiffBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { diffText, openClawMode } = parsed.data;
  const stats = parseDiffStats(diffText);
  const statsDesc = `${stats.filesChanged} files changed, +${stats.linesAdded}/-${stats.linesRemoved} lines`;

  let narratives: AINarratives | null = null;
  const providersUsed: string[] = [];

  if (openClawMode) {
    // OpenClaw: two-step Gemini chain
    const clawResult = await openClawDiff(diffText, statsDesc);
    if (clawResult?.success) {
      narratives = { technical: clawResult.technical, casual: clawResult.casual, hype: clawResult.hype };
      providersUsed.push("OpenClaw", "Gemini");
    }
  }

  if (!narratives) {
    const { narratives: n, providersUsed: used } = await runStandardDiff(diffText, stats);
    narratives = n;
    used.forEach((p) => { if (!providersUsed.includes(p)) providersUsed.push(p); });
  }

  const result: DiffEntry = {
    technical: narratives?.technical ?? fallbackTechnical(stats),
    casual: narratives?.casual ?? fallbackCasual(stats),
    hype: narratives?.hype ?? fallbackHype(stats),
    summary: statsDesc,
    filesChanged: stats.filesChanged,
    linesAdded: stats.linesAdded,
    linesRemoved: stats.linesRemoved,
    processedAt: new Date().toISOString(),
    aiPowered: narratives !== null,
    providersUsed,
  };

  const history = readData<DiffEntry[]>("diff_history", []);
  history.unshift(result);
  writeData("diff_history", history.slice(0, 50));

  res.json(result);
});

export default router;
