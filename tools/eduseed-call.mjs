// 通用调用器：node eduseed-call.mjs <命令> '<JSON载荷>'
// 用 spawn 直接捕获 stdout/stderr，避免 PowerShell 把 stderr 当错误流截断输出。
import { spawnSync } from 'node:child_process';

const [command, payloadRaw] = process.argv.slice(2);
if (!command) {
  console.error('用法: node eduseed-call.mjs <命令> [JSON载荷]');
  process.exit(1);
}

const args = [
  process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
  'eduseed-student-submit',
  'runtime',
  '--',
  command,
  payloadRaw || '{}',
];

const r = spawnSync(process.env.COGSEED_NODE || 'node', args, { encoding: 'utf8' });
const stdout = (r.stdout || '').trim();

try {
  console.log(JSON.stringify(JSON.parse(stdout), null, 2));
} catch {
  console.log('--- 非 JSON 输出 ---');
  console.log(stdout.slice(0, 3000));
  console.log('--- stderr ---');
  console.log((r.stderr || '').slice(0, 1500));
}
