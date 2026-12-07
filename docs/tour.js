(() => {
  const seenKey="study-workspace-tour-seen-v1";
  const pages=[
    ["欢迎","第一次用，从一道题开始","先在资料库找一道题，卡住时让小芽给提示，答错的知识点再回到学习页复习。你可以按顺序了解各部分，也可以直接选择感兴趣的功能。","资料库 → 一次函数单元试卷 → 框选题目 → 问小芽","catalog","去资料库"],
    ["资料库","按课程找资料","在「按课程浏览」选择学科里的课程，打开大纲、站外学习链接和课程评价。点击讲义、专题练习或试卷标签，可以只看这一类资料。","试试搜索「一次函数」，点开单元试卷。","catalog","浏览资料库"],
    ["我的课程","回到自己正在学的课程","在资料库的课程详情中点「加入我的课程」。回到这里可以切换已选课程、接着上次的资料读，或进入这门课的本课文件与笔记。","选课和学习记录保存在当前浏览器。","home","打开我的课程"],
    ["小芽助教","带着原题向小芽提问","打开内置单元试卷，直接在题干上拖出选框，再点「问小芽」。在讲义旁还能切换讲解、出题、找题和分解，把回复存入笔记。","内置试卷支持逐题本地讲解。先问「给我一个提示」，需要时再看步骤。","paper","打开试卷试一试"],
    ["今日学习","看看今天先学什么","选择学校正在学的课程与章节，今日页会显示计划中的练习、到期订正和独立复测。","从「我的课」开始一道题，答完回来看看建议。","today","打开今日学习"],
    ["错题复习","从上一次的错误再试一次","工作台练习答错后会进入错题复习。这里能查看上次选了什么，重新作答，也能把错题整理成订正笔记。九上数学原题订正后，隔天再用一道变式验证。","初次打开若列表为空，可以先去找题练习。","review","打开错题复习"],
    ["学习计划","给每个学科单独排计划","选择学科、学习天数和每天可用的分钟数，再生成计划。每天的任务都可以打开资料或练习，学完就标记完成。","试试为生物生成一个 3 天计划，再切换到化学。","plan","打开学习计划"],
    ["术语本","按学科收藏容易混淆的词","添加术语时写下名称、释义和所属学科。以后点学科标签就能筛选，展开已有词条还能调整分类。","例如把「质量守恒」存到化学，把「光合作用」存到生物。","terms","打开术语本"],
    ["互动实验","动手看一个知识点怎样变化","在「切换知识点」选择数学、物理或化学实验。拖动滑块，观察图像、电流或反应前后的原子数怎样变化。","试试「数学 · 纵截距」：保持斜率不变，看看蓝色交点移到了哪里。","lab","打开互动实验"]
  ];
  const dialog=document.getElementById("welcome-tour");
  const launcher=document.getElementById("open-tour");
  let index=0;
  const activities={
    catalog:['[data-filter-course="一次函数"]',"点「一次函数」，只看这门课的资料。"],
    home:["[data-my-study]","点课程卡上的「本课文件与笔记」，查看这门课的章节与练习。"],
    paper:['[data-ask="给我一个提示"]',"点「我不知道」，看看小芽怎样根据引用的题目回应。"],
    today:['[data-day-date="2"]',"点「接下来」里的第二个日期，查看那天的复习安排。"],
    review:['#content [data-retry], #content [data-find]','有错题时点「开始重做」；列表为空时点「去找练习」。'],
    plan:["#plan-subject","切换到另一门学科，看看计划表单和任务怎样变化。","change"],
    terms:['[data-term-filter="化学"]',"点「化学」，查看这个学科下的术语。"],
    lab:['[data-lab-key="current"]',"点「物理 · 欧姆定律」，进入电压与电流实验。"]
  };
  let featureActive=false,featureDone=false;
  function activity(){return activities[pages[index][4]];}
  function clearFeature(){
    featureActive=false;featureDone=false;panel.hidden=true;
    document.querySelector(".guide-target")?.classList.remove("guide-target");
  }
  function featurePage(i){
    clearFeature();index=i;
    const view=pages[i][4];
    if(view==="paper"){
      mode="讲解";openCatalogResource(resources.find(r=>r.slug===examSlug));
      pickExam(1);showContextTutor(currentDoc(),"paper:"+currentDoc().id+":1");
    }else openTab(view);
    paint();
    if(!dialog.open)dialog.showModal();
    dialog.querySelector('h2').focus();
  }
  function paint(){
    const [name,title,body]=pages[index];
    dialog.innerHTML=`<div class="tour-top"><b>🌱　小芽实操课 · ${name}</b><button data-tour="skip">退出指引</button></div>
      <nav class="tour-index" aria-label="指引目录">${pages.map(([label],i)=>`<button data-step="${i}" ${index===i?'aria-current="step"':''}>${label}</button>`).join('')}</nav>
      <section class="tour-copy"><small>第 ${index+1} / ${pages.length} 步</small><h2 id="tour-title" tabindex="-1">${title}</h2><p>${body}</p><p class="tour-example">${activity()[1]}</p></section>
      <footer><button data-tour="prev" ${index===0?'disabled':''}>上一步</button><button class="primary" data-tour="try">我试试 →</button></footer>`;
  }
  function featureCard(){
    featureActive=true;
    const [name]=pages[index];
    document.getElementById("content").before(panel);panel.hidden=false;
    panel.removeAttribute("data-show-hint");panel.dataset.stage="feature";
    panel.dataset.phase=featureDone?"done":"active";
    panel.innerHTML=`<div class="guide-card-top"><strong>🌱　小芽实操课</strong><span>${index+1} / ${pages.length}</span><button data-feature="exit">退出指引</button></div>
    <div class="guide-card-body"><div><h2>${name}</h2><p role="status">${featureDone?'✓ 已完成这一步。':activity()[1]}</p></div></div>
    <div class="guide-actions"><button data-feature="locate">定位操作</button><button class="primary" data-feature="next" ${featureDone?'':'disabled'}>${index===pages.length-1?'完成指引':'下一步 →'}</button></div>`;
    if(!featureDone)document.querySelector(activity()[0])?.classList.add('guide-target');
  }
  function locateFeature(){
    const target=document.querySelector(activity()[0]);
    target?.focus?.({preventScroll:true});target?.scrollIntoView({block:"center"});
  }
  function featureEvent(ev){
    if(!featureActive)return;
    const action=ev.target.closest('[data-feature]')?.dataset.feature;
    if(action==="exit"){clearFeature();finish();return;}
    if(action==="locate"){
      if(!document.querySelector(activity()[0])){featurePage(index);dialog.close();featureCard();}
      locateFeature();return;
    }
    if(action==="next"&&featureDone){
      if(index===pages.length-1){clearFeature();finish();notify("已完成新手指引");}
      else featurePage(index+1);
      return;
    }
    const [selector,,eventType="click"]=activity();
    const matches=ev.type===eventType;
    if(!featureDone&&matches&&ev.target.closest(selector)){
      featureDone=true;
      queueMicrotask(()=>{if(featureActive){document.querySelector(".guide-target")?.classList.remove("guide-target");featureCard();panel.scrollIntoView({block:"nearest"});}});
    }
  }
  for(const type of ["click","change","keydown"])document.addEventListener(type,featureEvent,true);
  const panel=document.getElementById("practice-guide");
  const steps=[
    ["打开示例试卷","在资料库点击绿色边框标出的「八年级数学 · 一次函数单元试卷」。"],
    ["框选第 2 题","直接从第 2 题的文字左上方向右下方拖出选框，只框这一题。"],
    ["带着第 2 题问小芽","点「问小芽」，在输入框写下问题并发送，也可以点「我不知道」。"]
  ];
  let stage=-1,ready=false,asking=false;
  const previews=[
    '<div class="mini-paper"><b>一次函数</b><span>单元试卷</span><i></i><i></i></div>',
    '<div class="mini-question"><span>02</span><i></i><i></i><b>↘</b></div>',
    '<div class="mini-chat"><span>引用 · 第 2 题</span><b>给我一个提示</b></div>'
  ];
  function guideTarget(){
    if(stage===0)return document.querySelector('[data-resource="'+examSlug+'"]');
    if(stage===1)return document.querySelector('#exam-sheet [data-index="1"]');
    return asking?document.querySelector('#tutor-compose textarea'):document.querySelector('[data-ask-region]');
  }
  const intro=document.getElementById("practice-intro");
  function presentStep(){
    update("",true);
    intro.showModal();
    panel.querySelector('[data-guide="try"]').focus();
  }
  function update(message,preview=false){
    if(stage<0)return;
    document.querySelector(".guide-target")?.classList.remove("guide-target");
    const target=guideTarget();if(target&&!ready&&!preview)target.classList.add("guide-target");
    const anchor=stage===0?target?.closest('.resource-grid'):
      stage===2&&asking?document.querySelector('#tutor-compose'):document.querySelector('.paper-tools');
    if(preview)intro.append(panel);else (anchor||document.getElementById('content')).before(panel);
    panel.dataset.stage=String(stage+1);
    panel.dataset.phase=ready?'done':'active';
    panel.toggleAttribute('data-show-hint',stage===2&&asking&&!ready);
    const title=ready?'已收到小芽的回复':stage===2&&asking?'发送你的问题':steps[stage][0];
    panel.innerHTML=`<div class="guide-card-top"><strong>🌱　小芽实操课</strong><span>第 ${stage+1} / 3 步</span><button data-guide="exit">退出指引</button></div>
      <div class="guide-card-body"><div class="guide-preview" aria-hidden="true">${previews[stage]}</div><div><h2 id="practice-title">${title}</h2><p>${ready?'你已完成试卷框选和提问。可以继续与小芽对话，或查看其他功能。':stage===2&&asking?'第 2 题已带入对话。在输入框写下问题并发送，或点「我不知道」。':steps[stage][1]}</p></div></div>
      ${preview?'<div class="guide-actions guide-intro-action"><button class="primary" data-guide="try">我试试 →</button></div>':`<div class="guide-actions"><span role="status">${message||(ready?'✓ 操作正确，可以继续。':'请按卡片操作')}</span><button data-guide="locate">定位操作</button>${ready?'<button class="primary" data-guide="exit">继续做这张卷</button><button data-guide="next">了解其他功能</button>':''}</div>`}`;

  }
  function syncOpenedPaper(){
    if(stage!==0||intro.open||currentDoc()?.slug!==examSlug||!document.getElementById("exam-sheet"))return false;
    stage=1;ready=false;asking=false;update("✓ 试卷已打开，现在框选第 2 题。");
    return true;
  }
  const keepCard=new MutationObserver(()=>{
    if(stage<0||intro.open)return;
    if(!syncOpenedPaper()&&!panel.isConnected)update();
  });
  keepCard.observe(document.body,{childList:true,subtree:true});
  function show(){
    clearFeature();
    if(dialog.open)dialog.close();
    stage=0;ready=false;asking=false;catalogFilter="";selectedCourse="";openTab("catalog");
    panel.hidden=false;presentStep();
  }
  function hidePractice(){
    stage=-1;ready=false;if(intro.open)intro.close();panel.hidden=true;
    document.querySelector(".guide-target")?.classList.remove("guide-target");
  }
  document.addEventListener("paper-region-finished",ev=>{
    if(stage!==1&&stage!==2)return;
    const correct=ev.detail.index===1&&ev.detail.valid;
    stage=correct?2:1;asking=false;ready=false;
    update(correct?"✓ 已正确框选第 2 题。":"请再试一次：框住第 2 题的文字，并避开上下两道题。");
  });
  document.addEventListener("paper-tutor-replied",ev=>{
    if(stage!==2||ev.detail.index!==1)return;
    ready=true;update("✓ 小芽已根据第 2 题回复。可以继续了解其他功能。");panel.scrollIntoView({block:"nearest"});
  });
  document.addEventListener("click",ev=>{
    if(stage<0)return;
    const b=ev.target.closest("button");
    if(!b)return;
    const action=b.dataset.guide;
    if(action==="exit"){hidePractice();finish();return;}
    if(action==="try"&&intro.open){
      intro.close();update();
      const target=guideTarget();
      if(target){
        if(!target.hasAttribute("tabindex")&&!target.matches("button,input,textarea"))target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:"center"});
      }
      return;
    }
    if(intro.open)return;
    if(action==="locate"){
      if(stage===0){catalogFilter="";selectedCourse="";openTab("catalog");ready=false;}
      else if(currentDoc()?.slug!==examSlug){openCatalogResource(resources.find(r=>r.slug===examSlug));ready=false;if(stage===2){stage=1;asking=false;}}
      update();guideTarget()?.scrollIntoView({block:"center"});return;
    }
    if(action==="next"){
      if(stage!==2||!ready)return;
      hidePractice();featurePage(1);return;
    }
    if(syncOpenedPaper())return;
    if(stage===0){
      update();
    }else if(currentDoc()?.slug!==examSlug){ready=false;if(stage===2){stage=1;asking=false;}update("已离开试卷。点「定位操作」回到练习。");}
    else if("pick" in b.dataset||"clearRegion" in b.dataset){stage=1;asking=false;ready=false;update("请直接拖动框住第 2 题的文字。");}
    else if(stage===2&&"askRegion" in b.dataset){asking=true;update();guideTarget()?.focus({preventScroll:true});
      document.querySelector('#tool [data-ask="给我一个提示"]')?.scrollIntoView({block:"nearest"});}
  });
  function finish(){if(dialog.open)dialog.close();try{localStorage.setItem(seenKey,"1");}catch{}}
  intro.addEventListener("cancel",ev=>{ev.preventDefault();hidePractice();finish();});
  dialog.addEventListener("cancel",ev=>{ev.preventDefault();finish();});
  dialog.addEventListener("click",ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.tour==="skip"){finish();return;}
    if(b.dataset.tour==="try"){dialog.close();featureCard();locateFeature();return;}
    if(b.dataset.step!==undefined)featurePage(Number(b.dataset.step));
    else if(b.dataset.tour==="prev")featurePage(Math.max(0,index-1));

  });
  launcher.addEventListener("click",show);
})();
