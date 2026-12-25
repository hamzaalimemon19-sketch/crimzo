// Crimzo Daily Challenges: three new challenges every day (easy, medium, hard), coins, streaks, levels, badges and a reward shop.
// Everything is saved on this device (no sign-up). Games report what happens with api.ev(name, value); see POOL below.
(function(){
const GAMES=CRIMZO.games,gName=id=>(GAMES.find(g=>g.id==id)||{}).name||id,gCat=id=>(GAMES.find(g=>g.id==id)||{}).cat||'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// [game, event, mode, target, text]   mode: n = count it up today, max = reach this value once, min = get this value or lower once
const POOL=[[ // EASY · 50 coins
  ['stick','ko','n',1,'Knock out a rival in Stick Brawl'],['formula','finish','n',1,'Finish a race in Formula Crimzo'],['supercar','finish','n',1,'Finish a race in Crimzo GT'],['moto','finish','n',1,'Finish a race in Crimzo Superbike'],
  ['chess','capture','n',5,'Capture 5 pieces from the computer in Crimzo Chess'],['plane','land','n',1,'Land the plane safely in Plane Pilot'],['hoops','basket','n',10,'Make 10 baskets in Hoop Shot'],
  ['archery','balloon','n',3,'Pop 3 balloons in Bullseye'],['range','hit','n',30,'Hit 30 balls in Crimzo Range'],['golf','hole','n',3,'Finish 3 holes in Mini Golf'],['ttt','win','n',1,'Beat the computer at Tic Tac Toe'],
  ['match','pair','n',6,'Find 6 pairs in Card Match'],['tanks','kill','n',5,'Destroy 5 enemy tanks in Tank Siege'],['knight','kill','n',20,'Defeat 20 enemies in Last Knight'],
  ['blade','kill','n',15,'Slice 15 enemies in Blade Storm'],['drill','gem','n',8,'Collect 8 gems in Drill Rush'],['hopper','pipe','n',10,'Fly through 10 pipes in Sky Hopper'],
  ['racer','coin','n',5,'Grab 5 coins in Redline Rush'],['ski','jump','n',3,'Do 3 jumps in Slope Rush'],['*','play','n',3,'Play any 3 games']
],[ // MEDIUM · 100 coins
  ['stick','combo','max',4,'Land a 4-hit combo in Stick Brawl'],['stick','perfect','n',3,'Pull off 3 perfect dodges in Stick Brawl'],['stick','super','n',1,'Hit a SUPER kick in Stick Brawl'],
  ['formula','finish','min',3,'Finish in the top 3 in Formula Crimzo'],['moto','finish','min',3,'Finish in the top 3 in Crimzo Superbike'],['chess','check','n',3,'Put the computer in check 3 times in Crimzo Chess'],
  ['plane','land','n',3,'Land 3 planes safely in Plane Pilot'],['plane','takeoff','n',1,'Take off and climb to 1,000 ft in Plane Pilot'],['hoops','swish','n',3,'Score 3 swishes (no rim) in Hoop Shot'],['archery','bullseye','n',2,'Hit 2 bullseyes in Bullseye'],['range','acc','max',70,'Get 70% accuracy in a Crimzo Range round'],
  ['golf','par','n',3,'Make par or better on 3 holes in Mini Golf'],['ttt','win','n',3,'Win 3 games of Tic Tac Toe'],['match','clear','n',1,'Clear a whole board in Card Match'],
  ['tanks','wave','max',3,'Reach wave 3 in Tank Siege'],['blade','combo','max',15,'Get a 15-hit combo in Blade Storm'],['drill','depth','max',150,'Drill 150 m deep in Drill Rush'],
  ['hopper','pipe','n',25,'Fly through 25 pipes in Sky Hopper'],['ski','gate','n',5,'Pass 5 flag gates in Slope Rush'],['racer','coin','n',15,'Grab 15 coins in Redline Rush'],
  ['*','variety','n',3,'Play 3 different games'],['knight','kill','n',50,'Defeat 50 enemies in Last Knight']
],[ // HARD · 200 coins
  ['stick','ko','max',3,'Beat 3 rivals in a row in Stick Brawl'],['formula','finish','min',1,'Win a race in Formula Crimzo'],['moto','finish','min',1,'Win a race in Crimzo Superbike'],
  ['chess','win','n',1,'Checkmate the computer in Crimzo Chess'],['plane','land','min',2.2,'Make a smooth landing in Plane Pilot (touch down gently)'],['hoops','streak','max',5,'Make 5 baskets in a row in Hoop Shot'],
  ['archery','bullseye','n',5,'Hit 5 bullseyes in Bullseye'],['range','streak','max',20,'Hit 20 balls in a row in Crimzo Range'],['golf','birdie','n',1,'Score a birdie (under par) in Mini Golf'],['tanks','wave','max',5,'Reach wave 5 in Tank Siege'],
  ['knight','kill','n',100,'Defeat 100 enemies in Last Knight'],['drill','depth','max',400,'Drill 400 m deep in Drill Rush'],['blade','kill','n',80,'Slice 80 enemies in Blade Storm'],
  ['hopper','pipe','n',50,'Fly through 50 pipes in Sky Hopper'],['ski','gate','n',15,'Pass 15 flag gates in Slope Rush'],['*','best','n',1,'Beat your best score in any game']
]];
const TIER=[{n:'EASY',c:'#3ddc84',coins:50},{n:'MEDIUM',c:'#ffb020',coins:100},{n:'HARD',c:'#ff4757',coins:200}];
const BONUS=150;
const BADGES=[
  ['first','🎯','First Challenge','Complete your first challenge',s=>s.total>=1],
  ['hat','🎩','Hat Trick','Complete all 3 challenges in one day',s=>s.hat>=1],
  ['s3','🔥','On Fire','Keep a 3-day streak',s=>s.bestStreak>=3],
  ['s7','🌋','Unstoppable','Keep a 7-day streak',s=>s.bestStreak>=7],
  ['s30','👑','Legend','Keep a 30-day streak',s=>s.bestStreak>=30],
  ['c10','🏅','Challenger','Complete 10 challenges',s=>s.total>=10],
  ['c50','🏆','Champion','Complete 50 challenges',s=>s.total>=50],
  ['hard5','💀','Hardcore','Complete 5 HARD challenges',s=>(s.tiers[2]||0)>=5],
  ['race','🏁','Speed Demon','Complete 3 racing challenges',s=>(s.cats.Racing||0)>=3],
  ['fight','🥊','Brawler','Complete 3 action challenges',s=>(s.cats.Action||0)>=3],
  ['brain','🧠','Big Brain','Complete 3 strategy or puzzle challenges',s=>(s.cats.Strategy||0)+(s.cats.Puzzle||0)>=3],
  ['sport','⚽','All-Star','Complete 3 sports challenges',s=>(s.cats.Sports||0)>=3],
  ['explore','🧭','Explorer','Play 10 different games',s=>s.played.length>=10],
  ['rich','💰','Rich','Earn 1,000 coins',s=>s.earned>=1000],
  ['rich2','💎','Tycoon','Earn 5,000 coins',s=>s.earned>=5000],
];
const AV=[['😎',0],['🦊',100],['🐺',150],['🐯',200],['🦅',250],['🦁',250],['🤖',300],['👽',300],['🥷',350],['💀',400],['🐲',500],['🦄',600],['🐉',800],['👑',1000]];
const FR=[['crimson','Crimson',0],['gold','Gold',300],['neon','Neon',500],['fire','Fire',800],['rainbow','Rainbow',1200]];

// ---------- dates ----------
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNum=k=>{const[y,m,d]=k.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const keyOf=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
const left=()=>{const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),s=Math.max(0,(m-n)/1000|0);return Math.floor(s/3600)+'h '+String(Math.floor(s%3600/60)).padStart(2,'0')+'m'};

// ---------- today's three challenges (the same for everyone on the same date) ----------
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const have=id=>id=='*'||GAMES.some(g=>g.id==id);
const pickDay=k=>{const r=rng(dayNum(k)*7919+13),used=new Set(),out=[];
  for(let t=0;t<3;t++){const list=POOL[t].filter(c=>have(c[0])&&(c[0]=='*'?!used.has('*'):!used.has(c[0])));const c=list[Math.floor(r()*list.length)];used.add(c[0]);
    out.push({id:t+':'+c[0]+':'+c[1]+':'+c[3],tier:t,g:c[0],ev:c[1],mode:c[2],n:c[3],text:c[4]})}return out};

// ---------- saved state ----------
const S0=()=>({coins:0,earned:0,total:0,streak:0,bestStreak:0,last:null,hat:0,tiers:{},cats:{},played:[],days:{},badges:[],av:'😎',fr:'crimson',own:['😎','crimson'],name:'Player'});
let S=Object.assign(S0(),store.get('dstats',{}));
let D=store.get('daily',null);
const save=()=>{store.set('dstats',S);store.set('daily',D)};
const today=()=>{const k=dayKey();if(!D||D.date!=k){D={date:k,p:{},done:{},vg:[],bonus:false};store.set('daily',D)}return D};
const list=()=>{today();return pickDay(D.date).map(c=>Object.assign(c,{p:D.p[c.id]||0,done:!!D.done[c.id]}))};
const streakNow=()=>{if(!S.last)return 0;const g=dayNum(dayKey())-dayNum(S.last);return g<=1?S.streak:0};
const level=()=>{let l=1,need=150,x=S.earned;while(x>=need){x-=need;l++;need=150+l*50}return{l,x,need}};
const fmtP=c=>c.mode=='min'?(c.done?'Done':'Not yet'):(c.mode=='max'?'Best '+Math.min(c.p,c.n):Math.min(c.p,c.n))+' / '+c.n;
const pct=c=>c.done?1:c.mode=='min'?0:Math.min(1,c.p/c.n);

// ---------- events from games ----------
let lastToast=0;const listeners=[];
const changed=()=>{save();for(const f of listeners)try{f()}catch(e){}};
function complete(c){D.done[c.id]=true;const k=D.date,dn=dayNum(k);const first=!Object.values(S.days).length||!S.days[k];
  if(S.last!=k){S.streak=S.last&&dayNum(S.last)==dn-1?S.streak+1:1;S.last=k;S.bestStreak=Math.max(S.bestStreak,S.streak)}
  const bonusStreak=first?Math.min(100,(S.streak-1)*10):0;const got=TIER[c.tier].coins+bonusStreak;
  S.coins+=got;S.earned+=got;S.total++;S.tiers[c.tier]=(S.tiers[c.tier]||0)+1;const cat=c.g=='*'?'Any':gCat(c.g);S.cats[cat]=(S.cats[cat]||0)+1;S.days[k]=(S.days[k]||0)+1;
  toast(`<b>Challenge complete!</b><span>${esc(c.text)}</span><em>+${got} 🪙${bonusStreak?` <small>(incl. ${bonusStreak} streak bonus)</small>`:''}</em>`,'win');
  const all=list();if(all.every(x=>x.done)&&!D.bonus){D.bonus=true;S.coins+=BONUS;S.earned+=BONUS;S.hat++;setTimeout(()=>toast(`<b>🎁 Bonus chest!</b><span>You finished all 3 challenges today</span><em>+${BONUS} 🪙</em>`,'win'),1600)}
  checkBadges()}
function checkBadges(){for(const[id,ic,n,d,t]of BADGES)if(!S.badges.includes(id)&&t(S)){S.badges.push(id);setTimeout(()=>toast(`<b>${ic} New badge: ${n}</b><span>${d}</span>`,'badge'),2600)}}
function ev(gid,name,v=1){today();
  if(name=='play'){if(!S.played.includes(gid))S.played.push(gid);if(!D.vg.includes(gid))D.vg.push(gid)}
  let any=false;
  for(const c of list()){if(c.done)continue;const match=c.g==gid||(c.g=='*'&&(c.ev==name||(c.ev=='variety'&&name=='play')));if(!match)continue;
    if(c.g!='*'&&c.ev!=name)continue;
    const old=D.p[c.id]||0;let nv=old,ok=false;
    if(c.ev=='variety'){nv=D.vg.length;ok=nv>=c.n}
    else if(c.mode=='n'){nv=old+1;ok=nv>=c.n}else if(c.mode=='max'){nv=Math.max(old,v);ok=nv>=c.n}else{ok=v<=c.n;nv=ok?1:0}
    if(nv==old&&!ok)continue;D.p[c.id]=nv;any=true;
    if(ok)complete(c);else if(c.mode!='min'&&performance.now()-lastToast>1800){lastToast=performance.now();toast(`<span>🎯 ${esc(c.text)}</span><em>${fmtP(Object.assign({},c,{p:nv}))}</em>`,'prog')}}
  if(name=='play')checkBadges();
  changed();return any}

// ---------- toasts (also shown in full screen) ----------
let tw=null;
function toast(html,kind){if(!tw){tw=document.createElement('div');tw.className='dtoasts';tw.setAttribute('aria-live','polite');document.body.appendChild(tw)}
  const t=document.createElement('div');t.className='dtoast '+(kind||'');t.innerHTML=html;
  if(kind=='win'){for(let i=0;i<14;i++){const s=document.createElement('i');s.style.cssText=`--a:${i*25.7}deg;--d:${40+Math.random()*50}px;--c:${['#ffd34a','#ff4757','#fff','#3ddc84'][i%4]}`;t.appendChild(s)}try{navigator.vibrate?.([30,40,30])}catch(e){}chime()}
  while(tw.children.length>2)tw.firstChild.remove();tw.appendChild(t);requestAnimationFrame(()=>t.classList.add('in'));setTimeout(()=>{t.classList.remove('in');setTimeout(()=>t.remove(),400)},kind=='prog'?1700:3600)}
function chime(){try{if(store.get('mute',false))return;SFX.tone(660,.12,.12,'triangle',990);setTimeout(()=>SFX.tone(990,.18,.12,'triangle',1320),110)}catch(e){}}

// ---------- HTML pieces ----------
const avatar=(cls='')=>`<span class="dav fr-${S.fr} ${cls}">${S.av}</span>`;
const chCard=(c,big)=>{const g=c.g=='*'?null:c.g,T=TIER[c.tier];
  return`<div class="dch t${c.tier}${c.done?' done':''}${big?' big':''}">
    <div class="dbg">${g?`<img class="pst" data-p="${g}" alt="">`:''}</div>
    <div class="din"><span class="dtier" style="--tc:${T.c}">${T.n}</span><span class="drew">+${T.coins} 🪙</span>
      <p>${esc(c.text)}</p>
      <div class="dbar"><i style="width:${pct(c)*100}%"></i></div>
      <div class="dfoot"><small>${c.done?'✅ Completed':fmtP(c)}</small>${c.done?'':g?`<a class="dplay" href="#play-${g}">Play ▶</a>`:`<a class="dplay" href="#all-games">Pick a game ▶</a>`}</div></div></div>`};
const homeStrip=()=>{const L=list(),n=L.filter(c=>c.done).length,st=streakNow();
  return`<section class="dstrip" aria-label="Daily challenges">
    <div class="dhead"><h2><span class="bar2"></span>🎯 Daily challenges</h2>
      <div class="dmeta"><span class="dfl${st?' on':''}">🔥 ${st} day streak</span><span>✅ ${n}/3 done</span><span class="dleft">⏳ New in <b data-left>${left()}</b></span><a class="dall" href="#daily">Rewards & badges →</a></div></div>
    <div class="dlist">${L.map(c=>chCard(c)).join('')}</div>
    <div class="dbonus${D.bonus?' got':''}"><span class="chest">${D.bonus?'🎉':'🎁'}</span><span>${D.bonus?`Bonus chest opened: <b>+${BONUS} 🪙</b>. Come back tomorrow for 3 new challenges!`:`Finish all 3 to open today's <b>bonus chest (+${BONUS} 🪙)</b>`}</span></div>
  </section>`};
const coverBox=gid=>{const c=list().find(x=>x.g==gid);if(!c)return'';const T=TIER[c.tier];
  return`<div class="dcov${c.done?' done':''}"><span class="dtier" style="--tc:${T.c}">🎯 DAILY · ${T.n}</span><p>${esc(c.text)}</p><div class="dbar"><i style="width:${pct(c)*100}%"></i></div><small>${c.done?'✅ Completed today':fmtP(c)+' · reward +'+T.coins+' 🪙'}</small></div>`};
const overLine=gid=>{const c=list().find(x=>x.g==gid||(x.g=='*'&&!x.done));if(!c)return'';return`<div class="dover${c.done?' done':''}">🎯 ${esc(c.text)} · <b>${c.done?'✅ Done!':fmtP(c)}</b></div>`};
const has=gid=>list().some(c=>c.g==gid&&!c.done);
const pending=()=>list().filter(c=>!c.done).length;

function page(app){const L=list(),st=streakNow(),lv=level(),n=L.filter(c=>c.done).length,dn=dayNum(D.date);
  const week=[...Array(7)].map((_,i)=>{const k=keyOf(dn-6+i),d=new Date(dn*864e5-(6-i)*864e5);const c=S.days[k]||0;return`<div class="dday${c?' hit':''}${i==6?' now':''}"><b>${['S','M','T','W','T','F','S'][d.getUTCDay()]}</b><span>${c?'✓':''}</span><small>${c?c+'/3':''}</small></div>`}).join('');
  app.innerHTML=`<a class="back" href="#">← All games</a>
  <section class="dhero">
    <div class="dprof">${avatar('xl')}<div><input class="dname" id="dname" maxlength="16" value="${esc(S.name)}" aria-label="Your player name"><div class="dlv">Level <b>${lv.l}</b><div class="dxp"><i style="width:${lv.x/lv.need*100}%"></i></div><small>${lv.x} / ${lv.need} XP to level ${lv.l+1}</small></div></div></div>
    <div class="dstats"><div><b>🪙 ${S.coins}</b><span>coins</span></div><div><b>🔥 ${st}</b><span>day streak</span></div><div><b>✅ ${S.total}</b><span>challenges done</span></div><div><b>🏅 ${S.badges.length}/${BADGES.length}</b><span>badges</span></div></div>
  </section>
  <div class="dhead"><h2><span class="bar2"></span>🎯 Today's challenges</h2><div class="dmeta"><span>✅ ${n}/3 done</span><span class="dleft">⏳ New challenges in <b data-left>${left()}</b></span></div></div>
  <div class="dlist">${L.map(c=>chCard(c,true)).join('')}</div>
  <div class="dbonus${D.bonus?' got':''}"><span class="chest">${D.bonus?'🎉':'🎁'}</span><span>${D.bonus?`Bonus chest opened: <b>+${BONUS} 🪙</b>`:`Finish all 3 to open the <b>bonus chest (+${BONUS} 🪙)</b> · ${n}/3`}</span></div>
  <div class="dcols">
    <div class="dpanel"><h3>🔥 Your week</h3><div class="dweek">${week}</div><p class="dtip">Complete at least one challenge every day to keep your streak. Each streak day adds <b>+10 🪙</b> to your first challenge of the day (up to +100).</p></div>
    <div class="dpanel"><h3>❓ How it works</h3><ul class="dhow"><li>Every day at midnight you get <b>3 new challenges</b>: easy (+50 🪙), medium (+100 🪙) and hard (+200 🪙).</li><li>Any difficulty counts, Easy too.</li><li>Progress saves by itself while you play.</li><li>Spend coins below on new avatars and frames.</li></ul></div>
  </div>
  <h2><span class="bar2"></span>🏅 Badges</h2>
  <div class="dbadges">${BADGES.map(([id,ic,nm,ds])=>`<div class="dbadge${S.badges.includes(id)?' on':''}"><span>${ic}</span><b>${nm}</b><small>${ds}</small></div>`).join('')}</div>
  <h2><span class="bar2"></span>🛒 Reward shop <small class="dwallet">You have <b>🪙 ${S.coins}</b></small></h2>
  <h3 class="dsub">Avatars</h3><div class="dshop">${AV.map(([a,p])=>shopItem('av',a,p,`<span class="dav fr-${S.fr}">${a}</span>`)).join('')}</div>
  <h3 class="dsub">Frames</h3><div class="dshop">${FR.map(([f,nm,p])=>shopItem('fr',f,p,`<span class="dav fr-${f}">${S.av}</span><b>${nm}</b>`)).join('')}</div>`;
  const ni=app.querySelector('#dname');ni.onchange=()=>{S.name=ni.value.trim().slice(0,16)||'Player';changed()};
  app.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const[k,v,p]=b.dataset.buy.split('|');const own=S.own.includes(v);
    if(!own){if(S.coins<+p){toast(`<b>Not enough coins</b><span>You need ${p-S.coins} more 🪙. Finish today's challenges to earn more!</span>`,'prog');return}S.coins-=+p;S.own.push(v);toast(`<b>Unlocked!</b><span>Now wearing it</span>`,'badge')}
    S[k]=v;changed();page(app);CRIMZO.fillP?.()});
  tick()}
