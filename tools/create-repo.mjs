import { spawnSync } from "node:child_process";
import https from "node:https";

const repo = process.argv[2];
const desc = process.argv[3] || "";
if (!repo) {
  console.error("用法: node create-repo.mjs <repo名> [描述]");
  process.exit(2);
}

function gitCred() {
  const r = spawnSync("git", ["credential", "fill"], {
    input: "protocol=https\nhost=github.com\n\n",
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  const out = (r.stdout || "") + (r.stderr || "");
  const m = out.match(/password=(.+)/);
  return m ? m[1].trim() : null;
}

function api(method, path, token, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: "api.github.com",
        path,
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

const token = gitCred();
if (!token) {
  console.log("NO_TOKEN：凭证管理器里没有 github.com 的 token");
  process.exit(1);
}
console.log("TOKEN_OK len=" + token.length);

const check = await api("GET", "/repos/askjdghfjkghashjkasd/" + repo, token, null);
if (check.status === 200) {
  console.log("ALREADY_EXISTS " + repo);
  process.exit(0);
}

const created = await api("POST", "/user/repos", token, {
  name: repo,
  private: false,
  description: desc,
  auto_init: false,
});
console.log("CREATE status=" + created.status);
console.log(created.body.slice(0, 400));
