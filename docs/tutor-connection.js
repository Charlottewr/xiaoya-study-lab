// A student's connection belongs only to the open page. Study records never contain credentials.
const tutorConnection = (() => {
  let credentials = null;
  const endpoint = "/api/tutor/";
  const personalOnly = document.documentElement.dataset.tutorHost === "pages";
  async function request(path, data, auth) {
    const headers = {"Content-Type":"application/json"};
    headers[auth.kind === "shared" ? "X-Xiaoya-Code" : "X-Xiaoya-Key"] =
      auth.kind === "shared" ? encodeURIComponent(auth.value) : auth.value;
    let response;
    try {
      const options = {
        method:"POST", cache:"no-store", redirect:"error", headers, body:JSON.stringify(data),
        signal:AbortSignal.timeout(38000)
      };
      if (personalOnly) {
        const { tutor } = await import("./tutor-service.js");
        const localRequest = new Request(new URL(endpoint + path, location.href), options);
        response = await tutor(localRequest, {}, endpoint + path);
      } else {
        response = await fetch(endpoint + path, options);
      }
    } catch { throw new Error("网络连接中断或超时，请再试一次。"); }
    const result = await response.json().catch(()=>null);
    if (!response.ok || !result) throw new Error(result?.error || "小芽服务暂时不可用。");
    return result;
  }
  function refresh() {
    const button = document.getElementById("tutor-connection");
    button.textContent = credentials ? "DeepSeek 已连接" : "连接在线模型";
    button.dataset.online = String(Boolean(credentials));
    const badge=document.querySelector('[data-connect-model]');
    if(badge){badge.textContent=button.textContent;badge.dataset.online=button.dataset.online;}
  }
  async function open() {
    const dialog = document.getElementById("tutor-connect-dialog");
    if (dialog.open) return;
    dialog.innerHTML = `<form class="stack" autocomplete="off"><h2 id="connect-title">小芽的在线模型</h2>
      <p>连接 DeepSeek 后，点「给个提示」或直接追问。在线提问会发送你的问题、你选中的资料片段（最多三份）和同一组引用下最近三轮对话。</p>
      <label id="credential-type" hidden>连接方式<select name="kind"><option value="personal">我的 DeepSeek 密钥</option><option value="shared">家庭学习口令</option></select></label>
      <label><span data-secret-label>DeepSeek API Key</span><input type="password" name="credential" required maxlength="512" autocomplete="off" spellcheck="false" autocapitalize="none"></label>
      <small data-secret-note>密钥仅在本页使用，刷新即清除。模型用量计入这把密钥所属的 DeepSeek 账户。</small>
      <p class="connection-message" role="status"></p>
      <div class="row"><button type="submit" class="primary">验证连接</button><button type="button" data-cancel>关闭</button>${credentials?'<button type="button" data-disconnect>断开连接</button>':''}</div></form>`;
    dialog.showModal();
    const form=dialog.querySelector("form"), status=form.querySelector('[role="status"]');
    form.querySelector("[data-cancel]").onclick=()=>dialog.close();
    const off=form.querySelector("[data-disconnect]");
    if(off)off.onclick=()=>{credentials=null;refresh();dialog.close();notify("已切换到本地提示");};
    const setKind=()=>{
      const shared=form.elements.kind.value==="shared";
      form.querySelector('[data-secret-label]').textContent=shared?"家庭学习口令":"DeepSeek API Key";
      form.querySelector('[data-secret-note]').textContent=shared?"口令由课程维护者提供，本次模型用量计入家庭账户。":"密钥仅在本页使用，刷新即清除。模型用量计入这把密钥所属的 DeepSeek 账户。";
      form.elements.credential.value="";
    };
    form.elements.kind.onchange=setKind;
    if (personalOnly) {
      form.querySelector("[data-secret-note]").textContent="个人密钥仅在此标签页内存中使用，请求由浏览器直接发给 DeepSeek。刷新即清除，用量计入个人账户。";
    } else fetch(endpoint+"status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(result=>{
      if (!result?.shared || !dialog.open || !form.isConnected) return;
      form.querySelector("#credential-type").hidden=false;
      if (!form.elements.credential.value) { form.elements.kind.value="shared";setKind(); }
    }).catch(()=>{});
    dialog.onclose=()=>{form.reset();form.remove();};
    form.onsubmit=async ev=>{
      ev.preventDefault();
      const value=form.elements.credential.value.trim();
      if (!value) return;
      const auth={kind:form.elements.kind.value,value};
      if(auth.kind==="personal" && !/^[\x21-\x7e]+$/.test(value)){
        status.textContent="请检查密钥中是否包含空格或全角字符。";return;
      }
      const submit=form.querySelector('[type="submit"]');
      submit.disabled=true;status.textContent="正在验证模型访问权限…";
      try {
        const result=await request("connect",{},auth);
        if(!dialog.open || !form.isConnected)return;
        if(!result.connected)throw new Error("未能验证连接。");
        credentials=auth;refresh();dialog.close();notify("DeepSeek 已连接，可以提问了。");
      } catch(err) {status.textContent=err.message;}
      finally {submit.disabled=false;}
    };
  }
  document.getElementById("tutor-connection").onclick=open;
  return {open,transcribe:(image,includeWork=false)=>request("transcribe",{image,includeWork},credentials),get online(){return Boolean(credentials);},chat:data=>request("chat",data,credentials)};
})();
