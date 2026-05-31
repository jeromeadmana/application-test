import fs from "node:fs";
import path from "node:path";

export function resetStore() {
  const file = path.join(process.cwd(), "db.json");
  try {
    fs.rmSync(file, { force: true });
  } catch {
    // nothing to delete on first run
  }
}
