(() => {
  "use strict";
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const toast = document.querySelector("#toast");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let toastTimer = 0, themeTimer = 0;

  /* Theme */
  const themeMeta = {dark:"#10121c",light:"#f4f2f8"};
  function applyTheme(theme,save=true){
    const next=theme==="light"?"light":"dark";
    if(save&&root.dataset.theme!==next&&!reducedMotion.matches){
      root.classList.add("theme-transition");window.clearTimeout(themeTimer);
      themeTimer=window.setTimeout(()=>root.classList.remove("theme-transition"),430);
    }
    root.dataset.theme=next;root.style.colorScheme=next;
    if(themeColor)themeColor.content=themeMeta[next];
    if(themeButton){
      const isDark=next==="dark";
      themeButton.setAttribute("aria-label",isDark?"Переключить на светлую тему":"Переключить на тёмную тему");
      themeButton.title=isDark?"Светлая тема":"Тёмная тема";
    }
    if(save){try{localStorage.setItem("aeryx-theme",next);}catch{}}
  }
  applyTheme(root.dataset.theme==="light"?"light":"dark",false);
  themeButton?.addEventListener("click",()=>applyTheme(root.dataset.theme==="dark"?"light":"dark"));

  /* Mobile menu */
  function closeMenu(){
    if(!menuButton||!mobileMenu)return;
    menuButton.setAttribute("aria-expanded","false");menuButton.setAttribute("aria-label","Открыть меню");mobileMenu.hidden=true;
  }
  menuButton?.addEventListener("click",()=>{
    const open=menuButton.getAttribute("aria-expanded")!=="true";
    menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");mobileMenu.hidden=!open;
  });
  mobileMenu?.addEventListener("click",event=>{if(event.target.closest("a"))closeMenu();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
  window.addEventListener("resize",()=>{if(window.innerWidth>760)closeMenu();},{passive:true});

  /* Copy subscription links */
  function showToast(message){
    if(!toast)return;toast.textContent=message;toast.classList.add("visible");
    window.clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>toast.classList.remove("visible"),2500);
  }
  async function copyText(value){
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return;}
    const field=document.createElement("textarea");field.value=value;field.setAttribute("readonly","");
    field.style.position="fixed";field.style.opacity="0";document.body.appendChild(field);field.select();
    const copied=document.execCommand("copy");field.remove();if(!copied)throw new Error("Clipboard API unavailable");
  }
  const checkIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.3 4.3L19 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.querySelectorAll("[data-copy]").forEach(button=>{
    button.addEventListener("click",async()=>{
      const value=button.getAttribute("data-copy");if(!value||button.disabled)return;
      const original=button.innerHTML;const isFab=button.classList.contains("primary-fab");button.disabled=true;
      try{
        await copyText(value);button.classList.add("copied");button.innerHTML=isFab?checkIcon:checkIcon+" Ссылка скопирована";
        if(isFab)button.setAttribute("aria-label","Основная подписка скопирована");
        showToast("Ссылка скопирована в буфер обмена");
        window.setTimeout(()=>{
          button.innerHTML=original;button.classList.remove("copied");button.disabled=false;
          if(isFab)button.setAttribute("aria-label","Скопировать основную подписку");
        },1700);
      }catch{button.disabled=false;showToast("Не удалось скопировать. Открой ссылку и скопируй её вручную.");}
    });
  });

  /* Section navigation */
  const navLinks=[...document.querySelectorAll("[data-nav]")];
  const sections=["subscriptions","notice","community"].map(id=>document.getElementById(id)).filter(Boolean);
  function setActiveSection(id){
    navLinks.forEach(link=>{
      const active=link.dataset.nav===id;link.classList.toggle("is-active",active);
      if(active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
    });
  }
  if("IntersectionObserver"in window&&sections.length){
    const navObserver=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(visible)setActiveSection(visible.target.id);
    },{rootMargin:"-25% 0px -58% 0px",threshold:[0,.12,.3,.55]});
    sections.forEach(section=>navObserver.observe(section));
  }
  navLinks.forEach(link=>link.addEventListener("click",()=>setActiveSection(link.dataset.nav)));

  /* Scroll reveal with stagger */
  if("IntersectionObserver"in window&&!reducedMotion.matches){
    root.classList.add("js-motion");
    document.querySelectorAll(".subscription-grid,.steps-grid,.community-links").forEach(group=>{
      [...group.children].forEach((item,index)=>{
        item.classList.add("reveal");item.style.setProperty("--reveal-delay",Math.min(index,5)*65+"ms");
      });
    });
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}
      });
    },{threshold:.08,rootMargin:"0px 0px -28px 0px"});
    document.querySelectorAll(".reveal").forEach(element=>revealObserver.observe(element));
  }

  /* Cursor-following light */
  const finePointer=window.matchMedia("(hover: hover) and (pointer: fine)");
  if(finePointer.matches&&!reducedMotion.matches){
    let pointerFrame=0;
    window.addEventListener("pointermove",event=>{
      if(event.pointerType==="touch")return;
      if(pointerFrame)cancelAnimationFrame(pointerFrame);
      pointerFrame=requestAnimationFrame(()=>{
        root.style.setProperty("--mouse-x",event.clientX+"px");
        root.style.setProperty("--mouse-y",event.clientY+"px");
        pointerFrame=0;
      });
    },{passive:true});
  }

  /* Magnetic primary CTA */
  if(finePointer.matches&&!reducedMotion.matches){
    document.querySelectorAll("[data-magnetic]").forEach(element=>{
      element.addEventListener("pointermove",event=>{
        const rect=element.getBoundingClientRect();
        const dx=event.clientX-rect.left-rect.width/2;const dy=event.clientY-rect.top-rect.height/2;
        element.style.transform="translate("+(dx*.045)+"px,"+(dy*.08)+"px)";
      });
      element.addEventListener("pointerleave",()=>{element.style.transform="";});
    });
  }

  /* Countdown to the next January 1 in the visitor's local time */
  const countdown=document.querySelector("#new-year-countdown");
  const countdownDate=document.querySelector("#countdown-date");
  const counterNodes=countdown?[...countdown.querySelectorAll("[data-countdown]")]:[];
  const labelNodes=countdown?[...countdown.querySelectorAll("[data-countdown-label]")]:[];
  const pad=(value,size=2)=>String(value).padStart(size,"0");
  function russianForm(value,forms){
    const lastTwo=value%100;
    const last=value%10;
    if(lastTwo>=11&&lastTwo<=14)return forms[2];
    if(last===1)return forms[0];
    if(last>=2&&last<=4)return forms[1];
    return forms[2];
  }
  function updateCountdown(){
    if(!counterNodes.length)return;
    const now=new Date();
    let target=new Date(now.getFullYear(),0,1,0,0,0,0);
    if(target<=now)target=new Date(now.getFullYear()+1,0,1,0,0,0,0);
    const year=target.getFullYear();
    const total=Math.max(0,target.getTime()-now.getTime());
    const days=Math.floor(total/86400000);
    const hours=Math.floor((total%86400000)/3600000);
    const minutes=Math.floor((total%3600000)/60000);
    const seconds=Math.floor((total%60000)/1000);
    const values={days:pad(days,3),hours:pad(hours),minutes:pad(minutes),seconds:pad(seconds)};
    const labels={
      days:russianForm(days,["день","дня","дней"]),
      hours:russianForm(hours,["час","часа","часов"]),
      minutes:russianForm(minutes,["минута","минуты","минут"]),
      seconds:russianForm(seconds,["секунда","секунды","секунд"])
    };
    counterNodes.forEach(node=>{
      const next=values[node.dataset.countdown];
      if(node.textContent!==next){
        node.textContent=next;node.classList.remove("is-ticking");void node.offsetWidth;node.classList.add("is-ticking");
      }
    });
    labelNodes.forEach(node=>{node.textContent=labels[node.dataset.countdownLabel];});
    if(countdownDate)countdownDate.textContent="До 1 января "+year;
  }
  updateCountdown();
  window.setInterval(updateCountdown,1000);
  const currentYear=document.querySelector("#current-year");if(currentYear)currentYear.textContent=String(new Date().getFullYear());

  /* Optional snowfall retained from the winter version */
  const snowCanvas=document.querySelector("#snow-canvas");
  const snowToggle=document.querySelector(".snow-toggle");
  const snowContext=snowCanvas?.getContext("2d",{alpha:true});
  let snowEnabled=true,snowFrame=0,snowWidth=0,snowHeight=0,snowLastFrame=0,flakes=[];
  try{snowEnabled=localStorage.getItem("aeryx-snow")!=="off";}catch{}
  function resizeSnow(){
    if(!snowCanvas||!snowContext)return;
    snowWidth=window.innerWidth;snowHeight=window.innerHeight;
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    snowCanvas.width=Math.round(snowWidth*dpr);snowCanvas.height=Math.round(snowHeight*dpr);
    snowCanvas.style.width=snowWidth+"px";snowCanvas.style.height=snowHeight+"px";snowContext.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(window.innerWidth<680?28:48,Math.max(12,Math.round(snowWidth*snowHeight/36000)));
    while(flakes.length<count)flakes.push({x:Math.random()*snowWidth,y:Math.random()*snowHeight,r:.5+Math.random()*1.3,v:.3+Math.random()*.7,o:.12+Math.random()*.3,p:Math.random()*6.28});
    flakes.length=Math.min(flakes.length,count);
  }
  function stopSnow(){
    if(snowFrame)cancelAnimationFrame(snowFrame);snowFrame=0;snowLastFrame=0;snowContext?.clearRect(0,0,snowWidth,snowHeight);
  }
  function drawSnow(time){
    if(!snowEnabled||reducedMotion.matches||document.hidden||!snowContext){stopSnow();return;}
    if(time-snowLastFrame<34){snowFrame=requestAnimationFrame(drawSnow);return;}
    const delta=snowLastFrame?Math.min((time-snowLastFrame)/16.67,2):1;
    snowLastFrame=time;snowContext.clearRect(0,0,snowWidth,snowHeight);
    flakes.forEach(f=>{
      f.y+=f.v*delta;f.x+=(Math.sin(time*.00045+f.p)*.35+.08)*delta;
      if(f.y>snowHeight+6){f.y=-7;f.x=Math.random()*snowWidth;}
      snowContext.beginPath();snowContext.arc(f.x,f.y,f.r,0,Math.PI*2);
      snowContext.fillStyle="rgba(226,235,255,"+f.o+")";snowContext.fill();
    });
    snowFrame=requestAnimationFrame(drawSnow);
  }
  function setSnowButton(){
    if(!snowToggle)return;
    snowToggle.setAttribute("aria-pressed",String(snowEnabled&&!reducedMotion.matches));
    snowToggle.setAttribute("aria-label",snowEnabled?"Выключить снег":"Включить снег");
    snowToggle.title=snowEnabled?"Снег включён":"Снег выключен";
    snowToggle.disabled=reducedMotion.matches||!snowContext;
  }
  function startSnow(){
    if(!snowContext||!snowEnabled||reducedMotion.matches||document.hidden){stopSnow();setSnowButton();return;}
    if(!snowWidth||!snowHeight)resizeSnow();if(!snowFrame)snowFrame=requestAnimationFrame(drawSnow);setSnowButton();
  }
  if(snowCanvas&&snowContext){
    resizeSnow();startSnow();window.addEventListener("resize",resizeSnow,{passive:true});
    document.addEventListener("visibilitychange",()=>document.hidden?stopSnow():startSnow());
    snowToggle?.addEventListener("click",()=>{
      snowEnabled=!snowEnabled;try{localStorage.setItem("aeryx-snow",snowEnabled?"on":"off");}catch{}
      snowEnabled?startSnow():(stopSnow(),setSnowButton());
    });
    reducedMotion.addEventListener?.("change",()=>reducedMotion.matches?stopSnow():startSnow());
  }
})();