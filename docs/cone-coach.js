// Read products, quotients and parentheses in the student's circumference equation.
// Keep coefficients and powers of π and r separate; never execute input as code.
function coneProduct(text){
  const tokens=text.match(/\d+(?:\.\d+)?|[πrR*/()]/g);
  if(!tokens||tokens.join('')!==text)return null;
  let pos=0;
  function term(){
    const t=tokens[pos++];
    if(t==='('){const inside=product();return tokens[pos++]===')'?inside:null;}
    if(t==='π')return {c:1,p:1,r:0};
    if(t==='r')return {c:1,p:0,r:1};
    if(t==='R')return {c:6,p:0,r:0};
    if(!t||!/^\d/.test(t))return null;
    return {c:Number(t),p:0,r:0};
  }
  function product(){
    const value=term();
    if(!value)return null;
    while(pos<tokens.length&&tokens[pos]!==')'){
      const op=tokens[pos];
      if(op==='/'||op==='*')pos++;
      const right=term();
      if(!right||right.c===0&&op==='/')return null;
      const sign=op==='/'?-1:1;
      value.c=sign===1?value.c*right.c:value.c/right.c;
      value.p+=sign*right.p;value.r+=sign*right.r;
    }
    return value;
  }
  const result=product();
  return pos===tokens.length&&result&&Number.isFinite(result.c)?result:null;
}
function checkConeEquation(input){
  const text=input.normalize('NFKC').replace(/pi/gi,'π').replace(/[×·⋅x]/g,'*').replace(/÷/g,'/').replace(/[\s°]/g,'');
  const format={kind:'hint',text:'把等号两边都写出来。可用 π 或 pi、乘号、除号和括号，底面半径用 r 表示。'};
  if(!text||text.length>160||text.split('=').length!==2)return format;
  if(/底面周长|扇形弧长/.test(text))return {kind:'hint',text:'你在比较两条一样长的线。现在用 r 写出底面周长，再把扇形的角度和半径代入另一边。'};
  const [left,right]=text.split('=').map(coneProduct);
  if(!left||!right)return format;
  const variable=left.r===1?left:right, fixed=left.r===1?right:left;
  if(variable.r!==1||fixed.r!==0)return {kind:'hint',text:'看看等式里有没有未知的底面半径 r。6 厘米是纸样的直边长。'};
  const ratio=fixed.c/variable.c;
  if(variable.c>0&&variable.p===fixed.p&&Math.abs(ratio-2)<1e-7){
    const explainsLength=(text.includes('π')&&(variable.p!==0||text.split('π').length>=3))||
      (/[6R]/.test(text)&&(/120/.test(text)&&/360/.test(text)||/[*/]3(?:$|[=)*/])|1\/3/.test(text)));
    if(!explainsLength)return {kind:'hint',text:'半径的数值算对了。现在补写一步：把围成一圈的两条线分别写在等号两边。'};
    return {kind:'correct',text:'列式成立。两边表示同一圈的长度，或者是由这个关系化简得到的等式。'};
  }
  if(variable.p===fixed.p&&Math.abs(ratio-6)<1e-7)return {kind:'hint',text:'你用到的是整张圆纸的一圈。看看 120° 的纸样只占整圆的几分之几，再改右边或左边的弧长。'};
  return {kind:'hint',text:'再核对两个量：一个是半径为 r 的底面的一圈，另一个是半径为 6 厘米的整圆中，120° 所对应的那段弧。'};
}

