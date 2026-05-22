import { readData } from "./persistence.js";

interface ApiKeyStore {
  gemini?: string;
  groq?: string;
  sambanova?: string;
}

export interface ProviderResult {
  text: string;
  provider: string;
  success: boolean;
  error?: string;
}

function getKeys(): ApiKeyStore {
  return readData<ApiKeyStore>("api_keys", {});
}

// ─── Groq ─────────────────────────────────────────────────────────────────────

export async function callGroq(
  systemPrompt: string,
  userPrompt: string,
  model = "llama-3.3-70b-versatile"
): Promise<ProviderResult> {
  const keys = getKeys();
  if (!keys.groq) return { text: "", provider: "groq", success: false, error: "no_key" };

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${keys.groq}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      const status = res.status;
      const errMsg = status === 429 ? "rate_limited" : status === 401 ? "invalid_key" : "api_error";
      return { text: "", provider: "groq", success: false, error: errMsg };
    }

    const json = await res.json() as { choices: Array<{ message: { content: string } }> };
    return { text: json.choices[0]?.message?.content ?? "", provider: "groq", success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { text: "", provider: "groq", success: false, error: msg.includes("timeout") ? "timeout" : "network_error" };
  }
}

// ─── Gemini ───────────────────────────────────────────────────────────────────

export async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  model = "gemini-2.0-flash"
): Promise<ProviderResult> {
  const keys = getKeys();
  if (!keys.gemini) return { text: "", provider: "gemini", success: false, error: "no_key" };

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${keys.gemini}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1500 },
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!res.ok) {
      const status = res.status;
      const errMsg = status === 429 ? "rate_limited" : (status === 400 || status === 403) ? "invalid_key" : "api_error";
      return { text: "", provider: "gemini", success: false, error: errMsg };
    }

    const json = await res.json() as { candidates: Array<{ content: { parts: Array<{ text: string }> } }> };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return { text, provider: "gemini", success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { text: "", provider: "gemini", success: false, error: msg.includes("timeout") ? "timeout" : "network_error" };
  }
}

// ─── SambaNova ────────────────────────────────────────────────────────────────

export async function callSambaNova(
  systemPrompt: string,
  userPrompt: string,
  model = "Meta-Llama-3.3-70B-Instruct"
): Promise<ProviderResult> {
  const keys = getKeys();
  if (!keys.sambanova) return { text: "", provider: "sambanova", success: false, error: "no_key" };

  try {
    const res = await fetch("https://api.sambanova.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${keys.sambanova}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 512,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!res.ok) {
      const status = res.status;
      const errMsg = status === 429 ? "rate_limited" : status === 401 ? "invalid_key" : "api_error";
      return { text: "", provider: "sambanova", success: false, error: errMsg };
    }

    const json = await res.json() as { choices: Array<{ message: { content: string } }> };
    return { text: json.choices[0]?.message?.content ?? "", provider: "sambanova", success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { text: "", provider: "sambanova", success: false, error: msg.includes("timeout") ? "timeout" : "network_error" };
  }
}

// ─── SambaNova confidence audit ───────────────────────────────────────────────

export async function auditWithSambaNova(analysisText: string): Promise<{ confidence: number; used: boolean }> {
  const prompt = `You are a code analysis auditor. Rate the confidence of the following analysis on a scale from 0.0 to 1.0, where 1.0 means highly confident and actionable. Reply with ONLY a JSON object in this format: {"confidence": 0.85, "reasoning": "one sentence"}

Analysis to audit:
${analysisText.substring(0, 800)}`;

  const result = await callSambaNova("You are a precise confidence scoring auditor.", prompt);
  if (!result.success) return { confidence: 0.75, used: false };

  try {
    const jsonMatch = result.text.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]) as { confidence?: number };
      const score = typeof parsed.confidence === "number" ? Math.min(1, Math.max(0, parsed.confidence)) : 0.75;
      return { confidence: score, used: true };
    }
  } catch {
    // ignore parse errors
  }
  return { confidence: 0.75, used: false };
}

// ─── OpenClaw — internal Gemini-only multi-step orchestration ─────────────────
// OpenClaw is NOT a separate provider. It is a reasoning mode that chains
// multiple Gemini calls for deeper analysis. No extra API key required.

