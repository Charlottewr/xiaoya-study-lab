const schoolSubjects=["数学","物理","化学","生物","英语","语文"];
const subjectOf=r=>schoolSubjects.find(s=>r?.subject?.endsWith(s));
const subjectLessons=s=>resources.filter(r=>subjectOf(r)===s);
function options(values,selected){return values.map(v=>`<option ${v===selected?'selected':''}>${e(v)}</option>`).join('');}
function termSubjectField(){
 const choice=subjectOf(currentDoc())||space().termSubject;
 return '<label>所属学科<select name="subject">'+options(schoolSubjects,choice)+'</select></label>';
}
function termsView(){
 const s=space(),selected=s.termSubject||"全部";
 const groups=[...schoolSubjects,...(s.terms.some(t=>!t.subject)?["未分类"]:[])];
 const chips=["全部",...groups].map(g=>`<button data-term-filter="${g}" aria-pressed="${selected===g}">${g}</button>`).join('');
 const sections=groups.filter(g=>selected==="全部"||g===selected).map(g=>{
  const items=s.terms.map((t,i)=>({...t,i})).filter(t=>(t.subject||"未分类")===g);
  if(!items.length)return '';
  return `<h2>${g} · ${items.length}</h2>${items.map(t=>`<details class="card"><summary>${e(t.name)}</summary><p>${e(t.definition)}</p><label>所属学科<select data-move-term="${t.i}">${options(t.subject?schoolSubjects:["未分类",...schoolSubjects],t.subject||"未分类")}</select></label></details>`).join('')}`;
 }).join('');
 return `<h1>术语本</h1><div class="subject-chips" aria-label="筛选术语学科">${chips}</div><button class="primary" data-term>添加术语</button>${sections||'<p class="subject-empty">这里还没有收藏的术语。点击「添加术语」写下词条和释义。</p>'}`;
}
function activePlan(){const s=space(),subject=s.planSubject||"数学";return s.subjectPlans?.[subject]||(subject==="数学"?s.plan:null);}
const labs=[
 ["slope","数学","斜率","固定纵截距，改变斜率，观察直线绕哪一点转动。"],
 ["intercept","数学","纵截距","固定斜率，改变纵截距，观察直线怎样平移。"],
 ["current","物理","欧姆定律","固定电阻为 6 Ω，改变电压，观察电流的变化。"],
 ["balance","化学","方程式配平","改变水分子前的系数，比较反应前后的原子数。"]
];
function labView(){
 const [key,subject,name,intro]=labs.find(l=>l[0]===space().labTopic)||labs[0];
 return `<h1>互动实验</h1><section class="cone-launch"><div><small>九上数学 · 3.7 扇形</small><strong>扇形卷成圆锥</strong></div><div>${solutionButton(qbItems.find(q=>q.model==="cone"))}<button type="button" class="cone-entry" data-cone-open>打开 3D 模型</button></div></section><h2>切换知识点</h2><div class="subject-chips">${labs.map(([k,s,n])=>`<button data-lab-key="${k}" aria-pressed="${k===key}">${s} · ${n}</button>`).join('')}</div><div class="lab-description"><strong>当前实验 · ${name}</strong><p>${intro}</p></div>${subject==="数学"?`<iframe title="${name}互动实验" src="lab.html?focus=${key}"></iframe>`:`<section class="card stack"><h2>${key==="current"?"电压与电流":"2H₂ + O₂ → nH₂O"}</h2><label>${key==="current"?"电压 U（伏）":"水的系数 n"}<input id="lab-slider" type="range" min="${key==="current"?0:1}" max="${key==="current"?12:4}" value="${key==="current"?6:1}" step="1"></label><output id="lab-reading" aria-live="polite">${labReading(key,key==="current"?6:1)}</output></section>`}`;
}
function labReading(key,v){
 if(key==="current")return `<strong>${v} V ÷ 6 Ω = ${+(v/6).toFixed(2)} A</strong><progress aria-label="电流" value="${v}" max="12"></progress>`;
 return `<p>反应前　氢 4 个 · 氧 2 个</p><p>反应后　氢 ${v*2} 个 · 氧 ${v} 个</p><strong>n = ${v}　${v===2?"已配平，两边原子数相等。":"尚未配平，试着调整系数。"}</strong>`;
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.termFilter)space().termSubject=b.dataset.termFilter;
 else if(b.dataset.labKey)space().labTopic=b.dataset.labKey;
 else return;
 save();renderContent();
});
document.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.id==="plan-subject")space().planSubject=t.value;
 else if(t.dataset.moveTerm!==undefined){const item=space().terms[Number(t.dataset.moveTerm)];item.subject=t.value;if(space().termSubject==="未分类"&&!space().terms.some(t=>!t.subject))space().termSubject=t.value;}
 else return;
 save();renderContent();
});
document.addEventListener('input',ev=>{
 if(ev.target.id==="lab-slider")$("lab-reading").innerHTML=labReading(space().labTopic,Number(ev.target.value));
});
