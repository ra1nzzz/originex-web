/* 启元官网三案交互：本地演示，不连接后端服务 */
(function(){
  "use strict";
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  function toast(message){
    let node=$(".toast");
    if(!node){node=document.createElement("div");node.className="toast";node.setAttribute("role","status");document.body.appendChild(node);}
    node.textContent=message;node.classList.add("visible");
    clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove("visible"),2800);
  }
  function copyText(value){
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(value).then(()=>toast("已复制到剪贴板"),()=>legacyCopy(value));
    }else legacyCopy(value);
  }
  function legacyCopy(value){
    const area=document.createElement("textarea");area.value=value;area.style.position="fixed";area.style.opacity="0";
    document.body.appendChild(area);area.select();
    try{if(document.execCommand("copy"))toast("已复制到剪贴板");else toast("无法自动复制，请手动选择文本");}
    catch(err){toast("无法自动复制，请手动选择文本");}finally{area.remove();}
  }
  $$(".menu-btn").forEach(button=>button.addEventListener("click",()=>{
    const nav=$(".mobile-menu");if(!nav)return;
    const open=!nav.classList.contains("open");nav.classList.toggle("open",open);
    button.setAttribute("aria-expanded",String(open));button.textContent=open?"×":"☰";
  }));
  $$(".mobile-menu a").forEach(link=>link.addEventListener("click",()=>{
    $(".mobile-menu")?.classList.remove("open");
    const button=$(".menu-btn");if(button){button.textContent="☰";button.setAttribute("aria-expanded","false");}
  }));
  let lastFocus=null;
  const modal=document.createElement("div");modal.className="modal-backdrop";
  modal.innerHTML='<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="interest-title"><button class="modal-close" type="button" aria-label="关闭弹窗">×</button><div class="eyebrow" style="color:#2674eb">ORIGINNEX / INTEREST</div><h3 id="interest-title">一起把想法做出来。</h3><p>这是官网的交互演示。正式报名入口尚未接入，当前可以复制一段参与意向，发送给社区组织者。</p><label for="interest-msg">我的参与意向</label><textarea id="interest-msg">你好，我希望加入启元社区，参与开源共创。我愿意主动认领任务，把事情做完整、做闭环。</textarea><button type="button" class="button" data-copy-intent>复制参与意向 ↗</button><p style="font-size:11px;margin-bottom:0">演示模式 · 不收集姓名、联系方式或任何信息</p></div>';
  document.body.appendChild(modal);
  function closeModal(){modal.classList.remove("is-open");document.body.style.overflow="";lastFocus?.focus();}
  $$("[data-open-modal]").forEach(button=>button.addEventListener("click",(event)=>{
    if(button.tagName==="A")event.preventDefault();
    lastFocus=button;modal.classList.add("is-open");document.body.style.overflow="hidden";
    $(".modal-close",modal)?.focus();
  }));
  $(".modal-close",modal)?.addEventListener("click",closeModal);
  modal.addEventListener("click",event=>{if(event.target===modal)closeModal();});
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&modal.classList.contains("is-open"))closeModal();
    if(event.key==="Tab"&&modal.classList.contains("is-open")){
      const focusable=$$('button,textarea',modal);
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  $("[data-copy-intent]",modal)?.addEventListener("click",()=>copyText($("#interest-msg",modal).value.trim()));
  $$("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
    const kind=button.dataset.filter;
    $$("[data-filter]").forEach(btn=>{btn.classList.toggle("active",btn===button);btn.setAttribute("aria-pressed",String(btn===button));});
    $$("[data-project-status]").forEach(item=>item.hidden=kind!=="all"&&item.dataset.projectStatus!==kind);
    const count=$$("[data-project-status]:not([hidden])").length;
    const output=$("[data-filter-count]");if(output)output.textContent="找到 "+count+" 个示例方向";
  }));
  const key="originnex-demo-preference-v1";
  let choice="";
  try{choice=localStorage.getItem(key)||"";}catch(error){}
  function renderChoice(){
    $$("[data-vote]").forEach(button=>{
      const selected=button.dataset.vote===choice;button.classList.toggle("chosen",selected);
      button.textContent=selected?"✓ 已选此方向":"投这一票";
      button.setAttribute("aria-pressed",String(selected));
    });
    const result=$("[data-vote-result]");
    if(result){
      const names={a:"A · 星轨未来",b:"B · 开源实验室",c:"C · 共创纪事"};
      result.innerHTML=choice?"你的本地选择：<strong>"+names[choice]+"</strong>。这一票只记录在当前浏览器中，不代表成员集体统计。":"尚未选择。请从三套 DEMO 中投出你倾向的一票。";
    }
  }
  $$("[data-vote]").forEach(button=>button.addEventListener("click",()=>{
    choice=button.dataset.vote;try{localStorage.setItem(key,choice);}catch(error){}
    renderChoice();toast("已记录本机偏好（非在线投票）");
  }));
  $("[data-copy-choice]")?.addEventListener("click",()=>{
    if(!choice){toast("请先选择你倾向的方案");return;}
    const names={a:"A · 星轨未来",b:"B · 开源实验室",c:"C · 共创纪事"};
    copyText("我的启元 ORIGINNEX 官网方向选择："+names[choice]+"。理由：");
  });
  renderChoice();
})();