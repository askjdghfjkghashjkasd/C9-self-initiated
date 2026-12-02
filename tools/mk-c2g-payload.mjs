import fs from "node:fs";

const ROOT = "D:/\.cogseed/userWorkSpace/我的所有任务/C2G-param-golf";
const aar = fs.readFileSync(ROOT + "/docs/AAR.md", "utf8").replace(/\r\n/g, "\n");

const payload = {
  challengeId: "ch-20260717031359-b8wyg0",
  projectTitle: "C2G 参数高尔夫：纯 numpy 手写字符级语言模型，13 组单变量实验压到 2.85 BPC",
  projectSummary:
    "环境无 torch，改用纯 numpy 手写 MLP 语言模型（嵌入→拼接→tanh→logits，手动反向传播 + Adam），" +
    "在 TinyShakespeare（1,115,394 字符，按位置 9:1 切分避免窗口泄漏）上做 13 组单变量实验。" +
    "先跑 9 组阶梯定位因子，发现 3 组配置（dropout 0.1 / wd 1e-4 配 lr=0.01 的 Adam）全部发散（BPC 4.95–11.34），" +
    "归因为 inverted dropout 放大激活 1/(1-p) 与 Adam 自适应步长叠加导致 tanh 饱和；把 lr 降到 0.005 并加 warmup 后重跑 4 组，" +
    "最好 val BPC 2.8532（19,209 参数），高尔夫档 6,793 参数 / 2.9904 BPC。" +
    "预先声明的质量线 2.30 未达成（差 0.55，属数量级预算差距，未改判据），高尔夫线（≤7,000 参数下 ≤3.00）达成。" +
    "仓库含源码、25 个文件、每组结果 JSON（config/参数数/loss 曲线/耗时/等价命令）、方案草案、方案设计、AI 日志与 AAR。",
  githubRepoUrl: "https://github.com/askjdghfjkghashjkasd/c2g-param-golf",
  aarText: aar,
  selfEvaluationText:
    "交付物齐备：方案草案（实验前写定目标线与预算）、方案设计（含失败归因与参数—质量前沿）、AI 日志（逐轮含被否决提议）、AAR、README 与可复跑源码。" +
    "成绩按预注册口径如实判定：质量线 2.30 未达成（最好 2.8532），高尔夫线 ≤7,000 参数下 ≤3.00 达成（6,793 / 2.9904）。" +
    "主动保留三组发散实验用于归因，未删除；已知局限（无独立 test split、验证集选型 13 次的选择偏差、未用 GPU）已写入 README 与 AAR。",
};

fs.writeFileSync("D:/\\.cogseed/userWorkSpace/我的所有任务/_payload_c2g.json".replace("D:/\\.cogseed", "D:/.cogseed"), JSON.stringify(payload));
console.log("BUILT aar=" + aar.length + " summary=" + payload.projectSummary.length + " self=" + payload.selfEvaluationText.length);
