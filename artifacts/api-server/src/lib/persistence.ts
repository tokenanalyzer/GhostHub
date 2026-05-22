import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function dataPath(name: string): string {
  return path.join(DATA_DIR, `${name}.json`);
}

export function readData<T>(name: string, defaultValue: T): T {
  const fp = dataPath(name);
  try {
    if (!fs.existsSync(fp)) return defaultValue;
    return JSON.parse(fs.readFileSync(fp, "utf-8")) as T;
  } catch {
    return defaultValue;
  }
}

export function writeData<T>(name: string, data: T): void {
  fs.writeFileSync(dataPath(name), JSON.stringify(data, null, 2), "utf-8");
}
