import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const [payloadPath, command] = process.argv.slice(2);
const raw = fs.readFileSync(payloadPath, 'utf8');
const args = [
  process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
  'eduseed-student-submit',
  'runtime',
  '--',
  command,
  raw,
];
const r = spawnSync(process.env.COGSEED_NODE || 'node', args, { encoding: 'utf8' });
const out = (r.stdout || '').trim();
console.log('STATUS', r.status);
console.log('LEN', out.length);
console.log(out.slice(0, 6000));
const err = (r.stderr || '').trim();
if (err) console.log('STDERR', err.slice(0, 800));
