(() => {
"use strict";
const $=id=>document.getElementById(id),arr=x=>Array.isArray(x)?x:[],obj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{},txt=x=>x==null?"":String(x),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),K="emilyEnglishV1",IK="emilyEnglishIeltsV1",DAY=86400000;
const E=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=txt(s);return e;};
const B=(s,f)=>{const b=E("button","",s);b.type="button";b.addEventListener("click",f);return b;};
const set=(id,s)=>{const e=$(id);if(e)e.textContent=txt(s);};
const dis=(id,v)=>{const e=$(id);if(e)e.disabled=v;};
const on=(id,f)=>{const e=$(id);if(e)e.addEventListener("click",f);};
const date=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
let s={},is={},D={},D2={},D3={},ss=[],ps=[],base=[],tags={},q=[],qd="",cur=null,reveal=false,sel=null,seq=0,hi=null,ft=null,fl=null,audio=null,audioKey=null;
let iq=[],iqd="",icur=null,ireveal=false,p2Timer=null,p2TimerCard=null;
try{s=obj(JSON.parse(localStorage.getItem(K)||"{}"));}catch(_){}
s.day=txt(s.day);s.done=obj(s.done);s.srs=obj(s.srs);s.sent=obj(s.sent);s.flu=obj(s.flu);s.fluLast=obj(s.fluLast);
s.minutes=Math.max(0,Number(s.minutes)||0);s.newCount=Math.max(0,Math.floor(Number(s.newCount)||0));s.custom=arr(s.custom).filter(x=>x&&x.id&&txt(x.chunk).trim());
s.errors=Array.isArray(s.errors)?s.errors.filter(x=>typeof x==="string").slice(0,3):["Dupont 的 Du：/dj/ 滑音没滑出来","词尾 /t/ 吞掉（PONT、coat）"];
s.loop=arr(s.loop).filter(x=>x&&txt(x.text).trim());
s.loopLast=obj(s.loopLast);
try{is=obj(JSON.parse(localStorage.getItem(IK)||"{}"));}catch(_){}
is={day:txt(is.day),srs:obj(is.srs),newCount:Math.max(0,Math.floor(Number(is.newCount)||0))};
function save(){try{localStorage.setItem(K,JSON.stringify(s));}catch(_){}}
function iSave(){try{localStorage.setItem(IK,JSON.stringify(is));}catch(_){}}
function roll(){
const d=date();let c=false;
if(s.day!==d){s.day=d;s.done={srs:false,input:false,output:false,focus:false};s.newCount=0;s.newDay=d;c=true;}
if(s.newDay!==d){s.newDay=d;s.newCount=0;c=true;}
return c;
}
function iRoll(){
const d=date();
if(is.day!==d){is.day=d;is.newCount=0;return true;}
return false;
}
function renderToday(){
if(roll())save();
["srs","input","output","focus"].forEach(k=>{const e=$("st-"+k);if(e){e.textContent=s.done[k]?"✓ 已完成":"待完成";e.classList.toggle("done",!!s.done[k]);}});
const p=Math.min(100,s.minutes/60/575*100),b=$("hoursBar");
if(b)b.style.width=p+"%";
set("hoursText",`已累计 ${(s.minutes/60).toFixed(1)} 小时 · 当前 A1+（雅思 ≈3.5–4.0，2026-11-28 实测）· 先以 500 学时为检查点，到时重测 CEFR 和四项再定 · 总进度约 ${Math.round(p)}%`);
}
function markDone(k,m){
roll();
if(["srs","input","output","focus"].includes(k)&&!s.done[k]){s.done[k]=true;s.minutes+=Math.max(0,Number(m)||0);save();}
renderToday();
}
function stopSpeech(){
seq++;
if(hi){hi.classList.remove("cur");hi=null;}
if(audio){audio.onended=null;audio.onerror=null;audio.pause();}
if(window.speechSynthesis)window.speechSynthesis.cancel();
}
function utter(t,r){
if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=="function")return null;
const u=new SpeechSynthesisUtterance(txt(t));u.lang="en-GB";u.rate=r;
const v=window.speechSynthesis.getVoices().find(v=>/^en-GB/i.test(v.lang));
if(v)u.voice=v;
return u;
}
function keyedAudio(key,r){
if(!audio)audio=new Audio();
if(audioKey!==key){audio.src=window.AUDIO[key];audioKey=key;}
audio.playbackRate=r;audio.currentTime=0;
return audio;
}
function playKey(key,text,rate=1){
if(!window.AUDIO||!window.AUDIO[key]){speak(text,rate);return false;}
stopSpeech();
const a=keyedAudio(key,rate),p=a.play();
if(p&&p.catch)p.catch(()=>{});
return true;
}
function speak(t,r=1,key){
if(key&&window.AUDIO&&window.AUDIO[key]){playKey(key,t,r);return null;}
stopSpeech();
if(!txt(t).trim())return null;
const u=utter(t,r);if(u)window.speechSynthesis.speak(u);
return u;
}
function series(lines,nodes,end,keys){
stopSpeech();const token=seq;let i=0;
const next=()=>{
if(token!==seq)return;
if(hi){hi.classList.remove("cur");hi=null;}
if(i>=lines.length){if(end)end();return;}
const j=i++,t=txt(lines[j]).trim();
if(!t){next();return;}
const fail=()=>{if(token===seq&&hi){hi.classList.remove("cur");hi=null;}};
if(keys&&window.AUDIO&&window.AUDIO[keys[j]]){
const a=keyedAudio(keys[j],1);
if(nodes&&nodes[j]){hi=nodes[j];hi.classList.add("cur");}
a.onended=next;a.onerror=fail;
const p=a.play();if(p&&p.catch)p.catch(fail);
return;
}
const u=utter(t,1);if(!u)return;
if(nodes&&nodes[j]){hi=nodes[j];hi.classList.add("cur");}
u.onend=next;
u.onerror=fail;
window.speechSynthesis.speak(u);
};
next();
}
const sentText=x=>typeof x==="string"?x:txt(x&&x.en);
function passageLines(p){
return arr(p.sentences).map(x=>{
if(typeof x==="string"||typeof x==="number"){const a=ss.find(y=>String(y.id)===String(x));return a?txt(a.en):txt(x);}
return sentText(x);
}).filter(x=>x.trim());
}
function renderInput(){
const n=$("nceList");
if(n){
const nce=ss.filter(x=>x.src==="nce");
const drill=ss.filter(x=>x.src==="drill");
n.replaceChildren(B("整组跟读一遍（只播课文原音）",()=>{series(nce.map(x=>x.en),null,null,nce.map(x=>"s:"+x.id));markDone("input",20);}));
const groups=new Map();
nce.forEach(x=>{const k=txt(x.lesson)||"跟读句子";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);});
groups.forEach((a,k)=>{
const g=E("section","nceGroup");g.append(E("h3","",k));
a.forEach(x=>{
const r=E("div","nceRow"),t=E("div","en",x.en);
t.addEventListener("click",()=>speak(x.en,1,"s:"+x.id));
r.append(t,E("div","ipa",x.ipa),B("播放",()=>speak(x.en,1,"s:"+x.id)));g.append(r);
});n.append(g);
});
if(drill.length){
const g=E("section","nceGroup");
g.append(E("h3","","句型变式练习（合成音 · 非课文原音）"),B("变式整组（合成音）",()=>series(drill.map(x=>x.en),null,null,drill.map(x=>"s:"+x.id))));
drill.forEach(x=>{
const r=E("div","nceRow"),t=E("div","en",x.en);
t.addEventListener("click",()=>speak(x.en,1,"s:"+x.id));
r.append(t,E("div","ipa",x.ipa),B("播放",()=>speak(x.en,1,"s:"+x.id)));g.append(r);
});n.append(g);
}
}
const l=$("passageList");
if(l){
l.replaceChildren();
ps.slice(0,3).forEach(p=>{
const c=E("article","passageCard");
c.append(E("h3","",p.title),E("div","level",p.level),E("p","",p.intro),B("读+听",()=>openPassage(p)));
l.append(c);
});
}
}
function openPassage(p){
const r=$("passageReader"),a=passageLines(p);
if(!r)return;
stopSpeech();r.replaceChildren(E("h3","",p.title));
const nodes=[],body=E("p","passageText");
a.forEach((t,i)=>{
const sp=E("span","passageSentence",t);sp.tabIndex=0;sp.setAttribute("role","button");
const play=()=>speak(t,1,"p:"+p.id+":"+(i+1));
sp.addEventListener("click",play);sp.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play();}});
nodes.push(sp);body.append(sp);if(i<a.length-1)body.append(document.createTextNode(" "));
});
const played=new Set();
nodes.forEach((sp,i)=>{sp.addEventListener("click",()=>{played.add(i);if(played.size>=Math.max(1,Math.ceil(a.length*0.8)))markDone("input",12);});});
r.append(B("整篇朗读",()=>series(a,nodes,()=>markDone("input",12),a.map((_,i)=>"p:"+p.id+":"+(i+1)))),body,B("我听完＋跟读了 · 标完成",()=>markDone("input",12)));
}
function pool(){
const m=new Map();[...base,...s.custom].forEach(x=>{if(x&&x.id!=null&&txt(x.chunk).trim())m.set(String(x.id),x);});
return [...m.values()];
}
function makeQueue(){
roll();const a=pool(),now=Date.now();
const due=a.filter(x=>own(s.srs,String(x.id))&&Number(obj(s.srs[String(x.id)]).due)<=now)
.sort((a,b)=>Number(obj(s.srs[String(a.id)]).due)-Number(obj(s.srs[String(b.id)]).due));
const fresh=a.filter(x=>!own(s.srs,String(x.id))).slice(0,Math.max(0,5-s.newCount));
q=[...due,...fresh].map(x=>String(x.id));cur=null;reveal=false;qd=s.day;
}
function srsStats(){
const a=pool(),now=Date.now(),n=a.filter(x=>own(s.srs,String(x.id))&&Number(obj(s.srs[String(x.id)]).due)<=now).length;
set("srsStats",`待复习 ${n} · 今日新卡 ${s.newCount}/5 · 总卡 ${a.length}`);
}
function renderSrs(){
roll();if(qd!==s.day)makeQueue();
const a=pool();
if(cur&&!a.some(x=>String(x.id)===cur))cur=null;
while(!cur&&q.length){
const id=q.shift();if(!a.some(x=>String(x.id)===id))continue;
if(!own(s.srs,id)){
if(s.newCount>=5)continue;
s.newCount++;s.srs[id]={box:0,due:Date.now()};save();
}
cur=id;reveal=false;
}
const card=$("srsCard"),bs=$("srsBtns"),x=a.find(x=>String(x.id)===cur);
srsStats();
if(bs)bs.replaceChildren();
if(card)card.replaceChildren();
if(!x){
if(card)card.append(E("div","", "今天复习完了 ✓"));
markDone("srs",10);return;
}
if(card){
const front=E("div","chunk",x.chunk),back=E("div","srsBack");
const show=()=>{reveal=true;back.hidden=false;};
front.addEventListener("click",show);
const play=B("发音",e=>{e.stopPropagation();speak(x.chunk,1,"c:"+x.id);});
const see=B("看例句",e=>{e.stopPropagation();show();});
back.append(E("p","ex",x.ex),E("p","cn",x.cn),B("读例句",e=>{e.stopPropagation();speak(x.ex,1,"cx:"+x.id);}));back.hidden=!reveal;
card.append(front,play,see,back);
card.onclick=show;
}
if(bs)bs.append(B("认识",()=>grade(true)),B("不认识",()=>grade(false)));
}
function grade(ok){
if(roll()||qd!==s.day){makeQueue();renderToday();renderSrs();return;}
if(!cur)return;
const old=obj(s.srs[cur]),b=ok?Math.min(4,Math.max(0,Number(old.box)||0)+1):0;
s.srs[cur]={box:b,due:Date.now()+[0,1,3,7,16][b]*DAY};
save();cur=null;reveal=false;renderSrs();
}
function addChunk(chunk,ex=""){
chunk=txt(chunk).trim();if(!chunk)return false;
const changed=roll();if(changed||qd!==s.day)makeQueue();
const id="custom-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
s.custom.push({id,chunk,ex:txt(ex).trim(),cn:"",from:"自加"});
q.unshift(id);save();renderSrs();return true;
}
function iPool(){
const m=new Map();
arr(D3.ieltsChunks).forEach(x=>{if(x&&x.id!=null&&txt(x.chunk).trim())m.set(String(x.id),x);});
return [...m.values()];
}
function makeIQueue(){
if(iRoll())iSave();
const a=iPool(),now=Date.now();
const due=a.filter(x=>own(is.srs,String(x.id))&&Number(obj(is.srs[String(x.id)]).due)<=now)
.sort((a,b)=>Number(obj(is.srs[String(a.id)]).due)-Number(obj(is.srs[String(b.id)]).due));
const fresh=a.filter(x=>!own(is.srs,String(x.id))).slice(0,Math.max(0,10-is.newCount));
iq=[...due,...fresh].map(x=>String(x.id));icur=null;ireveal=false;iqd=is.day;
}
function iSrsStats(){
const a=iPool(),now=Date.now(),n=a.filter(x=>own(is.srs,String(x.id))&&Number(obj(is.srs[String(x.id)]).due)<=now).length;
set("iSrsStats",`待复习 ${n} · 今日新卡 ${is.newCount}/10 · 雅思词块总卡 48`);
}
function renderISrs(){
if(iRoll())iSave();
if(iqd!==is.day)makeIQueue();
const a=iPool();
if(icur&&!a.some(x=>String(x.id)===icur))icur=null;
while(!icur&&iq.length){
const id=iq.shift();if(!a.some(x=>String(x.id)===id))continue;
if(!own(is.srs,id)){
if(is.newCount>=10)continue;
is.newCount++;is.srs[id]={box:0,due:Date.now()};iSave();
}
icur=id;ireveal=false;
}
const card=$("iSrsCard"),bs=$("iSrsBtns"),x=a.find(x=>String(x.id)===icur);
iSrsStats();
if(bs)bs.replaceChildren();
if(card){card.replaceChildren();card.onclick=null;}
if(!x){
if(card)card.append(E("div","","今天复习完了 ✓"));
return;
}
if(card){
const front=E("div","chunk",x.chunk),back=E("div","srsBack");
const show=()=>{ireveal=true;back.hidden=false;};
front.addEventListener("click",show);
const play=B("发音",e=>{e.stopPropagation();speak(x.chunk,1);});
const see=B("看例句",e=>{e.stopPropagation();show();});
back.append(
E("p","ex",x.ex),
E("p","cn",x.cn),
E("span","badge",x.topic),
B("读例句",e=>{e.stopPropagation();speak(x.ex,1,"ix:"+x.id);})
);
back.hidden=!ireveal;
card.append(E("span","badge",x.topic),front,play,see,back);
card.onclick=show;
}
if(bs)bs.append(B("认识",()=>iGrade(true)),B("不认识",()=>iGrade(false)));
}
function iGrade(ok){
const changed=iRoll();
if(changed)iSave();
if(changed||iqd!==is.day){makeIQueue();renderISrs();return;}
if(!icur)return;
const old=obj(is.srs[icur]),b=ok?Math.min(4,Math.max(0,Number(old.box)||0)+1):0;
is.srs[icur]={box:b,due:Date.now()+[0,1,3,7,16][b]*DAY};
iSave();icur=null;ireveal=false;renderISrs();
}
function renderErrors(){
const l=$("errorList");if(!l)return;l.replaceChildren();
s.errors.forEach((t,i)=>{
const r=E(l.tagName==="UL"||l.tagName==="OL"?"li":"div","errorItem"),b=B("×",()=>{
s.errors.splice(i,1);save();renderErrors();
});
b.setAttribute("aria-label","删除："+t);r.append(E("span","",t),b);l.append(r);
});
}
function renderOutput(){
const tasks=["复述今天读的短文","用 30 秒介绍我的家人","说说我今天早上的作息"];
set("outputTask",tasks[new Date().getDay()%3]);renderErrors();
}
const LOOP_PROMPTS=[
{cn:"你昨天晚上做了什么？",kw:["after work","cooked","went to bed"]},
{cn:"介绍一下你的家人。",kw:["mother","father","live"]},
{cn:"你今天早上几点起床？起床后做了什么？",kw:["got up","washed","breakfast"]},
{cn:"你周末一般做什么？",kw:["weekend","shopping","rest"]},
{cn:"说说你最喜欢的食物，你怎么做它？",kw:["favourite","cook","delicious"]},
{cn:"你昨天去哪儿了？怎么去的？",kw:["yesterday","by bus","went"]},
{cn:"介绍你的房间或你的家。",kw:["room","window","bed"]},
{cn:"你为什么想学英语？",kw:["learn English","work","future"]},
{cn:"说说你今天的计划。",kw:["today","plan","after"]},
{cn:"你最近一次买东西买了什么？在哪儿买的？",kw:["bought","shop","last week"]},
{cn:"介绍一个你喜欢的朋友。",kw:["friend","kind","together"]},
{cn:"说说你每天上班/上学路上的事。",kw:["every day","bus","people"]},
{cn:"昨天的天气怎么样？你做了什么？",kw:["weather","sunny","stayed"]},
{cn:"你小时候住在哪里？",kw:["child","small town","lived"]}
];
let loopPromptIdx=Math.floor(Math.random()*LOOP_PROMPTS.length);
function loopAddDays(ymd,n){
const a=txt(ymd).split("-").map(Number),d=new Date(a[0],a[1]-1,a[2]);
d.setDate(d.getDate()+n);
return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function loopDueOf(item){
if(item.done||item.stage===2)return null;
return item.stage===0?loopAddDays(item.added,1):item.stage===1?loopAddDays(item.added,3):null;
}
function loopDueItems(){
const d=date();
return s.loop.filter(x=>{const due=loopDueOf(x);return !x.done&&due!==null&&due<=d;});
}
function renderLoopDue(){
const a=loopDueItems(),next=s.loop.map(loopDueOf).filter(x=>x!==null).sort();
if(a.length)set("loopDue",`延迟复述：今天有 ${a.length} 句到期（存入次日/三天后要复述的），说完点完成。`);
else if(next.length)set("loopDue",`延迟复述：暂无到期句子，下一句将在 ${next[0]} 到期。`);
else if(s.loop.length)set("loopDue","延迟复述：暂无到期句子，已存的句子都已完成。");
else set("loopDue","延迟复述：还没有存入的句子，完成一轮开口闭环后在第 ⑤ 步存一句。");
const l=$("loopDueList");if(!l)return;l.replaceChildren();
a.forEach(x=>{
const r=E("div",""),t=E("span","en",x.text);t.lang="en";
r.append(t,E("span","badge",x.stage===0?"次日复述":"三天后复述"),B("读一遍",()=>speak(x.text,1)),B("完成",()=>{
if(x.stage===0)x.stage=1;
else{x.stage=2;x.done=true;}
save();renderLoopDue();renderLoopSaved();
}));
l.append(r);
});
}
function renderLoopSaved(){
const l=$("loopSavedList");if(!l)return;
l.replaceChildren(E("h3","",`已存的延迟复述（共 ${s.loop.length} 句）`));
s.loop.forEach((x,i)=>{
const r=E("div",""),t=E("span","en",x.text);t.lang="en";
r.append(t,E("span",""," "+txt(x.added)+" "),E("span","badge",x.done||x.stage===2?"已完成":x.stage===1?"待三天复述":"待次日复述"),B("删除",()=>{
s.loop.splice(i,1);save();renderLoopDue();renderLoopSaved();
}));
l.append(r);
});
}
function renderLoopPrompt(){
const e=$("loopPrompt");if(!e)return;
const p=LOOP_PROMPTS[loopPromptIdx];
e.replaceChildren(E("div","cn",p.cn),E("div","","关键词："+p.kw.join(" · ")));
}
function initLoop(){
renderLoopPrompt();renderLoopDue();renderLoopSaved();
on("loopNewPrompt",()=>{
loopPromptIdx=(loopPromptIdx+1+Math.floor(Math.random()*(LOOP_PROMPTS.length-1)))%LOOP_PROMPTS.length;renderLoopPrompt();
});
initRecorder({btn:"loopRecBtn",play:"loopPlayBtn",state:"loopRecState",label:"开始录音"});
on("loopSaveTranscript",()=>{
const t=$("loopTranscript"),e=$("loopStuck");
s.loopLast={transcript:t?txt(t.value):"",stuck:e?txt(e.value):"",day:date()};
save();set("loopTranscriptState","已保存 ✓ 对照录音改完第 ④ 步的重点错，再去第 ⑤ 步重说一遍。");
});
on("loopSaveSentence",()=>{
const e=$("loopSentence"),t=e&&e.value.trim();if(!t)return;
s.loop.push({text:t,added:date(),stage:0,done:false});save();e.value="";
set("loopSentenceState","已存入 ✓ 明天会提醒你复述这一句。");
renderLoopDue();renderLoopSaved();markDone("output",18);
});
if(s.loopLast.day===date()){
const t=$("loopTranscript"),e=$("loopStuck");
if(t)t.value=txt(s.loopLast.transcript);
if(e)e.value=txt(s.loopLast.stuck);
set("loopTranscriptState","已载入今天保存的转录");
}
}
function makeRecorder(btnEl,playEl,statusEl,label,o={}){
let rec=null,stream=null,chunks=[],url="",player=null,phase="idle";
const status=t=>{if(o.status)o.status(t);else if(statusEl)statusEl.textContent=txt(t);};
const setBtn=t=>{if(btnEl)btnEl.textContent=txt(t);};
const disableBtn=v=>{if(btnEl)btnEl.disabled=v;};
const disablePlay=v=>{if(playEl)playEl.disabled=v;};
const release=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}};
const ready=()=>{
phase="idle";rec=null;disableBtn(false);setBtn(label);
};
disablePlay(true);
if(btnEl)btnEl.addEventListener("click",async()=>{
if(phase==="starting"||phase==="stopping")return;
if(phase==="recording"){
phase="stopping";disableBtn(true);status("正在保存录音…");
try{rec.stop();}catch(_){release();ready();status("录音停止失败，请重试");}
return;
}
if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){
status("此浏览器不支持录音，请使用支持录音的浏览器并通过 HTTPS 或 localhost 打开");return;
}
if(o.allow&&!o.allow())return;
phase="starting";disableBtn(true);status("正在请求麦克风权限…");
try{
stream=await navigator.mediaDevices.getUserMedia({audio:true});
rec=new MediaRecorder(stream);chunks=[];
rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
rec.onerror=()=>{
phase="error";release();rec=null;disableBtn(false);setBtn(label);
status("录音失败，请重试");
};
rec.onstop=()=>{
const failed=phase==="error",mime=rec&&rec.mimeType;
release();ready();
if(failed)return;
if(!chunks.length){status("未录到声音，请重试");return;}
const blob=new Blob(chunks,{type:mime||chunks[0].type||"audio/webm"});
if(player){player.pause();player.src="";player=null;}
if(url)URL.revokeObjectURL(url);
url=URL.createObjectURL(blob);disablePlay(false);status("录音已保存，可以回放");
if(o.done)o.done();
};
rec.start();phase="recording";disableBtn(false);setBtn("停止录音");status("录音中…");
}catch(e){
release();ready();
status(e&&e.name==="NotAllowedError"?"麦克风权限被拒绝，请允许后重试":"无法使用麦克风，请检查设备或浏览器权限");
}
});
if(playEl)playEl.addEventListener("click",()=>{
if(!url)return;
if(player)player.pause();
player=new Audio(url);player.onended=()=>status("回放结束");
player.onerror=()=>status("回放失败，请重新录音");
status("正在回放…");
const p=player.play();if(p&&p.catch)p.catch(()=>status("回放失败，请重试"));
});
window.addEventListener("beforeunload",()=>{release();if(player)player.pause();if(url)URL.revokeObjectURL(url);});
}
function initRecorder(o){
const el=x=>typeof x==="string"?$(x):x;
makeRecorder(el(o.btn),el(o.play),el(o.state),o.label,o);
}
function practiceStatus(prefix=""){
if(!sel){set("shStatus","请选择一句开始练习");return;}
const a=obj(s.sent[String(sel.id)]),n=Math.max(0,Number(a.n)||0),st=a.st==="smooth"?"顺了":a.st==="awkward"?"还别扭":"未标记";
set("shStatus",(prefix?prefix+" · ":"")+`已练习 ${n} 次 · ${st}`);
}
function choose(x){
sel=x;set("shEn",x.en);set("shIpa",x.ipa);set("shNote",x.note);set("shCn",x.cn);
practiceStatus();renderSentences();
}
function renderTags(){
const f=$("tagFilter");if(!f)return;
const old=f.value;f.replaceChildren();
const add=(v,t)=>{const o=E("option","",t);o.value=v;f.append(o);};
add("all","全部");
Object.keys(tags).forEach(k=>add(k,tags[k]));
if([...f.options].some(x=>x.value===old))f.value=old;
f.addEventListener("change",renderSentences);
}
function renderSentences(){
const l=$("sentenceList");if(!l)return;
const f=$("tagFilter"),v=f?f.value:"all";l.replaceChildren();
ss.filter(x=>!v||v==="all"||arr(x.tags).includes(v)).forEach(x=>{
const r=E("div","sentenceItem"),a=obj(s.sent[String(x.id)]);
r.tabIndex=0;r.setAttribute("role","button");r.classList.toggle("cur",!!sel&&String(sel.id)===String(x.id));
r.append(E("div","en",x.en),E("div","ipa",x.ipa));
if(a.st==="smooth"||a.st==="awkward")r.append(E("span","badge "+a.st,a.st==="smooth"?"顺了":"还别扭"));
r.addEventListener("click",()=>choose(x));
r.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(x);}});
l.append(r);
});
}
function practice(st){
if(!sel)return;
const id=String(sel.id),a=obj(s.sent[id]);
s.sent[id]={st,n:Math.max(0,Number(a.n)||0)+1};save();renderSentences();practiceStatus();markDone("focus",5);
}
function initShadow(){
renderTags();renderSentences();
if(ss.length)choose(ss[0]);else practiceStatus();
on("shPlay1",()=>{if(sel)speak(sel.en,1,"s:"+sel.id);});
on("shPlay07",()=>{if(sel)speak(sel.en,.7,"s:"+sel.id);});
on("shSmooth",()=>practice("smooth"));on("shAwkward",()=>practice("awkward"));
initRecorder({btn:"shRecBtn",play:"shPlayMine",label:"录音",allow:()=>!!sel,status:practiceStatus});
}
function fluChoices(){
return [
...ss.map(x=>({key:"s:"+x.id,label:txt(x.en).slice(0,30),text:txt(x.en)})),
...ps.map(x=>({key:"p:"+x.id,label:txt(x.title),text:passageLines(x).join(" ")}))
];
}
function fluSaved(){
if(ft!==null)return;
const e=$("fluSelect"),x=e&&fluChoices().find(x=>x.key===e.value);
if(!x){set("fluInfo","请选择内容，然后开始计时");return;}
const b=Number(s.flu[x.key]),v=Number(s.fluLast[x.key]);
set("fluInfo",b>0?`最佳 ${b.toFixed(1)} 秒${v>0?" · 上次 "+v.toFixed(1)+" 秒":""}`:"尚无记录，点击开始计时");
}
function initFlu(){
const e=$("fluSelect");
if(e){
e.replaceChildren();
fluChoices().forEach(x=>{const o=E("option","",x.label);o.value=x.key;e.append(o);});
e.addEventListener("change",fluSaved);
}
dis("fluStop",true);fluSaved();
on("fluStart",()=>{
if(ft!==null)return;
const e=$("fluSelect"),x=e&&fluChoices().find(x=>x.key===e.value);
if(!x)return;
fl=x;ft=Date.now();dis("fluStart",true);dis("fluStop",false);dis("fluSelect",true);
set("fluInfo","计时中…读完后点击停止");
const p=ps.find(p=>"p:"+p.id===x.key);
if(p){const a=passageLines(p);series(a,null,null,a.map((_,i)=>"p:"+p.id+":"+(i+1)));}
else speak(x.text,1,x.key);
});
on("fluStop",()=>{
if(ft===null||!fl)return;
const sec=Math.max(.1,(Date.now()-ft)/1000),k=fl.key;
const prev=Number(s.fluLast[k])||Number(s.flu[k])||0,best=Number(s.flu[k])||0;
s.flu[k]=best>0?Math.min(best,sec):sec;s.fluLast[k]=sec;
let cmp="首次记录";
if(prev>0){
const d=prev-sec;
cmp=Math.abs(d)<.05?"与上次持平":`${d>0?"快了":"慢了"} ${Math.abs(d).toFixed(1)} 秒`;
}
ft=null;fl=null;save();stopSpeech();
dis("fluStart",false);dis("fluStop",true);dis("fluSelect",false);
set("fluInfo",`本次 ${sec.toFixed(1)} 秒 · ${cmp} · 最佳 ${Number(s.flu[k]).toFixed(1)} 秒`);
});
}
function renderIpa(){
const r=$("ipaGrid");if(!r)return;r.replaceChildren();
const groups=new Map();
arr(D2.ipa).forEach(x=>{if(!x)return;const g=txt(x.g)||"音标";if(!groups.has(g))groups.set(g,[]);groups.get(g).push(x);});
groups.forEach((a,g)=>{
const sec=E("section","ipaGroup"),cells=E("div","ipaCells");sec.append(E("h3","",g));
a.forEach(x=>{
const c=E("div","ipaCell"),ws=arr(x.words),sym=txt(x.sym).replace(/^\/|\/$/g,"");
c.append(B("/"+sym+"/",()=>{if(ws[0])speak(ws[0].w,1,"w:"+txt(ws[0].w).toLowerCase());}));
ws.forEach(w=>{
const row=E("div","ipaWord");
row.append(B(txt(w.w),()=>speak(w.w,1,"w:"+txt(w.w).toLowerCase())));
if(w.t)row.append(E("span","", " "+txt(w.t)));
c.append(row);
});cells.append(c);
});sec.append(cells);r.append(sec);
});
}
function renderGrammar(){
const r=$("grammarCards");if(!r)return;r.replaceChildren();
arr(D2.grammar).slice(0,3).forEach(x=>{
if(!x)return;const c=E("article","gcard");
c.append(E("h3","",x.title),E("p","point",x.point),E("p","ex",x.ex),E("p","note",x.note),B("读例句",()=>speak(x.ex,1)));
r.append(c);
});
}
function stopP2Timer(card){
if(card&&p2TimerCard!==card)return;
if(p2Timer!==null){clearInterval(p2Timer);p2Timer=null;}
p2TimerCard=null;
}
function startP2Timer(card,display,seconds){
stopP2Timer();
p2TimerCard=card;
const end=Date.now()+seconds*1000;
const update=()=>{
const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
if(remaining===0){
display.textContent="时间到";stopP2Timer(card);return;
}
display.textContent=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");
};
update();
p2Timer=setInterval(update,1000);
}
function renderSpeaking(){
const p1=$("p1List");
if(p1){
p1.replaceChildren();
arr(D3.speakingP1).filter(Boolean).forEach(x=>{
const card=E("article","spCard");
card.append(E("span","badge",x.topic),E("p","en"));
card.lastChild.append(E("strong","",x.q));
arr(x.model).forEach((line,j)=>{
const row=E("div","modelLine"),key="sp:"+x.id+":"+(j+1);
row.append(
E("div","en",line),
B("听 1.0",()=>speak(line,1,key)),
B("慢速 0.7",()=>speak(line,.7,key))
);
card.append(row);
});
p1.append(card);
});
}
const p2=$("p2List");
if(p2){
stopP2Timer();p2.replaceChildren();
arr(D3.speakingP2).filter(Boolean).forEach(x=>{
const card=E("article","spCard"),cues=E("ul","cueList");
arr(x.cue).forEach(cue=>cues.append(E("li","",cue)));
const timer=E("div","timerArea"),display=E("div","timerDisp","1:00");
timer.append(
display,
B("准备 1 分钟",()=>startP2Timer(card,display,60)),
B("讲述 2 分钟",()=>startP2Timer(card,display,120)),
B("停止",()=>stopP2Timer(card))
);
const recorder=E("div","recorderArea"),recBtn=B("录音",()=>{}),playBtn=B("回放我的录音",()=>{}),status=E("span","recStatus","");
status.setAttribute("aria-live","polite");
recorder.append(recBtn,playBtn,status);
card.append(E("h3","en",x.title),cues,timer,recorder);
p2.append(card);
makeRecorder(recBtn,playBtn,status,"录音");
});
}
const p3=$("p3List");
if(p3){
p3.replaceChildren();
arr(D3.speakingP3).filter(Boolean).forEach(x=>{
const row=E("div","p3Row");
row.append(E("span","en",x.q),document.createTextNode(" "),E("small","cn",x.link));
p3.append(row);
});
}
}
function renderWriting(){
const list=$("writingList");
if(list){
list.replaceChildren();
const patterns=arr(D3.writingPatterns).filter(Boolean);
[["Task 2","Task 2 高分句型"],["Task 1","Task 1 图表句型"]].forEach(([part,title])=>{
list.append(E("h3","",title));
patterns.filter(x=>x.part===part).forEach(x=>{
const card=E("article","wCard"),pattern=E("p","pattern");
pattern.append(E("strong","",x.pattern));
card.append(
E("span","badge",x.fn),
pattern,
E("p","ex",x.ex),
E("small","cn",x.cn),
B("读例句 1.0",()=>speak(x.ex,1,"wx:"+x.id)),
B("慢速 0.7",()=>speak(x.ex,.7,"wx:"+x.id))
);
list.append(card);
});
});
}
const table=$("linkerTable");
if(table){
table.replaceChildren();
arr(D3.linkers).filter(Boolean).forEach(x=>{
const row=E("div","linkRow");
row.append(E("strong","",x.fn),E("span",""," "+arr(x.words).join(" · ")));
table.append(row);
});
}
}
function init(){
D=obj(window.DATA);D2=obj(window.DATA2);D3=obj(window.DATA3);ss=arr(D.sentences).filter(Boolean);ps=arr(D.passages).filter(Boolean);base=arr(D.chunks).filter(Boolean);
tags=Object.assign({final:"词尾 -s/-ed",linking:"连读弱读",vowel:"长短元音",th:"/θ ð/"},obj(D2.tags));
roll();save();renderToday();renderInput();makeQueue();renderSrs();renderOutput();initLoop();initShadow();initFlu();renderIpa();renderGrammar();
makeIQueue();renderISrs();renderSpeaking();renderWriting();
on("addChunkBtn",()=>{
const c=$("newChunk"),e=$("newChunkEx");
if(addChunk(c&&c.value,e&&e.value)){if(c)c.value="";if(e)e.value="";}
});
on("stuckAddBtn",()=>{
const e=$("stuckInput");if(e&&addChunk(e.value,""))e.value="";
});
on("errAddBtn",()=>{
const e=$("errInput"),t=e&&e.value.trim();if(!t)return;
if(s.errors.length>=3){window.alert("最多抓 3 个，先删掉一个");return;}
s.errors.push(t);e.value="";save();renderErrors();
});
initRecorder({btn:"outRecBtn",play:"outPlayBtn",state:"outRecState",label:"开始录音",done:()=>markDone("output",18)});
setInterval(()=>{
if(roll()){save();renderToday();makeQueue();renderSrs();renderOutput();}
if(iRoll()){iSave();makeIQueue();renderISrs();}
},30000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
