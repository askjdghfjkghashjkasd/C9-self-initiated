import { spawnSync } from "node:child_process";

const list = process.argv.slice(2);

for (const id of list) {
  const r = spawnSync(process.execPath, ["_tools/eduseed-call.mjs", "get-challenge", id], {
    cwd: process.cwd(), encoding: "utf8", maxBuffer: 20 * 1024 * 1024,
  });
  const out = (r.stdout || "").trim();
  let j;
  try { j = JSON.parse(out.slice(out.indexOf("{"))); } catch (e) { console.log("### " + id + " PARSE_FAIL"); continue; }
  const c = j.challenge || j;
  console.log("\n=== " + id + " | " + (c.title || "") + " | " + (c.status || "") + " | deadline " + (c.deadline || ""));
  for (const [k, v] of Object.entries(c)) {
    if (k === "title" || k === "status" || k === "deadline") continue;
    const s = typeof v === "string" ? v.replace(/\s+/g, " ") : JSON.stringify(v);
    console.log("[" + k + "] " + String(s).slice(0, 2200));
  }
}
