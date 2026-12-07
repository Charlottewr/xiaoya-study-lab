// Each frame reveals a single inference. Model embeds are opt-in per step.
const workedBoards={
  cone:[
    {title:'算出橙色弧线的长度',conePanel:'sector'},
    {title:'卷起纸样，看橙色弧线围成底面',conePanel:'fold'},
    {title:'看底面圆，试着列式',conePanel:'equation'},
    {title:'求出半径，再核对一遍',conePanel:'result'}
  ],
  'suke9-1-q1':[
    {title:'寻找一对数',ink:'x² − 6x + 5 = 0\n(−1) + (−5) = −6，(−1) × (−5) = 5',note:'乘积给出常数项，相加给出一次项系数，这样就能把二次式写成两个一次式的乘积。'},
    {title:'让乘积等于零',ink:'(x − 1)(x − 5) = 0\nx − 1 = 0 或 x − 5 = 0',note:'两个数的积是零，至少有一个因数是零。两种情况都要保留。'},
    {title:'换一种方法核对',ink:'x² − 6x = −5\n(x − 3)² = 4\nx = 3 ± 2，即 1 或 5',note:'把等式两边都加 9 配成完全平方。开平方取正负两种情况，和因式分解得到的两个根一致。'}
  ],
  'suke9-2-q0':[
    {title:'找到不变的乘积',ink:'y = k/x，因此 xy = k',note:'同一条反比例函数图象上的点，横坐标与纵坐标的乘积相同。'},
    {title:'用已知点确定 k',ink:'k = (−4) × 3 = −12',note:'把题目给出的横坐标和纵坐标一起代入，注意乘积的符号。'},
    {title:'代入新的横坐标',ink:'6y = −12\ny = −2',note:'6 与 −2 的乘积也是 −12，符合刚才找到的关系。'}
  ],
  'suke9-4-q3':[
    {title:'先看两组的平均用时',ink:'甲：(9 + 10 + 11) ÷ 3 = 10\n乙：(8 + 10 + 12) ÷ 3 = 10',note:'两组平均都用 10 秒。要比较稳定程度，还要看每次用时离平均数多远。'},
    {title:'把偏离平均数的差平方',ink:'甲：(−1)²，0²，1² → 1，0，1\n乙：(−2)²，0²，2² → 4，0，4',note:'平方后，快一秒和慢一秒都会贡献 1，两种方向的偏差就不会互相抵消。'},
    {title:'比较三个平方数的平均值',ink:'甲的方差 = 2/3 秒²\n乙的方差 = 8/3 秒²',note:'甲的方差更小，三次用时更集中，所以甲更稳定。'}
  ],
  'suke9-5-q1':[
    {title:'把抽取顺序写出来',ink:'第一张有 3 种选择\n第二张还剩 2 种选择',note:'卡片不放回，所以不能连续出现同一张卡片。每个有序结果出现的机会相同。'},
    {title:'圈出和为偶数的组合',ink:'(1,2)　(1,3)　(2,1)\n(2,3)　(3,1)　(3,2)',note:'两个奇数相加才是这里可能出现的偶数和。六种有序结果中，符合的是 (1,3) 和 (3,1)。'},
    {title:'用符合的结果数除以总数',ink:'P(和为偶数) = 2/6 = 1/3',note:'分母统计全部六个等可能结果，分子只统计满足条件的两个。'}
  ]
};
const boardPaperQuestions=new Map(examItems.map((q,i)=>{
  const id=examSlug+'-q'+i;
  return [id,{...q,id,section:'一次函数'}];
}));
function solutionFrames(q){
  const custom=workedBoards[q.model]||workedBoards[q.id];
  if(custom)return custom;
  const lines=String(q.steps||'').split(/[。；\n]+|，(?=故|因此|解得|所以)/u).map(s=>s.trim()).filter(Boolean);
  const frames=[{title:'先找突破口',ink:q.hint,note:''}];
  for(const [index,line] of lines.entries()){
    frames.push({title:index?'继续推导':'写出推导',ink:line,note:''});
  }
  if(q.options)frames.push({title:'核对答案',ink:q.options[q.answer],note:q.why&&q.why!==q.steps?q.why:''});
  else if(q.why)frames.push({title:'回到题意验证',ink:q.why,note:''});
  return frames;
}
function solutionButton(q){
  if(!q)return '';
  const i=examItems.indexOf(q);
  const id=i>=0?examSlug+'-q'+i:q.id;
  return questionById.has(id)||boardPaperQuestions.has(id)?'<button type="button" class="wb-entry" data-worked-id="'+e(id)+'">白板讲题</button>':'';
}
function boardCone(host,state,onFold=()=>{}){
  host.innerHTML='<div class="wb-model-stage"><canvas tabindex="0" aria-label="可旋转的扇形与圆锥，拖动或按方向键转动"></canvas><span>拖动模型旋转</span></div><div class="wb-fold-controls"><button type="button" data-fold-play></button><label>卷合进度<input type="range" min="0" max="100" step="1"></label><output></output></div>';
  const slider=host.querySelector('input'), play=host.querySelector('button'), output=host.querySelector('output');
  const viewer=coneLesson.createViewer(host.querySelector('canvas'),state,()=>{
    const percent=Math.round(state.fold*100);
    slider.value=percent;
    output.value=percent+'%';
    play.textContent=state.fold===1?'重新展开':'演示卷合';
    onFold();
  });
  slider.oninput=()=>viewer.setFold(Number(slider.value)/100);
  play.onclick=()=>viewer.moveTo(state.fold===1?0:1);
  viewer.repaint();
  return viewer;
}
function openSolutionBoard(q,{returnToQuestion=false,initialStep=0}={}){
  const dialog=document.getElementById('solution-board');
  if(!q||dialog.open)return;
  const steps=solutionFrames(q);
  let index=initialStep,visited=index,viewer=null;
  const modelState={angle:120,fold:0,yaw:-.45,pitch:.75,coach:{draft:'',feedback:null,replaySeen:false}};
  const opener=document.activeElement;
  dialog.innerHTML='<div class="wb-top"><div><span>小芽 · '+e(q.section+' '+q.topic)+'</span><h2 id="wb-title">白板讲题</h2></div><button type="button" data-wb-close aria-label="关闭白板">×</button></div>'+
    '<div class="wb-question"><strong>原题</strong><p>'+e(q.text)+'</p></div><nav class="wb-progress" aria-label="讲解步骤"></nav>'+
    '<div class="wb-frame"></div><footer class="wb-foot"><button type="button" data-wb-back>上一步</button><span data-wb-counter></span><button type="button" class="wb-next" data-wb-next>下一步</button></footer>';
  const find=sel=>dialog.querySelector(sel);
  dialog.showModal();
  function render(announce=false){
    viewer?.dispose();viewer=null;
    const step=steps[index],last=index===steps.length-1,frame=find('.wb-frame');
    find('.wb-progress').innerHTML=steps.map((_,i)=>'<button type="button" data-wb-step="'+i+'" aria-label="第 '+(i+1)+' 步" '+(i===index?'aria-current="step"':'')+(i>visited?' disabled':'')+'>'+String(i+1).padStart(2,'0')+'</button>').join('');
    const content=step.conePanel?'<div class="wb-cone-coach"></div>':'<div class="wb-ink">'+e(step.ink)+'</div>';
    frame.innerHTML='<div class="wb-writing"><h3 tabindex="-1">第 '+(index+1)+' 步 · '+e(step.title)+'</h3>'+content+'</div>'+(step.note?'<p class="wb-note">'+e(step.note)+'</p>':'');
    find('[data-wb-back]').disabled=index===0;
    find('[data-wb-counter]').textContent=(index+1)+' / '+steps.length;
    find('[data-wb-next]').textContent=last?(q.options?'回原题作答':'回到原题'):'下一步';
    const next=find('[data-wb-next]');
    next.disabled=false;
    if(step.conePanel)viewer=mountConeStep(find('.wb-cone-coach'),step.conePanel,modelState,next);
    dialog.scrollTop=0;
    if(announce)find('.wb-writing h3').focus({preventScroll:true});
  }
  function finish(){
    dialog.close();
    if(returnToQuestion){
      const current=document.querySelector('.question-sheet [data-worked-id]')?.dataset.workedId;
      if(current!==q.id&&!document.getElementById(topicId(q)))openStudyQuestion(q.id);
      const card=document.getElementById(topicId(q))||document.querySelector('.question-sheet');
      card?.querySelector('.bank-choice:not([disabled]),[data-qb-retry],[data-pt-retry]')?.focus({preventScroll:true});
      card?.scrollIntoView({block:'nearest'});
    }else if(opener?.isConnected)opener.focus({preventScroll:true});
  }
  dialog.onclick=event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-wb-close')){dialog.close();return;}
    if(button.hasAttribute('data-wb-next')){
      if(index===steps.length-1){finish();return;}
      index++;visited=Math.max(visited,index);
    }else if(button.hasAttribute('data-wb-back'))index=Math.max(0,index-1);
    else if(button.hasAttribute('data-wb-step'))index=Math.min(visited,Number(button.dataset.wbStep));
    else return;
    render(true);
  };
  dialog.onclose=()=>{
    viewer?.dispose();dialog.innerHTML='';dialog.onclick=null;
    const url=new URL(location.href);
    if(url.searchParams.has('whiteboard')){url.searchParams.delete('whiteboard');url.searchParams.delete('step');history.replaceState(history.state,'',url);}
  };
  render();
}
document.addEventListener('click',ev=>{
  const trigger=ev.target.closest('[data-worked-id]');
  if(!trigger)return;
  const bankQuestion=questionById.get(trigger.dataset.workedId);
  openSolutionBoard(bankQuestion||boardPaperQuestions.get(trigger.dataset.workedId),{
    returnToQuestion:Boolean(bankQuestion)&&!trigger.closest('.exam-selection')
  });
});
