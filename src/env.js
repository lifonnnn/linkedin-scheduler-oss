import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function normalizeValue(rawValue) {
  const value = rawValue.trim();
  if (!value) return "";

  const quotedWithSingle = value.startsWith("'") && value.endsWith("'");
  const quotedWithDouble = value.startsWith('"') && value.endsWith('"');
  if (quotedWithSingle || quotedWithDouble) {
    return value.slice(1, -1);
  }

  return value;
}

export function loadEnvFile(filePath = ".env") {
  const resolvedPath = resolve(filePath);
  if (!existsSync(resolvedPath)) return;

  const lines = readFileSync(resolvedPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const equalsIndex = line.indexOf("=");
    if (equalsIndex === -1) continue;

    const key = line.slice(0, equalsIndex).trim();
    if (!key || process.env[key] !== undefined) continue;

    const rawValue = line.slice(equalsIndex + 1);
    process.env[key] = normalizeValue(rawValue);
  }
}
