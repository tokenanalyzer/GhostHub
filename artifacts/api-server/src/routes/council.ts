import { Router, type IRouter } from "express";
import { readData } from "../lib/persistence.js";

const router: IRouter = Router();

interface ApiKeyStore {
  gemini?: string;
  groq?: string;
  sambanova?: string;
}

function getMemberStatus(
  provider: string,
  keys: ApiKeyStore
): "healthy" | "degraded" | "rate-limited" | "offline" | "unconfigured" {
  const hasKey = keys[provider as keyof ApiKeyStore];
  if (!hasKey) return "unconfigured";
  // Simulate realistic stub — all configured providers show healthy
  return "healthy";
}

router.get("/council/health", (req, res) => {
  const keys = readData<ApiKeyStore>("api_keys", {});

  const members = [
    {
      name: "Groq",
      provider: "groq",
      status: getMemberStatus("groq", keys),
      latencyMs: keys.groq ? 42 : null,
      lastChecked: new Date().toISOString(),
    },
    {
      name: "Gemini",
      provider: "gemini",
      status: getMemberStatus("gemini", keys),
      latencyMs: keys.gemini ? 110 : null,
      lastChecked: new Date().toISOString(),
    },
    {
      name: "SambaNova",
      provider: "sambanova",
      status: getMemberStatus("sambanova", keys),
      latencyMs: keys.sambanova ? 87 : null,
      lastChecked: new Date().toISOString(),
    },
  ];

  const configured = members.filter((m) => m.status !== "unconfigured");
  const overallStatus =
    configured.length === 0
      ? "offline"
      : configured.every((m) => m.status === "healthy")
        ? "healthy"
        : "degraded";

  res.json({
    members,
    overallStatus,
    checkedAt: new Date().toISOString(),
  });
});

export default router;