export interface OpenClawPatchResult {
  normalizedSummary: string;
  errorType: string;
  severity: "low" | "medium" | "high" | "critical";
  likelyCause: string;
  patchSuggestions: string[];
  confidence: number;
  success: boolean;
}

export async function openClawPatch(normalizedLog: string): Promise<OpenClawPatchResult | null> {
  const keys = getKeys();
  if (!keys.gemini) return null;

  // Step 1: Classify and isolate
  const step1System = `You are a diagnostic engineer. Your job is to classify an error log.
Return ONLY JSON: {"errorType": "string", "severity": "low|medium|high|critical", "keySignals": ["signal1", "signal2"]}`;
  const step1Result = await callGemini(step1System, `Classify this error:\n${normalizedLog.substring(0, 2000)}`);
  if (!step1Result.success) return null;

  let classification: { errorType?: string; severity?: string; keySignals?: string[] } = {};
  try {
    const m = step1Result.text.match(/\{[\s\S]*?\}/);
    if (m) classification = JSON.parse(m[0]);
  } catch { /* continue */ }

  // Step 2: Deep reasoning using classification
  const step2System = `You are a principal engineer specializing in debugging. Given an error classification and raw log, produce a root cause analysis and repair plan.
Return ONLY JSON: {
  "normalizedSummary": "one clear sentence",
  "likelyCause": "2-3 sentences of root cause analysis",
  "patchSuggestions": ["fix 1", "fix 2", "fix 3", "fix 4"]
}`;
  const step2Prompt = `Error type: ${classification.errorType || "unknown"}
Severity: ${classification.severity || "high"}
Key signals: ${(classification.keySignals || []).join(", ")}

Raw log:
${normalizedLog.substring(0, 2500)}`;

  const step2Result = await callGemini(step2System, step2Prompt);
  if (!step2Result.success) return null;

  try {
    const m = step2Result.text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    const parsed = JSON.parse(m[0]) as {
      normalizedSummary?: string;
      likelyCause?: string;
      patchSuggestions?: unknown[];
    };

    return {
      normalizedSummary: String(parsed.normalizedSummary || ""),
      errorType: String(classification.errorType || "RuntimeError"),
      severity: (["low", "medium", "high", "critical"].includes(classification.severity as string)
        ? classification.severity
        : "high") as "low" | "medium" | "high" | "critical",
      likelyCause: String(parsed.likelyCause || ""),
      patchSuggestions: Array.isArray(parsed.patchSuggestions)
        ? parsed.patchSuggestions.map(String).slice(0, 5)
        : [],
      confidence: 0.88,
      success: true,
    };
  } catch {
    return null;
  }
}

export interface OpenClawDiffResult {
  technical: string;
  casual: string;
  hype: string;
  success: boolean;
}

export async function openClawDiff(diffText: string, statsDesc: string): Promise<OpenClawDiffResult | null> {
  const keys = getKeys();
  if (!keys.gemini) return null;

  // Step 1: Extract semantic intent
  const step1System = `You are a code reviewer. Summarize the semantic intent of this diff in 2 sentences. Be technical and precise. Return only plain text.`;
  const step1Result = await callGemini(step1System, `Diff stats: ${statsDesc}\n\n${diffText.substring(0, 2000)}`);
  const intent = step1Result.success ? step1Result.text.trim() : "Code changes made.";

  // Step 2: Generate all three voices in one pass using the semantic intent
  const step2System = `You are a developer communications expert. Given the semantic intent of a code change, write three versions for different audiences.
Return ONLY JSON:
{
  "technical": "2-3 precise sentences for senior engineers covering architecture impact and integration notes",
  "casual": "2-3 friendly sentences for teammates in chat — what changed, what to watch",
  "hype": "2-4 punchy confident sentences for a public update — no emojis, no cringe, sharp energy"
}`;
  const step2Result = await callGemini(step2System,
    `Semantic intent: ${intent}\n\nDiff stats: ${statsDesc}`
  );

  if (!step2Result.success) return null;

  try {
    const m = step2Result.text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    const parsed = JSON.parse(m[0]) as { technical?: string; casual?: string; hype?: string };
    if (!parsed.technical || !parsed.casual || !parsed.hype) return null;
    return { technical: parsed.technical, casual: parsed.casual, hype: parsed.hype, success: true };
  } catch {
    return null;
  }
}
