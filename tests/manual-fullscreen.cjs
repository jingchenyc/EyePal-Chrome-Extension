/* Real MV3 smoke/integration test. Set PLAYWRIGHT_MODULE if not installed locally.
   PLAYWRIGHT_BROWSERS_PATH=/tmp/eyepal-browsers node tests/extension-browser.cjs */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');if(process.env.EYEPAL_STRICT_CSP)res.setHeader('Content-Security-Policy',"require-trusted-types-for 'script'; trusted-types 'none'");res.end('<!doctype html><title>EyePal test page</title><style>body{font:18px system-ui;background:#eef1e9;padding:50px}button{margin:10px}section{height:160px;background:#bccfbd;border-radius:24px;padding:24px}</style><h1>EyePal extension test</h1><section>Local fixture — no remote network requests</section><button id="fullscreen">Fullscreen</button><script>document.querySelector("button").onclick=()=>document.documentElement.requestFullscreen()</script>');});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const repo=path.resolve(__dirname,'..'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'eyepal-test-')),screens=process.env.EYEPAL_SCREENSHOTS||path.join(os.tmpdir(),'eyepal-screens');fs.mkdirSync(screens,{recursive:true});let context;
 try{
 context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,args:[`--disable-extensions-except=${repo}`,`--load-extension=${repo}`],viewport:{width:1024,height:800}});
 let worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');const id=worker.url().split('/')[2],base=`chrome-extension://${id}`;console.log('Extension loaded:',id);
 const errors=[];context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
 const ui=await context.newPage();await ui.goto(base+'/ui/options/index.html');
 await ui.waitForFunction(()=>document.querySelector('#ep-work + .ep-select .ep-select-trigger')?.textContent.includes('20'));

 const web=await context.newPage();await web.goto(`http://127.0.0.1:${server.address().port}/`);await web.bringToFront();await web.locator('#fullscreen').click();
 await ui.evaluate(()=>chrome.runtime.sendMessage({type:'QUIET_HOUR'}));
 for(let i=0;i<3;i++){const r=await ui.evaluate(()=>chrome.runtime.sendMessage({type:'START_BREAK'}));assert(r.ok);await web.evaluate(()=>document.dispatchEvent(new Event('fullscreenchange')));await web.waitForTimeout(250);assert(await web.locator('#__eyepal_reminder__ .card').isVisible());assert(await web.locator('#__eyepal_reminder__').evaluate(e=>e.matches(':popover-open')));await web.locator('#__eyepal_reminder__ .close').click();}
 assert((await ui.evaluate(()=>chrome.runtime.sendMessage({type:'GET_STATUS'}))).quietUntil>Date.now());console.log('PASS manual fullscreen rest survives delayed fullscreen event and preserves quiet hour');
 }finally{await context?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