// Use the same curved edge and circumference notation in every view.
function coneDiagram(kind,solved=false){
  const sector=kind==='sector';
  const description=sector?'半径 6 厘米、圆心角 120 度的扇形，橙色标出弧长 L':'圆锥底面的俯视图。橙色是圆周，蓝色线段从圆心 O 到圆周，表示底面半径。';
  const drawing=sector?`
    <path d="M65 84 L118 22.8 A81 81 0 0 1 91.5 160.5 Z" fill="#e5f2ec"/>
    <path d="M118 22.8 L65 84 L91.5 160.5" fill="none" stroke="#39705d" stroke-width="2.5"/>
    <path d="M118 22.8 A81 81 0 0 1 91.5 160.5" fill="none" stroke="#c75c10" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 69 A20 20 0 0 1 71.5 103" fill="none" stroke="#678977"/>
    <text x="15" y="42" fill="#285843">R = 6 cm</text><text x="87" y="92">120°</text>
    <path d="M142 105 L162 111" stroke="#ab4b0c"/><text x="165" y="117" fill="#97430c">弧长 L</text>`:`
    <circle cx="105" cy="85" r="61" fill="#fff6e8" stroke="#c75c10" stroke-width="4"/>
    <path d="M105 85 H166" stroke="#245ca7" stroke-width="4"/><circle cx="105" cy="85" r="3.5" fill="#214a7a"/>
    <text x="87" y="102">O</text><text x="109" y="76" fill="#1b5394">${solved?'2 cm':'r'}</text>
    <path d="M150 43 L162 31 H190" fill="none" stroke="#ab4b0c"/><text x="164" y="24" fill="#97430c">周长 C</text>`;
  return `<svg class="cc-figure" viewBox="0 0 223 177" role="img" aria-label="${description}">${drawing}</svg>`;
}
function coneFormula(label,formula,detail,tone='arc'){
  return `<aside class="cc-formula ${tone}"><small>${label}</small><strong>${formula}</strong><p>${detail}</p></aside>`;
}
function conePair(visual,formula){return `<div class="cc-pair">${visual}${formula}</div>`;}
function mountConeFold(host,state){
  state.highlight='arc';
  host.innerHTML=conePair('<div class="wb-model"></div>','<div data-fold-fact aria-live="polite"></div>')+
    '<button class="cc-edge-help" type="button" aria-expanded="false">为什么不能用 6 厘米算底面周长？</button>';
  const fact=host.querySelector('[data-fold-fact]'),help=host.querySelector('.cc-edge-help');
  let previous='';
  function sync(){
    const key=state.highlight==='edge'?'edge':state.fold===1?'closed':'open';
    if(key===previous)return;
    previous=key;
    if(key==='edge')fact.innerHTML=coneFormula('绿色直边 → 母线','母线长 = R = 6 cm','两条直边卷合后重合，从锥顶斜着连到底面边缘。求底面周长要用底面圆心到边缘的距离 r。','edge');
    else if(key==='closed')fact.innerHTML=coneFormula('橙色弧线 → 底面圆周','C = L = 4π cm','两个弧端已经相遇，原来的整段橙弧恰好围成底面的一圈。');
    else fact.innerHTML=coneFormula('跟着橙色弧线','L = 4π cm','拖动卷合滑块或点「演示卷合」。看两个弧端在哪里相遇，橙线的长度始终一样。');
  }
  const viewer=boardCone(host.querySelector('.wb-model'),state,sync);
  help.onclick=()=>{
    const show=state.highlight!=='edge';
    state.highlight=show?'edge':'arc';
    help.setAttribute('aria-expanded',String(show));
    help.textContent=show?'回到橙色弧线':'为什么不能用 6 厘米算底面周长？';
    viewer.repaint();
    if(show)viewer.moveTo(1);
  };
  return viewer;
}
function mountConeStep(host,kind,state,next){
  if(kind==='sector'){
    host.innerHTML=conePair(coneDiagram('sector'),coneFormula('扇形弧长','L = (120° / 360°) × 2π × 6','120° 占整圆的 ⅓。整圆周长是 12π cm，所以橙色弧长为 <b>4π cm</b>。'));
    next.textContent='卷起纸样 →';
    return;
  }
  if(kind==='fold'){
    next.textContent='我来列式 →';
    return mountConeFold(host,state);
  }
  if(kind==='result'){
    host.innerHTML=conePair(coneDiagram('base',true),coneFormula('求底面半径','r = 4π ÷ (2π) = 2 cm','由 2πr = 4π，两边同除以 2π。代回检查，2π × 2 = 4π cm，正好等于橙色弧长。','radius'));
    return;
  }
  next.textContent='看半径推导 →';
  const session=state.coach;
  host.innerHTML=conePair(coneDiagram('base'),coneFormula('从正上方看底面','C = 2πr','橙色一圈长 4π cm。用蓝色的 r 表示底面半径，把同一圈的两种写法连成等式。','radius'))+`
    <form class="cc-equation"><div class="cc-edit-heading"><label for="cc-expression">写下你的等式</label>
      <button class="cc-replay" type="button" data-cc-replay aria-expanded="false" aria-controls="cc-replay-panel"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M3 10a9 9 0 1 1 1.8 8M3 4v6h6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg><span>回看图解</span></button></div>
      <div class="cc-replay-panel" id="cc-replay-panel" hidden></div>
      <div class="cc-input"><input id="cc-expression" maxlength="160" autocomplete="off" spellcheck="false" placeholder="在这里输入你的等式"><button type="button" data-cc-pi aria-label="插入 π">π</button></div>
      <small>可输入 pi 表示 π，用 / 表示除法。</small><div class="cc-actions"><button type="submit">检查列式</button></div><p role="status" class="cc-result"></p></form>`;
  const form=host.querySelector('form'),input=form.querySelector('input'),button=form.querySelector('[data-cc-replay]');
  const tray=form.querySelector('.cc-replay-panel'),result=form.querySelector('.cc-result');
  let replay=null;
  if(!session.replaySeen){button.classList.add('cc-pulse');session.replaySeen=true;}
  button.onclick=()=>{
    const opening=tray.hidden;
    button.classList.remove('cc-pulse');
    button.setAttribute('aria-expanded',String(opening));
    button.querySelector('span').textContent=opening?'收起图解，继续列式':'回看图解';
    tray.hidden=!opening;
    if(opening){
      const replayState={angle:state.angle,fold:0,yaw:-.45,pitch:.75};
      replay=mountConeFold(tray,replayState);
      replay.moveTo(1,1600);
    }else{
      replay.dispose();replay=null;tray.replaceChildren();input.focus();
    }
  };
  input.value=session.draft;
  function feedback(){
    result.textContent=session.feedback?.text||'';
    result.classList.toggle('cc-correct',session.feedback?.kind==='correct');
  }
  function edited(){session.draft=input.value;session.feedback=null;feedback();}
  input.oninput=edited;
  form.querySelector('[data-cc-pi]').onclick=()=>{
    input.setRangeText('π',input.selectionStart,input.selectionEnd,'end');edited();input.focus();
  };
  form.onsubmit=ev=>{ev.preventDefault();session.feedback=checkConeEquation(input.value);feedback();};
  feedback();
  return {dispose(){replay?.dispose();}};
}
