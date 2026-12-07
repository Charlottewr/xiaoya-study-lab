// Enrollment follows the student. Reading and practice progress belong to the open workspace.
function myCourseShelf(){
  return state.myCourses ||= {names:[sukeCourse],current:sukeCourse};
}
function currentCourseContext(){
  const active=space().active;
  if(active==='home')return myCourseShelf().current;
  if(active.startsWith('study:'))return active.slice(6);
  if(active.startsWith('course:'))return active.slice(7);
  const doc=currentDoc();
  return doc?.course||doc?.studyCourse||'';
}
function courseReading(name){
  const s=space();
  s.courseReading ||= {};
  if(!s.courseReading[name]){
    const old=[s.lastSource&&s.docs.find(d=>d.id===s.lastSource)?.slug,...(state.catalogHistory||[])];
    const slugs=[...new Set(old)].filter(slug=>slug&&s.docs.some(d=>d.course===name&&d.slug===slug));
    s.courseReading[name]={slugs,last:slugs[0]||''};
  }
  return s.courseReading[name];
}
function recordCourseRead(doc){
  if(!doc.course||!doc.slug||!coursesInfo[doc.course])return;
  const reading=courseReading(doc.course);
  if(!reading.slugs.includes(doc.slug))reading.slugs.push(doc.slug);
  reading.last=doc.slug;
}
function courseJoinButton(name){
  const joined=myCourseShelf().names.includes(name);
  return joined?`<div class="course-enrolled"><span>✓ 已加入我的课程</span><button class="course-link" data-my-show="${e(name)}">进入我的课程</button></div>`:
    `<button class="course-join" data-my-join="${e(name)}">＋ 加入我的课程</button>`;
}
function courseReturnLink(name){
  return '<button class="course-link course-return" data-my-show="'+e(name)+'">返回我的课程</button>';
}
const courseSymbols={
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  catalog:'<path d="M4 5v14m4-14v14m4-14v14m4-14 4 14"/>',
  review:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/><path d="M12 8v4l3 2"/>',
  term:'<path d="M3 5h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 5h6v14h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 19H3zM12 7v13"/>',
  lab:'<path d="M9 3h6m-5 0v6l-6 10a1.4 1.4 0 0 0 1.2 2h13.6a1.4 1.4 0 0 0 1.2-2L14 9V3M7 15h10"/>',
  shield:'<path d="M12 2 3.5 5.5v6c0 5 3.4 8.7 8.5 10.5 5.1-1.8 8.5-5.5 8.5-10.5v-6Z"/><path d="m8.5 11.8 2.4 2.5 4.8-5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m3 0h3"/>',
  chart:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 5v14"/>',
  book:'<path d="M5 3h13a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V5a2 2 0 0 1 1-2Zm3 0v18m4-13h5m-5 4h4"/>',
  play:'<path d="M6 4c0-.9 1-1.4 1.7-.9l12 8c.7.4.7 1.4 0 1.8l-12 8c-.7.5-1.7 0-1.7-.9Z"/>',
  bank:'<path d="M3 5h18M3 10h13M3 15h7m3 0 3 3 5-7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  next:'<path d="m9 5 7 7-7 7"/>'
};
function shelfIcon(key){
 return '<svg class="shelf-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+courseSymbols[key]+'</svg>';
}
function courseWrong(name){
  const ids=name===sukeCourse?qbItems.map(q=>q.id):(coachLessons[name]||[]).map(entry=>entry[0]);
  return ids.filter(id=>space().mistakes[id]).length + pendingRetests(name).length;
}
function shelfPicker(name){
 const shelf=myCourseShelf();
 return `<label class="shelf-picker"><strong aria-hidden="true">${e(name)}</strong>${shelfIcon('down')}<select aria-label="切换我的课程" data-my-select>${shelf.names.map(c=>'<option '+(c===name?'selected ':'')+'value="'+e(c)+'">'+e(c)+'</option>').join('')}<option value="">去资料库选课…</option></select></label>`;
}
function courseHero(name,files){
 const reading=courseReading(name);
 const read=files.filter(r=>reading.slugs.includes(r.slug)).length;
 const resume=files.find(r=>r.slug===reading.last)||files[0];
 const wrong=courseWrong(name), peers=weeklyPeerExamples[name],shelf=myCourseShelf();
 const next=shelf.names[(shelf.names.indexOf(name)+1)%shelf.names.length];
 return `<section class="shelf-hero">${shelfPicker(name)}
 <p class="shelf-subject">${e(files[0].subject)} · ${name===sukeCourse?'九年级上册 · 5 章教材':'专题课程'}</p>
 ${peers?'<p class="shelf-peers">本周 '+peers+' 位同学在复习 <small>示例</small></p>':''}
 <div class="shelf-tags"><span>${wrong?wrong+' 道错题待复习':'暂无待复习错题'}</span>${name===sukeCourse?'<button class="course-link" data-open="course:'+e(name)+'">教材目录</button>':''}</div>
 ${shelf.names.length>1?`<button class="shelf-next" aria-label="下一门课程：${e(next)}" data-my-show="${e(next)}">${shelfIcon('next')}</button>`:''}
 <div class="shelf-hero-foot"><div class="shelf-progress"><progress max="${files.length}" value="${read}" aria-label="已打开的课程资料"></progress><span>已打开 ${read} / ${files.length} 份</span></div>
 <div class="shelf-actions"><button class="shelf-black" data-my-study="${e(name)}">${shelfIcon('book')}本课文件与笔记</button><button class="shelf-resume" data-resource="${e(resume.slug)}">${shelfIcon('play')}<span>${read?'继续读':'开始读'}《${e(resume.name)}》</span></button></div></div></section>`;
}
function courseExamPanels(name,files){
 const papers=files.filter(r=>r.badge==='试卷');
 const items=papers.flatMap(r=>paperItems(r)||[]);
 const groups=new Map();
 for(const q of items){
   const key=q.section?'第 '+q.section.split('.')[0]+' 章':q.topic;
   groups.set(key,(groups.get(key)||0)+1);
 }
 if(!items.length){
   for(const r of files)groups.set(r.badge,(groups.get(r.badge)||0)+1);
 }
 const total=items.length||files.length;
 const colors=['#6935b5','#8d60c7','#a986d4','#685a9a','#b391bd'];
 const rows=[...groups].map(([label,n],i)=>({label,n,color:colors[i%colors.length],percent:Math.round(100*n/total)}));
 const lines=papers.map(r=>`<button data-resource="${e(r.slug)}"><b>${e(r.name)}</b><span>${(paperItems(r)||[]).length} 题</span></button>`).join('');
 return `<div class="shelf-panels"><section class="shelf-panel"><h2>${shelfIcon('calendar')}自测安排</h2>${lines||'<p>本课暂无配套试卷，可从下方资料开始学习。</p>'}${lines?'<small>可随时打开，自主安排练习时间</small>':''}</section>
 <section class="shelf-panel"><h2>${shelfIcon('chart')}${items.length?'自测卷考查分布':'课程资料构成'}<span>${items.length?papers.length+' 份卷 · '+total+' 题':total+' 份'}</span></h2><div class="shelf-bars" aria-hidden="true">${rows.map(r=>'<i style="flex:'+r.n+';background:'+r.color+'"></i>').join('')}</div>
 <div class="shelf-legend">${rows.map(r=>`<div><i style="background:${r.color}"></i><span>${e(r.label)}</span><small>${r.n} ${items.length?'题':'份'}</small><b>${r.percent}%</b></div>`).join('')}</div></section></div>`;
}
function shelfBankCard(){
 return `<button class="shelf-file" data-open="mathbank"><span class="shelf-cover shelf-bank-cover">${shelfIcon('bank')}<span class="shelf-chapters">${qbChapters.map((_,i)=>'<i>'+String(i+1).padStart(2,'0')+'</i>').join('')}</span></span><span class="shelf-card-body"><strong>九上数学题库</strong><small>已做 ${doneCount(qbItems)} / ${qbItems.length} 题</small><em>分层练习</em></span></button>`;
}
function shelfFile(r){
 const paper=r.badge==='试卷', qs=paperItems(r);
 const preview=qs?.slice(0,2).map((q,i)=>String(i+1).padStart(2,'0')+'　'+q.text)||r.text.split('\n').filter(Boolean).slice(0,2);
 return `<button class="shelf-file" data-resource="${e(r.slug)}"><span class="shelf-cover shelf-document ${paper?'is-exam':''}" data-file-type="${e(r.badge)}"><span class="sheet-head">${e(r.subject)}<i>${e(r.badge)}</i></span><b>${e(paper?r.name:r.cover)}</b><span class="sheet-lines">${preview.map(t=>'<span>'+e(t)+'</span>').join('')}</span></span>
 <span class="shelf-card-body"><strong>${e(r.name)}</strong><small>${e(paper?r.cover:r.course)}</small><em data-file-type="${e(r.badge)}">${e(r.badge)}</em></span></button>`;
}
function shelfMaterials(name,files){
 const math=name===sukeCourse;
 const sorted=[...files.filter(r=>r.badge==='试卷'),...files.filter(r=>r.badge!=='试卷')];
 const all=space().showAllCourseFiles===name,limit=math?5:6;
 const visible=all?sorted:sorted.slice(0,limit);
 return `<section class="shelf-materials"><div class="shelf-section-title"><h2>这门课的资料 <small>${files.length} 份${math?' · 1 个题库':''}</small></h2>${sorted.length>limit?`<button class="course-link" data-my-all="${e(name)}" aria-expanded="${all}">${all?'收起资料':'查看全部'}</button>`:''}</div>
 <div class="shelf-grid">${math?shelfBankCard():''}${visible.map(shelfFile).join('')}</div></section>`;
}
function myCoursesView(){
 const name=myCourseShelf().current,files=resources.filter(r=>r.course===name);
 return `<div class="my-courses"><h1>${shelfIcon('shield')}我的课程</h1><div class="shelf-banner"><span>从资料库挑选课程，加入后在这里继续学习。</span><button class="shelf-black" data-my-browse>去选课</button></div>
 ${courseHero(name,files)}${courseExamPanels(name,files)}${shelfMaterials(name,files)}<div class="shelf-personal"><button class="course-link" data-open="review-space">我的复习空间</button> <button class="course-link" data-open="files">我的文件与笔记</button></div></div>`;
}
function courseStudyView(name){
 const files=resources.filter(r=>r.course===name),math=name===sukeCourse;
 const docs=space().docs.filter(d=>d.studyCourse===name);
 return `<div class="shelf-study">${courseReturnLink(name)}<h1>${e(name)} <small>本课文件与笔记</small></h1>
 <div class="shelf-actions">${math?'<button class="shelf-black" data-open="mathbank">打开数学题库</button>':''}<button data-open="course:${e(name)}">课程大纲</button><button data-new="笔记">写本课笔记</button><button data-new="复习单">新建复习单</button><button data-my-import>导入本课资料</button></div>
 <h2>${math?'按章学习':'学习资料'}</h2><div class="study-rows">${(math?files.filter(r=>r.badge==='讲义'):files).map(r=>`<button data-resource="${e(r.slug)}"><small>${e(math?r.cover:r.badge)}</small><b>${e(r.name)}</b></button>`).join('')}</div>
 <h2>我的本课文件 <small>${docs.length} 份</small></h2>${docs.length?'<div class="study-rows">'+docs.map(d=>'<button data-open="'+e(d.id)+'"><small>'+e(d.kind)+'</small><b>'+e(d.name)+'</b></button>').join('')+'</div>':'<p>写下的本课笔记和导入的文件会显示在这里。</p>'}<button class="course-link" data-open="files">查看我的所有文件与笔记</button></div>`;
}
function showEnrolledCourse(name){
 const shelf=myCourseShelf();
 if(!shelf.names.includes(name))return;
 useStudyCourse(name);openTab('home');
 window.scrollTo(0,0);
}
function browseForCourse(){
 selectedCourse='';catalogFilter='';openTab('catalog');
 document.getElementById('browse-courses')?.scrollIntoView({block:'start'});
}
document.addEventListener('change',ev=>{
 if(!ev.target.matches('[data-my-select]'))return;
 if(ev.target.value)showEnrolledCourse(ev.target.value);else browseForCourse();
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.myJoin){
   const shelf=myCourseShelf(),name=d.myJoin;
   if(!Object.hasOwn(coursesInfo,name))return;
   if(!shelf.names.includes(name))shelf.names.push(name);
   useStudyCourse(name);save();renderContent();notify('已加入我的课程');
   document.querySelector('.course-enrolled button')?.focus({preventScroll:true});
 }else if(d.myShow)showEnrolledCourse(d.myShow);
 else if('myBrowse' in d)browseForCourse();
 else if(d.myStudy){openTab('study:'+d.myStudy);window.scrollTo(0,0);}
 else if('myImport' in d)document.getElementById('import-open').click();
 else if(d.myAll){space().showAllCourseFiles=space().showAllCourseFiles===d.myAll?'':d.myAll;save();renderContent();document.querySelector('[data-my-all]')?.focus({preventScroll:true});}
});
