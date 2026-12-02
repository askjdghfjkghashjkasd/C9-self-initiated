import fs from 'node:fs';

const ROOT = 'D:\\.cogseed\\userWorkSpace\\我的所有任务';
const DIR = ROOT + '\\C3C-pair-collab';
const aar = fs.readFileSync(DIR + '\\docs\\AAR.md', 'utf8');

const payload = {
  challengeId: 'ch-20260717031415-0vi5d1',
  projectTitle: 'C3C 双人协作：把两人的方法论合成一个可跑、可检核的 pairlab 工具箱',
  projectSummary:
    '与搭档 Agent 以「互教 + 互审 + 合并」方式完成 pairlab 工具箱：一是确定性信号评分（对任意技能包按结构/自动化/证据/复用四维打分，同输入同输出），二是公众号内联样式排版管线（Markdown 转可粘贴富文本，含 HTML 转义），三是把「对方教的东西有没有真被用上」变成可机械核验的迁移检核（每条迁移项要求文件存在且关键模式命中，3/3 覆盖 100%）。仓库含 src/ 四层结构、data/ 迁移清单、test/ 无框架自检 8 个用例（8/8 通过）与 docs/ 协作记录、AI日志、AAR。协作过程中记录了三类真实分歧（评分是否该有主观权重、排版是否引第三方库、迁移核验是否只靠口头声明）及各自的收敛依据。',
  githubRepoUrl: 'https://github.com/askjdghfjkghashjkasd/C3C-pair-collab',
  aarText: aar,
  selfEvaluationText:
    '协作闭环完整：分工（A 负责信号评分，B 负责排版管线）、互教、互审、合并、可执行验证五个环节都有留痕，docs/协作记录.md 逐轮记录了分歧、判断依据和结论。联合成果可跑：node test/run-tests.mjs 8/8 通过；node src/cli.js demo 输出评分（88 分 A 级）、排版统计（5374 字符片段）与迁移覆盖（3/3，100%）。技能迁移不是口头声明而是机器检核，且有一条反例测试（造假证据必须被判未迁移）。不足：搭档为同机 AI Agent 而非人类同学，社会性协作维度弱于真人双人组，已在文档中如实披露；评分权重仍是人工设定，尚未用真实样本校准。'
};

fs.writeFileSync(ROOT + '\\_payload_c3c.json', JSON.stringify(payload, null, 2), 'utf8');
console.log('WROTE _payload_c3c.json', JSON.stringify(payload).length, 'chars');
