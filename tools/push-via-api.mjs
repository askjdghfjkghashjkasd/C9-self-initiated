import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import https from "node:https";

const OWNER = "askjdghfjkghashjkasd";
const localDir = process.argv[2];
const repo = process.argv[3];
const msg = process.argv[4] || "feat: update deliverables";
if (!localDir || !repo) {
  console.error("用法: node push-via-api.mjs <本地目录> <仓库名> [提交信息]");
  process.exit(2);
}

function gitCred() {
  const r = spawnSync("git", ["credential", "fill"], {
    input: "protocol=https\nhost=github.com\n\n",
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  const m = ((r.stdout || "") + (r.stderr || "")).match(/password=(.+)/);
  return m ? m[1].trim() : null;
}

const token = gitCred();
if (!token) {
  console.log("NO_TOKEN");
  process.exit(1);
}

function api(method, p, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: "api.github.com",
        path: p,
        method,
        headers: {
          Authorization: "token " + token,
          "User-Agent": "cogseed-commander",
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          "Content-Length": payload ? Buffer.byteLength(payload) : 0,
        },
      },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const EXCLUDE = new Set([".git", "node_modules", "_probe", "__pycache__", ".pytest_cache"]);
const files = [];
(function walk(dir, rel) {
  for (const name of fs.readdirSync(dir)) {
    if (EXCLUDE.has(name)) continue;
    const abs = path.join(dir, name);
    const r = rel ? rel + "/" + name : name;
    const st = fs.statSync(abs);
    if (st.isDirectory()) walk(abs, r);
    else files.push({ rel: r, abs });
  }
})(localDir, "");

console.log("FILES " + files.length);

// 0) 空仓库先用 Contents API 初始化一次提交，否则 git/blobs 返回 409
let initialSha = null;
const firstRef = await api("GET", `/repos/${OWNER}/${repo}/git/ref/heads/main`);
if (firstRef.status === 404 || firstRef.status === 409) {
  const seed = files[0];
  const seedContent = fs.readFileSync(seed.abs).toString("base64");
  const init = await api("PUT", `/repos/${OWNER}/${repo}/contents/${encodeURI(seed.rel)}`, {
    message: "chore: init",
    content: seedContent,
  });
  if (init.status !== 201 && init.status !== 200) {
    console.log("INIT_FAIL " + init.status + " " + init.body.slice(0, 300));
    process.exit(1);
  }
  initialSha = JSON.parse(init.body).commit.sha;
  console.log("INIT_OK " + initialSha + " via " + seed.rel);
}

// 1) blobs
const tree = [];
for (const f of files) {
  const content = fs.readFileSync(f.abs).toString("base64");
  const r = await api("POST", `/repos/${OWNER}/${repo}/git/blobs`, {
    content,
    encoding: "base64",
  });
  if (r.status !== 201) {
    console.log("BLOB_FAIL " + f.rel + " status=" + r.status + " " + r.body.slice(0, 200));
    process.exit(1);
  }
  tree.push({ path: f.rel, mode: "100644", type: "blob", sha: JSON.parse(r.body).sha });
}
console.log("BLOBS_OK");

// 2) tree
const treeRes = await api("POST", `/repos/${OWNER}/${repo}/git/trees`, { tree });
if (treeRes.status !== 201) {
  console.log("TREE_FAIL " + treeRes.status + " " + treeRes.body.slice(0, 300));
  process.exit(1);
}
const treeSha = JSON.parse(treeRes.body).sha;
console.log("TREE_OK " + treeSha);

// 3) existing ref?
const refRes = await api("GET", `/repos/${OWNER}/${repo}/git/ref/heads/main`);
let parent = null;
if (refRes.status === 200) parent = JSON.parse(refRes.body).object.sha;
console.log("PARENT " + (parent || "none"));

// 4) commit
const commitRes = await api("POST", `/repos/${OWNER}/${repo}/git/commits`, {
  message: msg,
  tree: treeSha,
  parents: parent ? [parent] : [],
});
if (commitRes.status !== 201) {
  console.log("COMMIT_FAIL " + commitRes.status + " " + commitRes.body.slice(0, 300));
  process.exit(1);
}
const commitSha = JSON.parse(commitRes.body).sha;
console.log("COMMIT_OK " + commitSha);

// 5) create or move ref
if (parent) {
  const up = await api("PATCH", `/repos/${OWNER}/${repo}/git/refs/heads/main`, {
    sha: commitSha,
    force: true,
  });
  console.log("REF_UPDATE " + up.status);
} else {
  const cr = await api("POST", `/repos/${OWNER}/${repo}/git/refs`, {
    ref: "refs/heads/main",
    sha: commitSha,
  });
  console.log("REF_CREATE " + cr.status + " " + (cr.status === 201 ? "ok" : cr.body.slice(0, 200)));
}
console.log("DONE https://github.com/" + OWNER + "/" + repo);
