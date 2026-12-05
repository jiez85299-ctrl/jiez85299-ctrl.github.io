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
s.dayLog=obj(s.dayLog);s.dayLog.invest=obj(s.dayLog.invest);s.dayLog.perf=obj(s.dayLog.perf);
s.passageQuiz=obj(s.passageQuiz);s.migration=arr(s.migration);s.stuckWords=arr(s.stuckWords).filter(x=>x&&txt(x.text).trim());
s.openedPassages=arr(s.openedPassages);s.lessonSet=Math.max(0,Math.floor(Number(s.lessonSet)||0));
s.selfCheck=obj(s.selfCheck);s.cefrCheck=obj(s.cefrCheck);s.mastery80=!!s.mastery80;
try{is=obj(JSON.parse(localStorage.getItem(IK)||"{}"));}catch(_){}
is={day:txt(is.day),srs:obj(is.srs),newCount:Math.max(0,Math.floor(Number(is.newCount)||0))};
function save(){try{localStorage.setItem(K,JSON.stringify(s));}catch(_){}}
function iSave(){try{localStorage.setItem(IK,JSON.stringify(is));}catch(_){}}
function roll(){
const d=date();let c=false;
if(s.day!==d){s.day=d;s.done={srs:false,input:false,output:false,focus:false};s.dayLog={invest:{},perf:{}};s.newCount=0;s.newDay=d;c=true;}
if(s.newDay!==d){s.newDay=d;s.newCount=0;c=true;}
return c;
}
function iRoll(){
const d=date();
if(is.day!==d){is.day=d;is.newCount=0;return true;}
return false;
}
function readJulebu(){
try{const j=obj(JSON.parse(localStorage.getItem("julebu-replica-v1")||"{}"));const cs=obj(j.courses);let passed=0,started=0,found=false;
Object.keys(cs).forEach(k=>{const c=obj(cs[k]);const n=parseInt(k,10);if(!n)return;found=true;if(c.lastIndex>0||c.completed)started=Math.max(started,n);if(c.completed&&!c.delayedRetest)passed=Math.max(passed,n);});
return{passed,started,found};}catch(_){return{passed:0,started:0,found:false};}
}
function readVocab(){
try{const v=obj(JSON.parse(localStorage.getItem("emilyAnkiV1")||"{}"));const cards=obj(v.cards);const now=Date.now();let due=0,found=false;
Object.keys(cards).forEach(k=>{const c=obj(cards[k]);found=true;if(c.state&&c.state!=="new"&&!c.suspended&&Number(c.due)<=now)due++;});
const nt=obj(v.newByDay);return{due,newToday:Math.max(0,Math.floor(Number(nt[date()])||0)),found};}catch(_){return{due:0,newToday:0,found:false};}
}
function passedLessons(){if(s.lessonSet>0)return s.lessonSet;return readJulebu().passed;}
function pastUnlocked(){return passedLessons()>=14&&!!s.mastery80;}
const PAST_CHUNKS=["went to school","had breakfast","saw a friend","bought some food","took a bus","made a cake","got up at seven","came home late","said thank you","did it yesterday","ate an egg","drank some tea","read a book","wrote a letter","drove to work","paid ten dollars","thought about it","told me the truth","found the key","gave me a bag"];
let _corpus=null;
function formCount(p){
if(!_corpus)_corpus=ss.map(x=>x.en).concat(ps.flatMap(x=>passageLines(x))).join(" ").toLowerCase();
const FORMSET=["like","want","need","have","can","will","would","should","was","were","went","bought","paid","is","are","get","go","make","eat","drink","read","see","take","come","say","do","live","work","cook"];
const stems=new Set(((txt(p.frame)+" "+txt(p.ex)).toLowerCase().match(/[a-z']+/g)||[]).filter(w=>FORMSET.includes(w)));
let n=0;stems.forEach(w=>{const m=_corpus.match(new RegExp("\\b"+w+"\\b","g"));n+=m?m.length:0;});
return n;
}
function promptUnlocked(p){
if(formCount(p)<3)return false;
if(p.need==="past")return pastUnlocked();
return true;
}
function stage3Unlocked(){return passedLessons()>=48;}
function chunkDueCount(){const a=pool(),now=Date.now();return a.filter(x=>own(s.srs,String(x.id))&&Number(obj(s.srs[String(x.id)]).due)<=now).length;}
function renderToday(){
if(roll())save();
["srs","input","output","focus","review"].forEach(k=>{const e=$("st-"+k);if(e){const st=stepStatus(k);e.textContent=st;e.classList.toggle("done",st.indexOf("✓")===0);}});
const p=Math.min(100,s.minutes/60/575*100),b=$("hoursBar");
if(b)b.style.width=p+"%";
set("hoursText",`投入时长累计 ${(s.minutes/60).toFixed(1)} 小时（只记投入，不代表学会；能力看下面四层记录）· 当前 A1+（雅思 ≈3.5–4.0，2026-11-28 实测）· 先以 500 投入小时为检查点，到时重测 CEFR 和四项再定`);
renderLayers();renderLoad();renderLessonCard();
}
function stepStatus(k){
const inv=!!s.dayLog.invest[k];
if(k==="input"){const q=s.dayLog.perf.quiz;if(q&&q.total)return `投入✓ · 理解题 ${q.score}/${q.total}（能力层）`;return inv?"投入✓ · 理解题还没答（不算完成）":"待完成";}
if(k==="output"){return inv?"✓ 已完成一轮（投入）":"待完成";}
if(k==="review"){return inv?"✓ 已复盘":"待复盘";}
return inv?"✓ 已投入":"待完成";
}
function renderLayers(){
const el=$("layersSummary");if(!el)return;el.replaceChildren();
const inv=Object.keys(s.dayLog.invest).filter(k=>s.dayLog.invest[k]);
const rows=[];
rows.push(["投入（打卡）",inv.length?`今天已投入：${inv.map(k=>({srs:"单词+语块",input:"听读",output:"开口",focus:"错点专练"})[k]||k).join("、")} · 累计 ${(s.minutes/60).toFixed(1)} 小时`:"今天还没开始。打卡只证明练过，不证明学会。"]);
const q=s.dayLog.perf.quiz;
rows.push(["当次独立表现",q&&q.total?`今天听读理解题 ${q.score}/${q.total}（先答后看、没看答案）`:"今天还没有独立表现记录：去答一篇短文的理解题，或做句乐部自测。"]);
const oldQuiz=Object.keys(s.passageQuiz).filter(id=>{const r=obj(s.passageQuiz[id]);return r.firstDay&&r.firstDay<date()&&r.day===date();});
rows.push(["延迟保持",oldQuiz.length?`今天复答了旧短文：${oldQuiz.join("、")}（隔天还能答对才算真记住）`:`延迟复述到期 ${loopDueItems().length} 句；旧短文第二天复答一次，答对才算保持住。`]);
const mig=s.migration[s.migration.length-1];
rows.push(["陌生迁移",mig?`最近一次陌生材料自测：${mig.day} · ${mig.id} 理解题 ${mig.score}/${mig.total}（共 ${s.migration.length} 次记录）`:"还没有陌生材料记录：每周用一篇没学过的短文自测一次（入口在下面）。"]);
rows.forEach(([t,v])=>{const r=E("div","layerRow");r.append(E("strong","",t),E("span","",v));el.append(r);});
}
function renderLoad(){
const el=$("loadSummary");if(!el)return;
const cd=chunkDueCount(),v=readVocab(),total=cd+(v.found?v.due:0);
let advice="总负荷正常，新卡照常开（单词+语块新卡合计上限 10/天）。";
if(v.found&&total>80)advice="总负荷过高：今天不开任何新卡，先清复习。";
else if(v.found&&total>40)advice="总负荷偏高：今天新卡减半。";
el.textContent=v.found?`今日待复习总量：语块 ${cd} + 单词 ${v.due} = ${total}（两套 SRS 合并计算）。${advice}`:`今日待复习：主站语块 ${cd}；单词工具的待复习数在单词工具里看（本机同浏览器打开过单词工具后这里会自动合并显示）。`;
}
function renderLessonCard(){
const el=$("lessonCard");if(!el)return;el.replaceChildren();
const passed=passedLessons(),cur=Math.min(55,passed+1),info=obj(window.LESSON_INFO)[String(cur)]||{};
const j=readJulebu();
el.append(E("p","","脊柱：其他三块只跟你正在学的这一课走。"));
el.append(E("p","",`进度来源：${s.lessonSet>0?"手动设置":j.found?"已自动读到句乐部进度":"还没读到句乐部进度（在本机浏览器打开过句乐部后会自动读；读不到时用下面手动设置）"} · 已真过 ${passed} 课 · 当前主线第 ${cur} 课`));
if(info.frame)el.append(E("p","","本课句型："+info.frame));
if(info.func)el.append(E("p","","交际功能："+info.func+"。脊柱按课走，但同一个功能会在听读、开口里换不同场景反复回收，不只出现一次。"));
if(arr(info.words).length)el.append(E("p","","本课词（单词工具会优先出这些）："+arr(info.words).join(" · ")));
el.append(E("p","",pastUnlocked()?"过去时开口题：已解锁 ✓（课次门槛＋掌握度门槛都过了）":"过去时开口题：锁定中。解锁要两个门槛都过：①句乐部第 13–14 课真过（自测＋延迟复测）；②现在时在新语境、无提示下正确率 ≥80%（下面勾选）。另有一条产出规则：任何句型先在输入材料里出现 ≥3 次，才许出对应的开口题。"));
const mrow=E("label","checkItem");const mcb=document.createElement("input");mcb.type="checkbox";mcb.checked=!!s.mastery80;
mcb.addEventListener("change",()=>{s.mastery80=mcb.checked;save();renderToday();renderLoopPrompt();});
mrow.append(mcb,E("span","","我已自测过：现在时句型换新场景、无提示说，正确率 ≥80%"));el.append(mrow);
if(passed>=10){
el.append(E("h3","","过去时先遣：20 个高频不规则动词，整块先记（先词块、后规则）"));
const pc=E("div","");
PAST_CHUNKS.forEach(c=>{pc.append(B(c,()=>speak(c,1)),document.createTextNode(" "));});
el.append(pc,E("p","","点一下能听发音。这些是整块记的，不拆规则；学到第 13–14 课时它们会变成你已经认识的老朋友。"));
}
const inp=$("lessonSetInput");if(inp&&document.activeElement!==inp)inp.value=s.lessonSet||"";
const note=$("lessonSetNote");if(note)note.textContent=s.lessonSet>0?`当前用手动设置：已真过第 ${s.lessonSet} 课。填 0 保存可恢复自动读取。`:"手动设置只在自动读不到时用：填你已经真过（自测+延迟复测都过）的最后一课课号。";
}
function markDone(k,m){
roll();
if(["srs","input","output","focus","review"].includes(k)&&!s.dayLog.invest[k]){s.dayLog.invest[k]=true;s.done[k]=true;s.minutes+=Math.max(0,Number(m)||0);save();}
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
[["core","精学轨 · 只用已学句型（跟当前课次走）"],["wide","泛听读轨 · 可超前一级，只抓大意、不考产出"]].forEach(([track,label])=>{
const group=ps.filter(p=>(p.track||"core")===track);
if(!group.length)return;
l.append(E("h3","",label));
group.forEach(p=>{
const c=E("article","passageCard");
const qz=obj(s.passageQuiz[p.id]);
c.append(E("h3","",p.title),E("div","level",p.level+(p.lesson?" · 句乐部第 "+p.lesson+" 课带":"")),E("p","",p.intro),
E("p","",qz.total?`理解题：${qz.score}/${qz.total} · ${qz.day}${qz.firstDay&&qz.firstDay<qz.day?" · 含延迟复答":""}`:"理解题：还没答（听读完成以答对为准，不以播完为准）"),
B("读+听",()=>openPassage(p)));
l.append(c);
});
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
nodes.forEach((sp,i)=>{sp.addEventListener("click",()=>{played.add(i);if(played.size>=Math.max(1,Math.ceil(a.length*0.8)))markDone("input",20);});});
r.append(B("整篇朗读",()=>series(a,nodes,()=>markDone("input",20),a.map((_,i)=>"p:"+p.id+":"+(i+1)))),body,B("我听完＋跟读了 · 记投入",()=>markDone("input",20)));
if(!s.openedPassages.includes(p.id)){s.openedPassages.push(p.id);save();}
const quizBox=E("div","quizBox");r.append(quizBox);renderQuiz(p,quizBox,false);
}
function renderQuiz(p,box,testMode){
box.replaceChildren();
const qs=arr(p.quiz);
box.append(E("h3","",testMode?"陌生材料自测 · 理解题（先答完再看答案）":"理解题 · 先答完再看答案（答对才算听读完成）"));
if(!qs.length){box.append(E("p","","这篇还没有理解题。"));return;}
const picks=new Array(qs.length).fill(-1);
qs.forEach((q,qi)=>{
const qd=E("div","quizQ");qd.append(E("p","",`第 ${qi+1} 题：${q.q}`));
arr(q.options).forEach((op,oi)=>{
const b=B(op,()=>{picks[qi]=oi;qd.querySelectorAll("button").forEach(x=>x.classList.remove("picked"));b.classList.add("picked");});
if(picks[qi]===oi)b.classList.add("picked");
qd.append(b);
});
box.append(qd);
});
const result=E("p","");result.setAttribute("role","status");
box.append(B("提交答案 · 看结果",()=>{
if(picks.some(x=>x<0)){result.textContent="先把每题都选一个答案。";return;}
let score=0;qs.forEach((q,qi)=>{if(picks[qi]===Number(q.answer))score++;});
const prev=obj(s.passageQuiz[p.id]);
s.passageQuiz[p.id]={score,total:qs.length,day:date(),firstDay:prev.firstDay||date(),tries:Math.max(0,Number(prev.tries)||0)+1};
s.dayLog.perf.quiz={id:p.id,score,total:qs.length};
if(testMode)s.migration.push({day:date(),id:p.id,score,total:qs.length});
save();markDone("input",20);renderInput();
box.replaceChildren(E("h3","",`结果：${score}/${qs.length}`),E("p","",score>=Math.ceil(qs.length*2/3)?"达到完成线（至少对 2/3）✓ 这次听读记为能力层完成。":"还没到完成线（至少对 2/3）：看下面解析，再读一遍原文，明天复答一次。"));
qs.forEach((q,qi)=>{
const d=E("div","quizQ");
d.append(E("p","",`第 ${qi+1} 题：${q.q}`),E("p","",`正确答案：${arr(q.options)[Number(q.answer)]||""}`),E("p","",q.why||""));
box.append(d);
});
}),result);
}
function pool(){
const m=new Map();[...base,...s.custom].forEach(x=>{if(x&&x.id!=null&&txt(x.chunk).trim())m.set(String(x.id),x);});
return [...m.values()];
}
function makeQueue(){
roll();const a=pool(),now=Date.now();
const due=a.filter(x=>own(s.srs,String(x.id))&&Number(obj(s.srs[String(x.id)]).due)<=now)
.sort((a,b)=>Number(obj(s.srs[String(a.id)]).due)-Number(obj(s.srs[String(b.id)]).due));
const cap=Math.max(0,Math.min(5,10-readVocab().newToday));const fresh=a.filter(x=>!own(s.srs,String(x.id))).slice(0,Math.max(0,cap-s.newCount));
q=[...due,...fresh].map(x=>String(x.id));cur=null;reveal=false;qd=s.day;
}
function srsStats(){
const a=pool(),now=Date.now(),n=a.filter(x=>own(s.srs,String(x.id))&&Number(obj(s.srs[String(x.id)]).due)<=now).length;
set("srsStats",`待复习 ${n} · 今日新语块 ${s.newCount}（与单词工具新词合并上限 10/天）· 总卡 ${a.length}`);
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
if(!stage3Unlocked()){
set("iSrsStats","阶段锁：阶段三（句乐部第 48 课起）解锁 · 当前已真过 "+passedLessons()+" 课");
const c0=$("iSrsCard");if(c0){c0.replaceChildren();c0.onclick=null;c0.append(E("div","","雅思词块 48 张（B2+）先锁起来：现在看是天书，学到阶段三它们才是“下一级”。目录：学术高频 + 8 大话题词块包。"));}
const b0=$("iSrsBtns");if(b0)b0.replaceChildren();
return;
}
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
const LOOP_PROMPTS=(window.DATA4&&Array.isArray(window.DATA4.prompts)&&window.DATA4.prompts.length)?window.DATA4.prompts:[
{cn:"介绍一下你的家人。",kw:["mother","father","family"],frame:"My mother is ___. My father is ___.",ex:"My mother is a teacher. My father is a driver.",need:null,unlock:null},
{cn:"说说你最喜欢的食物。",kw:["like","food","eat"],frame:"I like ___. I don't like ___. I want to eat ___ today.",ex:"I like rice. I don't like fish. I want to eat rice today.",need:null,unlock:null},
{cn:"说说你今天的计划。",kw:["today","want to","need to"],frame:"Today I want to ___. I need to ___.",ex:"Today I want to read English. I need to work.",need:null,unlock:null}
];
function unlockedPrompts(){return LOOP_PROMPTS.filter(promptUnlocked);}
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
const pool=unlockedPrompts();
const g=$("loopGateInfo");if(g)g.textContent=`已解锁 ${pool.length} 题（只用你学过的句型）· 锁定 ${LOOP_PROMPTS.length-pool.length} 题（过去时题，句乐部第 13–14 课真过后解锁）· 当前已真过 ${passedLessons()} 课`;
if(!pool.length){e.replaceChildren(E("div","cn","暂无已解锁题"));return;}
if(loopPromptIdx>=pool.length)loopPromptIdx=0;
const p=pool[loopPromptIdx];
e.replaceChildren(E("div","cn",p.cn),E("div","","关键词："+arr(p.kw).join(" · ")),
p.frame?E("div","frame","句架（照着替换就能说）："+p.frame):E("div",""),
p.ex?E("div","ex","例句："+p.ex):E("div",""),E("div","","这个句型在你的输入材料里已出现约 "+formCount(p)+" 次（≥3 次才出产出题）"));
}
function addStuck(text){
text=txt(text).trim();if(!text)return;
if(!s.stuckWords.some(x=>txt(x.text)===text))s.stuckWords.push({text,day:date()});
save();renderStuckList();
}
function renderStuckList(){
const l=$("stuckList");if(!l)return;l.replaceChildren();
l.append(E("h3","",`卡住登记 · 需求清单（共 ${s.stuckWords.length} 条）`));
if(!s.stuckWords.length){l.append(E("p","","还没有登记。想说却说不出的词，记在这里——它就是你下一阶段要学的东西，不是错。"));return;}
s.stuckWords.forEach((x,i)=>{
const r=E("div","");r.append(E("span","",x.text+" "),E("span","badge",x.day),B("删除",()=>{s.stuckWords.splice(i,1);save();renderStuckList();}));
l.append(r);
});
}
function initLoop(){
renderLoopPrompt();renderLoopDue();renderLoopSaved();renderStuckList();
on("loopNewPrompt",()=>{
const pool=unlockedPrompts();if(pool.length<2)return;
loopPromptIdx=(loopPromptIdx+1+Math.floor(Math.random()*(pool.length-1)))%pool.length;renderLoopPrompt();
});
initRecorder({btn:"loopRecBtn",play:"loopPlayBtn",state:"loopRecState",label:"开始录音"});
on("loopSaveTranscript",()=>{
const t=$("loopTranscript"),e=$("loopStuck");
s.loopLast={transcript:t?txt(t.value):"",stuck:e?txt(e.value):"",day:date()};
if(e&&e.value.trim())addStuck(e.value.trim());
save();set("loopTranscriptState","已保存 ✓ 卡住的词已登记进需求清单。对照录音改完第 ④ 步的重点错，再去第 ⑤ 步重说一遍。");
});
on("loopSaveSentence",()=>{
const e=$("loopSentence"),t=e&&e.value.trim();if(!t)return;
s.loop.push({text:t,added:date(),stage:0,done:false});save();e.value="";
set("loopSentenceState","已存入 ✓ 明天会提醒你复述这一句。");
renderLoopDue();renderLoopSaved();markDone("output",15);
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
function renderPOS(){
const r=$("posCards");if(r){r.replaceChildren();
arr(D2.pos).filter(Boolean).forEach(x=>{
const c=E("article","gcard");
const h=E("h3","",x.title);if(x.abbr)h.append(E("span","badge",x.abbr));
c.append(h,E("p","point",x.point),E("p","ex",x.ex),E("p","note",x.note),B("读例句",()=>speak(txt(x.ex).replace(/[\[\]]/g,""),1)));
r.append(c);});}
const q=$("posQuiz");if(!q)return;q.replaceChildren();
const items=arr(D2.posQuiz).filter(Boolean);if(!items.length)return;
let idx=0,score=0;
const head=E("p","note",""),box=E("div","");
q.append(head,box);
function draw(){
box.replaceChildren();
if(idx>=items.length){head.textContent="练完了："+score+" / "+items.length+" 题答对。错的词性回上面卡片再看一眼就行。";const again=B("再练一轮",()=>{idx=0;score=0;draw();});box.append(again);return;}
const it=items[idx];
head.textContent="第 "+(idx+1)+" / "+items.length+" 题 · 已答对 "+score;
box.append(E("p","ex",it.s),E("p","point",it.q));
const row=E("div","");
txt(it.s).split(/\s+/).filter(Boolean).forEach(w=>{
const clean=w.replace(/[^A-Za-z']/g,"");
row.append(B(w,()=>{
if(clean.toLowerCase()===txt(it.a).toLowerCase()){score++;idx++;draw();}
else{head.textContent="不对，再想想："+it.q;}
}));});
box.append(row);}
draw();
}
function renderGrammar(){
const r=$("grammarCards");if(!r)return;r.replaceChildren();
const passed=passedLessons();
const all=arr(D2.grammar).filter(Boolean).slice().sort((a,b)=>(Number(a.lesson)||0)-(Number(b.lesson)||0));
all.filter(x=>(Number(x.lesson)||0)<=passed).forEach(x=>{
const c=E("article","gcard");
c.append(E("h3","",x.title),E("p","point",x.point),E("p","ex",x.ex),E("p","note",x.note),E("p","note","句乐部第 "+(Number(x.lesson)||0)+" 课"),B("读例句",()=>speak(x.ex,1)));
r.append(c);
});
const locked=all.filter(x=>(Number(x.lesson)||0)>passed);
if(locked.length)r.append(E("p","","还有 "+locked.length+" 张语法卡 · 下一张在句乐部第 "+(Number(locked[0].lesson)||0)+" 课解锁 · 当前已真过 "+passed+" 课"));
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
if(!stage3Unlocked()){
[["p1List","Part 1 高频题 12 题（B2 范文）"],["p2List","Part 2 话题卡 6 张"],["p3List","Part 3 示例 4 题"]].forEach(([id,label])=>{
const el=$(id);if(el){el.replaceChildren();el.append(E("p","",label+" · 阶段锁：阶段三（句乐部第 48 课起）解锁，当前已真过 "+passedLessons()+" 课。"));}
});
return;
}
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
if(!stage3Unlocked()){
const list0=$("writingList");if(list0){list0.replaceChildren();list0.append(E("p","","写作句型 20 条 · 阶段锁：阶段三（句乐部第 48 课起）解锁，当前已真过 "+passedLessons()+" 课。阶段二先练“写→改→重写”回路（见首页排期）。"));}
const t0=$("linkerTable");if(t0)t0.replaceChildren();
return;
}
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
function renderSelfTest(){
const el=$("selfTestCard");if(!el)return;el.replaceChildren();
const unseen=ps.filter(p=>!s.openedPassages.includes(p.id)&&!obj(s.passageQuiz[p.id]).total);
const wideFirst=unseen.find(p=>(p.track||"core")==="wide")||unseen[0];
el.append(E("p","",`每周一次：用一篇没学过的同级短文自测。${unseen.length?`还有 ${unseen.length} 篇没打开过。`:"短文都打开过了，用最久没答的一篇复测。"}`));
if(wideFirst)el.append(B("开始本周陌生材料自测",()=>{
const r=$("passageReader");openPassage(wideFirst);
const qb=r&&r.querySelector(".quizBox");if(qb){renderQuiz(wideFirst,qb,true);}
const sec=$("sec-input");if(sec)sec.scrollIntoView({behavior:"smooth"});
}));
const cefr=(window.DATA4&&arr(window.DATA4.cefrA2).length)?arr(window.DATA4.cefrA2):["我能用简单句子介绍我的家人","我能问价格并听懂简单的回答","我能说我每天做的事","我能说我喜欢和不喜欢的东西","我能听懂很慢、很清楚的日常短句","我能读懂简单的短文并找到主要信息","我能写几句简单的话介绍自己","我能用过去时说昨天做的事（学到第 13 课后）"];
el.append(E("h3","","CEFR A2 自查（每 4–6 周过一遍，勾选你不看材料、独立能做到的）"));
const cc=obj(s.cefrCheck);const cset=new Set(arr(cc.items).map(Number));
cefr.forEach((t,i)=>{
const lab=E("label","checkItem");const cb=document.createElement("input");cb.type="checkbox";cb.checked=cset.has(i);
cb.addEventListener("change",()=>{const st=new Set(arr(obj(s.cefrCheck).items).map(Number));if(cb.checked)st.add(i);else st.delete(i);s.cefrCheck={day:date(),items:[...st]};save();});
lab.append(cb,E("span","",t));el.append(lab);
});
const warns=(window.DATA4&&arr(window.DATA4.selfcheck).length)?arr(window.DATA4.selfcheck):["熟句子全对，但换一篇没学过的同级短文就看不懂主要意思","单词卡越学越多，但新短文的理解题分数不涨","看得懂的句子，听的时候听不出来","改过的错，下次同类题还犯","只能照着例句说，换一个词就说不出来","一周里新课学了不少，但旧课抽测开始掉链子"];
el.append(E("h3","","学歪预警清单（每周自测时过一遍）"));
const sc=obj(s.selfCheck);const sset=new Set(arr(sc.items).map(Number));let anyWarn=false;
warns.forEach((t,i)=>{
const lab=E("label","checkItem");const cb=document.createElement("input");cb.type="checkbox";cb.checked=sset.has(i);if(cb.checked)anyWarn=true;
cb.addEventListener("change",()=>{const st=new Set(arr(obj(s.selfCheck).items).map(Number));if(cb.checked)st.add(i);else st.delete(i);s.selfCheck={day:date(),items:[...st]};save();renderSelfTest();});
lab.append(cb,E("span","",t));el.append(lab);
});
if(anyWarn)el.append(E("p","warnNote","⚠ 勾中任一条：先停新课一周，只做旧课回收（句乐部旧课混抽 + 旧短文复答 + 延迟复述），下周再测一次。"));
}
function init(){
if(window.AUDIO2){window.AUDIO=Object.assign({},obj(window.AUDIO),obj(window.AUDIO2));}
if(window.AUDIO_A1){window.AUDIO=Object.assign({},obj(window.AUDIO),obj(window.AUDIO_A1));}
D=obj(window.DATA);D2=obj(window.DATA2);D3=obj(window.DATA3);ss=arr(D.sentences).filter(Boolean);ps=arr(D.passages).filter(Boolean);base=arr(D.chunks).filter(Boolean);
tags=Object.assign({final:"词尾 -s/-ed",linking:"连读弱读",vowel:"长短元音",th:"/θ ð/"},obj(D2.tags));
roll();save();renderToday();renderInput();makeQueue();renderSrs();renderOutput();initLoop();initShadow();initFlu();renderIpa();renderPOS();renderGrammar();
makeIQueue();renderISrs();renderSpeaking();renderWriting();renderSelfTest();
on("loopReviewBtn",()=>{
const f=$("loopFocus");
s.reviewLog={day:date(),focus:f?txt(f.value):""};markDone("review",0);save();
set("loopReviewState","今日复盘已记 ✓ 重点错："+(s.reviewLog.focus||"（在上面填了重点错更好）"));
});
on("lessonSetBtn",()=>{
const inp=$("lessonSetInput");const v=inp?Math.max(0,Math.min(55,Math.floor(Number(inp.value)||0))):0;
s.lessonSet=v;save();renderToday();renderLoopPrompt();renderISrs();renderSpeaking();renderWriting();
});
on("addChunkBtn",()=>{
const c=$("newChunk"),e=$("newChunkEx");
if(addChunk(c&&c.value,e&&e.value)){if(c)c.value="";if(e)e.value="";}
});
on("stuckAddBtn",()=>{
const e=$("stuckInput");if(e&&e.value.trim()){addStuck(e.value.trim());if(addChunk(e.value,""))e.value="";}
});
on("errAddBtn",()=>{
const e=$("errInput"),t=e&&e.value.trim();if(!t)return;
if(s.errors.length>=3){window.alert("最多抓 3 个，先删掉一个");return;}
s.errors.push(t);e.value="";save();renderErrors();
});
initRecorder({btn:"outRecBtn",play:"outPlayBtn",state:"outRecState",label:"开始录音",done:()=>markDone("output",15)});
setInterval(()=>{
if(roll()){save();renderToday();makeQueue();renderSrs();renderOutput();}
if(iRoll()){iSave();makeIQueue();renderISrs();}
},30000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
