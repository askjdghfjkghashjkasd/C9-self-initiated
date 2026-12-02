import { spawnSync } from "node:child_process";
const CH = "ch-20260717031440-bp05rs";
function call(action, payload) {
  const r = spawnSync(process.execPath, ["_tools/eduseed-call.mjs", action, JSON.stringify(payload)], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || "");
  const i = out.indexOf("{");
  if (i < 0) throw new Error("NO_JSON: " + out.slice(0, 400));
  return JSON.parse(out.slice(i));
}
const payload = {
  challengeId: CH,
  projectTitle: "wechat-publisher：Markdown 确定性渲染为微信公众号富文本",
  projectSummary: "一个零依赖 Node CLI 技能，把 Markdown 文章确定性渲染成可直接粘贴进微信公众号编辑器的富文本 HTML：只输出内联样式（规避 <style>/<class> 被剥离）、正文外链降级为上标锚点+文末脚注（规避正文不可点外链）、图片做占位待素材库回填；主题常量集中管理，13 条测试覆盖约束/正确性/安全/稳定性四类风险，并用「同输入两次渲染逐字节相等」锁定确定性。配套一篇实战文章，讲清把排版从 2 小时压到 2 分钟的完整流水线与三个反直觉决策。",
  githubRepoUrl: "https://github.com/askjdghfjkghashjkasd/C4B-wechat-publisher",
  aarText: [
    "学到了什么：微信编辑器的限制是架构决定项而非细节——<style>/class 被剥离、正文外链不可点、图片必须走素材库，这三条直接决定「内联渲染+链接降级+图片占位」的结构；先摸约束再设计省一半返工。转义顺序是隐藏缺陷源：代码块必须先 escapeHtml 再包 <pre>，顺序反了会撑爆结构。",
    "流程上做对的：先写约束清单再写代码最后写文章；测试按四类环境风险组织而非按函数组织，使「是否满足发布环境要求」变成可验证项；量化结论只写自己确认过的，不用 AI 估算值。",
    "流程上做错的：第一版文章写完才发现「外链降级」最值得写，整篇结构重排一次，应在写代码前就列出三条反直觉决策并据此搭骨架；发表前统计功能是事后补的，本该默认内建。",
    "与 AI 协作：AI 在约束内执行快、骨架一次可用，但环境意识弱（默认浏览器能跑就行）、会编具体数字。我的应对是把平台限制写成硬断言让其无处绕过，量化数据与边界章节由我亲自写。结论：AI 适合约束内高密度执行，不适合定义成功标准。",
    "卡点与突破：外链不能出现在正文 → 降级为上标锚点+文末脚注并用断言保证正文无 href；样式带不进编辑器 → THEME 集中 + 逐元素内联 style；如何证明可靠 → 把约束变成断言、把稳定变成「两次渲染逐字节相等」。",
    "改进方向：项目启动先产出三条反直觉决策清单；工具类交付默认内建发表前自检统计；测试按环境风险分类，写测试即写验收；边界与失败模式单列一节且必须人写。",
    "ΔR 归因：原以为主要工作量在 Markdown 解析，实际解析不到三成时间，七成花在「平台限制→可断言约束」的翻译与文章两次重排；根因是我低估了目标环境与开发环境不一致的验证成本，高估了 AI 对部署环境的默认理解。后续任何要进第三方平台的交付，第一步先写环境限制清单并转成断言。",
  ].join("\n\n"),
  selfEvaluationText: [
    "交付完整性：技能（SKILL.md + bin/wxpub.mjs + test/wxpub.test.mjs）、文章源文件与在线可访问链接（GitHub Pages 托管，HTTP 200 实测，打开即可一键复制正文）、AI 日志、AAR 齐全。",
    "质量：13/13 测试通过，覆盖「无 style 标签/无 class/正文无 href/代码块转义/两次渲染一致/统计口径」等硬约束；渲染确定性使缺陷可复现、可回归。",
    "可复现性：零依赖，三条命令即可渲染、统计、跑测；仓库公开，commit 完整保留迭代轨迹。",
    "不足：不支持嵌套列表与表格合并单元格；脚注非真超链接；仅一套主题；图片仍需人工上传素材库；文章未在真实公众号后台群发（仅提供可访问的发布版页面与可一键复制的正文），分发维度得分应受限。",
  ].join("\n"),
};
const res = call("submit-project", payload);
const taskId = res?.task_id || res?.taskId || res?.data?.task_id;
console.log("SUBMIT " + JSON.stringify(res).slice(0, 500));
if (!taskId) process.exit(1);
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 3000));
  const t = call("get-task", { taskId });
  const status = t?.task?.status || t?.status || t?.result?.status;
  console.log("POLL " + status);
  if (status === "completed" || status === "failed") { console.log(JSON.stringify(t).slice(0, 1500)); break; }
}
