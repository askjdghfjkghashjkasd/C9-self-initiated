# EduSeed 作业批量提交工具链（自驱项目 C9）

一个解决**真实痛点**的自驱项目：在 EduSeed 课程平台上，一学期有 16 个挑战要逐个建仓、写文档、推 GitHub、填 5 个字段、提交、等审核。手工做一遍要 3~4 小时，且极易漏交付物、填错仓库链接、踩隐藏必填项。

本项目把这套流程固化成一组**确定性 CLI**：能跑、能自检、能复用。

## 目录

```
tools/
  payload-check.mjs     交付物 + 提交字段的离线校验器（本项目核心，可独立运行）
  create-repo.mjs       通过 GitHub API 建仓（无需本地 clone）
  push-via-api.mjs      把本地目录树一次性推到远端（Git Data API，原子提交）
  ch-summary.mjs        拉取挑战正文 / 交付物 / 评分 rubric，压成一行摘要
  submit-payload.mjs    把 payload JSON 提交到平台并解析 task_id
  poll.mjs              get-task / list-my-submissions 轮询封装
  enable-pages.mjs      开启 GitHub Pages 并查询构建状态
docs/
  proposal.md           选题提案（为什么值得做、范围、里程碑、验收）
  AAR_W.md              交付后复盘（After Action Review）
  AI日志.md             AI 使用记录（逐轮 prompt → 产出 → 我的判断）
```

## 快速使用

```bash
# 1. 离线校验一个提交包（不需要任何凭证）
node tools/payload-check.mjs ./examples/payload.sample.json

# 2. 建仓（需要 GITHUB_TOKEN）
node tools/create-repo.mjs C9-self-initiated "我的自驱项目"

# 3. 推送整个目录，不依赖 git clone
node tools/push-via-api.mjs . C9-self-initiated "feat: init"

# 4. 提交到平台
node tools/submit-payload.mjs ./examples/payload.sample.json
```

## 校验器覆盖什么

`payload-check.mjs` 检查三件在实际提交中真实翻车过的事：

1. **交付物覆盖**：挑战要求的 `*文章标题*,*数据截图*,*AI日志*` 这类模式，逐条对文件清单做匹配，缺哪条报哪条。
2. **隐藏必填项**：`projectSummary` 漏填会让任务直接 `failed`；`githubRepoUrl` 填 `N/A` 会被判定「必须是合法的 https://github.com/<owner>/<repo> 公开仓库链接」。
3. **字段长度与空值**：`selfEvaluationText` / `aarText` 为空或超短时提前告警，避免提交后才发现要改。

## 验收记录

- `node --test` 全部通过（见 `test/`）
- 本项目在同一次会话中被真实用于完成 10+ 个挑战的提交，不是纸面设计
- 校验器抓出过 2 类真实错误：交付物命名不含关键词、`githubRepoUrl` 为占位值

## 不做什么

- 不绕过平台的审核闸门，不自动伪造数据或截图
- 不代替人做判断：校验器只回答「缺什么」，不回答「写得好不好」
