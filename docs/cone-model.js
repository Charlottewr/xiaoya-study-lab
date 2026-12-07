// An isometric family of conical surfaces. Radial length and arc length
// stay fixed as the sector is rolled; only its opening around the axis changes.
const coneLesson=(()=>{
  const radius=6, originalAngle=120, tau=2*Math.PI;
  const radians=degrees=>degrees*Math.PI/180;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const number=n=>String(Number(n.toFixed(3)));
  function geometry(angle,fold){
    const fraction=angle/360;
    const spread=1-clamp(fold,0,1)*(1-fraction);
    return {spread,rise:Math.sqrt(Math.max(0,1-spread*spread)),sweep:radians(angle)/spread};
  }
  function rim(g,t){
    const phi=(t-.5)*g.sweep;
    return [radius*g.spread*Math.sin(phi),0,-radius*g.spread*Math.cos(phi)];
  }
  function projector(yaw,pitch){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    return ([x,y,z])=>{
      const side=x*sy+z*cy;
      return [x*cy-z*sy,y*cp-side*sp,y*sp+side*cp];
    };
  }
  function draw(canvas,state){
    const rect=canvas.getBoundingClientRect(), w=rect.width,h=rect.height;
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const g=geometry(state.angle,state.fold), view=projector(state.yaw,state.pitch);
    const tip=view([0,radius*g.rise,0]),segments=108;
    const ring=Array.from({length:segments+1},(_,i)=>view(rim(g,i/segments)));
    const points=[...ring,tip],xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);
    const scale=Math.min(w/11,h/8.6,(w-42)/Math.max(hiX-loX,.1),(h-54)/Math.max(hiY-loY,.1));
    const tx=w/2-(loX+hiX)*scale/2,ty=h*.48+(loY+hiY)*scale/2;
    const pixel=p=>[tx+p[0]*scale,ty-p[1]*scale];
    const top=pixel(tip),xy=ring.map(pixel);
    const radial=(pt,n)=>[top[0]+n*(pt[0]-top[0]),top[1]+n*(pt[1]-top[1])];
    function path(pts,stroke,width,fill){
      ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    }
    const shadow=ctx.createRadialGradient(0,0,.06,0,0,1);
    shadow.addColorStop(0,'rgba(33,83,72,.17)');shadow.addColorStop(1,'rgba(33,83,72,0)');
    ctx.save();ctx.translate(w/2,h*.87);ctx.scale(Math.max(36,(hiX-loX)*scale*.46),10);ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    const strips=[];
    for(let i=0;i<segments;i++){
      const phi=((i+.5)/segments-.5)*g.sweep;
      const n=[g.rise*Math.sin(phi),g.spread,-g.rise*Math.cos(phi)];
      const normal=view(n),outside=normal[2]>=0;
      const light=clamp(.50+(outside?1:-1)*(-.48*normal[0]+.58*normal[1]+.30*normal[2]),0,1);
      const shade=(base,amount)=>Math.round(base+amount*light);
      const color=outside?'rgb('+[shade(48,80),shade(109,67),shade(113,57)]+')':'rgb('+[shade(142,47),shade(183,37),shade(168,35)]+')';
      strips.push({i,color,depth:ring[i][2]+ring[i+1][2],side:normal[2]});
    }
    const signs=strips.map(strip=>strip.side);
    strips.sort((a,b)=>a.depth-b.depth);
    ctx.lineJoin='round';ctx.lineCap='round';
    const edgeFocus=state.highlight==='edge', arcFocus=state.highlight==='arc';
    for(const {i,color} of strips){
      const a=xy[i],b=xy[i+1];
      path([top,a,b],color,.85,color);
      for(const k of [.25,.5,.75])path([radial(a,k),radial(b,k)],'rgba(237,252,226,.30)',.8);
      if(i%12===0)path([top,a],'rgba(231,246,219,.35)',.9);
      if(i===0||i===segments-1){
        const edge=[top,i===0?a:b];
        if(edgeFocus)path(edge,'#ccffce',8);
        path(edge,edgeFocus?'#097343':arcFocus?'#799b90':'#1c635a',edgeFocus?4.5:2.1);
      }
      if(i>0&&signs[i]*signs[i-1]<0)path([top,a],'#336d65',1.35);
      if(arcFocus)path([a,b],'#ffe3a9',8);
      path([a,b],arcFocus?'#c65611':edgeFocus?'#9e9b82':'#b95e24',arcFocus?4.8:edgeFocus?1.6:3.8);
    }
    ctx.fillStyle='#18594e';ctx.beginPath();ctx.arc(...top,3,0,tau);ctx.fill();
    if(edgeFocus||arcFocus){
      const near=ring.reduce((best,p,i)=>p[2]>ring[best][2]?i:best,0);
      const nearEdge=ring[0][2]>ring[segments][2]?xy[0]:xy[segments];
      const anchor=edgeFocus?radial(nearEdge,.58):xy[near];
      const folded=state.fold===1;
      const caption=edgeFocus?(folded?'母线 · 6 cm':'直边 · 6 cm'):(folded?'底面圆周':'纸样的弧');
      const ink=edgeFocus?'#12643f':'#9e420b';
      ctx.font='600 14px system-ui, sans-serif';
      const box=ctx.measureText(caption).width+14;
      const tagX=clamp(anchor[0]+22,4,w-box-4),tagY=clamp(anchor[1]-29,5,h-28);
      path([anchor,[tagX,tagY+11]],ink,1.5);
      ctx.fillStyle=ink;ctx.beginPath();ctx.arc(...anchor,3,0,tau);ctx.fill();
      ctx.fillStyle=edgeFocus?'#e3f6e9':'#fff1db';ctx.fillRect(tagX,tagY,box,23);
      ctx.fillStyle=ink;ctx.fillText(caption,tagX+7,tagY+16);
    }
  }
  function arcText(angle){
    const numerator=angle/30; // radius 6 cm gives arc length angle/30 times π.
    return (numerator===1?'':number(numerator))+'π';
  }
  function createViewer(canvas,state,onChange){
    let frame=0,drag=null;
    function repaint(){onChange();draw(canvas,state);}
    function stop(){cancelAnimationFrame(frame);frame=0;}
    function moveTo(target,duration=850){
      stop();const from=state.fold;
      if(from===target||window.matchMedia('(prefers-reduced-motion: reduce)').matches){state.fold=target;repaint();return;}
      const start=performance.now();
      function step(now){
        const t=Math.min(1,(now-start)/duration);
        state.fold=t===1?target:from+(target-from)*(t*t*(3-2*t));repaint();
        if(t<1)frame=requestAnimationFrame(step);
      }
      frame=requestAnimationFrame(step);
    }
    function rotate(dx,dy){state.yaw+=dx;state.pitch=clamp(state.pitch+dy,-1.36,1.36);draw(canvas,state);}
    canvas.onpointerdown=ev=>{
      if(drag||ev.button!==0)return;
      canvas.setPointerCapture(ev.pointerId);drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
    };
    canvas.onpointermove=ev=>{
      if(!drag||ev.pointerId!==drag.id)return;
      rotate((ev.clientX-drag.x)*.012,(ev.clientY-drag.y)*.009);drag.x=ev.clientX;drag.y=ev.clientY;
    };
    canvas.onlostpointercapture=()=>{drag=null;};
    canvas.onkeydown=ev=>{
      const delta={ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[ev.key];
      if(delta){ev.preventDefault();rotate(...delta);}
    };
    const observer=new ResizeObserver(()=>draw(canvas,state));
    observer.observe(canvas);
    return {
      repaint,moveTo,
      setFold(value){stop();state.fold=clamp(value,0,1);repaint();},
      dispose(){stop();observer.disconnect();}
    };
  }
  function open(){
    const dialog=document.querySelector('#cone-dialog');
    if(dialog.open)return;
    const opener=document.activeElement;
    const question=qbItems.find(q=>q.model==='cone');
    const state={angle:originalAngle,fold:.5,yaw:-.45,pitch:.43};
    dialog.innerHTML=`<div class="cone-top"><div><span>九上数学 · 3.7 扇形</span><h2 id="cone-title">把扇形卷成圆锥</h2></div><button type="button" data-cone-close aria-label="关闭三维模型">×</button></div>
    <div class="cone-layout"><section class="cone-left" aria-label="三维纸面"><div class="cone-stage">
      <div class="cone-stage-head"><b>侧面模型</b><span data-cone-stage></span></div>
      <canvas tabindex="0" aria-label="扇形卷合三维模型，可拖动旋转，也可使用方向键"></canvas>
      <div class="cone-camera"><small>拖动旋转 · 方向键微调</small><button type="button" data-view>复位视角</button></div></div>
      <div class="cone-legend"><span><i></i>扇形的弧</span><span><i></i>两条直边</span></div>
      <label class="cone-label" for="cone-fold">卷合进度 <output data-fold-value></output></label>
      <input id="cone-fold" type="range" min="0" max="100" step="1" value="50">
      <div class="cone-transport"><button type="button" data-flat>铺平扇形</button><button type="button" data-play>合拢圆锥</button></div>
    </section><section class="cone-side"><div class="cone-problem"><span class="cone-kicker">题库原题</span>
      <p>把半径 <b>6 cm</b>、圆心角 <b>120°</b> 的扇形围成圆锥侧面。圆锥的底面半径是多少？</p></div>
      <div class="cone-sheet"><div class="cone-label"><label for="cone-angle">纸样圆心角</label><output data-angle-value></output></div>
      <input id="cone-angle" type="range" min="60" max="240" step="30" value="120">
      <div class="cone-metric"><span>扇形半径</span><b>6 cm</b></div><div class="cone-metric"><span>橙色弧长</span><b data-arc></b></div>
      <button type="button" data-original hidden>还原题设 120°</button></div>
      <button type="button" class="wb-entry" data-cone-board>白板讲题</button><details class="cone-hint"><summary>查看推导</summary><p data-cone-proof></p></details>
      <button type="button" class="cone-answer" data-answer-question>回原题作答</button></section></div>`;
    dialog.showModal();
    const $=s=>dialog.querySelector(s),canvas=$('canvas'),fold=$('#cone-fold'),angle=$('#cone-angle');
    function updateLabels(){
      fold.value=String(Math.round(state.fold*100));angle.value=state.angle;
      $('[data-fold-value]').textContent=fold.value+'%';$('[data-angle-value]').textContent=state.angle+'°';
      $('[data-cone-stage]').textContent=state.fold===0?'平面纸样':state.fold===1?'两边已合拢':'卷合中';
      $('[data-original]').hidden=state.angle===originalAngle;
      $('[data-arc]').textContent=arcText(state.angle)+' cm';
      $('[data-cone-proof]').textContent='扇形占整圆的 '+state.angle+'° / 360°，弧长为 '+arcText(state.angle)+' cm。合拢后，这条弧成为底面圆周，故 2πr = '+arcText(state.angle)+'，底面半径 r = '+number(radius*state.angle/360)+' cm。';
    }
    const viewer=createViewer(canvas,state,updateLabels);
    fold.oninput=()=>viewer.setFold(Number(fold.value)/100);
    angle.oninput=()=>{state.angle=Number(angle.value);viewer.repaint();};
    $('[data-original]').onclick=()=>{state.angle=originalAngle;viewer.repaint();};
    $('[data-flat]').onclick=()=>viewer.moveTo(0);$('[data-play]').onclick=()=>viewer.moveTo(1);
    $('[data-view]').onclick=()=>{state.yaw=-.45;state.pitch=.43;viewer.repaint();};
    $('[data-cone-close]').onclick=()=>dialog.close();
    $('[data-cone-board]').onclick=()=>{
      dialog.close();
      openSolutionBoard(question,{returnToQuestion:true});
    };
    $('[data-answer-question]').onclick=()=>{
      dialog.close();
      const topicCard=document.getElementById(topicId(question));
      const currentCard=document.querySelector('.question-sheet [data-cone-open]');
      if(!topicCard&&!currentCard)openStudyQuestion(question.id);
      const card=document.getElementById(topicId(question))||document.querySelector('.question-sheet');
      card?.scrollIntoView({block:'center'});card?.querySelector('.bank-choice:not([disabled]),[data-qb-retry],[data-pt-retry]')?.focus({preventScroll:true});
    };
    dialog.onclose=()=>{
      viewer.dispose();dialog.innerHTML='';
      const url=new URL(location.href);
      if(url.searchParams.get('model')==='cone'){
        url.searchParams.delete('model');history.replaceState(history.state,'',url);
      }
      if(document.activeElement===document.body&&opener?.isConnected)opener.focus({preventScroll:true});
    };
    viewer.repaint();
  }
  return {open,geometry,rim,createViewer};
})();
function coneButton(q){
  return q?.model==='cone'?'<button type="button" class="cone-entry" data-cone-open>打开 3D 模型</button>':'';
}
document.addEventListener('click',ev=>{if(ev.target.closest('[data-cone-open]'))coneLesson.open();});
