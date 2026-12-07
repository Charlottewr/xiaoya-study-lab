const referenceRoot="https://openstax.org/books/";
const linearRef=referenceRoot+"elementary-algebra-2e/pages/4-5-use-the-slope-intercept-form-of-an-equation-of-a-line";
const resources=[
 {slug:"linear-guide",course:"一次函数",subject:"初中数学",badge:"讲义",cover:"y = kx + b",name:"从解析式读出一条直线",ref:linearRef,text:"核心概念\n一次函数 y = kx + b 中，k ≠ 0。k 决定倾斜方向，b 是纵截距。\n\n例题\n给定 y = −2x + 3，先令 x = 0，得到点 (0, 3)。再向右走 1，纵坐标减少 2，得到 (1, 1)。连起两点得到直线。\n\n自检\n只改变 b，哪一个量保持不变？斜率不变，两条直线平行。"},
 {slug:"linear-practice",course:"一次函数",subject:"初中数学",badge:"专题练习",cover:"A(0, 4)　B(2, 0)",name:"两点定直线 · 练习与解析",ref:referenceRoot+"algebra-1/pages/4-7-3-writing-linear-equations",text:"题目\n一条直线通过 A(0, 4) 与 B(2, 0)。写出函数表达式，并判断它的增减性。\n\n分解考点\n① 找纵截距：A 在纵轴上，所以 b = 4。\n② 求变化率：k = (0 − 4) / (2 − 0) = −2。\n③ 建立关系：y = −2x + 4，从左到右下降。\n\n易错辨析\n坐标差的顺序要一致。可以同时交换两个点的顺序。"},
 {slug:"parabola",course:"二次函数",subject:"初中数学",badge:"例题",cover:"y = (x − 2)² + 1",name:"抛物线的顶点与对称轴",ref:referenceRoot+"intermediate-algebra/pages/9-key-concepts",text:"题目\n从 y = (x − 2)² + 1 找出图像的最低点。\n\n关键步骤\n平方项最小为 0，在 x = 2 时取得。此时 y = 1，所以顶点是 (2, 1)，对称轴为 x = 2。\n\n验证\n代入 x = 1 和 x = 3，都得到 y = 2。它们到对称轴的距离相同。"},
 {slug:"ohm",course:"电流与电阻",subject:"初中物理",badge:"公式卡",cover:"I = U / R",name:"欧姆定律 · 公式与适用条件",ref:referenceRoot+"physics/pages/19-key-equations",text:"核心关系\n对满足欧姆定律的导体，电压 U、电流 I 与电阻 R 满足 U = IR。\n\n单位\n电压用伏特 V，电阻用欧姆 Ω，电流用安培 A。\n\n例题\n电阻保持 12 Ω，两端电压为 6 V，则 I = 6 / 12 = 0.5 A。\n\n易错辨析\n电阻保持不变时，电压加倍，电流也加倍。"}
];
const extraLessons = [
  ["linear-change","初中数学","一次函数","增减性与平移","k 与 b","讲义","固定 k = 2，把 y = 2x + 1 改成 y = 2x − 2。每一个 x 对应的函数值都减少 3，图像整体向下平移 3 个单位。两条直线仍然递增。","把斜率改为 −2，截距保持 1，哪个点不动？","交点 (0, 1) 不动，直线由递增变为递减。"],
  ["circuit","初中物理","电流与电阻","串联电路的分压","U₁ / U₂","例题","两个定值电阻串联时，通过它们的电流相同。由 U = IR 可知，两端电压之比等于电阻之比。","2 Ω 和 4 Ω 电阻串联接在 6 V 电源上，各分得多少电压？","总电流为 1 A，两端电压分别为 2 V 和 4 V。"],
  ["mass","初中化学","化学反应","质量守恒与系统边界","反应前 ⇄ 反应后","讲义","化学反应重新组合原子，原子种类和数目保持不变。在封闭系统中，反应前后的总质量相等。","敞口容器反应后称量变轻，可能漏算了什么？","若有气体逸出，称量对象没有包含逸出的气体。比较总质量时需要把它计入。"],
  ["balance","初中化学","化学反应","化学方程式配平","2H₂ + O₂","专题练习","配平时改变物质前的系数，使每种元素的原子数在等号两边相等。化学式的下标决定物质组成，应保留原样。","H₂ + O₂ → H₂O 的最简整数系数是什么？","2、1、2。两边都是 4 个氢原子和 2 个氧原子。"],
  ["leaf","初中生物","植物的生命活动","光合作用的原料与产物","光能 → 化学能","知识卡","绿色植物在光下利用二氧化碳和水合成有机物并释放氧气。叶绿体是绿色植物进行光合作用的场所。","植物增加的有机物中，碳主要来自哪里？","来自空气中的二氧化碳。"],
  ["resp","初中生物","植物的生命活动","呼吸作用与昼夜变化","白天 / 夜晚","例题","植物活细胞持续进行呼吸作用。有氧呼吸消耗氧气，分解有机物并释放能量。光照充足时，光合作用和呼吸作用可同时发生。","一株植物在光下净释放氧气，能否说明呼吸作用停止？","不能。净释放表示光合作用产生的氧气多于呼吸作用消耗的氧气。"],
  ["past","初中英语","英语时态","一般过去时与时间标记","yesterday","语法卡","一般过去时可以描述过去某一确定时间发生的动作。规则动词通常加 -ed，也有不规则形式，例如 go → went。","补全句子：We ___ to the museum yesterday. (go)","went。yesterday 给出了明确的过去时间。"],
  ["perfect","初中英语","英语时态","现在完成时与持续时间","since / for","专题练习","现在完成时由 have 或 has 加过去分词构成。描述持续至今的状态时，since 后可接起点，for 后可接时长。","补全句子：She ___ here since 2022. (live)","has lived。主语为第三人称单数，since 2022 指出起点。"],
  ["imagery","高中语文","诗歌鉴赏","意象与情感的证据","景物 · 动作 · 语境","阅读卡","分析意象时先圈出景物，再观察修饰词、动作及其上下文，最后说明这些语言如何支持你的理解。","读原创短句「空阶积雨，晚灯独明」。哪两个词可为孤寂感提供依据？","「空」写人迹稀少，「独」突出灯的孤单。也可以提出其他有文字依据的解释。"],
  ["velocity","高中物理","直线运动","平均速度与位移","v̄ = Δx / Δt","例题","平均速度等于位移与所用时间之比。先规定正方向，再计算末位置减初位置。","一人向东走 30 m 又向西走 10 m，共用 20 s。取向东为正，平均速度是多少？","位移 +20 m，平均速度 +1 m/s。路程为 40 m，对应平均速率 2 m/s。"]
];
for (const [slug,subject,course,name,cover,badge,concept,prompt,answer] of extraLessons) {
  resources.push({slug,subject,course,name,cover,badge,text:concept+"\n\n试一试\n"+prompt+"\n\n参考解析\n"+answer});
}
let selectedCourse="";
let catalogFilter="";
function renderResource(d){
  if(paperItems(d))return examView(d);
  return `<p class="muted">${e(d.subject)} / ${e(d.course)} · 原创示例</p><h1>${e(d.name)}</h1><article class="card document">${e(d.text)}</article>${d.ref?`<a href="${e(d.ref)}" target="_blank" rel="noopener noreferrer">参考阅读 · OpenStax</a>`:""} <button data-open="course:${e(d.course)}">查看课程大纲</button> <button data-open="catalog">返回资料库</button>`;
}
function resourceGrid(list){
 return '<div class="resource-grid">'+list.map(r=>`<button class="resource" data-resource="${r.slug}"><span class="preview" data-file-type="${e(r.badge)}"><small>${r.badge}</small><b>${r.cover}</b></span><strong>${r.name}</strong><small>${r.subject} · ${r.course}</small></button>`).join("")+'</div>';
}
function popularCourseCard(course) {
 const lessons=resources.filter(item=>item.course===course);
 const links=lessons.map(item=>`<li><button data-resource="${e(item.slug)}">${e(item.name)}</button></li>`).join("");
 return `<article class="popular-course"><small>${e(lessons[0].subject)} · ${lessons.length} 份资料</small><h3><button data-open="course:${e(course)}">${e(course)}</button></h3><ul>${links}</ul></article>`;
}
function catalogResults(){
 const q=catalogFilter.trim().toLowerCase();
 const hit=resources.filter(r=>[r.course,r.subject,r.name,r.badge,r.text].join(" ").toLowerCase().includes(q));
 const recent=(state.catalogHistory||[]).map(k=>resources.find(r=>r.slug===k)).filter(Boolean);
 const courses=[...new Set(resources.map(r=>r.course))];
 const shown=hit.filter(r=>!selectedCourse||r.course===selectedCourse);
 const filterButton=c=>`<button class="course-filter" data-filter-course="${e(c)}" aria-pressed="${c===selectedCourse}">${e(c||"全部")}</button>`;
 const featured=[examSlug,"mass","leaf","past"].map(slug=>resources.find(r=>r.slug===slug));
 const discovery=!q?(recent.length?'<h2>最近打开</h2>'+resourceGrid(recent):'')+'<h2>本学期热门资料 <small>编辑精选</small></h2>'+resourceGrid(featured)+'<h2>热门课程 <small>编辑推荐</small></h2><div class="popular-grid">'+featured.map(r=>popularCourseCard(r.course)).join("")+'</div>':'';
 const matchedCourses=q&&!selectedCourse?[...new Set(hit.map(r=>r.course))]:[];
 const courseMatches=matchedCourses.length?'<div class="catalog-matches">'+matchedCourses.map(c=>'<button data-open="course:'+e(c)+'">'+e(c)+' · 课程详情</button>').join('')+'</div>':'';
 return discovery+'<section id="browse-courses"><h2>按课程浏览</h2><div class="row" aria-label="课程筛选">'+["",...courses].map(filterButton).join("")+'</div><h3 aria-live="polite">'+e(selectedCourse||"全部课程")+' · '+shown.length+' 份资料</h3>'+(selectedCourse?'<p><button data-open="course:'+e(selectedCourse)+'">进入课程详情 →</button></p>':'')+courseMatches+(shown.length?resourceGrid(shown):'<p>没有匹配的知识点，请试试其他关键词或课程。</p>')+'</section>';
}
function catalogView(){return `<div class="catalog"><h1>资料库</h1><label>搜索课程或资料<input type="search" id="catalog-query" placeholder="如：一次函数、初中物理、公式卡" value="${e(catalogFilter)}"></label><div id="catalog-results">${catalogResults()}</div></div>`;}
document.addEventListener("input",ev=>{if(ev.target.id==="catalog-query"){catalogFilter=ev.target.value;$("catalog-results").innerHTML=catalogResults();}});
document.addEventListener("click",ev=>{
 const btn=ev.target.closest("button");if(!btn)return;
 if("filterCourse" in btn.dataset || "jumpCourse" in btn.dataset){
   selectedCourse=btn.dataset.filterCourse ?? btn.dataset.jumpCourse;
   $("catalog-results").innerHTML=catalogResults();
   const active=$("browse-courses").querySelector('[aria-pressed="true"]');
   active.focus({preventScroll:true});
   if("jumpCourse" in btn.dataset)$("browse-courses").scrollIntoView({block:"start"});
   return;
 }
 const r=resources.find(x=>x.slug===btn.dataset.resource);if(!r)return;
 openCatalogResource(r);
});
function openCatalogResource(r){
 const docId="sample-"+r.slug;
 if(!space().docs.some(d=>d.id===docId))space().docs.push({...r,id:docId,kind:r.badge==="试卷"?"试卷":"讲义"});
 state.catalogHistory=[r.slug,...(state.catalogHistory||[]).filter(k=>k!==r.slug)].slice(0,4);
 openTab(docId);
}
