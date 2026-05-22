import { Router, type IRouter } from "express";
import { NormalizeErrorBody } from "@workspace/api-zod";
import { readData, writeData } from "../lib/persistence.js";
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
}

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
  if (
    lower.includes("fatal") ||
    lower.includes("panic") ||
    lower.includes("out of memory") ||
    lower.includes("segfault")
  )
    return "critical";
  if (
    lower.includes("error") ||
    errorType === "ConnectionError" ||
    errorType === "MemoryError"
  )
    return "high";
  if (lower.includes("warn") || lower.includes("deprecated")) return "medium";
  return "low";
}

function extractAffectedFiles(log: string): string[] {
  const filePattern = /([a-zA-Z0-9_\-./]+\.(ts|tsx|js|jsx|py|go|rs|java|cpp|c|h|json|yaml|yml))/g;
  const matches = log.match(filePattern) || [];
  return [...new Set(matches)].slice(0, 5);
}

function generatePatchSuggestions(errorType: string, log: string): string[] {
  const suggestions: Record<string, string[]> = {
    SyntaxError: [
      "Check for missing closing brackets, braces, or parentheses",
      "Verify all string literals are properly terminated",
      "Ensure proper indentation and block structure",
    ],
    TypeError: [
      "Add null/undefined checks before accessing properties",
      "Verify the type of the value matches expected input",
      "Check for implicit type coercions that may be failing",
    ],
    ReferenceError: [
      "Ensure the variable is declared before use",
      "Check import paths and named exports are correct",
      "Verify the variable is in the correct scope",
    ],
    ModuleNotFoundError: [
      "Run package install to ensure dependencies are present",
      "Verify the module path is correct and the package name is exact",
      "Check if the package is listed in package.json dependencies",
    ],
    ConnectionError: [
      "Verify the target server is running and reachable",
      "Check environment variables for host/port configuration",
      "Implement retry logic with exponential backoff",
    ],
    FileNotFoundError: [
      "Verify the file path is correct relative to the working directory",
      "Check if the file exists and permissions are correct",
      "Ensure the file is being created before it is accessed",
    ],
    TimeoutError: [
      "Increase the timeout threshold if the operation is legitimately slow",
      "Add circuit breaker pattern to prevent cascading failures",
      "Check network latency and server response times",
    ],
    MemoryError: [
      "Profile memory usage to identify the leak source",
      "Implement pagination for large data sets",
      "Check for unreleased event listeners or circular references",
    ],
    NullReferenceError: [
      "Add optional chaining (?.) for nested property access",
      "Use nullish coalescing (??) to provide default values",
      "Add explicit null guards before operations",
    ],
    RuntimeError: [
      "Review the stack trace to identify the exact failure point",
      "Add error boundaries to contain the failure scope",
      "Check input validation at the entry point",
    ],
  };
  return suggestions[errorType] || suggestions["RuntimeError"];
}

router.post("/patch/normalize", (req, res) => {
  const parsed = NormalizeErrorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { rawLog, sessionId: inputSessionId } = parsed.data;
  const sessionId = inputSessionId || randomUUID();
  const errorType = detectErrorType(rawLog);
  const severity = detectSeverity(rawLog, errorType);
  const affectedFiles = extractAffectedFiles(rawLog);
  const patchSuggestions = generatePatchSuggestions(errorType, rawLog);

  // Normalize: strip ANSI codes, trim extra whitespace
  const normalized = rawLog
    .replace(/\x1B\[[0-9;]*m/g, "")
    .replace(/\r\n/g, "\n")
    .trim();

  const firstLine = normalized.split("\n")[0];
  const normalizedSummary =
    firstLine.length > 120 ? firstLine.substring(0, 120) + "…" : firstLine;

  const result: PatchSession = {
    sessionId,
    normalizedSummary,
    errorType,
    severity,
    likelyCause: `Detected as ${errorType} — most likely caused by ${
      affectedFiles.length > 0
        ? `an issue in ${affectedFiles[0]}`
        : "an unhandled runtime condition"
    }. Review the stack trace for exact call site.`,
    patchSuggestions,
    affectedFiles,
    confidence: Math.round((0.6 + Math.random() * 0.35) * 100) / 100,
    processedAt: new Date().toISOString(),
  };

  // Persist session to memory
  const sessions = readData<PatchSession[]>("patch_sessions", []);
  sessions.unshift(result);
  writeData("patch_sessions", sessions.slice(0, 50));

  res.json(result);
});

export default router;
