// Each row supplies the correct choice followed by two alternative responses.
const bankChoices = [
  ["m ≠ 3","m = 3","m ≠ 0"],["1 和 5","−1 和 −5","2 和 3"],["37/4","49/4","13/4"],["6 米","9 米","−9 米"],
  ["−2","2","−12"],["x 从 −2 到 2","x 从 1 到 2","x 从 −4 到 −2"],["80 千米/时","60 千米/时","180 千米/时"],
  ["一定，弦长等于直径","不一定，只要弦长大于半径即可","不能确定圆的直径"],["(3,4)，5","(6,8)，10","(3,4)，25"],["16","8","12"],["43°","86°","172°"],["点在圆内，直线相切","点在圆上，直线相切","点在圆内，直线相交"],["18","9","36"],["12+3π 厘米，9π 平方厘米","3π 厘米，9π 平方厘米","12+3π 厘米，36π 平方厘米"],
  ["8 本","7.5 本","9 本"],["中位数 6，众数 3","中位数 5，众数 3","中位数 7，众数 6"],["2、5、9、13、16；箱长 8","2、4、8、12、16；箱长 8","2、5、9、13、16；箱长 14"],["甲，方差为 2/3","乙，方差为 8/3","一样稳定，均值相同"],
  ["分别为 2/3 和 1/3","各为 1/2","分别为 1/3 和 2/3"],["1/3","1/2","2/3"],["1/3","1/2","2/3"],["约 90 件","一定正好 90 件","约 9 件"],
  ["a ≠ −1","a = −1","a ≠ 1"],["0 或 4","只有 4","0 或 −4"],["8","7","−2"],["2+2√2 米","2√2 米","4 米"],["x=2 时的值更小","x=4 时的值更小","两值相等"],["8≤v≤12","v≥12","v≤8"],
  ["−4 或 2","4 或 −2","−4 或 −2"],["x²−6x+5=0","x²+6x+5=0","x²−5x+6=0"],["y=12/x，在","y=−12/x，在","y=12/x，不在"],["5 厘米","12 厘米","1 厘米"],["180°，4π 厘米","90°，2π 厘米","180°，8π 厘米"],["乙；无法判断极差","甲；甲的极差更小","乙；乙的极差必定更小"],["84 分","85 分","86 分"],["1/3","4/9","2/3"]
];
const qbChapters=sukeBooks.slice(0,5);
const originalQuestions=sukeBooks.flatMap((book,b)=>book.items.map((item,i)=>({...item,id:book.slug+'-q'+i,book:b,index:i,chapter:Number(item.section.split('.')[0])}))).map((q,i)=>{
 const [correct,...options]=bankChoices[i],answer=(i*7+1)%3;
 options.splice(answer,0,correct);
 return {...q,title:q.text,reason:q.steps,options,answer};
});
const qbLinks=[['1.2','2.3'],['1.2','3.3'],['2.1','2.3'],['3.1','3.4'],['3.4','3.7'],['4.1','4.4'],['4.1','5.4'],['5.1','5.3'],['2.1','3.7'],['3.6','5.1'],['4.2','5.4']];
const qbColors=['#ba4b61','#317da1','#33816c','#8064a2','#a56928'];
function qbState(){return space().mathBank ||= {chapter:1,section:'',filter:'全部',current:'',links:true};}
function qbList(s){return qbItems.filter(q=>q.chapter===s.chapter&&(!s.section||s.section===q.section)&&(s.filter==='全部'||(s.filter==='错题'?(space().mistakes[q.id]||s.current===q.id):s.filter==='自测卷'?q.book>=5:q.book<5)));}
function qbCard(){return '<button class="qb-card" data-open="mathbank"><b>苏科版九上 · 题库</b><span>5 章　22 个知识点</span><strong>已做 '+qbItems.filter(q=>space().attempts[q.id]).length+' / '+qbItems.length+'　进入练习</strong></button>';}
const routeNames = ['方程','函数','圆与几何','数据分析','概率'];
const chapterSummaries=[
 '从辨认二次项出发，学会选择合适的方法解方程，再用根与系数的关系和实际条件检验答案。',
 '从两个量的乘积不变出发，建立反比例函数，用图象描述变化，再回到速度、时间等实际问题。',
 '从确定一个圆开始，研究弦、角和直线的位置，最后用弧长与扇形面积解决度量问题。',
 '同一组数据可以从中心、位置和波动三个角度描述。选择合适的统计量，再用箱线图比较分布。',
 '从等可能的基本结果出发，用列表、树状图计算概率，再判断抽签是否公平、估计事件发生的数量。'
];
// Directed links show where each chapter is used later.
const sectionById=new Map(originalQuestions.filter(q=>q.book<5).map(q=>[q.section,q]));
const levelsByBook=[
 ['入门','理解','应用','应用'],['入门','辨析','应用'],['入门','应用','应用','理解','辨析','应用','应用'],
 ['应用','入门','理解','辨析'],['辨析','理解','应用','应用'],
 ['入门','理解','应用','综合','辨析','应用'],['理解','理解','辨析','应用','综合','辨析','应用','应用']
];
const practiceLevels=['入门','理解','应用','辨析','综合','拓展'];
const levelOf=q=>q.level||levelsByBook[q.book][q.index];
const practiceSheets=new Map();
const qbItems=[...originalQuestions];
for(const [section,exercises] of Object.entries(gradedPractice)){
 const lesson=sectionById.get(section);
 const slug='suke-practice-'+section.replace('.','-');
 const items=exercises.map((entry,index)=>{
   const options=entry.choices.slice(1);
   const answer=(index+lesson.chapter+lesson.index)%entry.choices.length;
   options.splice(answer,0,entry.choices[0]);
   return {id:slug+'-q'+index,book:lesson.book,index,sourceSlug:slug,section,chapter:lesson.chapter,
     topic:lesson.topic,level:entry.level,model:entry.model,title:entry.text,text:entry.text,hint:entry.hint,
     steps:entry.steps,reason:entry.steps,why:entry.steps,answer,options};
 });
 qbItems.push(...items);
 practiceSheets.set(slug,items.map(q=>({...q,text:q.text+'\n'+q.options.map((option,i)=>String.fromCharCode(65+i)+'. '+option).join('　')})));
 resources.push({slug,course:sukeCourse,subject:'初中数学',badge:'专题练习',cover:section+' · 分层练习',
   name:lesson.topic+' · 专项练习',text:items.map((q,i)=>(i+1)+'. '+q.text).join('\n\n')});
}
// The question rail and the next/previous buttons follow the same textbook order.
qbItems.sort((a,b)=>a.chapter-b.chapter||Number(a.section.split('.')[1])-Number(b.section.split('.')[1])||
 practiceLevels.indexOf(levelOf(a))-practiceLevels.indexOf(levelOf(b)));
