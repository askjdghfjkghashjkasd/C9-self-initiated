// 提交 C4C：拼装载荷 -> 调 run-skill 运行时 -> 轮询到任务终态
// 放在交付物目录之外，避免污染 deliverables 统计。
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const PROJECT = 'D:/.cogseed/userWorkSpace/我的所有任务/C4C-homework-solver';
const CHALLENGE_ID = 'ch-20260717031447-k82c4m';
const AAR_PATH = PROJECT + '/docs/AAR.md';

function run(command, payload) {
  const args = [
    process.env.COGSEED_PC_DIR + '/bin/run-skill.cjs',
    'eduseed-student-submit',
    'runtime',
    '--',
    command,
    JSON.stringify(payload),
  ];
  const r = spawnSync(process.env.COGSEED_NODE || 'node', args, { encoding: 'utf8' });
  const out = (r.stdout || '').trim();
  try {
    return JSON.parse(out);
  } catch {
    return { ok: false, raw: out.slice(0, 800), stderr: (r.stderr || '').slice(0, 800) };
  }
}

const aarText = readFileSync(AAR_PATH, 'utf8');

const selfEvaluationText = [
  '交付物完整：方案设计、homework-solver 入口（含 5 个实现模块）、output 三种格式产物、AI 日志与 AAR 齐备，',
  '38 条断言全部通过，真实样例 12 题解出 11 题，未覆盖题型显式标注而非编造。',
  '自评：求解质量上，自建递归下降求值器不用 eval、系数用有限差分提取、答案强制回代校验，鲁棒性优于只对样例；',
  '排版上输出可直接打印为 PDF 的 HTML 与 Markdown 双版本；',
  'AI 使用上把设计决策与写代码分离、每个 bug 先写复现再修再回归，日志可追溯；',
  '不足在于测试集全部自造，存在覆盖盲区（真实样例暴露的左括号缺陷即为证据），下轮补外部题目。',
].join('');

// 仓库地址由命令行传入：C4C 本不要求仓库，但平台把该字段列为必填
const REPO = process.argv[2] || 'N/A';

const payload = {
  challengeId: CHALLENGE_ID,
  projectTitle: 'C4C 作业自动求解与排版 - 确定性求解器',
  projectSummary:
    '确定性作业求解与排版工具：把 Markdown 作业文件解析为结构化题目，按题型分派到自建求解器' +
    '（四则运算、一元一次/二次方程、二元一次方程组、百分比、平均数），方程系数用有限差分提取、' +
    '每个答案强制回代校验，无法识别的题型显式标注为不支持而不是猜测；排版层输出可直接打印的 HTML ' +
    '与 Markdown 双版本并保留逐步过程。零第三方依赖，38 条断言全绿，真实样例 12 题解出 11 题。',
  githubRepoUrl: REPO,
  aarText,
  selfEvaluationText,
  isPublic: true,
  workdir: PROJECT,
  requiredDeliverables: '*方案设计*,*homework-solver*,*output*,*AI日志*',
};

console.log('--- AAR 字数:', aarText.length, ' 自评字数:', selfEvaluationText.length);

const submit = run('submit-project', payload);
console.log('--- SUBMIT ---');
console.log(JSON.stringify(submit, null, 2));

// 找到 taskId 后轮询到终态
const findTaskId = (o) =>
  o?.taskId || o?.task_id || o?.result?.taskId || o?.result?.task_id || o?.result?.task_id || null;
const taskId = findTaskId(submit);

if (taskId) {
  const deadline = Date.now() + 120000;
  let last = null;
  while (Date.now() < deadline) {
    const t = run('get-task', { taskId });
    last = t;
    const status = t?.task?.status || t?.status || t?.result?.status;
    console.log('--- POLL:', status, JSON.stringify(t).slice(0, 500));
    if (status === 'completed' || status === 'failed') break;
    spawnSync(process.env.COGSEED_NODE || 'node', ['-e', 'setTimeout(()=>{},3000)']);
  }
  console.log('--- FINAL ---');
  console.log(JSON.stringify(last, null, 2));
} else {
  console.log('--- 未拿到 taskId，提交未成功，无需轮询 ---');
}
