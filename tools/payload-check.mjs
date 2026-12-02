#!/usr/bin/env node
/**
 * payload-check.mjs — EduSeed 提交包的离线校验器
 *
 * 只回答一个问题：这份提交包"缺什么"。
 * 不回答"写得好不好"——那是 rubric 的事，别指望脚本替你判断。
 *
 * 用法：
 *   node tools/payload-check.mjs <payload.json> [--files <dir>] [--require "<模式串>"]
 *
 * 退出码：0 = 可以提交；1 = 有 error，别浪费一次提交机会。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';

// 必填字段：前 4 个是平台硬门槛，后 2 个是 rubric 的 evidence 来源
export const REQUIRED_FIELDS = [
  'challengeId',
  'projectTitle',
  'projectSummary',
  'githubRepoUrl',
  'selfEvaluationText',
  'aarText',
];

// 真实踩过的坑：这些值平台一律判失败
const PLACEHOLDERS = new Set(['n/a', 'na', 'none', 'null', 'todo', 'tbd', '123', '-', '无', '请填写']);

const REPO_RE = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\.git)?\/?$/;

// 最低长度：目的是拦"提交一个空壳"，不是评文学水平
const MIN_LEN = {
  projectTitle: 4,
  projectSummary: 20,
  selfEvaluationText: 40,
  aarText: 120,
};

const SKIP_DIRS = new Set(['.git', 'node_modules', '__pycache__', '.real', '.demohome']);

export function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/** 把 "*文章标题*,*数据截图*" 拆成 ["文章标题","数据截图"] */
export function parsePatterns(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((s) => s.trim().replace(/^\*+|\*+$/g, '').trim())
    .filter(Boolean);
}

export function checkDeliverables(files, patterns) {
  const names = files.map((f) => basename(f).toLowerCase());
  const missing = [];
  const covered = [];
  for (const kw of patterns) {
    const k = kw.toLowerCase();
    if (names.some((n) => n.includes(k))) covered.push(kw);
    else missing.push(kw);
  }
  return { covered, missing };
}

export function checkPayload(payload, files = [], patterns = []) {
  const errors = [];
  const warnings = [];
  const p = payload || {};

  for (const f of REQUIRED_FIELDS) {
    const v = p[f];
    if (v === undefined || v === null || String(v).trim() === '') {
      errors.push(`缺少必填项：${f}`);
    }
  }

  // 隐藏坑：占位值会被平台直接判失败，而不是"格式错误"
  for (const f of ['projectTitle', 'projectSummary', 'githubRepoUrl', 'selfEvaluationText', 'aarText']) {
    const v = p[f];
    if (typeof v === 'string' && PLACEHOLDERS.has(v.trim().toLowerCase())) {
      errors.push(`${f} 是占位值「${v.trim()}」，平台会直接判 failed`);
    }
  }

  if (typeof p.githubRepoUrl === 'string' && p.githubRepoUrl.trim() && !REPO_RE.test(p.githubRepoUrl.trim())) {
    errors.push('githubRepoUrl 必须是合法的 https://github.com/<owner>/<repo> 公开仓库链接');
  }

  for (const [f, min] of Object.entries(MIN_LEN)) {
    const v = p[f];
    if (typeof v !== 'string' || !v.trim()) continue;
    if (v.trim().length < min) warnings.push(`${f} 只有 ${v.trim().length} 字（建议 ≥ ${min}），rubric 上容易被判敷衍`);
  }

  const deliv = checkDeliverables(files, patterns);
  for (const kw of deliv.missing) {
    errors.push(`交付物缺失：「${kw}」——没有任何文件命中这个关键词`);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    checked: {
      fields: REQUIRED_FIELDS.length,
      files: files.length,
      patterns: patterns.length,
      covered: deliv.covered,
    },
  };
}

function parseArgs(argv) {
  const out = { payload: argv[0], files: null, require: '' };
  for (let i = 1; i < argv.length; i += 1) {
    if (argv[i] === '--files') out.files = argv[++i];
    else if (argv[i] === '--require') out.require = argv[++i];
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.payload) {
    console.log('用法: node tools/payload-check.mjs <payload.json> [--files <dir>] [--require "<模式串>"]');
    process.exit(2);
  }
  const payload = JSON.parse(readFileSync(resolve(args.payload), 'utf8'));
  const dir = resolve(args.files || dirname(resolve(args.payload)));
  let files = [];
  try {
    files = walk(dir);
  } catch {
    files = [];
  }

  const result = checkPayload(payload, files, parsePatterns(args.require || payload.requiredDeliverables));

  console.log(`[payload-check] ${result.ok ? 'PASS' : 'FAIL'}`);
  console.log(`  字段 ${result.checked.fields} · 文件 ${result.checked.files} · 交付物模式 ${result.checked.patterns}`);
  if (result.checked.covered.length) console.log(`  已命中: ${result.checked.covered.join(' / ')}`);
  for (const e of result.errors) console.log(`  ERROR ${e}`);
  for (const w of result.warnings) console.log(`  WARN  ${w}`);
  if (result.ok) console.log('  → 形式完整，可以提交。内容质量仍需你自己对 rubric 检查。');
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  main();
}
