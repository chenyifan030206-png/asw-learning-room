"use strict";
// 与旧站分离的数据文件；绝不改写 records.json。GitHub API 请求仅在明确连接后发生。
const CK="mini-adas-project-cloud-v1", ROOT="/repos/chenyifan030206-png/asw-learning-records", PATH=ROOT+"/contents/project-lab-d20.json";
let token="", timer=null, flight=null, dirtyCloud=false, connected=false, pendingMark=null, lastSnapshot=null;
const status=s=>$("syncStatus").textContent=s;
const canonical=v=>v&&typeof v==="object"?(Array.isArray(v)?"["+v.map(canonical).join(",")+"]":"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}"):JSON.stringify(v);
const clone=v=>JSON.parse(JSON.stringify(v));
function readMeta(){try{return JSON.parse(localStorage.getItem(CK+":meta")||"{}");}catch{return {};}}
let meta=readMeta();
function saveMeta(){try{localStorage.setItem(CK+":meta",JSON.stringify(meta));}catch{}}
function fields(s){const out={};for(const k of ["studyNotes","studyFeedback","ownStatus","checked","reference","lessonIndex"])out[k]=s[k];for(const k of ["drafts","answers","files","logs","lessonNotes"])for(const [name,value] of Object.entries(s[k]))out[k+"/"+name]=value;out.readLessons=s.readLessons;out.annotations=s.annotations;return out;}
function captureChanges(){const cur=fields(state);if(!lastSnapshot)lastSnapshot={};for(const [k,v] of Object.entries(cur)){if(canonical(v)!==canonical(lastSnapshot[k])){const old=meta[k];meta[k]={value:v,time:Math.max(Date.now(),(old?.time||0)+1)};}}lastSnapshot=clone(cur);saveMeta();}
function mergePackage(remote){
 if(remote&&remote.kind!=="mini-adas-d20-v1")throw Error("云端格式不匹配，停止覆盖");
 const all={...meta};const history=Array.isArray(remote?.history)?remote.history.slice():[];
 for(const [k,r] of Object.entries(remote?.fields||{})){
   if(!r||typeof r.time!=="number"||!("value" in r))continue;
   const l=all[k];if(!l){all[k]=r;continue;}
   if(k==="readLessons"){all[k]={value:[...new Set([...(Array.isArray(l.value)?l.value:[]),...(Array.isArray(r.value)?r.value:[])])],time:Math.max(l.time,r.time)};continue;}
   if(canonical(l.value)!==canonical(r.value)){const winner=r.time>l.time||r.time===l.time&&canonical(r.value)>canonical(l.value)?r:l;const loser=winner===r?l:r;all[k]=winner;const item={key:k,...loser};if(!history.some(h=>canonical(h)===canonical(item)))history.push(item);}
 }
 const marks=new Map();for(const m of [...(remote?.marks||[]),...state.readingMarks]){if(!m||typeof m.id!=="string")continue;const old=marks.get(m.id);if(!old||String(m.updated)>String(old.updated)||m.updated===old.updated&&canonical(m)>canonical(old))marks.set(m.id,m);}
 return {kind:"mini-adas-d20-v1",fields:all,marks:[...marks.values()].sort((a,b)=>a.id.localeCompare(b.id)),history};
}
function applyPackage(pack){const n=clone(state);for(const [key,r] of Object.entries(pack.fields)){const [k,sub]=key.split("/");if(sub&&["drafts","answers","files","logs","lessonNotes"].includes(k)&&!["__proto__","constructor","prototype"].includes(sub))n[k][sub]=r.value;else if(!sub&&["studyNotes","studyFeedback","ownStatus","checked","reference","lessonIndex","readLessons","annotations"].includes(k))n[k]=r.value;}n.readingMarks=pack.marks;state=normalize(n);meta=pack.fields;lastSnapshot=clone(fields(state));saveMeta();try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}updateMetrics();renderReadingMarks();if(document.activeElement!==$("studyNotes"))$("studyNotes").value=state.studyNotes;if(document.activeElement!==$("studyFeedback"))$("studyFeedback").value=state.studyFeedback;}
async function request(path,method="GET",body){if(!token)throw Error("尚未连接");const r=await fetch("https://api.github.com"+path,{method,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28"},body:body?JSON.stringify(body):undefined,cache:"no-store"});if(!r.ok){const e=Error("GitHub HTTP "+r.status+"；本地记录仍保留");e.status=r.status;throw e;}return r.json();}
function b64(s){const bytes=new TextEncoder().encode(s);let out="";for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out);}
function decode(s){return new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));}
async function syncNow(){if(!connected)return;if(flight){dirtyCloud=true;return flight;}dirtyCloud=false;
 flight=(async()=>{status("正在同步…");for(let retry=0;retry<3;retry++){let f=null;try{f=await request(PATH);}catch(e){if(e.status!==404)throw e;}const blob=f&&!f.content?await request(ROOT+"/git/blobs/"+f.sha):f;const remote=blob?JSON.parse(decode(blob.content)):null;captureChanges();const pack=mergePackage(remote);if(canonical(pack)!==canonical(remote)){try{await request(PATH,"PUT",{message:"Sync private D20 learning notes",content:b64(JSON.stringify(pack)),...(f?{sha:f.sha}:{})});}catch(e){if([409,422].includes(e.status)&&retry<2)continue;throw e;}}
 // 如果网络请求期间发生编辑，再合并本地最新字段，而非用旧快照覆盖。
 captureChanges();const latest=mergePackage(pack);applyPackage(latest);if(canonical(latest)!==canonical(pack))dirtyCloud=true;status("云同步成功 · "+new Date().toLocaleTimeString());return;}})().catch(e=>status(e.message)).finally(()=>{flight=null;if(dirtyCloud&&connected)schedule();});return flight;}
