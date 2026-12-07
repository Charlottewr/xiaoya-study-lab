// The printed question and its tutor notes share one record.
const examItems=[
 {text:"已知一次函数 y = −3x + 6。写出它的斜率和纵截距，并判断 y 随 x 增大怎样变化。",topic:"斜率、纵截距与增减性",hint:"把表达式与 y = kx + b 对齐。先圈出乘在 x 前面的数，记得保留符号。",steps:"① 比较系数，得到 k = −3。\n② 令 x = 0，得到纵截距 b = 6。\n③ k < 0，所以 x 增大时 y 减小。",why:"x 每增加 1，函数值减少 3。例如 x 从 0 变为 1 时，y 从 6 变为 3。纵截距是 6，交点是 (0, 6)。"},
 {text:"直线经过 A(1, 5) 和 B(3, 9)。求这条直线的函数表达式，并检验点 C(4, 10) 是否在直线上。",topic:"两点确定解析式与代入检验",hint:"先从 A 走到 B，比较纵坐标和横坐标各增加多少。它们的变化量之比就是斜率。",steps:"① k = (9 − 5) / (3 − 1) = 2。\n② 代入 A 得 5 = 2 × 1 + b，所以 b = 3，直线为 y = 2x + 3。\n③ 代入 x = 4 得 y = 11，与 10 不相等，C 不在直线上。",why:"直线上的点必须满足同一个表达式。A 和 B 代入 y = 2x + 3 都成立；C 的纵坐标比直线上对应位置低 1。"},
 {text:"某地两种骑行套餐的费用分别为甲 y = 2x + 8 和乙 y = 3x + 2，其中 x 为骑行时长（小时），y 为总费用（元）。骑多久两者同价？超过这个时长应选哪种？",topic:"一次函数交点与方案比较",hint:"同价时，两种方案在同一个 x 下的 y 相等。先列等式，再比较两个方案每小时增加的费用。",steps:"① 令 2x + 8 = 3x + 2，解得 x = 6。\n② 两种方案骑 6 小时都花 20 元。\n③ 当 x > 6 时，乙减甲为 x − 6 > 0，所以甲更便宜。",why:"甲的起步费较高，但每小时少收 1 元。6 小时刚好抵消 6 元起步费差；之后时间越长，甲节省得越多。"}
];
const examSlug="linear-exam";
resources.push({slug:examSlug,course:"一次函数",subject:"初中数学",badge:"试卷",cover:"一次函数 · 单元检测",name:"八年级数学 · 一次函数单元试卷",text:examItems.map((q,i)=>(i+1)+". "+q.text).join("\n\n")});
function paperItems(doc){
 if(doc?.slug===examSlug)return examItems;
 return practiceSheets.get(doc?.slug)||sukeBooks.find(book=>book.slug===doc?.slug)?.items;
}
function examView(doc){
 const items=paperItems(doc), textbook=doc.course===sukeCourse;
 const heading=textbook?doc.name:"一次函数单元检测";
 return `<button data-open="catalog">← 资料库</button>${textbook?'<button data-open="course:苏科版九年级上册数学">返回教材目录</button>':''}<div class="paper-tools"><small>直接拖动框住题干，或点题号选题，再点「问小芽」。</small></div><section class="exam-sheet" id="exam-sheet"><p>${textbook?e(sukeCourse)+"　/　"+e(doc.cover):"初中数学　/　原创示例卷"}</p><h1>${e(heading)}</h1><div class="exam-meta">${textbook?items.length+" 道题":"八年级　·　3 道解答题　·　建议 15 分钟"}</div>${items.map((q,i)=>`<div class="exam-question" data-index="${i}"><button data-pick="${i}" aria-label="选中第 ${i+1} 题">${String(i+1).padStart(2,'0')}</button><div>${q.note?'<h3>'+e(q.section+" "+q.topic)+'</h3><p>'+e(q.note)+'</p>':''}${e(q.text)}${textbook?'<details><summary>给个提示</summary>'+e(q.hint)+'</details><details><summary>核对解析</summary>'+e(q.steps)+'</details>':''}</div></div>`).join('')}<div id="exam-marquee" hidden></div></section><div class="exam-selection" id="exam-selection" aria-live="polite"></div>`;
}
function examSelection(){
 const d=currentDoc();return Number.isInteger(d?.picked)?paperItems(d)?.[d.picked]:null;
}
function showExamSelection(){
 const box=$("exam-selection");if(!box)return;
 const d=currentDoc(),q=examSelection();
 document.querySelectorAll('.exam-question').forEach(el=>el.classList.toggle('picked',q&&Number(el.dataset.index)===d.picked));
 box.innerHTML=q?`<strong>已选第 ${d.picked+1} 题</strong> <button class="primary" data-ask-region>问小芽</button> ${solutionButton(sourceQuestion(d,q)||q)}${coneButton(q)} <button data-clear-region>取消选择</button>`:'';
}
function pickExam(i){
 closeTutor();currentDoc().picked=i;const t=tutorState();t.source="auto";save();showExamSelection();if(mode==="讲解")renderTutor();
}
function examReply(q,prompt,style){
 if(/为什么|为何|验证|检验|依据|举例/.test(prompt))return q.why;
 if(/答案|步骤|解法|怎么做|求解|解析|下一步|分步/.test(prompt))return q.steps;
 if(/考点|拆|总结/.test(prompt))return "这道题考查"+q.topic+"。\n"+q.hint;
 if(/提示|开始|思路|不懂|怎么想/.test(prompt))return q.hint;
 if(Array.from(prompt).some((c,i)=>i>0&&(q.text+q.topic+q.steps+q.why).includes(prompt.slice(i-1,i+1))))return style==="hint"?q.hint+"\n"+q.why:q.steps;
 return "当前题目的本地讲解支持提示、考点、解题步骤和检验思路。你可以问「为什么这样做」或「下一步怎么算」。";
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if('pick' in b.dataset){pickExam(Number(b.dataset.pick));}
 else if('askRegion' in b.dataset){showContextTutor(currentDoc(),"paper:"+currentDoc().id+":"+currentDoc().picked);const input=$("tutor-compose").elements.prompt;input.focus();input.scrollIntoView({block:"nearest"});}
 else if('clearRegion' in b.dataset){closeTutor();delete currentDoc().picked;save();showExamSelection();if(mode==="讲解")renderTutor();}
});
let drag=null;
document.addEventListener('pointerdown',ev=>{
 const sheet=ev.target.closest('#exam-sheet');
 if(ev.pointerType==='touch'&&!ev.target.closest('.exam-question'))return;
 if(!sheet||ev.button!==0||!ev.isPrimary||ev.target.closest('button,details'))return;
 drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId,sheet};sheet.setPointerCapture(ev.pointerId);
});
function selectionRect(ev){
 const rect=drag.sheet.getBoundingClientRect();
 const x=Math.max(rect.left,Math.min(ev.clientX,rect.right)),y=Math.max(rect.top,Math.min(ev.clientY,rect.bottom));
 return {left:Math.min(drag.x,x),top:Math.min(drag.y,y),right:Math.max(drag.x,x),bottom:Math.max(drag.y,y)};
}
document.addEventListener('pointermove',ev=>{
 if(!drag||ev.pointerId!==drag.id)return;
 const r=selectionRect(ev),sheet=drag.sheet.getBoundingClientRect(),box=$("exam-marquee");
 box.hidden=false;Object.assign(box.style,{left:r.left-sheet.left+'px',top:r.top-sheet.top+'px',width:r.right-r.left+'px',height:r.bottom-r.top+'px'});
});
function endSelection(ev){
 if(!drag||ev.pointerId!==drag.id)return;
 const r=selectionRect(ev),sheet=drag.sheet;drag=null;$("exam-marquee").hidden=true;
 if(ev.type==='pointercancel')return;
 let best=0,index=null,hits=0,textHit=false;
 for(const el of sheet.querySelectorAll('.exam-question')){
  const b=el.getBoundingClientRect(),area=Math.max(0,Math.min(b.right,r.right)-Math.max(b.left,r.left))*Math.max(0,Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top));
  if(area>0)hits++;
  if(area>best){
   best=area;index=Number(el.dataset.index);
   const text=el.lastElementChild.getBoundingClientRect();
   const overlap=Math.max(0,Math.min(text.right,r.right)-Math.max(text.left,r.left))*Math.max(0,Math.min(text.bottom,r.bottom)-Math.max(text.top,r.top));
   textHit=overlap>=Math.min(text.width*text.height*.25,1800);
  }
 }
 if(index!==null)pickExam(index);else notify("请框住一道题的题干，或点题号选择。");
 document.dispatchEvent(new CustomEvent("paper-region-finished",{detail:{index,valid:hits===1&&textHit}}));
}
document.addEventListener('pointerup',endSelection);
document.addEventListener('pointercancel',endSelection);
