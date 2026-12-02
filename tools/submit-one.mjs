import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// 用法: node submit-one.mjs <payload.json>
const payloadPath = process.argv[2];
const payload = JSON.parse(readFileSync(payloadPath, 'utf8'));

const args = [
  process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
  'eduseed-student-submit',
  'runtime',
  '--',
  'submit-project',
  JSON.stringify(payload),
];

const r = spawnSync(process.env.COGSEED_NODE || 'node', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const stdout = (r.stdout || '').trim();
try {
  console.log(JSON.stringify(JSON.parse(stdout), null, 2));
} catch {
  console.log('--- 非 JSON 输出 ---');
  console.log(stdout.slice(0, 4000));
  console.log('--- stderr ---');
  console.log((r.stderr || '').slice(0, 2000));
}
