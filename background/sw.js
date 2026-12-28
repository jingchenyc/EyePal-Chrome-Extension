/* MV3: timestamps are persisted; popup lifetime never owns a reminder. */
importScripts('../shared/core.js');
const WORK='eyecare_work_alarm', END='eyepal_break_end', SNOOZE=5*60000;
let model, ticker=null, chain=Promise.resolve();
const serial=fn=>{const result=chain.then(fn);chain=result.catch(e=>console.warn('EyePal:',e.message));return result;};
const send=async(id,msg)=>{let timeout;try{return await Promise.race([chrome.tabs.sendMessage(id,msg),new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),1500);})]);}catch{return null;}finally{clearTimeout(timeout);}};
async function persist(){await chrome.storage.local.set({eyepal:model});}
async function load(){
 if(model)return;
 const {eyepal}=await chrome.storage.local.get('eyepal');
 if(eyepal?.version===2){model={...eyepal,settings:EyePal.settings(eyepal.settings)};return;}
 const old=await chrome.storage.sync.get(null);
 // Existing filter choice is preserved; fresh installs default to off.
 model={version:2,settings:EyePal.settings({...old,warm:old.filterConfig?Math.round((old.filterConfig.warmth||0)*100):20,dim:old.filterConfig?Math.round((old.filterConfig.dim||0)*100):10}),days:{},active:null,nextAt:null,reason:null};
 // Old counters counted notifications rather than completed breaks: don't import them as completions.
 await persist();
}
async function schedule(ms,reason=null){model.reason=reason;model.nextAt=model.settings.running?(model.quietUntil>Date.now()?model.quietUntil:Date.now()+ms):null;if(model.nextAt)await chrome.alarms.create(WORK,{when:model.nextAt});else await chrome.alarms.clear(WORK);await persist();}
async function badge(text=''){await chrome.action.setBadgeBackgroundColor({color:'#305a45'});await chrome.action.setBadgeTextColor({color:'#ffffff'});await chrome.action.setBadgeText({text});}
function startTicker(){if(!ticker)ticker=setInterval(()=>serial(pulse),1000);}
async function playSound(){try{if(!(await chrome.offscreen.hasDocument()))await chrome.offscreen.createDocument({url:'offscreen/index.html',reasons:['AUDIO_PLAYBACK'],justification:'Play the optional end-of-break chime.'});await chrome.runtime.sendMessage({target:'eyepal-audio'});}catch(e){console.warn('Sound unavailable:',e.message);}}
async function finish(credit=false,retry=false){const active=model.active;model.active=null;clearInterval(ticker);ticker=null;await chrome.alarms.clear(END);await badge();
 if(active?.mode==='float')await send(active.tabId,{type:'BREAK_HIDE',id:active.id});
 if(credit&&active?.settings.sound)void playSound();
 if(credit){const key=EyePal.day();model.days[key]=(model.days[key]||0)+1;const keys=Object.keys(model.days).sort();for(const k of keys.slice(0,Math.max(0,keys.length-90)))delete model.days[k];}
 await schedule(model.settings.workMinutes*60000);
}
async function pulse(){await load();const a=model.active;if(!a){clearInterval(ticker);ticker=null;return;}
 const remaining=Math.max(0,Math.ceil((a.endAt-Date.now())/1000));
 if(a.mode==='badge'){if(!remaining){await finish();return;}await badge(String(remaining));}
 else if(Date.now()>a.endAt+15000){await finish();}
}
async function context(manual=false,allowFocusTransition=false){const s=model.settings;let win;try{win=await chrome.windows.getLastFocused();}catch{return {reason:'background'};}
 if(!win||!['normal','popup'].includes(win.type))return {reason:'background'};
 if(win.state==='minimized'||(!allowFocusTransition&&s.quiet&&s.quietBackground&&!win.focused))return {reason:'background'};
 if(!manual&&s.quiet&&s.quietFullscreen&&win.state==='fullscreen')return {reason:'fullscreen'};
 const [tab]=await chrome.tabs.query({active:true,windowId:win.id});if(!tab)return {reason:'background'};
 if(!manual&&s.quiet){const tabs=await chrome.tabs.query({});if(tabs.some(t=>(s.quietMeeting&&EyePal.meeting(t.pendingUrl||t.url))||EyePal.matchesDomain(t.pendingUrl||t.url,s.quietDomains)))return {reason:'meeting'};}
 if(!manual){const idle=await chrome.idle.queryState(60);if(idle!=='active')return {reason:'idle'};}
 const page=await send(tab.id,{type:'REQUEST_PAGE_STATE'});
 if(!manual&&s.quiet&&s.quietFullscreen&&page?.isFullscreen)return {reason:'fullscreen'};
 if(s.quiet&&page?.hasPlayingVideo&&!manual)return {reason:'video'};
 // Async page checks must not target a stale tab/window or a newly fullscreen window.
 const fresh=await chrome.windows.getLastFocused();const [current]=await chrome.tabs.query({active:true,windowId:win.id});
 if(fresh.id!==win.id||current?.id!==tab.id)return {reason:'background'};
 if(!allowFocusTransition&&s.quiet&&s.quietBackground&&!fresh.focused)return {reason:'background'};
 if(!manual&&s.quiet&&s.quietFullscreen&&fresh.state==='fullscreen')return {reason:'fullscreen'};
 return {tab,win:fresh};
}
async function inject(tab){if(!/^(https?|file):/.test(tab.url||''))return false;try{await chrome.scripting.executeScript({target:{tabId:tab.id},files:['shared/core.js','shared/i18n.js','shared/scene.js','content/overlay.js']});return true;}catch{return false;}}
function supportsCard(url){try{const u=new URL(url);return ['http:','https:','file:'].includes(u.protocol)&&u.hostname!=='chromewebstore.google.com'&&!(u.hostname==='chrome.google.com'&&u.pathname.startsWith('/webstore'));}catch{return false;}}
async function begin(manual=false){await load();if(model.active)return {ok:true,active:true};if(!manual&&!model.settings.running)return {ok:false};
 if(model.quietUntil&&!manual){if(Date.now()<model.quietUntil)return {ok:false,reason:'quiet'};model.quietUntil=null;await schedule(model.settings.workMinutes*60000);if(!manual)return {ok:true};}
 const ctx=await context(manual,manual);if(ctx.reason){if(!manual)await schedule(model.settings.workMinutes*60000);return {ok:false,reason:ctx.reason};}
 const s=model.settings,now=Date.now();const a={manual,id:crypto.randomUUID(),tabId:ctx.tab.id,windowId:ctx.win.id,mode:s.mode,settings:{...s},introUntil:now+(s.mode==='float'&&s.animationOn?EyePal.seconds[s.theme]*1000:0),endAt:0};a.endAt=a.introUntil+s.breakSeconds*1000;
 model.active=a;model.nextAt=null;model.reason=null;await chrome.alarms.clear(WORK);await persist();
 let fallback=false;
 if(a.mode==='float'){
   if(!supportsCard(ctx.tab.url)){
     fallback=true;a.mode='badge';a.introUntil=now;a.endAt=Date.now()+s.breakSeconds*1000;await persist();
   }else{
     let result=await send(a.tabId,{type:'BREAK_START',active:a});
     if(!result?.ok&&!result?.deferred&&await inject(ctx.tab))result=await send(a.tabId,{type:'BREAK_START',active:a});
     if(result?.deferred){await finish(false,true);return {ok:false,reason:'background'};}
     if(!result?.ok){await send(a.tabId,{type:'BREAK_HIDE',id:a.id});await finish(false,true);return {ok:false,error:'card-unavailable'};}
   }
 }
 // Recheck window state after delivery; don't leave a reminder on a newly hidden page.
 const check=await context(a.manual===true,a.manual===true);if(check.reason||check.tab?.id!==a.tabId){await finish(false,true);return {ok:false,reason:check.reason||'background'};}
 await chrome.alarms.create(END,{when:a.endAt+(a.mode==='float'?15000:0)});if(a.mode==='badge')await badge(String(s.breakSeconds));startTicker();return {ok:true,mode:a.mode,fallback};
}
async function checkActive(){await load();if(!model.active)return;const a=model.active;const c=await context(a.manual===true);if(c.reason||(a.mode==='float'&&c.tab?.id!==a.tabId))await finish(false,true);}
async function status(){await load();await pulse();let reason=null;try{const c=await context(false);if(c.reason)reason=c.reason;}catch{}return {ok:true,settings:model.settings,today:model.days[EyePal.day()]||0,nextAt:model.nextAt,quietUntil:model.quietUntil||null,reason,active:model.active?{mode:model.active.mode,endAt:model.active.endAt}:null};}
async function initialize(){await load();await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});if(model.active){await pulse();if(model.active){startTicker();await chrome.alarms.create(END,{when:Math.max(Date.now()+1000,model.active.endAt+15000)});}}else{await badge();if(model.settings.running){const alarm=await chrome.alarms.get(WORK);if(!alarm)await schedule(model.nextAt?Math.max(1000,model.nextAt-Date.now()):model.settings.workMinutes*60000,model.reason);else if(Number.isFinite(alarm.scheduledTime)&&model.nextAt!==alarm.scheduledTime){model.nextAt=alarm.scheduledTime;await persist();}}}}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(msg.target==='eyepal-audio')return false;
 serial(async()=>{
  await load();const ui=sender.url?.startsWith(chrome.runtime.getURL('ui/'));const content=!ui&&sender.tab&&sender.frameId===0;
  if(msg.type==='GET_SETTINGS'&&content)return {ok:true,settings:model.settings};
  if(msg.type==='GET_STATUS'&&ui)return status();
  if(msg.type==='START_BREAK'&&ui)return begin(true);
  if(msg.type==='QUIET_HOUR'&&ui){model.settings.running=true;model.quietUntil=Date.now()+3600000;if(model.active)await finish();await schedule(3600000);return status();}
  if(msg.type==='RESUME_REMINDERS'&&ui){model.quietUntil=null;model.settings.running=true;if(model.active)await finish();else await schedule(model.settings.workMinutes*60000);return status();}
  if(msg.type==='SET_SETTINGS'&&ui){const previous=model.settings;if(msg.patch?.running===false)model.quietUntil=null;model.settings=EyePal.settings({...previous,...msg.patch});await persist();
   if(previous.running!==model.settings.running||previous.workMinutes!==model.settings.workMinutes){if(model.active)await finish();else await schedule(model.settings.workMinutes*60000);}
   if(model.active)await checkActive();const tabs=await chrome.tabs.query({});await Promise.allSettled(tabs.map(tab=>send(tab.id,{type:'SETTINGS_CHANGED',settings:model.settings})));return status();}
  const a=model.active;if(content&&a&&a.mode==='float'&&sender.tab.id===a.tabId&&msg.id===a.id){
   if(msg.type==='BREAK_CANCEL'){await finish(false,msg.interrupted===true);return {ok:true};}
   if(msg.type==='BREAK_SNOOZE'){if(a.manual)return {ok:false};await finish();if(model.settings.running)await schedule(SNOOZE);return {ok:true};}
   if(msg.type==='BREAK_SKIP'){if(Date.now()<a.introUntil){a.introUntil=Date.now();a.endAt=a.introUntil+a.settings.breakSeconds*1000;await persist();await chrome.alarms.create(END,{when:a.endAt+15000});}return {ok:true,active:a};}
   if(msg.type==='BREAK_COMPLETE'&&Date.now()>=a.endAt){if(Date.now()>a.endAt+15000){await finish();return {ok:false};}const c=await context(a.manual===true);if(c.reason||c.tab?.id!==a.tabId){await finish(false,true);return {ok:false};}await finish(true);return {ok:true};}
  }
  return {ok:false};
 }).then(reply,e=>{console.warn(e);reply({ok:false,error:'unavailable'});});return true;
});
chrome.alarms.onAlarm.addListener(alarm=>serial(async()=>{await load();try{if(alarm.name===WORK)await begin();if(alarm.name===END)await pulse();}catch(e){console.warn(e);if(model.active)await finish(false,true);else if(model.settings.running)await schedule(model.settings.workMinutes*60000);}}));
chrome.windows.onFocusChanged.addListener(()=>serial(checkActive));
chrome.windows.onBoundsChanged.addListener(()=>serial(checkActive));
chrome.tabs.onActivated.addListener(()=>serial(checkActive));
chrome.tabs.onUpdated.addListener((id,change)=>{if(change.status==='loading'||change.url)serial(async()=>{await load();if(model.active?.tabId===id&&model.active.mode==='float')await finish(false,true);else await checkActive();});});
chrome.tabs.onRemoved.addListener(id=>serial(async()=>{await load();if(model.active?.tabId===id)await finish(false,true);}));
chrome.idle.onStateChanged.addListener(state=>{if(state!=='active')serial(async()=>{await load();if(model.active)await finish(false,true);});});
chrome.commands.onCommand.addListener(command=>{if(command==='toggle-filter')serial(async()=>{await load();model.settings.filterEnabled=!model.settings.filterEnabled;await persist();const tabs=await chrome.tabs.query({});await Promise.allSettled(tabs.map(tab=>send(tab.id,{type:'SETTINGS_CHANGED',settings:model.settings})));});});
chrome.runtime.onInstalled.addListener(()=>serial(initialize));chrome.runtime.onStartup.addListener(()=>serial(initialize));
serial(initialize);
