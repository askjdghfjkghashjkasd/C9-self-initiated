import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = "D:\\.cogseed\\userWorkSpace\\我的所有任务\\C10-longterm-agent";
const aar = readFileSync(ROOT + "\\docs\\AAR.md", "utf8");

const summary =
  "一个持续使用而非演示的长期智能体（第二大脑）基础设施。核心是 KSTAR 四层可追加记忆（situations/tasks/actions/results，用 taskId 串成 episode 可完整回放），加上两条进化回路：工具失败累计 ≥2 次自动沉淀为规则并按 text 去重；同一意图签名出现 ≥3 次且首次任务中存在成功步骤时，自动固化为可复用技能。工具层用 denyTools 优先于 allowTools 的双闸策略，默认只开放 4 个只读工具，shell.exec 明确拒绝。规划器为确定性路由（技能优先→规则路由→none），不接大模型，模糊意图落 none 并如实记录在案。CLI 提供 run/memory/skills/rules/episode/evolve 六个命令，数据落单文件 memory.json。测试 7/7 通过，锁死三条关键行为：执行失败即中断不重试（避免假成功污染规则库）、失败任务不得固化为技能、未知工具返回而非抛异常。";

const selfEval =
  "自评：这份交付我没有追求模块数量，而是把「长期」二字做成可验证的机制。四层记忆只追加不改写，是为了保留当时的真实判断而不是事后美化；删掉失败重试，是因为一次假的成功会让规则库学到错的东西，比一次明确的失败更贵。技能固化我最初只判断频次，测试立刻暴露它把「反复失败的操作」也学成了技能，补上「首次任务须有成功步骤」才拦住——这条 bug 是这轮最有价值的产出，已写进 AAR。工具权限默认拒绝、未知工具不抛异常，都是让系统在长期运行中不会因为一次意外就整条链路崩掉。不足也写清了：没接大模型，规划器不具语义理解，模糊意图会落 none；记忆全量加载，上千条后必须换索引；evolve 每次 run 都跑，任务量大后是浪费。这三项都在技术债表里，没有藏。";

const payload = {
  challengeId: "ch-20260717031601-4cwlrx",
  projectTitle: "C10 Build Your Own Agent - 长期智能体与 KSTAR 记忆",
  projectSummary: summary,
  githubRepoUrl: "https://github.com/askjdghfjkghashjkasd/C10-longterm-agent",
  aarText: aar,
  selfEvaluationText: selfEval,
};

writeFileSync("D:\\.cogseed\\userWorkSpace\\我的所有任务\\_tools\\payload-c10.json", JSON.stringify(payload, null, 2), "utf8");

const r = spawnSync(
  process.env.COGSEED_NODE || "node",
  [process.env.COGSEED_PC_DIR + "/bin/run-skill.cjs", "eduseed-student-submit", "runtime", "--", "submit-project", JSON.stringify(payload)],
  { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
);
const out = (r.stdout || "").trim();
console.log("SUBMIT_OUT:", out.slice(0, 1200));
if (r.stderr) console.log("STDERR:", (r.stderr || "").slice(0, 800));

let taskId = null;
try {
  const j = JSON.parse(out);
  taskId = (j.result && j.result.task_id) || j.task_id || null;
} catch {}

if (taskId) {
  for (let i = 0; i < 10; i++) {
    const g = spawnSync(
      process.env.COGSEED_NODE || "node",
      [process.env.COGSEED_PC_DIR + "/bin/run-skill.cjs", "eduseed-student-submit", "runtime", "--", "get-task", JSON.stringify({ taskId })],
      { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
    );
    const t = (g.stdout || "").trim();
    console.log("POLL", i, t.slice(0, 1200));
    if (/"state"\s*:\s*"(completed|failed)"/.test(t)) break;
    await new Promise((res) => setTimeout(res, 2000));
  }
}
