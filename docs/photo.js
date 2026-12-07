// Original photos stay in memory. Only the explicit recognition action sends the cropped JPEG.
function openPhotoQuestion(){
  const dialog=document.createElement('dialog');
  dialog.className='photo-dialog';dialog.setAttribute('aria-labelledby','photo-title');
  dialog.innerHTML=`<form><h2 id="photo-title">拍一道题</h2>
    <div class="photo-actions"><button type="button" data-camera>拍照</button><button type="button" data-album>选择照片</button></div>
    <input type="file" accept="image/*" capture="environment" data-camera-file hidden>
    <input type="file" accept="image/*" data-album-file hidden>
    <div data-stage hidden><p>拖动框住题目，或直接使用整张照片。</p><canvas aria-label="题目照片，拖动选择范围"></canvas>
    <div class="photo-actions"><button type="button" data-full>使用整张</button><button type="button" data-scan>识别选中区域</button></div>
    <small>识别时仅将选中区域发送给 DeepSeek。请避开姓名和个人信息。</small></div>
    <p aria-live="polite" data-photo-status></p>
    <label>核对题干<textarea name="text" maxlength="3500" placeholder="核对负号、平方和分数线，也可以直接输入题目。" required></textarea></label>
    <div class="photo-actions"><button class="primary" type="submit">确认题干，问小芽</button><button type="button" data-exit>取消</button></div></form>`;
  document.body.append(dialog);dialog.showModal();
  const get=sel=>dialog.querySelector(sel), canvas=get('canvas'), textBox=get('textarea'),status=get('[data-photo-status]');
  let image=null,box=null,anchor=null,generation=0,pending=false;
  function draw() {
    if(!image)return;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    if(!box)return;
    const {x,y,w,h}=box;
    ctx.save();ctx.beginPath();ctx.rect(0,0,canvas.width,canvas.height);ctx.rect(x,y,w,h);ctx.fillStyle='rgba(14,33,26,.47)';ctx.fill('evenodd');
    ctx.strokeStyle='#278452';ctx.lineWidth=Math.max(2,canvas.width/210);ctx.strokeRect(x,y,w,h);ctx.restore();
  }
  function point(ev){
    const r=canvas.getBoundingClientRect();
    return {x:Math.max(0,Math.min(canvas.width,(ev.clientX-r.left)*canvas.width/r.width)),y:Math.max(0,Math.min(canvas.height,(ev.clientY-r.top)*canvas.height/r.height))};
  }
  function select(a,b){
    return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)};
  }
  canvas.onpointerdown=ev=>{
    if(pending||!image)return;
    anchor=point(ev);canvas.setPointerCapture(ev.pointerId);
  };
  canvas.onpointermove=ev=>{if(anchor){box=select(anchor,point(ev));draw();}};
  canvas.onpointerup=ev=>{
    if(!anchor)return;
    box=select(anchor,point(ev));anchor=null;
    if(box.w<5||box.h<5)box=null;
    draw();status.textContent=box?'已选定题目范围。':'使用整张照片。';
  };
  canvas.onpointercancel=()=>{anchor=null;box=null;draw();};
  const onFile=async ev=>{
    const file=ev.target.files[0];ev.target.value='';if(!file)return;
    const token=++generation;
    image=null;box=null;anchor=null;pending=false;get('[data-scan]').disabled=false;get('[data-stage]').hidden=true;
    if(file.size>24*1024*1024){status.textContent='图片较大，请选择小于 24 MB 的照片。';return;}
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;await img.decode();
      if(token!==generation||!dialog.open)return;
      image=img;const scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      textBox.value='';get('[data-stage]').hidden=false;draw();status.textContent='已载入照片。';
    }catch{if(token===generation)status.textContent='暂时读不出这张照片，请选择 JPG、PNG 或输入题干。';}
    finally{URL.revokeObjectURL(url);}
  };
  get('[data-camera-file]').onchange=onFile;get('[data-album-file]').onchange=onFile;
  get('[data-camera]').onclick=()=>get('[data-camera-file]').click();
  get('[data-album]').onclick=()=>get('[data-album-file]').click();
  get('[data-full]').onclick=()=>{if(!pending){box=null;draw();status.textContent='使用整张照片。';}};
  get('[data-scan]').onclick=async()=>{
    if(!image||pending)return;
    if(!tutorConnection.online){status.textContent='连接后再次点「识别选中区域」，也可以手动输入题干。';tutorConnection.open();return;}
    pending=true;get('[data-scan]').disabled=true;
    const token=generation, previous=textBox.value;
    try{
      const r=box||{x:0,y:0,w:canvas.width,h:canvas.height};
      const sx=image.naturalWidth/canvas.width,sy=image.naturalHeight/canvas.height;
      const scale=Math.min(1,1600/Math.max(r.w*sx,r.h*sy)),out=document.createElement('canvas');
      out.width=Math.max(1,Math.round(r.w*sx*scale));out.height=Math.max(1,Math.round(r.h*sy*scale));
      const ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height);
      ctx.drawImage(image,r.x*sx,r.y*sy,r.w*sx,r.h*sy,0,0,out.width,out.height);
      let jpeg=out.toDataURL('image/jpeg',.85);
      if(jpeg.length>1850000)jpeg=out.toDataURL('image/jpeg',.60);
      if(jpeg.length>1850000)throw Error('请把选框缩到一道题后再试。');
      status.textContent='正在识别选中的题目…';
      const answer=await tutorConnection.transcribe(jpeg);
      if(token!==generation||!dialog.open)return;
      if(textBox.value!==previous){status.textContent='已保留你正在修改的题干。';return;}
      textBox.value=answer.answer;status.textContent='识别完成，请对照原图核对题干。';textBox.focus();
    }catch(err){if(token===generation)status.textContent=err.message+' 你也可以手动输入题干。';}
    finally{if(token===generation){pending=false;get('[data-scan]').disabled=false;}}
  };
  get('[data-exit]').onclick=()=>dialog.close();
  dialog.onclose=()=>{generation++;image=null;dialog.remove();};
  get('form').onsubmit=ev=>{
    ev.preventDefault();const text=textBox.value.trim();if(!text){textBox.focus();return;}
    const doc={id:id(),kind:'笔记',name:'拍题 · '+text.slice(0,28),text,studyCourse:currentCourseContext()||focusCourse()};
    space().docs.push(doc);dialog.close();openTab(doc.id);showContextTutor(doc,'doc:'+doc.id);
  };
}
document.addEventListener('click',ev=>{if(ev.target.closest('[data-photo]'))openPhotoQuestion();});
