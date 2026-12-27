'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const CATS={games:'🎮 Games',social:'💬 Social media',video:'📺 Video (YouTube e.d.)',chat:'✉️ Chat/berichten',edu:'📚 Educatie',creative:'🎨 Creatief',browser:'🌐 Vrij browsen',shop:'🛒 In-app aankopen'};
const PRESET={5:{lw:60,le:90,bed:'19:30',wake:'07:00',web:'strict',cats:{games:1,social:0,video:1,chat:0,edu:1,creative:1,browser:0,shop:0}},
8:{lw:75,le:120,bed:'20:00',wake:'07:00',web:'strict',cats:{games:1,social:0,video:1,chat:0,edu:1,creative:1,browser:0,shop:0}},
10:{lw:90,le:150,bed:'20:30',wake:'07:00',web:'medium',cats:{games:1,social:0,video:1,chat:1,edu:1,creative:1,browser:1,shop:0}}};
const presetFor=a=>PRESET[a]||PRESET[a<7?5:a<9?8:10];
const mk=(id,name,age,emoji,color,email,provider)=>({id,name,age,emoji,color,email,provider,device:'Samsung-tablet',
 ...JSON.parse(JSON.stringify(presetFor(age))),locked:false,bonus:0,bonusDate:'',hist:{}});
const DEF={parents:[{name:'Ouder 1',email:'',provider:'gmail',device:'iPhone'},{name:'Ouder 2',email:'',provider:'outlook',device:'iPhone'}],
 kids:[mk('ruben','Ruben',10,'🦖','#7c5cff','','gmail'),mk('lise','Lise',8,'🦄','#ff5cb8','','outlook'),mk('jules','Jules',5,'🚀','#00d4ff','','gmail')],
 key:'',model:'gpt-4o-mini',pin:'',chat:[]};
let S=JSON.parse(localStorage.getItem('ouderhub')||'null')||DEF;
const save=()=>localStorage.setItem('ouderhub',JSON.stringify(S));
let tab='home',sel=null,unlocked=false;
const kid=id=>S.kids.find(k=>k.id===id);
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='s';setTimeout(()=>e.className='',1800)};
const isWE=()=>[0,6].includes(new Date().getDay());
const bon=k=>k.bonusDate===today()?k.bonus:0;
const limit=k=>(isWE()?k.le:k.lw)+bon(k);
const used=k=>k.hist[today()]||0;
const hm=m=>m>=60?`${Math.floor(m/60)}u${String(m%60).padStart(2,'0')}`:`${m}m`;
const toMin=s=>s.split(':').reduce((a,b)=>a*60+ +b);
const inBed=k=>{const n=new Date(),t=n.getHours()*60+n.getMinutes(),b=toMin(k.bed),w=toMin(k.wake);return b>w?(t>=b||t<w):(t>=b&&t<w)};
function status(k){if(k.locked)return['Vergrendeld','r'];if(inBed(k))return['Bedtijd','y'];if(used(k)>=limit(k))return['Tijd op','r'];return['Actief','g']}

function insights(){const o=[];
 S.kids.forEach(k=>{const u=used(k),l=limit(k),p=l?u/l:1;
  if(p>=1)o.push(`⛔ ${k.name} heeft de dagtijd (${hm(l)}) bereikt.`);
  else if(p>=.8)o.push(`⚠️ ${k.name} zit op ${Math.round(p*100)}% van de schermtijd; nog ${hm(l-u)}.`);
  const days=Object.keys(k.hist).sort().slice(-7),avg=days.length?days.reduce((a,d)=>a+k.hist[d],0)/days.length:0;
  if(days.length>=3&&avg>(k.lw+k.le)/2*.95)o.push(`📈 ${k.name} gebruikt gemiddeld ${hm(Math.round(avg))} per dag, bijna altijd het maximum. Plan meer buitenspel-momenten.`);
  if(k.cats.chat&&k.age<10)o.push(`💡 ${k.name} (${k.age}) heeft chat aan; aanbevolen: uit tot 10+ of alleen goedgekeurde contacten.`);
  if(k.cats.shop)o.push(`💳 ${k.name} mag in-app aankopen doen; zet dit uit.`);
  if(!k.email)o.push(`🔗 Koppel het ${k.provider==='gmail'?'Gmail':'Outlook'}-account van ${k.name} bij Meer.`)});
 if(!o.length)o.push('✅ Alles ziet er goed uit. Fijne dag!');return o}

function ringHTML(k){const u=used(k),l=limit(k),p=l?Math.min(100,u/l*100):100,c=p>=100?'var(--bad)':p>=80?'var(--warn)':'var(--ok)';
 return`<div class=ring style="--p:${p};--c:${c}"><i>${hm(Math.max(0,l-u))}<br><small class=mu>over</small></i></div>`}

