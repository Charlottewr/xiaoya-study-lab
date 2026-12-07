let scheduleDay=1;
function dayAt(offset){
 const d=new Date();d.setDate(d.getDate()+offset);return d;
}
function dateKey(d){return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');}
function todayRecord(){
 const s=space(),key=dateKey(dayAt(0));
 s.studyDays ||= {};
 return s.studyDays[key] ||= {read:[],reviewed:[]};
}
function dayDate(d){return (d.getMonth()+1)+'/'+d.getDate();}
function logPractice(course,topic,correct,verified){
 const stats=space().practiceStats ||= {}, dates=stats[course] ||= {}, row=dates[dateKey(dayAt(0))] ||= {right:0,wrong:0,topics:[],verified:[]};
 row[correct?'right':'wrong']++;
 if(!row.topics.includes(topic))row.topics.push(topic);
 if(verified&&!row.verified.includes(topic))row.verified.push(topic);
}
function dailyCharts(){
 const dates=space().practiceStats?.[focusCourse()]||{};
 const days=Array.from({length:30},(_,i)=>{const day=dayAt(i-29),r=dates[dateKey(day)];return [r?.right||0,r?.wrong||0,dayDate(day)];});
 const weeks=Array.from({length:12},(_,i)=>{
   const topics=new Set(),passed=new Set();
   for(let d=0;d<7;d++){
     const r=dates[dateKey(dayAt((i-11)*7-d))];
     r?.topics.forEach(t=>topics.add(t));r?.verified.forEach(t=>passed.add(t));
   }
   return [passed.size,topics.size-passed.size,dayDate(dayAt((i-11)*7))];
 });
 const bars=(values,labelA,labelB,extra='')=>{
   const max=Math.max(1,...values.map(([a,b])=>a+b));
   return '<div class="stats-chart '+extra+'">'+values.map(([a,b,date])=>'<div title="'+date+' · '+labelA+' '+a+'，'+labelB+' '+b+'"><i style="height:'+100*b/max+'%"></i><b style="height:'+100*a/max+'%"></b></div>').join('')+'</div><div class="day-line"><small>'+values[0][2]+'</small><small>'+values.at(-1)[2]+'</small></div>';
 };
 const right=days.reduce((n,d)=>n+d[0],0),count=days.reduce((n,d)=>n+d[0]+d[1],0);
 return '<div class="day-charts day-gray"><div><div class="day-line"><b>近 30 天做题</b><small>'+count+' 次作答'+(count?' · 答对 '+Math.round(100*right/count)+'%':'')+'</small></div>'+bars(days,'答对','答错')+'<small>绿 · 答对　粉 · 答错</small></div><div><b>近 12 周的知识点</b>'+bars(weeks,'复测通过','已练习','weekly')+'<small>绿 · 复测通过　蓝 · 已练习</small></div></div>';
}
function dailySchedule(){
 const days=Array.from({length:7},(_,i)=>i+1),items=scheduledEntries(scheduleDay);
 return `<div class="day-line"><h2>接下来</h2><small>未来七天复习安排</small></div><div class="day-week">${days.map(i=>`<button data-day-date="${i}" aria-pressed="${i===scheduleDay}"><small>${i===1?'明天':dayAt(i).toLocaleDateString('zh-CN',{weekday:'short'})}</small><b>${scheduledEntries(i).length||'–'}</b></button>`).join('')}</div><p>${dayAt(scheduleDay).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}</p>${items.map(r=>`<button class="day-item" ${r.open}><b>${e(r.title)}</b>　<small>${e(r.detail)} →</small></button>`).join('')||'<small>这一天暂无复习安排。</small>'}`;
}
const weeklyPeerExamples={[sukeCourse]:6,"一次函数":3,"二次函数":5,"电流与电阻":6,"化学反应":4,"植物的生命活动":7,"英语时态":8,"诗歌鉴赏":2,"直线运动":5};
function weeklyPeerLine(course){
 const count=weeklyPeerExamples[course];
 if(count===undefined)return '';
 return `<p class="day-peers"><span aria-hidden="true">👥</span> 本周 ${count} 位同学在复习 <small>示例</small></p>`;
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.dayDate){scheduleDay=Number(b.dataset.dayDate);$('day-schedule').innerHTML=dailySchedule();}
 if('dayClose' in b.dataset)renderContent();
});
const coachLessons={
 "一次函数":[
  ["q2","先想一想，纵轴上的点，哪个坐标总是零？"],
  ["q1","把表达式与 y = kx + b 对齐，注意系数前面的符号。"],
  ["q3","想象 x 从 0 增加到 1。哪一个式子的值会变小？"]],
 "电流与电阻":[
  ["coach-ohm","先把电压和电阻写在纸上，再看 I = U / R。","欧姆定律","12 Ω 电阻两端电压为 6 V，电流是多少？",["0.5 A","2 A","72 A"],0,"I = 6 / 12 = 0.5 A。"],
  ["coach-series","串联电路中电流相同。比较两个电阻的大小。","串联分压","2 Ω 与 4 Ω 串联，总电压为 6 V，4 Ω 两端的电压是多少？",["2 V","3 V","4 V"],2,"总电阻为 6 Ω，电流为 1 A，4 Ω 电阻分得 4 V。"]],
 "化学反应":[
  ["coach-mass","想一想，称量时有哪些物质离开了容器？","质量守恒","敞口容器中反应产生气体，称量值变小。哪项解释最合理？",["原子消失了","气体逸出了称量范围","质量守恒失效"],1,"逸出的气体也属于生成物，要计入反应后的总质量。"],
  ["coach-balance","先数氧原子，再让两边的氢原子数相同。","方程式配平","配平 H₂ + O₂ → H₂O，最简整数系数依次为？",["1、1、1","1、2、1","2、1、2"],2,"2H₂ + O₂ → 2H₂O，两边均有 4 个氢原子和 2 个氧原子。"]]
};
function coachQuestion(entry){
 const [id,hint,topic,title,options,answer,reason]=entry;
 return bank.find(q=>q.id===id)||{id,topic,title,options,answer,reason};
}
function recordCoachAnswer(s,q,selected,correct){
 const course=Object.keys(coachLessons).find(c=>coachLessons[c].some(([id])=>id===q.id));
 if(!course)return;
 s.coach ||= {};
 s.coach[course]={id:q.id,topic:q.topic,selected,correct,next:correct?dateKey(dayAt(1)):null};
}
function coachTarget(course){
 const entries=coachLessons[course],s=space(),last=s.coach?.[course];
 const mistake=entries.find(([id])=>s.mistakes[id]);
 if(last&&!last.correct)return entries.find(([id])=>id===last.id);
 if(mistake)return mistake;
 if(last)return entries[(entries.findIndex(([id])=>id===last.id)+1)%entries.length];
 return entries.find(([id])=>!s.attempts[id]?.correct)||entries[0];
}
function coachCard(course){
 if(!coachLessons[course])return '';
 const entry=coachTarget(course),q=coachQuestion(entry),s=space(),last=s.coach?.[course],wrong=s.mistakes[q.id];
 let title='先试一道'+q.topic+'题',detail=q.title,action='开始这道题';
 if(wrong){title='再练一次'+q.topic;detail=q.id==='q2'&&wrong.selected===1?'上次你选了 (−3, 0)。这次先分清横轴和纵轴。':'上次这题选了「'+q.options[wrong.selected]+'」。小芽准备了一条提示。';action='继续这道题';}
 else if(last?.correct){title='你上次答对了「'+last.topic+'」';detail=last.next===dateKey(dayAt(1))?'明天再做一道巩固题，已放进下方的复习安排。':'从「'+q.topic+'」再练一道，看看还记得多少。';action='再练一道';}
 return `<div class="coach-card"><div><small>🌱 小芽的学习建议</small><h3>${e(title)}</h3><p>${e(detail)}</p></div><button data-coach-course="${e(course)}">${action} →</button></div>`;
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-coach-course]');if(!btn)return;
 const course=btn.dataset.coachCourse;
 const entry=coachLessons[course].find(([id])=>id===btn.dataset.coachReview)||coachTarget(course);
 const q=coachQuestion(entry),host=$('daily-session');
 host.hidden=false;
 host.innerHTML=`<div class="day-line"><h2>${e(course)} · ${e(q.topic)}</h2><button data-day-close>返回今日学习</button></div><details class="coach-hint"><summary>🌱 小芽，给我一点提示</summary><p>${e(entry[1])}</p></details><div id="coach-question"></div>`;
 question($('coach-question'),q,true);
 host.querySelector('form').addEventListener('submit',()=>{
  const rec=todayRecord();
  if(space().attempts[q.id]?.correct&&!rec.reviewed.includes(q.id)){rec.reviewed.push(q.id);save();}
  if(!host.querySelector('[data-coach-return]'))host.insertAdjacentHTML('beforeend','<button class="day-black" data-day-close data-coach-return>回到首页看下一步 →</button>');
 });
 host.scrollIntoView({block:'center'});host.querySelector('summary').focus({preventScroll:true});
});
