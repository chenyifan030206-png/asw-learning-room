"use strict";
// 通用逐行词典。解释位于独立弹窗，源码区域的textContent保持字节对应，不污染划线偏移。
window.CodeDictionary=(()=>{
 const dialog=document.getElementById("lineDictionary"),title=document.getElementById("dictTitle"),code=document.getElementById("dictCode"),explain=document.getElementById("dictExplanation"),hint=document.getElementById("dictHint");
 let selected=null;
 function close(){if(dialog.open)dialog.close();}
 function open(name,i,row,entry){
   if(window.getSelection()&&!window.getSelection().isCollapsed)return;
   if(!document.getElementById("markPopup").hidden)return;
   selected?.classList.remove("dict-active");selected=row;row.classList.add("dict-active");
   title.textContent=name+" · 第 "+(i+1)+" 行";
   code.textContent=entry.line||"（空行）";explain.textContent=entry.explanation;
   if(!dialog.open)dialog.showModal();
 }
 dialog.addEventListener("close",()=>{selected?.classList.remove("dict-active");selected=null;});
 document.getElementById("dictClose").onclick=close;
 function render(node,name,source,dict){
   close();node.replaceChildren();const data=dict[name];
   const lines=source.endsWith("\n")?source.slice(0,-1).split("\n"):source.split("\n");
   if(!data||data.length!==lines.length||data.some((e,i)=>e.line!==lines[i]||!e.explanation)){
     node.classList.remove("dictionary-source");node.textContent=source;
     hint.textContent=data?"词典版本与源码不匹配，已停用解释。":"此文件为说明文档，可直接阅读；代码与JSON数据支持逐行词典。";return;
   }
   node.classList.add("dictionary-source");
   hint.textContent="点击任意源码行或行号查看解释（"+data.length+" 行）。拖动选中文字仍可划线；键盘可用Tab、Enter或空格。";
   data.forEach((entry,i)=>{
     const row=document.createElement("span");row.className="dict-line";row.dataset.line=String(i+1);
     row.setAttribute("role","button");row.setAttribute("tabindex","0");row.setAttribute("aria-label","查看第"+(i+1)+"行："+(entry.line.trim()||"空行"));
     row.textContent=entry.line;
     row.addEventListener("click",()=>open(name,i,row,entry));
     row.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(name,i,row,entry);}});
     node.append(row);
     if(i<data.length-1||source.endsWith("\n"))node.append(document.createTextNode("\n"));
   });
 }
 return {render,close};
})();