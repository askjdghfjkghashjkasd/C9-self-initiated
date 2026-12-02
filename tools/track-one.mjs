import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const payload = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const r = spawnSync(process.env.COGSEED_NODE || 'node', [process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs', 'eduseed-student-submit', 'runtime', '--', 'submit-and-track', JSON.stringify(payload)], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const out = (r.stdout || '').trim();
const lines = out.split('\n').filter(l => l.trim().startsWith('{'));
console.log(lines.length ? lines[lines.length - 1] : out.slice(-3000));
if (r.stderr) console.log('ERR:', (r.stderr || '').slice(-1000));
