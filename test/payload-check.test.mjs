import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPayload, parsePatterns, checkDeliverables } from '../tools/payload-check.mjs';

const base = {
  challengeId: 'ch-test',
  projectTitle: '自驱项目工具链',
  projectSummary: '把重复的提交流程固化成确定性 CLI，一次失败换一条规则。',
  githubRepoUrl: 'https://github.com/askjdghfjkghashjkasd/C9-self-initiated',
  selfEvaluationText: '校验器覆盖了三类真实失败；推送链路不依赖本地 clone，一次原子提交。',
  aarText: '原本以为文档就是完整契约，实际 projectSummary 是隐藏必填。'.repeat(5),
};

test('完整 payload 通过', () => {
  const r = checkPayload(base, ['README.md', 'docs/AI日志.md'], ['AI日志']);
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, []);
});

test('缺 projectSummary 必须报错（隐藏必填项）', () => {
  const p = { ...base };
  delete p.projectSummary;
  const r = checkPayload(p);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('projectSummary')));
});

test('纯空格的 projectSummary 也算缺失', () => {
  const r = checkPayload({ ...base, projectSummary: '   ' });
  assert.equal(r.ok, false);
});

test('githubRepoUrl 占位值 N/A 被拦', () => {
  const r = checkPayload({ ...base, githubRepoUrl: 'N/A' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('占位值')));
});

test('githubRepoUrl 非 GitHub 链接被拦', () => {
  const r = checkPayload({ ...base, githubRepoUrl: 'https://example.com/a/b' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('合法的')));
});

test('交付物模式缺失被拦', () => {
  const r = checkPayload(base, ['README.md'], ['文章标题', '数据截图']);
  assert.equal(r.ok, false);
  assert.equal(r.errors.filter((e) => e.includes('交付物缺失')).length, 2);
});

test('交付物关键词命中（大小写与扩展名无关）', () => {
  const r = checkDeliverables(['docs/AI日志.md', 'out/数据截图-2026.png'], ['AI日志', '数据截图']);
  assert.deepEqual(r.missing, []);
  assert.equal(r.covered.length, 2);
});

test('模式串解析去掉星号与空白', () => {
  assert.deepEqual(parsePatterns('*文章标题*, *数据截图* ,*AI日志*'), ['文章标题', '数据截图', 'AI日志']);
});

test('过短文本只告警不阻塞', () => {
  const r = checkPayload({ ...base, aarText: '太短了' });
  assert.equal(r.ok, true);
  assert.ok(r.warnings.length >= 1);
});
