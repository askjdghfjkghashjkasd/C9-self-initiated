// 提交 C4A：预检 -> 提交 -> 轮询终态
// 路径与中文全部在 JS 内构造，避免 PowerShell 参数编码问题。
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const PROJECT = 'D:/.cogseed/userWorkSpace/我的所有任务/C4A-skill-evaluator';
const CHALLENGE_ID = 'ch-20260717031432-5jvqje';
const REQUIREMENTS = '*方案设计*,*skill-evaluator*,*评审报告*,*AI日志*';
const REPO = process.argv[2] || 'https://github.com/askjdghfjkghashjkasd/123';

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
    return { ok: false, raw: out.slice(0, 1500), stderr: (r.stderr || '').slice(0, 800) };
  }
}

const prepare = run('prepare-submission', {
  workdir: PROJECT,
  requiredDeliverables: REQUIREMENTS,
  projectTitle: 'C4A 技能评测器 - 确定性 rubric 评分器',
});
console.log('--- PREPARE ---');
console.log(JSON.stringify(prepare, null, 2));

if (!prepare?.deliverables?.ok || (prepare.deliverables.missing || []).length > 0) {
  console.log('--- 交付物不全，停止提交 ---');
  process.exit(0);
}

const aarText = readFileSync(PROJECT + '/docs/AAR.md', 'utf8');
const selfEvaluationText = [
  '交付物完整：方案设计、skill-evaluator 技能包（SKILL.md + 可执行 run.js）、评审报告（JSON + Markdown 双份）、AI 日志与 AAR 齐备。',
  '自评：',
  '评审器质量上，采用确定性 rubric 打分而非让模型自由发挥，同一输入结果可复现，误判可通过信号清单定位到具体维度；',
  '技术实现上，零第三方依赖，源码按 inventory（清点）/ signals（信号提取）/ rubric（评分表）/ score（合成）/ report（渲染）分层，',
  '测试用固定夹具覆盖正常、缺失、空技能等边界；',
  'AI 使用上把「设计评分维度」与「编写打分逻辑」分开，日志保留决策与被否掉的方案；',
  '不足在于信号提取基于词面与结构特征，对语义质量判断有限，已在 AAR 中写明改进方向（引入样例对照与人工复核队列）。',
].join('');

const submit = run('submit-project', {
  challengeId: CHALLENGE_ID,
  projectTitle: 'C4A 技能评测器 - 确定性 rubric 评分器',
  projectSummary:
    '对「技能（skill）」做自动评审的评测器：清点技能目录结构与文件、提取结构与内容信号' +
    '（是否有触发条件、输入输出说明、示例、错误处理、可执行入口等），按可解释的 rubric 逐维度打分并合成总分，' +
    '输出 JSON 与 Markdown 双份评审报告并能对真实技能批量跑分。确定性实现，零第三方依赖，' +
    '同一输入结果可复现，低分能回溯到具体缺失信号而不是一个笼统分数。',
  githubRepoUrl: REPO,
  aarText,
  selfEvaluationText,
  isPublic: true,
  workdir: PROJECT,
  requiredDeliverables: REQUIREMENTS,
});
console.log('--- AAR 字数:', aarText.length, ' 自评字数:', selfEvaluationText.length);
console.log('--- SUBMIT ---');
console.log(JSON.stringify(submit, null, 2));

const taskId = submit?.task_id || submit?.taskId;
if (taskId) {
  const deadline = Date.now() + 150000;
  let last = null;
  while (Date.now() < deadline) {
    const t = run('get-task', { taskId });
    last = t;
    console.log('--- POLL:', t?.status);
    if (t?.status === 'completed' || t?.status === 'failed') break;
    spawnSync(process.env.COGSEED_NODE || 'node', ['-e', 'setTimeout(()=>{},3500)']);
  }
  console.log('--- FINAL ---');
  console.log(JSON.stringify(last, null, 2));
}
