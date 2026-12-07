// Exam review uses the same tutor, conversations and local file store as the rest of the workspace.
const reviewDesk = (() => {
  const example = [
    {id:'sujiao-final-scan',kind:'试卷',name:'苏教版九年级上册数学期末模拟试卷',media:'original',page:1,total:2,clips:[],pick:null},
    {id:'sample-notes',kind:'讲义',name:'因式分解与等式变形',sample:true,parts:[
      {title:'零乘积与方程的根',body:'若 ab = 0，则 a = 0 或 b = 0。解 x² = 5x 时，先移项，再提取公因式。',answer:'我的笔记：先把等号右边变成 0，再看每个因式。',hint:'用 x = 0 和 x = 5 分别代入 x(x − 5)，看哪个因式等于零。'},
      {title:'等式两边做同一件事',body:'等式两边同时加上同一个数，等式仍然成立。若要除以同一个式子，先检查它是否可能为零。',answer:'我的笔记：配方时，等式的两边都要加。',hint:'为 x² + 6x 补成完全平方式，需要加上 3²。再写出等号右边如何变化。'}]}
  ];
  let surface, gesture, pdfModule;
  const original=d=>d.media==='original';
  const paperPage=d=>reviewExamPages[d.page-1];
  const verifiedCleanups=new WeakSet();
  const fixtureDigests={
    'review-desk-test-paper':'3ee662d5f3c7d57a28e647f9a87f6c50598fbda460fc63dc93abc7bcfc9f9fe9',
    'review-desk-test-scan':'3bb4d4db73dc5c25e75422c9a5f80ef5400559f7ce80bb954b51a55ed05c572a'
  };
  async function retireTestUploads(desk){
    for(const d of desk.docs.filter(x=>Object.hasOwn(fixtureDigests,x.name))){
      try{
        const file=await pdfOperation('readonly',store=>store.get(d.id));
        if(!file||file.size>12000)continue;
        const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
        const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
        if(hex!==fixtureDigests[d.name])continue;
        desk.docs=desk.docs.filter(item=>item.id!==d.id);
        if(desk.active===d.id)desk.active=example[0].id;
        if(save())await pdfOperation('readwrite',store=>store.delete(d.id));
        if(space().examDesk===desk && inDesk())render();
      }catch{/* A file in an unavailable local store can be checked on the next visit. */}
    }
  }
  const stateOf = () => {
    const s=space();
    if(!s.examDesk)s.examDesk={docs:structuredClone(example),active:example[0].id};
    const desk=s.examDesk;
    if(!desk.docs.some(original)){
      const old=desk.docs.find(d=>d.id==='sample-paper'&&d.sample);
      if(old){
        const answers=old.parts.map(p=>p.answer||'').join('|');
        const initial='两边同时除以 x，得到 x = 5。|x² + 6x + 9 = 7，所以 (x + 3)² = 7。|设宽为 x，列出 x(x + 2) = 48。解得 x = 6 或 −8。';
        if(answers===initial)desk.docs=desk.docs.filter(d=>d!==old);
        else{old.sample=false;old.name='我的订正 · 一元二次方程';}
      }
      desk.docs.unshift(structuredClone(example[0]));
      if(!desk.docs.some(d=>d.id===desk.active)||desk.active==='sample-paper')desk.active=example[0].id;
      save();
    }
    if(!verifiedCleanups.has(desk)){verifiedCleanups.add(desk);void retireTestUploads(desk);}
    return desk;
  };
  const active = () => {const desk=stateOf();return desk.docs.find(d=>d.id===desk.active)||desk.docs[0];};
  const selected = d => d.media ? d.clips?.find(c=>c.key===d.pick && c.page===d.page) : d.parts?.[d.pick];
  const inDesk = () => space().active==='review-space';
  const partLabel = (d,i) => d.media?(selected(d)?.num?'第 '+selected(d).num+' 题':'第 '+d.page+' 页选区'):d.kind==='试卷'?'第 '+(i+1)+' 题':'第 '+(i+1)+' 节';
  function bindTutor(focus=false){
    const d=active(),p=selected(d),label=p?partLabel(d,d.pick):(d.media?'第 '+d.page+' 页':'整份'+d.kind);
    const text=p?[p.title,p.body,p.answer&&'原作答 / 批注：'+p.answer].filter(Boolean).join('\n'):
      (d.parts||[]).map(t=>[t.title,t.body,t.answer].filter(Boolean).join('\n')).join('\n').slice(0,3500);
    const noText=d.media&&!text;
    const welcome=p?(noText?'选区已带入。连接在线模型后，可以直接提问；也可以先补充框内文字。':'已引用'+label+'。'+(p.answer?(d.kind==='试卷'?'我会对照题干和你的原作答，先看你卡在哪一步。':'我会对照讲义原文和你的随堂笔记。'):'可以直接问这段内容。')):'我和你一起看这份'+d.kind+'。在左侧框住题目或笔记，我会带着选中的内容和你讨论。';
    const prompts=p?(d.kind==='试卷'?[p.answer?'我的哪一步需要检查？':'这道题从哪里入手？','先给我一个提示','带我核对解题步骤']:['解释这一段','这条规则怎么用？','给我一个例子']):['考后该怎么复盘？','怎样选中一道题？'];
    const local=p?.hint||(!p?'先选一道最拿不准的题，把原作答与题干放在一起，再问你卡住的那一步。':noText?'选区已经保留。点击左侧「补充选区文字」写下题干和原作答，或连接在线模型后再提问。':'先看所选原文：'+text.slice(0,180)+'\n把你最没有把握的一行单独写出来，核对这一步用了哪些条件。连接在线模型后可以进一步分析这份个人资料。');
    const source={id:'review-space',name:d.name+' · '+label,text,review:{doc:d.id,part:p?d.pick:null,guide:p?.guide,local,prompts,welcome,needsText:noText}};
    showContextTutor(source,'desk:'+d.id+':'+(p?String(d.pick):'all-'+(d.page||1)));
    if(focus){
      const input=document.querySelector('#tutor-compose textarea');input?.focus({preventScroll:true});
      if(matchMedia('(max-width:610px)').matches)input?.scrollIntoView({block:'center'});
    }
  }
  function pick(index,focus=true){
    const d=active();d.pick=index;save();updateSelection();bindTutor(focus);
  }
  function updateSelection(){
    const d=active(),p=selected(d);
    document.querySelectorAll('[data-review-part]').forEach(n=>n.setAttribute('aria-pressed',String(Number(n.dataset.reviewPart)===d.pick)));
    const stage=document.querySelector('.rv-scan');
    if(stage){stage.querySelector('.rv-box')?.remove();if(p)drawBox(stage,p.rect);}
    const menu=document.querySelector('[data-rv-go]');if(menu)menu.value=p?.num||'';
    const work=document.querySelector('[data-exam-work]');if(work){work.hidden=!p?.num;work.textContent=p?.answer?'查看或修改我的作答':'补写我的作答';}
    const out=document.querySelector('#rv-status');
    if(out)out.textContent=p?'已引用'+partLabel(d,d.pick)+' · 可直接问小芽':'拖动框住题目或讲义内容';
    document.querySelectorAll('[data-rv-edit-clip],[data-rv-ink]').forEach(b=>b.hidden=!p||original(d));
  }
  function rows(d){
    return d.parts.map((p,i)=>`<section class="rv-entry" data-rv-row="${i}"><button data-review-part="${i}" aria-label="引用${partLabel(d,i)}" aria-pressed="false">${String(i+1).padStart(2,'0')}</button><div><h3>${e(p.title)}</h3>${p.body?'<p>'+e(p.body)+'</p>':''}<div class="rv-writing"><span>${d.kind==='试卷'?'我的作答':'随堂笔记'}</span><div>${e(p.answer||'还没有记录')}</div></div><button type="button" class="rv-edit" data-rv-answer="${i}">编辑${d.kind==='试卷'?'作答':'笔记'}</button></div></section>`).join('');
  }
  function examTools(d){
    const options=paperPage(d).items.map(q=>'<option value="'+q.num+'">第 '+q.num+' 题'+(q.num===19?'（节选）':'')+'</option>').join('');
    return '<div class="rv-exam-nav"><label>定位题目<select data-rv-go><option value="">选择题号</option>'+options+'</select></label><label>缩放<select data-rv-size>'+[100,125,150,200].map(n=>'<option value="'+n+'" '+((d.zoom||100)===n?'selected':'')+'>'+n+'%</option>').join('')+'</select></label><button hidden type="button" data-exam-work>补写我的作答</button></div>';
  }
  function originalView(d){
    return examTools(d)+'<div class="rv-original-view"><div class="rv-scan rv-original" style="width:'+(d.zoom||100)+'%"><canvas aria-label="模拟试卷第 '+d.page+' 页"></canvas><p role="status">正在打开原卷…</p></div></div>';
  }
  function render(){
    gesture=null;surface=null;
    const desk=stateOf(),d=active();
    $('content').innerHTML=`<section class="rv-desk"><div class="rv-head"><div><h1>我的复习空间</h1><p>把考过的试卷和上课的讲义放在一起，逐题复盘。</p></div><button data-rv-add>＋ 添加资料</button></div>
    <nav class="rv-tabs" aria-label="复盘资料">${desk.docs.map(f=>`<button data-rv-doc="${e(f.id)}" aria-current="${d.id===f.id}"><small>${f.kind}</small>${e(f.name)}</button>`).join('')}</nav>
    <div class="rv-toolbar"><span id="rv-status" role="status"></span>${d.media?`<div><button data-rv-page="-1" aria-label="上一页" ${d.page<=1?'disabled':''}>‹</button> ${d.page} / ${d.total} <button data-rv-page="1" aria-label="下一页" ${d.page>=d.total?'disabled':''}>›</button></div>`:''}</div>
    <article class="rv-paper"><div class="rv-paper-head"><span>${original(d)?'期末复盘':d.sample?'原创示例':'我的资料'}　/　${e(d.kind)}</span><h2>${e(d.name)}</h2><p>${original(d)?'原卷节选 · 共 2 页，第 19 题仅保留开头。点题或拖框后可问小芽。':d.media?'在页面上拖动选择范围。':d.kind==='试卷'?d.parts.length+' 道题　·　含原作答':'课堂讲义　·　含随堂笔记'}</p></div>${original(d)?originalView(d):d.media?'<div class="rv-scan"><canvas aria-label="当前资料页"></canvas><p role="status">正在打开资料…</p></div><div class="rv-scan-actions"><button data-rv-full disabled>引用整页</button><button data-rv-edit-clip hidden>补充选区文字</button><button data-rv-ink hidden>识别框内手写</button></div>':'<div class="rv-sheet">'+rows(d)+'</div>'}</article></section>`;
    updateSelection();bindTutor();if(d.media)loadPage(d);
  }
  function openCitation(doc,part){
    const desk=stateOf(),d=desk.docs.find(x=>x.id===doc);
    if(!d)return notify('这份复盘资料已无法打开。');
    desk.active=doc;d.pick=part;
    const clip=d.clips?.find(c=>c.key===part);if(clip)d.page=clip.page;
    openTab('review-space');
    if(!d.media&&Number.isInteger(part))document.querySelector('[data-rv-row="'+part+'"]')?.scrollIntoView({block:'nearest'});
  }
  function parseText(text){
    const groups=text.trim().split(/\n\s*\n|\n(?=\s*(?:第\s*\d+\s*题|\d{1,3}[.、．）)]))/).map(x=>x.trim()).filter(Boolean);
    return groups.map(g=>{const lines=g.split(/\n/);const j=lines.findIndex(s=>/^\s*(?:我的作答|原作答|我的笔记|随堂笔记)\s*[:：]/.test(s));
      return {title:lines[0],body:lines.slice(1,j<0?undefined:j).join('\n'),answer:j<0?'':lines.slice(j).join('\n').replace(/^\s*[^:：]+[:：]\s*/,'')};});
  }
  const pdfReader=async()=>{if(!pdfModule){pdfModule=await import('./pdf-review.js');pdfModule.GlobalWorkerOptions.workerSrc='./pdf-review-worker.js';}return pdfModule;};
  async function getPDF(blob){return (await pdfReader()).getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false,useSystemFonts:true}).promise;}
  function add(){
    modal('添加复盘资料','<label>资料类型<select name="kind"><option>试卷</option><option>讲义</option></select></label><label>标题<input name="title" maxlength="85" placeholder="例如：期中考试作答卷"></label><label>上传资料<input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.md"></label><label>或粘贴正文<textarea name="body" placeholder="每道题之间空一行；题目下可另起一行写「我的作答：…」"></textarea></label>',async form=>{
      const desk=stateOf(),f=form.get('file'),name=String(form.get('title')).trim()||f?.name?.replace(/\.[^.]+$/,'')||'复盘资料';
      const doc={id:id(),name,kind:String(form.get('kind')),page:1,total:1,pick:null};
      let text=String(form.get('body')).trim();
      if(f?.size){
        if(f.size>25*1024*1024)throw Error('请选择小于 25 MB 的文件。');
        if(/\.pdf$/i.test(f.name)){const pdf=await getPDF(f);doc.media='pdf';doc.total=pdf.numPages;await pdf.destroy();}
        else if(/\.(png|jpe?g|webp)$/i.test(f.name)){const img=await createImageBitmap(f);img.close();doc.media='image';}
        else if(/\.(md|txt)$/i.test(f.name))text=await f.text();else throw Error('请选择 PDF、图片或文本。');
      }
      if(doc.media){doc.clips=[];await pdfOperation('readwrite',s=>s.put(f,doc.id));}
      else{if(!text||text.length>150000)throw Error('请添加正文，文本最多 15 万字。');doc.parts=parseText(text);}
      const old=desk.active;desk.docs.push(doc);desk.active=doc.id;
      if(!save()){desk.docs.pop();desk.active=old;if(doc.media)await pdfOperation('readwrite',s=>s.delete(doc.id));throw Error('本机存储空间不足。');}
      if(inDesk())render();
    });
  }
  async function loadPage(d){
    const stage=document.querySelector('.rv-scan'),canvas=stage.querySelector('canvas'),page=d.page;
    const ctx=canvas.getContext('2d');
    try{
      let blob;
      if(original(d)){
        const res=await fetch('./math-final-p'+page+'.webp');
        if(!res.ok)throw Error('原卷图片无法读取。');blob=await res.blob();
      }else{
        blob=await pdfOperation('readonly',s=>s.get(d.id));if(!blob)throw Error('本机找不到这个文件。');
      }
      let words=[];
      if(d.media==='pdf'){
        const pdf=await getPDF(blob);
        try{
          const pdfPage=await pdf.getPage(page);const unit=pdfPage.getViewport({scale:1});
          const vp=pdfPage.getViewport({scale:Math.min(2,1900/Math.max(unit.width,unit.height))});
          canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
          await pdfPage.render({canvasContext:ctx,viewport:vp}).promise;
          const txt=await pdfPage.getTextContent();const lib=await pdfReader();
          words=txt.items.filter(w=>w.str?.trim()).map(w=>{
            const [a,b,c,h,x,y]=lib.Util.transform(vp.transform,w.transform);
            const width=w.width*vp.scale,ht=Math.max(1,Math.hypot(c,h));
            const len=Math.hypot(a,b)||1,ux=a/len,uy=b/len;
            const corners=[[x,y],[x+ux*width,y+uy*width],[x+uy*ht,y-ux*ht],[x+ux*width+uy*ht,y+uy*width-ux*ht]];
            const xs=corners.map(t=>t[0]/canvas.width),ys=corners.map(t=>t[1]/canvas.height);
            return {text:w.str,rect:{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}};
          });
        }finally{await pdf.destroy();}
      } else {
        const im=await createImageBitmap(blob),s=Math.min(1,2000/Math.max(im.width,im.height));canvas.width=Math.max(1,im.width*s);canvas.height=Math.max(1,im.height*s);
        ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);im.close();
      }
      if(!stage.isConnected)return;stage.querySelector('p').remove();const full=document.querySelector('[data-rv-full]');if(full)full.disabled=false;surface={canvas,words,doc:d.id,page};updateSelection();
    }catch(err){if(stage.isConnected)stage.querySelector('p').textContent='打开失败：'+err.message;}
  }
  function overlap(a,b){return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));}
  function point(node,event){const r=node.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(event.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(event.clientY-r.top)/r.height))};}
  function bounds(a,b){return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)};}
  function drawBox(el,r){let box=el.querySelector('.rv-box');if(!box){box=document.createElement('span');box.className='rv-box';el.append(box);}Object.assign(box.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'});}
  function selectExamQuestion(d,q,rect,scroll=false){
    const key='exam-q'+q.num;let clip=d.clips.find(x=>x.key===key);
    if(!clip){clip={key,page:d.page,num:q.num,title:q.text,hint:q.hint,guide:q.guide};d.clips.push(clip);}
    clip.rect=rect||q.rect;
    pick(key,!scroll);
    if(scroll)document.querySelector('.rv-original .rv-box')?.scrollIntoView({block:'center',inline:'nearest'});
  }
  function clipPage(rect){
    const d=active();if(!surface||surface.doc!==d.id||surface.page!==d.page)return;
    if(original(d)){
      const page=paperPage(d),regions=[...page.items,...(page.figures||[])];
      const best=regions.map(r=>({num:r.num,area:overlap(rect,r.rect)})).sort((a,b)=>b.area-a.area)[0];
      if(!best?.area){updateSelection();notify('请框住题干或图形，也可以直接选择题号。');return;}
      selectExamQuestion(d,page.items.find(q=>q.num===best.num),rect);return;
    }
    const title=surface.words.filter(w=>overlap(rect,w.rect)>0).map(w=>w.text).join(' ').slice(0,5000);
    const clip={key:id(),page:d.page,rect,title};d.clips.push(clip);pick(clip.key);
  }
  async function transcribe(source,force=false){
    const d=active(),p=selected(d);
    if(!p||(!force&&!source.review.needsText)||!surface||surface.doc!==d.id||surface.page!==d.page)return '';
    const {canvas}=surface,r=p.rect,sx=r.x*canvas.width,sy=r.y*canvas.height,sw=r.w*canvas.width,sh=r.h*canvas.height;
    const scale=Math.min(1,1500/Math.max(sw,sh)),out=document.createElement('canvas');
    out.width=Math.max(1,Math.round(sw*scale));out.height=Math.max(1,Math.round(sh*scale));
    out.getContext('2d').drawImage(canvas,sx,sy,sw,sh,0,0,out.width,out.height);
    const result=await tutorConnection.transcribe(out.toDataURL('image/jpeg',.78),true);
    if(!result?.answer?.trim())throw Error('选区没有识别到文字。');
    p.title=result.answer.trim();save();return p.title;
  }
  document.addEventListener('pointerdown',ev=>{
    const el=ev.target.closest('.rv-sheet,.rv-scan');
    if(!el||ev.button!==0||!ev.isPrimary||ev.target.closest('button')||el.classList.contains('rv-scan')&&!surface)return;
    gesture={el,start:point(el,ev),id:ev.pointerId};el.setPointerCapture(ev.pointerId);
  });
  document.addEventListener('pointermove',ev=>{
    if(gesture?.id!==ev.pointerId)return;const {el,start}=gesture;drawBox(el,bounds(start,point(el,ev)));
  });
  document.addEventListener('pointerup',ev=>{
    if(gesture?.id!==ev.pointerId)return;const {el,start}=gesture;gesture=null;
    const rect=bounds(start,point(el,ev));el.querySelector('.rv-box')?.remove();
    if(el.classList.contains('rv-scan')){if(rect.w*el.clientWidth>6&&rect.h*el.clientHeight>6)clipPage(rect);
      else if(original(active())){
        const page=paperPage(active()),hit=[...page.items,...(page.figures||[])].find(r=>start.x>=r.rect.x&&start.x<=r.rect.x+r.rect.w&&start.y>=r.rect.y&&start.y<=r.rect.y+r.rect.h);
        if(hit)selectExamQuestion(active(),page.items.find(q=>q.num===hit.num),hit.rect);else updateSelection();
      }else updateSelection();return;}
    const br=el.getBoundingClientRect();
    const hit={x:br.left+rect.x*br.width,y:br.top+rect.y*br.height,w:Math.max(1,rect.w*br.width),h:Math.max(1,rect.h*br.height)};
    const candidates=[...el.querySelectorAll('[data-rv-row]')].map(n=>{const r=n.getBoundingClientRect();return [Number(n.dataset.rvRow),overlap(hit,{x:r.left,y:r.top,w:r.width,h:r.height})];}).sort((a,b)=>b[1]-a[1]);
    if(candidates[0]?.[1])pick(candidates[0][0]);
  });
  document.addEventListener('pointercancel',()=>{if(gesture){gesture.el.querySelector('.rv-box')?.remove();gesture=null;updateSelection();}});
  document.addEventListener('change',ev=>{
    if(!inDesk())return;
    const el=ev.target,d=active();
    if(!original(d))return;
    if(el.matches('[data-rv-size]')){d.zoom=Number(el.value);document.querySelector('.rv-original').style.width=d.zoom+'%';save();}
    if(el.matches('[data-rv-go]')&&el.value){const q=paperPage(d).items.find(q=>q.num===Number(el.value));if(q)selectExamQuestion(d,q,q.rect,true);}
  });
  document.addEventListener('click',async ev=>{
    const b=ev.target.closest('button');if(!b||!inDesk())return;const k=b.dataset,d=active();
    if('rvAdd' in k)add();
    else if(k.rvDoc){stateOf().active=k.rvDoc;save();render();}
    else if(k.rvPage){d.page=Math.max(1,Math.min(d.total,d.page+Number(k.rvPage)));d.pick=null;save();render();}
    else if('rvInk' in k){
      if(!tutorConnection.online){tutorConnection.open();return;}
      b.disabled=true;const source=currentSource();
      try{await transcribe(source,true);if(inDesk()&&currentSource()===source){bindTutor();notify('已更新识别文字，可在「补充选区文字」中核对。');}}
      catch(err){notify(err.message+' 也可以手动补充选区文字。');}finally{b.disabled=false;}
    }
    else if('examWork' in k){
      const p=selected(d);if(!p)return;
      modal('第 '+p.num+' 题 · 我的作答','<label>写下你当时的解题步骤<textarea rows="4" name="work" maxlength="2000">'+e(p.answer||'')+'</textarea></label>',form=>{
        p.answer=String(form.get('work')).trim();save();updateSelection();bindTutor();
      });
    }
    else if('rvFull' in k)clipPage({x:0,y:0,w:1,h:1});
    else if('reviewPart' in k)pick(Number(k.reviewPart));
    else if('rvAnswer' in k||'rvEditClip' in k){
      const raw='rvEditClip' in k,i=raw?d.pick:Number(k.rvAnswer),p=raw?selected(d):d.parts[i];if(!p)return;
      modal(raw?'核对框内文字':'编辑'+(d.kind==='试卷'?'原作答':'随堂笔记'),'<label>'+(raw?'框内的题干、作答或笔记':'保留当时写下的步骤')+'<textarea name="text" maxlength="5000" rows="5">'+e(raw?p.title:p.answer)+'</textarea></label>',form=>{
        p[raw?'title':'answer']=String(form.get('text')).trim();d.pick=i;save();render();
      });
    }
  });
  return {render,add,openCitation,transcribe};
})();
