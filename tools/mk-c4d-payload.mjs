import fs from 'node:fs';
const aar = fs.readFileSync('C4D-local-agent/docs/AAR.md','utf8');
const payload = {
  challengeId: 'ch-20260717031455-uzqs9k',
  projectTitle: 'c4d-agent：跑在本机的离线个人助理（Ollama + 本地技能 + 本地记忆）',
  projectSummary: '一个完全不上云的个人 Agent：模型用本机 Ollama（qwen2.5:3b），事实全部来自本地 Node 技能函数，记忆持久化到本地 JSON。核心设计是「模型只说人话，不许造事实」——规划由确定性正则路由完成，技能失败时以 {ok:false,error} 上报并直接告诉用户失败，不允许模型用自身知识补全。含 4 个技能（calc.eval 手写解析器不用 eval、file.digest、memo.add / memo.search）、5 条意图路由、标签化记忆检索与跨轮召回。模型不可达时自动降级到 offline 规则后端，无网络也能完整演示。13 项离线测试全绿（node --test "test/agent.test.mjs" → 13/13），真实本地模型跑通（ollama:qwen2.5:3b，冷启动约 100s、热调用 265ms，答案 86 有工具出处）。仓库含 src/ 五模块、SKILL.md、测试、运行实录 demo.md、AI 日志与 AAR。',
  githubRepoUrl: 'https://github.com/askjdghfjkghashjkasd/C4D-local-agent',
  aarText: aar,
  selfEvaluationText: '自评：Agent 能力 强——4 技能 + 5 路由 + 记忆闭环，真实本地模型端到端跑通且答案可溯源；技术执行 强——13/13 离线测试，手写表达式解析器不使用 eval 并拒绝非法输入，路径穿越被拦，后端不可达自动降级；交付完整 中上——技能说明/demo/AI日志/AAR 四项齐全，demo 为命令实录而非录屏；AI 使用 强——分工明确、有明确否决 AI 建议的记录，也记录了一次 AI 自检标签写反导致假绿勾的实例；反思质量 中上——有具体失败与量化证据（100s 冷启动、265ms 热调用、ENOENT 失败语义），不足是未做性能基线对比。遗留问题：规划器仍是散在 if 里的正则、memory.json 无并发写保护、冷启动无进度提示。',
};
fs.writeFileSync('_payload_c4d.json', JSON.stringify(payload), 'utf8');
console.log('BUILT', JSON.stringify(payload).length, 'aar', aar.length);
