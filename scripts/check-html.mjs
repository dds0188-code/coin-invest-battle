import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "public/index.html"), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length === 0) throw new Error("No inline application script found.");
for (const [index, match] of scripts.entries()) {
  try { new Function(match[1]); }
  catch (error) { throw new Error("Inline script " + (index + 1) + " has a syntax error: " + error.message); }
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error("Duplicate HTML ids: " + [...new Set(duplicates)].join(", "));
console.log("UI syntax OK: " + scripts.length + " script block(s), " + ids.length + " unique element IDs.");
