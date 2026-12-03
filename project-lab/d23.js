"use strict";
window.ACC_DAY=23;
const G=window.D23_CONTENT.lessons,D={fields:[],template:"",refBrief:""}, A=window.D23_CONTENT.assets, KEY="mini-adas-project-lab:v1:d23",$=id=>document.getElementById(id);
let file="application.py";
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
const empty=()=>({version:1,day:23,drafts:{},answers:{},checked:false,files:{},annotations:[],logs:{},ownStatus:"not_run",reference:false,lessonIndex:0,readLessons:[],lessonNotes:{},studyNotes:"",studyFeedback:"",readingMarks:[]});
function normalize(s){if(s?.version!==1||s.day!==23)throw Error("不是D23记录");const n=empty();for(const k of ["studyNotes","studyFeedback"])if(typeof s[k]==="string")n[k]=s[k].slice(0,100000);for(const k of Object.keys(A))if(typeof s.files?.[k]==="string")n.files[k]=s.files[k].slice(0,200000);n.readLessons=Array.isArray(s.readLessons)?s.readLessons.filter(id=>G.some(l=>l.id===id)):[];n.readingMarks=Array.isArray(s.readingMarks)?s.readingMarks.filter(m=>m&&typeof m.id==="string"&&(G.some(l=>l.id===m.scope)||Object.keys(A).some(k=>"code:"+k===m.scope))&&typeof m.quote==="string"&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&["yellow","green","blue"].includes(m.color)).map(m=>({id:m.id,scope:m.scope,quote:m.quote.slice(0,10000),start:m.start,end:m.end,color:m.color,comment:String(m.comment||"").slice(0,10000),updated:String(m.updated||""),deleted:!!m.deleted})):[];return n;}
let state=empty();try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw));}catch(e){$("saveStatus").textContent="原记录读取失败，建议先备份";}
function updateMetrics(){$("readCount").textContent=state.readLessons.length?"已记录阅读（非能力验收）":"";}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));$("saveStatus").textContent="本地已保存 · "+new Date().toLocaleTimeString();}catch{$("saveStatus").textContent="保存失败，请导出备份";}updateMetrics();window.dispatchEvent(new Event("project-record-changed"));}
function download(name,text,type="text/plain;charset=utf-8"){const u=URL.createObjectURL(new Blob([text],{type})),a=el("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function feedbackText(){return "D23 学习反馈（阅读不代表本地运行）\n\n我的理解与问题：\n"+state.studyNotes+"\n\n建议：\n"+state.studyFeedback+"\n\n划线批注：\n"+state.readingMarks.filter(m=>!m.deleted).map(m=>m.scope+"："+m.quote+"\n疑问："+m.comment).join("\n\n")+"\n\n个人代码副本：\n"+Object.entries(state.files).map(([k,v])=>k+"\n"+v).join("\n\n");}
async function copyFeedback(){try{await navigator.clipboard.writeText(feedbackText());$("saveStatus").textContent="已复制，可发给老师";}catch{download("D23-learning-feedback.md",feedbackText());}}
$("copyFeedback").onclick=copyFeedback;$("copySide").onclick=copyFeedback;$("jumpNotebook").onclick=()=>$("notebook").scrollIntoView({block:"start"});
$("finishReading").onclick=()=>{state.readLessons=G.map(l=>l.id);persist();};
$("backup").onclick=()=>download("mini-adas-D23-backup.json",JSON.stringify(state,null,2),"application/json");
$("restore").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5e6)throw Error("备份过大");const n=normalize(JSON.parse(await f.text()));if(!confirm("恢复D23记录？请先备份当前内容。"))return;state=n;persist();refreshD23Files();window.dispatchEvent(new Event("project-record-restored"));}catch(err){alert(err.message);}finally{e.target.value="";}};
// 历史个人副本仍留在state.files、备份及云同步中；不再显示编辑面板。
function refreshD23Files(){}
window.refreshD21Files=refreshD23Files;
for(const k of Object.keys(A)){const opt=el("option",k);opt.value=k;$("fileSelect").append(opt);const tab=el("button",k,"source-tab");tab.type="button";tab.dataset.file=k;tab.onclick=()=>{$("fileSelect").value=k;renderFile();};$("sourceTabs").append(tab);}
function renderFile(){file=$("fileSelect").value;$("sourceFileName").textContent=file;for(const tab of $("sourceTabs").children){const active=tab.dataset.file===file;tab.classList.toggle("active",active);tab.setAttribute("aria-pressed",String(active));}window.CodeDictionary.render($("fileSource"),file,A[file],window.D23_DICTIONARY);$("fileSource").dataset.scope="code:"+file;refreshD23Files();if(window.renderReadingMarks)window.renderReadingMarks();}
$("fileSelect").onchange=renderFile;$("copySource").onclick=async()=>{try{await navigator.clipboard.writeText(A[file]);$("sourceCopyStatus").textContent="已复制原始源码";}catch{download(file,A[file]);$("sourceCopyStatus").textContent="剪贴板不可用，已改为下载原始文件";}};
// 浏览器中的教学等价实现：只接受JSON案例，不执行Python。
function decideJS(f){
 const out=(mode,reason)=>[mode,reason];
 const number=v=>typeof v==="number"&&Number.isFinite(v);
 const stamp=v=>Number.isSafeInteger(v)&&v>=0;
 if(["active","cancel","brake"].some(k=>typeof f[k]!=="boolean"))return out("WITHDRAW","FLAGS");
 if(f.cancel)return out("WITHDRAW","CANCEL");
 if(f.brake)return out("WITHDRAW","BRAKE");
 if(!f.active)return out("INACTIVE","NOT_ACTIVE");
 if(!number(f.ego_mps)||f.ego_mps<5||f.ego_mps>30)return out("WITHDRAW","SPEED");
 if(f.healthy!==true)return out("WITHDRAW","SENSOR");
 if(!stamp(f.now_ms)||!stamp(f.sample_ms)||f.sample_ms>f.now_ms)return out("WITHDRAW","TIME");
 if(f.now_ms-f.sample_ms>100)return out("WITHDRAW","STALE");
 if(f.target_state==="ABSENT")return out("CRUISE","NO_TARGET");
 if(f.target_state==="PRESENT")return number(f.gap_m)&&f.gap_m>0?out("FOLLOW","TARGET"):out("WITHDRAW","GAP");
 if(f.target_state==="MISSING")return f.estimate_usable===true?out("PREDICT","SHORT_MISSING"):out("WITHDRAW","NO_ESTIMATE");
 return out("WITHDRAW","TARGET_STATE");
}
window.d23Decide=decideJS;
function demo(card,id){
 if(id!=="D23-C05")return;
 const data=JSON.parse(A["scenarios.json"]),box=el("div",undefined,"teaching-demo"),sel=el("select"),lab=el("label","选择连续序列或D22独立案例"),next=el("button","下一帧"),reset=el("button","从首帧重新观察"),input=el("pre"),out=el("pre"),trace=el("pre");
 sel.id="caseSelect";lab.htmlFor=sel.id;input.id="caseInput";out.id="caseOutput";trace.id="cycleTrace";next.id="nextFrame";let i=0;
 for(const [v,label] of [["sequence","连续8帧"],...data.cases.map(c=>[c.id,c.id+" · "+c.title])]){let opt=el("option",label);opt.value=v;sel.append(opt);}
 function draw(){let rows=sel.value==="sequence"?data.sequence:data.cases.filter(c=>c.id===sel.value);let c=rows[i],f=c.input,actual=decideJS(f),{now_ms,...frame}=f;input.textContent=JSON.stringify(frame,null,2);trace.textContent="虚拟调度 now_ms="+now_ms+"\n1 source.read() → InputFrame\n2 映射字段 → gate.decide()\n3 Decision("+now_ms+", "+actual.join(", ")+")\n4 sink.write(result)\n5 return result\n累计成功读/写："+(i+1)+"/"+(i+1)+"（JS演示）";out.textContent=c.id+" · "+c.title+"\n独立预期："+c.expected.join(" / ")+"\nJS判定："+actual.join(" / ");next.disabled=i>=rows.length-1;}
 sel.onchange=()=>{i=0;draw();};next.onclick=()=>{i++;draw();};reset.onclick=()=>{i=0;draw();};draw();box.append(el("h3","逐帧观察代码执行链"),lab,sel,next,reset,input,trace,out);card.append(box);
}
for(const l of G){const a=el("a",l.id.slice(-2)+" · "+l.title);a.href="#"+l.id;$("lessonNav").append(a);const c=el("article",undefined,"card lesson-card");c.id=l.id;const s=el("div");s.dataset.scope=l.id;s.append(el("div",l.id,"overline"),el("h2",l.title));for(const p of l.paras)s.append(el("p",p));const w=el("div",undefined,"worked");w.append(el("h3","完整示范"),el("p",l.example));s.append(w);c.append(s);demo(c,l.id);const bridge=el("p",l.bridge,"bridge");c.append(bridge);$("lessonBody").append(c);}
const sr=el("a","源码与下载");sr.href="#source";$("lessonNav").append(sr);
for(const [title,url,why] of window.D23_CONTENT.sources){const p=el("p"),a=el("a",title);a.href=url;a.target="_blank";a.rel="noopener";p.append(a,document.createTextNode(" · "+why));$("sources").append(p);}
renderFile();updateMetrics();
// ZIP存储方式（无压缩）；CRC32与目录偏移按ZIP格式生成，UTF-8文本不经过二次转码。
function zip(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0;function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}function record(size,entries){const b=new Uint8Array(size),d=new DataView(b.buffer);for(const [p,v,n] of entries)n===2?d.setUint16(p,v,true):d.setUint32(p,v,true);return b;}for(const [name,value] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(value),c=crc(b);const h=record(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,0x21,2],[14,c,4],[18,b.length,4],[22,b.length,4],[26,n.length,2]]);const ch=record(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,0x21,2],[16,c,4],[20,b.length,4],[24,b.length,4],[28,n.length,2],[42,offset,4]]);parts.push(h,n,b);central.push(ch,n);offset+=h.length+n.length+b.length;}const size=central.reduce((a,b)=>a+b.length,0),count=Object.keys(files).length;return new Blob([...parts,...central,record(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,size,4],[16,offset,4]])],{type:"application/zip"});}
$("downloadZip").onclick=()=>{const u=URL.createObjectURL(zip(Object.fromEntries(Object.entries(A).map(([k,v])=>["D23-architecture-reference/"+k,v])))),a=el("a");a.href=u;a.download="D23-architecture-reference.zip";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};
