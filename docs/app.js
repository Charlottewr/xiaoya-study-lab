const $ = (id) => document.getElementById(id);
const storageKey = "function-lab-mistake-v1";
let mistake = null;
try {
  mistake = JSON.parse(localStorage.getItem(storageKey));
} catch {}
function saveMistake(value) {
  mistake = value;
  try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch {}
}

const focusTopic=new URLSearchParams(location.search).get("focus");
if(["slope","intercept"].includes(focusTopic)){
  const slope=focusTopic==="slope";
  $(slope?"b":"k").disabled=true;
  document.querySelector(".intro").textContent=slope?"保持 b = 1，拖动 k 观察直线转动。":"保持 k = 1，拖动 b 观察直线上下平移。";
  document.querySelector(".reading h3 + p").textContent=slope?"哪一个点一直留在原处？":"把 b 从 1 调到 3，直线上每个点向上移动了多少？";
  $("hintText").textContent=slope?"令 x = 0，观察这个点。":"令 x = 0，再比较两个纵坐标。";
}
const plot = $("plot");
function draw() {
  const palette = getComputedStyle(document.documentElement);
  const k = Number($("k").value);
  const b = Number($("b").value);
  $("kv").value = k;
  $("bv").value = b;
  const expression = k === 0 ? String(b) : (k === 1 ? "x" : k === -1 ? "−x" : k + "x") + (b ? (b > 0 ? " + " : " − ") + Math.abs(b) : "");
  $("equation").value = "y = " + expression;
  $("observe").textContent = k === 0
    ? "k = 0 时是水平线，属于常函数。"
    : `k ${k > 0 ? "> 0，直线从左到右上升" : "< 0，直线从左到右下降"}；与 y 轴交于 (0, ${b})。`;
  plot.setAttribute("aria-label", `坐标图：y = ${expression}，与 y 轴交于 (0, ${b})`);
  const {width, height} = plot.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = window.devicePixelRatio || 1;
  plot.width = Math.round(width * ratio);
  plot.height = Math.round(height * ratio);
  const ctx = plot.getContext("2d");
  ctx.scale(ratio, ratio);
  const step = Math.min(width, height) / 11;
  const x = n => width / 2 + n * step;
  const y = n => height / 2 - n * step;
  function line(x1, y1, x2, y2, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  }

  for (let i = -Math.ceil(width / step / 2); i <= Math.ceil(width / step / 2); i++) {
    line(x(i),0,x(i),height,"#e1eae5");
  }
  for (let i = -5; i <= 5; i++) line(0,y(i),width,y(i),"#e1eae5");
  line(0,y(0),width,y(0),"#768c84");
  line(x(0),0,x(0),height,"#768c84");
  ctx.font = "12px system-ui";
  ctx.fillStyle = "#445c53";
  ctx.fillText("x",width-16,y(0)-7);
  ctx.fillText("y",x(0)+8,16);
  ctx.fillText("0",x(0)+6,y(0)+15);
  for (const i of [-4,-2,2,4]) {
    ctx.fillText(String(i),x(i)-4,y(0)+16);
    ctx.fillText(String(i),x(0)+6,y(i)+4);
  }
  const edge = width / step / 2;
  line(x(-edge),y(b-k*edge),x(edge),y(b+k*edge),palette.getPropertyValue("--green").trim(),3);
  ctx.fillStyle = palette.getPropertyValue("--blue-ink").trim();
  ctx.beginPath();
  ctx.arc(x(0),y(b),5,0,2*Math.PI);
  ctx.fill();
  ctx.fillText(`(0, ${b})`,x(0)+14,y(b)-8);
}
new ResizeObserver(draw).observe(plot);
for (const id of ["k","b"]) $(id).addEventListener("input", draw);
$("hint").addEventListener("click", () => {
  $("hintText").hidden = !$("hintText").hidden;
  $("hint").textContent = $("hintText").hidden ? "给我一点提示" : "收起提示";
});

