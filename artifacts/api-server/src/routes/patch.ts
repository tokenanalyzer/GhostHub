import { Router, type IRouter } from "express";
import { NormalizeErrorBody } from "@workspace/api-zod";
import { readData, writeData } from "../lib/persistence.js";
import { callGroq, callGemini, auditWithSambaNova } from "../lib/providers.js";
import { randomUUID } from "crypto";

const router: IRouter = Router();

interface PatchSession {
  sessionId: string;
  normalizedSummary: string;
  errorType: string;
  severity: "low" | "medium" | "high" | "critical";
  likelyCause: string;
  patchSuggestions: string[];
  affectedFiles: string[];
  confidence: number;
  processedAt: string;
  aiPowered: boolean;
  providersUsed: string[];
}

// ─── Local helpers (used as fallback when AI unavailable) ─────────────────────

function detectErrorType(log: string): string {
  const lower = log.toLowerCase();
  if (lower.includes("syntaxerror") || lower.includes("syntax error")) return "SyntaxError";
  if (lower.includes("typeerror") || lower.includes("type error")) return "TypeError";
  if (lower.includes("referenceerror")) return "ReferenceError";
  if (lower.includes("cannot find module") || lower.includes("module not found")) return "ModuleNotFoundError";
  if (lower.includes("econnrefused") || lower.includes("connection refused")) return "ConnectionError";
  if (lower.includes("enoent") || lower.includes("no such file")) return "FileNotFoundError";
  if (lower.includes("out of memory") || lower.includes("heap")) return "MemoryError";
  if (lower.includes("timeout") || lower.includes("etimedout")) return "TimeoutError";
  if (lower.includes("permission denied") || lower.includes("eacces")) return "PermissionError";
  if (lower.includes("null") || lower.includes("undefined")) return "NullReferenceError";
  return "RuntimeError";
}

function detectSeverity(log: string, errorType: string): "low" | "medium" | "high" | "critical" {
  const lower = log.toLowerCase();
  if (lower.includes("fatal") || lower.includes("panic") || lower.includes("out of memory") || lower.includes("segfault"))
    return "critical";
  if (lower.includes("error") || errorType === "ConnectionError" || errorType === "MemoryError")
    return "high";
  if (lower.includes("warn") || lower.includes("deprecated")) return "medium";
  return "low";
}

function extractAffectedFiles(log: string): string[] {
  const filePattern = /([a-zA-Z0-9_\-./]+\.(ts|tsx|js|jsx|py|go|rs|java|cpp|c|h|json|yaml|yml))/g;
  const matches = log.match(filePattern) || [];
  return [...new Set(matches)].slice(0, 5);
}

const FALLBACK_SUGGESTIONS: Record<string, string[]> = {
  SyntaxError: ["Check for missing closing brackets, braces, or parentheses", "Verify all string literals are properly terminated", "Ensure proper indentation and block structure"],
  TypeError: ["Add null/undefined checks before accessing properties", "Verify the type of the value matches expected input", "Check for implicit type coercions that may be failing"],
  ReferenceError: ["Ensure the variable is declared before use", "Check import paths and named exports are correct", "Verify the variable is in the correct scope"],
  ModuleNotFoundError: ["Run package install to ensure dependencies are present", "Verify the module path is correct and the package name is exact", "Check if the package is listed in package.json dependencies"],
  ConnectionError: ["Verify the target server is running and reachable", "Check environment variables for host/port configuration", "Implement retry logic with exponential backoff"],
  FileNotFoundError: ["Verify the file path is correct relative to the working directory", "Check if the file exists and permissions are correct", "Ensure the file is being created before it is accessed"],
  TimeoutError: ["Increase the timeout threshold if the operation is legitimately slow", "Add circuit breaker pattern to prevent cascading failures", "Check network latency and server response times"],
  MemoryError: ["Profile memory usage to identify the leak source", "Implement pagination for large data sets", "Check for unreleased event listeners or circular references"],
  NullReferenceError: ["Add optional chaining (?.) for nested property access", "Use nullish coalescing (??) to provide default values", "Add explicit null guards before operations"],
  RuntimeError: ["Review the stack trace to identify the exact failure point", "Add error boundaries to contain the failure scope", "Check input validation at the entry point"],
};

// ─── AI-powered analysis ──────────────────────────────────────────────────────

interface AIAnalysis {
  normalizedSummary: string;
  errorType: string;
  severity: "low" | "medium" | "high" | "critical";
  likelyCause: string;
  patchSuggestions: string[];
}

function parseAIAnalysis(text: string, fallbackErrorType: string): AIAnalysis | null {
  try {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/\{[\s\S]*"patchSuggestions"[\s\S]*\}/);
    const raw = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : text;
    const parsed = JSON.parse(raw.trim()) as Partial<AIAnalysis>;
    if (parsed.normalizedSummary && parsed.likelyCause && Array.isArray(parsed.patchSuggestions)) {
      return {
        normalizedSummary: String(parsed.normalizedSummary),
        errorType: String(parsed.errorType || fallbackErrorType),
        severity: (["low", "medium", "high", "critical"].includes(parsed.severity as string)
          ? parsed.severity
          : "high") as "low" | "medium" | "high" | "critical",
        likelyCause: String(parsed.likelyCause),
        patchSuggestions: (parsed.patchSuggestions as unknown[]).map(String).slice(0, 5),
      };
    }
  } catch {
    // fall through
  }
  return null;
}

