import { spawnSync } from 'node:child_process';
const [cmd, json] = process.argv.slice(2);
const r = spawnSync(process.env.COGSEED_NODE || 'node', [process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs', 'eduseed-student-submit', 'runtime', '--', cmd, json || '{}'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const out = (r.stdout || '').trim();
const line = out.split(/\r?\n/).filter(l => l.trim().startsWith('{')).pop() || out.slice(-2000);
console.log(line.slice(0, 3000));
if (r.status !== 0) console.log('EXIT', r.status, (r.stderr || '').slice(-500));
