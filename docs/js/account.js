// Crimzo accounts and leaderboards (Firebase).
// Kid-safe: under 13s get a Kid Account with a made-up name and a secret code: no email, no real name.
// 13 and older can also use Google or email. Leaderboards show only the username, avatar and score.
// Login uses the Firebase Auth SDK (js/vendor). The database is used through its small REST API.
(function(){
const CFG={apiKey:"AIzaSyDZj10cJpyVOF7fL_7GmFx03qZYzo9BY-Q",authDomain:"crimzo-7e497.firebaseapp.com",projectId:"crimzo-7e497",storageBucket:"crimzo-7e497.firebasestorage.app",messagingSenderId:"849813298481",appId:"1:849813298481:web:23cebafc90146be52ca410"};
const DB=`https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents`;
const KID_DOMAIN='kid.'+CFG.authDomain;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=s=>document.querySelector(s);
let auth=null,user=null,prof=null,ready=false,listeners=[];
const A={get user(){return user},get prof(){return prof},get ready(){return ready},on:f=>listeners.push(f)};
const changed=()=>{CRIMZO.hdr?.();listeners.forEach(f=>{try{f()}catch(_){}})};
// ---------- database (REST) ----------
const enc=o=>{const f={};for(const[k,v]of Object.entries(o))f[k]=typeof v=='number'?{integerValue:String(Math.round(v))}:v instanceof Date?{timestampValue:v.toISOString()}:{stringValue:String(v)};return{fields:f}};
const dec=d=>{const o={};for(const[k,v]of Object.entries(d?.fields||{}))o[k]=v.integerValue!=null?+v.integerValue:v.doubleValue!=null?+v.doubleValue:v.stringValue??v.timestampValue;return o};
const hdrs=async()=>{const h={'Content-Type':'application/json'};if(user)h.Authorization='Bearer '+await user.getIdToken();return h};
const dget=async p=>{const r=await fetch(`${DB}/${p}`,{headers:await hdrs()});if(r.status==404)return null;if(!r.ok)throw new Error('get '+r.status);return dec(await r.json())};
const dset=async(p,o)=>{const r=await fetch(`${DB}/${p}`,{method:'PATCH',headers:await hdrs(),body:JSON.stringify(enc(o))});if(!r.ok)throw new Error('set '+r.status);return true};
const dnew=async(parent,id,o)=>{const r=await fetch(`${DB}/${parent}?documentId=${encodeURIComponent(id)}`,{method:'POST',headers:await hdrs(),body:JSON.stringify(enc(o))});return r.ok?'ok':r.status==409?'taken':'err'};
const ddel=async p=>{const r=await fetch(`${DB}/${p}`,{method:'DELETE',headers:await hdrs()});return r.ok};
const top=async(board,n=10)=>{const r=await fetch(`${DB}/boards/${board}:runQuery`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'score'},direction:'DESCENDING'}],limit:n}})});
  if(!r.ok)throw new Error('query '+r.status);return(await r.json()).filter(x=>x.document).map(x=>({uid:x.document.name.split('/').pop(),...dec(x.document)}))};
const rankOf=async(board,score)=>{const r=await fetch(`${DB}/boards/${board}:runAggregationQuery`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'scores'}],where:{fieldFilter:{field:{fieldPath:'score'},op:'GREATER_THAN',value:{integerValue:String(score)}}}},aggregations:[{alias:'n',count:{}}]}})});
  if(!r.ok)return null;const j=await r.json();return +(j[0]?.result?.aggregateFields?.n?.integerValue??0)+1};
