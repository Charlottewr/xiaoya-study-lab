// Conversation records belong to the active workspace. Each answer keeps its own source.
function tutorState() {
  const s = space();
  s.tutor ||= {threads:[], active:null, source:"auto", style:"hint"};
  const t = s.tutor;
  if (!t.threads.length) startThread(t);
  return t;
}
function startThread(t) {
  const thread = {id:id(), title:"新对话", turns:[]};
  t.threads.unshift(thread);
  t.active=thread.id;
  return thread;
}
function selectedSource(t) {
  if(space().active==="review-space")return currentSource();
  if(t.source==="auto") return currentSource();
  return space().docs.find(d=>d.id===t.source);
}
const tutorPending = new WeakMap();
const tutorDrafts = new WeakMap();
function extraDocs(thread,source) {
  return (thread.extraSources||[]).map(id=>space().docs.find(d=>d.id===id)).filter(d=>d&&d.id!==source?.id).slice(0,2);
}
function currentTutorContext(t,thread) {
  const source=selectedSource(t);
  const picked=source && source.id===currentDoc()?.id ? examSelection() : null;
  const name=source?source.name+(picked?' · 第 '+(source.picked+1)+' 题':''):'';
  const extras=extraDocs(thread,source);
  const signature=JSON.stringify([source?.id||'',name,...extras.map(d=>d.id)]);
  return {source,picked,name,extras,signature};
}
function replyMarkup(text){
  return String(text||'').split(/\n\s*\n/).filter(Boolean).map(line=>{
    const safe=e(line).replace(/\*\*([^*\n]{1,160})\*\*/g,'<strong>$1</strong>').replace(/`([^`\n]{1,140})`/g,'<code>$1</code>');
    return '<p>'+safe+'</p>';
  }).join('');
}
function sourceChip(doc,name){
  return '<span class="sprout-chip">'+sproutIcon('book')+'<span title="'+e(name)+'">'+e(name)+'</span><button type="button" data-unlink="'+e(doc.id)+'" aria-label="移除引用 '+e(name)+'">×</button></span>';
}
function turnView(turn,i){
  const sources=[turn.source,...(turn.extraRefs||[])].filter(Boolean);
  return `<article class="turn"><p class="utterance">${e(turn.prompt)}</p><div class="sprout-author">${sproutIcon('sprout')}<b>小芽</b><small>${turn.engine==="deepseek"?"DeepSeek 在线讲解":"本地提示"}</small></div>
    ${turn.notice?'<p class="tutor-error">'+e(turn.notice)+'</p>':''}<div class="reply">${replyMarkup(turn.reply)}</div>${renderPages(turn.pages)}
    ${sources.map((s,j)=>`<details class="sprout-cite"><summary>参考资料 · ${e(s.name)}</summary><p class="source">${e(j?s.excerpt:turn.excerpt||"仅关联标题")}</p><button data-tutor-origin="${i}" data-cite-index="${j}">打开原文</button></details>`).join('')}
    <div class="sprout-turn-actions"><button data-copy-turn="${i}">复制回复</button><button data-save-turn="${i}">插入笔记</button></div></article>`;
}
function renderTutor() {
  const t=tutorState(),thread=t.threads.find(x=>x.id===t.active);
  const {source,picked,name,extras,signature}=currentTutorContext(t,thread);
  const waiting=tutorPending.get(thread),card=teachingCard(source,picked||space().problems?.[space().active]?.q);
  const currentBank=sourceQuestion(source,picked);
  const sibling=currentBank&&nextSibling(currentBank);
  const latest=thread.turns.at(-1);
  const options=threads=>threads.map(x=>`<option value="${e(x.id)}" ${x===thread?'selected':''}>${e(x.title)}</option>`).join('');
  const favorites=t.threads.filter(x=>x.starred);
  const history=(favorites.length?'<optgroup label="已收藏">'+options(favorites)+'</optgroup>':'')+options(t.threads.filter(x=>!x.starred));
  const follows=source?.review && latest?.signature!==signature ? source.review.prompts : latest?.signature===signature&&latest.followups?.length?latest.followups:localFollowups(card,picked,source);
  const legacyCard=latest && !Object.hasOwn(latest,"pages") && card && latest.source?.id===source?.id
    ? renderPages(card.pages) : "";
  const attached=[source,...extras].filter(Boolean);
  const sourcePicker=`<details class="sprout-picker"><summary aria-label="添加引用资料" title="添加引用资料">@</summary><div class="sprout-menu"><label>引用资料<select id="tutor-source"><option value="">选择资料…</option><option value="auto">跟随当前内容</option>${space().docs.filter(d=>!attached.some(a=>a.id===d.id)).map(d=>'<option value="'+e(d.id)+'">'+e(d.name)+'</option>').join('')}</select></label><small>最多引用 3 份资料</small></div></details>`;
  const welcome=source?.review ? '<div class="sprout-welcome"><div class="sprout-author">'+sproutIcon('sprout')+'<b>小芽</b><small>考后复盘</small></div><p>'+e(source.review.welcome)+'</p></div>' : source?`<div class="sprout-welcome"><div class="sprout-author">${sproutIcon('sprout')}<b>小芽</b><small>一起读题</small></div><p>${picked?'我们先看这道题。':'我们从这份资料开始。'}${picked?e(picked.text.split('\n')[0]):e(source.name)}</p>${renderPages(card?.pages)}</div>`:'<div class="sprout-welcome"><div class="sprout-author">'+sproutIcon('sprout')+'<b>小芽</b></div><p>从哪里开始？写下你的问题，或点 @ 引用学习资料。</p></div>';
  const activeMode=tutorConnection.online?'DeepSeek 已连接':'连接在线模型';
  $('tool').innerHTML=`<div class="sprout-chat"><div class="sprout-thread"><select id="tutor-history" aria-label="对话记录">${history}</select><button type="button" data-start-thread title="新对话" aria-label="新对话">${sproutIcon('plus')}</button><button type="button" class="sprout-star" data-star-thread title="${thread.starred?'取消收藏':'收藏对话'}" aria-label="${thread.starred?'取消收藏':'收藏对话'}" aria-pressed="${Boolean(thread.starred)}">${sproutIcon('bookmark')}</button></div>
    <div class="sprout-scroll"><div class="transcript" aria-live="polite">${(thread.turns.map(turnView).join('')||welcome)+legacyCard}${waiting?`<article class="turn"><p class="utterance">${e(waiting)}</p><p role="status">小芽正在读题…</p></article>`:''}</div>
    <div class="sprout-follow">${follows.slice(0,3).map(s=>'<button data-ask="'+e(s)+'" '+(waiting?'disabled':'')+'>'+e(s)+sproutIcon('right')+'</button>').join('')}</div></div>
    <div class="sprout-desk"><div class="sprout-quick">${solutionButton(currentBank||picked)}${coneButton(currentBank)}${sibling?'<button class="sibling-action" data-sibling="'+e(sibling.id)+'">同考点再练 1 题</button>':''}<button data-ask="给我一个提示" title="给个提示" ${waiting?'disabled':''}>${sproutIcon('idea')}我不知道</button><button data-ask="再举个例子" ${waiting?'disabled':''}>${sproutIcon('layers')}再举个例子</button>${space().problems?.[space().active]?'<button data-board>拆题白板</button>':''}</div>
    <form id="tutor-compose" class="sprout-compose"><div class="sprout-chips">${source?sourceChip(source,name):''}${extras.map(d=>sourceChip(d,d.name)).join('')}</div>
    <textarea name="prompt" aria-label="你的问题" required maxlength="1800" rows="2" placeholder="问问这份资料，或点 @ 添加引用…" ${waiting?'disabled':''}>${e(tutorDrafts.get(thread)||'')}</textarea>
    <div class="sprout-foot">${sourcePicker}<label class="sprout-style"><select id="tutor-style" aria-label="讲解偏好"><option value="hint">先给提示</option><option value="steps">分步解释</option></select></label>
    <button type="button" data-connect-model data-online="${tutorConnection.online}">${activeMode}</button>
    <button type="submit" class="sprout-send" aria-label="发送问题" title="发送问题" ${waiting?'disabled':''}>${sproutIcon('send')}</button></div></form></div></div>`;
  $('tutor-style').value=t.style;
  const transcript=$('tool').querySelector('.sprout-scroll');
  if(thread.turns.length||waiting)transcript.scrollTop=transcript.scrollHeight;
}
async function sendTutor(prompt,fromComposer=false) {
  prompt=prompt.trim();
  if(/白板|拆题|拆解这道题/.test(prompt)&&space().problems?.[space().active]){openBoard();return;}
  if(!prompt)return;
  const t=tutorState(), thread=t.threads.find(x=>x.id===t.active);
  if(tutorPending.has(thread))return;
  const {source,picked,name,extras,signature}=currentTutorContext(t,thread);
  if(source?.review?.needsText && source.review.part && tutorConnection.online){
    tutorPending.set(thread,prompt);renderTutor();
    try{
      const text=await reviewDesk.transcribe(source);
      if(!text)throw Error("资料页尚未准备好，请稍后重试。");
      source.text=text;source.review.needsText=false;
    }catch(err){
      if(space().tutor===t && t.active===thread.id){tutorDrafts.set(thread,prompt);notify(err.message+" 可在左侧补充选区文字。");}
      return;
    }finally{
      tutorPending.delete(thread);
      if(space().tutor===t && t.active===thread.id && space().active==="review-space")renderTutor();
    }
  }
  if(fromComposer)tutorDrafts.delete(thread);
  const lines=segments(source?.text||"");
  const exercise=space().problems?.[space().active]?.q;
  const summary=/总结|主要讲/.test(prompt);
  const previous=thread.turns.at(-1);
  const subject=prompt+ (exercise?.title||"") + (/提示|再讲|下一步/.test(prompt)?previous?.prompt||"":"");
  const words=Array.from(subject.toLowerCase().matchAll(/[\p{L}\d]{2,}/gu),x=>x[0]);
  const score=line=>words.reduce((sum,w)=>sum+Array.from(w.slice(1)).filter((_,i)=>line.toLowerCase().includes(w.slice(i,i+2))).length,0);
  const hits=lines.map(line=>({line,score:score(line)})).filter(x=>x.score).sort((a,b)=>b.score-a.score);

  let excerpt=picked?picked.text:summary?lines.slice(0,3).join("。\n"):hits.slice(0,2).map(x=>x.line).join("。\n");
  let reply;
  const card=teachingCard(source,picked||exercise);
  const direct=cardFollowup(card,prompt);
  if(source?.review)reply=/步骤|解法|核对解题/.test(prompt) && source.review.guide ? source.review.guide : source.review.local;
  else if(direct)reply=direct;
  else if(!source && prompt==="怎样引用我的题目？")reply="打开一份试卷，点题号或框住题干，再点「问小芽」。如果想一起看讲义，点输入框左下角的 @ 添加资料。";
  else if(!source && prompt==="我应该怎样开始复习？")reply="先选一道最近做错的题，圈出你最没把握的一步，把它发给我。我们先解决这个小问题。";
  else if(prompt==="给我一个提示" && previous?.signature===signature && previous.prompt===prompt && card){
    const frame=card.pages[1]||card.pages[0];
    reply="换个角度："+frame.nodes[0]+"。"+frame.caption;
  }
  else if(prompt==="再举个例子" && card?.example)reply=card.example;
  else if(picked && /检验/.test(prompt))reply=picked.why||("可以按原题条件核对："+picked.steps);
  else if(picked)reply=examReply(picked,prompt,t.style)||picked.hint;
  else if(prompt==="再举个例子" && source?.text && /例题|例如|例：/.test(source.text))
    reply=source.text.split(/例题|例如|例：/).at(-1).trim().split(/\n\s*\n/)[0];
  else if(summary) reply=excerpt||"先选择有正文的讲义，或给 PDF 添加摘要。";
  else if((/纵截距|斜率|一次函数/.test(subject)||prompt==="给我一个提示")&&/斜率|纵截距/.test(source?.text||"")) {
    const intercept=/截距|交点/.test(subject);
    reply=t.style==="hint"||prompt.includes("提示")?(intercept?"直线与纵轴相交时，横坐标是多少？把这个值代进原式，再看看哪一项留下来了。":"把式子和 y = kx + b 对齐。哪个数乘在 x 前面？它的正负怎样影响直线方向？"):(intercept?"① 找到纵轴上的点，令 x = 0。\n② 代入 y = kx + b，得到 y = b。\n③ 交点写成 (0, b)，纵截距写作 b。":"① 找出 x 的系数 k。\n② 判断 k 的正负。\n③ k > 0 时直线上升，k < 0 时直线下降。");
  } else reply=excerpt?"讲义中相关的表述是：\n"+excerpt:"本地助手暂未找到对应段落。请换成原文里的关键词，或切换引用的资料。";
  if(source?.review)excerpt=source.text.slice(0,3500);
  const pickedIndex=source?.picked;
  const sourceRef=source?{id:source.id,name,...(source.review?{reviewDoc:source.review.doc,reviewPart:source.review.part}:{}),pickedIndex:picked?pickedIndex:null}:null;
  const extraRefs=extras.map(d=>({id:d.id,name:d.name,excerpt:(d.text||"").slice(0,900)}));
  let pages=card?.pages||[],followups=localFollowups(card,picked,source,prompt);
  let engine="local", notice="";
  if(tutorConnection.online && !source?.review?.needsText){
    if(source?.review){excerpt=source.text.slice(0,3500);}
    else if(!picked && source?.text){
      const relevant=summary?lines: [...new Set([...hits.map(item=>item.line),...lines])];
      excerpt=relevant.join("。\n").slice(0,3500);
    } else if(picked){
      excerpt=[picked.text, picked.note, picked.hint && "提示："+picked.hint, picked.steps && "讲义解析："+picked.steps].filter(Boolean).join("\n").slice(0,3500);
    }
    const history=thread.turns.filter(turn=>!turn.notice && (turn.signature===signature || (!turn.signature && !extras.length && turn.source?.id===sourceRef?.id && turn.source?.name===sourceRef?.name)))
      .slice(-3).map(({prompt,reply})=>({prompt:prompt.slice(0,600),reply:reply.slice(0,850)}));
    tutorPending.set(thread,prompt);renderTutor();
    try{
      const response=await tutorConnection.chat({prompt,style:t.style,source:{name:sourceRef?.name,excerpt},additionalSources:extraRefs.map(({name,excerpt})=>({name,excerpt})),history,format:"cards"});
      if(!response.answer)throw new Error("未收到在线答复。");
      reply=response.answer;engine="deepseek";pages=response.pages||[];followups=response.followups||[];
    }catch(err){notice=err.message+" 本次使用本地提示。";}
    finally{tutorPending.delete(thread);}
  }
  thread.turns.push({prompt,reply,excerpt,source:sourceRef,extraRefs,signature,engine,notice,pages,followups});
  if(source?.review && engine==="local")thread.turns.at(-1).followups=source.review.prompts;
  if(thread.turns.length===1)thread.title=prompt.slice(0,26);
  save();
  if(space().tutor===t && t.active===thread.id && mode==="讲解"){
    renderTutor();
    if(picked && currentDoc()?.id===source.id && currentDoc()?.picked===pickedIndex)
      document.dispatchEvent(new CustomEvent("paper-tutor-replied",{detail:{index:pickedIndex}}));
  }
}
document.addEventListener("change",event=>{
  const field=event.target;
  if(field.id==="tutor-source" && field.value){
    const t=tutorState(),thread=t.threads.find(x=>x.id===t.active), source=selectedSource(t);
    if(field.value==="auto")t.source="auto";
    else if(!source)t.source=field.value;
    else if(extraDocs(thread,source).length<2)thread.extraSources=[...extraDocs(thread,source).map(d=>d.id),field.value];
    else {notify("请先移除一份引用，再添加资料。");field.value="";return;}
    save();renderTutor();return;
  }
  const prop={"tutor-history":"active","tutor-style":"style"}[field.id];
  if(prop){tutorState()[prop]=field.value;save();renderTutor();}
});
document.addEventListener("input",ev=>{
  if(ev.target.matches('#tutor-compose textarea')){
    const t=tutorState();
    tutorDrafts.set(t.threads.find(x=>x.id===t.active),ev.target.value);
  }
});
document.addEventListener("keydown",ev=>{
  if(ev.target.matches('#tutor-compose textarea') && ev.key==="Enter" && !ev.isComposing && (ev.ctrlKey||ev.metaKey)){
    ev.preventDefault();ev.target.form.requestSubmit();
  }
});
document.addEventListener("submit",event=>{
  if(event.target.id==="tutor-compose"){event.preventDefault();sendTutor(new FormData(event.target).get("prompt"),true);}
});
document.addEventListener("click",async event=>{
  const b=event.target.closest("button");if(!b)return;
  const data=b.dataset;
  if(data.ask){sendTutor(data.ask);return;}
  if("connectModel" in data){$("tutor-connection").click();return;}
  if("expandTutor" in data){
    const wide=document.body.classList.toggle("tutor-wide");
    b.setAttribute("aria-pressed",String(wide));b.setAttribute("aria-label",wide?"恢复侧栏":"展开小芽");b.title=b.getAttribute("aria-label");return;
  }
  if("starThread" in data || data.unlink || "tutorOrigin" in data){
    const t=tutorState(),thread=t.threads.find(x=>x.id===t.active);
    if("starThread" in data)thread.starred=!thread.starred;
    else if(data.unlink){
      const source=selectedSource(t),remaining=extraDocs(thread,source).map(d=>d.id).filter(id=>id!==data.unlink);
      if(source?.id===data.unlink)t.source=remaining.shift()||"none";
      thread.extraSources=remaining;
    }else{
      const turn=thread.turns[Number(data.tutorOrigin)];
      const target=[turn.source,...(turn.extraRefs||[])].filter(Boolean)[Number(data.citeIndex)];
      if(target?.reviewDoc){reviewDesk.openCitation(target.reviewDoc,target.reviewPart);return;}
      if(space().docs.some(d=>d.id===target.id)||space().problems?.[target.id]){
        openTab(target.id);
        if(Number.isInteger(target.pickedIndex))pickExam(target.pickedIndex);
      }else notify("这份来源当前无法打开。");
      return;
    }
    save();renderTutor();return;
  }
  if("startThread" in data){const t=tutorState();const current=t.threads.find(x=>x.id===t.active);if(current.turns.length||tutorPending.has(current))startThread(t);save();renderTutor();return;}
  if(!("copyTurn" in data||"saveTurn" in data))return;
  const t=tutorState(), turn=t.threads.find(x=>x.id===t.active).turns[Number(data.copyTurn??data.saveTurn)];
  if("copyTurn" in data){try{await navigator.clipboard.writeText(turn.reply);notify("已复制回复");}catch{notify("可选中回复文字复制。");}return;}
  const notes=space().docs.filter(x=>x.kind==="笔记");
  modal("插入学习笔记",'<label>目标笔记<select name="note"><option value="">新建笔记</option>'+notes.map(x=>`<option value="${e(x.id)}">${e(x.name)}</option>`).join("")+'</select></label><label>确认内容<textarea name="body" required>'+e(turn.reply+(turn.source?"\n来源："+turn.source.name:""))+'</textarea></label>',form=>{
    let note=notes.find(x=>x.id===form.get("note"));
    if(!note){note={id:id(),name:turn.prompt.slice(0,24),kind:"笔记",text:""};space().docs.push(note);}
    note.text=[note.text,form.get("body")].filter(Boolean).join("\n\n");openTab(note.id);
  });
});

const boardLessons={
  "数据工程角色边界":[
    ["比较任务的交付物","看到多个社团和报名表时，应该优先比较什么？",["哪项工作用了最多数据","每项工作的动作与交付物"],1,"四项工作都可能接触数据。圈出每项最后交付的东西。"],
    ["辨认上游与下游","预测到场人数和统一报名记录，哪一项以准备好的数据为输入？",["预测到场人数","统一报名记录"],0,"想一想建模前需要先拿到什么。"],
    ["排除干扰项","写出四种交付物各自对应的角色：预测模型、一致记录、报告结论、报名界面。"]
  ],
  "斜率":[["识别目标","题目要找哪个量？",["直线与纵轴的交点","x 的系数"],1,"斜率描述 x 改变时 y 如何变化。"],["保留符号","当 x 的系数为负时，图像向右怎样变化？",["下降","上升"],0,"固定截距，设想 x 从 0 增到 1。"],["解释依据","用自己的话写出为什么不能把常数项当成斜率。"]],
  "纵截距":[["识别坐标轴","纵轴上的点满足哪个条件？",["x = 0","y = 0"],0,"沿纵轴移动时，横坐标保持不变。"],["代入原式","令 x = 0 后，哪一项保留下来？",["含 x 项","常数项"],1,"先算乘法，再做加减。"],["解释依据","写出交点两个坐标的顺序，说明为什么。"]],
  "图像与增减性":[["找到参数","判断升降应先看哪个量？",["纵截距","斜率"],1,"上下平移一条直线不会改变倾斜方向。"],["判断方向","从左向右下降时，x 增大，y 怎样变化？",["变小","变大"],0,"从图上左边一点走向右边一点。"],["解释依据","对照原题中的选项，写出你的判断方法。"]]
};
function openBoard(){
 const task=space().problems?.[space().active];if(!task)return;
 task.board ||= {open:true,step:0,note:"",feedback:""};
 task.board.open=true;askAboutExercise(task.q);drawBoard(task);
 $("guided-board").scrollIntoView({block:"nearest"});
}
function drawBoard(task){
 const host=$("guided-board");if(!host)return;
 const board=task.board;
 const cards=boardLessons[task.q.topic]||[["读题","用自己的话说出题目要求补全的信息，并在来源讲义里找到依据。"]];
 host.hidden=false;
 host.innerHTML=`<article class="card"><div class="row spread"><h2>小芽拆题白板</h2><button data-board-back>回原题作答</button></div><p>${e(task.q.title)}</p><button data-open="${e(task.sourceId)}">查看来源讲义</button>${cards.map(([title,prompt,choices],i)=>{
 if(i>board.step)return "";
 const done=i<board.step;
 return `<section class="node"><h3>${i+1}. ${e(title)}</h3><p>${e(prompt)}</p>${done?'已完成':choices?`<div class="row">${choices.map((choice,j)=>`<button data-board-choice="${j}">${e(choice)}</button>`).join("")}</div><p role="status">${e(board.feedback)}</p>`:'<label>我的判断依据<textarea id="board-note">'+e(board.note)+'</textarea></label>'}</section>`;
 }).join("")}</article>`;
}
document.addEventListener("input",ev=>{
 if(ev.target.id==="board-note"){space().problems[space().active].board.note=ev.target.value;save();}
});
document.addEventListener("click",ev=>{
 const b=ev.target.closest("button");if(!b)return;
 if("board" in b.dataset){openBoard();return;}
 const task=space().problems?.[space().active];
 if(!task?.board)return;
 if("boardBack" in b.dataset){task.board.open=false;save();$("guided-board").hidden=true;$("active-question").scrollIntoView({block:"nearest"});}
 if("boardChoice" in b.dataset){
  const board=task.board, card=boardLessons[task.q.topic][board.step];
  if(Number(b.dataset.boardChoice)===card[3]){board.step++;board.feedback="";}
  else board.feedback=card[4];
  save();drawBoard(task);
 }
});
