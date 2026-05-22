import { Router, type IRouter } from "express";
import { SetApiKeyBody, SetApiKeyParams, ClearApiKeyParams } from "@workspace/api-zod";
import { readData, writeData } from "../lib/persistence.js";

const router: IRouter = Router();

type Provider = "gemini" | "groq" | "sambanova";
const VALID_PROVIDERS: Provider[] = ["gemini", "groq", "sambanova"];

interface ApiKeyStore {
  gemini?: string;
  groq?: string;
  sambanova?: string;
}

router.get("/settings/keys", (req, res) => {
  const keys = readData<ApiKeyStore>("api_keys", {});
  res.json({
    gemini: !!keys.gemini,
    groq: !!keys.groq,
    sambanova: !!keys.sambanova,
  });
});

router.put("/settings/keys/:provider", (req, res) => {
  const paramsParsed = SetApiKeyParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid provider" });
    return;
  }

  const bodyParsed = SetApiKeyBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const provider = paramsParsed.data.provider as Provider;
  if (!VALID_PROVIDERS.includes(provider)) {
    res.status(400).json({ error: "Invalid provider" });
    return;
  }

  const keys = readData<ApiKeyStore>("api_keys", {});
  keys[provider] = bodyParsed.data.key;
  writeData("api_keys", keys);

  res.json({
    gemini: !!keys.gemini,
    groq: !!keys.groq,
    sambanova: !!keys.sambanova,
  });
});

router.delete("/settings/keys/:provider", (req, res) => {
  const paramsParsed = ClearApiKeyParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid provider" });
    return;
  }

  const provider = paramsParsed.data.provider as Provider;
  if (!VALID_PROVIDERS.includes(provider)) {
    res.status(400).json({ error: "Invalid provider" });
    return;
  }

  const keys = readData<ApiKeyStore>("api_keys", {});
  delete keys[provider];
  writeData("api_keys", keys);

  res.json({
    gemini: !!keys.gemini,
    groq: !!keys.groq,
    sambanova: !!keys.sambanova,
  });
});

export default router;
