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
  const loadErrorMessage = document.querySelector("#server-load-error span");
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
      'def dark(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("chassis_dark",color=(0.075,0.085,0.11),metallic=0.38,roughness=0.43)',
      'def graphite(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("graphite_trim",color=(0.17,0.19,0.24),metallic=0.54,roughness=0.36)',
      'def metal(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("brushed_steel",color=(0.64,0.68,0.74),metallic=0.72,roughness=0.29)',
      'def white(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("warm_silver",color=(0.84,0.87,0.91),metallic=0.32,roughness=0.36)',
      'def black(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("recess_black",color=(0.025,0.032,0.046),metallic=0.12,roughness=0.38)',
      'def pcb(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | mat("pcb_green",color=(0.075,0.29,0.19),metallic=0.04,roughness=0.72)',
      'def green(a,b,c,x,y,z) = box(a,b,c,at=(x,y,z)) | color(0.20,0.88,0.52)',
      '',
      '# CABINET AND FOUR FLOOR-LEVEL LEGS',
      'cabinet_floor = dark(790,660,24,0,0,112)',
      'cabinet_left = dark(26,660,2032,-397,0,1140)',
      'cabinet_right = dark(26,660,2032,397,0,1140)',
      'cabinet_back = dark(790,24,2032,0,330,1140)',
      'cabinet_roof = dark(820,690,62,0,0,2186)',
      'front_post_left = metal(24,28,1924,-380,-335,1088)',
      'front_post_right = metal(24,28,1924,380,-335,1088)',
      'rear_post_left = dark(26,26,1920,-380,315,1140)',
      'rear_post_right = dark(26,26,1920,380,315,1140)',
      'foot_fl = cyl(34,100,segs=8,axis=z,at=(-330,-270,50)) | color(0.22,0.24,0.29)',
      'foot_fr = cyl(34,100,segs=8,axis=z,at=(330,-270,50)) | color(0.22,0.24,0.29)',
      'foot_rl = cyl(34,100,segs=8,axis=z,at=(-330,270,50)) | color(0.22,0.24,0.29)',
      'foot_rr = cyl(34,100,segs=8,axis=z,at=(330,270,50)) | color(0.22,0.24,0.29)',
      'foot_pad_fl = white(58,58,8,-330,-270,4)',
      'foot_pad_fr = white(58,58,8,330,-270,4)',
      'foot_pad_rl = white(58,58,8,-330,270,4)',
      'foot_pad_rr = white(58,58,8,330,270,4)',
      '',
      '# TWO SIDE VENTILATION SECTIONS ON EACH SIDE',
      'vent_left_upper = black(5,220,250,-411,0,1530)',
      'vent_left_lower = black(5,220,250,-411,0,690)',
      'vent_right_upper = black(5,220,250,411,0,1530)',
      'vent_right_lower = black(5,220,250,411,0,690)',
      '',
      '# TWO TOP GRILLES',
      'roof_grille_left = black(238,190,5,-205,24,2219.5)',
      'roof_grille_right = black(238,190,5,205,24,2219.5)',
      '',
      '# WHITE TOP FRONT PANEL AND FOUR DARK WINDOWS',
      'top_front_panel = white(770,18,112,0,-352,1980)'
    ];
    for(let side of [-1,1]){
      const sideName=side<0?"left":"right";
      for(let section=0;section<2;section++){
        const z=section===0?690:1530;
        for(let slot=0;slot<15;slot++){
          const y=-94+slot*13;
          code.push('side_vent_slit_'+sideName+'_'+section+'_'+slot+' = metal(4,7,196,'+(side*414)+','+y+','+z+')');
        }
      }
    }
    for(let i=0;i<13;i++){
      const y=-62+i*14.5;
      code.push(
        'roof_grille_left_slit_'+i+' = metal(220,4,5,-205,'+y+',2224.5)',
        'roof_grille_right_slit_'+i+' = metal(220,4,5,205,'+y+',2224.5)'
      );
    }
    for(let row=0;row<5;row++){
      for(let col=0;col<30;col++){
        const x=-345+col*15.3;
        const z=1950+row*13;
        code.push('top_panel_perforation_'+row+'_'+col+' = black(3,3,3,'+x+',-362.5,'+z+')');
      }
    }
    for(let i=0;i<4;i++){
      const x=180+i*55;
      code.push('top_panel_window_'+i+' = black(48,4,38,'+x+',-364,1980)');
    }

    const serverZ=[370,600,830,1060,1290,1520,1750];
    const types=["compute","gpu","storage","network","storage","gpu","compute"];
    const columns=[-252,-84,84,252];
    const rowOffsets=[-47,47];

    for(let n=1;n<=7;n++){
      const z=serverZ[n-1];
      const id="server"+n;
      const type=types[n-1];
      const isOpen=n===4;
      code.push(
        '',
        '# '+id,
        'rack_rail_left_'+n+' = metal(10,560,12,-365,0,'+(z-78)+')',
        'rack_rail_right_'+n+' = metal(10,560,12,365,0,'+(z-78)+')',
        id+'_base = dark(710,590,12,0,-2,'+(z-100)+')',
        id+'_left_wall = dark(14,590,190,-348,-2,'+z+')',
        id+'_right_wall = dark(14,590,190,348,-2,'+z+')',
        id+'_rear_wall = dark(690,14,190,0,292,'+z+')',
        id+'_front_bezel = metal(710,18,206,0,-302,'+z+')',
        id+'_front_inner = dark(680,5,184,0,-314,'+z+')',
        id+'_left_ear = metal(42,16,92,-374,-309,'+z+')',
        id+'_right_ear = metal(42,16,92,374,-309,'+z+')',
        id+'_left_ear_screw = black(12,4,12,-374,-319,'+z+')',
        id+'_right_ear_screw = black(12,4,12,374,-319,'+z+')'
      );
      if(!isOpen){
        code.push(id+'_top_cover = dark(690,560,12,0,0,'+(z+98)+')');
        for(let v=0;v<14;v++){
          code.push(id+'_top_vent_'+v+' = black(5,55,3,'+(-300+v*45)+',-175,'+(z+105)+')');
        }
      }else{
        // The lifted panel stays parallel to the chassis and rests on two rear stays.
        code.push(
          id+'_open_rim_left = metal(10,555,8,-338,0,'+(z+94)+')',
          id+'_open_rim_right = metal(10,555,8,338,0,'+(z+94)+')',
          id+'_open_rim_rear = metal(670,10,8,0,284,'+(z+94)+')',
          id+'_raised_cover = dark(690,560,12,0,0,'+(z+220)+')',
          id+'_cover_stay_left = metal(8,12,126,-300,255,'+(z+155)+')',
          id+'_cover_stay_right = metal(8,12,126,300,255,'+(z+155)+')'
        );
        for(let group=0;group<5;group++){
          for(let slit=0;slit<3;slit++){
            const x=-250+group*125;
            const y=-220+slit*10;
            code.push(id+'_raised_cover_vent_'+group+'_'+slit+' = black(48,4,3,'+x+','+y+','+(z+226)+')');
          }
        }
      }

      // Identical 2 x 4 face grid, handles, locks and two LEDs in each bay.
      for(let row=0;row<2;row++){
        for(let col=0;col<4;col++){
          const x=columns[col];
          const bz=z+rowOffsets[row];
          const bay=id+'_bay_'+row+'_'+col;
          code.push(
            bay+'_frame = metal(150,7,78,'+x+',-318,'+bz+')',
            bay+'_recess = black(140,4,68,'+x+',-324,'+bz+')',
            bay+'_caddy = dark(132,5,60,'+x+',-328,'+bz+')',
            bay+'_handle = white(42,5,8,'+x+',-333,'+(bz+17)+')',
            bay+'_grip = black(24,2,4,'+x+',-336,'+(bz+17)+')',
            bay+'_lock = metal(9,4,12,'+(x+55)+',-334,'+(bz-16)+')',
            id+'_led_power_'+row+'_'+col+' = cyl(5,4,segs=18,axis=y,at=('+(x-59)+',-332.5,'+(bz-16)+')) | color(0.20,0.88,0.52)',
            id+'_led_activity_'+row+'_'+col+' = cyl(3.5,4,segs=18,axis=y,at=('+(x-45)+',-332.5,'+(bz-16)+')) | color(1.0,0.58,0.20)'
          );
        }
      }

      // Reference interior: PCB, twin rear power blocks, heatsinks,
      // four vertical modules, controller chip and rear white I/O plate.
      code.push(
        id+'_pcb = pcb(650,500,6,0,0,'+(z-88)+')',
        id+'_pcb_standoff_fl = metal(10,10,8,-285,-210,'+(z-91)+')',
        id+'_pcb_standoff_fr = metal(10,10,8,285,-210,'+(z-91)+')',
        id+'_pcb_standoff_rl = metal(10,10,8,-285,210,'+(z-91)+')',
        id+'_pcb_standoff_rr = metal(10,10,8,285,210,'+(z-91)+')',
        id+'_rear_white_plate = white(550,14,132,0,278,'+(z-19)+')',
        id+'_rear_plate_dark_io = black(500,3,70,0,270.5,'+(z-12)+')',
        id+'_psu_left = white(126,142,82,-232,153,'+(z-45)+')',
        id+'_psu_right = white(126,142,82,232,153,'+(z-45)+')',
        id+'_psu_grille_left = graphite(90,5,52,-232,80.5,'+(z-45)+')',
        id+'_psu_grille_right = graphite(90,5,52,232,80.5,'+(z-45)+')',
        id+'_controller_chip = black(58,58,12,145,-45,'+(z-77)+')',
        id+'_controller_cap = metal(42,42,3,145,-45,'+(z-69.5)+')'
      );
      for(let m=0;m<4;m++){
        const x=-220+m*58;
        code.push(
          id+'_vertical_module_'+m+' = pcb(20,72,78,'+x+',42,'+(z-46)+')',
          id+'_vertical_module_edge_'+m+' = metal(22,5,72,'+x+',5,'+(z-45)+')',
          id+'_vertical_module_chip_a_'+m+' = black(12,8,8,'+x+',2,'+(z-60)+')',
          id+'_vertical_module_chip_b_'+m+' = black(12,8,8,'+x+',2,'+(z-30)+')'
        );
      }
      for(let h=0;h<2;h++){
        const x=h===0?-72:72;
        code.push(
          id+'_cpu_package_'+h+' = black(56,56,12,'+x+',-68,'+(z-77)+')',
          id+'_cpu_cap_'+h+' = metal(48,48,5,'+x+',-68,'+(z-68.5)+')',
          id+'_heatsink_base_'+h+' = white(92,92,8,'+x+',-68,'+(z-62)+')'
        );
        for(let fin=0;fin<9;fin++){
          const y=-108+fin*10;
          code.push(id+'_heatsink_fin_'+h+'_'+fin+' = metal(78,3,30,'+x+','+y+','+(z-43)+')');
        }
      }

      // Different payloads make compute, GPU, HDD and network servers visibly distinct.
      if(type==="compute"){
        code.push(
          id+'_extra_cpu_socket = black(78,78,8,210,15,'+(z-80)+')',
          id+'_extra_cpu = metal(60,60,10,210,15,'+(z-71)+')',
          id+'_extra_cpu_lid = white(54,54,3,210,15,'+(z-64.5)+')'
        );
        for(let ram=0;ram<4;ram++){
          const x=155+ram*28;
          code.push(
            id+'_compute_ram_'+ram+' = pcb(18,92,58,'+x+',120,'+(z-56)+')',
            id+'_compute_ram_cap_'+ram+' = metal(18,80,4,'+x+',120,'+(z-25)+')'
          );
        }
      }else if(type==="gpu"){
        for(let card=0;card<2;card++){
          const x=card===0?-220:220;
          code.push(
            id+'_gpu_card_'+card+' = pcb(6,260,130,'+x+',-20,'+(z-20)+')',
            id+'_gpu_die_'+card+' = black(5,58,62,'+(x+5)+',-12,'+(z-12)+')',
            id+'_gpu_spreader_'+card+' = metal(8,72,72,'+(x+8)+',-12,'+(z-4)+')',
            id+'_gpu_edge_'+card+' = white(12,105,8,'+x+',-155,'+(z-82)+')'
          );
          for(let v=0;v<6;v++){
            code.push(id+'_gpu_vram_'+card+'_'+v+' = black(5,18,22,'+(x+7)+','+(-68+Math.floor(v/3)*40)+','+(z-12+(v%3)*26)+')');
          }
        }
      }else if(type==="storage"){
        for(let d=0;d<3;d++){
          const x=-210+d*210;
          code.push(
            id+'_storage_base_'+d+' = dark(170,150,8,'+x+',-150,'+(z-78)+')',
            id+'_storage_platter_'+d+' = cyl(46,4,segs=40,axis=z,at=('+x+',-150,'+(z-72)+')) | color(0.72,0.76,0.83)',
            id+'_storage_spindle_'+d+' = cyl(12,7,segs=24,axis=z,at=('+x+',-150,'+(z-66.5)+')) | color(0.23,0.27,0.34)',
            id+'_storage_arm_'+d+' = metal(5,75,4,'+(x+18)+',-184,'+(z-68)+')'
          );
        }
      }else{
        code.push(
          id+'_nic_board = pcb(6,245,130,220,-45,'+(z-20)+')',
          id+'_nic_controller = black(5,52,52,224,-25,'+(z-16)+')',
          id+'_nic_heatsink = white(8,66,66,230,-25,'+(z-6)+')',
          id+'_raid_card = pcb(80,100,6,110,115,'+(z-82)+')',
          id+'_raid_cache = black(44,34,8,110,115,'+(z-75)+')'
        );
        for(let port=0;port<4;port++){
          const x=-180+port*120;
          code.push(
            id+'_sfp_port_'+port+' = metal(28,22,28,'+x+',266,'+(z-36)+')',
            id+'_sfp_inner_'+port+' = black(20,4,16,'+x+',254,'+(z-36)+')'
          );
        }
      }
      code.push(
        id+'_rear_cable_guide = graphite(620,16,16,0,252,'+(z+76)+')',
        id+'_side_guide_left = metal(10,520,10,-355,0,'+(z-89)+')',
        id+'_side_guide_right = metal(10,520,10,355,0,'+(z-89)+')',
        id+'_front_status_bar = black(180,4,12,0,-337,'+(z+91)+')',
        id+'_led_power_status = green(10,4,8,0,-337,'+(z+91)+')'
      );
    }

    code.push(
      '',
      '# Bottom row of vertical silver utility modules and dark cooling ribs',
      'bottom_module_back = dark(740,130,12,0,-230,150)',
      'bottom_dark_rib_1 = black(740,8,18,0,-306,88)',
      'bottom_dark_rib_2 = black(740,8,18,0,-306,62)',
      'bottom_dark_rib_3 = black(740,8,18,0,-306,36)'
    );
    for(let i=0;i<8;i++){
      const x=-315+i*90;
      code.push(
        'bottom_silver_module_'+i+' = metal(66,90,132,'+x+',-270,174)',
        'bottom_module_face_'+i+' = graphite(56,5,112,'+x+',-317.5,174)',
        'bottom_module_top_'+i+' = white(44,5,8,'+x+',-322,222)',
        'bottom_module_led_'+i+' = green(6,4,6,'+(x+19)+',-321.5,140)'
      );
    }
    return code.join("\n");
  }  // Procedural server-room ambience. Audio is created only after a user gesture.
  let audioContext = null;
  let audioMaster = null;
  let audioNoiseSource = null;
  let audioOscillators = [];
  let audioStarted = false;
  let audioStopTimer = 0;

  function startAudioGraph() {
    if (!audioContext || audioStarted) return;
    const bufferSize = Math.max(1, Math.floor(audioContext.sampleRate * 2));
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i=0;i<bufferSize;i++) {
      const white = Math.random()*2-1;
      brown = (brown + 0.018*white) / 1.018;
      data[i] = brown * 3.5;
    }
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const lowPass = audioContext.createBiquadFilter();
    lowPass.type = "lowpass";
    lowPass.frequency.value = 210;
    lowPass.Q.value = 0.55;
    const highPass = audioContext.createBiquadFilter();
    highPass.type = "highpass";
    highPass.frequency.value = 38;
    const noiseGain = audioContext.createGain();
    noiseGain.gain.value = 0.22;
    noise.connect(lowPass);
    lowPass.connect(highPass);
    highPass.connect(noiseGain);
    noiseGain.connect(audioMaster);
    noise.start();
    audioNoiseSource = noise;

    [[54,0.10],[91,0.035]].forEach(([frequency,volume])=>{
      const oscillator = audioContext.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const gain = audioContext.createGain();
      gain.gain.value = volume;
      oscillator.connect(gain);
      gain.connect(audioMaster);
      oscillator.start();
      audioOscillators.push(oscillator);
    });
    audioStarted = true;
  }

  function ensureAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      if (!audioContext) {
        audioContext = new AudioCtor();
        audioMaster = audioContext.createGain();
        audioMaster.gain.value = 0;
        audioMaster.connect(audioContext.destination);
      }
      if (audioContext.state === "suspended") audioContext.resume().catch(()=>{});
      startAudioGraph();
      if (powerOn) setPowerAudio(true);
    } catch (error) {
      console.warn("Aeryx server audio unavailable:", error);
    }
  }

  function setPowerAudio(on) {
    if (!audioContext || !audioMaster) return;
    if (audioContext.state === "suspended") audioContext.resume().catch(()=>{});
    if (on && !audioStarted) startAudioGraph();
    const now = audioContext.currentTime;
    const gain = audioMaster.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.setTargetAtTime(on ? 0.24 : 0, now, on ? 1.35 : 0.65);
    if (audioStopTimer) window.clearTimeout(audioStopTimer);
    if (!on) {
      audioStopTimer = window.setTimeout(() => {
        if (powerOn || !audioStarted) return;
        try { audioNoiseSource?.stop(); } catch {}
        audioOscillators.forEach(oscillator=>{try{oscillator.stop();}catch{}});
        audioNoiseSource = null;
        audioOscillators = [];
        audioStarted = false;
      }, 2600);
    }
  }

  document.addEventListener("pointerdown", ensureAudio, {once:true,capture:true});
  document.addEventListener("keydown", ensureAudio, {once:true,capture:true});

  function setStatus(on) {
    powerOn = on;
    powerButton?.setAttribute("aria-pressed", String(on));
    if (powerState) powerState.textContent = on ? "Включено" : "Выключено";
    if (powerAction) powerAction.textContent = on ? "Выключить" : "Включить";
    if (statusPill) statusPill.dataset.power = on ? "on" : "off";
    if (statusLabel) statusLabel.textContent = on ? "Система активна" : "Питание отключено";
    setPowerAudio(on);
    ledMeshes.forEach(mesh => {
      const isActivity = mesh.userData.ledKind === "activity";
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach(material => {
        material.color?.set(on ? (isActivity ? 0xffb45f : 0x55df99) : 0x29352f);
        material.emissive?.set(on ? (isActivity ? 0xe58a32 : 0x35cc82) : 0x000000);
        material.emissiveIntensity = on ? (isActivity ? 0.72 : 1.3) : 0;
      });
    });
  }

  function setGroupButton(key, open) {
    const button = document.querySelector('[data-server-bay="' + key + '"]');
    if (!button) return;
    button.setAttribute("aria-pressed", String(open));
    const label = button.querySelector(".server-control-copy small");
    const arrow = button.querySelector(".server-control-arrow");
    if (label) label.textContent = open ? "Выдвинут · задвинуть" : "В стойке · выдвинуть";
    if (arrow) arrow.textContent = open ? "↙" : "↗";
  }

  function setServerCover(key, open) {
    if (!modelRoot) return;
    const prefix = key.toLowerCase() + "_";
    modelRoot.traverse(node => {
      if (!node.isMesh) return;
      const name = node.name.toLowerCase();
      if (!name.startsWith(prefix)) return;
      const isCover = name.includes("_top_cover") ||
        name.includes("_top_vent_") ||
        name.includes("_raised_cover") ||
        name.includes("_cover_stay_");
      if (isCover) node.visible = !open;
    });
  }

  function toggleServer(key) {
    const group = groups[key];
    if (!group) return;
    const open = !group.userData.open;
    group.userData.open = open;
    group.userData.targetPosition.z = open ? 0.39 : 0;
    setServerCover(key, open);
    setGroupButton(key, open);
  }

  async function loadModel() {
    if(animationFrame)cancelAnimationFrame(animationFrame);
    if(renderer){renderer.dispose();renderer.domElement.remove();renderer=null;}
    if(resizeObserver){resizeObserver.disconnect();resizeObserver=null;}
    if(loading)loading.hidden=false;
    if(loadError)loadError.hidden=true;
    if(renderStatus)renderStatus.textContent="Генерация стойки…";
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
      if(renderStatus)renderStatus.textContent="Sculta · собираем стойку";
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
      if(renderStatus)renderStatus.textContent="Загружаем стойку";
      const buffer=glbBytes.buffer.slice(glbBytes.byteOffset,glbBytes.byteOffset+glbBytes.byteLength);
      const gltf=await new GLTFLoader().parseAsync(buffer,"");
      if(scene)scene.clear();
      scene=new THREE.Scene();
      scene.background=new THREE.Color(0x0d111a);
      scene.fog=new THREE.Fog(0x0d111a,7,14);

      camera=new THREE.PerspectiveCamera(36,1,0.01,30);
      camera.position.set(2.9,1.65,4.0);
      camera.lookAt(0,1.08,0);

      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.22;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      viewport.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xc9d7ff,0x293044,2.25));
      const keyLight=new THREE.DirectionalLight(0xf2f1ff,3.1);
      keyLight.position.set(3.5,5.5,4.5);
      keyLight.castShadow=true;
      keyLight.shadow.mapSize.set(1536,1536);
      keyLight.shadow.camera.near=0.1;
      keyLight.shadow.camera.far=12;
      scene.add(keyLight);
      const fillLight=new THREE.DirectionalLight(0x8dbfe6,1.45);
      fillLight.position.set(-4,2.8,-2.5);
      scene.add(fillLight);
      const rimLight=new THREE.PointLight(0x9888ff,0.75,7);
      rimLight.position.set(-2,2.4,2.8);
      scene.add(rimLight);

      // Matte floor receives the rack shadow; the grid is lifted only 1 mm to avoid z-fighting.
      const floor=new THREE.Mesh(
        new THREE.PlaneGeometry(3.6,3.6),
        new THREE.MeshStandardMaterial({color:0x101620,roughness:0.92,metalness:0.06})
      );
      floor.rotation.x=-Math.PI/2;
      floor.position.y=0;
      floor.receiveShadow=true;
      scene.add(floor);

      const grid=new THREE.GridHelper(3.2,32,0x4b5870,0x273144);
      grid.position.y=0.001;
      if(Array.isArray(grid.material)){grid.material.forEach(m=>{m.transparent=true;m.opacity=.27;});}
      else{grid.material.transparent=true;grid.material.opacity=.27;}
      scene.add(grid);

      modelRoot=gltf.scene;
      modelRoot.traverse(node=>{
        if(node.isMesh){
          node.castShadow=true;
          node.receiveShadow=true;
        }
      });
      scene.add(modelRoot);
      modelRoot.updateMatrixWorld(true);

      function makeMotionGroup(key,prefix){
        const nodes=[];
        modelRoot.traverse(node=>{
          if(node.isMesh&&node.name.toLowerCase().startsWith(prefix.toLowerCase()))nodes.push(node);
        });
        if(!nodes.length)return null;
        const group=new THREE.Group();
        group.name=key+"_assembly";
        modelRoot.add(group);
        nodes.forEach(node=>group.attach(node));
        group.userData.open=false;
        group.userData.targetPosition=group.position.clone();
        return group;
      }

      // Each chassis is its own parent. Front LEDs and all inner parts inherit
      // the same transform as the server when it slides on the guide rails.
      for(let i=1;i<=7;i++){
        groups["server"+i]=makeMotionGroup("server"+i,"server"+i+"_");
      }
      // Reference pose: the fourth server starts pulled out for inspection.
      if(groups.server4){
        groups.server4.userData.open=true;
        groups.server4.position.z=0.39;
        groups.server4.userData.targetPosition.z=0.39;
      }
      for(let i=1;i<=7;i++)setServerCover("server"+i,groups["server"+i]?.userData.open===true);

      // Make the rack side and rear panels translucent so the chassis depth remains visible.
      modelRoot.traverse(node=>{
        if(!node.isMesh)return;
        const name=node.name.toLowerCase();
        if(name==="cabinet_left"||name==="cabinet_right"||name==="cabinet_back"){
          const materials=Array.isArray(node.material)?node.material:[node.material];
          node.material=materials.map(material=>{
            const glass=material.clone();
            glass.transparent=true;
            glass.opacity=0.16;
            glass.depthWrite=false;
            glass.side=THREE.DoubleSide;
            return glass;
          });
        }
      });

      modelRoot.traverse(node=>{
        if(!node.isMesh)return;
        const name=node.name.toLowerCase();
        if(name.includes("_led_power_")||name.includes("_led_activity_")){
          node.userData.ledKind=name.includes("_led_activity_")?"activity":"power";
          node.userData.ledPhase=ledMeshes.length*0.17;
          ledMeshes.push(node);
        }
        for(let i=1;i<=7;i++){
          if(name.startsWith("server"+i+"_"))node.userData.control="server"+i;
        }
      });
      setStatus(powerOn);
      for(let i=1;i<=7;i++)setGroupButton("server"+i,groups["server"+i]?.userData.open===true);

      controls=new OrbitControls(camera,renderer.domElement);
      controls.enableDamping=true;
      controls.dampingFactor=.075;
      controls.enablePan=true;
      controls.minDistance=2.1;
      controls.maxDistance=7.5;
      controls.maxPolarAngle=Math.PI*.49;
      controls.target.set(0,1.08,0);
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
        if(hit?.object.userData.control)toggleServer(hit.object.userData.control);
      });

      if(loading)loading.hidden=true;
      if(renderStatus)renderStatus.textContent="Sculta WASM · стойка готова";
      lastFrame=0;
      const tick=time=>{
        animationFrame=requestAnimationFrame(tick);
        const delta=lastFrame?Math.min((time-lastFrame)/1000,.05):0;
        lastFrame=time;
        const settle=reducedMotion.matches?1:1-Math.exp(-10*delta);
        Object.values(groups).forEach(group=>{
          const target=group?.userData.targetPosition;
          if(!target)return;
          group.position.lerp(target,settle);
          if(group.position.distanceToSquared(target)<0.0000001)group.position.copy(target);
        });
        if(powerOn){
          ledMeshes.forEach(mesh=>{
            if(mesh.userData.ledKind!=="activity")return;
            const intensity=0.55+0.55*(0.5+0.5*Math.sin(time/420+mesh.userData.ledPhase));
            const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
            materials.forEach(material=>{material.emissiveIntensity=intensity;});
          });
        }
        controls.update();
        renderer.render(scene,camera);
      };
      animationFrame=requestAnimationFrame(tick);
    } catch(error) {
      console.error("Aeryx 3D rack model:",error);
      if(loading)loading.hidden=true;
      if(loadErrorMessage)loadErrorMessage.textContent=error?.message||String(error);
      if(loadError)loadError.hidden=false;
      if(renderStatus)renderStatus.textContent="Ошибка сборки 3D-модели";
    }
  }

  powerButton?.addEventListener("click",()=>setStatus(!powerOn));
  document.querySelectorAll("[data-server-bay]").forEach(button=>{
    button.addEventListener("click",()=>toggleServer(button.dataset.serverBay));
  });
  document.getElementById("server-reset-view")?.addEventListener("click",()=>{
    if(!camera||!controls||!initialCamera)return;
    camera.position.copy(initialCamera);
    controls.target.copy(initialTarget);
    controls.update();
  });
  document.querySelectorAll("[data-camera-view]").forEach(button=>{
    button.addEventListener("click",()=>{
      if(!camera||!controls)return;
      const view=button.dataset.cameraView;
      const target=controls.target.clone();
      const distance=Math.max(controls.minDistance,Math.min(controls.maxDistance,camera.position.distanceTo(target)));
      const positions={
        front:new three.Vector3(0,1.08,distance),
        side:new three.Vector3(distance,1.08,0),
        top:new three.Vector3(0,Math.max(3.2,distance),0.015)
      };
      const next=positions[view];
      if(!next)return;
      if(view==="top")next.y=Math.max(3.2,distance);
      else next.multiplyScalar(1);
      camera.position.copy(target).add(next);
      camera.up.set(0,1,0);
      camera.lookAt(target);
      controls.update();
      document.querySelectorAll("[data-camera-view]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    });
  });
  document.querySelectorAll("[data-camera-zoom]").forEach(button=>{
    button.addEventListener("click",()=>{
      if(!camera||!controls)return;
      const direction=button.dataset.cameraZoom;
      if(direction==="in")controls.dollyIn(1.18);
      else controls.dollyOut(1.18);
      controls.update();
    });
  });
  document.getElementById("server-retry")?.addEventListener("click",loadModel);
  loadModel();
})();