async function runAIPatchAnalysis(
  rawLog: string,
  normalizedLog: string,
  fallbackErrorType: string,
): Promise<{ analysis: AIAnalysis | null; providersUsed: string[] }> {
  const providersUsed: string[] = [];

  const systemPrompt = `You are a senior software engineer specializing in debugging and error analysis. 
Analyze the provided error log and return a JSON object with these exact fields:
{
  "normalizedSummary": "one clear sentence describing what went wrong",
  "errorType": "the specific error class name",
  "severity": "low|medium|high|critical",
  "likelyCause": "2-3 sentences explaining the root cause",
  "patchSuggestions": ["actionable fix 1", "actionable fix 2", "actionable fix 3"]
}
Return ONLY the JSON object, no markdown, no explanation.`;

  const userPrompt = `Analyze this error log:\n\n${normalizedLog.substring(0, 3000)}`;

  // Step 1: Groq for fast first-pass isolation
  const groqResult = await callGroq(systemPrompt, userPrompt);
  if (groqResult.success && groqResult.text) {
    providersUsed.push("Groq");
    const parsed = parseAIAnalysis(groqResult.text, fallbackErrorType);
    if (parsed) {
      // Step 2: If Groq gave a valid result, still use Gemini for deeper reasoning
      const geminiSystem = `You are a principal engineer reviewing a junior engineer's bug analysis. 
Improve this analysis with deeper reasoning. Return ONLY a JSON object with the same structure:
{
  "normalizedSummary": "refined one-sentence summary",
  "errorType": "error class name",
  "severity": "low|medium|high|critical",
  "likelyCause": "precise root cause explanation",
  "patchSuggestions": ["specific actionable fix 1", "specific actionable fix 2", "specific actionable fix 3"]
}`;
      const geminiUserPrompt = `Original error:\n${normalizedLog.substring(0, 1500)}\n\nInitial analysis:\n${JSON.stringify(parsed)}`;
      const geminiResult = await callGemini(geminiSystem, geminiUserPrompt);
      if (geminiResult.success && geminiResult.text) {
        providersUsed.push("Gemini");
        const refinedParsed = parseAIAnalysis(geminiResult.text, fallbackErrorType);
        if (refinedParsed) return { analysis: refinedParsed, providersUsed };
      }
      // Gemini failed — use Groq result
      return { analysis: parsed, providersUsed };
    }
  }

  // Groq failed or returned unparseable result — try Gemini directly
  const geminiResult = await callGemini(systemPrompt, userPrompt);
  if (geminiResult.success && geminiResult.text) {
    providersUsed.push("Gemini");
    const parsed = parseAIAnalysis(geminiResult.text, fallbackErrorType);
    if (parsed) return { analysis: parsed, providersUsed };
  }

  // Both failed
  return { analysis: null, providersUsed };
}

// ─── Route ────────────────────────────────────────────────────────────────────

router.post("/patch/normalize", async (req, res) => {
  const parsed = NormalizeErrorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { rawLog, sessionId: inputSessionId } = parsed.data;
  const sessionId = inputSessionId || randomUUID();

  // Always normalize first (strip ANSI, trim)
  const normalizedLog = rawLog
    .replace(/\x1B\[[0-9;]*m/g, "")
    .replace(/\r\n/g, "\n")
    .trim();

  const fallbackErrorType = detectErrorType(rawLog);
  const fallbackSeverity = detectSeverity(rawLog, fallbackErrorType);
  const affectedFiles = extractAffectedFiles(rawLog);

  // Try AI analysis
  const { analysis, providersUsed } = await runAIPatchAnalysis(rawLog, normalizedLog, fallbackErrorType);

  let result: PatchSession;

  if (analysis) {
    // Audit with SambaNova for confidence scoring
    const auditText = `${analysis.normalizedSummary}\n${analysis.likelyCause}\n${analysis.patchSuggestions.join("\n")}`;
    const { confidence, used } = await auditWithSambaNova(auditText);
    if (used) providersUsed.push("SambaNova");

    result = {
      sessionId,
      normalizedSummary: analysis.normalizedSummary,
      errorType: analysis.errorType,
      severity: analysis.severity,
      likelyCause: analysis.likelyCause,
      patchSuggestions: analysis.patchSuggestions,
      affectedFiles,
      confidence,
      processedAt: new Date().toISOString(),
      aiPowered: true,
      providersUsed,
    };
  } else {
    // Fallback to local analysis
    const firstLine = normalizedLog.split("\n")[0];
    const normalizedSummary = firstLine.length > 120 ? firstLine.substring(0, 120) + "…" : firstLine;
    result = {
      sessionId,
      normalizedSummary,
      errorType: fallbackErrorType,
      severity: fallbackSeverity,
      likelyCause: `Detected as ${fallbackErrorType} — most likely caused by ${affectedFiles.length > 0 ? `an issue in ${affectedFiles[0]}` : "an unhandled runtime condition"}. Review the stack trace for the exact call site.`,
      patchSuggestions: FALLBACK_SUGGESTIONS[fallbackErrorType] || FALLBACK_SUGGESTIONS["RuntimeError"],
      affectedFiles,
      confidence: 0.55,
      processedAt: new Date().toISOString(),
      aiPowered: false,
      providersUsed: [],
    };
  }

  const sessions = readData<PatchSession[]>("patch_sessions", []);
  sessions.unshift(result);
  writeData("patch_sessions", sessions.slice(0, 50));

  res.json(result);
});

export default router;
