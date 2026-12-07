const reviewTerms=["2026 秋季学期","2026 春季学期"];
const dimensions=["难度","作业量","考试难度","复习资料","课程讲解","随堂练习"];
const termFilters=new Map();
const demoScores=[
 [4,3,3,4,4,5,4], [3,4,4,4,3,4,4], [4,3,4,3,5,4,4],
 [3,4,4,3,4,3,3], [4,3,3,3,5,4,5], [2,4,5,4,3,3,3]
];
function courseReviews(name,mine){
 const points=coursesInfo[name][1];
 const notes=[
  `我复习时先练「${points[0]}」，再合上讲义重做了一遍例题。第二遍才发现自己漏写了一步。`,
  `「${points[1]}」这部分我花的时间最长，建议先留一道例题做完再对答案。`,
  `最后一题用到了「${points[2]}」。我在草稿旁写了判断依据，检查时很有用。`,
  `前半节跟得上，到「${points[1]}」就容易跳步，希望多一组对照练习。`,
  `最有帮助的是把「${points[0]}」单独列出来，我能对着清单自己复习。`,
  `限时做题时卡在「${points[2]}」，最后一问没来得及检查。`
 ];
 const rows=demoScores.map(([stars,...dims],i)=>({stars,dims,author:["小棠","阿禾","林同学","小满","青竹","晨晨"][i],demo:true,
 term:reviewTerms[i<4?0:1],date:["2026/11/26","2026/11/18","2026/10/29","2026/10/16","2026/06/22","2026/06/08"][i],recommend:[true,false,true,false,true,false][i],finished:[true,true,true,null,true,false][i],text:notes[i]}));
 if(mine)rows.unshift({...mine,author:"我",term:mine.term||"学期未记录"});
 return rows;
}
function starLine(n){
 if(!Number.isFinite(n))return '—';
 const count=Math.round(n);
 return `<span class="star-line" aria-label="${n.toFixed(1)} 分，满分 5 分"><span aria-hidden="true">${"★".repeat(count)}<i>${"☆".repeat(5-count)}</i></span><small>${n.toFixed(1)}</small></span>`;
}
function reviewToolbar(name,active,mine){
 const total=courseReviews(name,mine).length;
 const terms=mine&&!mine.term?[...reviewTerms,"学期未记录"]:reviewTerms;
 return `<div class="review-bar"><div class="course-switch"><button data-course-pane="materials" aria-pressed="${!active}">▤　课程资料</button><button data-course-pane="reviews" aria-pressed="${active}">▢　课程评价 <b>${total}</b></button></div>
 ${active?`<div class="review-actions"><select aria-label="按学期筛选评价" id="review-term"><option value="">全部学期</option>${terms.map(t=>`<option ${termFilters.get(name)===t?'selected':''}>${t}</option>`).join("")}</select><button class="review-submit" data-review-write>✎　${mine?'编辑评价':'提交评价'} <b>${mine?.reward?'已获 25 分':'+25 分'}</b></button></div>`:''}</div>`;
}
function reviewPanel(name,mine){
 const term=termFilters.get(name);
 const rows=courseReviews(name,mine).filter(r=>!term||r.term===term);
 const avg=values=>{const numbers=values.filter(Number.isFinite);return numbers.length?numbers.reduce((a,b)=>a+b,0)/numbers.length:null;};
 const overall=avg(rows.map(r=>r.stars));
 const ratio=(key,value)=>{const available=rows.filter(r=>typeof r[key]==='boolean');return available.length?available.filter(r=>r[key]===value).length+'/'+available.length:'—';};
 return `<div class="reviews"><p class="review-count">${rows.length} 条评价</p><section class="rating-summary"><div>综合评分<div class="overall"><strong>${overall?.toFixed(1)??'—'}</strong>${starLine(overall)}</div><div>${ratio('recommend',true)} 推荐</div><div>${ratio('finished',false)} 人没写完</div></div><div class="dimension-list">${dimensions.map((d,i)=>`<div><span>${d}</span>${starLine(avg(rows.map(r=>r.dims?.[i])))}</div>`).join('')}</div></section>
 <h2>同学评价</h2>${rows.map(r=>`<section class="student-review"><div class="review-by"><strong>${e(r.author)}</strong><span>${e(r.term)}</span>${r.recommend===true?'<span class="thumb">推荐</span>':''}<small>${r.demo?'示例评价':'仅本机可见'}</small></div><small>${e(r.date||'')}</small><div class="exam-feel"><h3>考试感受</h3><div class="exam-scores">${r.dims?`<span>考试难度　${starLine(r.dims[2])}</span><span>复习资料　${starLine(r.dims[3])}</span>`:'综合评分　'+starLine(r.stars)}${typeof r.finished==='boolean'?(r.finished?'写得完':'没写完'):''}</div><p>${e(r.text)}</p></div></section>`).join('')}</div>`;
}
document.addEventListener('change',event=>{
 if(event.target.id!=='review-term')return;
 termFilters.set(space().active.slice(7),event.target.value);
 renderContent();document.getElementById('review-term').focus();
});
document.addEventListener('click',event=>{
 if(!event.target.closest('[data-review-write]'))return;
 const name=space().active.slice(7), mine=state.courseRecords?.[name]?.review;
 const select=(label,key,choices,value)=>`<label>${label}<select required name="${key}"><option value="">请选择</option>${choices.map(([v,title])=>`<option value="${v}" ${String(value)===String(v)?'selected':''}>${title}</option>`).join('')}</select></label>`;
 const scores=[1,2,3,4,5].map(n=>[n,n+' 星']);
 modal(mine?'编辑课程评价':'提交课程评价',`<p>首次提交本课评价可得 25 本地积分。评价保存在此浏览器。</p><div class="review-fields">${select('学期','term',reviewTerms.map(t=>[t,t]),mine?.term||reviewTerms[0])}${select('综合评分','stars',scores,mine?.stars)}${dimensions.map((d,i)=>select(d,'dim'+i,scores,mine?.dims?.[i])).join('')}${select('推荐这门课吗？','recommend',[['yes','推荐'],['no','不推荐']],mine?.recommend==null?'':mine.recommend?'yes':'no')}${select('考试写完了吗？','finished',[['yes','写得完'],['no','没写完'],['na','未参加']],mine?.finished==null?'na':mine.finished?'yes':'no')}</div><label>考试或学习感受<textarea name="comment" required maxlength="500">${e(mine?.text||'')}</textarea></label>`,data=>{
  const text=String(data.get('comment')).trim();
  if(!text)throw new Error('请填写学习感受。');
  const term=data.get('term');
  currentCourseRecord(name).review={text,term,stars:Number(data.get('stars')),dims:dimensions.map((_,i)=>Number(data.get('dim'+i))),recommend:data.get('recommend')==='yes',finished:data.get('finished')==='na'?null:data.get('finished')==='yes',date:new Date().toLocaleDateString('zh-CN'),reward:true};
  if(!mine?.reward)state.reviewPoints=(state.reviewPoints||0)+25;
  termFilters.set(name,term);
  save();renderContent();
 });
});
