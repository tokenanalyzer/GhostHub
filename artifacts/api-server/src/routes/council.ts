import { Router, type IRouter } from "express";
import { readData } from "../lib/persistence.js";
import { callGroq, callGemini, callSambaNova } from "../lib/providers.js";

const router: IRouter = Router();

interface ApiKeyStore {
  gemini?: string;
  groq?: string;
  sambanova?: string;
}

type ProviderStatus = "healthy" | "degraded" | "rate-limited" | "offline" | "unconfigured";

interface MemberResult {
  name: string;
  provider: string;
  status: ProviderStatus;
  latencyMs: number | null;
  lastChecked: string;
}

async function checkGroq(hasKey: boolean): Promise<{ status: ProviderStatus; latencyMs: number | null }> {
  if (!hasKey) return { status: "unconfigured", latencyMs: null };
  const start = Date.now();
  const result = await callGroq("You are a health check assistant.", "Reply with the word OK only.", "llama-3.1-8b-instant");
  const latencyMs = Date.now() - start;
  if (!result.success) {
    if (result.error === "rate_limited") return { status: "rate-limited", latencyMs: null };
    if (result.error === "invalid_key") return { status: "offline", latencyMs: null };
    return { status: "degraded", latencyMs: null };
  }
  return { status: "healthy", latencyMs };
}

async function checkGemini(hasKey: boolean): Promise<{ status: ProviderStatus; latencyMs: number | null }> {
  if (!hasKey) return { status: "unconfigured", latencyMs: null };
  const start = Date.now();
  const result = await callGemini("You are a health check assistant.", "Reply with the word OK only.", "gemini-2.0-flash");
  const latencyMs = Date.now() - start;
  if (!result.success) {
    if (result.error === "rate_limited") return { status: "rate-limited", latencyMs: null };
    if (result.error === "invalid_key") return { status: "offline", latencyMs: null };
    return { status: "degraded", latencyMs: null };
  }
  return { status: "healthy", latencyMs };
}

async function checkSambaNova(hasKey: boolean): Promise<{ status: ProviderStatus; latencyMs: number | null }> {
  if (!hasKey) return { status: "unconfigured", latencyMs: null };
  const start = Date.now();
  const result = await callSambaNova("You are a health check assistant.", "Reply with the word OK only.");
  const latencyMs = Date.now() - start;
  if (!result.success) {
    if (result.error === "rate_limited") return { status: "rate-limited", latencyMs: null };
    if (result.error === "invalid_key") return { status: "offline", latencyMs: null };
    return { status: "degraded", latencyMs: null };
  }
  return { status: "healthy", latencyMs };
}

router.get("/council/health", async (req, res) => {
  const keys = readData<ApiKeyStore>("api_keys", {});
  const now = new Date().toISOString();

  // Run all health checks in parallel
  const [groqCheck, geminiCheck, sambanovaCheck] = await Promise.all([
    checkGroq(!!keys.groq),
    checkGemini(!!keys.gemini),
    checkSambaNova(!!keys.sambanova),
  ]);

  const members: MemberResult[] = [
    { name: "Groq", provider: "groq", ...groqCheck, lastChecked: now },
    { name: "Gemini", provider: "gemini", ...geminiCheck, lastChecked: now },
    { name: "SambaNova", provider: "sambanova", ...sambanovaCheck, lastChecked: now },
  ];

  const configured = members.filter((m) => m.status !== "unconfigured");
  const healthy = configured.filter((m) => m.status === "healthy");

  const overallStatus =
    configured.length === 0
      ? "offline"
      : healthy.length === configured.length
        ? "healthy"
        : "degraded";

  res.json({ members, overallStatus, checkedAt: now });
});

export default router;
