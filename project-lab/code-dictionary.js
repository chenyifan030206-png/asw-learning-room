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

 // 教学用轻量语法着色：逐个词法片段保留原字符；支持跨行三引号、注释、字符串、关键字、数字等。
 function colorizer(name){
   let triple=null;
   const python=name.endsWith(".py"),json=name.endsWith(".json"),c=name.endsWith(".c");
   const keywords=new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(" "));
   const builtins=new Set("bool int float str object list dict tuple set len type print zip range super enumerate abs min max sum isinstance open Exception ValueError TypeError OverflowError EOFError OSError FileNotFoundError SystemExit".split(" "));
   return function paint(row,line){
     const emit=(text,kind)=>{if(!text)return;if(!kind){row.append(document.createTextNode(text));return;}const span=document.createElement("span");span.className="tok-"+kind;span.textContent=text;row.append(span);};
     if(!python&&!json&&!c){emit(line,name===".gitignore"&&line.trimStart().startsWith("#")?"comment":"");return;}
     let i=0,decl="";
     while(i<line.length){
       const rest=line.slice(i);
       if(triple){const end=line.indexOf(triple,i);if(end<0){emit(rest,"string");break;}emit(line.slice(i,end+3),"string");i=end+3;triple=null;continue;}
       if((python&&rest.startsWith("#"))||(c&&(rest.startsWith("//")||rest.startsWith("/*")))){emit(rest,"comment");break;}
       const start=rest.match(python?/^(?:[rRuUbBfF]{0,2})("""|'''|"|')/:/^(")/);
       if(start){const quote=start[1];let j=i+start[0].length,closed=false;while(j<line.length){if(line[j]==="\\"){j+=2;continue;}if(line.startsWith(quote,j)){j+=quote.length;closed=true;break;}j++;}j=Math.min(j,line.length);if(!closed&&quote.length===3)triple=quote;emit(line.slice(i,j),json&&/^\s*:/.test(line.slice(j))?"key":"string");i=j;continue;}
       const num=rest.match(/^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?)/);
       if(num){emit(num[0],"number");i+=num[0].length;continue;}
       const word=rest.match(/^[A-Za-z_]\w*/);
       if(word){const w=word[0];let k="";if(json&&["true","false","null"].includes(w))k="literal";else if(c){k=["int","double","void","return","char","float","if","else"].includes(w)?"keyword":/^\s*\(/.test(rest.slice(w.length))?"function":"identifier";}else if(python){if(decl){k=decl;decl="";}else if(["True","False","None"].includes(w))k="literal";else if(keywords.has(w)){k="keyword";if(w==="def")decl="function";if(w==="class")decl="type";}else if(builtins.has(w))k="type";else if(/^\s*\(/.test(rest.slice(w.length)))k="function";else if(/^[A-Z][A-Z_0-9]*$/.test(w))k="constant";else k="identifier";}emit(w,k);i+=w.length;continue;}
       const ws=rest.match(/^\s+/);if(ws){emit(ws[0]);i+=ws[0].length;continue;}
       emit(line[i],/[()[\]{}:.,=+\-*/<>!%@&|^~]/.test(line[i])?"operator":"");i++;
     }
   };
 }

 function render(node,name,source,dict){
   close();node.replaceChildren();const data=dict[name];
   const lines=source.endsWith("\n")?source.slice(0,-1).split("\n"):source.split("\n");
   if(!data||data.length!==lines.length||data.some((e,i)=>e.line!==lines[i]||!e.explanation)){
     node.classList.remove("dictionary-source");node.textContent=source;
     hint.textContent=data?"词典版本与源码不匹配，已停用解释。":"此文件为说明文档，可直接阅读；代码与JSON数据支持逐行词典。";return;
   }
   node.classList.add("dictionary-source");
   hint.textContent="点击任意源码行或行号查看解释；长行自动折行（"+data.length+" 行）。拖动选中文字仍可划线；键盘可用Tab、Enter或空格。";
   const paint=colorizer(name);
   data.forEach((entry,i)=>{
     const row=document.createElement("span");row.className="dict-line";row.dataset.line=String(i+1);
     row.setAttribute("role","button");row.setAttribute("tabindex","0");row.setAttribute("aria-label","查看第"+(i+1)+"行："+(entry.line.trim()||"空行"));
     const indent=(entry.line.match(/^[ \t]*/)||[""])[0];let cols=0;for(const ch of indent)cols+=ch==="\t"?4-cols%4:1;
     row.style.setProperty("--indent-cols",String(cols));
     paint(row,entry.line);
     row.addEventListener("click",()=>open(name,i,row,entry));
     row.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(name,i,row,entry);}});
     node.append(row);
     if(i<data.length-1||source.endsWith("\n"))node.append(document.createTextNode("\n"));
   });
 }
 return {render,close};
})();