const week=()=>{const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=t.getUTCFullYear(),w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return y+String(w).padStart(2,'0')};
const boards=g=>[g,g+'_w'+week()];
// ---------- names ----------
const ADJ=['Swift','Brave','Lucky','Mighty','Rapid','Clever','Sunny','Turbo','Cosmic','Jolly','Fuzzy','Golden','Silver','Ruby','Blazing','Happy','Super','Ninja','Rocket','Thunder','Pixel','Frosty','Bouncy','Zippy','Epic','Shiny','Wild','Royal','Speedy','Laser'];
const NOUN=['Tiger','Panda','Falcon','Dragon','Fox','Wolf','Rocket','Comet','Shark','Eagle','Otter','Koala','Lion','Bear','Hawk','Racer','Star','Robot','Dolphin','Penguin','Cheetah','Phoenix','Yeti','Gecko','Bolt','Turtle','Owl','Lynx','Moose','Pilot'];
const WORDS=['TIGER','MOON','ROCKET','STAR','PANDA','RIVER','CLOUD','MAPLE','COMET','OCEAN','LEMON','FROST','PIXEL','BERRY','STORM','CORAL','EMBER','OTTER','SUNNY','ZEBRA'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const genName=()=>pick(ADJ)+pick(NOUN)+(10+Math.floor(Math.random()*90));
const genCode=()=>pick(WORDS)+'-'+(1000+Math.floor(Math.random()*9000))+'-'+pick(WORDS);
const BAD=['fuck','shit','bitch','cunt','dick','cock','pussy','penis','vagina','sex','porn','nazi','hitler','rape','slut','whore','fag','nigg','retard','damn','hell','ass','boob','tits','nude','drug','weed','crap','piss','bastard','stfu','wtf','suck','poop','anal','cum','kkk','isis','666','69','420','admin','crimzo','moderator','official'];
const clean=n=>{const l=n.toLowerCase().replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/8/g,'b');return !BAD.some(b=>l.includes(b)&&!(b=='ass'&&/(class|pass|grass|bass|mass)/.test(l))&&!(b=='hell'&&/hello|shell/.test(l)))};
const validName=n=>/^[A-Za-z0-9]{3,16}$/.test(n);
const AV=()=>{try{return CRIMZO.daily._S().av||'😎'}catch(_){return'😎'}};
// ---------- auth ----------
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function init(){try{await loadScript('js/vendor/firebase-app-compat.js?v=13.5.1');await loadScript('js/vendor/firebase-auth-compat.js?v=13.5.1')}catch(e){ready=true;A.offline=true;changed();return}
  firebase.initializeApp(CFG);auth=firebase.auth();
  auth.onAuthStateChanged(async u=>{user=u;prof=null;if(u){try{prof=await dget('users/'+u.uid)}catch(_){}}ready=true;changed();if(u&&!prof&&!busy)openModal('name')})}
let busy=false;
async function claim(name,kind){// reserve the username and make the profile
  const id=name.toLowerCase(),r=await dnew('names',id,{uid:user.uid});if(r=='taken')return'taken';if(r!='ok')return'err';
  try{await dset('users/'+user.uid,{name,kind,av:AV()})}catch(_){await ddel('names/'+id);return'err'}prof={name,kind,av:AV()};changed();return'ok'}
const TAKEN='That name is taken. Try another one.';
async function kidCreate(name,own){busy=true;try{for(let i=0;i<4;i++){const code=genCode();try{await auth.createUserWithEmailAndPassword(name.toLowerCase()+'@'+KID_DOMAIN,code)}catch(e){if(e.code=='auth/email-already-in-use'){if(own)throw new Error(TAKEN);name=genName();continue}throw e}
      const r=await claim(name,'kid');if(r=='taken'){await user.delete().catch(()=>{});if(own)throw new Error(TAKEN);name=genName();continue}if(r!='ok'){await user.delete().catch(()=>{});throw new Error('Could not save your account. Check your internet and try again.')}store.set('kidcode',{name,code});return{name,code}}throw new Error('Please try again')}finally{busy=false}}
async function kidLogin(name,code){await auth.signInWithEmailAndPassword(name.trim().toLowerCase()+'@'+KID_DOMAIN,code.trim().toUpperCase().replace(/\s+/g,''));store.set('kidcode',{name:name.trim(),code:code.trim().toUpperCase()})}
async function deleteAll(){if(!user)return;const u=user;await Promise.all(CRIMZO.games.flatMap(g=>boards(g.id)).map(b=>ddel(`boards/${b}/scores/${u.uid}`).catch(()=>{})));
  if(prof)await ddel('names/'+prof.name.toLowerCase()).catch(()=>{});await ddel('users/'+u.uid).catch(()=>{});store.set('kidcode',null);
  try{await u.delete()}catch(e){await auth.signOut();throw new Error('Your scores and name were deleted. To finish, log in once more and press Delete again.')}}
