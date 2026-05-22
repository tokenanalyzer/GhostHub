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
      const body = await res.text().catch(() => "");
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
      const errMsg = status === 429 ? "rate_limited" : status === 400 || status === 403 ? "invalid_key" : "api_error";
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

// ─── Confidence scoring from SambaNova audit ──────────────────────────────────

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