function openBankGroups(s,list){
 if(Array.isArray(s.expanded))return s.expanded;
 const initial=s.expanded??list.find(q=>q.id===s.current)?.section??list[0]?.section;
 return initial?[initial]:[];
}
function focusBankQuestion(s,list,q){
 if(!q)return;
 s.expanded=[...new Set([...openBankGroups(s,list),q.section])];
 s.current=q.id;
}
const recordOf=q=>space().attempts[q.id];
const doneCount=qs=>qs.filter(recordOf).length;
function sectionStatus(section){
 const questions=qbItems.filter(q=>q.section===section);
 return questions.every(q=>recordOf(q)?.correct)?'complete':doneCount(questions)?'active':'new';
}
function bankBar(s){
 const sectionMode=s.browse==='point' || Boolean(s.section);
 const dots=i=>{
   const group=qbItems.filter(q=>q.chapter===i);
   const percent=100*doneCount(group)/group.length;
   const wrong=group.some(q=>space().mistakes[q.id]);
   return `<i class="chapter-ring" style="--p:${percent}%"></i>${wrong?'<i class="wrong-dot" aria-label="有待复习错题"></i>':''}`;
 };
 const tabs=qbChapters.map((_,i)=>`<button data-qb-ch="${i+1}" aria-pressed="${s.chapter===i+1}">第 ${i+1} 章${dots(i+1)}</button>`).join('');
 const wrong=Object.keys(space().mistakes).length;
 return `<section id="math-bank"><div class="bank-bar"><h1>题库</h1><div class="bank-switch" aria-label="浏览方式"><button data-qb-group="chapter" aria-pressed="${!sectionMode}">按章</button><button data-qb-group="point" aria-pressed="${sectionMode}">按考点</button></div><span class="bank-done">已做 ${doneCount(qbItems)} 题</span><span class="bank-count">共 ${qbItems.length} 道原创题</span><button class="bank-errors" data-open="review">错题本 <b>${wrong}</b></button></div>${sectionMode?'':'<div class="row metro-tabs bank-tabs">'+tabs+'</div>'}`;
}
function chapterRail(s,list,chapter){
 const groups=chapter.items.map(t=>[t,list.filter(q=>q.section===t.section)]).filter(([,qs])=>qs.length);
 const openGroups=openBankGroups(s,list);
 const filters=['全部','同步练习','自测卷','错题'].map(f=>`<button data-qb-filter="${f}" aria-pressed="${f===s.filter}">${f}</button>`).join('');
 const index=groups.map(([topic,qs])=>{
   const expanded=openGroups.includes(topic.section);
   const levels=practiceLevels.map(level=>{
     const byLevel=qs.filter(q=>levelOf(q)===level);
     if(!byLevel.length)return '';
     const tiles=byLevel.map(q=>{
       const n=list.indexOf(q)+1,record=recordOf(q);
       return `<button data-qb-id="${q.id}" title="${e((q.book>=5?sukeBooks[q.book].name+' · ':'')+levelOf(q)+' · 第 '+n+' 题')}" class="q-tile ${q.book>=5?'paper-tile':''} ${record?(record.correct?'correct':'incorrect'):''}" aria-pressed="${s.current===q.id}" aria-label="第 ${n} 题，${record?(record.correct?'答对':'答错'):'未做'}">${record?(record.correct?'✓':'×'):n}</button>`;
     }).join('');
     return '<div class="q-level'+(byLevel.some(q=>q.id===s.current)?' current-level':'')+'"><small>'+level+'</small><div>'+tiles+'</div></div>';
   }).join('');
   return `<div class="q-group"><button class="q-group-title" aria-expanded="${expanded}" data-qb-expand="${topic.section}"><i></i><span>${e(topic.topic)}</span><small>${doneCount(qs)}/${qs.length}</small></button>${expanded?levels:''}</div>`;
 }).join('');
 const selector=s.section?`<label class="pick-topic">考点<select id="qb-topic">${Array.from(sectionById.values()).map(t=>`<option value="${t.section}" ${t.section===s.section?'selected':''}>${e(t.section+' '+t.topic)}</option>`).join('')}</select></label>`:'';
 return `<section class="chapter-rail" aria-label="题目导航"><div class="rail-title">第 ${s.chapter} 章</div>${selector}<div class="rail-filters">${filters}</div><button class="rail-overview" data-qb-intro aria-pressed="${!s.current}"><span aria-hidden="true">✧</span> 本章简介</button><div class="rail-groups">${index||'<p>当前筛选下暂无题目。</p>'}</div><div class="rail-key"><span>方块</span><i>2</i>未做 <b>✓</b>答对 <em>×</em>答错 <i class="paper-mark"></i>自测题</div></section>`;
}
function selectSection(s,section){
 Object.assign(s,{browse:'point',chapter:Number(section.split('.')[0]),section,current:'',expanded:section,filter:'全部',topicQuestionFilter:'全部'});
}
function chapterIntro(s,list,chapter){
 const topics=chapter.items.filter(t=>!s.section||s.section===t.section);
 const next=list.find(q=>!recordOf(q))||list[0];
 const links=qbLinks.filter(([a,b])=>topics.some(t=>t.section===a)&&sectionById.has(b)&&(!topics.some(t=>t.section===b)||s.section));
 const targets=[...new Set(links.map(([,b])=>b))];
 const color=qbColors[s.chapter-1],focus=sectionById.get(s.section);
 const route=topics.map(t=>`<button class="intro-stop" data-qb-study="${t.section}" data-section="${t.section}"><i class="status-ring ${sectionStatus(t.section)}"></i><span><b>${e(t.topic)}</b><small>${e(t.note)}</small></span></button>`).join('');
 const related=targets.map(id=>{const t=sectionById.get(id);return `<button data-qb-study="${id}" data-target="${id}"><i class="status-ring ${sectionStatus(id)}"></i><span>${e(t.topic)}</span><small>第 ${t.chapter} 章</small></button>`;}).join('');
 return `<article class="bank-sheet intro-sheet" style="--chapter-color:${color}"><small class="chapter-kicker">第 ${s.chapter} 章${focus?' · '+focus.section:''}</small><h2>${e(focus?.topic||chapter.name)}</h2><div class="bank-badges"><b>${list.length} 题</b><b>${list.filter(q=>q.book<5).length} 道同步练习</b><b>${list.filter(q=>q.book>=5).length} 道自测</b></div><p class="intro-text">${e(focus?.note||chapterSummaries[s.chapter-1])}</p><div class="intro-key"><span>主线 <b>${routeNames[s.chapter-1]}</b></span><span><i class="status-ring"></i>未练习 <i class="status-ring active"></i>已练习 <i class="status-ring complete"></i>全部答对</span></div><div class="intro-network"><section><h3>本章</h3><div class="intro-stops">${route}</div></section>${targets.length?`<section class="intro-targets"><h3>之后会用到</h3>${related}</section>`:''}<svg aria-hidden="true" class="intro-wires"></svg></div><div class="intro-cta">${next?`<button class="bank-black" data-qb-id="${next.id}">${doneCount(list)===list.length?'再练':doneCount(list)?'继续':'开始'}第 ${list.indexOf(next)+1} 题</button>`:'<span>当前筛选下没有题目。</span>'}</div></article>`;
}
let introObserver;
function drawIntroLinks(){
 introObserver?.disconnect();
 const net=document.querySelector('.intro-network');
 if(!net||!net.querySelector('[data-target]'))return;
 const draw=()=>{
   const svg=net.querySelector('svg'), box=net.getBoundingClientRect();
   const paths=[];
   for(const [a,b] of qbLinks){
     const src=net.querySelector('[data-section="'+a+'"]'),dst=net.querySelector('[data-target="'+b+'"]');
     if(!src||!dst)continue;
     const u=src.getBoundingClientRect(),v=dst.getBoundingClientRect();
     const x=u.right-box.left+2,y=u.top-box.top+u.height/2,x2=v.left-box.left-5,y2=v.top-box.top+v.height/2;
     if(x2<=x)continue;
     const mid=(x+x2)/2;
     paths.push('<path d="M '+x+' '+y+' C '+mid+' '+y+' '+mid+' '+y2+' '+x2+' '+y2+'"/>');
   }
   svg.innerHTML=paths.join('');
 };
 draw();introObserver=new ResizeObserver(draw);introObserver.observe(net);
}
function chapterQuestion(s,list,q,attempt){
 const index=list.indexOf(q);
 const draft=topicSession(s).choices.get(q.id);
 const options=q.options.map((o,i)=>{
   const right=attempt&&i===q.answer,wrong=attempt&&!attempt.correct&&i===attempt.selected;
   return `<button class="bank-choice ${right?'right':wrong?'wrong-answer':!attempt&&draft===i?'chosen':''}" aria-pressed="${!attempt&&draft===i}" data-qb-answer="${i}" ${attempt?'disabled':''}><b>${String.fromCharCode(65+i)}</b><span>${e(o)}</span>${right?'✓':wrong?'×':''}</button>`;
 }).join('');
 const feedback=attempt?`<div class="bank-feedback" role="status"><b>${attempt.correct?(space().bankRetests?.[q.id]&&!space().bankRetests[q.id].passed?'已订正，明天换一道题验证':'答对了'):'已加入错题本'}</b><p>${e(q.steps)}</p><button data-qb-retry>重新作答</button></div>`:'<button data-qb-confirm class="topic-confirm" '+(Number.isInteger(draft)?'':'disabled')+'>确认</button><details class="bank-hint"><summary>给个提示</summary><p>'+e(q.hint)+'</p></details>';
 return `<div><article class="bank-sheet question-sheet"><div class="answer-meta"><span><strong>${index+1}</strong>/${list.length}</span><b>单选</b><b>${levelOf(q)}</b><b>${q.book<5?'同步练习':'自测卷'}</b><small>${e(q.topic)}</small></div><h2>${e(q.text)}</h2>${solutionButton(q)}${coneButton(q)}<div class="choice-stack">${options}</div>${feedback}<button data-qb-source class="bank-tutor">回原题问小芽</button> <button class="bank-tutor" data-open="today">回到今日任务</button></article><div class="answer-pager"><button data-qb-prev ${index===0?'disabled':''}>上一题</button>${index<list.length-1?'<button data-qb-next class="bank-black">下一题</button>':'<button data-qb-intro class="bank-black">回到本章简介</button>'}</div></div>`;
}

