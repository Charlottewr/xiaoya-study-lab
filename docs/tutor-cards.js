// Each page is a short sequence of connected ideas. Only text is accepted from a model.
const sproutIcons={
  chat:'<path d="M20 11a8 8 0 0 1-8 8H7l-4 2 1.3-5A8 8 0 1 1 20 11Z"/><path d="M8 10.5h.01m3.5 0h.01m3.5 0h.01"/>',
  practice:'<rect x="5" y="5" width="14" height="16" rx="3"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="M9 12h6m-6 4h4"/>',
  search:'<path d="M4 6h15M4 11h11m-11 5h5m4 0 2 2 5-6"/>',
  split:'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="16" r="2.5"/><path d="M6 8v8m0-8c0 5 12 2 12 6"/>',
  close:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16m-8-11 3 3-3 3"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  book:'<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>',
  bookmark:'<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
  plus:'<path d="M12 5v14m-7-7h14"/>',down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',
  send:'<path d="M12 19V5m-6 6 6-6 6 6"/>',
  idea:'<path d="M9 17h6m-5 4h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5m-18 5 9 5 9-5"/>',
  sprout:'<path d="M12 21v-9M12 15C6 16 3 11 3 6c6 0 10 3 9 9Zm0-4c0-5 4-8 9-8 0 5-3 9-9 8Z"/>'
};
function sproutIcon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+sproutIcons[name]+'</svg>';}
const page=(title,nodes,focus,caption)=>({title,nodes,focus,caption});
function teachingCard(source,q){
  if(!source)return null;
  const title=q?.topic||source.course||source.name;
  const stem=(q?.text||'').split('\n')[0];
  const key=stem+' '+title;
  const pair=(a,b,more,example)=>({pages:[a,b],more,example});
  const square=stem.match(/^\s*(\([^)]{1,24}\))\s*[²]\s*=\s*0/);
  if(square)return pair(
    page('把括号看作一个数',[square[1]+'² = 0','设括号里的式子为 t','t² = 0'],1,'先想一想，哪个数的平方等于零？'),
    page('换一个常数试试',['(z + 3)² = 0','z + 3 = 0','代回原式检验'],1,'把同一个想法用到新式子上，试着自己求出 z。'),
    '为什么可以把整个括号看成一个数？','试试 (z + 3)² = 0。先把 z + 3 看成一个数。这个数满足什么条件？');
  if(/两点|斜率|纵截距|一次函数/.test(key))return pair(
    page('从两点读出变化',['取直线上两点','计算 Δy 和 Δx','斜率 k = Δy / Δx'],1,'两个差要按照同一方向计算，且两个横坐标不同。'),
    page('从式子找到纵截距',['y = kx + b','令 x = 0','与纵轴交于 (0, b)'],1,'检查交点时，把两个坐标一起代回原式。'),
    '为什么求纵截距时要令 x 等于 0？','例如 y = 3x − 2，先令 x = 0，再判断直线与纵轴交在哪里。');
  if(/反比例/.test(key))return pair(
    page('抓住不变量',['两个非零的量','乘积 xy = k','y = k / x'],1,'看一组对应的 x 和 y，先算它们的乘积。'),
    page('用第二组数检验',['同一关系中的新点','再算一次 xy','与原来的 k 比较'],2,'乘积相同是点落在这条反比例曲线上的条件。'),
    '为什么不能把 x 等于 0 代入？','例如一段路长 120 千米，速度从每小时 40 千米变为 60 千米。两种情况下，速度乘时间各是多少？');
  if(/等可能|概率/.test(key))return pair(
    page('把结果数清楚',['列出所有基本结果','确认结果等可能','数出符合条件的结果'],1,'只有基本结果等可能时，才能直接按个数计算。'),
    page('从个数得到概率',['有利结果数 m','除以全部结果数 n','P = m / n'],1,'最后检查算出的数是否在 0 到 1 之间。'),
    '为什么要先确认结果等可能？','掷一枚均匀骰子。先列出点数，再圈出所有大于 4 的结果。');
  if(/化学反应|质量守恒/.test(key))return pair(
    page('看反应前后发生了什么',['反应物中的原子','重新组合','生成物中的原子'],1,'化学反应中，原子的种类和数目保持不变。'),
    page('检查称量范围',['确定系统边界','考虑气体进出','比较总质量'],1,'固体质量的变化，也可能来自气体进出系统。'),
    '有气体生成时，为什么秤上的读数可能变小？','在敞口杯中混合小苏打溶液与醋，生成的气体逸出。称量时，哪些物质还留在杯里？');
  if(/光合/.test(key))return pair(
    page('物质如何转化',['二氧化碳和水','在光照下由叶绿体转化','有机物和氧气'],1,'把物质与反应条件分别标出来。'),
    page('能量如何转移',['光能','光合作用','有机物中的化学能'],2,'从物质和能量两个角度读同一过程。'),
    '光照和二氧化碳在这里各有什么作用？','把一片去淀粉的叶子局部遮光后放到阳光下，哪一部分更可能积累淀粉？');
  if(/欧姆|电阻|电压/.test(key))return pair(
    page('选择同一段电路',['电压 U','电阻 R','电流 I = U / R'],2,'公式中的三个量必须对应同一段电路。'),
    page('改变一个量',['保持电阻不变','将电压加倍','电流怎样变化？'],1,'先确定哪个量保持不变。'),
    '为什么比较电流时要先确定电阻？','一个 10 Ω 的电阻两端电压由 2 V 调到 4 V。分别用 I = U / R 算一遍。');
  if(q?.hint){
    const sample=typeof qbItems!=='undefined' && qbItems.find(item=>q.section && item.section===q.section && item.text!==q.text && !q.text.startsWith(item.text+'\n'));
    const pages=[page('从题干找到切入点',[title,stem||q.title,q.hint],2,'根据提示，在纸上写下第一步。')];
    if(sample)pages.push(page('同考点迁移',[sample.text,sample.hint],1,'试着把刚才的方法用在这一题。'));
    return {pages,more:'这道题里的哪个条件最关键？',example:sample?'换一道同考点的题：'+sample.text+'\n提示：'+sample.hint:null};
  }
  return null;
}
function cardFollowup(card,prompt) {
  if(!card || prompt!==card.more)return "";
  const core=card.pages[0], second=card.pages[1];
  if(core.title==='把括号看作一个数')return "给括号里的整个式子取名 t，只是换了一种写法。原式就成了 t² = 0。先判断 t 必须是多少，再把原来的括号换回来。";
  if(core.title==='从两点读出变化')return "纵截距描述直线跟纵轴相交的位置。纵轴上每一个点的横坐标都等于 0，所以要先把 x = 0 代入表达式，再读出 y。";
  if(core.title==='抓住不变量')return "反比例关系要求 xy = k 且 k ≠ 0。若 x = 0，左边就变成 0，无法得到非零的 k。";
  if(core.title==='把结果数清楚')return "按个数相除，默认每个基本结果占同样的机会。如果机会不同，同样是一个结果，也可能对应不同的概率。";
  if(core.title==='看反应前后发生了什么')return "逸出的气体已经离开了秤上的系统。比较反应前后总质量时，应把这部分气体也算进去。";
  if(core.title==='物质如何转化')return "二氧化碳提供制造有机物需要的碳，光照提供能量。用不同颜色标出物质和能量，就能看清它们的角色。";
  if(core.title==='选择同一段电路')return "电流同时取决于电压和电阻。保持电阻不变，才能用电压的变化单独解释电流怎样改变。";
  return core.caption+" "+(core.nodes.at(-1)||second?.caption||"");
}
function localFollowups(card,picked,source,prompt=""){
  if(!source)return ["我应该怎样开始复习？","怎样引用我的题目？"];
  const choices=[card?.more || (picked?"应该先关注哪个条件？":"这份资料主要讲了什么？"),
    picked?"请告诉我该怎么检验这道题。":"请带我分步理解这个知识点。",
    picked?"请总结这道题的考点。":"这份资料中的例子怎么用？"];
  return choices.filter(choice=>choice!==prompt).slice(0,3);
}
function renderPages(pages){
  if(!pages?.length)return '';
  const panels=pages.map((p,i)=>`<section class="sprout-frame" ${i?'hidden':''}><h3>${sproutIcon('layers')}${e(p.title)}</h3><ol>${p.nodes.map((n,j)=>'<li'+(j===p.focus?' class="focal"':'')+'><span>'+e(n)+'</span></li>').join('')}</ol><p>${e(p.caption)}</p></section>`).join('');
  return `<div class="sprout-card" data-page="0">${panels}${pages.length>1?`<div class="sprout-pager"><button type="button" data-card-step="-1" aria-label="上一页图解" disabled>${sproutIcon('left')}</button><small aria-live="polite">1 / ${pages.length}</small><button type="button" data-card-step="1" aria-label="下一页图解">${sproutIcon('right')}</button></div>`:''}</div>`;
}
document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-card-step]');if(!button)return;
  const card=button.closest('.sprout-card'),frames=Array.from(card.querySelectorAll('.sprout-frame'));
  const next=Math.max(0,Math.min(frames.length-1,Number(card.dataset.page)+Number(button.dataset.cardStep)));
  card.dataset.page=String(next);frames.forEach((f,i)=>f.hidden=i!==next);
  const prev=card.querySelector('[data-card-step="-1"]'),forward=card.querySelector('[data-card-step="1"]');
  prev.disabled=next===0;forward.disabled=next===frames.length-1;
  card.querySelector('.sprout-pager small').textContent=(next+1)+' / '+frames.length;
  if(button.disabled)(button===prev?forward:prev).focus({preventScroll:true});
});
