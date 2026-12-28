(()=>{
 if(globalThis.__eyePalContent)return;globalThis.__eyePalContent=true;
 let settings=EyePal.settings(),host=null,active=null,timer=null,finishing=false;
 const filterId='__eyepal_filter__';
 const text=s=>EyePal.t(s,settings);
 const post=msg=>chrome.runtime.sendMessage(msg).catch(()=>({ok:false}));
 function filter(){document.getElementById('__eyecare_overlay__')?.remove();document.getElementById(filterId)?.remove();const excluded=settings.whitelist.some(d=>location.hostname===d||location.hostname.endsWith('.'+d));if(!settings.filterEnabled||excluded)return;
  const el=document.createElement('div');el.id=filterId;el.setAttribute('aria-hidden','true');el.style.cssText=`all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483645!important;backdrop-filter:sepia(${settings.warm/100}) brightness(${1-settings.dim/100})!important;`;document.documentElement.append(el);
 }
 function cleanup(){clearInterval(timer);timer=null;host?.remove();host=null;active=null;finishing=false;}
 function cancel(interrupted=false){if(!active)return;const id=active.id;cleanup();void post({type:'BREAK_CANCEL',id,interrupted});}
 const css=`:host{all:initial!important;position:fixed!important;bottom:16px!important;left:16px!important;z-index:2147483647!important;display:block!important;width:min(282px,calc(100vw - 32px))!important;color-scheme:light dark!important}
 :host([data-right]){left:auto!important;right:16px!important}*{box-sizing:border-box}[hidden]{display:none!important}
 .card{--bg:light-dark(#fafbf7,#18221f);--ink:light-dark(#213e34,#e3ede6);--muted:light-dark(#65776d,#a7b9af);font:14px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--bg);color:var(--ink);border:1px solid light-dark(#e1e8df,#34473e);border-radius:16px;padding:17px;box-shadow:0 8px 30px #0002;position:relative}
 @supports(backdrop-filter:blur(12px)){.card{background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(12px)}}
 button{font:inherit;color:inherit;border:0;cursor:pointer}button:focus-visible{outline:2px solid light-dark(#305a45,#b7d7b6);outline-offset:2px}
 .close{position:absolute;right:4px;top:4px;width:34px;height:34px;padding:0;background:transparent;color:var(--muted);font-size:21px;z-index:5;border-radius:8px}.close:hover{background:light-dark(#eef2e9,#25372d)}
 .guidance{margin:0 22px 10px 0}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--muted);font-size:12px}.count{font-size:15px;color:var(--ink);font-variant-numeric:tabular-nums}
 .scene-slot{position:relative;margin:18px 0 10px}.skip{position:absolute;right:14px;bottom:14px;z-index:2;padding:8px 10px;min-height:34px;max-width:calc(100% - 28px);border-radius:18px;background:color-mix(in srgb,var(--bg) 60%,transparent);backdrop-filter:blur(8px);font-size:11px;display:flex;align-items:center;gap:5px}
 .later{margin:10px 0 0;padding:6px 11px;border-radius:14px;background:light-dark(#e9efe4,#2a3d32);color:var(--ink);font-size:12px}.later:hover{background:light-dark(#dfe8d9,#34493d)}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
 function render(){const shadow=host.shadowRoot,card=shadow.querySelector('.card'),intro=Date.now()<active.introUntil;
  shadow.querySelector('.scene-slot').hidden=!intro;shadow.querySelector('.row').hidden=intro;
  shadow.querySelector('.guidance').textContent=text(intro?text('then_look_into_the_real_distance'):text('look_into_the_distance'));
  shadow.querySelector('.count').textContent=Math.max(0,Math.ceil((active.endAt-Date.now())/1000))+' '+text('sec');card.lang=EyePal.language(settings)==='en'?'en':'zh-Hant';
 }
 function snooze(){if(!active)return;const id=active.id;cleanup();void post({type:'BREAK_SNOOZE',id});}
 async function tick(){if(!active||finishing)return;if(!host?.isConnected||document.visibilityState!=='visible'){cancel(true);return;}
  render();if(Date.now()<active.endAt)return;finishing=true;const a=active;
  const result=await post({type:'BREAK_COMPLETE',id:a.id});if(active?.id===a.id)cleanup();
 }
 function show(a){cleanup();settings=EyePal.settings(a.settings);active=a;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches&&a.introUntil>Date.now())void skip();
  host=document.createElement('div');host.id='__eyepal_reminder__';if(settings.position==='right')host.setAttribute('data-right','');
  const shadow=host.attachShadow({mode:'open'}),style=document.createElement('style');style.textContent=css+EyePal.scene.css;shadow.append(style);
  const card=document.createElement('div');card.className='card';card.setAttribute('role','region');card.setAttribute('aria-label',text('time_for_a_break'));
  card.innerHTML='<button class="close" type="button">×</button><div class="scene-slot"><button class="skip" type="button"><span aria-hidden="true">⏭</span><span></span></button></div><p class="guidance" role="status"></p><div class="row"><span class="distance"></span><span class="count" aria-live="off"></span></div><button class="later" type="button"></button>';
  const close=card.querySelector('.close');close.setAttribute('aria-label',text('dismiss_reminder'));close.title=text('dismiss_reminder');close.onclick=()=>cancel();
  card.querySelector('.skip span:last-child').textContent=text('skip_animation');card.querySelector('.skip').onclick=skip;
  const later=card.querySelector('.later');later.textContent=text('remind_me_in_5_min');later.hidden=!!a.manual;later.onclick=snooze;
  if(settings.animationOn&&a.introUntil>Date.now()){
  const scene=EyePal.scene.create(settings.theme);scene.classList.add('ep-play');scene.setAttribute('aria-label',text({blink:text('gentle_blink'),golf:text('green_flight'),arctic:text('arctic_pause')}[settings.theme]));card.querySelector('.scene-slot').prepend(scene);
  }
  card.querySelector('.distance').textContent=text('about_20_feet_away');shadow.append(card);document.documentElement.append(host);if(a.manual&&document.fullscreenElement){host.setAttribute('popover','manual');Object.assign(host.style,{margin:'0',padding:'0',border:'0',background:'transparent',overflow:'visible',top:'auto'});host.showPopover();}render();timer=setInterval(tick,200);
 }
 async function skip(){if(!active)return;const id=active.id;const response=await post({type:'BREAK_SKIP',id});if(active?.id===id&&response?.active){active=response.active;render();}}
 function pageState(){return {isFullscreen:!!document.fullscreenElement,hasPlayingVideo:[...document.querySelectorAll('video')].some(v=>{const r=v.getBoundingClientRect();return !v.paused&&!v.muted&&v.readyState>=2&&r.width>=400&&r.height>=300;})};}
 chrome.runtime.onMessage.addListener((msg,_sender,reply)=>{
  if(msg.type==='REQUEST_PAGE_STATE'){reply(pageState());return;}
  if(msg.type==='SETTINGS_CHANGED'){settings=EyePal.settings(msg.settings);filter();if(active&&host){const shadow=host.shadowRoot;shadow.querySelector('.distance').textContent=text('about_20_feet_away');shadow.querySelector('.skip span:last-child').textContent=text('skip_animation');shadow.querySelector('.later').textContent=text('remind_me_in_5_min');shadow.querySelector('.close').setAttribute('aria-label',text('dismiss_reminder'));shadow.querySelector('.close').title=text('dismiss_reminder');shadow.querySelector('.card').setAttribute('aria-label',text('time_for_a_break'));render();}reply({ok:true});return;}
  if(msg.type==='BREAK_HIDE'){if(active?.id===msg.id)cleanup();reply({ok:true});return;}
  if(msg.type==='BREAK_START'){const s=EyePal.settings(msg.active.settings);if(document.visibilityState!=='visible'||(!msg.active.manual&&s.quiet&&s.quietFullscreen&&document.fullscreenElement)){reply({deferred:true});return;}
   if(active?.id!==msg.active.id)show(msg.active);reply({ok:true});return;}
 });
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')cancel(true);});
 document.addEventListener('fullscreenchange',()=>{if(settings.quiet&&settings.quietFullscreen&&document.fullscreenElement&&!(active?.manual&&host?.matches(':popover-open')))cancel(true);});
 window.addEventListener('pagehide',()=>cancel(true));
 void post({type:'GET_SETTINGS'}).then(r=>{if(r?.settings){settings=EyePal.settings(r.settings);filter();}});
})();
