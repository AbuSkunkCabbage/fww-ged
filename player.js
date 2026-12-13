if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
const CFG=window.FWW_CONFIG||{};
const NAME=window.FWW_NAME||new URLSearchParams(location.search).get("content")||"";
const SKEY="fww_v2_"+NAME,QKEY="fww_v2_pending";
let C=null,S={step:-1,ans:{},el:{},t0:null,start:null,sub:false,id:null,sent:false};
const RULES_HTML=`<div class="rule"><b>School rules &mdash; read before you begin:</b><br>
&bull; Stay on THIS page the whole time. Do NOT open Safari, the web, other apps, or games during school hours.<br>
&bull; The only break is the 10-minute break built into today&rsquo;s work. Step outside, then come straight back.<br>
&bull; If you are stuck, tap &ldquo;I&rsquo;m stuck&rdquo; for a hint, or go find your dad or another trusted adult in person. Do not guess just to finish.<br>
&bull; Answer honestly. This is how you learn, not a grade.<br>
&bull; At the end, tap <b>Finish</b> so your work is sent, then tell your dad your code for the day.</div>`;
const ld=()=>{try{S=Object.assign(S,JSON.parse(localStorage.getItem(SKEY)||"{}"))}catch(e){}};
const sv=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};
const esc=s=>(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const key=(p,b)=>`p${p.number}_q${b.number}`;
const ea=s=>esc(s).replace(/"/g,"&quot;");
function mon(){S.mon=S.mon||{away:[],vids:[],pastes:[]};return S.mon}
function vid(el){const m=mon();m.vids.push({at:new Date().toISOString(),step:S.step,title:el.dataset.t,kind:el.dataset.k});m.vopen={title:el.dataset.t,at:Date.now()};sv()}
function gone(){if(!C||S.sub||S.step<0||S.hid)return;tick();S.t0=null;S.hid=Date.now();sv()}
function back(r){if(!C||S.sub||!S.hid)return;const m=mon(),st=S.hid,sec=Math.round((Date.now()-st)/1000);S.hid=null;if(S.step>=0)S.t0=Date.now();
 let vo=null;
 if(sec>=3){vo=m.vopen&&Math.abs(st-m.vopen.at)<120000?m.vopen.title:null;m.away.push({left:new Date(st).toISOString(),secs:sec,step:S.step,video:vo,reload:!!r});if(m.away.length>150)m.away.shift()}
 m.vopen=null;
 const brk=S.step>=0&&C.pomodoros[S.step]&&C.pomodoros[S.step].brk;
 if(!r&&sec>=25&&!vo&&!brk&&S.step>=0){S.warn={secs:sec};sv();draw();return}
 sv()}
function warnDismiss(){S.warn=null;if(S.step>=0)S.t0=Date.now();sv();draw();scrollTo(0,0)}
document.addEventListener("visibilitychange",()=>document.hidden?gone():back());
addEventListener("pagehide",gone);
addEventListener("paste",()=>{if(S.sub||!C)return;const m=mon();m.pastes.push({at:new Date().toISOString(),step:S.step});if(m.pastes.length>100)m.pastes.shift();sv()});
function blk(p,b){const k=key(p,b),v=S.ans[k],d=S.sub?"disabled":"";
 switch(b.type){
 case"rule":return`<div class="rule">${b.content}</div>`;
 case"passage":return`<div class="passage">${b.content}</div>`;
 case"video":return`<div class="card vid"><div class="vh">&#9654; ${esc(b.when||"Watch")} &middot; ${esc(b.min)}</div><b>${esc(b.title)}</b><br><a class="vbtn" href="${esc(b.url)}" target="_blank" rel="noopener" data-t="${ea(b.title)}" data-k="${ea(b.when||"video")}" onclick="vid(this)">Watch the video</a><div class="vh">It opens in a new tab. Come back here when it ends, then write your note below.</div></div>`;
 case"question_mc":return`<div class="card"><span class="q">Q${b.number}.</span> ${b.question}`+b.choices.map(c=>{const L=c.slice(0,1);return`<label class="choice ${v===L?"on":""}" onclick="${S.sub?"":`pick('${k}','${L}')`}">${c}</label>`}).join("")+hb(k,b)+`</div>`;
 case"question_num":return`<div class="card"><span class="q">Q${b.number}.</span> ${b.question}<input type="text" inputmode="decimal" autocomplete="off" ${d} value="${esc(v||"")}" oninput="put('${k}',this.value)" placeholder="Type your answer${b.unit?" ("+b.unit+")":""}">${hb(k,b)}</div>`;
 case"question_open":return`<div class="card"><span class="q">Q${b.number}.</span> ${b.req?`<span class="req">Required${b.req>1?" &middot; at least "+b.req+" words":""}</span> `:""}${b.question}<textarea rows="${Math.max(3,Math.min(9,b.lines||3))}" ${d} oninput="put('${k}',this.value)" placeholder="Type here&hellip;">${esc(v||"")}</textarea>${hb(k,b)}</div>`;
 case"question_scale":return`<div class="card"><span class="q">Q${b.number}.</span> ${b.question}<div class="scale">`+[1,2,3,4,5].map(n=>`<button class="${v==n?"on":""}" ${d} onclick="pick('${k}',${n})">${n}</button>`).join("")+`</div><div class="lbl"><span>1 = ${b.low}</span><span>5 = ${b.high}</span></div></div>`;
 default:return""}}
const WHY=["I don't know the first step","It is too long","I am tired","I don't understand the words","I don't want to do this one"];
function fb(k){for(const p of C.pomodoros)for(const b of p.content)if(/^question_/.test(b.type)&&key(p,b)===k)return b}
function hb(k,b){if(!b.hints)return"";const h=(S.help||{})[k];
 if(!h)return`<div class="stk"><button class="s" onclick="stuck('${k}')">&#10067; I&rsquo;m stuck &ndash; help me</button></div>`;
 return`<div class="stk">`+b.hints.slice(0,h.lvl).map((t,i)=>`<div class="hint"><b>Hint ${i+1}:</b> ${t}</div>`).join("")+(h.lvl<b.hints.length?`<button class="s" onclick="stuck('${k}')">Another hint</button>`:"")+(b.hvideo?`<div><a class="vbtn" href="${esc(b.hvideo.url)}" target="_blank" rel="noopener" data-t="${ea(b.hvideo.title)}" data-k="help" onclick="vid(this)">&#9654; Watch: ${esc(b.hvideo.title)}</a></div>`:"")+`<div class="vh">What is hard about this one? (Pick one if you leave it blank.)</div>`+WHY.map((w,i)=>`<label class="choice ${h.why===w?"on":""}" onclick="${S.sub?"":`why('${k}',${i})`}">${w}</label>`).join("")+`</div>`}
function stuck(k){if(S.sub)return;S.help=S.help||{};const h=S.help[k]||(S.help[k]={lvl:0});h.lvl=Math.min(fb(k).hints.length,h.lvl+1);sv();draw()}
function why(k,i){S.help=S.help||{};(S.help[k]=S.help[k]||{lvl:1}).why=WHY[i];sv();draw()}
const BRK_SECS=600;
const JUNK=/^(none|nothing|no|nope|nah|n\/?a|na|idk|i ?do ?n[o']?t ?know|dunno|nil|null|ok|okay|yes|yep|good|fine|same|-+|\.+|\?+)$/i;
function wc(s){return String(s||"").trim().split(/\s+/).filter(w=>/[A-Za-z0-9]/.test(w)).length}
function reqBad(p,b){const v=S.ans[key(p,b)];if(b.type!=="question_open")return v===undefined||v===null||String(v).trim()==="";
 const t=String(v||"").trim().replace(/[.!?,;:]+$/,"").trim();return JUNK.test(t)||wc(t)<(b.req||1)}
function brkLeft(){const p=C.pomodoros[S.step];if(!p||!p.brk||S.sub)return 0;S.brk=S.brk||{};if(!S.brk[S.step]){S.brk[S.step]=Date.now();sv()}return Math.max(0,Math.ceil(BRK_SECS-(Date.now()-S.brk[S.step])/1000))}
function gate(){if(S.sub)return true;const p=C.pomodoros[S.step];
 const bl=brkLeft();if(bl>0){S.gateMsg="The break is not over yet. Stand up, step outside or to a window, drink water. Next opens in "+Math.ceil(bl/60)+" minute(s).";sv();draw();return false}
 const rq=p.content.filter(b=>/^question_/.test(b.type)&&b.req&&reqBad(p,b));
 if(rq.length){S.gateMsg="Answer these in your own words before you go on: "+rq.map(b=>"Q"+b.number+(b.type==="question_open"&&b.req>1?" (at least "+b.req+" words)":"")).join(", ")+". &ldquo;None&rdquo;, &ldquo;idk&rdquo; or a blank is not accepted.";sv();draw();return false}
 const bl2=p.content.filter(b=>b.hints&&/^question_/.test(b.type)&&!String(S.ans[key(p,b)]??"").trim());
 const need=bl2.filter(b=>!((S.help||{})[key(p,b)]||{}).why);
 if(!need.length){S.gateMsg="";return true}
 S.help=S.help||{};need.forEach(b=>{const k=key(p,b);if(!S.help[k])S.help[k]={lvl:1}});
 S.gateMsg=need.length+" answer(s) are empty. Read the hint under each empty one and try again. If you still leave it blank, tap what is hard about it.";sv();draw();return false}
function pick(k,v){if(S.sub)return;S.ans[k]=v;sv();draw()}
function put(k,v){if(S.sub)return;S.ans[k]=v;sv()}
function tick(){if(S.t0){const e=Math.floor((Date.now()-S.t0)/1000);S.el[S.step]=(S.el[S.step]||0)+e;S.t0=Date.now()}}
function go(n){if(S.step>=0&&n>S.step&&!gate())return;S.gateMsg="";if(S.step>=0)tick();S.step=n;S.t0=Date.now();if(!S.start)S.start=Date.now();sv();draw();scrollTo(0,0)}
function pack(){tick();const q=[];C.pomodoros.forEach(p=>p.content.forEach(b=>{if(/^question_/.test(b.type))q.push({pom:p.number,subject:p.subject,number:b.number,type:b.type,question:b.question,response:S.ans[key(p,b)]===undefined?null:S.ans[key(p,b)],stuck:(S.help||{})[key(p,b)]||null})}));
 return{content_name:NAME,device_id:S.id,started_at:new Date(S.start||Date.now()).toISOString(),submitted_at:new Date().toISOString(),seconds_per_section:S.el,monitor:(()=>{const m=JSON.parse(JSON.stringify(S.mon||{away:[],vids:[],pastes:[]}));delete m.vopen;m.away_total_secs=m.away.reduce((a,x)=>a+x.secs,0);m.version=1;return m})(),responses:q}}
async function post(r){if(!CFG.SUBMIT_URL)return false;try{const x=await fetch(CFG.SUBMIT_URL,{method:"POST",headers:{"Content-Type":"application/json","X-FWW-Token":CFG.SUBMIT_TOKEN||""},body:JSON.stringify(r)});return x.ok}catch(e){return false}}
function queue(r){try{const q=JSON.parse(localStorage.getItem(QKEY)||"[]");q.push(r);localStorage.setItem(QKEY,JSON.stringify(q))}catch(e){}}
async function flush(){let q=[];try{q=JSON.parse(localStorage.getItem(QKEY)||"[]")}catch(e){}if(!q.length||!CFG.SUBMIT_URL)return;const rest=[];for(const r of q){if(!(await post(r)))rest.push(r)}localStorage.setItem(QKEY,JSON.stringify(rest));if(!rest.length&&S.sub){S.sent=true;sv();draw()}}
async function finish(){if(!gate())return;S.id=S.id||("d"+Math.random().toString(36).slice(2,10));const r=pack();S.sub=true;S.final=r;sv();draw();const ok=await post(r);if(ok){S.sent=true}else{queue(r)}sv();draw()}
function dl(){const b=new Blob([JSON.stringify(S.final,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=NAME+"_RESULTS.json";document.body.appendChild(a);a.click();a.remove()}
function draw(){const a=document.getElementById("app"),n=C.pomodoros.length;
 if(S.warn){const mins=Math.round(S.warn.secs/60);a.innerHTML=`<div class="warn"><div style="font-size:54px">&#9888;</div><h1>Stay on this page</h1><p>You left this page for about ${mins>=1?mins+" minute(s)":S.warn.secs+" seconds"}. During school hours you may not open Safari, the web, other apps, or games.</p><p>The only break is the one built into today&rsquo;s work. If you need help, go find your dad or another trusted adult in person.</p><button onclick="warnDismiss()">I am back and on task</button></div>`;return}
 if(S.sub){const sent=S.sent;a.innerHTML=`<div class="done"><div class="big">&#10003;</div><h1>You&rsquo;re finished!</h1><p>You have completed <b>${C.meta.day_name}</b>.</p><div class="st ${sent?"ok":"wait"}">${sent?"Your work has been sent.":"Saved on this iPad. It will send by itself as soon as there is a connection. Keep the iPad online."}</div><div class="card"><p>Your code for today is:</p><div class="code">${C.meta.done_code||"&mdash;"}</div><p>Tell your dad this code so he knows you finished the whole day.</p></div><button class="s" onclick="dl()">Download backup copy</button><p style="color:#777">You may close the app now.</p></div>`;return}
 if(S.step===-1){a.innerHTML=`<h1>${C.meta.day_name}</h1><div class="meta"><span>${C.meta.date_display}</span><span>Week ${C.meta.week}</span></div><div class="card"><h2>${C.cover.woman_name}</h2><div style="font-size:.85em;color:#777">${C.cover.woman_dates} &middot; ${C.cover.woman_country}</div><p>${C.cover.woman_bio}</p><div class="quote">&ldquo;${C.cover.quote}&rdquo;<br><small>&mdash; ${C.cover.quote_source}</small></div><b>Today:</b><ul>${C.cover.pomodoro_overview.map(o=>`<li>${o}</li>`).join("")}</ul><div class="vh" style="color:#777">Note: this page records when you leave it, for how long, when you open a video, and when you paste text. It cannot see which sites or apps you use.</div></div>`+RULES_HTML+`<div class="row"><span></span><button class="p" onclick="go(0)">Begin &rarr;</button></div>`;return}
 const p=C.pomodoros[S.step],last=S.step===n-1;
 a.innerHTML=`<div class="meta"><span>Part ${S.step+1} of ${n}</span><span>${p.timer}</span></div><div class="bar"><div class="fill" style="width:${Math.round(S.step/n*100)}%"></div></div><h2>${p.subject}</h2>${S.gateMsg?`<div class="st wait">${S.gateMsg}</div>`:""}${p.brk&&!S.sub?(()=>{const l=brkLeft();return l>0?`<div class="st wait" id="brkc">Break time left: ${Math.floor(l/60)}:${String(l%60).padStart(2,"0")}. Next opens when the break is over.</div>`:`<div class="st ok">Break finished. Welcome back &mdash; tap Next.</div>`})():""}${p.content.map(b=>blk(p,b)).join("")}<div class="row"><button class="s" onclick="go(${S.step-1})" ${S.step===0?"disabled":""}>&larr; Back</button>`+(last?`<button class="p" onclick="finish()">Finish &amp; Send &#10003;</button>`:`<button class="p" onclick="go(${S.step+1})">Next &rarr;</button>`)+`</div>`}
(async function(){if(!NAME){document.getElementById("app").textContent="No session chosen.";return}
 try{const r=await fetch(`content/${NAME}.json`);if(!r.ok)throw 0;C=await r.json()}catch(e){document.getElementById("app").innerHTML=`<div class="card">Could not load this session. Connect once, then reload. <a href="index.html">Back</a></div>`;return}
 ld();back(true);draw();flush();setInterval(()=>{if(C&&!S.sub&&!S.warn&&S.step>=0&&C.pomodoros[S.step]&&C.pomodoros[S.step].brk){const e=document.getElementById("brkc");const l=brkLeft();if(e&&l>0)e.innerHTML=`Break time left: ${Math.floor(l/60)}:${String(l%60).padStart(2,"0")}. Next opens when the break is over.`;else if(e&&l<=0){S.gateMsg="";draw()}}},1000);addEventListener("online",flush);setInterval(flush,30000)})();
