const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context=vm.createContext({URL,chrome:{i18n:{getUILanguage:()=> 'en'}}});
for(const file of ['core','i18n'])vm.runInContext(fs.readFileSync(`shared/${file}.js`,'utf8'),context);
const E=context.EyePal;
for(const url of ['https://meet.google.com/abc-defg-hij','https://meet.google.com/lookup/class','https://us02web.zoom.us/j/123456?pwd=x','https://zoom.us/wc/12345/join','https://zoom.us/wc/join/12345','https://teams.microsoft.com/l/meetup-join/19%3ameeting','https://teams.live.com/meet/123456','https://teams.cloud.microsoft/meet/123456','https://company.webex.com/meet/alice','https://company.webex.com/company/j.php?MTID=m123'])test(`meeting route ${url}`,()=>assert(E.meeting(url)));
for(const url of ['https://zoom.us/','https://zoom.us/pricing','https://zoom.us/signin','https://meet.google.com/','https://teams.microsoft.com/','https://webex.com/pricing','https://notzoom.us/j/123','https://zoom.us.evil.test/j/123','https://example.com/?url=https://zoom.us/j/123','file://meet.google.com/abc-defg-hij'])test(`ordinary page ${url}`,()=>assert(!E.meeting(url)));
test('custom domains still cover all paths and proper subdomains',()=>{assert(E.matchesDomain('https://help.example.org/pricing',['example.org']));assert(!E.matchesDomain('https://notexample.org',['example.org']));});
test('messages have both locales and matching placeholders',()=>{for(const [key,value] of Object.entries(E.messages)){assert(value.en,key);assert(value.zh,key);assert.deepEqual((value.en.match(/\{\w+\}/g)||[]).sort(),(value.zh.match(/\{\w+\}/g)||[]).sort(),key);}});
test('parameterized translations and browser language fallback',()=>{assert.equal(E.t('today_breaks',{language:'en'},{count:4}),'4 breaks today');assert.equal(E.t('today_breaks',{language:'zh'},{count:4}),'今天已休息 4 次');assert.equal(E.t('take_a_break',{language:'auto'}),'Take a break');});

test('every static translation key resolves',()=>{const html=fs.readFileSync('ui/template.html','utf8');for(const [,key] of html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g))assert(E.messages[key],key);});
