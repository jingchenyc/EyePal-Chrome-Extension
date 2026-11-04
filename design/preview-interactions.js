// Authoring source; embedded in eyepal-review.html for previews.
(()=>{
const root=document.getElementById('eyepal-review'),$=s=>root.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function today(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}
const defaults={page:'home',theme:'blink',running:true,work:20,duration:20,quiet:true,quietFullscreen:true,quietBackground:true,quietMeeting:true,sound:false,filter:false,warm:20,dim:10,snoozed:false,animationOn:false,treeDay:today(),completed:0,language:'auto',mode:'float',position:'left'};
const themes={blink:{name:'輕柔眨眼',title:'眨眨眼',hint:'輕輕閉合，再自然張開，不用擠眼。',seconds:6},golf:{name:'綠野飛行',title:'飛向遠方',hint:'白球由近至遠飛過天空。',seconds:7},arctic:{name:'北極漫遊',title:'一點安靜',hint:'鏡頭緩慢拉近冰原上的北極熊。',seconds:8}};
let state={...defaults},timer=null,deadline=0,phase='ready',audio=null,generation=0,previewTimer=null,pendingLeaf=false;
const scene=$('#ep-animated'),breakPanel=$('[data-page=break]');
function resetDay(){if(state.treeDay!==today()){state.treeDay=today();state.completed=0;pendingLeaf=false;}}
function endPreview(){clearTimeout(previewTimer);previewTimer=null;scene.classList.remove('ep-flight','ep-settled');$('#ep-scene-slot').append(scene);$('#ep-preview').textContent='▷ 預覽';localize();}

const appearance={palette:'forest',corners:18,context:'normal'};
function restore(snapshot){const s=snapshot?.modelContent;if(!s||typeof s!=='object')return;for(const k of Object.keys(defaults))if(k in s)state[k]=s[k];if(!['home','break','settings','reminder'].includes(state.page))state.page='home';if(!themes[state.theme])state.theme='blink';if(![20,30,45].includes(state.work))state.work=20;if(![20,30,60].includes(state.duration))state.duration=20;}
restore(window.openai?.widgetState);
const sessionId=crypto.randomUUID();let revision=0;
function save(){window.openai?.setWidgetState?.({modelContent:{...state},privateContent:{sessionId,revision:++revision}})?.catch(()=>{});}
function stop(){endPreview();generation++;clearInterval(timer);timer=null;phase='ready';$('#ep-animated').classList.remove('ep-flight','ep-settled');}
function render(){
 resetDay();$('#ep-main-head').hidden=state.page==='settings'||state.page==='break';$('.ep-foot').hidden=state.page==='break';$('.ep-window').classList.toggle('ep-browser-mode',state.page==='break');
 $('#ep-mode').value=state.mode;$('#ep-position').value=state.position;$('#ep-position-field').hidden=state.mode==='badge';$('#ep-animation-group').hidden=state.mode==='badge';$('#ep-float').hidden=state.mode==='badge';$('#ep-float').classList.toggle('ep-right',state.position==='right');$('#ep-badge').hidden=state.mode!=='badge'||state.page!=='break';$('#ep-mode-note').textContent=state.mode==='badge'?'請將 EyePal 固定在工具列。不彈出提醒。':'在網頁角落顯示提醒。';
 const leaves=$('#ep-leaves'),branches=$('#ep-branches');leaves.replaceChildren();branches.replaceChildren();
 const count=2+Math.min(8,Math.max(0,Number(state.completed)||0));
 // Organic crown: branch tips, varied leaf silhouettes, no stacked tiers.
 const tips=[[39,23,-100,20,12],[41,24,-12,19,12],[34,31,-126,22,14],[45,35,-15,23,14],[40,43,-55,22,15],[27,39,-140,20,14],[50,44,-8,22,15],[34,52,-112,21,15],[45,56,-40,22,16],[22,48,-160,18,13],[55,53,-8,19,14],[39,64,-70,20,15]];
 for(let i=0;i<count;i++){
 const [x,y,tilt,w,h]=tips[i],isNew=pendingLeaf&&state.page==='home'&&i===count-1&&state.completed<=8;
 const leaf=document.createElement('span');leaf.className='ep-leaf'+(isNew?' ep-new':'');
 const vars={x:(x-3)+'px',y:(y-2)+'px',w:w+'px',h:h+'px',tilt:tilt+'deg',delay:(-i*.63)+'s','leaf-color':i%3===0?'var(--ep-accent)':i%3===1?'var(--ep-front)':'var(--ep-hill)'};
 for(const [k,v] of Object.entries(vars))leaf.style.setProperty('--'+k,v);leaves.append(leaf);
 const base=Math.max(17,y-12),dx=x-40,dy=y-base,branch=document.createElement('span');branch.className='ep-branch'+(isNew?' ep-new':'');branch.style.setProperty('--base',base+'px');branch.style.setProperty('--length',Math.hypot(dx,dy)+'px');branch.style.setProperty('--angle',Math.atan2(-dy,dx)*180/Math.PI+'deg');branches.append(branch);
 }
 $('.ep-tree').style.setProperty('--trunk-height',(Math.max(...tips.slice(0,count).map(t=>Math.max(17,t[1]-12)))-9)+'px');
 if(state.page==='home')pendingLeaf=false;
 $('.ep-tree').setAttribute('aria-label',`今日完成 ${state.completed} 次休息的小樹`);
 $('#ep-tree-caption').textContent=state.completed?`今天已休息 ${state.completed} 次`:'';$('#ep-tree-caption').hidden=!state.completed;
 $('#ep-animation-on').checked=state.animationOn;$('#ep-animation-controls').hidden=!state.animationOn;
 $('#ep-quiet-options').hidden=!state.quiet;
 root.querySelectorAll('[data-page]').forEach(el=>el.hidden=el.dataset.page!==state.page);
 $('#ep-status').textContent=state.running?'● 提醒開啟':'○ 提醒暫停';$('#ep-pause').textContent=state.running?'暫停提醒':'恢復提醒';$('#ep-next').textContent=state.running?(state.snoozed?'05:00':'12:48'):'— —';$('#ep-nextlabel').textContent=state.running?'距離下一次休息':'休息提醒已暫停';
 const reasons={fullscreen:state.quietFullscreen?'Chrome 全螢幕中':null,background:state.quietBackground?'Chrome 不在前景':null,meeting:state.quietMeeting?'會議網站開啟中':null};
 const reason=state.running&&state.quiet?reasons[appearance.context]:null;
 $('#ep-quiet-reason').hidden=!reason;$('#ep-quiet-reason').textContent=reason?`${reason}，提醒已延後。`:'';
 if(reason){$('#ep-status').textContent='☾ 勿擾中';$('#ep-next').textContent='— —';$('#ep-nextlabel').textContent='稍後提醒';}
 $('.ep-fill').style.opacity=state.running&&!reason?'1':'.25';
 const t=themes[state.theme],blink=state.theme==='blink',arctic=state.theme==='arctic';
 $('#ep-every').textContent=state.work;$('#ep-length').textContent=state.duration;
 $('#ep-animated').hidden=state.page==='break'&&!state.animationOn;$('#ep-animated').classList.toggle('ep-arctic',arctic);$('#ep-animated').classList.toggle('ep-blink',blink);$('#ep-animated').setAttribute('aria-label',t.hint);
 for(const c of ['.ep-ball','.ep-fairway','.ep-flag','.ep-golfer'])$(c).hidden=blink||arctic;
 $('.ep-bear').hidden=!arctic;$('.ep-eyes').hidden=!blink;
 $('#ep-guidance').textContent='看向遠處，休息一下。';$('#ep-start').hidden=true;$('.ep-float-bottom').hidden=false;
 $('#ep-animation').value=state.theme;
 $('#ep-quiet-options').disabled=!state.quiet;
 $('#ep-quiet-fullscreen').checked=state.quietFullscreen;$('#ep-quiet-background').checked=state.quietBackground;$('#ep-quiet-meeting').checked=state.quietMeeting;
 $('#ep-work').value=state.work;$('#ep-duration').value=state.duration;$('#ep-quiet').checked=state.quiet;$('#ep-sound').checked=state.sound;$('#ep-filteron').checked=state.filter;$('#ep-filtercontrols').hidden=!state.filter;
 $('#ep-language').value=state.language;
 $('#ep-warm').value=state.warm;$('#ep-dim').value=state.dim;$('#ep-warmvalue').textContent=state.warm+'%';$('#ep-dimvalue').textContent=state.dim+'%';$('#ep-sample').style.filter=`sepia(${state.warm/100}) brightness(${1-state.dim/100})`;
 localize();refreshSelects();
}
async function prepareAudio(){if(!state.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(A){audio=audio||new A();await audio.resume();}}catch{audio=null;}}
function chime(){if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.value=660;g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.7);o.start();o.stop(audio.currentTime+.7);o.onended=()=>{o.disconnect();g.disconnect();};}
function enter(next){
 phase=next;render();let seconds=state.duration;
 if(next==='intro'){seconds=themes[state.theme].seconds;scene.hidden=false;scene.classList.add('ep-flight');$('#ep-start').hidden=false;$('.ep-float-bottom').hidden=true;$('#ep-guidance').textContent='動畫後，看向真正的遠處。';}
 else{scene.hidden=true;$('#ep-start').hidden=true;}
 deadline=Date.now()+seconds*1000;$('#ep-seconds').textContent=seconds;$('#ep-badge').textContent=seconds;localize();
}
function tick(){
 if(!root.isConnected){stop();return;}
 const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('#ep-seconds').textContent=left;$('#ep-badge').textContent=left;if(left)return;
 if(phase==='intro'){enter('rest');return;}
 if(state.mode==='float'){resetDay();state.completed++;pendingLeaf=true;if(state.sound)chime();}
 stop();state.page='home';render();save();
}
async function startReminder(){stop();const token=generation;phase='loading';await prepareAudio();if(token!==generation||state.page!=='break')return;enter(state.mode==='badge'||reduced.matches||!state.animationOn?'rest':'intro');timer=setInterval(tick,100);}
function dismissReminder(){stop();state.page='home';render();save();}
$('#ep-dismiss').addEventListener('click',dismissReminder);$('#ep-demo-back').addEventListener('click',dismissReminder);$('#ep-toolbar-icon').addEventListener('click',()=>{state.page='home';render();save();});
root.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{stop();state.page=b.dataset.go;render();save();if(b.hasAttribute('data-start-now'))startReminder();}));
$('#ep-language').addEventListener('change',e=>{endPreview();state.language=e.target.value;render();save();});
$('#ep-animation').addEventListener('change',e=>{endPreview();state.theme=e.target.value;render();save();});
$('#ep-snooze').addEventListener('click',()=>{stop();state.snoozed=true;state.page='home';render();save();});
$('#ep-pause').addEventListener('click',()=>{state.running=!state.running;render();save();});
for(const [id,key,type] of [['ep-mode','mode','string'],['ep-position','position','string'],['ep-animation-on','animationOn','bool'],['ep-work','work','number'],['ep-duration','duration','number'],['ep-quiet','quiet','bool'],['ep-quiet-fullscreen','quietFullscreen','bool'],['ep-quiet-background','quietBackground','bool'],['ep-quiet-meeting','quietMeeting','bool'],['ep-sound','sound','bool'],['ep-filteron','filter','bool'],['ep-warm','warm','number'],['ep-dim','dim','number']]){
 $('#'+id).addEventListener('input',e=>{endPreview();state[key]=type==='bool'?e.target.checked:type==='string'?e.target.value:Number(e.target.value);render();save();});
}
$('#ep-start').addEventListener('click',()=>{if(phase==='intro')enter('rest');});
$('#ep-preview').addEventListener('click',()=>{
 if(previewTimer){endPreview();return;}
 render();$('#ep-preview-slot').append(scene);scene.hidden=false;scene.classList.remove('ep-flight','ep-settled');void scene.offsetWidth;scene.classList.add('ep-flight');$('#ep-preview').textContent='停止預覽';localize();
 previewTimer=setTimeout(endPreview,themes[state.theme].seconds*1000);
});
function checkDay(){if(state.treeDay!==today()){resetDay();if(state.page==='home')render();save();}}
const dayTimer=setInterval(checkDay,30000);document.addEventListener('visibilitychange',checkDay);
window.addEventListener('openai:set_globals',e=>{const snapshot=e.detail?.globals?.widgetState;if(!snapshot)return;const meta=snapshot.privateContent;if(meta?.sessionId===sessionId&&meta.revision<=revision)return;stop();restore(snapshot);render();});
reduced.addEventListener('change',()=>{stop();render();});
window.addEventListener('pagehide',()=>{stop();clearInterval(dayTimer);audio?.close();});
const translations={
'提醒方式':'Reminder style','網頁浮窗':'Floating card','僅圖示倒數':'Icon countdown','浮窗位置':'Card position','左下角':'Bottom left','右下角':'Bottom right','請將 EyePal 固定在工具列。不彈出提醒。':'Pin EyePal to your toolbar. No pop-up reminders.','在網頁角落顯示提醒。':'Show a small card in the corner.','返回首頁':'Back to home','開啟 EyePal':'Open EyePal','關閉提醒':'Dismiss reminder','看向遠處，休息一下。':'Look into the distance.','約 6 公尺外':'About 20 feet away','動畫後，看向真正的遠處。':'Then look into the real distance.','秒':'sec',
'設定':'Settings','開啟設定':'Open settings','← 返回':'← Back','關閉':'Close','結束並關閉休息':'End break','提醒間隔':'Reminder interval','休息長度':'Break length','休息動畫':'Break animation','動畫種類':'Animation','輕柔眨眼':'Gentle blink','綠野飛行':'Green flight','北極漫遊':'Arctic pause','開始休息前，播放一小段動畫。':'Play a short animation before your break.','智慧勿擾':'Smart quiet mode','不方便休息時，延後提醒。':'Defer reminders when you’re busy.','智慧勿擾適用情境':'Quiet mode conditions','Chrome 全螢幕時':'Chrome is fullscreen','切換到其他 App 時':'Another app is in front','瀏覽會議網站時':'On meeting websites','依網址判斷，非通話偵測。':'Based on the URL, not call detection.','休息結束提示音':'End-of-break sound','開啟後，可以放心把視線移開。':'Hear when your break is over.','畫面舒適度':'Display comfort','依喜好調整網頁色調與亮度。':'Adjust page warmth and brightness.','暖色程度':'Warmth','降低亮度':'Dimming','畫面效果預覽':'Display preview','語言':'Language','跟隨瀏覽器':'Browser default','繁體中文':'繁體中文','▷ 預覽':'▷ Preview','停止預覽':'Stop preview','● 提醒開啟':'● Reminders on','○ 提醒暫停':'○ Paused','暫停提醒':'Pause','恢復提醒':'Resume','提前休息':'Take a break','距離下一次休息':'Next break in','休息提醒已暫停':'Reminders paused','☾ 勿擾中':'☾ Quiet mode','稍後提醒':'Remind later','眨眨眼':'A gentle blink','飛向遠方':'Into the distance','一點安靜':'A quiet moment','開始休息':'Start break','開始':'Start','略過動畫':'Skip animation','看看遠處':'Look into the distance','看向約 6 公尺外，不用盯著倒數。':'Look about 20 feet away. No need to watch the timer.','結束休息':'End break','休息完成':'Break complete','準備好了，再繼續。':'Continue when you’re ready.','完成':'Done','秒遠眺':'seconds away','休息時間到了':'Time for a break','看遠處，給眼睛一點空白。':'Look away and give your eyes a pause.','5 分鐘後':'In 5 minutes','♡ 支持 EyePal · 準備中':'♡ Support EyePal · Coming soon','支持 EyePal，尚未開放收款':'Support EyePal, payments not available yet','EyePal 設計預覽':'EyePal design preview','DESIGN PREVIEW · 互動設計稿／示意資料':'DESIGN PREVIEW · Sample data',
'輕輕閉合，再自然張開，不用擠眼。':'Close gently, then open naturally.','白球由近至遠飛過天空。':'A white ball flies into the distance.','鏡頭緩慢拉近冰原上的北極熊。':'A slow camera zoom toward a polar bear.','輕柔完整眨眼的示範':'A gentle blink demonstration'};
const originals=new WeakMap(),attributeOriginals=new WeakMap();
function english(){return state.language==='en'||(state.language!=='zh'&&state.language!=='en'&&!((globalThis.chrome?.i18n?.getUILanguage?.()||navigator.language||'en').toLowerCase().startsWith('zh')));}
function translate(t){if(translations[t])return translations[t];return t.replace(/^(\d+) 分鐘$/, '$1 min').replace(/^(\d+) 秒$/, '$1 sec').replace(/^今天已休息 (\d+) 次$/,(_,n)=>`${n} ${n==='1'?'break':'breaks'} today`).replace(/^今日完成 (\d+) 次休息的小樹$/, 'Tree with $1 completed breaks today').replace(/^每 $/,'Every ').replace(/^ 分鐘提醒 · 遠眺 $/,' min · Look away for ').replace(/^ 秒$/,' sec').replace(/^(輕輕眨眼|放鬆一下)，再看向 6 公尺外 (\d+) 秒。$/,(_,a,n)=>`Relax, then look 20 feet away for ${n} seconds.`).replace(/^Chrome 全螢幕中，提醒已延後。$/,'Chrome is fullscreen. Reminder deferred.').replace(/^Chrome 不在前景，提醒已延後。$/,'Another app is in front. Reminder deferred.').replace(/^會議網站開啟中，提醒已延後。$/,'Meeting website open. Reminder deferred.');}
function localize(){const en=english();root.lang=en?'en':'zh-Hant';const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){if(node.parentElement.closest('script,style,.ep-select'))continue;const old=originals.get(node);let source=old&&node.nodeValue===old.output?old.source:node.nodeValue;const trimmed=source.trim();let output=en?(translations[trimmed]?source.replace(trimmed,translations[trimmed]):translate(source)):source;node.nodeValue=output;originals.set(node,{source,output});}root.querySelectorAll('[aria-label]').forEach(el=>{const old=attributeOriginals.get(el);const now=el.getAttribute('aria-label');const source=old&&old.output===now?old.source:now;const output=en?translate(source):source;el.setAttribute('aria-label',output);attributeOriginals.set(el,{source,output});});}
const selects=[];
function closeMenus(){selects.forEach(({button,menu})=>{menu.hidden=true;button.setAttribute('aria-expanded','false');});}
function refreshSelects(){selects.forEach(({select,button,menu})=>{const label=document.createElement('span'),arrow=document.createElement('span');label.textContent=select.selectedOptions[0].textContent;arrow.textContent='⌄';arrow.setAttribute('aria-hidden','true');button.replaceChildren(label,arrow);button.setAttribute('aria-label',(english()?{ 'ep-mode':'Reminder style','ep-position':'Card position','ep-work':'Reminder interval','ep-duration':'Break length','ep-animation':'Animation','ep-language':'Language'}:{'ep-mode':'提醒方式','ep-position':'浮窗位置','ep-work':'提醒間隔','ep-duration':'休息長度','ep-animation':'動畫種類','ep-language':'語言'})[select.id]+': '+select.selectedOptions[0].textContent);[...menu.children].forEach((item,i)=>{item.textContent=select.options[i].textContent+(select.selectedIndex===i?' ✓':'');item.setAttribute('aria-selected',String(select.selectedIndex===i));});});}
function initSelects(){root.querySelectorAll('select').forEach(select=>{const wrap=document.createElement('div');wrap.className='ep-select';select.after(wrap);select.hidden=true;const button=document.createElement('button');button.type='button';button.className='ep-select-trigger cursor-interaction';button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');const menu=document.createElement('div');menu.className='ep-select-menu';menu.id=select.id+'-menu';menu.setAttribute('role','listbox');menu.hidden=true;button.setAttribute('aria-controls',menu.id);wrap.append(button,menu);const open=()=>{closeMenus();menu.hidden=false;button.setAttribute('aria-expanded','true');menu.classList.toggle('ep-up',button.getBoundingClientRect().bottom+menu.offsetHeight>innerHeight-20);menu.children[select.selectedIndex].focus();};button.addEventListener('click',e=>{e.preventDefault();if(menu.hidden)open();else closeMenus();});button.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open();}});[...select.options].forEach((option,i)=>{const item=document.createElement('button');item.type='button';item.className='cursor-interaction';item.setAttribute('role','option');menu.append(item);item.addEventListener('click',e=>{e.preventDefault();select.value=option.value;closeMenus();select.dispatchEvent(new Event(['ep-animation','ep-language'].includes(select.id)?'change':'input',{bubbles:true}));button.focus();});});menu.addEventListener('keydown',e=>{const items=[...menu.children],i=items.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();items[e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();}if(e.key==='Escape'){e.preventDefault();closeMenus();button.focus();}if(e.key==='Tab')closeMenus();});selects.push({select,button,menu});});document.addEventListener('click',e=>{if(!e.target.closest('.ep-select'))closeMenus();});}

initSelects();
render();
function restyle(){root.querySelector('.ep-window').style.borderRadius=appearance.corners+'px';root.style.setProperty('--ep-accent',appearance.palette==='forest'?'light-dark(#305a45,#b7d7b6)':'light-dark(#355c75,#adcddd)');if(state.page==='home')render();}
if(globalThis.Tweak){const tweak=new Tweak({container:root,onChange:restyle});tweak.addSelect(appearance,'palette',{label:'主色方向',options:[{label:'森林綠',value:'forest'},{label:'北極藍',value:'arctic'}]});tweak.addSlider(appearance,'corners',{label:'視窗圓角',min:12,max:24,unit:'px'});tweak.addSelect(appearance,'context',{label:'模擬勿擾狀態',options:[{label:'正常使用',value:'normal'},{label:'全螢幕',value:'fullscreen'},{label:'其他 App',value:'background'},{label:'會議網站',value:'meeting'}]});}
})();
