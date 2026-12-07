// Each course has its own dated itinerary in this workspace. Both plan and today render it.
function focusCourse() {
  return space().studyCourse || myCourseShelf().current || sukeCourse;
}
function chapterFor(course) {
  return Math.max(1, Math.min(5, Number(space().studyChapters?.[course]) || 1));
}
function useStudyCourse(course, chapter) {
  if (!coursesInfo[course]) return;
  const s=space(), shelf=myCourseShelf();
  s.studyCourse=course;
  s.planSubject=subjectOf(resources.find(r=>r.course===course))||"数学";
  s.studyChapters ||= {};
  if(chapter) {
    const next=Math.max(1,Math.min(5,Number(chapter)||1));
    s.studyChapters[course]=next;
    const plan=s.coursePlans?.[course];
    if(plan && plan.chapter!==next) s.coursePlans[course]=makeItinerary(course,next,plan.minutes,plan.days);
  }
  if(!shelf.names.includes(course)) shelf.names.push(course);
  shelf.current=course;
}
function courseOptions(names,selected) {
  return names.map(name=>'<option '+(name===selected?'selected':'')+'>'+e(name)+'</option>').join('');
}
function chapterField(course, chapter) {
  if(course!==sukeCourse)return '';
  return '<label>学校当前章节<select name="chapter">'+qbChapters.map((c,i)=>'<option value="'+(i+1)+'" '+(i+1===chapter?'selected':'')+'>第 '+(i+1)+' 章 · '+e(c.name)+'</option>').join('')+'</select></label>';
}
function focusSetup() {
  const course=focusCourse();
  return '<form id="focus-setup" class="journey-form"><h2>学校现在学到哪里了？</h2><label>正在学的教材或课程<select name="course">'+courseOptions([sukeCourse,...Object.keys(coursesInfo).filter(c=>c!==sukeCourse)],course)+'</select></label><div data-chapter-field>'+chapterField(course,chapterFor(course))+'</div><button class="primary">保存并查看今日任务</button><button type="button" data-start-overview>看看新手指引</button></form>';
}
const questionById=new Map(qbItems.map(q=>[q.id,q]));
function sourceQuestion(doc,picked) {
  if(!doc)return null;
  if(doc.bankId)return questionById.get(doc.bankId);
  if(!picked)return null;
  return questionById.get(picked.id)||qbItems.find(q=>q.index===doc.picked&&(q.sourceSlug||sukeBooks[q.book].slug)===doc.slug);
}
function nextSibling(q,excluded=[]) {
  const s=space(), skip=new Set([q.id,...excluded]);
  const pool=qbItems.filter(x=>x.section===q.section&&!skip.has(x.id));
  const pair={'suke-practice-1-1-q2':'suke-practice-1-1-q7','suke-practice-1-1-q7':'suke-practice-1-1-q2'};
  const score=x=>(Object.values(s.bankRetests||{}).some(r=>!r.passed&&r.variant===x.id)?50:0)+(s.attempts[x.id]?20:0)+(x.id===pair[q.id]?-9:0)+(levelOf(x)===levelOf(q)?0:2);
  return pool.sort((a,b)=>score(a)-score(b))[0];
}
function openStudyQuestion(id, retry=false) {
  const q=questionById.get(id);
  if(!q)return;
  const st=qbState();
  Object.assign(st,{browse:'chapter',chapter:q.chapter,section:'',filter:'全部',current:q.id,expanded:[q.section],retry:retry?q.id:''});
  topicSession(st).choices.delete(q.id);
  openTab('mathbank');
  document.querySelector('.question-sheet')?.scrollIntoView({block:'nearest'});
}
function localDayStart(offset=0) {
  const d=dayAt(offset);d.setHours(0,0,0,0);return d.getTime();
}
function pendingRetests(course=focusCourse()) {
  return course===sukeCourse?Object.values(space().bankRetests||{}).filter(r=>!r.passed):[];
}
function taskKey(kind,id) {return kind+':'+id;}
function courseMistakes(course) {
  const allowed=new Set((coachLessons[course]||[]).map(([id])=>id));
  return Object.values(space().mistakes).filter(q=>course===sukeCourse?questionById.has(q.id):allowed.has(q.id));
}
function makeItinerary(course,chapter,minutes,days) {
  const s=space(), seen=new Set(), rows=[];
  const reserved=new Set(pendingRetests(course).map(r=>r.variant));
  const ordered=course===sukeCourse?qbItems.filter(q=>q.chapter===chapter&&!reserved.has(q.id)):[];
  const docs=resources.filter(r=>r.course===course&&r.badge!=='试卷');
  const wrong=courseMistakes(course).sort((a,b)=>a.due-b.due);
  for(let offset=0;offset<days;offset++){
    const stamp=dateKey(dayAt(offset)), items=[];
    const slotCount=Math.max(1,Math.floor(minutes/4));
    const add=(kind,id,label)=>{
      const key=taskKey(kind,id);
      if(items.length>=slotCount||seen.has(key))return;
      seen.add(key);items.push({kind,id,label});
    };
    if(offset===0)for(const q of wrong.filter(q=>q.due<=Date.now()).slice(0,1))add('correct',q.id,q.topic);
    if(course===sukeCourse){
      for(const q of ordered.filter(q=>!s.attempts[q.id]&&!wrong.some(w=>w.id===q.id)))add('bank',q.id,q.topic);
      if(!items.length && ordered.length){
        const q=ordered[offset%ordered.length];
        items.push({kind:'bank',id:q.id,label:q.topic});
      }
    }else{
      for(const doc of docs)add('read',doc.slug,doc.name);
      for(const entry of coachLessons[course]||[]){const q=coachQuestion(entry);add('coach',q.id,q.topic);}
      if(!items.length&&docs.length)items.push({kind:'read',id:docs[offset%docs.length].slug,label:docs[offset%docs.length].name});
    }
    rows.push({date:stamp,items});
  }
  return {course,chapter,minutes,days,rows};
}
function getDayRow(course, stamp=dateKey(dayAt(0))) {
  const s=space(), plan=s.coursePlans?.[course],current=plan?.rows.find(r=>r.date===stamp);
  if(current)return current;
  if(stamp!==dateKey(dayAt(0)))return null;
  s.dailySuggestions ||= {};
  const key=[course,chapterFor(course),stamp].join('/');
  if(!s.dailySuggestions[key]){
    s.dailySuggestions[key]=makeItinerary(course,chapterFor(course),12,1).rows[0];
    save();
  }
  return s.dailySuggestions[key];
}
function completedTasks(stamp) {
  const days=space().journeyLog ||= {};
  return days[stamp] ||= {};
}
function finishTask(kind,id) {
  completedTasks(dateKey(dayAt(0)))[taskKey(kind,id)]=true;
}
function taskDone(t,date) {
  return Boolean(space().journeyLog?.[date]?.[taskKey(t.kind,t.id)]);
}
function dayItems(course,row) {
  if(!row)return [];
  const today=row.date===dateKey(dayAt(0));
  const checks=pendingRetests(course).filter(r=>today?r.due<=Date.now():dateKey(new Date(r.due))===row.date);
  const items=checks.map(r=>({kind:'verify',id:r.original,label:questionById.get(r.original)?.topic||'同考点复测'}));
  if(today){
    for(const q of courseMistakes(course).filter(q=>q.due<=Date.now())){
      if(!row.items.some(t=>t.id===q.id&&t.kind==='correct'))items.push({kind:'correct',id:q.id,label:q.topic});
    }
  }
  const previouslyFinished=Object.keys(space().journeyLog?.[row.date]||{}).filter(k=>k.startsWith('correct:')||k.startsWith('verify:'));
  for(const key of previouslyFinished){
    const [kind,id]=key.split(':');
    const q=questionById.get(id);
    if(q&&course===sukeCourse&&q.chapter===chapterFor(course)&&![...items,...row.items].some(t=>t.kind===kind&&t.id===id))
      items.push({kind,id,label:q.topic});
  }
  const all=[...items,...row.items];
  const finished=all.filter(t=>taskDone(t,row.date));
  const plan=space().coursePlans?.[course];
  const minutes=plan?.rows.some(r=>r.date===row.date)?plan.minutes:12;
  const slots=Math.max(1,Math.floor(minutes/4));
  return [...finished,...all.filter(t=>!taskDone(t,row.date)).slice(0,Math.max(0,slots-finished.length))];
}
const taskLabels={bank:'分层练习',correct:'订正错题',verify:'独立复测',read:'阅读',coach:'巩固练习'};
function dailyAction(t) {
  return 'data-study-kind="'+e(t.kind)+'" data-study-id="'+e(t.id)+'"';
}
function studyTaskRow(t,date) {
  return '<li><span><small>'+taskLabels[t.kind]+'</small> '+e(t.label)+(t.kind==='bank'?' · '+e(levelOf(questionById.get(t.id)))+'<span class="task-stem">'+e(questionById.get(t.id).text)+'</span>':'')+'</span>'+(taskDone(t,date)?'<span class="journey-done">✓ 已完成</span>':'<button '+dailyAction(t)+'>开始</button>')+'</li>';
}
function startStudyTask(kind,id) {
  if(kind==='bank')return openStudyQuestion(id,Boolean(space().attempts[id]));
  if(kind==='correct'&&questionById.has(id))return openStudyQuestion(id,true);
  if(kind==='verify'){openTab('review');return showRetest(id);}
  if(kind==='correct'){openTab('review');document.querySelector('[data-retry="'+CSS.escape(id)+'"]')?.click();return;}
  if(kind==='read'){const r=resources.find(x=>x.slug===id);if(r)openCatalogResource(r);return;}
  const entry=(coachLessons[focusCourse()]||[]).find(([key])=>key===id);
  if(entry){openTab('today');const host=$('daily-session');host.hidden=false;question(host,coachQuestion(entry));host.scrollIntoView({block:'center'});}
}
function recordCorrection(q, selected, verification) {
  const s=space(), correct=selected===q.answer, wasWrong=Boolean(s.mistakes[q.id]);
  s.attempts[q.id]={topic:q.topic,correct,selected,at:Date.now()};
  finishTask('bank',q.id);
  logPractice(sukeCourse,q.topic,correct,Boolean(verification&&correct));
  const checks=s.bankRetests ||= {};
  if(!correct && !verification){
    const completed=completedTasks(dateKey(dayAt(0)));
    delete completed[taskKey('correct',q.id)];delete completed[taskKey('verify',q.id)];
    s.mistakes[q.id]={...q,selected,due:Date.now()};
    delete checks[q.id];
    return '已加入错题本';
  }
  if(correct){
    delete s.mistakes[q.id];
    if(wasWrong){
      finishTask('correct',q.id);
      const occupied=Object.values(checks).filter(r=>!r.passed).map(r=>r.variant);
      const planned=(s.coursePlans?.[sukeCourse]?.rows||[]).flatMap(row=>row.items.map(t=>t.id));
      const variant=nextSibling(q,[...occupied,...planned])||nextSibling(q,occupied)||nextSibling(q);
      if(variant)checks[q.id]={original:q.id,variant:variant.id,due:localDayStart(1),passed:false};
    }
  }
  if(verification){
    const job=checks[verification];
    if(correct){job.passed=true;finishTask('verify',verification);return '复测通过，这个考点已完成巩固';}
    const original=questionById.get(verification), next=nextSibling(original,[q.id]);
    job.variant=next?.id||q.id;job.due=localDayStart(1);
    return '这次还需巩固，明天再换题复测';
  }
  return wasWrong&&correct?'已订正，明天换一道题验证':'答对了';
}
function retestPanels() {
  return pendingRetests(sukeCourse).map(r=>{
    const q=questionById.get(r.original);if(!q)return '';
    const ready=r.due<=Date.now();
    return '<article class="card"><span class="pill">'+(ready?'今天可复测':'已订正 · 等待复测')+'</span><h3>'+e(q.topic)+'</h3><p>原题：'+e(q.text)+'</p><p>'+new Date(r.due).toLocaleDateString('zh-CN')+' 用一道不同的题独立验证。</p>'+(ready?'<button data-study-kind="verify" data-study-id="'+e(q.id)+'">开始独立复测</button>':'')+'</article>';
  }).join('');
}
function showRetest(original) {
  const r=space().bankRetests?.[original];
  if(!r||r.passed||r.due>Date.now())return;
  let q=questionById.get(r.variant);
  if(q&&space().attempts[q.id]){
    const fresh=nextSibling(questionById.get(original),[q.id]);
    if(fresh&&!space().attempts[fresh.id]){q=fresh;r.variant=q.id;save();}
  }
  if(!q)return;
  const host=$('review-question');
  host.innerHTML='<p class="pill">独立复测 · '+e(q.topic)+'</p><div></div>';
  question(host.lastElementChild,q,true,original);
  host.scrollIntoView({block:'center'});
}
document.addEventListener('change',event=>{
  const t=event.target;
  if(t.matches('#focus-setup [name=course],#plan-form [name=course]')){
    t.form.querySelector('[data-chapter-field]').innerHTML=chapterField(t.value,chapterFor(t.value));
  }
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='focus-setup')return;
  event.preventDefault();const data=new FormData(event.target);
  useStudyCourse(data.get('course'),data.get('chapter'));
  space().focusChosen=true;space().editingFocus=false;save();openTab('today');
});
document.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('startOverview' in d)$('open-tour').click();
  if('focusEdit' in d){space().editingFocus=true;renderContent();document.querySelector('#focus-setup select')?.focus();}
  if(d.studyKind)startStudyTask(d.studyKind,d.studyId);
  if(d.sibling)openStudyQuestion(d.sibling,Boolean(space().attempts[d.sibling]));
  if(d.readFinished){finishTask('read',d.readFinished);const rec=todayRecord();if(!rec.read.includes(d.readFinished))rec.read.push(d.readFinished);save();openTab('today');}
});
function tutorSearchPool(source) {
  const q=sourceQuestion(source,examSelection());
  const course=q?sukeCourse:source?.course||source?.studyCourse||focusCourse();
  if(course===sukeCourse)return qbItems;
  if(source?.id==='roles-guide'||source?.bankId==='role-demo')return bank.filter(q=>q.id==='role-demo');
  return (coachLessons[course]||[]).map(coachQuestion);
}
function plannerView() {
  const s=space(), active=focusCourse(),subject=s.planSubject||subjectOf(resources.find(r=>r.course===active))||'数学';
  const names=[...new Set(subjectLessons(subject).map(r=>r.course))];
  const course=names.includes(active)?active:names.includes(sukeCourse)?sukeCourse:names[0];
  const plan=s.coursePlans?.[course],legacy=activePlan();
  return '<h1>学习计划</h1><p class="muted">从今天开始安排，今天要做的题会同步到「今日学习」。</p>'+
   '<form id="plan-form" class="journey-form"><label>计划学科<select id="plan-subject" name="subject">'+options(schoolSubjects,subject)+'</select></label>'+
   '<label>教材或课程<select name="course">'+courseOptions(names,course)+'</select></label><div data-chapter-field>'+chapterField(course,chapterFor(course))+'</div>'+
   '<div class="row"><label>学习天数<input name="days" type="number" required min="1" max="14" value="'+(plan?.days||legacy?.days||3)+'"></label>'+
   '<label>每天可用分钟<input name="minutes" type="number" required min="5" max="120" value="'+(plan?.minutes||legacy?.minutes||12)+'"></label></div>'+
   '<button class="primary">生成计划并查看今日任务</button></form><div id="plan-preview">'+planPreview(course)+'</div>'+
   (legacy?.tasks?.length?'<details class="card"><summary>之前保存的'+e(subject)+'计划</summary>'+legacy.tasks.map((t,i)=>'<p>'+e(t.name)+' <button data-complete="'+i+'">'+(t.done?'已完成':'标记完成')+'</button></p>').join('')+'</details>':'');
}
function planPreview(course) {
  const plan=space().coursePlans?.[course];
  if(!plan)return '';
  return '<h2>'+e(course)+' · '+plan.days+' 天计划</h2>'+plan.rows.map(row=>'<article class="card"><strong>'+e(row.date)+'</strong><p>'+dayItems(course,row).map(t=>e(taskLabels[t.kind]+' · '+t.label)+(taskDone(t,row.date)?' ✓':'')).join('、')+'</p></article>').join('');
}
function saveCoursePlan(days,minutes,course,chapter){
  if(!coursesInfo[course])return;
  useStudyCourse(course,chapter);
  const s=space();s.focusChosen=true;s.editingFocus=false;s.coursePlans ||= {};
  s.coursePlans[course]=makeItinerary(course,chapterFor(course),minutes,days);
}
function dailyProgressDial(done,total) {
  const percent = total ? Math.round(100 * done / total) : 0;
  return `<div class="daily-dial" aria-hidden="true">
    <svg viewBox="0 0 120 120" fill="none"><circle class="dial-rail" cx="60" cy="60" r="48"/><circle class="dial-ticks" cx="60" cy="60" r="57"/><circle class="dial-progress" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="${percent} 100" opacity="${done ? 1 : 0}" transform="rotate(-90 60 60)"/></svg>
    <span><strong>${done}<small> / ${total}</small></strong><em>今日完成</em></span></div>`;
}
function currentStudyBoard(){
  boardDate=dateKey(dayAt(0));
  const course=focusCourse(), chapter=chapterFor(course),row=getDayRow(course),tasks=dayItems(course,row);
  const next=tasks.find(t=>!taskDone(t,row.date)),done=tasks.filter(t=>taskDone(t,row.date)).length;
  const plan=space().coursePlans?.[course],minutes=plan?.rows.includes(row)?plan.minutes:12;
  const changed=space().editingFocus||!space().focusChosen;
  const agenda=tasks.map(t=>studyTaskRow(t,row.date)).join('');
  const currentChapter=course===sukeCourse?'第 '+chapter+' 章 · '+qbChapters[chapter-1].name:course;
  const counts=Object.entries(taskLabels).map(([k,label])=>{
    const n=tasks.filter(t=>t.kind===k&&!taskDone(t,row.date)).length;
    return n?label+' '+n+' 项':'';
  }).filter(Boolean);
  return '<div class="daily-board journey-board"><div class="day-heading"><h1>今日学习</h1><time>'+dayAt(0).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})+'</time></div>'+
    (changed?focusSetup():'')+
    '<section class="day-hero journey-hero"><div class="journey-focus"><div class="day-line"><span>'+e(course)+'</span><button data-focus-edit>调整课程与章节</button></div><h2>'+e(currentChapter)+'</h2>'+
    '<p>'+e(counts.join('，')||'今天的任务都完成了')+'</p><div class="journey-hero-actions">'+(next?'<button class="day-black" '+dailyAction(next)+'>继续'+e(taskLabels[next.kind])+'</button>':'<button class="day-black" data-open="home">回到我的课程</button>')+
    '<button data-open="plan">调整学习计划</button></div></div>'+dailyProgressDial(done,tasks.length)+'</section>'+
    '<section><div class="day-line"><h2>今日任务</h2><small>已完成 '+done+' / '+tasks.length+' 项 · 计划用时 '+minutes+' 分钟</small></div><ul class="journey-list">'+agenda+'</ul></section>'+
    '<section id="daily-session" class="day-gray" hidden></section>'+
    (course==='一次函数'?interceptHome():'')+
    '<section class="day-gray" id="day-schedule">'+dailySchedule()+'</section>'+
    '<section class="day-gray day-course"><div class="day-line"><strong>'+e(course)+'</strong><button data-my-show="'+e(course)+'">查看我的课程</button></div>'+weeklyPeerLine(course)+coachCard(course)+'</section><details class="journey-trends"><summary>我的学习趋势</summary>'+dailyCharts()+'</details></div>';
}
function scheduledEntries(day) {
  const course=focusCourse(),date=dateKey(dayAt(day)), row=space().coursePlans?.[course]?.rows.find(r=>r.date===date);
  const entries=dayItems(course,row||{date,items:[]}).map(t=>({title:t.label,
    detail:taskLabels[t.kind]+' · '+course,open:t.kind==='verify'?'data-open="review"':'data-open="plan"'}));
  if(course==='一次函数'){
    const loop=space().interceptLoop;
    if(loop?.phase==='scheduled'&&loop.due===date)entries.unshift({title:'纵截距独立复测',detail:'根据你的变式练习安排',open:'data-open="intercept-practice"'});
  }
  const coach=space().coach?.[course];
  if(coach?.next===date && !entries.some(t=>t.title===coach.topic))
    entries.push({title:coach.topic,detail:'学后巩固',open:'data-coach-course="'+e(course)+'" data-coach-review="'+e(coach.id)+'"'});
  return entries;
}
document.addEventListener('change',ev=>{
  if(ev.target.matches('#plan-form [name=course]'))$('plan-preview').innerHTML=planPreview(ev.target.value);
});

let boardDate='';
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||space().active!=='today'||space().editingFocus)return;
  if(boardDate!==dateKey(dayAt(0)))renderContent();
});
