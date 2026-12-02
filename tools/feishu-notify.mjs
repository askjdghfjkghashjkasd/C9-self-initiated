// 无 shell 引号问题的 notify 调用器
// 用法: node feishu-notify.mjs <text文件路径> [target]
// target: class_group | student_dm | teacher_dm
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const textFile = process.argv[2];
const target = process.argv[3] || 'class_group';
if (!textFile) {
  console.error('用法: node feishu-notify.mjs <text文件路径> [target]');
  process.exit(1);
}
const text = fs.readFileSync(textFile, 'utf8').trim();
if (!text) {
  console.error('text 为空');
  process.exit(1);
}

const payload = JSON.stringify({ target, text });
const r = spawnSync(process.env.COGSEED_NODE || 'node', [
  process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
  'eduseed-student-submit',
  'runtime',
  '--',
  'notify',
  payload,
], { encoding: 'utf8' });

const out = (r.stdout || '').trim();
try {
  console.log(JSON.stringify(JSON.parse(out), null, 2));
} catch {
  console.log('--- 非 JSON 输出 ---');
  console.log(out.slice(0, 2000));
  console.log('--- stderr ---');
  console.log((r.stderr || '').slice(0, 1000));
}