const shopItem=(k,v,p,inner)=>{const own=S.own.includes(v),on=S[k]==v;return`<button class="ditem${on?' on':''}${own?' own':''}" data-buy="${k}|${v}|${p}">${inner}<small>${on?'✓ Wearing':own?'Wear':p?'🪙 '+p:'Free'}</small></button>`};
let tk=null;function tick(){clearInterval(tk);tk=setInterval(()=>{const els=document.querySelectorAll('[data-left]');if(!els.length){clearInterval(tk);return}els.forEach(e=>e.textContent=left());if(D&&D.date!=dayKey()){today();changed()}},20000)}
const header=()=>{const n=pending();return`<a class="dbtn" href="#daily" aria-label="Daily challenges, ${n} left today">🎯<span>Daily</span>${n?`<i class="dot">${n}</i>`:''}</a><a class="dcoin" href="#daily" aria-label="${S.coins} coins">🪙 <b>${S.coins}</b></a><a class="dme" href="#daily" aria-label="Your profile">${avatar()}</a>`};

CRIMZO.daily={ev,list,homeStrip,coverBox,overLine,has,pending,page,header,tick,on:f=>listeners.push(f),toast,_reset(){S=S0();D=null;save()},_S:()=>S,_pick:pickDay,POOL};
})();
