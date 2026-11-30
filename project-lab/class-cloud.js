"use strict";
// 使用独立记录文件，旧站 records.json 不读不写。令牌只用于指定私有仓库的 GitHub API。
(()=>{
 const root=new URL("../",location.href).pathname,oldKey="asw-cloud:"+root+":token",key="mini-adas-class-cloud:"+root,tokenKey=key+":token",cacheKey=key+":cache",baselineKey=key+":baseline",deviceKey=key+":device";
 const get=(k,store=localStorage)=>{try{return store.getItem(k)||""}catch{return ""}},put=(k,v,store=localStorage)=>{try{store.setItem(k,v)}catch{}},remove=(k,store=localStorage)=>{try{store.removeItem(k)}catch{}};
 let device=get(deviceKey)||(globalThis.crypto?.randomUUID?.()||"device-"+Date.now()+"-"+Math.random().toString(36).slice(2));put(deviceKey,device);
 const empty=()=>({schema:1,kind:"mini-adas-d20",devices:{}});
 const goodId=x=>typeof x==="string"&&!["__proto__","constructor","prototype"].includes(x)&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
 const validKey=k=>(/^(drafts|answers|files|logs|lessonNotes|classText|classMarks)\/[a-zA-Z0-9_-]{1,100}$/.test(k)&&goodId(k.split("/")[1]))||/^(checked|ownStatus|reference|lessonIndex|readLessons|annotations)$/.test(k);
 function validate(x){if(!x||x.schema!==1||x.kind!=="mini-adas-d20"||!x.devices||Array.isArray(x.devices)||Object.keys(x.devices).length>100)throw Error("云记录格式不正确");const o=empty();for(const [id,fields] of Object.entries(x.devices)){if(!goodId(id)||!fields||Array.isArray(fields)||Object.keys(fields).length>4000)throw Error("云记录字段不正确");o.devices[id]={};for(const [k,r] of Object.entries(fields)){if(!validKey(k)||!r||!Number.isFinite(r.t)||r.t<0||!Object.hasOwn(r,"v"))throw Error("云记录字段无效");o.devices[id][k]={t:r.t,v:r.v};}}return o;}
 let cache=empty();try{if(get(cacheKey))cache=validate(JSON.parse(get(cacheKey)));}catch{}
 let baseline={},flight=null,timer=null,queued=false,deferred=false,enabled=!!get(tokenKey,sessionStorage)||!!get(tokenKey),lastClock=0;
 const fields=["drafts","answers","files","logs","lessonNotes","classText","classMarks"],scalar=["checked","ownStatus","reference","lessonIndex","readLessons","annotations"];
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function flatten(s){const o={};for(const k of fields)for(const [n,v] of Object.entries(s[k]||{}))o[k+"/"+n]=v;for(const k of scalar){const v=s[k];if(v!==undefined&&v!==false&&v!==0&&v!=="not_run"&&!(Array.isArray(v)&&!v.length))o[k]=v;}return o;}
 function resolve(c){const all={};for(const [id,fs] of Object.entries(c.devices))for(const [k,r] of Object.entries(fs)){const a=all[k];if(!a||r.t>a.t||r.t===a.t&&id>a.id)all[k]={...r,id};}const o={};for(const [k,r] of Object.entries(all))if(r.v!==null)o[k]=r.v;return o;}
 function merge(a,b){const o=empty();for(const c of [a,b])for(const [id,fs] of Object.entries(c.devices)){o.devices[id]??={};for(const [k,r] of Object.entries(fs)){const old=o.devices[id][k];if(!old||r.t>old.t||r.t===old.t&&JSON.stringify(r.v)>JSON.stringify(old.v))o.devices[id][k]=r;}}return o;}
 function saveCache(){put(cacheKey,JSON.stringify(cache));}
 function capture(){const now=flatten(window.labState());cache.devices[device]??={};for(const k of new Set([...Object.keys(now),...Object.keys(baseline)])){if(!equal(now[k],baseline[k])){const current=cache.devices[device][k];const maxRemote=Math.max(0,...Object.values(cache.devices).map(fs=>fs[k]?.t||0));const t=Math.max(Date.now(),lastClock+1,(current?.t||0)+1,maxRemote+1);lastClock=t;cache.devices[device][k]={t,v:now[k]===undefined?null:now[k]};}}baseline=now;saveCache();put(baselineKey,JSON.stringify(baseline));}
 // On first launch migrate old local nonempty data only. Existing cloud cache supplies baseline on reload.
 try{baseline=get(baselineKey)?JSON.parse(get(baselineKey)):{};}catch{baseline={};}
 capture();
 function status(s){document.getElementById("labCloudStatus").textContent=s;document.getElementById("cloudMiniStatus").textContent=s;}
 function token(){return get(tokenKey,sessionStorage)||get(tokenKey);}
 function schedule(){clearTimeout(timer);if(enabled&&token())timer=setTimeout(()=>sync(),3000);}
 window.labCloudChanged=()=>{capture();schedule();};
 function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));}
 function encode(s){const a=new TextEncoder().encode(s);let b="";for(let i=0;i<a.length;i+=8192)b+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(b);}
 const path="/repos/chenyifan030206-png/asw-learning-records";
 async function req(p,method="GET",body){const res=await fetch("https://api.github.com"+p,{method,headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token(),"X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store"});if(!res.ok){const e=Error("GitHub HTTP "+res.status+"，请检查专用授权、网络或频率限制");e.status=res.status;throw e;}return res.json();}
 function apply(){if(window.labEditing?.()||document.activeElement?.matches("textarea,input:not([type=radio]):not([type=checkbox]),select")){deferred=true;return;}deferred=false;const flat=resolve(cache),s={version:1};for(const k of fields)s[k]={};for(const [k,v] of Object.entries(flat)){const i=k.indexOf("/");if(i<0)s[k]=v;else s[k.slice(0,i)][k.slice(i+1)]=v;}const current=flatten(window.labState());if([...new Set([...Object.keys(current),...Object.keys(flat)])].some(k=>!equal(current[k],flat[k])))window.labApplyRemote(s);baseline=flatten(window.labState());put(baselineKey,JSON.stringify(baseline));}
 document.addEventListener("focusout",()=>{if(deferred)setTimeout(()=>apply(),50);});
 async function sync(){if(!enabled||!token()){status("未连接云端；当前浏览器记录已保留。");return;}if(flight){queued=true;return flight;}clearTimeout(timer);flight=(async()=>{status("正在同步私人记录…");const repo=await req(path);if(repo.private!==true||repo.owner?.login!=="chenyifan030206-png"||repo.name!=="asw-learning-records")throw Error("目标不是指定私有记录仓库，停止上传");for(let n=0;n<3;n++){let file;try{file=await req(path+"/contents/project-lab-d20.json");}catch(e){if(e.status!==404)throw e;}const blob=file&&!file.content?await req(path+"/git/blobs/"+file.sha):file;const remote=blob?validate(JSON.parse(decode(blob.content))):empty();cache=merge(remote,cache);saveCache();const data=JSON.stringify(cache);if(data!==JSON.stringify(remote)){try{await req(path+"/contents/project-lab-d20.json","PUT",{message:"Sync Mini-ADAS D20 classroom records",content:encode(data),...(file?{sha:file.sha}:{})});}catch(e){if([409,422].includes(e.status)&&n<2)continue;throw e;}}apply();status("云同步成功 · "+new Date().toLocaleTimeString("zh-CN")+(deferred?" · 正在编辑，离开输入框后合并显示":""));return;}})().catch(e=>status("同步未完成："+e.message+"。本地记录仍保留。")).finally(()=>{flight=null;if(queued){queued=false;schedule();}});return flight;}
 async function connect(t,remember){if(!t){status("没有找到可用授权，请在首次连接中填写专用令牌。");return;}put(tokenKey,t,sessionStorage);if(remember)put(tokenKey,t);else remove(tokenKey);enabled=true;document.getElementById("labCloudToken").value="";await sync();}
 document.getElementById("labCloudReuse").onclick=()=>connect(get(oldKey,sessionStorage)||get(oldKey),!!get(oldKey));
 document.getElementById("labCloudConnect").onclick=()=>connect(document.getElementById("labCloudToken").value.trim(),document.getElementById("labCloudRemember").checked);
 document.getElementById("labCloudNow").onclick=()=>sync();
 document.getElementById("labCloudDisconnect").onclick=()=>{enabled=false;clearTimeout(timer);remove(tokenKey);remove(tokenKey,sessionStorage);status("本页已断开授权；旧站授权、云端和本机记录保留。");};
 setInterval(()=>{if(enabled&&!document.hidden)sync();},45000);window.addEventListener("focus",()=>{if(enabled)sync();});if(enabled)sync();
})();