function home(){const ins=insights();
 return`<div class=hdr><div><h1>Hallo 👋 <span class=grad>OuderHub</span></h1><div class=mu>${new Date().toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'})}</div></div>
 <button class=pri onclick="allLock(true)">🔒 Alles pauzeren</button></div>
 <div class=card style="margin-bottom:14px"><h3>✨ AI-inzichten</h3>${ins.map(i=>`<p style="margin-top:8px">${esc(i)}</p>`).join('')}</div>
 <div class=grid>${S.kids.map(k=>{const[s,c]=status(k);return`<div class="card ${k.locked?'locked':''}">
 <div class="row sp"><div class=row><div class=av style="background:${k.color}33">${k.emoji}</div><div><h3>${esc(k.name)} · ${k.age}</h3><div class=mu>${esc(k.device)}</div></div></div><span class="pill ${c}">${s}</span></div>
 <div class="row sp" style="margin:14px 0">${ringHTML(k)}<div style="flex:1"><div class=mu>Vandaag</div><b style="font-size:22px">${hm(used(k))}</b> <span class=mu>/ ${hm(limit(k))}</span>
 <div class=mu style="margin-top:4px">🌙 Bedtijd ${esc(k.bed)}</div></div></div>
 <div class="row wrap"><button onclick="bonus('${k.id}',15)">+15 min</button><button onclick="logT('${k.id}',15)">⏱ Log 15m</button>
 <button class="${k.locked?'okb':'bad'}" onclick="lock('${k.id}')">${k.locked?'🔓 Ontgrendel':'🔒 Vergrendel'}</button>
 <button onclick="sel='${k.id}';go('kids')">⚙️</button></div></div>`}).join('')}</div>
 <h2>Snelle acties</h2><div class="row wrap"><button onclick="go('check')">🛡️ Is deze app oké?</button><button onclick="go('ai')">🤖 Vraag de AI</button><button onclick="go('setup')">📲 Apparaten koppelen</button></div>`}