function recordBankAnswer(q,selected){
 return recordCorrection(q,selected);
}
function openBankSource(q){
 openCatalogResource(resources.find(r=>r.slug===(q.sourceSlug||sukeBooks[q.book].slug)));
 pickExam(q.index);
 showContextTutor(currentDoc(),'paper:'+currentDoc().id+':'+q.index);
 document.querySelector('.exam-question.picked')?.scrollIntoView({block:'nearest'});
}

function qbView(){
 const s=qbState(), list=qbList(s),q=list.find(t=>t.id===s.current),attempt=q&&s.retry!==q.id&&space().attempts[q.id];
 const shell=bankBar(s);
 if(s.browse==='point'||s.section)return shell+topicBankView(s)+'</section>';
 const chapter=qbChapters[s.chapter-1];
 return shell+'<div class="chapter-page">'+chapterRail(s,list,chapter)+(q?chapterQuestion(s,list,q,attempt):chapterIntro(s,list,chapter))+'</div></section>';
}
document.addEventListener('change',ev=>{
 if(ev.target.id!=='qb-topic')return;
 selectSection(qbState(),ev.target.value);save();renderContent();
});
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('#math-bank button');if(!b)return;
 const d=b.dataset,s=qbState(),list=qbList(s),q=list.find(t=>t.id===s.current);
 if('qbCh' in d)Object.assign(s,{browse:'chapter',chapter:Number(d.qbCh),section:'',filter:'全部',current:'',expanded:null});
 else if(d.qbGroup==='point')Object.assign(s,{browse:'point',section:'',current:''});
 else if(d.qbGroup==='chapter')Object.assign(s,{browse:'chapter',chapter:s.chapter||1,section:'',current:'',expanded:null});
 else if(d.qbStudy)selectSection(s,d.qbStudy);
 else if('qbIntro' in d)s.current='';
 else if(d.qbExpand){
   const opened=openBankGroups(s,list);
   s.expanded=opened.includes(d.qbExpand)?opened.filter(k=>k!==d.qbExpand):[...opened,d.qbExpand];
 }
 else if(d.qbFilter)Object.assign(s,{current:'',filter:d.qbFilter});
 else if(d.qbId)focusBankQuestion(s,list,list.find(t=>t.id===d.qbId));
 else if(q&&'qbAnswer' in d){
   if(recordOf(q)&&s.retry!==q.id)return;
   topicSession(s).choices.set(q.id,Number(d.qbAnswer));
   const sheet=b.closest('.question-sheet');
   for(const option of sheet.querySelectorAll('[data-qb-answer]')){
     option.classList.toggle('chosen',option===b);option.setAttribute('aria-pressed',String(option===b));
   }
   sheet.querySelector('[data-qb-confirm]').disabled=false;return;
 }
 else if(q&&'qbConfirm' in d){
   const drafts=topicSession(s).choices, selected=drafts.get(q.id);
   if(!Number.isInteger(selected)||(recordOf(q)&&s.retry!==q.id))return;
   drafts.delete(q.id);s.retry='';recordBankAnswer(q,selected);
 }
 else if(q&&'qbRetry' in d){s.retry=q.id;}
 else if(q&&('qbNext' in d||'qbPrev' in d)){const next=list[list.indexOf(q)+('qbNext' in d?1:-1)];focusBankQuestion(s,list,next);}
 else if(q&&'qbSource' in d){openBankSource(q);return;}
 else return;
 const rail=b.closest('#math-bank').querySelector('.rail-groups');
 const railOffset=rail?.scrollTop;
 save();renderContent();
 const newRail=document.querySelector('#math-bank .rail-groups');
 if(newRail&&railOffset!==undefined&&!('qbCh' in d||d.qbFilter||d.qbGroup||d.qbStudy)){
   newRail.scrollTop=railOffset;
   if('qbNext' in d||'qbPrev' in d){
     const tile=newRail.querySelector('.q-tile[aria-pressed=true]');
     if(tile){
       const box=tile.getBoundingClientRect(),frame=newRail.getBoundingClientRect();
       if(box.top<frame.top)newRail.scrollTop+=box.top-frame.top;
       else if(box.bottom>frame.bottom)newRail.scrollTop+=box.bottom-frame.bottom;
     }
   }
 }
});
