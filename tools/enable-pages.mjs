import { spawnSync } from "node:child_process";
import https from "node:https";
const OWNER="askjdghfjkghashjkasd", REPO="C4B-wechat-publisher";
function cred(){const r=spawnSync("git",["credential","fill"],{input:"protocol=https\nhost=github.com\n\n",encoding:"utf8",env:{...process.env,GIT_TERMINAL_PROMPT:"0"}});const m=((r.stdout||"")+(r.stderr||"")).match(/password=(.+)/);return m?m[1].trim():null;}
const token=cred();
function api(method,p,body){return new Promise((res,rej)=>{const payload=body?JSON.stringify(body):null;const req=https.request({hostname:"api.github.com",path:p,method,headers:{Authorization:"token "+token,"User-Agent":"cogseed-commander",Accept:"application/vnd.github+json","Content-Type":"application/json","Content-Length":payload?Buffer.byteLength(payload):0}},(r)=>{let d="";r.on("data",c=>d+=c);r.on("end",()=>res({status:r.statusCode,body:d}));});req.on("error",rej);if(payload)req.write(payload);req.end();});}
let r=await api("POST",`/repos/${OWNER}/${REPO}/pages`,{source:{branch:"main",path:"/"}});
console.log("CREATE_PAGES "+r.status+" "+r.body.slice(0,300));
for(let i=0;i<20;i++){
  const s=await api("GET",`/repos/${OWNER}/${REPO}/pages`);
  if(s.status===200){const j=JSON.parse(s.body);console.log("status="+j.status+" url="+j.html_url);if(j.status==="built"||j.status==="built_with_error")break;}
  await new Promise(z=>setTimeout(z,4000));
}
