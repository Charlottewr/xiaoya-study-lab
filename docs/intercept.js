function beginIntercept(s,q,selected){
 const old=s.interceptLoop;
 s.interceptLoop={phase:"hint",choice:q.options[selected],swapped:selected===1,
   evidence:old?.evidence||[],cycle:(old?.cycle||0)+1,tries:0};
}
function interceptEvidence(loop){
 const recent=loop.evidence.slice(-2);
 return recent.length?recent.map(x=>x.label+" · "+(x.correct?"答对":"答错")).join("；"):"原题答错，等待变式验证";
}
function interceptDue(loop){
 return loop.dueAt<=Date.now();
}
function interceptHome(){
 const r=space().interceptLoop;
 if(!r||r.phase==="finished")return "";
 const waiting=r.phase==="scheduled";
 return `<section class="coach-card"><div><small>小芽 · 纵截距</small><h3>${waiting?(interceptDue(r)?"今天该独立复测了":"已安排下一次复测"):"继续上次的交点练习"}</h3><p>${waiting?e(r.due)+" 复习纵轴交点。":"你在原题中选择了 "+e(r.choice)+"。"}</p></div><button data-open="intercept-practice">${waiting?"查看复测":"继续学习"} →</button></section>`;
}
function interceptView(){
 const r=space().interceptLoop;
 if(!r)return '<h1>纵截距巩固</h1><button data-quiz="q2">从一道题开始</button>';
 const head='<h1>纵截距巩固</h1>';
 if(r.phase==="hint")return head+`<section class="card"><small>原题 · y = 2x − 3</small><h2>你选了 ${e(r.choice)}</h2><p>${r.swapped?"小芽：你把 −3 放在横坐标的位置了。想想看，点在纵轴上时，哪个坐标一定是 0？":"小芽：你已经把横坐标写成了 0。把 x = 0 代入原式，含 x 的那一项还剩多少？"}</p><button class="primary" data-loop="plot">拖动图像验证 →</button></section>`;
 if(r.phase==="plot")return head+`<p>固定斜率，拖动纵截距 b，让蓝色交点到达 (0, −3)。观察它移动时哪个坐标保持不变。</p><iframe id="intercept-frame" title="拖动纵截距实验" style="height:420px" src="lab.html?focus=intercept&guided=1"></iframe><p role="status" id="loop-observation">把 b 调到 −3 后可以继续。</p><button data-loop="test" disabled>独立做一道新题 →</button>`;
 if(r.phase==="finished"||(r.phase==="scheduled"&&!interceptDue(r)))return head+`<section class="card"><h2>${r.phase==="finished"?"已完成复测":"已完成变式练习"}</h2><p>${interceptEvidence(r)}</p>${r.phase==="scheduled"?'<p>下次复测：'+e(r.due)+'。届时会出现一道不同的题。</p>':''}<button data-open="today">回到今日学习</button></section>`;
 const nextDay=r.phase==="scheduled";
 const value=nextDay?-(3+r.cycle%5):4+r.cycle%5;
 return head+`<form id="loop-test" class="card stack"><small>${nextDay?"次日复测":"独立变式"}</small><h2>直线 y = ${nextDay?"3":"−2"}x ${value<0?"−":"+"} ${Math.abs(value)} 与纵轴交于哪一点？</h2><label>横坐标 x<input name="x" type="number" step="any" required></label><label>纵坐标 y<input name="y" type="number" step="any" required></label><button class="primary">提交坐标</button><p role="status"></p></form>`;
}
window.addEventListener("message",ev=>{
 const frame=document.getElementById("intercept-frame");
 if(!frame||ev.origin!==location.origin||ev.source!==frame.contentWindow||ev.data?.type!=="intercept-moved")return;
 const matched=ev.data.b===-3;
 document.querySelector('[data-loop="test"]').disabled=!matched;
 $("loop-observation").textContent=matched?"交点到了 (0, −3)。现在收起图像，独立试一道新题。":"交点现在是 (0, "+ev.data.b+")。继续调到 −3。";
});
document.addEventListener("click",ev=>{
 const b=ev.target.closest("[data-loop]");if(!b||b.disabled)return;
 const r=space().interceptLoop;if(!r)return;
 r.phase=b.dataset.loop;save();renderContent();
});
document.addEventListener("submit",ev=>{
 const form=ev.target;if(form.id!=="loop-test")return;
 ev.preventDefault();
 const r=space().interceptLoop,nextDay=r.phase==="scheduled";
 if((nextDay&&!interceptDue(r))||(!nextDay&&r.phase!=="test"))return;
 const data=new FormData(form);
 const correct=Number(data.get("x"))===0&&Number(data.get("y"))===(nextDay?-(3+r.cycle%5):4+r.cycle%5);
 const label=(nextDay?"次日复测":"独立变式")+(r.tries?"（重试）":"（首次）");
 r.evidence.push({label,correct,at:Date.now()});r.tries++;
 if(!correct){save();form.querySelector('[role=status]').textContent="坐标还不匹配。检查纵轴上点的横坐标，再代入原式。";return;}
 r.phase=nextDay?"finished":"scheduled";r.tries=0;
 if(!nextDay){const tomorrow=dayAt(1);tomorrow.setHours(0,0,0,0);r.dueAt=tomorrow.getTime();r.due=dateKey(tomorrow);}
 delete space().mistakes.q2;save();renderContent();
});