// ---------- scores ----------
A.submit=async(g,score)=>{if(!user||!prof||!(score>0))return null;score=Math.round(score);let res={};
  for(const b of boards(g)){try{const old=await dget(`boards/${b}/scores/${user.uid}`);if(!old||score>old.score){await dset(`boards/${b}/scores/${user.uid}`,{name:prof.name,score,av:prof.av||AV(),at:new Date()});res[b==g?'all':'week']=true}}catch(_){res.err=true}}
  return res};
A.mountBoard=(el,g)=>{if(!el)return;let tab=store.get('lbtab','all');
  const render=async()=>{const b=tab=='all'?g:g+'_w'+week();
    el.innerHTML=`<h3>🏆 Leaderboard</h3><div class="lbt"><button data-t="all" aria-pressed="${tab=='all'}">All time</button><button data-t="week" aria-pressed="${tab=='week'}">This week</button></div><div class="lbl"><p class="lbm">Loading…</p></div><div class="lbf"></div>`;
    el.querySelectorAll('.lbt button').forEach(x=>x.onclick=()=>{tab=x.dataset.t;store.set('lbtab',tab);render()});
    let rows;try{rows=await top(b,10)}catch(_){el.querySelector('.lbl').innerHTML='<p class="lbm">Leaderboard is not available right now.</p>';return}
    if(!el.isConnected)return;
    el.querySelector('.lbl').innerHTML=rows.length?`<ol>${rows.map((r,i)=>`<li class="${user&&r.uid==user.uid?'me':''}"><span class="lr">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="la">${esc(r.av||'😎')}</span><span class="ln">${esc(r.name)}</span><b>${r.score.toLocaleString()}</b></li>`).join('')}</ol>`:`<p class="lbm">No scores yet${tab=='week'?' this week':''}. Be the first!</p>`;
    const f=el.querySelector('.lbf');
    if(!user||!prof){f.innerHTML=`<button class="lbjoin" data-acct="open">Log in to get on the leaderboard</button>`;return}
    const mine=await dget(`boards/${b}/scores/${user.uid}`).catch(()=>null);if(!el.isConnected)return;
    if(mine){const rk=await rankOf(b,mine.score);f.innerHTML=`Your best: <b>${mine.score.toLocaleString()}</b>${rk?` · rank <b>#${rk}</b>`:''}`}else f.innerHTML=`Play to set your first score, <b>${esc(prof.name)}</b>!`};
  el._lb=render;render()};
// ---------- header button ----------
A.button=()=>{if(!ready)return'';if(A.offline)return'';if(user&&prof)return`<button class="acb on" data-acct="open" title="Your account">${esc(prof.av||'😎')}<span>${esc(prof.name)}</span></button>`;return`<button class="acb" data-acct="open">👤<span>Log in</span></button>`};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-acct]');if(!b)return;e.preventDefault();
  if(user&&!prof){const em=user.email||'';if(em.endsWith('@'+KID_DOMAIN)){const r=await claim(em.split('@')[0].replace(/^./,c=>c.toUpperCase()),'kid');if(r=='ok')return openModal('profile')}return openModal('name',{kind:user.providerData[0]?.providerId=='google.com'?'google':'email'})}
  openModal(user&&prof?'profile':'start')});
// ---------- the account window ----------
let mv=null;
const ageBand=()=>store.get('agegate',null);
function openModal(view,data){if(!auth){if(A.offline)alert('Accounts need an internet connection.');return}
  if(!mv){mv=document.createElement('div');mv.className='acm';mv.setAttribute('role','dialog');mv.setAttribute('aria-modal','true');mv.addEventListener('click',e=>{if(e.target==mv)close()});document.body.appendChild(mv)}
  mv.hidden=false;document.body.classList.add('acmo');show(view,data)}
