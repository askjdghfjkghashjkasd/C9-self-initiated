import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const payloadPath = process.argv[2];
const raw = fs.readFileSync(payloadPath, 'utf8');
const obj = JSON.parse(raw);
console.log('PAYLOAD_OK', Object.keys(obj).length, 'fields, aar', obj.aarText.length, 'chars');
const args = [
  process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
  'eduseed-student-submit',
  'runtime',
  '--',
  'submit-project',
  raw,
];
const r = spawnSync(process.env.COGSEED_NODE || 'node', args, { encoding: 'utf8' });
const out = (r.stdout || '').trim();
const err = (r.stderr || '').trim();
console.log('STATUS', r.status);
console.log('STDOUT', out.slice(0, 4000));
console.log('STDERR', err.slice(0, 1500));
try {
  const j = JSON.parse(out.split(/\r?\n/).filter((l) => l.trim().startsWith('{')).pop());
  console.log('JSON_OK', JSON.stringify(j).slice(0, 2000));
  if (j.task_id) fs.writeFileSync('../_c6a_task_id.txt', j.task_id, 'utf8');
} catch (e) {
  console.log('JSON_PARSE_FAIL', String(e).slice(0, 200));
}
