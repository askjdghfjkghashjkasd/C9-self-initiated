import fs from "node:fs";

const [inFile, repoUrl, outFile] = process.argv.slice(2);
if (!inFile || !repoUrl) {
  console.error("usage: node patch-repo.mjs <in.json> <repoUrl> [out.json]");
  process.exit(2);
}
const raw = fs.readFileSync(inFile, "utf8");
const obj = JSON.parse(raw);
const before = obj.githubRepoUrl;
obj.githubRepoUrl = repoUrl;
const out = outFile || inFile;
fs.writeFileSync(out, JSON.stringify(obj, null, 2), "utf8");
console.log(JSON.stringify({
  ok: true,
  out,
  before,
  after: obj.githubRepoUrl,
  challengeId: obj.challengeId,
  projectTitle: obj.projectTitle,
  aarChars: (obj.aarText || "").length,
  selfEvalChars: (obj.selfEvaluationText || "").length,
  hasSummary: Boolean(obj.projectSummary)
}, null, 2));
