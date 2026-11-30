"use strict";
const G=window.ACC_GUIDED;
const D=window.ACC_DATA, KEY="mini-adas-project-lab:v1:d20";
const $=id=>document.getElementById(id);
const empty=()=>({version:1,drafts:{},answers:{},checked:false,files:{},annotations:[],logs:{},ownStatus:"not_run",reference:false,lessonIndex:0,readLessons:[],lessonNotes:{},studyNotes:"",studyFeedback:"",readingMarks:[]});
let state=empty(),file="template",storageOK=true;
const safeStrings=(value,keys)=>Object.fromEntries(keys.filter(k=>typeof value?.[k]==="string").map(k=>[k,value[k].slice(0,200000)]));
const logDefs=[["action","本人完成的操作"],["ai","AI辅助及本人审查方式"],["expected","独立预期及理由"],["observed","实际结果、命令、日志路径（没有则写未执行）"],["problem","遇到的问题、证据及待验证根因"],["next","遗留问题与下一步"],["oral","60–90秒本人项目口述"]];
function normalize(s){
 if(!s||s.version!==1)throw Error("不是本工作台的v1备份");
 let n=empty();n.drafts=safeStrings(s.drafts,D.fields.map(x=>x[0]));
 n.files=safeStrings(s.files,["template","reference"]);
 n.logs=safeStrings(s.logs,["terminal",...logDefs.map(x=>x[0])]);
 n.answers={}; for(const c of D.cases)if(D.choices.some(x=>x[0]===s.answers?.[c[0]]))n.answers[c[0]]=s.answers[c[0]];
 for(const q of D.quiz)if(["0","1","2"].includes(s.answers?.[q[0]]))n.answers[q[0]]=s.answers[q[0]];
 n.checked=s.checked===true;n.reference=s.reference===true;
 n.lessonIndex=Number.isInteger(s.lessonIndex)&&s.lessonIndex>=0&&s.lessonIndex<G.length?s.lessonIndex:0;
 n.readLessons=Array.isArray(s.readLessons)?[...new Set(s.readLessons.filter(id=>G.some(l=>l.id===id)))]:[];
 n.lessonNotes=safeStrings(s.lessonNotes,G.map(l=>l.id));
 n.studyNotes=typeof s.studyNotes==="string"?s.studyNotes.slice(0,100000):"";n.studyFeedback=typeof s.studyFeedback==="string"?s.studyFeedback.slice(0,100000):"";
 n.readingMarks=Array.isArray(s.readingMarks)?s.readingMarks.filter(m=>m&&typeof m.id==="string"&&G.some(l=>l.id===m.scope)&&typeof m.quote==="string"&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&["yellow","green","blue"].includes(m.color)).map(m=>({id:m.id,scope:m.scope,quote:m.quote.slice(0,10000),start:m.start,end:m.end,color:m.color,comment:String(m.comment||"").slice(0,10000),updated:String(m.updated||""),deleted:!!m.deleted})):[];
 n.ownStatus=["not_run","attempted","blocked","fail"].includes(s.ownStatus)?s.ownStatus:"not_run";
 n.annotations=Array.isArray(s.annotations)?s.annotations.filter(a=>a&&["template","reference"].includes(a.file)&&typeof a.quote==="string"&&typeof a.note==="string").slice(0,500).map(a=>({file:a.file,quote:a.quote.slice(0,4000),note:a.note.slice(0,8000)})):[];
 return n;
}
try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw));}catch(e){storageOK=false;}
function persist(){try{if(!storageOK)throw Error("storage unavailable");localStorage.setItem(KEY,JSON.stringify(state));$("saveStatus").textContent="已保存 · "+new Date().toLocaleTimeString();}catch(e){$("saveStatus").textContent="自动保存不可用，请导出备份";}updateMetrics();window.dispatchEvent(new Event("project-record-changed"));}
function correctCount(){return D.cases.filter(c=>state.answers[c[0]]===c[3]).length+D.quiz.filter(q=>state.answers[q[0]]===String(q[3])).length;}
function updateMetrics(){$("readCount").textContent=state.readLessons.length+"/"+G.length;$("draftCount").textContent=D.fields.filter(f=>state.drafts[f[0]]?.trim()).length+"/8";$("quizCount").textContent=(state.checked?correctCount():0)+"/14";}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function download(name,text,type="text/plain;charset=utf-8"){const u=URL.createObjectURL(new Blob([text],{type}));const a=el("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function tab(name){for(const p of document.querySelectorAll(".pane"))p.hidden=p.id!==name;for(const b of document.querySelectorAll("[data-tab]")){b.classList.toggle("active",b.dataset.tab===name);b.setAttribute("aria-current",b.dataset.tab===name?"page":"false");}location.hash=name;}
for(const b of document.querySelectorAll("[data-tab]"))b.addEventListener("click",()=>tab(b.dataset.tab));
window.addEventListener("hashchange",()=>{const n=location.hash.slice(1);if(["learn","work","docs","lab","evidence","roadmap"].includes(n))tab(n);});
function renderFields(){$("fields").replaceChildren();for(const f of D.fields){let card=el("article",undefined,"card");let label=el("label",f[1]);label.htmlFor="draft-"+f[0];let t=el("textarea");t.id=label.htmlFor;t.rows=5;t.value=state.drafts[f[0]]||"";t.addEventListener("input",()=>{state.drafts[f[0]]=t.value;persist();});let hint=el("details");hint.append(el("summary","需要一点提示"),el("p",f[3]));const guide=G.find(l=>l.field===f[0]);const sample=el("div",undefined,"worked");sample.append(el("b","老师示范 · 先理解，再用自己的话写"),el("p",guide?guide.model:"本项目只做电脑仿真的纵向ACC，不做真实执行器、横向控制、量产AEB或多目标感知。"));card.append(label,el("p",guide?guide.prompt:f[2]),sample,t,hint);t.placeholder="写1–3句话，或者记录你不懂的地方";$("fields").append(card);}}
function brief(){return "# Mini-ADAS ACC · D20 本人项目章程\n\n任务 ACC-DEV-001（教学模拟）；草案，待审查。\n\n"+D.fields.map(f=>"## "+f[1]+"\n"+(state.drafts[f[0]]||"（未填写）")).join("\n\n")+"\n";}
$("exportBrief").onclick=()=>download("D20-project-brief.md",brief());
function renderFile(){file=$("fileSelect").value;const locked=file==="reference"&&!state.reference;$("referenceLock").hidden=!locked;$("fileArea").hidden=locked;let src=file==="template"?D.template:D.refBrief;$("fileSource").textContent=src;$("personalFile").value=state.files[file]??src;$("annotationText").value="";renderAnnotations();}
$("fileSelect").onchange=renderFile;$("reveal").onclick=()=>{state.reference=true;persist();renderFile();};
$("personalFile").oninput=()=>{state.files[file]=$("personalFile").value;persist();};
$("saveAnnotation").onclick=()=>{let t=$("personalFile"),quote=t.value.slice(t.selectionStart,t.selectionEnd),note=$("annotationText").value.trim();if(!quote.trim()||!note){alert("请选择文字并填写批注");return;}state.annotations.push({file,quote,note});$("annotationText").value="";persist();renderAnnotations();};
function renderAnnotations(){$("annotations").replaceChildren();state.annotations.forEach((a,i)=>{if(a.file!==file)return;const n=el("div",undefined,"note");const q=el("q",a.quote),p=el("p",a.note),b=el("button","删除此批注");b.onclick=()=>{state.annotations.splice(i,1);persist();renderAnnotations();};n.append(q,p,b);$("annotations").append(n);});}
$("exportFile").onclick=()=>download("D20-"+file+"-personal.md",$("personalFile").value);
function answerCard(id,title,body,options,correct,why){const card=el("article",undefined,"card"),head=el("h3",id+" · "+title);card.append(head);if(body)card.append(el("p",body));for(const [value,label] of options){const lab=el("label",undefined,"choice"),r=el("input");r.type="radio";r.name=id;r.value=value;r.checked=state.answers[id]===value;r.addEventListener("change",()=>{state.answers[id]=value;state.checked=false;persist();hideFeedback();});lab.append(r,el("span",label));card.append(lab);}const fb=el("div",undefined,"answer");fb.dataset.feedback=id;fb.hidden=!state.checked||state.answers[id]===undefined;fb.classList.toggle("correct",state.answers[id]===correct);fb.textContent=(state.answers[id]===correct?"判断正确：":"需要复核：")+why;card.append(fb);return card;}
function hideFeedback(){for(const n of document.querySelectorAll("[data-feedback]"))n.hidden=true;$("evalResult").textContent="已修改答案，请重新检查";}
function renderLab(){$("cases").replaceChildren();$("quiz").replaceChildren();for(const c of D.cases)$("cases").append(answerCard(c[0],c[1],c[2],D.choices,c[3],c[4]));for(const q of D.quiz)$("quiz").append(answerCard(q[0],q[1],null,q[2].map((x,i)=>[String(i),x]),String(q[3]),q[4]));$("evalResult").textContent=state.checked?"正确 "+correctCount()+"/14；未答 "+(14-Object.keys(state.answers).length)+"；仅在线练习。":"";}
$("evaluate").onclick=()=>{state.checked=true;persist();renderLab();};
function renderLogs(){for(const l of logDefs){let label=el("label",l[1]);label.htmlFor="log-"+l[0];let t=el("textarea");t.id=label.htmlFor;t.rows=4;t.dataset.log=l[0];$("logs").append(label,t);}for(const t of document.querySelectorAll("[data-log]")){t.value=state.logs[t.dataset.log]||"";t.oninput=()=>{state.logs[t.dataset.log]=t.value;persist();};}$("ownStatus").value=state.ownStatus;}
$("ownStatus").onchange=()=>{state.ownStatus=$("ownStatus").value;persist();};
function evidence(){return "# D20 个人工程记录\n\n浏览器检查："+(state.checked?correctCount()+"/14":"未检查")+"；本人独立任务："+state.ownStatus+"；真实编译/SIL：未验证。\n\n"+[["terminal","环境预检"],...logDefs].map(l=>"## "+l[1]+"\n"+(state.logs[l[0]]||"未填写")).join("\n\n")+"\n\n"+brief();}
$("exportEvidence").onclick=()=>download("D20-evidence.md",evidence());
$("backup").onclick=()=>download("mini-adas-D20-backup.json",JSON.stringify(state,null,2),"application/json;charset=utf-8");
$("restore").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5e6)throw Error("备份超过5MB");const s=normalize(JSON.parse(await f.text()));if(!confirm("用备份替换本工作台当前记录？建议先导出当前记录。"))return;state=s;storageOK=true;persist();renderFields();renderFile();renderLab();renderLesson();window.dispatchEvent(new Event("project-record-restored"));for(const t of document.querySelectorAll("[data-log]"))t.value=state.logs[t.dataset.log]||"";$("ownStatus").value=state.ownStatus;}catch(err){alert("无法导入："+err.message);}finally{e.target.value="";}};
function renderRoad(){const q=$("search").value.trim().toLowerCase();$("roadRows").replaceChildren();for(const r of D.roadmap.filter(r=>r.join(" ").toLowerCase().includes(q))){let div=el("div",undefined,"roadrow"),right=el("div");right.append(el("h4",r[1]),el("p","产物："+r[2]),el("p","独立验收："+r[3]));div.append(el("b",r[0]+(r[0]==="D20"?" · 当前":"")),right);$("roadRows").append(div);}}
for(const m of D.milestones){const div=el("div",undefined,"mile");div.append(el("b",m[0]+" / D"+m[1]),el("span",m[2]),el("span","未验收"));$("milestones").append(div);}
$("search").oninput=renderRoad;
renderFields();renderFile();renderLab();renderLogs();renderRoad();renderLesson();updateMetrics();$("saveStatus").textContent=storageOK?"当前浏览器 · 自动保存开启":"无法读取本地记录，请先导出或导入备份";tab(["learn","work","docs","lab","evidence","roadmap"].includes(location.hash.slice(1))?location.hash.slice(1):"learn");


