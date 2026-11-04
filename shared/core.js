/* Shared runtime settings and messages. No remote resources. */
(()=>{
 const defaults={workMinutes:20,breakSeconds:20,running:true,mode:'float',position:'left',animationOn:false,theme:'blink',quiet:true,quietFullscreen:true,quietBackground:true,quietMeeting:true,sound:false,filterEnabled:false,warm:20,dim:10,language:'auto',whitelist:[],quietDomains:[]};
 function settings(value={}){const s={...defaults};for(const k of Object.keys(defaults)){const v=value[k];if(typeof defaults[k]==='boolean'&&typeof v==='boolean')s[k]=v;}
 for(const [k,values] of Object.entries({workMinutes:[20,30,45],breakSeconds:[20,30,60],mode:['float','badge'],position:['left','right'],theme:['blink','golf','arctic'],language:['auto','zh','en']}))if(values.includes(value[k]))s[k]=value[k];
 for(const [k,max] of [['warm',60],['dim',30]])if(Number.isFinite(value[k]))s[k]=Math.min(max,Math.max(0,value[k]));
 if(Array.isArray(value.whitelist))s.whitelist=value.whitelist.filter(x=>typeof x==='string'&&x.length<255).slice(0,100);if(Array.isArray(value.quietDomains))s.quietDomains=[...new Set(value.quietDomains.map(domain).filter(Boolean))].slice(0,100);return s;}
 function day(now=Date.now()){const d=new Date(now);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
 function language(s){return s.language==='auto'?((chrome.i18n.getUILanguage()||'en').toLowerCase().startsWith('zh')?'zh':'en'):s.language;}
 function domain(value){try{if(typeof value!=='string'||!value.trim())return null;const raw=value.trim(),u=new URL(raw.includes('://')?raw:'https://'+raw);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password&&u.hostname.includes('.')&&u.hostname.length<254&&/^([a-z0-9-]+\.)+[a-z0-9-]+$/i.test(u.hostname)?u.hostname.toLowerCase().replace(/\.$/,''):null;}catch{return null;}}
 function matchesDomain(url,domains){try{const h=new URL(url).hostname;return domains.some(d=>h===d||h.endsWith('.'+d));}catch{return false;}}
 // Conservative known meeting routes; custom quietDomains still match whole hosts.
 function meeting(url){try{const u=new URL(url),h=u.hostname,p=u.pathname;const host=d=>h===d||h.endsWith('.'+d);if(!['https:','http:'].includes(u.protocol))return false;
 if(h==='meet.google.com')return /^\/(?:[a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[^/]+)(?:\/|$)/i.test(p);
 if(host('zoom.us'))return /^\/(?:j|s)\/\d+(?:\/|$)/i.test(p)||/^\/wc\/(?:join\/\d+|\d+\/(?:join|start))(?:\/|$)/i.test(p);
 if(['teams.microsoft.com','teams.live.com','teams.cloud.microsoft'].some(host))return /^\/(?:l\/meetup-join\/[^/]+|meet\/\d+)(?:\/|$)/i.test(p)||/^\/_#\/l\/meetup-join\//i.test(p+u.hash);
 if(host('webex.com'))return /^\/(?:meet|join)\/[^/]+/i.test(p)||/\/j\.php$/i.test(p)&&u.searchParams.has('MTID')||/^\/wbxmjs\/joinservice\//i.test(p);
 return false;}catch{return false;}}

 const seconds={blink:6,golf:7,arctic:8};
 globalThis.EyePal={defaults,settings,day,language,meeting,seconds,domain,matchesDomain};
})();
