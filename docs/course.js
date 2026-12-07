const coursesInfo = {
 "一次函数":["从两个坐标点出发，写出直线的表达式，再用图像解释变化率、截距和增减性。",["从图像读出纵截距","用两点坐标计算斜率","判断增减性与竖直平移"],"OpenStax · 用斜截式画直线",linearRef,"对照例图，观察斜率相同的两条直线。"],
 "二次函数":["从顶点式画出抛物线，利用对称关系判断最值，并用代入法检验结论。",["读出顶点坐标","确定对称轴","判断开口与最值"],"OpenStax · 二次方程与函数",resources[2].ref,"阅读章节小结，整理二次函数的常用表示。"],
 "电流与电阻":["从一个定值电阻开始，读懂电压、电流和电阻的关系，再解释串联电路的分压。",["识别同一导体的电压与电流","换算单位并应用欧姆定律","计算串联电路分压"],"OpenStax · 电路公式表",resources[3].ref,"查找欧姆定律，核对每个物理量及单位。"],
 "化学反应":["沿着反应前后的原子去向理解质量守恒，再把粒子数变化写成配平的化学方程式。",["确定称量的系统边界","统计各元素原子数","求最简整数系数"],"PhET · 配平化学方程式","https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_zh_CN.html","拖动系数，对照反应前后的粒子图。"],
 "植物的生命活动":["沿着碳和氧的去向比较光合作用与呼吸作用，用两种过程的相对强弱解释昼夜现象。",["追踪有机物的碳源","比较两种作用的条件","解释净氧气释放量"],"OpenStax · 光合作用概览","https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis","结合示意图找出原料、产物与能量来源。"],
 "英语时态":["把句子放回时间线上，区分过去发生的事件与持续到现在的状态，选择对应的动词形式。",["识别已结束的时间段","构成现在完成时","区分 since 与 for"],"British Council · Present perfect","https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect","对照例句，比较过去时间和持续时间的表达。"],
 "诗歌鉴赏":["从景物、修饰词和人物动作中寻找证据，把对诗歌情感的理解写成有依据的短评。",["圈出具体意象","结合上下文解释动作","用诗句支持情感判断"],"维基文库 · 李白《静夜思》","https://zh.wikisource.org/wiki/靜夜思","圈出抬头、低头的动作，说明情绪怎样变化。"],
 "直线运动":["先选定正方向，再记录起点和终点，结合运动时间区分路程、位移、平均速度和平均速率。",["选定正方向","计算带符号的位移","区分平均速度与平均速率"],"OpenStax · Speed and Velocity",referenceRoot+"physics/pages/2-2-speed-and-velocity","用折返运动的例子比较位移与路程。"]
};
const reviewTabs = new Set();
function courseDetail(name) {
 const [intro,points,source,url,tip]=coursesInfo[name];
 const lessons=resources.filter(r=>r.course===name);
 const record=state.courseRecords?.[name]||{};
 const checked=record.checked||[];
 const review=record.review;
 const reviewing=reviewTabs.has(name);
 const pct=Math.round(100*checked.length/points.length);
 return `<div class="course-page"><button data-open="catalog">← 资料库</button><p class="subject-tag">${e(lessons[0].subject)}</p><div class="course-title-row"><h1>${e(name)}</h1>${courseJoinButton(name)}</div>
 <section class="course-overview"><h2>课程大纲</h2><p>${intro}</p><details><summary>展开学习顺序</summary><ol>${points.map(p=>'<li>'+p+'</li>').join('')}</ol></details>
 <hr><h3>推荐站外学习</h3><a class="reading-link" href="${e(url)}" target="_blank" rel="noopener noreferrer"><strong>${source} ↗</strong><small>${tip}</small></a></section>
 ${name===sukeCourse&&!reviewing?qbCard():""}${reviewToolbar(name,reviewing,review)}
 ${reviewing?reviewPanel(name,review):
 `<div class="row spread"><strong>考点 ${checked.length}/${points.length}</strong><span>已复习 ${pct}%</span></div><progress aria-label="考点复习进度" max="100" value="${pct}"></progress><details class="point-list"><summary>查看并标记考点</summary>${points.map((p,i)=>`<label><input type="checkbox" data-check-point="${i}" ${checked.includes(i)?'checked':''}> ${p}</label>`).join('')}</details><section id="course-files">${courseFiles(name,lessons)}</section>`}</div>`;
}
function currentCourseRecord(name){
 state.courseRecords ||= {};
 return state.courseRecords[name] ||= {};
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-course-pane]');
 if(!b)return;
 const name=space().active.slice(7);
 if(b.dataset.coursePane==='reviews') reviewTabs.add(name); else reviewTabs.delete(name);
 renderContent();
});
document.addEventListener('change',event=>{
 const box=event.target.closest('[data-check-point]');
 if(!box)return;
 const name=space().active.slice(7);
 const record=currentCourseRecord(name);
 const checked=new Set(record.checked||[]);
 const index=Number(box.dataset.checkPoint);
 if(box.checked) checked.add(index); else checked.delete(index);
 record.checked=[...checked];
 save();
 const panel=document.querySelector('.course-page');
 const total=coursesInfo[name][1].length;
 const pct=Math.round(100*checked.size/total);
 panel.querySelector('.spread strong').textContent='考点 '+checked.size+'/'+total;
 panel.querySelector('.spread span').textContent='已复习 '+pct+'%';
 panel.querySelector('progress').value=pct;
});

