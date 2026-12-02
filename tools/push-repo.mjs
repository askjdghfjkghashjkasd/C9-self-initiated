import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = "D:\\.cogseed\\userWorkSpace\\我的所有任务";
const [localDir, repo, msg] = process.argv.slice(2);
if (!localDir || !repo) {
  console.error("用法: node push-repo.mjs <本地目录> <仓库名> [提交信息]");
  process.exit(2);
}

const OWNER = "askjdghfjkghashjkasd";
const local = path.join(ROOT, localDir);
const probe = path.join(ROOT, "_probe");
const work = path.join(probe, "git-" + repo);
const url = `https://github.com/${OWNER}/${repo}.git`;

if (!fs.existsSync(local)) {
  console.error("本地目录不存在: " + local);
  process.exit(1);
}

function git(args, cwd) {
  const r = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  const out = ((r.stdout || "") + (r.stderr || "")).trim();
  console.log(`git ${args.join(" ")} -> ${out || "(no output)"}`);
  return r.status;
}

fs.mkdirSync(probe, { recursive: true });
if (fs.existsSync(work)) fs.rmSync(work, { recursive: true, force: true });

if (git(["clone", "--depth", "1", url, work], probe) !== 0) {
  console.error("clone 失败");
  process.exit(1);
}

// 清空除 .git 外的旧内容
for (const name of fs.readdirSync(work)) {
  if (name === ".git") continue;
  fs.rmSync(path.join(work, name), { recursive: true, force: true });
}

// 复制本地产物
const exclude = new Set([".git", "node_modules", "_probe", "__pycache__", ".pytest_cache"]);
for (const name of fs.readdirSync(local)) {
  if (exclude.has(name)) continue;
  fs.cpSync(path.join(local, name), path.join(work, name), { recursive: true });
}

git(["add", "-A"], work);
const st = spawnSync("git", ["status", "--porcelain"], { cwd: work, encoding: "utf8" });
if (!st.stdout.trim()) {
  console.log("NO_CHANGE 仓库内容与本地产物一致");
  console.log("DONE " + url);
  process.exit(0);
}
console.log(st.stdout.trim());

git(["-c", `user.name=${OWNER}`, "-c", "user.email=2050459358@qq.com", "commit", "-m", msg || "chore: update deliverables"], work);
const push = git(["push", "origin", "HEAD:refs/heads/main"], work);
console.log("DONE " + url);
process.exit(push === 0 ? 0 : 1);
