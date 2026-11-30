"use strict";
window.ACC_DAY=22;
const G=window.D22_CONTENT.lessons,D={fields:[],template:"",refBrief:""}, A=window.D22_CONTENT.assets, KEY="mini-adas-project-lab:v1:d22",$=id=>document.getElementById(id);
let file="gate.py";
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
const empty=()=>({version:1,day:22,drafts:{},answers:{},checked:false,files:{},annotations:[],logs:{},ownStatus:"not_run",reference:false,lessonIndex:0,readLessons:[],lessonNotes:{},studyNotes:"",studyFeedback:"",readingMarks:[]});
function normalize(s){if(s?.version!==1||s.day!==22)throw Error("不是D22记录");const n=empty();for(const k of ["studyNotes","studyFeedback"])if(typeof s[k]==="string")n[k]=s[k].slice(0,100000);for(const k of Object.keys(A))if(typeof s.files?.[k]==="string")n.files[k]=s.files[k].slice(0,200000);n.readLessons=Array.isArray(s.readLessons)?s.readLessons.filter(id=>G.some(l=>l.id===id)):[];n.readingMarks=Array.isArray(s.readingMarks)?s.readingMarks.filter(m=>m&&typeof m.id==="string"&&(G.some(l=>l.id===m.scope)||Object.keys(A).some(k=>"code:"+k===m.scope))&&typeof m.quote==="string"&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&["yellow","green","blue"].includes(m.color)).map(m=>({id:m.id,scope:m.scope,quote:m.quote.slice(0,10000),start:m.start,end:m.end,color:m.color,comment:String(m.comment||"").slice(0,10000),updated:String(m.updated||""),deleted:!!m.deleted})):[];return n;}
let state=empty();try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw));}catch(e){$("saveStatus").textContent="原记录读取失败，建议先备份";}
function updateMetrics(){$("readCount").textContent=state.readLessons.length?"已记录阅读（非能力验收）":"";}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));$("saveStatus").textContent="本地已保存 · "+new Date().toLocaleTimeString();}catch{$("saveStatus").textContent="保存失败，请导出备份";}updateMetrics();window.dispatchEvent(new Event("project-record-changed"));}
function download(name,text,type="text/plain;charset=utf-8"){const u=URL.createObjectURL(new Blob([text],{type})),a=el("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function feedbackText(){return "D22 学习反馈（阅读不代表本地运行）\n\n我的理解与问题：\n"+state.studyNotes+"\n\n建议：\n"+state.studyFeedback+"\n\n划线批注：\n"+state.readingMarks.filter(m=>!m.deleted).map(m=>m.scope+"："+m.quote+"\n疑问："+m.comment).join("\n\n")+"\n\n个人代码副本：\n"+Object.entries(state.files).map(([k,v])=>k+"\n"+v).join("\n\n");}
async function copyFeedback(){try{await navigator.clipboard.writeText(feedbackText());$("saveStatus").textContent="已复制，可发给老师";}catch{download("D22-learning-feedback.md",feedbackText());}}
$("copyFeedback").onclick=copyFeedback;$("copySide").onclick=copyFeedback;$("jumpNotebook").onclick=()=>$("notebook").scrollIntoView({block:"start"});
$("finishReading").onclick=()=>{state.readLessons=G.map(l=>l.id);persist();};
$("backup").onclick=()=>download("mini-adas-D22-backup.json",JSON.stringify(state,null,2),"application/json");
$("restore").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5e6)throw Error("备份过大");const n=normalize(JSON.parse(await f.text()));if(!confirm("恢复D22记录？请先备份当前内容。"))return;state=n;persist();refreshD22Files();window.dispatchEvent(new Event("project-record-restored"));}catch(err){alert(err.message);}finally{e.target.value="";}};
function refreshD22Files(){if(document.activeElement!==$("personalFile"))$("personalFile").value=state.files[file]??A[file];}
window.refreshD21Files=refreshD22Files;
for(const k of Object.keys(A)){const opt=el("option",k);opt.value=k;$("fileSelect").append(opt);}
function renderFile(){file=$("fileSelect").value;$("fileSource").textContent=A[file];$("fileSource").dataset.scope="code:"+file;refreshD22Files();if(window.renderReadingMarks)window.renderReadingMarks();}
$("fileSelect").onchange=renderFile;$("personalFile").oninput=()=>{state.files[file]=$("personalFile").value;persist();};$("exportFile").onclick=()=>download("D22-personal-"+file,$("personalFile").value);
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
window.d22Decide=decideJS;
function demo(card,id){
 if(id!=="D22-C04")return;
 const b=el("div",undefined,"teaching-demo"),sel=el("select"),lab=el("label","选择老师编写的测试案例"),input=el("pre"),path=el("p"),out=el("pre"),status=el("p");
 sel.id="caseSelect";lab.htmlFor=sel.id;input.id="caseInput";out.id="caseOutput";status.id="caseStatus";
 const cases=JSON.parse(A["cases.json"]);
 for(const c of cases){const opt=el("option",c.id+" · "+c.title);opt.value=c.id;sel.append(opt);}
 function draw(){const c=cases.find(x=>x.id===sel.value),actual=decideJS(c.input);input.textContent=JSON.stringify(c.input,null,2);path.textContent="对应需求 "+c.requirements.join("、")+"；age_ms="+(Number.isSafeInteger(c.input.sample_ms)?c.input.now_ms-c.input.sample_ms:"不适用");out.textContent="独立预期："+c.expected.join(" / ")+"\nJS演算："+actual.join(" / ");status.textContent=JSON.stringify(actual)===JSON.stringify(c.expected)?"本案例JS对账一致（非本地Python）":"不一致，请检查";}sel.onchange=draw;draw();
 b.append(el("h3","交互代码演示：不计分，不要求逐个答题"),lab,sel,input,path,out,status);card.append(b);
}
for(const l of G){const a=el("a",l.id.slice(-2)+" · "+l.title);a.href="#"+l.id;$("lessonNav").append(a);const c=el("article",undefined,"card lesson-card");c.id=l.id;const s=el("div");s.dataset.scope=l.id;s.append(el("div",l.id,"overline"),el("h2",l.title));for(const p of l.paras)s.append(el("p",p));const w=el("div",undefined,"worked");w.append(el("h3","完整示范"),el("p",l.example));s.append(w);c.append(s);demo(c,l.id);const bridge=el("p",l.bridge,"bridge");c.append(bridge);$("lessonBody").append(c);}
const sr=el("a","源码与下载");sr.href="#source";$("lessonNav").append(sr);
for(const [title,url,why] of window.D22_CONTENT.sources){const p=el("p"),a=el("a",title);a.href=url;a.target="_blank";a.rel="noopener";p.append(a,document.createTextNode(" · "+why));$("sources").append(p);}
renderFile();updateMetrics();
// ZIP存储方式（无压缩）；CRC32与目录偏移按ZIP格式生成，UTF-8文本不经过二次转码。
function zip(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0;function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}function record(size,entries){const b=new Uint8Array(size),d=new DataView(b.buffer);for(const [p,v,n] of entries)n===2?d.setUint16(p,v,true):d.setUint32(p,v,true);return b;}for(const [name,value] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(value),c=crc(b);const h=record(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,0x21,2],[14,c,4],[18,b.length,4],[22,b.length,4],[26,n.length,2]]);const ch=record(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,0x21,2],[16,c,4],[20,b.length,4],[24,b.length,4],[28,n.length,2],[42,offset,4]]);parts.push(h,n,b);central.push(ch,n);offset+=h.length+n.length+b.length;}const size=central.reduce((a,b)=>a+b.length,0),count=Object.keys(files).length;return new Blob([...parts,...central,record(22,[[0,0x06054b50,4],[8,count,2],[10,count,2],[12,size,4],[16,offset,4]])],{type:"application/zip"});}
$("downloadZip").onclick=()=>{const u=URL.createObjectURL(zip(A)),a=el("a");a.href=u;a.download="D22-requirements-reference.zip";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};
