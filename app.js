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
  const sections=["subscriptions","server","notice","community"].map(id=>document.getElementById(id)).filter(Boolean);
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

/* Browser-generated interactive server model (Sculta WASM + Three.js). */
(() => {
  "use strict";
  const viewport = document.getElementById("server-viewport");
  if (!viewport) return;

  const loading = document.getElementById("server-loading");
  const loadError = document.getElementById("server-load-error");
  const renderStatus = document.getElementById("server-render-status");
  const powerButton = document.getElementById("server-power-toggle");
  const powerState = document.getElementById("server-power-state");
  const powerAction = document.getElementById("server-power-action");
  const statusPill = document.getElementById("server-status-pill");
  const statusLabel = document.getElementById("server-status-label");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let three = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let modelRoot = null;
  let animationFrame = 0;
  let lastFrame = 0;
  let powerOn = true;
  let groups = {};
  let ledMeshes = [];
  let initialCamera = null;
  let initialTarget = null;
  let resizeObserver = null;

  const SCULTA_VERSION = "0.4.7";
  const WASM_URL = "https://cdn.jsdelivr.net/npm/sculta-3d@" + SCULTA_VERSION + "/wasm/sculta.wasm";
  const SCULTA_MODULE = "https://cdn.jsdelivr.net/npm/sculta-3d@" + SCULTA_VERSION + "/lib/edge.mjs";

  function modelScript() {
    const code = [
      'units("mm")',
      'def dark(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.075,0.085,0.115)',
      'def graphite(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.14,0.16,0.21)',
      'def steel(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.62,0.66,0.73)',
      'def black(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.035,0.045,0.065)',
      'def board(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.09,0.25,0.20)',
      'def pale(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.78,0.81,0.86)',
      'def green(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.35,0.88,0.59)',
      'def amber(sx,sy,sz,px,py,pz) = box(sx,sy,sz,at=(px,py,pz)) | color(0.95,0.67,0.28)',
      '',
      '# Outer chassis',
      'case_floor = dark(408,500,24,0,0,18)',
      'case_left = dark(18,492,690,-205,0,365)',
      '# Open right-side service frame: no solid wall behind the removable panel',
      'case_right_front_post = graphite(18,18,660,205,-235,365)',
      'case_right_rear_post = graphite(18,18,660,205,235,365)',
      'case_right_top_rail = graphite(18,480,18,205,0,700)',
      'case_right_bottom_rail = graphite(18,480,18,205,0,42)',
      'case_back = graphite(390,18,680,0,241,370)',
      'case_inner_floor = board(365,440,8,0,8,42)',
      'case_top_rail_left = steel(22,470,18,-184,5,704)',
      'case_top_rail_right = steel(22,470,18,184,5,704)',
      'case_front_left = graphite(22,25,690,-192,-251,365)',
      'case_front_right = graphite(22,25,690,192,-251,365)',
      'case_bottom_front = graphite(370,28,30,0,-248,55)',
      'case_rear_rail = steel(370,12,10,0,231,58)',
      'foot_1 = black(54,58,20,-158,-184,0)',
      'foot_2 = black(54,58,20,158,-184,0)',
      'foot_3 = black(54,58,20,-158,184,0)',
      'foot_4 = black(54,58,20,158,184,0)',
      'foot_pad_1 = steel(45,48,8,-158,-184,-13)',
      'foot_pad_2 = steel(45,48,8,158,-184,-13)',
      'foot_pad_3 = steel(45,48,8,-158,184,-13)',
      'foot_pad_4 = steel(45,48,8,158,184,-13)',
      '',
      '# Removable upper cover with cooling slots',
      'cover_shell = graphite(432,526,17,0,0,735)',
      'cover_front_lip = steel(432,8,7,0,-266,725)',
      'cover_latch_left = steel(18,26,8,-180,-245,718)',
      'cover_latch_right = steel(18,26,8,180,-245,718)',
      'cover_handle = black(92,12,7,0,205,726)',
      '# Side access panel',
      'sidepanel_shell = graphite(15,480,660,218,0,365)',
      'sidepanel_inner_rib = dark(5,435,610,228,0,365)',
      'sidepanel_handle = steel(7,70,20,230,-150,365)',
      '',
      '# Side ventilation on the removable panel',
    ];
    for (let i=0;i<18;i++) {
      const z=170+i*22;
      code.push('sidepanel_vent_'+(i+1)+' = black(4,5,12,230,110,'+z+')');
    }
    for (let i=0;i<12;i++) {
      const x=-150+i*27;
      code.push('cover_vent_'+(i+1)+' = black(7,62,3,'+x+',160,744)');
    }
    code.push(
      '',
      '# Four pull-out storage banks, each containing four drive caddies',
      'bank1_tray = dark(378,410,12,0,-8,158)',
      'bank2_tray = dark(378,410,12,0,-8,278)',
      'bank3_tray = dark(378,410,12,0,-8,398)',
      'bank4_tray = dark(378,410,12,0,-8,518)'
    );

    const rows=[158,278,398,518];
    const xs=[-139,-47,47,139];
    rows.forEach((z,row)=>{
      const bank=row+1;
      code.push(
        'bank'+bank+'_face = steel(390,17,96,0,-251,'+z+')',
        'bank'+bank+'_face_shadow = black(376,5,80,0,-262,'+z+')',
        'bank'+bank+'_rail_left = steel(7,390,10,-186,-13,'+(z-39)+')',
        'bank'+bank+'_rail_right = steel(7,390,10,186,-13,'+(z-39)+')',
        'bank'+bank+'_pull = graphite(34,5,9,0,-267,'+(z+34)+')'
      );
      xs.forEach((x,col)=>{
        const id='bank'+bank+'_drive'+(col+1);
        code.push(
          id+'_body = dark(82,350,68,'+x+',-52,'+z+')',
          id+'_front = graphite(82,18,72,'+x+',-244,'+z+')',
          id+'_trim = steel(78,3,5,'+x+',-255,'+(z+26)+')',
          id+'_handle = pale(26,5,9,'+(x-15)+',-257,'+(z+3)+')',
          id+'_label = steel(22,3,8,'+(x+13)+',-257,'+(z-21)+')',
          id+'_vent1 = black(5,3,23,'+(x-27)+',-257,'+(z-2)+')',
          id+'_vent2 = black(5,3,23,'+(x-19)+',-257,'+(z-2)+')',
          id+'_vent3 = black(5,3,23,'+(x-11)+',-257,'+(z-2)+')',
          'led_'+bank+'_'+(col+1)+' = green(6,4,6,'+(x+30)+',-260,'+(z-25)+')'
        );

        // Four banks have four separate hardware roles.
        const topZ=z+37;
        code.push(
          id+'_pcb = board(66,220,4,'+x+',-35,'+topZ+')',
          'led_power_'+bank+'_'+(col+1)+' = cyl(4.8,4,segs=18,axis=y,at=('+(x+26)+',-264,'+(z-25)+')) | color(0.35,0.88,0.59)',
          'led_activity_'+bank+'_'+(col+1)+' = cyl(3.2,4,segs=18,axis=y,at=('+(x+12)+',-264,'+(z-25)+')) | color(0.95,0.67,0.28)'
        );

        if(bank===1){
          // CPU compute sled: processor package, cooler and memory banks.
          code.push(
            id+'_cpu_socket = black(42,46,5,'+x+',-24,'+(topZ+5)+')',
            id+'_cpu_package = steel(30,32,6,'+x+',-24,'+(topZ+10)+')',
            id+'_cpu_top = pale(26,28,3,'+x+',-24,'+(topZ+14)+')',
            id+'_cpu_cooler_base = graphite(48,58,8,'+x+',-24,'+(topZ+20)+')',
            id+'_cpu_cooler_cap = steel(42,51,3,'+x+',-24,'+(topZ+25)+')',
            id+'_memory_spine = board(60,4,4,'+x+',76,'+(topZ+4)+')'
          );
          for(let ram=0;ram<4;ram++){
            const rx=x-24+ram*16;
            code.push(
              id+'_dimm_'+ram+' = board(8,68,3,'+rx+',72,'+(topZ+7)+')',
              id+'_dimm_chip_'+ram+' = black(6,10,4,'+rx+',53,'+(topZ+11)+')',
              id+'_dimm_chip_b_'+ram+' = black(6,10,4,'+rx+',88,'+(topZ+11)+')'
            );
          }
          for(let fin=0;fin<7;fin++){
            code.push(id+'_cpu_fin_'+fin+' = steel(3,49,9,'+(x-18+fin*6)+',-24,'+(topZ+31)+')');
          }
        }else if(bank===2){
          // GPU accelerator sled: full-length cards, GPU dies and VRAM.
          code.push(
            id+'_gpu_card = board(62,280,4,'+x+',-22,'+(topZ+4)+')',
            id+'_gpu_die = black(31,36,7,'+x+',-18,'+(topZ+9)+')',
            id+'_gpu_spreader = steel(38,43,5,'+x+',-18,'+(topZ+15)+')',
            id+'_gpu_power = graphite(48,18,8,'+x+',112,'+(topZ+9)+')',
            id+'_gpu_edge = pale(54,5,4,'+x+',-158,'+(topZ+6)+')'
          );
          for(let chip=0;chip<8;chip++){
            const side=chip%2===0?-1:1;
            const y=-86+Math.floor(chip/2)*45;
            code.push(
              id+'_vram_'+chip+' = black(10,18,5,'+(x+side*22)+','+y+','+(topZ+9)+')',
              id+'_vram_contact_'+chip+' = steel(8,3,2,'+(x+side*22)+','+(y+11)+','+(topZ+10)+')'
            );
          }
          for(let fin=0;fin<7;fin++){
            code.push(id+'_gpu_fin_'+fin+' = pale(4,164,9,'+(x-25+fin*8)+',-15,'+(topZ+24)+')');
          }
          code.push(
            id+'_gpu_aux_chip = black(14,18,5,'+(x-20)+',104,'+(topZ+9)+')',
            id+'_gpu_aux_chip2 = black(14,18,5,'+(x+20)+',104,'+(topZ+9)+')'
          );
        }else if(bank===3){
          // HDD storage sled: platters, spindle hubs, actuator arms and logic board.
          code.push(
            id+'_hdd_base = dark(62,230,8,'+x+',-12,'+(topZ+4)+')',
            id+'_hdd_logic = board(54,54,4,'+x+',96,'+(topZ+8)+')',
            id+'_hdd_controller = black(19,22,6,'+x+',94,'+(topZ+13)+')',
            id+'_hdd_cache = black(12,14,5,'+(x-19)+',77,'+(topZ+12)+')'
          );
          for(let disk=0;disk<2;disk++){
            const y=-68+disk*76;
            code.push(
              id+'_platter_'+disk+' = cyl(25,3,segs=40,axis=z,at=('+x+','+y+','+(topZ+10)+')) | color(0.72,0.76,0.83)',
              id+'_spindle_'+disk+' = cyl(8,5,segs=24,axis=z,at=('+x+','+y+','+(topZ+14)+')) | color(0.22,0.26,0.34)',
              id+'_actuator_'+disk+' = steel(4,62,3,'+(x+15)+','+(y-20)+','+(topZ+15)+')',
              id+'_actuator_tip_'+disk+' = pale(8,8,4,'+(x+15)+','+(y+10)+','+(topZ+17)+')'
            );
          }
          code.push(
            id+'_hdd_connector = steel(48,10,7,'+x+',-139,'+(topZ+8)+')',
            id+'_hdd_power = black(20,12,8,'+(x-15)+',-139,'+(topZ+12)+')'
          );
        }else{
          // Network / I/O sled: NIC controller, optical transceivers and RAID cache.
          code.push(
            id+'_nic_board = board(62,265,4,'+x+',-18,'+(topZ+4)+')',
            id+'_nic_controller = black(28,30,7,'+x+',-2,'+(topZ+10)+')',
            id+'_nic_heatsink = pale(34,40,9,'+x+',-2,'+(topZ+18)+')',
            id+'_raid_controller = black(20,24,6,'+(x-18)+',86,'+(topZ+10)+')',
            id+'_raid_cache = steel(18,20,5,'+(x+18)+',86,'+(topZ+10)+')',
            id+'_nic_edge = pale(56,5,4,'+x+',-153,'+(topZ+7)+')'
          );
          for(let port=0;port<4;port++){
            const y=-98+port*42;
            code.push(
              id+'_sfp_cage_'+port+' = steel(28,18,15,'+x+','+y+','+(topZ+12)+')',
              id+'_sfp_dark_'+port+' = black(22,12,10,'+x+','+y+','+(topZ+15)+')',
              id+'_sfp_led_'+port+' = green(4,4,4,'+(x+20)+','+y+','+(topZ+19)+')'
            );
          }
          for(let fin=0;fin<5;fin++){
            code.push(id+'_nic_fin_'+fin+' = steel(3,46,9,'+(x-14+fin*7)+',-3,'+(topZ+25)+')');
          }
          code.push(
            id+'_battery = cyl(8,20,segs=20,axis=y,at=('+(x-20)+',130,'+(topZ+10)+')) | color(0.7,0.72,0.76)',
            id+'_clock_chip = black(13,13,5,'+(x+20)+',130,'+(topZ+10)+')'
          );
        }
      });
    });

    code.push(
      '',
      '# Front control strip and I/O connectors',
      'io_strip = steel(385,14,49,0,-255,640)',
      'io_screen = black(60,4,18,-120,-265,641)',
      'io_power_key = graphite(18,5,18,-165,-265,641)',
      'io_usb_1 = black(20,5,11,-52,-265,641)',
      'io_usb_2 = black(20,5,11,-22,-265,641)',
      'io_usb_3 = black(20,5,11,8,-265,641)',
      'io_usb_4 = black(20,5,11,38,-265,641)',
      'led_power = green(7,4,7,166,-264,642)',
      'io_label = pale(52,3,5,115,-264,626)',
      '',
      '# Lower intake grille',
      'intake_frame = black(366,8,62,0,-255,91)'
    );
    for(let i=0;i<20;i++){
      const x=-164+i*17.25;
      code.push('intake_slot_'+(i+1)+' = steel(6,3,43,'+x+',-261,91)');
    }

    code.push(
      '',
      '# Internal motherboard and components, exposed when the top panel is lifted',
      'mainboard = board(334,420,9,0,32,120)',
      'mainboard_edge = steel(340,7,5,0,32,128)',
      'controller_chip = black(50,50,12,0,20,135)',
      'controller_label = steel(30,18,2,0,20,142)',
      'cpu1_socket = black(94,94,8,-78,105,143)',
      'cpu2_socket = black(94,94,8,78,105,143)',
      'cpu1 = steel(68,68,12,-78,105,153)',
      'cpu2 = steel(68,68,12,78,105,153)',
      'cpu1_heatsink = pale(94,92,35,-78,105,178)',
      'cpu2_heatsink = pale(94,92,35,78,105,178)',
      'cpu1_heatsink_top = steel(90,88,4,-78,105,198)',
      'cpu2_heatsink_top = steel(90,88,4,78,105,198)',
      'psu_body = dark(92,152,90,142,144,195)',
      'psu_face = steel(94,10,84,142,65,195)',
      'psu_grille = black(58,3,48,142,58,195)',
      'riser_card = board(10,250,104,-155,70,188)',
      'network_card = steel(12,190,45,158,20,160)',
      'network_port = black(8,24,24,167,-62,165)'
    );
    for(let i=0;i<6;i++){
      const y=-65+i*42;
      code.push(
        'ram_'+(i+1)+'_board = board(17,30,90,'+(-150+i*60)+','+y+',185)',
        'ram_'+(i+1)+'_top = steel(18,26,7,'+(-150+i*60)+','+y+',232)'
      );
    }
        code.push(
      'board_status_led = green(6,4,6,-145,205,140)',
      'board_diag_chip = black(34,34,7,130,-120,140)',
      'board_diag_label = steel(20,20,2,130,-120,145)'
    );

    return code.join("\n");
  }

  function setStatus(on) {
    powerOn = on;
    powerButton?.setAttribute("aria-pressed", String(on));
    if (powerState) powerState.textContent = on ? "Включено" : "Выключено";
    if (powerAction) powerAction.textContent = on ? "Выключить" : "Включить";
    if (statusPill) statusPill.dataset.power = on ? "on" : "off";
    if (statusLabel) statusLabel.textContent = on ? "Система активна" : "Питание отключено";
    ledMeshes.forEach(mesh => {
      const isActivity = mesh.name.toLowerCase().startsWith("led_activity_");
      const activeColor = isActivity ? 0xffb45f : 0x55df99;
      const activeGlow = isActivity ? 0xe58a32 : 0x35cc82;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach(material => {
        material.color?.set(on ? activeColor : 0x29352f);
        material.emissive?.set(on ? activeGlow : 0x000000);
        material.emissiveIntensity = on ? 1.35 : 0;
      });
    });
  }

  function setGroupButton(key, open) {
    const button = document.querySelector('[data-server-bay="' + key + '"]');
    if (!button) return;
    button.setAttribute("aria-pressed", String(open));
    const arrow = button.querySelector(".server-control-arrow");
    if (arrow) arrow.textContent = open ? "↙" : "↗";
  }

  function toggleBank(key) {
    const group = groups[key];
    if (!group) return;
    const open = !group.userData.open;
    group.userData.open = open;
    group.userData.targetPosition.z = open ? 0.42 : 0;
    setGroupButton(key, open);
  }

  function toggleCover() {
    const group=groups.cover;
    if(!group)return;
    const open=!group.userData.open;
    group.userData.open=open;
    group.userData.targetPosition.y=open?0.18:0;
    const button=document.getElementById("server-cover-toggle");
    button?.setAttribute("aria-pressed",String(open));
    const label=document.getElementById("server-cover-label");
    if(label)label.textContent=open?"Вернуть крышку":"Снять панель";
  }

  function toggleSide() {
    const group=groups.sidepanel;
    if(!group)return;
    const open=!group.userData.open;
    group.userData.open=open;
    group.userData.targetPosition.x=open?0.22:0;
    const button=document.getElementById("server-side-toggle");
    button?.setAttribute("aria-pressed",String(open));
    const label=document.getElementById("server-side-label");
    if(label)label.textContent=open?"Установить панель":"Открыть доступ";
  }

  async function loadModel() {
    if(animationFrame)cancelAnimationFrame(animationFrame);
    if(renderer){renderer.dispose();renderer.domElement.remove();renderer=null;}
    if(resizeObserver){resizeObserver.disconnect();resizeObserver=null;}
    if(loading)loading.hidden=false;
    if(loadError)loadError.hidden=true;
    if(renderStatus)renderStatus.textContent="Генерация геометрии…";
    groups={};ledMeshes=[];
    try {
      const [THREE, orbitModule, loaderModule, scultaModule] = await Promise.all([
        import("three"),
        import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js"),
        import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js"),
        import(SCULTA_MODULE)
      ]);
      three=THREE;
      const {OrbitControls}=orbitModule;
      const {GLTFLoader}=loaderModule;
      if(renderStatus)renderStatus.textContent="Sculta · строим корпус";
      const wasmResponse=await fetch(WASM_URL,{mode:"cors",cache:"force-cache"});
      if(!wasmResponse.ok)throw new Error("Sculta WASM: HTTP "+wasmResponse.status);
      const engine=await scultaModule.loadSculta(wasmResponse);
      const session=engine.createSession();
      let glbBytes;
      try {
        session.setUnit("mm");
        const observation=session.eval(modelScript(),{strict:true});
        if(observation && observation.error)throw new Error(observation.error);
        glbBytes=session.exportSceneBytes();
      } finally {
        session.free();
      }
      if(renderStatus)renderStatus.textContent="Загружаем 3D-сцену";
      const buffer=glbBytes.buffer.slice(glbBytes.byteOffset,glbBytes.byteOffset+glbBytes.byteLength);
      const gltf=await new GLTFLoader().parseAsync(buffer,"");
      if(scene)scene.clear();
      scene=new THREE.Scene();
      scene.background=new THREE.Color(0x0d111a);
      scene.fog=new THREE.Fog(0x0d111a,1.5,3.3);

      camera=new THREE.PerspectiveCamera(38,1,0.001,20);
      camera.position.set(0.89,0.69,1.12);
      camera.lookAt(0,0.35,0);

      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.25;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      viewport.appendChild(renderer.domElement);

      const hemi=new THREE.HemisphereLight(0xc9d7ff,0x293044,2.1);
      scene.add(hemi);
      const key=new THREE.DirectionalLight(0xf2f1ff,3.0);
      key.position.set(0.65,1.05,0.76);
      key.castShadow=true;
      key.shadow.mapSize.set(1024,1024);
      scene.add(key);
      const fill=new THREE.DirectionalLight(0x8dbfe6,1.5);
      fill.position.set(-0.85,0.48,-0.42);
      scene.add(fill);
      const rim=new THREE.PointLight(0x9888ff,0.95,1.6);
      rim.position.set(-0.38,0.52,0.38);
      scene.add(rim);

      const grid=new THREE.GridHelper(1.4,28,0x3d4760,0x222b3c);
      grid.position.y=-2;
      if(Array.isArray(grid.material)){grid.material.forEach(m=>{m.transparent=true;m.opacity=.33;});}
      else{grid.material.transparent=true;grid.material.opacity=.33;}
      scene.add(grid);

      modelRoot=gltf.scene;
      modelRoot.traverse(node=>{
        if(node.isMesh){
          node.castShadow=true;
          node.receiveShadow=true;
          node.userData.originalMaterial=node.material;
        }
      });
      scene.add(modelRoot);
      modelRoot.updateMatrixWorld(true);

      function makeMotionGroup(key,prefix,pivot=null){
        const nodes=[];
        modelRoot.traverse(node=>{
          if(node.isMesh && node.name.toLowerCase().startsWith(prefix))nodes.push(node);
        });
        if(!nodes.length)return null;
        const group=new THREE.Group();
        group.name=key+"_motion";
        if(pivot)group.position.copy(pivot);
        modelRoot.add(group);
        nodes.forEach(node=>group.attach(node));
        group.userData.open=false;
        group.userData.targetPosition=group.position.clone();
        return group;
      }
      for(let i=1;i<=4;i++)groups["bank"+i]=makeMotionGroup("bank"+i,"bank"+i+"_");
      groups.cover=makeMotionGroup("cover","cover_");
      groups.sidepanel=makeMotionGroup("sidepanel","sidepanel_");
      modelRoot.traverse(node=>{
        if(!node.isMesh)return;
        const name=node.name.toLowerCase();
        if(name.startsWith("led_")||name==="board_status_led")ledMeshes.push(node);
        const prefixes=["bank1_","bank2_","bank3_","bank4_"];
        const bank=prefixes.find(p=>name.startsWith(p));
        if(bank)node.userData.control=bank.slice(0,-1);
        if(name.startsWith("cover_"))node.userData.control="cover";
        if(name.startsWith("sidepanel_"))node.userData.control="sidepanel";
      });
      setStatus(powerOn);

      controls=new OrbitControls(camera,renderer.domElement);
      controls.enableDamping=true;
      controls.dampingFactor=.065;
      controls.enablePan=true;
      controls.minDistance=0.62;
      controls.maxDistance=1.9;
      controls.maxPolarAngle=Math.PI*.49;
      controls.target.set(0,0.35,0);
      controls.update();
      initialCamera=camera.position.clone();
      initialTarget=controls.target.clone();

      function resize(){
        if(!renderer||!camera)return;
        const rect=viewport.getBoundingClientRect();
        const width=Math.max(1,rect.width);
        const height=Math.max(1,rect.height);
        renderer.setSize(width,height,false);
        camera.aspect=width/height;
        camera.updateProjectionMatrix();
      }
      resizeObserver=new ResizeObserver(resize);
      resizeObserver.observe(viewport);
      resize();

      const raycaster=new THREE.Raycaster();
      const pointer=new THREE.Vector2();
      let pointerDown=null;
      renderer.domElement.addEventListener("pointerdown",event=>{pointerDown={x:event.clientX,y:event.clientY};});
      renderer.domElement.addEventListener("pointerup",event=>{
        if(!pointerDown||Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y)>5){pointerDown=null;return;}
        const rect=renderer.domElement.getBoundingClientRect();
        pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
        pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
        raycaster.setFromCamera(pointer,camera);
        const hit=raycaster.intersectObject(modelRoot,true)[0];
        pointerDown=null;
        if(!hit)return;
        const action=hit.object.userData.control;
        if(action?.startsWith("bank"))toggleBank(action);
        else if(action==="cover")toggleCover();
        else if(action==="sidepanel")toggleSide();
      });

      if(loading)loading.hidden=true;
      if(renderStatus)renderStatus.textContent="Sculta WASM · модель готова";
      lastFrame=0;
      const tick=time=>{
        animationFrame=requestAnimationFrame(tick);
        const delta=lastFrame?Math.min((time-lastFrame)/1000,.05):0;
        lastFrame=time;
        const settle = reducedMotion.matches ? 1 : 1 - Math.exp(-13 * delta);
        Object.values(groups).forEach(group=>{
          const target=group.userData.targetPosition;
          if(!target)return;
          group.position.lerp(target,settle);
          if(group.position.distanceToSquared(target)<0.0000001)group.position.copy(target);
        });
        controls.update();
        renderer.render(scene,camera);
      };
      animationFrame=requestAnimationFrame(tick);
    } catch(error) {
      console.error("Aeryx 3D server model:",error);
      if(loading)loading.hidden=true;
      if(loadError)loadError.hidden=false;
      if(renderStatus)renderStatus.textContent="Не удалось загрузить модель";
    }
  }

  powerButton?.addEventListener("click",()=>setStatus(!powerOn));
  document.querySelectorAll("[data-server-bay]").forEach(button=>{
    button.addEventListener("click",()=>toggleBank(button.dataset.serverBay));
  });
  document.getElementById("server-cover-toggle")?.addEventListener("click",toggleCover);
  document.getElementById("server-side-toggle")?.addEventListener("click",toggleSide);
  document.getElementById("server-reset-view")?.addEventListener("click",()=>{
    if(!camera||!controls||!initialCamera)return;
    camera.position.copy(initialCamera);
    controls.target.copy(initialTarget);
    controls.update();
  });
  document.getElementById("server-retry")?.addEventListener("click",loadModel);
  loadModel();
})();
