/* Small, code-native scenes shared by settings preview and the page reminder. */
(()=>{
const css=`
.ep-motion{position:relative;height:175px;overflow:hidden;border-radius:14px;background:light-dark(#e5eee8,#253e38);isolation:isolate}
.ep-motion *{box-sizing:border-box}.ep-motion [hidden]{display:none!important}
.ep-eyes{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:26px;padding-bottom:12px}
.ep-eye{width:78px;height:43px;background:light-dark(#fffdf8,#e5eee6);border-radius:23px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.ep-pupil{width:31px;height:49px;border-radius:50%;background:#243e35}
.ep-play .ep-eye{animation:ep-lids 6s linear forwards}.ep-play .ep-pupil{animation:ep-look 6s ease-in-out forwards}
@keyframes ep-look{0%,10%,52%,100%{translate:0}22%,27%{translate:-10px}38%,43%{translate:10px}}
@keyframes ep-lids{0%,55%,65%,78%,88%,100%{clip-path:inset(0 round 23px)}60%,83%{clip-path:inset(49% 0 round 23px)}}
.ep-landscape{position:absolute;inset:0;background:linear-gradient(light-dark(#e5eee8,#253e38) 0 53%,light-dark(#bdcfb4,#3b5745) 54%);transform-origin:54% 65%}
.ep-sun{position:absolute;width:28px;height:28px;border-radius:50%;background:light-dark(#fbf4d9,#a7b391);left:75%;top:18px}
.ep-cloud{position:absolute;left:10%;top:38px;width:66px;height:11px;border-radius:50%;background:light-dark(#f9fbf5,#60766c)}
.ep-hill{position:absolute;width:80%;height:50%;left:-15%;top:55%;background:light-dark(#a4bd96,#4c694e);border-radius:60% 70% 0 0;transform:rotate(-8deg)}
.ep-hill.two{left:50%;top:65%;background:light-dark(#8eaa87,#2a4436)}
.ep-ball{position:absolute;left:24%;top:78%;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:inset -2px -2px #dce6d8}
.ep-play .ep-ball{animation:ep-golf 7s linear forwards}
@keyframes ep-golf{0%,12%{left:24%;top:78%;scale:1}25%{left:36%;top:40%;scale:.8}40%{left:48%;top:22%;scale:.56}55%{left:59%;top:20%;scale:.38}72%{left:69%;top:32%;scale:.23}86%{left:77%;top:58%;scale:.13}91%{left:78%;top:55%;scale:.1}100%{left:79%;top:60%;scale:.08}}
.ep-golfer{position:absolute;left:16%;top:66%;height:22px;width:7px;background:#345443;border-radius:5px}.ep-golfer:before{content:'';position:absolute;top:-9px;left:-1px;width:9px;height:9px;border-radius:50%;background:inherit}.ep-golfer:after{content:'';position:absolute;top:20px;width:4px;height:14px;background:inherit;box-shadow:8px 0 #345443;transform:rotate(8deg)}
.ep-club{position:absolute;left:5px;top:6px;width:24px;height:2px;background:#345443;transform-origin:left;transform:rotate(-95deg)}.ep-club:after{content:'';position:absolute;right:0;width:2px;height:16px;background:inherit}.ep-play .ep-club{animation:ep-swing 1.4s ease-in-out forwards}@keyframes ep-swing{60%{transform:rotate(45deg)}100%{transform:rotate(-160deg)}}
.ep-flag{position:absolute;left:80%;top:49%;height:22px;width:1px;background:#345443}.ep-flag:after{content:'';position:absolute;top:0;border-top:4px solid #bc855a;border-right:9px solid transparent}
.ep-arctic .ep-landscape{background:linear-gradient(light-dark(#dfeef0,#203e47) 0 52%,light-dark(#f5f8f6,#63828b) 53%,light-dark(#dfebea,#365960) 100%)}
.ep-arctic .ep-hill{top:53%;height:18%;border-radius:0;transform:none;background:light-dark(#f4f9f5,#7b9c9d);clip-path:polygon(0 100%,25% 48%,43% 80%,60% 10%,85% 65%,100% 100%)}.ep-arctic .ep-hill.two{top:57%;left:66%;height:12%;background:light-dark(#c3dbdd,#446973)}
.ep-bear{position:absolute;width:75px;height:42px;background:#fdfef9;border-radius:46% 50% 35% 35%;left:51%;top:64%;transform:scale(.24);transform-origin:left top;box-shadow:inset 0 -6px #e1e9e3;filter:drop-shadow(0 1px 1px #779391)}
.ep-bear:before{content:'';position:absolute;width:31px;height:29px;background:#fdfef9;right:-12px;top:-6px;border-radius:48% 50% 40% 45%;box-shadow:-7px -9px 0 -6px #fdfef9}.ep-bear:after{content:'';position:absolute;width:5px;height:5px;background:#304a46;right:-11px;top:7px;border-radius:50%;box-shadow:-8px -5px 0 -1px #304a46}.ep-leg{position:absolute;bottom:-10px;width:13px;height:23px;background:#f4f7f1;border-radius:0 0 5px 5px;left:8px}.ep-leg.two{left:51px}
.ep-play.ep-arctic .ep-landscape{animation:ep-zoom 8s cubic-bezier(.25,.1,.25,1) forwards}@keyframes ep-zoom{to{transform:scale(2.6)}}
@media(prefers-reduced-motion:reduce){.ep-motion *{animation:none!important;transition:none!important}}
`;
function create(theme){const host=document.createElement('div');host.className='ep-motion'+(theme==='arctic'?' ep-arctic':'');host.setAttribute('role','img');const markup=theme==='blink'?'<div class="ep-eyes"><div class="ep-eye"><div class="ep-pupil"></div></div><div class="ep-eye"><div class="ep-pupil"></div></div></div>':'<div class="ep-landscape"><div class="ep-sun"></div><div class="ep-cloud"></div><div class="ep-hill"></div><div class="ep-hill two"></div>'+ (theme==='golf'?'<div class="ep-flag"></div><div class="ep-golfer"><div class="ep-club"></div></div><div class="ep-ball"></div>':'<div class="ep-bear"><div class="ep-leg"></div><div class="ep-leg two"></div></div>')+'</div>';host.innerHTML=markup;return host;}
EyePal.scene={css,create};
})();