const fileFilters=new Map();
const typeGuides={
 "讲义":["梳理概念、公式和解题方法，配有例子。","先读概念，再遮住例题解析，试着自己写出第一步。"],
 "专题练习":["围绕同一考点组织的题目与解析。","先独立作答，再对照解析检查容易漏掉的条件。"],
 "试卷":["将多个考点编排在同一份检测卷中。","先限时完成，再框选卡住的题目向小芽提问。"],
 "例题":["用一道题展示概念怎样用于解题。","先判断题目考什么，再逐步核对解法。"],
 "公式卡":["集中整理公式、单位和适用条件。","做题前核对单位，再代入数值。"],
 "知识卡":["提取一个知识点的核心关系。","合上卡片，试着用自己的话复述。"],
 "语法卡":["整理句式、时间标记和用法。","先找时间线索，再判断动词形式。"],
 "阅读卡":["围绕原句整理阅读与鉴赏思路。","先圈出关键词，再用原文说明判断依据。"]
};
function courseFiles(name,lessons){
 const active=fileFilters.get(name);
 const visible=active?lessons.filter(r=>r.badge===active):lessons;
 const types=[...new Set(lessons.map(r=>r.badge))];
 const chips=types.map(type=>{
  const [intro,tip]=typeGuides[type]||["本课程的配套学习资料。","阅读后用一道练习检验理解。"];
  return `<details class="file-chip" data-file-type="${e(type)}"><summary class="${active===type?'chosen':''}" aria-label="${e(type)}，${lessons.filter(r=>r.badge===type).length} 份，查看类型说明">${e(type)}　${lessons.filter(r=>r.badge===type).length}</summary><div class="file-pop"><h3>${e(type)}</h3><p>${e(intro)}</p><small>资料来源</small><p>多科研习室 · 原创示例</p><small>复习时怎么用</small><p>${e(tip)}</p><button data-only-type="${e(type)}">只看${e(type)}</button></div></details>`;
 }).join('');
 return `<div class="file-chips">${chips}</div><div class="file-result"><h2 aria-live="polite">${active?e(active)+' · '+visible.length+' 份':'本课资料'}</h2>${active?'<button data-only-type="">查看全部资料</button>':''}</div>${resourceGrid(visible)}`;
}
document.addEventListener('click',event=>{
 const clicked=event.target.closest('.file-chip');
 document.querySelectorAll('.file-chip[open]').forEach(el=>{if(el!==clicked)el.open=false;});
 const button=event.target.closest('[data-only-type]');
 if(!button)return;
 const name=space().active.slice(7),type=button.dataset.onlyType;
 if(type)fileFilters.set(name,type);else fileFilters.delete(name);
 const host=$('course-files');
 host.innerHTML=courseFiles(name,resources.filter(r=>r.course===name));
 host.querySelector('summary.chosen, .file-chip:first-child summary')?.focus({preventScroll:true});
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const opened=document.querySelector('.file-chip[open]');
 if(opened){opened.open=false;opened.querySelector('summary').focus();}
});
