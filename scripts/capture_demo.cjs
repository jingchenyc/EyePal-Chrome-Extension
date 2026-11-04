/* Capture only the local test fixture and an isolated extension profile. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const http=require('node:http'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..'),output=path.join(root,'docs/screenshots');fs.mkdirSync(output,{recursive:true});
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>EyePal demo</title><style>body{font:20px/1.6 system-ui;background:#f5f5ef;color:#315b47;padding:70px}p{max-width:500px}</style><h1>A little room for a break.</h1><p>EyePal reminds you to look away from your screen. No account. No tracking.</p>');});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let context;
 try{context=await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'eyepal-demo-')),{headless:true,channel:'chromium',viewport:{width:960,height:600},recordVideo:{dir:path.join(os.tmpdir(),'eyepal-demo-video'),size:{width:960,height:600}},args:[`--disable-extensions-except=${root}`,`--load-extension=${root}`]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');const base=worker.url().split('/').slice(0,3).join('/');
 const ui=await context.newPage();await ui.goto(base+'/ui/options/index.html');await ui.waitForFunction(()=>document.querySelector('#ep-work + .ep-select'));
 await ui.evaluate(()=>chrome.runtime.sendMessage({type:'SET_SETTINGS',patch:{language:'en',animationOn:false,sound:false}}));
 const web=await context.newPage();await web.goto(`http://127.0.0.1:${server.address().port}`);await web.bringToFront();await web.waitForTimeout(600);
 const r=await ui.evaluate(()=>chrome.runtime.sendMessage({type:'START_BREAK'}));if(!r.ok)throw Error(JSON.stringify(r));await web.locator('#__eyepal_reminder__ .card').waitFor();await web.waitForTimeout(21000);
 const video=web.video();await web.close();await video.saveAs(path.join(output,'demo.webm'));console.log('Demo recorded:',path.join(output,'demo.webm'));
 }finally{await context?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
