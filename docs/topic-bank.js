// Both bank views use the same question IDs and attempt records.
const topicQuestions = new Map([...sectionById.keys()].map(id => [id, qbItems.filter(q => q.section === id)]));
const topicDrafts = new WeakMap();
function topicSession(s) {
  if (!topicDrafts.has(s)) topicDrafts.set(s, { choices: new Map(), pinned: '', returnY: null });
  return topicDrafts.get(s);
}
function topicFacts(topic) {
  const questions = topicQuestions.get(topic.section);
  const papers = questions.filter(q => q.book >= qbChapters.length);
  return { topic, questions, papers, coverage: new Set(papers.map(q => q.book)).size,
    done: doneCount(questions), correct: questions.filter(q => recordOf(q)?.correct).length,
    wrong: questions.filter(q => space().mistakes[q.id]).length };
}
const topicIcons = {
  list: '<path d="M4 5h16M4 10h12M4 15h6m4 0 2 2 4-5"/>',
  heat: '<path d="M13 2c1 5-3 6-2 10 2 0 4-2 4-5 4 4 6 9 3 12-3 4-10 4-13-1-2-4 1-8 4-11-1 3 0 4 1 4 0-3 3-5 3-9Z"/>',
  paper: '<path d="M6 2h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm8 0v5h5M8 12h8m-8 4h6"/>',
  bank: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>'
};
function topicIcon(name) {
  return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+topicIcons[name]+'</svg>';
}
function topicSwitch(label, key, current, options) {
  return '<div class="topic-switch" role="group" aria-label="'+label+'">'+options.map(([value, text, icon]) =>
    '<button data-pt-'+key+'="'+value+'" aria-pressed="'+(value===current)+'">'+(icon?topicIcon(icon):'')+text+'</button>'
  ).join('')+'</div>';
}
function coverageDots(n) {
  return '<span class="topic-dots" aria-hidden="true">'+sukeBooks.slice(qbChapters.length).map((_,i)=>'<i'+(i<n?' class="lit"':'')+'></i>').join('')+'</span>';
}
function topicRow(f) {
  const {topic,questions,papers,done,wrong,coverage} = f;
  return `<button class="topic-row" data-pt-open="${topic.section}">
    <span class="topic-ring" style="--amount:${done/questions.length*100}%;--ring:${f.correct===questions.length?'#35915b':'#4683e8'}" title="已做 ${done}/${questions.length}"><span>${done||''}</span></span>
    <span class="topic-row-copy"><strong>${e(topic.topic)}</strong><span class="topic-desc">${e(topic.note)}</span>
      <span class="topic-meta"><span>第 ${topic.chapter} 章 · ${topic.section}</span><span>${coverageDots(coverage)}覆盖 ${coverage} 份自测卷</span><span>${topicIcon('paper')}${papers.length} 道自测题</span><span>${topicIcon('bank')}题库 ${questions.length-papers.length} 道</span>${wrong?'<span class="topic-error-text">错题 '+wrong+'</span>':''}</span>
    </span><span class="topic-forward">${topicIcon('next')}</span></button>`;
}
function topicListView(s) {
  const all = [...sectionById.values()].map(topicFacts);
  const started=all.filter(f=>f.done).length, mastered=all.filter(f=>f.correct===f.questions.length).length;
  const visible=all.filter(f=>!s.topicOnlyWrong||f.wrong);
  const heat=s.topicOrder==='heat';
  const groups=new Map();
  if(heat)visible.sort((a,b)=>b.coverage-a.coverage||b.papers.length-a.papers.length);
  for(const f of visible){
    const heading=heat?(f.coverage?'覆盖 '+f.coverage+' 份自测卷':'同步练习考点'):'第 '+f.topic.chapter+' 章　'+qbChapters[f.topic.chapter-1].name;
    if(!groups.has(heading))groups.set(heading,[]);
    groups.get(heading).push(f);
  }
  const summary=`<div class="topic-progress"><div><b>已练考点 ${started}<span> / ${all.length}</span></b><small>全部答对 ${mastered} 个</small></div>
    <div class="topic-track" role="img" aria-label="已练 ${started} 个，共 ${all.length} 个考点，其中 ${mastered} 个全部答对"><i style="width:${100*started/all.length}%"></i><b style="width:${100*mastered/all.length}%"></b></div></div>`;
  const switches=topicSwitch('排列顺序','order',heat?'heat':'chapter',[['chapter','按章'],['heat','按热度','heat']])+
    topicSwitch('考点范围','scope',s.topicOnlyWrong?'wrong':'all',[['all','全部'],['wrong','错题']]);
  const body=!visible.length?topicEmpty('当前没有待复习的错题考点。','考点',true):
    [...groups].map(([title,rows])=>'<section class="topic-group"><h2>'+e(title)+'</h2>'+rows.map(topicRow).join('')+'</section>').join('');
  return summary+'<div class="topic-controls">'+switches+'</div>'+(heat?'<p class="topic-sort-note">热度按本站原创自测卷的覆盖份数排列，同份数按题量排列。</p>':'')+body;
}
function topicEmpty(text, noun, list=false) {
  return '<div class="topic-empty"><p>'+text+'</p><button '+(list?'data-pt-scope="all"':'data-pt-filter="全部"')+'>查看全部'+noun+'</button></div>';
}
function topicId(q) { return 'topic-question-'+q.id; }
function cardState(q) {
  return space().mistakes[q.id]?'wrong':recordOf(q)?.correct?'right':'new';
}
function topicCard(q, paper, number, state) {
  const drafting=state.choices.has(q.id), choice=state.choices.get(q.id);
  const record=drafting?null:recordOf(q);
  const options=q.options.map((option,i)=>{
    const chosen=record?record.selected===i:choice===i;
    const style=record?(i===q.answer?'right':chosen?'wrong-answer':''):(chosen?'chosen':'');
    return `<button data-pt-choice="${i}" class="bank-choice ${style}" aria-pressed="${chosen}" ${record?'disabled':''}><b>${String.fromCharCode(65+i)}</b><span>${e(option)}</span>${record&&i===q.answer?'✓':record&&chosen?'×':''}</button>`;
  }).join('');
  const footer=record?`<div class="bank-feedback" role="status"><b>${record.correct?(space().bankRetests?.[q.id]&&!space().bankRetests[q.id].passed?'已订正，明天换一道题验证':'答对了'):'已加入错题本'}</b><p>${e(q.steps)}</p><button data-pt-retry>重新作答</button></div>`:
    `<div class="topic-card-actions"><button class="topic-confirm" data-pt-confirm ${!Number.isInteger(choice)?'disabled':''}>确认</button><details class="bank-hint"><summary>给个提示</summary><p>${e(q.hint)}</p></details></div>`;
  return `<article id="${topicId(q)}" class="topic-question" data-point-q="${q.id}" tabindex="-1"><div class="topic-question-meta"><strong>${paper?e(sukeBooks[q.book].name)+' · 第 '+(q.index+1)+' 题':'题库 '+number}</strong><span>第 ${q.chapter} 章</span><span>${levelOf(q)}</span><b>单选</b></div>
    <h3>${e(q.text)}</h3>${solutionButton(q)}${coneButton(q)}<div class="choice-stack" role="group" aria-label="备选答案">${options}</div>${footer}<button class="topic-ask" data-pt-source>问小芽这道题</button></article>`;
}
function topicDetailView(s) {
  const topic=sectionById.get(s.section), f=topicFacts(topic), state=topicSession(s);
  const filter=s.topicQuestionFilter||'全部';
  const banks=f.questions.filter(q=>q.book<qbChapters.length);
  const groups=[{name:'自测卷',icon:'paper',items:f.papers},{name:'题库',icon:'bank',items:banks}];
  const matches=q=>filter==='全部'||(filter==='错题'?Boolean(space().mistakes[q.id]):!recordOf(q))||q.id===state.pinned;
  const number=q=>banks.indexOf(q)+1;
  const menu=[], stream=[];
  for(const group of groups) {
    const items=group.items.filter(matches);
    if(!items.length)continue;
    const paper=group.icon==='paper';
    const heading='<span class="topic-source '+group.icon+'">'+topicIcon(group.icon)+'<b>'+group.name+'</b><small>'+items.length+'</small></span>';
    const nav=items.map(q=>{
      const title=paper?sukeBooks[q.book].name+' · 第 '+(q.index+1)+' 题':'题库 '+number(q);
      const status=cardState(q);
      return '<button class="topic-anchor '+status+'" data-pt-jump="'+q.id+'" aria-label="'+e(title+'，'+levelOf(q)+'，'+({right:'答对',wrong:'答错',new:'未做'}[status]))+'" title="'+e(title+' · '+levelOf(q))+'">'+(paper?e(title):number(q))+'</button>';
    }).join('');
    menu.push('<div>'+heading+'<div class="topic-anchors '+(paper?'papers':'')+'">'+nav+'</div></div>');
    stream.push('<section class="topic-stream-group"><h2>'+heading+'</h2>'+items.map(q=>topicCard(q,paper,number(q),state)).join('')+'</section>');
  }
  const coverage=sukeBooks.slice(qbChapters.length).map((book,i)=>{
    const hit=f.papers.some(q=>q.book===qbChapters.length+i);
    return '<span class="'+(hit?'covered':'')+'" aria-label="'+e(book.name)+(hit?'有收录':'未收录')+'"><i></i>'+e(book.name)+'</span>';
  }).join('');
  const switcher=topicSwitch('筛选题目','filter',filter,[['全部','全部'],['错题','错题 <em>'+f.wrong+'</em>'],['没做','没做']]);
  return `<div class="topic-detail"><button class="topic-back" data-pt-back>${topicIcon('back')}考点列表</button>
    <div class="topic-heading"><h2>${e(topic.topic)}</h2>${coverageDots(f.coverage)}<span>第 ${topic.chapter} 章 · ${e(qbChapters[topic.chapter-1].name)} · ${topic.section}</span></div>
    <p class="topic-lesson-note">${e(topic.note)}</p>
    <div class="topic-stats"><div><small>自测卷覆盖 ${f.coverage} / ${sukeBooks.length-qbChapters.length}</small><div class="coverage-strips">${coverage}</div></div><div><small>本考点进度</small><strong>已做 ${f.done} / ${f.questions.length} 题</strong></div></div>
    <div class="topic-work"><nav class="topic-index" aria-label="本考点题号">${menu.join('')}</nav>
    <div class="topic-stream"><div class="topic-controls">${switcher}</div>${stream.join('')||topicEmpty(filter==='错题'?'这个考点目前没有错题。':'这个考点的题目都已做过。','题目')}</div></div></div>`;
}
function topicBankView(s) {
  return sectionById.has(s.section)?topicDetailView(s):topicListView(s);
}
function openTopicDetail(s,id) {
  if(!sectionById.has(id))return;
  const local=topicSession(s);
  local.returnY=window.scrollY;
  local.pinned='';
  selectSection(s,id);
  if(s.topicOnlyWrong)s.topicQuestionFilter='错题';
  save();renderContent();
  document.querySelector('#math-bank').scrollIntoView({block:'start'});
  document.querySelector('[data-pt-back]')?.focus({preventScroll:true});
}
let topicObserver;
function observeTopicCards() {
  topicObserver?.disconnect();
  const root=document.querySelector('.topic-detail');
  if(!root||!('IntersectionObserver' in window))return;
  const cards=[...root.querySelectorAll('[data-point-q]')];
  const links=root.querySelectorAll('[data-pt-jump]');
  function mark() {
    const current=cards.find(card=>card.getBoundingClientRect().bottom>28);
    for(const link of links){
      if(link.dataset.ptJump===current?.dataset.pointQ)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
  }
  topicObserver=new IntersectionObserver(mark,{rootMargin:'-25px 0px -20% 0px'});
  cards.forEach(card=>topicObserver.observe(card));
  mark();
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('#math-bank button');
  if(!b)return;
  const d=b.dataset,s=qbState(),local=topicSession(s);
  if(d.ptOpen){openTopicDetail(s,d.ptOpen);return;}
  if(d.ptJump){
    const card=document.getElementById('topic-question-'+d.ptJump);
    card?.focus({preventScroll:true});card?.scrollIntoView({block:'start'});return;
  }
  if('ptBack' in d){
    const previous=s.section;
    Object.assign(s,{browse:'point',section:'',current:'',node:''});local.pinned='';
    save();renderContent();
    if(local.returnY!==null)window.scrollTo(0,local.returnY);
    const trigger=document.querySelector('[data-pt-open="'+previous+'"]');
    trigger?.focus({preventScroll:true});return;
  }
  if(d.ptOrder||d.ptScope||d.ptFilter){
    if(d.ptOrder)s.topicOrder=d.ptOrder;
    if(d.ptScope)s.topicOnlyWrong=d.ptScope==='wrong';
    if(d.ptFilter){s.topicQuestionFilter=d.ptFilter;local.pinned='';}
    const clicked=[...b.attributes].find(a=>a.name.startsWith('data-pt-'));
    save();renderContent();
    document.querySelector('#math-bank ['+clicked.name+'="'+CSS.escape(clicked.value)+'"]')?.focus({preventScroll:true});
    return;
  }
  const card=b.closest('[data-point-q]');
  if(!card)return;
  const q=topicQuestions.get(s.section)?.find(q=>q.id===card.dataset.pointQ);
  if(!q)return;
  if('ptSource' in d){openBankSource(q);return;}
  if('ptChoice' in d){
    if(recordOf(q)&&!local.choices.has(q.id))return;
    local.choices.set(q.id,Number(d.ptChoice));
    for(const option of card.querySelectorAll('[data-pt-choice]')){
      const selected=option===b;option.setAttribute('aria-pressed',String(selected));option.classList.toggle('chosen',selected);
    }
    card.querySelector('[data-pt-confirm]').disabled=false;return;
  }
  if('ptConfirm' in d){
    const choice=local.choices.get(q.id);
    if(!Number.isInteger(choice))return;
    recordBankAnswer(q,choice);local.choices.delete(q.id);
    local.pinned=s.topicQuestionFilter==='全部'?'':q.id;
  }else if('ptRetry' in d)local.choices.set(q.id,null);
  else return;
  const oldTop=card.getBoundingClientRect().top;
  save();renderContent();
  const next=document.getElementById(topicId(q));
  if(next){window.scrollBy(0,next.getBoundingClientRect().top-oldTop);next.focus({preventScroll:true});}
});
