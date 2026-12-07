"use strict";
const $ = id => document.getElementById(id);
const e = value => String(value ?? "").replace(/[&<>"']/g, x => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const id = () => crypto.randomUUID();
const key = "study-workspace-v1";
const sample = {id:"lesson",name:"一次函数 · 示例讲义",kind:"讲义",text:"一次函数 y = kx + b，其中 k ≠ 0。\n斜率 k 决定直线的增减方向。k > 0 时，直线从左向右上升；k < 0 时，直线从左向右下降。\n纵截距 b 是直线与 y 轴交点的纵坐标。令 x = 0，得到交点 (0, b)。\n例：y = −2x + 3，斜率为 −2，纵截距为 3，直线从左向右下降。"};
const topics = [
  ["斜率","斜率 k 决定直线随 x 增大而上升或下降。"],
  ["纵截距","令 x = 0，得到 y = b。"],
  ["图像与增减性","k > 0 对应递增，k < 0 对应递减。"]
];
const bank = [
  {id:"role-demo",topic:"数据工程角色边界",title:"校园活动平台收到多个社团的报名表。哪项任务最符合数据工程岗位？",options:["用整理好的数据预测到场人数","建立流程，统一字段并持续向签到系统提供记录","分析活动报告以决定宣传主题","设计报名页的表单和按钮"],answer:1,reason:"统一并持续交付可用记录属于数据工程。预测、解读报告和设计界面分别指向建模、分析和前端开发。"},
  {id:"q1",topic:"斜率",title:"y = −2x + 3 的斜率是多少？",options:["3","−2","2"],answer:1,reason:"斜率是 x 的系数，等于 −2。"},
  {id:"q2",topic:"纵截距",title:"y = 2x − 3 与 y 轴交于哪一点？",options:["(0, −3)","(−3, 0)","(0, 2)"],answer:0,reason:"y 轴上的点满足 x = 0，代入得到 y = −3。"},
  {id:"q3",topic:"图像与增减性",title:"下列哪个函数的图像从左向右下降？",options:["y = x + 1","y = 3x − 1","y = −x + 1"],answer:2,reason:"第三个函数的斜率是 −1，负斜率对应下降。"}
];
const newSpace = name => ({id:id(),name,docs:[{...sample}],tabs:[],active:"today",terms:[],attempts:{},mistakes:{},plan:null});
let state;
try { state = JSON.parse(localStorage.getItem(key)); } catch {}
if (!state?.spaces?.length) { const initial = newSpace("我的学习空间"); state = {active:initial.id,spaces:[initial]}; }
for (const saved of state.spaces) {
  saved.tabs = saved.tabs.filter(tab => tab !== "map");
  if (saved.active === "map") saved.active = "home";
  if (saved.mathBank && !saved.mathBank.chapter) saved.mathBank.chapter = 1;
}
const space = () => state.spaces.find(s => s.id === state.active);
let mode = "讲解";
let result = "";
let query = "";
let filter = "";
let timer;
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); return true; }
  catch { notify("浏览器存储不足，当前改动仅保留在本页。"); return false; }
}
function notify(message) {
  $("notice").textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => { $("notice").textContent = ""; },3500);
}
const views = {catalog:"资料库",home:"我的课程","review-space":"我的复习空间",today:"今日学习",mathbank:"数学题库",review:"错题复习",plan:"学习计划",terms:"术语本",lab:"互动实验"};
const modes = ["讲解","出题","找题","分解"];
const currentDoc = () => space().docs.find(d => d.id === space().active);
let tutorScope=null;
const currentSource = () => tutorScope || currentDoc() || space().docs.find(d=>d.id===space().problems?.[space().active]?.sourceId) || space().docs.find(d => d.id === "lesson");
function openTab(tabId) {
  const s = space();
  if(tabId!=="review-space" && new URLSearchParams(location.search).has("review-space")){
    const u=new URL(location.href);u.searchParams.delete("review-space");history.replaceState(history.state,"",u);
  }
  if(tabId==="mathbank"&&focusCourse()!==sukeCourse)useStudyCourse(sukeCourse);
  if(tutorEntryOpened && new URLSearchParams(location.search).has('xiaoya')){
    const url=new URL(location.href);url.searchParams.delete('xiaoya');history.replaceState(history.state,'',url);
  }
  if(tabId!=='home' && new URLSearchParams(location.search).has('my-courses')){
    const url=new URL(location.href);url.searchParams.delete('my-courses');history.replaceState(history.state,'',url);
  }
  if (tabId !== "home" && !s.tabs.includes(tabId)) s.tabs.push(tabId);
  s.active = tabId;
  const doc=s.docs.find(d=>d.id===tabId);
  if(doc){s.lastSource=tabId;recordCourseRead(doc);}
  result = "";
  save();
  render();
}
function spaceExamples(){
  const s=space();
  if(s.hasStarterReadings)return;
  for(const slug of ["mass","leaf","ohm"]){
    const r=resources.find(item=>item.slug===slug);
    if(!s.docs.some(d=>d.id==="sample-"+slug))s.docs.push({...r,id:"sample-"+slug,kind:"讲义"});
  }
  s.hasStarterReadings=true;
  save();
}
function docPreview(d){
  const text=d.text||"";
  const question=text.split(/试一试\n|自检\n|题目\n|例题\n/).slice(1)[0];
  if(question)return question.trim().split("\n")[0];
  if(d.id==="lesson")return "令 x = 0 后，图像与纵轴交在哪里？用 y = −2x + 3 试一试。";
  return text.split("\n").map(line=>line.trim()).find(line=>line.length>6)||text;
}
function libraryList() {
  spaceExamples();
  const needle=query.trim().toLowerCase();
  const docs=space().docs.filter(d=>(!filter||d.kind===filter)&&[d.name,d.text,d.subject,d.course,d.badge].join(" ").toLowerCase().includes(needle));
  if(!docs.length)return "<p>没有匹配的资料。</p>";
  return '<div class="space-readings">'+docs.map(d=>{
    const subject=d.subject||(d.id==="lesson"?"初中数学":"");
    const type=d.badge||d.kind;
    const cover=d.cover||(d.id==="lesson"?"y = kx + b":d.kind);
    const example=d.slug||d.id==="lesson";
    return `<article class="space-reading" data-file-type="${e(type)}"><button class="reading-main" data-open="${e(d.id)}"><span class="reading-face"><small>${e(subject||d.kind)}</small><b>${e(cover)}</b></span><strong>${e(d.name)}</strong><span class="reading-excerpt">${e(docPreview(d).slice(0,120))}</span></button><div class="reading-meta"><small>${e(type)}${example?" · 原创示例":""}</small><button class="lite" data-edit="${e(d.id)}" aria-label="管理 ${e(d.name)}">管理</button></div></article>`;
  }).join("")+'</div>';
}
function library() {
  return `<button data-open="home">返回我的课程</button><h1>我的文件与笔记</h1><p class="muted">导入讲义、建立笔记，然后用当前资料练习与复习。</p>
  <div class="row"><button data-new="笔记">写笔记</button><button data-new="复习单">新建复习单</button><button data-open="lab">打开一次函数实验</button></div>
  <div class="card stack"><label>搜索资料<input id="search" value="${e(query)}" placeholder="输入标题或关键词"></label><label>资料类型<select id="filter"><option value="">全部</option>${["讲义","试卷","PDF","笔记","复习单"].map(x=>`<option ${filter===x?"selected":""}>${x}</option>`).join("")}</select></label></div><div id="doc-list">${libraryList()}</div>`;
}
function documentView(d) {
  if(d.slug && d.course) return renderResource(d);
  if (d.kind === "PDF") return `<h1>${e(d.name)}</h1><p class="muted">PDF 阅读 · 可补充摘要供学习工具使用。</p><iframe id="pdf" title="${e(d.name)}"></iframe><label>资料摘要<textarea data-text="${e(d.id)}">${e(d.text)}</textarea></label>`;
  if (["笔记","复习单"].includes(d.kind)) return `<h1>${e(d.name)}</h1><label>正文<textarea data-text="${e(d.id)}">${e(d.text)}</textarea></label><div class="card document" id="paper">${e(d.text)}</div>${d.kind==="复习单"?'<button data-print>打印复习单</button>':""}`;
  return `<h1>${e(d.name)}</h1><div class="card document" id="paper">${e(d.text)}</div><div class="row"><button data-term>收藏术语</button><button data-open="lab">打开互动实验</button></div>`;
}
function reviewView() {
  const wrong=Object.values(space().mistakes);
  return `<h1>错题复习</h1><p class="muted">按到期日复习。九上数学错题订正后，次日会换一道同考点题复测。</p>${wrong.length?wrong.sort((a,b)=>a.due-b.due).map(q=>`<article class="card"><span class="pill">${q.due<=Date.now()?"已到期":"下次 "+new Date(q.due).toLocaleDateString("zh-CN")}</span><h3>${e(q.title)}</h3><p>${e(q.topic)} · 上次选了 ${e(q.expected?q.selected:q.options[q.selected])}</p><button data-retry="${e(q.id)}">开始重做</button></article>`).join(""):pendingRetests(sukeCourse).length?'':'<div class="card">目前没有待复习错题。<p><button data-find="">去找练习</button></p></div>'}${retestPanels()}<div id="review-question"></div>`;
}
function closeTutor(){
  document.body.classList.add("tutor-closed");
  tutorScope=null;
}
function showContextTutor(source,scopeKey){
  if(!source)return;
  tutorScope=source;
  const t=tutorState();
  t.source="auto";
  let thread=t.threads.find(x=>x.scopeKey===scopeKey);
  if(!thread){
    thread=t.threads.find(x=>!x.turns.length&&!x.scopeKey)||startThread(t);
    thread.scopeKey=scopeKey;
  }
  t.active=thread.id;
  mode="讲解";
  document.body.classList.remove("tutor-closed");
  save();renderTool();
}
function askAboutExercise(q){
  showContextTutor({id:space().active,bankId:q.id,name:"练习 · "+q.topic,text:q.title+"\n"+q.reason},"question:"+q.id);
}
function renderContent() {
  closeTutor();
  const active=space().active;
  const d=currentDoc();
  document.body.classList.toggle("on-review-desk",active==="review-space");
  document.body.classList.toggle("daily",active==="home"||active==="today"||active==="catalog"||active.startsWith("course:"));
  if(active==="review-space"){reviewDesk.render();return;}
  if(active.startsWith("study:") && coursesInfo[active.slice(6)]){$("content").innerHTML=courseStudyView(active.slice(6));return;}
  if(active.startsWith("course:") && coursesInfo[active.slice(7)]) { $("content").innerHTML=courseDetail(active.slice(7)); return; }
  if(active==="intercept-practice"){ $("content").innerHTML=interceptView();return; }
  const task = space().problems?.[active];
  if(task){
    $("content").innerHTML='<h1>随堂练习</h1><p class="muted">'+e(task.origin)+' · '+e(task.q.topic)+'</p><button data-question-tutor>问小芽这道题</button> <button class="secondary" data-board>让小芽拆题</button><section id="guided-board" hidden></section><div id="active-question"></div><button data-open="'+e(task.sourceId)+'">回到来源讲义</button>';
    question($("active-question"),task.q);
    if(task.board?.open) drawBoard(task);
    return;
  }
  const renderers={catalog:catalogView,mathbank:qbView,today:currentStudyBoard,home:myCoursesView,files:library,review:reviewView,plan:plannerView,terms:termsView,lab:labView};
  $("content").innerHTML=d?documentView(d):(renderers[active]||library)();
  if(d && myCourseShelf().names.includes(d.course||d.studyCourse))$("content").insertAdjacentHTML("afterbegin",courseReturnLink(d.course||d.studyCourse));
  if(active==='mathbank'){drawIntroLinks();observeTopicCards();}
  else introObserver?.disconnect();
  if(d&&!paperItems(d))$("content").insertAdjacentHTML("beforeend",'<p><button data-doc-tutor>🌱 让小芽讲解这份资料</button></p>');
  if (d?.kind === "PDF") displayPDF(d.id);
  if(paperItems(d))showExamSelection();
  if(d?.slug && getDayRow(focusCourse()).items.some(t=>t.kind==='read'&&t.id===d.slug)){
    $("content").insertAdjacentHTML("beforeend",'<button class="primary" data-read-finished="'+e(d.slug)+'">学完这份资料，回到今日学习</button>');
  }
}
const navigationIcons = {catalog:'catalog',home:'book','review-space':'review',today:'sun',mathbank:'bank',review:'review',plan:'calendar',terms:'term',lab:'lab'};
function render() {
  const s=space();
  $("space-title").textContent=focusCourse();
  $("spaces").innerHTML=state.spaces.map(x=>`<button data-space="${e(x.id)}" ${x.id===s.id?'aria-current="true"':""}>${e(x.name)}</button>`).join("");
  $("navigation").innerHTML=Object.entries(views).map(([k,v])=>`<button data-open="${k}" ${k===s.active?'aria-current="page"':""}>${shelfIcon(navigationIcons[k])}<span>${v}</span></button>`).join("");
  $("tabs").innerHTML=["home",...s.tabs].map(k=>`<span class="tab"><button data-open="${e(k)}" ${s.active===k?'aria-current="page"':""}>${e(views[k]||(k==="files"&&"我的文件与笔记")||(k.startsWith("study:")&&k.slice(6)+" · 本课文件与笔记")||(k==="intercept-practice"&&"纵截距巩固")||(k.startsWith("course:") && k.slice(7))||s.docs.find(d=>d.id===k)?.name||s.problems?.[k]?.q.topic||"资料")}</button>${k==="home"?"":`<button aria-label="关闭 ${e(views[k]||(k==="files"&&"我的文件与笔记")||(k.startsWith("study:")&&k.slice(6)+" · 本课文件与笔记")||(k==="intercept-practice"&&"纵截距巩固")||(k.startsWith("course:") && k.slice(7))||s.docs.find(d=>d.id===k)?.name)}" data-close="${e(k)}">×</button>`}</span>`).join("");
  renderContent();
  renderTool();
}
function renderTool() {
  const symbols={"讲解":"chat","出题":"practice","找题":"search","分解":"split"};
  const label=x=>x==="讲解"?"小芽":x;
  document.querySelector("[data-expand-tutor]").innerHTML=sproutIcon("expand");
  document.querySelector("[data-close-tutor]").innerHTML=sproutIcon("close");
  $("modes").innerHTML=modes.map(x=>`<button data-mode="${x}" title="${label(x)}" aria-label="${label(x)}" ${mode===x?'aria-current="true"':""}>${sproutIcon(symbols[x])}<span>${label(x)}</span></button>`).join("");
  if(mode==="讲解"){ renderTutor(); return; }
  const source=selectedSource(tutorState())||currentSource();
  const task=space().problems?.[space().active];
  const findChoices=tutorSearchPool(source);
  const bankTopics=[...new Set(findChoices.map(q=>q.topic))];
  const pickedTopic=sourceQuestion(source,examSelection())?.topic;
  const base=`<p class="muted">参考资料：${e(source?.name||"暂无资料")}</p>${task?'<p class="source">当前练习 · '+e(task.q.title)+'</p>':""}`;
  const inputs={
    讲解:'<form id="explain" class="stack"><label>想弄懂什么？<input name="question" placeholder="例如：纵截距是什么？" required></label><button class="primary">查找资料解释</button></form>',
    出题:'<form id="generate" class="stack"><label>题量<select name="count"><option>1</option><option>2</option><option>3</option></select></label><button class="primary">生成练习题</button></form>',
    找题:'<form id="find" class="stack"><label>题库考点<select name="topic"><option value="">全部考点</option>'+bankTopics.map(t=>`<option ${t===pickedTopic?'selected':''}>${e(t)}</option>`).join("")+'</select></label><button class="primary">查找题目</button></form>',
    分解:'<p>按标题或段落提取学习提纲。</p><button class="primary" data-outline>分解当前资料</button>'
  };
  $("tool").innerHTML=base+inputs[mode]+result+'<div id="tool-question"></div>';
}
function segments(text) { return text.split(/\r?\n|[。！？]+/).map(x=>x.trim()).filter(Boolean); }
function find(topic) {
  document.body.classList.remove("tutor-closed");
  mode="找题";
  const matches=tutorSearchPool(selectedSource(tutorState())||currentSource()).filter(q=>!topic||q.topic===topic);
  matches.sort((a,b)=>Number(Boolean(space().mistakes[b.id]))-Number(Boolean(space().mistakes[a.id])));
  result='<div class="card stack"><h3>题库结果</h3>'+matches.map(q=>`<button ${questionById.has(q.id)?'data-sibling':'data-quiz'}="${e(q.id)}">${e(q.topic)} · ${e(q.title)}${space().mistakes[q.id]?" · 待复习":""}</button>`).join("")+(matches.length?'':'<p>这份资料暂时没有配套题目。</p>')+'</div>';
  renderTool();
}
let generated=[];
function makeQuestions(text,count) {
  const lines=segments(text);
  if (/斜率|纵截距/.test(text)) return Array.from({length:count},(_,i)=>{
    const k=-(i+1),b=i+2;
    return {id:"generated-linear-"+i,topic:"斜率",title:`y = −${Math.abs(k)}x + ${b} 的斜率是多少？`,options:[String(b),String(k),String(-k)],answer:1,reason:`斜率是 x 的系数 ${k}。`};
  });
  return lines.filter(line=>line.length>=8).slice(0,count).map((line,i)=>{
    const start=Math.floor(line.length/2);
    const answer=line.slice(start,start+Math.min(5,line.length-start));
    return {id:"generated-"+id(),topic:"资料回忆",title:"补全原句："+line.slice(0,start)+"____"+line.slice(start+answer.length),expected:answer,reason:"原文："+line,options:[],answer:0};
  });
}
function question(host,q,review=false,verification="") {
  if (!host || !q) return;
  host.innerHTML=`<form class="card stack"><h3>${e(q.title)}</h3>${q.expected?`<label>填空<input name="answer" required></label>`:q.options.map((o,i)=>`<label class="option"><input name="answer" required type="radio" value="${i}">${e(o)}</label>`).join("")}<button class="primary">提交答案</button><div role="status"></div></form>`;
  const form=host.querySelector("form");
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const value=new FormData(form).get("answer");
    const selected=q.expected?String(value).trim():Number(value);
    const correct=selected===(q.expected||q.answer);
    const s=space();
    if(verification){
      const job=s.bankRetests?.[verification];
      if(!job||job.passed||job.variant!==q.id||job.due>Date.now())return;
    }
    const bankQuestion=questionById.get(q.id);
    let bankMessage="";
    if(bankQuestion)bankMessage=recordCorrection(bankQuestion,selected,verification);
    else {
    s.attempts[q.id]={topic:q.topic,correct,selected,at:Date.now()};
    finishTask("coach",q.id);
    const course=Object.keys(coachLessons).find(c=>coachLessons[c].some(entry=>entry[0]===q.id))||focusCourse();
    logPractice(course,q.topic,correct,false);
    if(correct)finishTask("correct",q.id);
    recordCoachAnswer(s,q,selected,correct);
    if(q.id==="q2"&&!correct)beginIntercept(s,q,selected);
    if (correct) delete s.mistakes[q.id];
    else s.mistakes[q.id]={...q,selected,due:Date.now()+(review?86400000:0)};
    }
    save();
    const feedback=form.querySelector('[role="status"]');
    feedback.className="feedback"+(correct?"":" wrong");
    feedback.textContent=bankQuestion?bankMessage+"。"+q.reason:q.id==="q2"&&!correct?"这次选了 "+q.options[selected]+"。可以先跟小芽看图，再独立做一道新题。":(correct?"答对了。":"答错了，已收入复习。")+q.reason;
    if (!correct) {
      const note = document.createElement("button");
      note.type="button";note.textContent="整理为订正笔记";note.dataset.keep=q.topic;
      note.dataset.explanation=q.title+"\n我的答案："+(q.expected?selected:q.options[selected])+"\n订正："+q.reason;
      feedback.append(document.createElement("br"),note);
      if(topics.some(([topic])=>topic===q.topic)){
        const visual=document.createElement("button");visual.type="button";visual.dataset.open=q.id==="q2"?"intercept-practice":"lab";visual.textContent=q.id==="q2"?"跟小芽看交点 →":"用函数图验证";feedback.append(visual);
      }
    }
    if (bankQuestion||review&&correct) { form.querySelectorAll("input,button[type=submit],button.primary").forEach(el=>el.disabled=true); notify(bankMessage||"已完成本题复习"); feedback.insertAdjacentHTML("afterend",'<button type="button" data-open="today">回到今日学习</button>'); }
  });
}
const pdfDB = new Promise((resolve,reject)=>{
  const req=indexedDB.open("study-workspace-files",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("pdf");
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
});
pdfDB.catch(()=>{});
function pdfOperation(mode,action) {
  return pdfDB.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction("pdf",mode);
    const request=action(tx.objectStore("pdf"));
    tx.oncomplete=()=>resolve(request.result);
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(tx.error);
  }));
}
let pdfURL;
async function displayPDF(docId) {
  const frame=$("pdf");
  try {
    const file=await pdfOperation("readonly",store=>store.get(docId));
    if (!file || $("pdf")!==frame) return;
    if (pdfURL) URL.revokeObjectURL(pdfURL);
    pdfURL=URL.createObjectURL(file);
    frame.src=pdfURL;
  } catch { notify("此浏览器暂无法读出 PDF。"); }
}
function modal(title,fields,callback) {
  const form=$("dialog-form");
  form.innerHTML=`<h2>${e(title)}</h2><div class="stack">${fields}<div class="row"><button class="primary" type="submit">保存</button><button type="button" data-dismiss>取消</button></div><p role="status"></p></div>`;
  form.onsubmit=async event=>{
    event.preventDefault();
    const submit=form.querySelector('[type=submit]');
    submit.disabled=true;
    try { await callback(new FormData(form)); $("dialog").close(); }
    catch (error) { form.querySelector('[role=status]').textContent=error.message; }
    finally { submit.disabled=false; }
  };
  $("dialog").showModal();
}
const nameField=(value="")=>`<label>名称<input name="name" required maxlength="80" value="${e(value)}"></label>`;
$("new-space").onclick=()=>modal("新建学习空间",nameField(),form=>{
  const s=newSpace(String(form.get("name")).trim()||"学习空间");
  state.spaces.push(s);state.active=s.id; query="";filter="";result="";save();render();
});
$("import-open").onclick=()=>space().active==="review-space"?reviewDesk.add():modal("添加资料",nameField()+'<label>选择 PDF、TXT 或 Markdown<input name="file" type="file" accept=".pdf,.txt,.md"></label><label>或者粘贴讲义正文<textarea name="text"></textarea></label>',async form=>{
  const file=form.get("file");
  const d={id:id(),studyCourse:currentCourseContext(),name:String(form.get("name")).trim()||"讲义",kind:"讲义",text:String(form.get("text")).trim()};
  if (file.size) {
    if (/\.pdf$/i.test(file.name)) {
      d.kind="PDF";
      await pdfOperation("readwrite",store=>store.put(file,d.id));
    } else if (/\.(txt|md)$/i.test(file.name)) {
      if(file.size>300000) throw Error("文本请控制在 300 KB 内。");
      d.text=await file.text();
    } else throw Error("请选择 PDF、TXT 或 Markdown。");
  }
  if(!d.text&&d.kind!=="PDF") throw Error("请添加文件或粘贴正文。");
  space().docs.push(d);openTab(d.id);
});
document.addEventListener("click", event=>{
  const btn=event.target.closest("button");
  if(!btn)return;
  const d=btn.dataset;
  if("closeTutor" in d && space().active!=="review-space")closeTutor();
  else if("docTutor" in d)showContextTutor(currentDoc(),"doc:"+currentDoc().id);
  else if("questionTutor" in d)askAboutExercise(space().problems[space().active].q);
  else if(d.open) openTab(d.open);
  else if(d.close) {const s=space();s.tabs=s.tabs.filter(x=>x!==d.close);if(s.active===d.close)s.active=s.tabs.at(-1)||"home";save();render();}
  else if(d.space) {state.active=d.space;query="";filter="";result="";save();render();}
  else if(d.mode) {mode=d.mode;result="";renderTool();}
  else if(d.new) modal("新建"+d.new,nameField(),form=>{
    const doc={id:id(),studyCourse:currentCourseContext(),name:String(form.get("name")).trim()||d.new,kind:d.new,text:d.new==="复习单"?"核心公式\n\n典型例题\n\n易错提醒":""};space().docs.push(doc);openTab(doc.id);
  });
  else if(d.edit) {
    const doc=space().docs.find(x=>x.id===d.edit);
    modal("管理资料",nameField(doc.name),form=>{doc.name=String(form.get("name")).trim()||doc.name;save();render();});
  }
  else if("dismiss" in d) $("dialog").close();
  else if("print" in d) window.print();
  else if("term" in d) {
    const selection=String(window.getSelection()).trim().slice(0,80);
    modal("收藏术语",nameField(selection)+termSubjectField()+'<label>释义<textarea name="definition" required></textarea></label>',form=>{
      space().termSubject=form.get("subject");space().terms.push({subject:space().termSubject,name:form.get("name"),definition:form.get("definition")});save();openTab("terms");
    });
  }
  else if("find" in d) find(d.find);
  else if(d.quiz) {
    const q=[...bank,...generated,...Object.values(coachLessons).flat().map(coachQuestion)].find(q=>q.id===d.quiz);
    if(!q)return;
    const s=space();
    let source=currentSource();
    if(q.id==="role-demo"){
      source=s.docs.find(doc=>doc.id==="roles-guide");
      if(!source){source={id:"roles-guide",kind:"讲义",name:"数据工程 · 角色与交付物",text:"从动作和交付物辨认角色。数据工程负责摄取、整理和提供一致的数据记录。数据科学使用准备好的数据建立预测模型。分析师解读报告以支持决策。前端开发负责页面及交互。"};s.docs.push(source);}
    }
    const tabId="exercise-"+source.id+"-"+q.id;
    s.problems ||= {};
    s.problems[tabId]={q,sourceId:source.id,origin:bank.includes(q)?"示例题库":"本地生成"};
    openTab(tabId);
  }
  else if("keep" in d) {
    const note={id:id(),kind:"笔记",name:"订正 · "+d.keep,text:d.explanation};
    modal("保存订正笔记",nameField(note.name)+'<label>确认笔记内容<textarea name="body" required>'+e(note.text)+'</textarea></label>',form=>{
      note.name=form.get("name");note.text=form.get("body");space().docs.push(note);openTab(note.id);
    });
  }
  else if(d.retry){
    const q=space().mistakes[d.retry];
    closeTutor();
    const host=$("review-question");
    question(host,q,true);
    const ask=document.createElement("button");ask.textContent="🌱 问小芽这道错题";ask.onclick=()=>askAboutExercise(q);host.prepend(ask);
  }
  else if("complete" in d) {const task=activePlan().tasks[Number(d.complete)];task.done=!task.done;save();renderContent();}
  else if("outline" in d) {
    const parts=segments(currentSource()?.text||"").slice(0,12);
    result=parts.length?`<div class="card"><h3>${e(currentSource().name)}</h3>${parts.map(x=>`<div class="node">${e(x)}</div>`).join("")}</div>`:'<p class="feedback">当前资料没有可用文本。请在 PDF 下方补充摘要。</p>';
    renderTool();
  }
});
document.addEventListener("input",event=>{
  const target=event.target;
  if(target.id==="search"){query=target.value;$("doc-list").innerHTML=libraryList();}
  if(target.dataset.text) {
    const doc=space().docs.find(x=>x.id===target.dataset.text);
    doc.text=target.value;save();
    if($("paper"))$("paper").textContent=doc.text;
  }
});
document.addEventListener("change",event=>{
  if(event.target.id==="filter"){filter=event.target.value;$("doc-list").innerHTML=libraryList();}
});
document.addEventListener("submit",event=>{
  const form=event.target;
  if(!["plan-form","explain","find","generate"].includes(form.id))return;
  event.preventDefault();
  const data=new FormData(form);
  if(form.id==="find") {find(data.get("topic"));return;}
  if(form.id==="generate") {
    generated=makeQuestions(currentSource()?.text||"",Number(data.get("count")));
    result=generated.length?'<div class="card stack"><h3>已生成的练习</h3>'+generated.map((q,i)=>`<button data-quiz="${e(q.id)}">第 ${i+1} 题 · ${e(q.topic)}</button>`).join("")+'</div>':'<p class="feedback">资料文字不足，请先补充正文。</p>';
    renderTool();return;
  }
  if(form.id==="explain") {
    const terms=String(data.get("question")).match(/斜率|纵截距|增减性|图像|交点|[a-zA-Z0-9]{2,}|[\u4e00-\u9fa5]{2,}/g)||[];
    const source=currentSource(), lines=segments(source?.text||"");
    const hits=lines.filter(line=>terms.some(term=>line.toLowerCase().includes(term.toLowerCase()))).slice(0,3);
    result=hits.length?`<div class="card"><h3>资料原文</h3><p class="source">${e(hits.join("\n"))}</p><button data-open="${e(source.id)}">打开来源</button></div>`:'<p class="feedback">未找到对应段落。试试「斜率」或缩短关键词。</p>';
    renderTool();return;
  }
  const days=Number(data.get("days")),minutes=Number(data.get("minutes"));
  saveCoursePlan(days,minutes,data.get("course"),Number(data.get("chapter"))||1);save();openTab("today");
});
const bankQuery=new URLSearchParams(location.search);
const bankEntry=bankQuery.get('math-chapter');
const topicEntry=bankQuery.get('math-topics');
const enteringMyCourses=bankQuery.has('my-courses');
const enteringTutor=bankQuery.has('xiaoya');
let tutorEntryOpened=false;
if(bankQuery.has("review-space")){openTab("review-space");}
else if(bankQuery.get('whiteboard')==='cone'){
  const q=qbItems.find(item=>item.model==='cone');
  openStudyQuestion(q.id);
  openSolutionBoard(q,{returnToQuestion:true,initialStep:bankQuery.get('step')==='2'?1:0});
}else if(bankQuery.get('model')==='cone'){
  openStudyQuestion(qbItems.find(q=>q.model==='cone').id);
  coneLesson.open();
}else if(enteringTutor){
  const first=qbItems.find(q=>q.section==='1.2' && levelOf(q)==='入门');
  openBankSource(first);
  tutorEntryOpened=true;
}else if(bankEntry && /^[1-5]$/.test(bankEntry)){
  Object.assign(qbState(),{browse:'chapter',chapter:Number(bankEntry),section:'',filter:'全部',current:'',expanded:null});
  openTab('mathbank');
  const here=new URL(location.href);
  here.searchParams.delete('math-chapter');
  history.replaceState(history.state,'',here);
}else if(topicEntry==='all'||sectionById.has(topicEntry)){
 const state=qbState();
 Object.assign(state,{browse:'point',section:'',current:'',topicOnlyWrong:false,topicOrder:'chapter'});
 if(sectionById.has(topicEntry))selectSection(state,topicEntry);
 openTab('mathbank');
 const here=new URL(location.href);here.searchParams.delete('math-topics');history.replaceState(history.state,'',here);
}else if(bankQuery.has('today')){
 openTab('today');
 const here=new URL(location.href);here.searchParams.delete('today');history.replaceState(history.state,'',here);
}else if(enteringMyCourses){
 openTab('home');
}else render();