function kids(){sel=sel||S.kids[0].id;const k=kid(sel);
 const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return[d.toISOString().slice(0,10),d.toLocaleDateString('nl-NL',{weekday:'short'})]});
 const mx=Math.max(60,...days.map(d=>k.hist[d[0]]||0));
 const tg=(key,l)=>`<div class=tog><span>${l}</span><button class="sw ${k.cats[key]?'on':''}" onclick="cat('${key}')"></button></div>`;
 return`<div class=hdr><h1>🧒 Kinderen</h1></div><div class="row wrap">${S.kids.map(x=>`<button class="${x.id===sel?'pri':''}" onclick="sel='${x.id}';render()">${x.emoji} ${esc(x.name)}</button>`).join('')}</div>
 <div class=card style="margin-top:14px"><h3>⏳ Schermtijd (min)</h3>
 <label>Schooldagen</label><input type=number min=0 step=5 value=${k.lw} onchange="upd('lw',+this.value)">
 <label>Weekend</label><input type=number min=0 step=5 value=${k.le} onchange="upd('le',+this.value)">
 <div class=row><div style="flex:1"><label>Bedtijd (vergrendelt)</label><input type=time value=${k.bed} onchange="upd('bed',this.value)"></div>
 <div style="flex:1"><label>Wakker</label><input type=time value=${k.wake} onchange="upd('wake',this.value)"></div></div>
 <label>Apparaat</label><input value="${esc(k.device)}" onchange="upd('device',this.value)">
 <button style="margin-top:12px" onclick="preset('${k.id}')">✨ AI-leeftijdsadvies toepassen (${k.age} jaar)</button></div>
 <div class=card style="margin-top:14px"><h3>📱 Categorieën toegestaan</h3>${Object.entries(CATS).map(([a,b])=>tg(a,b)).join('')}
 <label>Webfilter</label><select onchange="upd('web',this.value)">${[['strict','Streng: alleen goedgekeurde sites + SafeSearch'],['medium','Gemiddeld: leeftijdsfilter + SafeSearch'],['light','Licht: alleen volwassen content blokkeren']].map(([v,t])=>`<option value=${v} ${k.web===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <div class=card style="margin-top:14px"><h3>📊 Afgelopen 7 dagen</h3><div class=chart>${days.map(d=>{const v=k.hist[d[0]]||0;return`<div><i style="height:${v/mx*85}px"></i>${d[1]}<br>${v}m</div>`}).join('')}</div></div>`}

const KB=[['youtube kids',4,'ok','Gefilterde kindervariant.'],['youtube',13,'video','Algoritme kan ongeschikte video’s tonen; gebruik YouTube Kids of Supervised.'],['tiktok',13,'social','Korte video’s, algoritme zonder grenzen, contact met vreemden.'],['instagram',13,'social','Sociale media met DM’s en beeldvergelijking.'],['snapchat',13,'social','Verdwijnende berichten, moeilijk te controleren.'],
['whatsapp',16,'chat','Groepschats; officiële leeftijd 13 (EU 16). Pestgevaar.'],['discord',13,'chat','Open servers met onbekenden.'],
['roblox',9,'chat','Kinderlijk maar met open chat en aankopen (Robux); zet chat uit en gebruik ouderlijk toezicht.'],['fortnite',12,'games','PEGI 12, geweld en open voice-chat.'],['minecraft',7,'ok','PEGI 7, creatief. Online servers met chat: begeleiden.'],
['among us',7,'chat','Chat met onbekenden online; speel met vrienden.'],['brawl stars',7,'games','Cartoon-geweld, aankopen.'],['netflix',0,'video','Maak een kinderprofiel met leeftijdsgrens.'],['disney',0,'ok','Grotendeels kindvriendelijk.'],
['duolingo',4,'ok','Educatief.'],['toca',4,'ok','Creatief spelen, veilig.'],['spotify',0,'ok','Zet ‘explicit content’ uit.'],['gta',18,'games','PEGI 18, absoluut niet.'],['call of duty',18,'games','PEGI 18, realistisch geweld.'],['telegram',16,'chat','Open groepen, ongeschikte content.']];
function check(){return`<div class=hdr><h1>🛡️ Content-check</h1></div><div class=card><label>Naam van app, game of website</label>
 <div class=row><input id=q placeholder="bijv. Roblox" onkeydown="if(event.key==='Enter')runCheck()"><button class=pri onclick="runCheck()">Check</button></div></div><div id=res></div>`}
async function runCheck(){const q=$('#q').value.trim().toLowerCase();if(!q)return;const hit=KB.find(x=>q.includes(x[0]));let h='';
 if(hit)h=`<div class=card style="margin-top:14px"><h3>${esc(hit[0])} · ${hit[1]?hit[1]+'+':'alle leeftijden'}</h3><p class=mu style="margin:6px 0 12px">${esc(hit[3])}</p>${S.kids.map(k=>{const v=k.age<hit[1]?['Niet toegestaan','r']:hit[2]==='ok'?['Toegestaan','g']:k.age-hit[1]>=3?['Toegestaan','g']:['Onder toezicht','y'];return`<div class="row sp tog"><span>${k.emoji} ${esc(k.name)} (${k.age})</span><span class="pill ${v[1]}">${v[0]}</span></div>`}).join('')}</div>`;
 else if(S.key){$('#res').innerHTML='<div class=card style="margin-top:14px">🤖 AI beoordeelt…</div>';const a=await ask(`Beoordeel "${q}" voor kinderen van ${S.kids.map(k=>k.name+' '+k.age).join(', ')}. Geef per kind: toegestaan / onder toezicht / niet. Wees kort.`);h=`<div class=card style="margin-top:14px"><div class="m a">${esc(a)}</div></div>`}
 else h=`<div class=card style="margin-top:14px">Niet in mijn database. Zoek op <a style="color:var(--b)" target=_blank rel=noopener href="https://www.commonsensemedia.org/search?q=${encodeURIComponent(q)}">Common Sense Media</a> of <a style="color:var(--b)" target=_blank rel=noopener href="https://pegi.info/search-pegi?q=${encodeURIComponent(q)}">PEGI</a>, of voeg een AI-sleutel toe bij Meer.</div>`;
 $('#res').innerHTML=h}

function local(q){q=q.toLowerCase();const k=S.kids.find(x=>q.includes(x.name.toLowerCase()));const n=k?k.name:'je kinderen';
 if(/slaap|bed|avond/.test(q))return`Advies bedtijd: Jules (5) 19:30, Lise (8) 20:00, Ruben (10) 20:30. Schermen minstens 1 uur voor bedtijd uit; laad tablets buiten de slaapkamer op.`;
 if(/hoeveel|schermtijd|uur|minuten/.test(q))return`Richtlijn: 5 jaar max ~1 uur, 8 jaar ~1–1,5 uur, 10 jaar ~1,5–2 uur op schooldagen; weekend iets ruimer. Kwaliteit telt: creatief/educatief weegt zwaarder dan passief scrollen.`;
 if(/pest|chat|vreemd|onbekend/.test(q))return`Zet chat uit voor Jules en Lise. Ruben: alleen met goedgekeurde contacten. Praat open: "Als iets raar voelt, kom je het meteen vertellen, je krijgt nooit straf." Bewaar bewijs bij pesten en meld het bij school.`;
 if(/ruzie|boos|verslaaf|afbouw|stoppen/.test(q))return`Kondig de eindtijd 5 min vooraf aan, bied een leuk alternatief en wees consequent. Beloon goed stoppen in plaats van alleen straffen.`;
 return`Ik geef tips over schermtijd, bedtijd, chat/pesten en apps voor ${n}. Voor persoonlijke antwoorden voeg je bij Meer een AI-sleutel toe, of gebruik 🛡️ Check voor een specifieke app.`}
async function ask(q){if(!S.key)return local(q);
 const sys=`Je bent een vriendelijke Nederlandse opvoedcoach en digitale-veiligheidsexpert voor ouders. Gezin: ${S.kids.map(k=>`${k.name} (${k.age} jaar, ${k.device}, limiet ${k.lw}/${k.le} min)`).join('; ')}. Ouders hebben iPhones; kinderen Samsung-tablets met Gmail/Outlook. Antwoord kort, praktisch, leeftijdsgeschikt.`;
 const hist=S.chat.slice(-9,-1).map(m=>({role:m.r==='u'?'user':'assistant',content:m.t}));
 try{const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+S.key},body:JSON.stringify({model:S.model,messages:[{role:'system',content:sys},...hist,{role:'user',content:q}]})});
 const j=await r.json();if(!r.ok)throw new Error(j.error?.message||r.status);return j.choices[0].message.content}catch(e){return'AI-fout: '+e.message+'\n\nOffline antwoord:\n'+local(q)}}
function ai(){return`<div class=hdr><h1>🤖 AI-adviseur</h1><span class="pill ${S.key?'g':'y'}">${S.key?'AI actief':'Offline-modus'}</span></div><div class=card><div class=chat id=chat>${S.chat.length?S.chat.map(m=>`<div class="m ${m.r}">${esc(m.t)}</div>`).join(''):'<div class="m a">Hoi! Vraag me bijv. “Hoeveel schermtijd voor Lise?” of “Hoe ga ik om met chatten?”</div>'}</div>
 <div class=row><input id=aq placeholder="Stel een vraag…" onkeydown="if(event.key==='Enter')sendAI()"><button class=pri onclick="sendAI()">➤</button></div></div>`}
async function sendAI(){const i=$('#aq'),q=i.value.trim();if(!q)return;S.chat.push({r:'u',t:q});render();const a=await ask(q);S.chat.push({r:'a',t:a});S.chat=S.chat.slice(-30);save();render();const c=$('#chat');c.scrollTop=c.scrollHeight}

function setup(){const step=(n,t,b)=>`<div class=card style="margin-top:14px"><h3>${n} ${t}</h3><div class=mu style="margin-top:6px">${b}</div></div>`;
 const L=(u,t)=>`<a class=btn target=_blank rel=noopener href="${u}" style="margin:8px 8px 0 0">${t}</a>`;
 return`<div class=hdr><h1>📲 Apparaten koppelen</h1></div><div class=card style="background:#ffb84d22"><b>Eerlijk vooraf:</b> een web-app kan geen schermtijd op andere toestellen afdwingen; dat kan alleen het besturingssysteem. OuderHub is je centrale commandocentrum en adviseur; de echte afdwinging doen Google, Microsoft en Apple. Zet daar dezelfde regels als hier.</div>
 ${step('1️⃣','Samsung-tablets (Ruben, Lise, Jules)','Gebruik <b>Google Family Link</b> (Gmail-kinderaccounts): schermtijd, bedtijd, appgoedkeuring, vergrendelen op afstand, locatie. Werkt vanaf je iPhone.'+L('https://apps.apple.com/app/google-family-link/id1150941273','Family Link (iOS)')+L('https://families.google.com/','Google Families'))}
 ${step('2️⃣','Outlook-kinderaccounts','Voeg ze toe aan <b>Microsoft Family Safety</b>: schermtijd, webfilter in Edge, activiteitsrapport, appbeperkingen op Android.'+L('https://account.microsoft.com/family','Microsoft Family')+L('https://apps.apple.com/app/microsoft-family-safety/id1470717788','Family Safety (iOS)'))}
 ${step('3️⃣','iPhones van de ouders','Zet <b>Schermtijd</b> aan met Delen met gezin (Instellingen › Gezin).'+L('https://support.apple.com/nl-nl/HT201304','Apple Schermtijd'))}
 ${step('4️⃣','OuderHub installeren','iPhone: Safari › Deel › <b>Zet op beginscherm</b>. Android/Samsung: Chrome › ⋮ › <b>App installeren</b>.')}
 ${step('5️⃣','Aanbevolen instellingen','Play Store-leeftijdsgrens: Jules PEGI 3, Lise PEGI 7, Ruben PEGI 12. YouTube: Supervised/Kids. SafeSearch aan. Aankopen: goedkeuring vereist.')}`}

function settings(){const f=(a,l,p)=>`<div class=card style="margin-top:14px"><h3>${l}</h3>${a.map((x,i)=>`<label>${esc(x.name)}</label><div class=row><select style="width:120px" onchange="acc('${p}',${i},'provider',this.value)"><option value=gmail ${x.provider==='gmail'?'selected':''}>Gmail</option><option value=outlook ${x.provider==='outlook'?'selected':''}>Outlook</option></select><input type=email placeholder="naam@${x.provider}.com" value="${esc(x.email)}" onchange="acc('${p}',${i},'email',this.value)"></div>`).join('')}</div>`;
 return`<div class=hdr><h1>⚙️ Meer</h1></div>${f(S.parents,'👨‍👩 Ouders (iPhone)','parents')}${f(S.kids,'🧒 Kinderen','kids')}
 <div class=card style="margin-top:14px"><h3>🤖 AI-koppeling (optioneel)</h3><div class=mu>OpenAI-sleutel; blijft alleen op dit apparaat en wordt enkel naar OpenAI gestuurd.</div>
 <label>API-sleutel</label><input type=password value="${esc(S.key)}" placeholder="sk-…" onchange="S.key=this.value.trim();save();toast('Opgeslagen')"><label>Model</label><input value="${esc(S.model)}" onchange="S.model=this.value;save()"></div>
 <div class=card style="margin-top:14px"><h3>🔐 Ouderslot (pincode)</h3><input type=password inputmode=numeric maxlength=6 value="${esc(S.pin)}" placeholder="Leeg = geen pincode" onchange="S.pin=this.value;save();toast('Pincode opgeslagen')">
 <button class=bad style="margin-top:12px" onclick="if(confirm('Alle gegevens wissen?')){localStorage.removeItem('ouderhub');location.reload()}">Reset alles</button></div>`}

const NAV=[['home','🏠','Home'],['kids','🧒','Kinderen'],['check','🛡️','Check'],['ai','🤖','AI'],['setup','📲','Koppel'],['set','⚙️','Meer']];
const V={home,kids,check,ai,setup,set:settings};
function render(){
 if(S.pin&&!unlocked){$('#nav').innerHTML='';$('#app').innerHTML=`<div class=card style="margin-top:20vh;text-align:center"><h1>🔐 OuderHub</h1><p class=mu>Voer je pincode in</p><input id=p type=password inputmode=numeric style="text-align:center;margin:14px 0" onkeydown="if(event.key==='Enter')pin()"><button class=pri onclick="pin()">Ontgrendel</button></div>`;return}
 $('#app').innerHTML=V[tab]();$('#nav').innerHTML=NAV.map(n=>`<button class="${n[0]===tab?'on':''}" onclick="go('${n[0]}')"><b>${n[1]}</b>${n[2]}</button>`).join('')}
const pin=()=>{if($('#p').value===S.pin){unlocked=true;render()}else toast('Onjuiste pincode')};
const go=t=>{tab=t;render();scrollTo(0,0)};
const upd=(f,v)=>{kid(sel)[f]=v;save();toast('Opgeslagen ✓')};
const cat=c=>{const k=kid(sel);k.cats[c]=k.cats[c]?0:1;save();render()};
const acc=(l,i,f,v)=>{S[l][i][f]=v;save();toast('Opgeslagen ✓');if(f==='provider')render()};
const preset=id=>{const k=kid(id);Object.assign(k,JSON.parse(JSON.stringify(presetFor(k.age))));save();toast('Leeftijdsadvies toegepast');render()};
const lock=id=>{const k=kid(id);k.locked=!k.locked;save();toast(k.locked?`${k.name} vergrendeld`:`${k.name} ontgrendeld`);render()};
const allLock=v=>{S.kids.forEach(k=>k.locked=v);save();toast('Alle apparaten gepauzeerd');render()};
const bonus=(id,m)=>{const k=kid(id);k.bonus=bon(k)+m;k.bonusDate=today();save();toast(`+${m} min voor ${k.name}`);render()};
const logT=(id,m)=>{const k=kid(id);k.hist[today()]=used(k)+m;save();render()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
