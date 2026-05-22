import { Router, type IRouter } from "express";
import { ProcessDiffBody } from "@workspace/api-zod";
import { writeData, readData } from "../lib/persistence.js";
import { callGemini, callGroq } from "../lib/providers.js";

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

// ─── Diff stats parsing ───────────────────────────────────────────────────────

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

// ─── Fallback local generators ────────────────────────────────────────────────

function fallbackTechnical(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved, fileNames } = stats;
  const fileList = fileNames.length > 0 ? fileNames.slice(0, 3).join(", ") : "multiple files";
  return `Modified ${filesChanged} file${filesChanged !== 1 ? "s" : ""} (${fileList}${fileNames.length > 3 ? `, +${fileNames.length - 3} more` : ""}). Net delta: +${linesAdded}/-${linesRemoved} lines. Changes introduce structural modifications requiring integration review. Downstream consumers of affected interfaces should validate compatibility.`;
}

function fallbackCasual(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded, linesRemoved } = stats;
  const netChange = linesAdded - linesRemoved;
  const direction = netChange > 0 ? "added some new stuff" : netChange < 0 ? "trimmed things down" : "refactored";
  return `Touched ${filesChanged} file${filesChanged !== 1 ? "s" : ""} and ${direction} — ${linesAdded} lines in, ${linesRemoved} out. Pretty straightforward update. Worth a smoke test on the affected areas before shipping.`;
}

function fallbackHype(stats: ReturnType<typeof parseDiffStats>): string {
  const { filesChanged, linesAdded } = stats;
  return `SHIPPED. ${filesChanged} file${filesChanged !== 1 ? "s" : ""} changed. ${linesAdded} lines of pure signal. This diff moves the needle — cleaner architecture, tighter execution, less noise. The codebase is measurably better. Ship it.`;
}

// ─── AI-powered narrative generation ─────────────────────────────────────────

interface AINarratives {
  technical: string;
  casual: string;
  hype: string;
}

function parseNarratives(text: string): AINarratives | null {
  try {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/\{[\s\S]*"technical"[\s\S]*"casual"[\s\S]*"hype"[\s\S]*\}/);
    const raw = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : text;
    const parsed = JSON.parse(raw.trim()) as Partial<AINarratives>;
    if (parsed.technical && parsed.casual && parsed.hype) {
      return {
        technical: String(parsed.technical),
        casual: String(parsed.casual),
        hype: String(parsed.hype),
      };
    }
  } catch {
    // fall through
  }
  return null;
}

async function generateAINarratives(
  diffText: string,
  stats: ReturnType<typeof parseDiffStats>,
): Promise<{ narratives: AINarratives | null; providersUsed: string[] }> {
  const providersUsed: string[] = [];

  const fileList = stats.fileNames.slice(0, 5).join(", ") || "multiple files";
  const statsDesc = `${stats.filesChanged} files changed, +${stats.linesAdded}/-${stats.linesRemoved} lines (${fileList})`;

  const systemPrompt = `You are a developer communication expert who writes three versions of the same code change for different audiences. 
Return ONLY a JSON object with exactly these three keys:
{
  "technical": "2-3 precise sentences for senior engineers — focus on what changed architecturally, interface impacts, and integration notes. No hype, just facts.",
  "casual": "2-3 conversational sentences for teammates in a team chat — friendly, clear, direct. Mention what changed and if anything needs attention.",
  "hype": "2-4 punchy sentences for a public launch announcement or Twitter — confident, energetic, forward-looking. Not cringe. No emojis."
}
Return ONLY the JSON object.`;

  const userPrompt = `Diff stats: ${statsDesc}\n\nGit diff (truncated to 2000 chars):\n${diffText.substring(0, 2000)}`;

  // Primary: Gemini for main generation (best at nuanced writing)
  const geminiResult = await callGemini(systemPrompt, userPrompt);
  if (geminiResult.success && geminiResult.text) {
    providersUsed.push("Gemini");
    const parsed = parseNarratives(geminiResult.text);
    if (parsed) return { narratives: parsed, providersUsed };
  }

  // Fallback: Groq (fast, good enough for narrative)
  const groqResult = await callGroq(systemPrompt, userPrompt);
  if (groqResult.success && groqResult.text) {
    providersUsed.push("Groq");
    const parsed = parseNarratives(groqResult.text);
    if (parsed) return { narratives: parsed, providersUsed };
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

  const { diffText } = parsed.data;
  const stats = parseDiffStats(diffText);

  const { narratives, providersUsed } = await generateAINarratives(diffText, stats);

  const result: DiffEntry = {
    technical: narratives?.technical ?? fallbackTechnical(stats),
    casual: narratives?.casual ?? fallbackCasual(stats),
    hype: narratives?.hype ?? fallbackHype(stats),
    summary: `${stats.filesChanged} file${stats.filesChanged !== 1 ? "s" : ""} changed, +${stats.linesAdded}/-${stats.linesRemoved} lines`,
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