function schedule(){if(!connected)return;clearTimeout(timer);status("本地已保存，等待自动上传…");timer=setTimeout(syncNow,2000);}
$("syncConnect").onclick=async()=>{const candidate=$("syncToken").value.trim()||token;if(!candidate){status("请先输入仅授权私人记录仓库的token");return;}token=candidate;try{const repo=await request(ROOT);if(!repo.private||repo.owner?.login!=="chenyifan030206-png")throw Error("不是指定私人仓库，停止同步");connected=true;if($("syncRemember").checked)localStorage.setItem(CK+":token",token);else localStorage.removeItem(CK+":token");sessionStorage.setItem(CK+":token",token);$("syncToken").value="";await syncNow();}catch(e){connected=false;token="";status(e.message);}};
$("syncNow").onclick=()=>{clearTimeout(timer);syncNow();};
$("syncDisconnect").onclick=()=>{connected=false;clearTimeout(timer);token="";localStorage.removeItem(CK+":token");sessionStorage.removeItem(CK+":token");$("syncToken").value="";status("已断开；本地和云端记录保留");};
$("studyNotes").value=state.studyNotes;$("studyFeedback").value=state.studyFeedback;
$("studyNotes").oninput=()=>{state.studyNotes=$("studyNotes").value;persist();};$("studyFeedback").oninput=()=>{state.studyFeedback=$("studyFeedback").value;persist();};
// 初次连接时，非空旧记录参与合并；空默认字段不抢占远端已有内容。
lastSnapshot=fields(state);for(const [k,v] of Object.entries(lastSnapshot)){if(!meta[k]&&v!==""&&v!==false&&v!==0&&v!=="not_run"&&(!Array.isArray(v)||v.length))meta[k]={value:v,time:1};}saveMeta();
window.addEventListener("project-record-changed",()=>{captureChanges();schedule();});
window.addEventListener("project-record-restored",()=>{$("studyNotes").value=state.studyNotes;$("studyFeedback").value=state.studyFeedback;captureChanges();renderReadingMarks();schedule();});
window.addEventListener("focus",()=>{if(connected)syncNow();});
const colors={yellow:"#fff0a6",green:"#bdeccc",blue:"#bcdfff"};
function rangeAt(root,start,end){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n,pos=0,a=null,b=null;while(n=walker.nextNode()){const next=pos+n.length;if(!a&&start>=pos&&start<next)a=[n,start-pos];if(end>pos&&end<=next){b=[n,end-pos];break;}pos=next;}if(!a||!b)return null;const r=document.createRange();r.setStart(...a);r.setEnd(...b);return r;}
function renderReadingMarks(){const groups={yellow:[],green:[],blue:[]};$("marksList").replaceChildren();for(const m of state.readingMarks.filter(x=>!x.deleted)){const scope=[...document.querySelectorAll("[data-scope]")].find(x=>x.dataset.scope===m.scope);if(scope){let start=m.start,end=m.end;const text=scope.textContent;if(text.slice(start,end)!==m.quote){const i=text.indexOf(m.quote);if(i>=0&&text.indexOf(m.quote,i+1)<0){start=i;end=i+m.quote.length;}else start=-1;}if(start>=0){const r=rangeAt(scope,start,end);if(r)groups[m.color].push(r);}}const item=el("div",undefined,"note");item.append(el("q",m.quote),el("p",m.comment||"仅划线"));const edit=el("button","编辑"),del=el("button","清除");edit.onclick=()=>openMark(m);del.onclick=()=>{m.deleted=true;m.updated=stamp(m);persist();renderReadingMarks();};item.append(edit,del);$("marksList").append(item);}
 if(window.CSS?.highlights&&window.Highlight)for(const [c,ranges] of Object.entries(groups))CSS.highlights.set("acc-"+c,new Highlight(...ranges));
 else if(Object.values(groups).some(x=>x.length))$("marksList").prepend(el("p","当前浏览器不支持正文彩色划线，批注仍保存在此处。"));
}
window.renderReadingMarks=renderReadingMarks;
function stamp(m){return new Date(Math.max(Date.now(),(Date.parse(m?.updated)||0)+1)).toISOString();}
function openMark(m,rect){pendingMark={...m};$("markQuote").textContent=m.quote;$("markColor").value=m.color||"";$("markComment").value=m.comment||"";$("markDelete").hidden=!state.readingMarks.some(x=>x.id===m.id&&!x.deleted);const p=$("markPopup");p.hidden=false;p.style.left=Math.max(8,Math.min(rect?.left||innerWidth-330,innerWidth- Math.min(320,innerWidth-16)-8))+"px";p.style.top=Math.max(8,Math.min(rect?.bottom||100,innerHeight-330))+"px";}
function saveMark(){if(!pendingMark||!colors[$("markColor").value])return;const m={...pendingMark,color:$("markColor").value,comment:$("markComment").value,updated:stamp(pendingMark),deleted:false};state.readingMarks=state.readingMarks.filter(x=>x.id!==m.id);state.readingMarks.push(m);pendingMark=m;$("markDelete").hidden=false;persist();renderReadingMarks();}
function capture(e){if(e.target?.closest?.("#markPopup,#notebook"))return;const s=window.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;const r=s.getRangeAt(0),node=r.commonAncestorContainer,scope=(node.nodeType===1?node:node.parentElement)?.closest("[data-scope]");if(!scope||!scope.contains(r.startContainer)||!scope.contains(r.endContainer))return;const prefix=document.createRange();prefix.selectNodeContents(scope);prefix.setEnd(r.startContainer,r.startOffset);const quote=r.toString(),start=prefix.toString().length;if(!quote.trim())return;const old=state.readingMarks.find(m=>!m.deleted&&m.scope===scope.dataset.scope&&m.start===start&&m.end===start+quote.length);openMark(old||{id:crypto.randomUUID(),scope:scope.dataset.scope,quote,start,end:start+quote.length,comment:"",color:""},r.getBoundingClientRect());}
document.addEventListener("mouseup",capture);document.addEventListener("keyup",e=>{if(e.shiftKey)capture(e);if(e.key==="Escape")$("markClose").click();});
$("markColor").onchange=()=>{saveMark();window.getSelection()?.removeAllRanges();};$("markComment").oninput=saveMark;$("markClose").onclick=()=>{saveMark();$("markPopup").hidden=true;pendingMark=null;};$("markDelete").onclick=()=>{const m=state.readingMarks.find(x=>x.id===pendingMark?.id);if(m){m.deleted=true;m.updated=stamp(m);persist();renderReadingMarks();}$("markPopup").hidden=true;pendingMark=null;};
renderReadingMarks();
try{token=sessionStorage.getItem(CK+":token")||localStorage.getItem(CK+":token")||"";if(token){$("syncRemember").checked=!!localStorage.getItem(CK+":token");$("syncConnect").click();}}catch{}
