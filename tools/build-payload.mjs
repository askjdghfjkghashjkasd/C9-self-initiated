import { readFileSync, writeFileSync } from 'node:fs';

// 用法: node build-payload.mjs <root> <challengeId> <projectTitle> <projectSummaryFile> <repo> <out>
const [root, challengeId, projectTitle, summaryFile, repo, out] = process.argv.slice(2);

const aar = readFileSync(`${root}/AAR.md`, 'utf8');
const selfEvaluationText = readFileSync(summaryFile, 'utf8');
const projectSummary = readFileSync(`${root}/项目简介.txt`, 'utf8').trim();

const payload = {
  challengeId,
  projectTitle,
  projectSummary,
  githubRepoUrl: repo,
  aarText: aar,
  selfEvaluationText,
};

writeFileSync(out, JSON.stringify(payload));
console.log('aar', aar.length, 'selfEval', selfEvaluationText.length, 'summary', projectSummary.length);