const close=()=>{if(mv){mv.hidden=true;document.body.classList.remove('acmo')}};
addEventListener('keydown',e=>{if(e.key=='Escape'&&mv&&!mv.hidden)close()});
const err=e=>{const c=e?.code||'';return c.includes('wrong-password')||c.includes('invalid-credential')||c.includes('user-not-found')||c.includes('invalid-login')?'That name/email or code/password is not right.':c.includes('email-already-in-use')?'That email already has an account. Try logging in.':c.includes('weak-password')?'Password needs at least 6 characters.':c.includes('invalid-email')?'That email does not look right.':c.includes('popup-closed')||c.includes('cancelled-popup')?'The Google window was closed.':c.includes('popup-blocked')?'Your browser blocked the Google window. Allow pop-ups and try again.':c.includes('too-many-requests')?'Too many tries. Wait a minute and try again.':c.includes('network')?'No internet connection.':(e?.message||'Something went wrong. Try again.')};
function show(view,data={}){const card=h=>{mv.innerHTML=`<div class="acc"><button class="acx" aria-label="Close">✕</button>${h}</div>`;mv.querySelector('.acx').onclick=close};
  const on=(sel,f)=>{const el=mv.querySelector(sel);if(el)el.onclick=f};
  const fail=(m)=>{const p=mv.querySelector('.acerr');if(p){p.textContent=m;p.hidden=false}};
  const wait=(btn,f)=>async()=>{const b=mv.querySelector(btn);if(b){b.disabled=true;b.dataset.t=b.textContent;b.textContent='Please wait…'}try{await f()}catch(e){fail(err(e))}finally{if(b&&b.isConnected){b.disabled=false;b.textContent=b.dataset.t}}};
  if(view=='start'){card(`<div class="acl">👤</div><h2>Your Crimzo account</h2><p class="acs">Save your scores and get on the leaderboards. Free!</p>
      <button class="cta acw" id="acNew">Create an account</button><button class="ghost acw" id="acOld">I already have an account</button><p class="acf">You can always play without an account. <a href="privacy.html" target="_blank">Privacy</a></p>`);
    on('#acNew',()=>show(ageBand()?ageBand()=='kid'?'kid':'teen':'age'));on('#acOld',()=>show('login'));return}
  if(view=='age'){const y=new Date().getFullYear();card(`<h2>When were you born?</h2><p class="acs">This helps us keep Crimzo safe for everyone.</p>
      <div class="acrow"><select id="acM" aria-label="Month"><option value="">Month</option>${['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,i)=>`<option value="${i}">${m}</option>`).join('')}</select>
      <select id="acY" aria-label="Year"><option value="">Year</option>${Array.from({length:90},(_,i)=>y-4-i).map(v=>`<option>${v}</option>`).join('')}</select></div><p class="acerr" hidden></p><button class="cta acw" id="acGo">Continue</button>`);
    on('#acGo',()=>{const m=mv.querySelector('#acM').value,yy=mv.querySelector('#acY').value;if(m===''||!yy)return fail('Pick a month and a year.');const now=new Date();let age=now.getFullYear()-+yy;if(now.getMonth()<+m)age--;
      const band=age<13?'kid':'teen';store.set('agegate',band);show(band=='kid'?'kid':'teen')});return}
  if(view=='teen'){card(`<h2>Create an account</h2><p class="acs">Choose how you want to sign in.</p>
      <button class="acg acw" id="acG"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button>
      <button class="ghost acw" id="acE">✉️ Use email and password</button><button class="ghost acw" id="acK">🎮 Kid-style account (no email)</button><p class="acerr" hidden></p>`);
    on('#acG',wait('#acG',async()=>{busy=true;try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());prof=await dget('users/'+user.uid).catch(()=>null);if(prof){changed();close()}else show('name',{kind:'google'})}finally{busy=false}}));
    on('#acE',()=>show('email',{mode:'new'}));on('#acK',()=>show('kid'));return}
  if(view=='kid'){let opts=[genName(),genName(),genName()],sel=0,own='';
    const draw=()=>{card(`<div class="acl">🎮</div><h2>Pick your player name</h2><p class="acs">No email or real name needed. Pick a name, or type your own:</p>
      <div class="acnames">${opts.map((n,i)=>`<button data-i="${i}" aria-pressed="${i==sel&&!own}">${n}</button>`).join('')}</div><button class="acmore" id="acMore">🔄 Show other names</button>
      <div class="acor">or</div><input id="acOwn" class="acin${own?' on':''}" maxlength="16" placeholder="✏️ Type my own name" autocomplete="off" spellcheck="false" value="${esc(own)}"><p class="acf">3–16 letters or numbers, no spaces. Don't use your real name or school.</p>
      <p class="acerr" hidden></p><button class="cta acw" id="acMk">Create my account</button>`);
      const inp=mv.querySelector('#acOwn');inp.oninput=()=>{const had=!!own;own=inp.value.trim();inp.classList.toggle('on',!!own);if(had!=!!own)mv.querySelectorAll('.acnames button').forEach(b=>b.setAttribute('aria-pressed',!own&&+b.dataset.i==sel))};
      mv.querySelectorAll('.acnames button').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;own='';draw()});on('#acMore',()=>{opts=[genName(),genName(),genName()];sel=0;own='';draw()});
      on('#acMk',wait('#acMk',async()=>{if(own){if(!validName(own))return fail('Use 3–16 letters or numbers, no spaces.');if(!clean(own))return fail('Please choose a different name.');
        const t=await dget('names/'+own.toLowerCase()).catch(()=>null);if(t)return fail(TAKEN)}
        const r=await kidCreate(own||opts[sel],!!own);show('code',r)}))};draw();return}
  if(view=='code'){card(`<div class="acl">🔑</div><h2>Welcome, ${esc(data.name)}!</h2><p class="acs">This is how you log in on another phone or computer. <b>Write it down</b> or ask a grown-up to keep it safe.</p>
      <div class="accode"><small>Player name</small><b>${esc(data.name)}</b><small>Secret code</small><b class="sec">${esc(data.code)}</b></div><button class="ghost acw" id="acCp">📋 Copy</button><p class="acf">Never share your secret code with other players.</p><button class="cta acw" id="acOk">I wrote it down</button>`);
    on('#acCp',()=>{navigator.clipboard?.writeText(`Crimzo player name: ${data.name}\nSecret code: ${data.code}`);mv.querySelector('#acCp').textContent='✅ Copied'});on('#acOk',close);return}
  if(view=='name'){const sug=genName();card(`<h2>Choose a username</h2><p class="acs">This shows on the leaderboards. Don't use your real name.</p>
      <input id="acN" class="acin" maxlength="16" placeholder="e.g. ${sug}" autocomplete="off" spellcheck="false"><p class="acf">3–16 letters or numbers. No spaces.</p><p class="acerr" hidden></p><button class="cta acw" id="acSv">Save</button><button class="acmore" id="acSg">🎲 Pick one for me</button>`);
    on('#acSg',()=>{mv.querySelector('#acN').value=genName()});
    on('#acSv',wait('#acSv',async()=>{const n=mv.querySelector('#acN').value.trim();if(!validName(n))return fail('Use 3–16 letters or numbers, no spaces.');if(!clean(n))return fail('Please choose a different name.');
      busy=true;try{const r=await claim(n,data.kind||(user.providerData[0]?.providerId=='google.com'?'google':'email'));if(r=='taken')return fail('That name is taken. Try another one.');if(r!='ok')return fail('Could not save. Try again.');close()}finally{busy=false}}));return}
  if(view=='email'){const nw=data.mode=='new';card(`<h2>${nw?'Sign up with email':'Log in with email'}</h2><input id="acEm" class="acin" type="email" placeholder="Email" autocomplete="email"><input id="acPw" class="acin" type="password" placeholder="Password${nw?' (6+ characters)':''}" autocomplete="${nw?'new-password':'current-password'}">
      <p class="acerr" hidden></p><button class="cta acw" id="acGo">${nw?'Sign up':'Log in'}</button>${nw?'':'<button class="acmore" id="acFg">Forgot password?</button>'}`);
    on('#acGo',wait('#acGo',async()=>{const em=mv.querySelector('#acEm').value.trim(),pw=mv.querySelector('#acPw').value;if(nw){if(ageBand()=='kid')return fail('Email accounts are for ages 13 and up.');busy=true;try{await auth.createUserWithEmailAndPassword(em,pw);show('name',{kind:'email'})}finally{busy=false}}
      else{await auth.signInWithEmailAndPassword(em,pw);close()}}));
    on('#acFg',wait('#acFg',async()=>{const em=mv.querySelector('#acEm').value.trim();if(!em)return fail('Type your email first.');await auth.sendPasswordResetEmail(em);fail('We sent you an email to reset your password.')}));return}
  if(view=='login'){card(`<h2>Log in</h2><p class="acs"><b>Kid Account:</b> type your player name and secret code.</p>
      <input id="acKn" class="acin" placeholder="Player name" autocomplete="username" spellcheck="false"><input id="acKc" class="acin" placeholder="Secret code (like TIGER-1234-MOON)" autocomplete="current-password" spellcheck="false" style="text-transform:uppercase">
      <p class="acerr" hidden></p><button class="cta acw" id="acKg">Log in</button>${ageBand()=='kid'?'':`<div class="acor">or</div><button class="acg acw" id="acG">Continue with Google</button><button class="ghost acw" id="acE">✉️ Log in with email</button>`}`);
    on('#acKg',wait('#acKg',async()=>{const n=mv.querySelector('#acKn').value,c=mv.querySelector('#acKc').value;if(!n.trim()||!c.trim())return fail('Type your player name and secret code.');await kidLogin(n,c);close()}));
    on('#acG',wait('#acG',async()=>{busy=true;try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());prof=await dget('users/'+user.uid).catch(()=>null);if(prof){changed();close()}else show('name',{kind:'google'})}finally{busy=false}}));
    on('#acE',()=>show('email',{mode:'login'}));return}
  if(view=='profile'){const kc=store.get('kidcode',null),kind=prof?.kind;
    card(`<div class="acl big">${esc(prof?.av||'😎')}</div><h2>${esc(prof?.name||'Player')}</h2><p class="acs">${kind=='kid'?'🎮 Kid Account':kind=='google'?'Google account':'Email account'}</p>
      ${kind=='kid'&&kc&&kc.name?.toLowerCase()==prof.name.toLowerCase()?`<details class="acdet"><summary>🔑 Show my secret code</summary><div class="accode"><small>Player name</small><b>${esc(prof.name)}</b><small>Secret code</small><b class="sec">${esc(kc.code)}</b></div></details>`:''}
      <p class="acf">Your best scores go on the leaderboards on each game page. Your avatar comes from the Daily page.</p>
      <button class="ghost acw" id="acAv">🔄 Use my current avatar ${esc(AV())}</button><button class="cta acw" id="acOut">Log out</button><button class="acdel" id="acDel">Delete my account</button><p class="acerr" hidden></p><p class="acf"><a href="privacy.html" target="_blank">Privacy</a></p>`);
    on('#acAv',wait('#acAv',async()=>{await dset('users/'+user.uid,{name:prof.name,kind:prof.kind,av:AV()});prof.av=AV();changed();show('profile')}));
    on('#acOut',async()=>{await auth.signOut();close()});
    on('#acDel',()=>{card(`<h2>Delete your account?</h2><p class="acs">This deletes your name and all your leaderboard scores. It cannot be undone.</p><p class="acerr" hidden></p><button class="acdel big" id="acYes">Yes, delete everything</button><button class="ghost acw" id="acNo">Cancel</button>`);
      on('#acNo',()=>show('profile'));on('#acYes',wait('#acYes',async()=>{await deleteAll();card(`<h2>Account deleted</h2><p class="acs">Your name and scores are gone. You can still play as a guest.</p><button class="cta acw" id="acOk">OK</button>`);on('#acOk',close)}))});return}}
A.open=openModal;A._t={genName,genCode,clean,week};
CRIMZO.acct=A;
if(document.readyState=='complete')setTimeout(init,50);else addEventListener('load',()=>setTimeout(init,50));
})();
