import fs from "node:fs";
import path from "node:path";

export function resetStore() {
  const dir = process.env.VERCEL ? "/tmp" : process.cwd();
  const file = path.join(dir, "db.json");
  try {
    fs.rmSync(file, { force: true });
  } catch {
    // nothing to delete on first run
  }
}