const original = {
  title: "已知 y = −2x + 3，哪项描述正确？",
  options: ["直线从左到右上升，与 y 轴交于 (0, 3)。","直线从左到右下降，与 y 轴交于 (0, 3)。","直线从左到右下降，与 y 轴交于 (0, −2)。"],
  answer: 1,
  reasons: ["斜率是 −2，负斜率对应下降。","k = −2 决定下降；令 x = 0，得到 y = 3。","−2 是斜率。令 x = 0 得到纵截距 3。"]
};
const variant = {
  title: "一条直线从左到右下降，且过 (0, −1)。哪个式子符合？",
  options: ["y = 2x − 1","y = −2x + 1","y = −2x − 1"],
  answer: 2,
  reasons: ["斜率 2 为正，直线会上升。","令 x = 0 得到 1，交点应该是 (0, −1)。","k = −2 对应下降，b = −1 对应交点 (0, −1)。"]
};

function show(view, focus = true) {
  document.querySelectorAll(".view").forEach(el => { el.hidden = el.id !== view; });
  document.querySelectorAll("nav button").forEach(btn => {
    if (btn.dataset.view === view) btn.setAttribute("aria-current", "step");
    else btn.removeAttribute("aria-current");
  });
  if (view === "lesson") draw();
  if (view === "review") renderReview();
  if (focus) {
    const heading = $(view).querySelector("h1");
    heading.tabIndex = -1;
    heading.focus();
  }
}

function renderQuestion(host, question, onAnswer) {
  host.innerHTML = `<form><h2>${question.title}</h2><div class="choices" role="group" aria-label="请选择答案">${question.options.map((option,i) =>
    `<label><input required name="answer" type="radio" value="${i}">${option}</label>`).join("")}
    </div><button class="primary" type="submit">提交答案</button><p class="feedback" role="status" hidden></p><div class="actions"></div></form>`;
  const form = host.querySelector("form");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const selected = Number(new FormData(form).get("answer"));
    const correct = selected === question.answer;
    const result = form.querySelector('[role="status"]');
    result.hidden = false;
    result.classList.toggle("wrong", !correct);
    result.textContent = (correct ? "答对了。 " : "再想一想。 ") + question.reasons[selected];
    onAnswer(correct, selected, form.querySelector(".actions"));
  });
}

function renderReview() {
  const host = $("retry");
  if (!mistake) {
    host.innerHTML = '<h2>暂时没有待复习的错题</h2><p>完成随堂练习后，答错的题会自动加入这里。</p><button data-view="practice" class="primary">前往随堂练习</button>';
    return;
  }
  const note = document.createElement("p");
  note.className = "feedback";
  note.textContent = "上次的易错点：" + original.reasons[mistake.selected];
  renderQuestion(host, variant, (correct, selected, actions) => {
    if (!correct) return;
    saveMistake(null);
    host.querySelectorAll("input, button[type=submit]").forEach(el => { el.disabled = true; });
    const result = host.querySelector('[role="status"]');
    result.textContent += " 已完成本次错题复习。";
    actions.innerHTML = '<button type="button" data-view="lesson" class="secondary">回到互动讲义</button>';
  });
  host.prepend(note);
}
renderQuestion($("quiz"), original, (correct, selected, actions) => {
  if (!correct) saveMistake({selected});
  actions.innerHTML = correct
    ? '<button type="button" class="secondary" data-view="lesson">回到互动讲义</button>'
    : '<button type="button" class="primary" data-view="review">查看错题并练变式</button><button type="button" class="secondary" data-view="lesson">回到互动讲义</button>';
});
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-view]");
  if (button) show(button.dataset.view);
});
show("lesson", false);

if(new URLSearchParams(location.search).has("guided")){
 document.body.classList.add("guided-lab");
 $("b").addEventListener("input",()=>parent.postMessage({type:"intercept-moved",b:Number($("b").value)},location.origin));
}