function renderLesson(){
 const nav=$("lessonNav"),body=$("lessonBody");nav.replaceChildren();body.replaceChildren();
 G.forEach((l,i)=>{const a=el("a",l.id+" · "+l.title);a.href="#"+l.id;a.onclick=e=>{e.preventDefault();$("chapter-"+l.id).scrollIntoView({behavior:"smooth",block:"start"});};nav.append(a);
 const card=el("article",undefined,"card lesson-card");card.id="chapter-"+l.id;const reading=el("div");reading.dataset.scope=l.id;
 reading.append(el("div",l.id,"overline"),el("h2",l.title));
 for(const p of l.paras)reading.append(el("p",p));
 const demo=el("div",undefined,"worked");demo.append(el("h3",l.demonstration[0]),el("p",l.demonstration[1]));reading.append(demo);
 const ex=el("div",undefined,"worked");ex.append(el("h3","工程师的具体做法"),el("p",l.example.replaceAll("\\n","\n")));reading.append(ex);
 reading.append(el("p",l.bridge,"bridge"));card.append(reading);body.append(card);
 });
 $("teacherBrief").textContent=D.refBrief;
 if(window.renderReadingMarks)window.renderReadingMarks();
}
$("finishReading").onclick=()=>{state.readLessons=G.map(l=>l.id);persist();$("finishReading").textContent="已记录本课阅读（非能力验收）";};
function feedbackText(){return "D20 学习反馈（阅读，不代表本地编译/SIL通关）\n\n我的理解与提问：\n"+state.studyNotes+"\n\n课程建议：\n"+state.studyFeedback+"\n\n划线批注：\n"+state.readingMarks.filter(m=>!m.deleted).map(m=>m.scope+"："+m.quote+"\n疑问："+m.comment).join("\n\n")+"\n\n旧版逐节疑问：\n"+G.map(l=>l.id+"："+(state.lessonNotes[l.id]||"")).join("\n")+"\n\n"+evidence();}
async function copyFeedback(){try{await navigator.clipboard.writeText(feedbackText());$("saveStatus").textContent="学习反馈已复制，可粘贴到对话";}catch{download("D20-learning-feedback.md",feedbackText());}}
$("copyFeedback").onclick=copyFeedback;$("copySide").onclick=copyFeedback;$("exportFeedback").onclick=()=>download("D20-learning-feedback.md",feedbackText());
