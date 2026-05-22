import { Router, type IRouter } from "express";
import { SaveMemoryBody, DeleteMemoryParams } from "@workspace/api-zod";
import { readData, writeData } from "../lib/persistence.js";
import { randomUUID } from "crypto";

const router: IRouter = Router();

type MemoryType = "log" | "diff" | "patch" | "lock" | "preference";

interface MemoryItem {
  id: string;
  type: MemoryType;
  content: string;
  metadata: string | null;
  createdAt: string;
}

interface MemoryStore {
  items: MemoryItem[];
  preferredDiffTone?: string;
  lastStableMarker?: string;
}

router.get("/memory", (req, res) => {
  const store = readData<MemoryStore>("memory", { items: [] });
  res.json({
    items: store.items || [],
    preferredDiffTone: store.preferredDiffTone || null,
    lastStableMarker: store.lastStableMarker || null,
  });
});

router.post("/memory", (req, res) => {
  const parsed = SaveMemoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const { type, content, metadata } = parsed.data;
  const store = readData<MemoryStore>("memory", { items: [] });

  const item: MemoryItem = {
    id: randomUUID(),
    type: type as MemoryType,
    content,
    metadata: metadata || null,
    createdAt: new Date().toISOString(),
  };

  // Handle preferences specially — update the store-level preference
  if (type === "preference" && content.startsWith("diffTone:")) {
    store.preferredDiffTone = content.replace("diffTone:", "").trim();
  }

  store.items = [item, ...(store.items || [])].slice(0, 100);
  writeData("memory", store);

  res.json(item);
});

router.delete("/memory/:id", (req, res) => {
  const paramsParsed = DeleteMemoryParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { id } = paramsParsed.data;
  const store = readData<MemoryStore>("memory", { items: [] });
  const before = store.items?.length || 0;
  store.items = (store.items || []).filter((i) => i.id !== id);
  writeData("memory", store);

  res.json({ deleted: store.items.length < before, id });
});

export default router;
