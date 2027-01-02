{
const $ = s => document.querySelector(s);
const GAMES=CRIMZO.games,DY=CRIMZO.daily;
const CATS=['All',...new Set(GAMES.map(g=>g.cat))];
let cat='All',query='';
const best=id=>store.get('best-'+id,0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- Views ---------- */
const PLAYI='<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.5l11 6.5-11 6.5z" fill="#fff"/></svg>';
const PAUSEI='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z" fill="currentColor"/></svg>';
const card=g=>`<a class="card" href="#play-${g.id}"><div class="thumb">${g.art()}<img class="pst" data-p="${g.id}" alt=""><span class="shine"></span><span class="playb">${PLAYI}</span>${DY.has(g.id)?'<span class="dribbon">🎯 CHALLENGE</span>':g.isNew&&!best(g.id)?'<span class="ribbon">NEW</span>':''}</div><div class="t"><div><h3>${g.name}</h3><small>${g.cat}</small></div>${best(g.id)?`<span class="best">Best ${best(g.id)}</span>`:''}</div></a>`;
const ICON={All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',Sports:'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20',Action:'M13 2L4 14h7l-1 8 9-12h-7z',Flying:'M2 16l20-8-6 10-4-3-4 5v-5z',Racing:'M4 21V4h12l-2 4 2 4H6',Arcade:'M6 9h12a4 4 0 014 4v2a3 3 0 01-5 2l-2-2H9l-2 2a3 3 0 01-5-2v-2a4 4 0 014-4zM8 11v4M6 13h4',Puzzle:'M4 4h6v3a2 2 0 104 0V4h6v6h-3a2 2 0 100 4h3v6h-6v-3a2 2 0 10-4 0v3H4z',Strategy:'M9 3h6v4l2 2v2H7V9l2-2zM8 11h8l1 8H7zM5 19h14v2H5z'};
let slideT=null,slide=0;
const POP=['supercar','formula','moto','stick','plane','knight','tanks','racer','golf','hoops'];
const big=(g,rank)=>`<a class="card bigc" href="#play-${g.id}"><div class="thumb">${g.art()}<img class="pst" data-p="${g.id}" alt=""><span class="shine"></span><span class="playb">${PLAYI}</span>${rank?`<span class="rank">#${rank}</span>`:''}${DY.has(g.id)?'<span class="dribbon">🎯 CHALLENGE</span>':g.isNew&&!best(g.id)?'<span class="ribbon">NEW</span>':''}<div class="cap"><h3>${g.name}</h3><small>${g.cat}${best(g.id)?` · Best ${best(g.id)}`:''}</small></div></div></a>`;
function home(){
  const S=GAMES.find(g=>g.id=='supercar')||GAMES[0];
  const recent=store.get('recent',[]).map(id=>GAMES.find(g=>g.id==id)).filter(Boolean);
  const pop=POP.map(id=>GAMES.find(g=>g.id==id)).filter(Boolean);
  const fresh=GAMES.filter(g=>g.isNew);
  if(query||cat!='All'){app.innerHTML=`
  <div class="chips" role="group" aria-label="Categories">${chips()}</div>
  <h2><span class="bar2"></span>${query?`Results for “${esc(query)}”`:cat+' games'}</h2><div class="grid" id="grid"></div>`;drawGrid();wireChips();return}
  app.innerHTML=`
  <section class="showc" aria-label="Featured game: ${S.name}">
    <div class="shbg"><img class="pst kb" data-p="${S.id}" alt=""></div><div class="shfade"></div><div class="shscan"></div>
    ${[...Array(16)].map((_,i)=>`<i class="spark" style="left:${(i*37)%100}%;animation-delay:${-(i*.83)%9}s;animation-duration:${7+(i%5)}s"></i>`).join('')}
    <div class="shin">
      <span class="tag"><b>★ TOP PICK</b> ${S.cat} · Race nine rivals over three laps</span>
      <h1>${S.name}</h1>
      <p>${S.blurb}</p>
      <ul class="shfeat"><li><b>5</b>circuits</li><li><b>9</b>camera views</li><li><b>10</b>cars on the grid</li></ul>
      <div class="btns"><a class="cta big pulse" href="#play-${S.id}">${PLAYI}Race now</a><span class="free">Free · no download · phone or PC</span></div>
    </div>
  </section>
  ${DY.homeStrip()}
  <div class="perks"><div><b>${GAMES.length}</b><span>free games</span></div><div><b>0</b><span>downloads</span></div><div><b>3</b><span>difficulty levels</span></div><div><b>Phone + PC</b><span>works everywhere</span></div></div>
  <div class="chips" role="group" aria-label="Categories">${chips()}</div>
  ${recent.length?`<h2><span class="bar2"></span>Keep playing</h2><div class="row">${recent.map(card).join('')}</div>`:''}
  <h2><span class="bar2"></span>Popular games <span class="fire">🔥</span></h2>
  <div class="pop">${pop.map((g,i)=>big(g,i+1)).join('')}</div>
  ${fresh.length?`<h2><span class="bar2"></span>New on Crimzo</h2><div class="row wide">${fresh.map(g=>big(g)).join('')}</div>`:''}
  <h2 id="all-games"><span class="bar2"></span>All games</h2>
  <div class="grid" id="grid"></div>`;
  drawGrid();wireChips();
  const sh=app.querySelector(".showc");sh.onmousemove=e=>{const r=sh.getBoundingClientRect();sh.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));sh.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))};
}
const chips=()=>CATS.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${ICON[c]||ICON.All}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>${c}</button>`).join('');
const wireChips=()=>app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;home();fillP()});
const findG=q=>GAMES.filter(g=>(cat=='All'||g.cat==cat||q)&&(g.name+' '+g.cat+' '+g.blurb).toLowerCase().includes(q));
function drawGrid(){
  const list=findG(query);
  const el=$('#grid');if(el)el.innerHTML=list.length?list.map(g=>big(g)).join(''):`<p class="empty">No games match “${esc(query)}”.</p>`;fillP();
}

const fillP=()=>{const im=[...document.querySelectorAll('img.pst[data-p]:not([src])')];let i=0;const f=()=>{const el=im[i++];if(!el)return;if(el.isConnected&&CRIMZO.poster){const u=CRIMZO.poster(el.dataset.p);if(u){el.onload=()=>el.classList.add('ok');el.src=u}}requestAnimationFrame(f)};requestAnimationFrame(f)};
let run=null;
const DEV=[['phone','Phone','<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>'],['tablet','iPad','<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M11 17.5h2"/>'],['pc','Computer','<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>']];
const autoDev=()=>{const ua=navigator.userAgent,tp=navigator.maxTouchPoints||0,coarse=matchMedia('(pointer:coarse)').matches,big=Math.min(screen.width,screen.height)>=700;
  if(/iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua)||(/Macintosh/.test(ua)&&tp>1)||(/Android/i.test(ua)&&!/Mobile/i.test(ua)))return 'tablet';
  if(/iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini|Mobile/i.test(ua))return big&&!/iPhone|iPod/.test(ua)?'tablet':'phone';
  if(coarse&&!matchMedia('(any-pointer:fine)').matches)return big?'tablet':'phone';return 'pc'};
CRIMZO.dev=autoDev();
const isFS=()=>document.body.classList.contains('fsmode');
function enterFS(land){document.body.classList.add('fsmode');const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;
  if(rq&&!document.fullscreenElement&&!document.webkitFullscreenElement){try{const r=rq.call(el,{navigationUI:'hide'});r?.then?.(()=>screen.orientation?.lock?.(land?'landscape':'portrait').catch(()=>{})).catch(()=>{})}catch(e){}}}
function exitFS(){document.body.classList.remove('fsmode');if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)?.catch?.(()=>{})}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('fsmode')});
document.addEventListener('webkitfullscreenchange',()=>{if(!document.webkitFullscreenElement)document.body.classList.remove('fsmode')});
function play(g){
  const r=store.get('recent',[]).filter(i=>i!=g.id);r.unshift(g.id);store.set('recent',r.slice(0,6));
  let dev=store.get('device2',null)||autoDev();CRIMZO.dev=dev;const AUTO=autoDev();
  const land=0;
  app.innerHTML=`
  <a class="back" href="#">← All games</a>
  <div class="gwrap">
    <div class="mainc">
    <section class="cover" id="cover">
      <div class="cbg"><img class="pst kb" data-p="${g.id}" alt=""></div><div class="cshade"></div><div class="cbadge"><img src="img/logo.webp" alt="Crimzo" style="height:34px;width:auto"></div>
      ${[...Array(10)].map((_,i)=>`<i class="spark" style="left:${(i*41)%100}%;animation-delay:${-(i*.9)%9}s;animation-duration:${6+(i%4)}s"></i>`).join('')}
      <div class="cin">
        <div class="cleft">
          <span class="tag"><b>${esc(g.cat.toUpperCase())}</b> Free · no download</span>
          <h1 class="ctitle">${g.name}</h1>
          <p class="cblurb">${g.blurb}</p>
          ${best(g.id)?`<div class="cbest">Your best: <b>${best(g.id)}</b></div>`:''}
          <button class="cta big pulse" id="go">${PLAYI}Play</button>
          ${DY.coverBox(g.id)}
          <div class="devh">${dev==AUTO&&!store.get('device2',null)?'Your device (found automatically) · tap to change':'Your device'}</div>
          <div class="devs" role="group" aria-label="Choose your device">${DEV.map(([id,n,ic])=>`<button data-d="${id}" aria-pressed="${id==dev}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div>
          <div class="devh">Difficulty</div>
          <div class="devs difs" role="group" aria-label="Choose difficulty">${['Easy','Normal','Hard'].map((n,i)=>`<button data-v="${i}" aria-pressed="${i==DIFF.v}"><span class="dd">${'●'.repeat(i+1)}${'○'.repeat(2-i)}</span>${n}</button>`).join('')}</div>
          <div class="devh">Graphics</div>
          <div class="devs gfxs" role="group" aria-label="Graphics">${[['high','✨ High graphics'],['low','⚡ Fast (less lag)']].map(([k,n])=>`<button data-q="${k}" aria-pressed="${(RFX.low?'low':'high')==k}">${n}</button>`).join('')}</div>
          <div class="ctls" id="ctl"></div>
        </div>
      </div>
    </section>
    <div class="housing" id="hs" hidden>
      <div class="hud"><h1>${g.name}</h1><div class="pills"><div class="pill"><span>${g.score}</span><b id="sc">0</b></div><div class="pill"><span>Best</span><b id="bs">${best(g.id)}</b></div>
        <button class="hbtn" id="fs" aria-label="Full screen"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Full screen</span></button></div></div>
      <div class="screen" data-land="${g.make?'':''}"><canvas id="cv"></canvas>
        <div class="pad" id="pad" hidden><div class="padl"></div><div class="padr"></div></div>
        <button class="fsx" id="fsx" aria-label="Exit full screen">✕</button><button class="fsbig" id="fsb"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Full screen</button>
        <div class="gtools" id="gtl"><button id="psb" aria-label="Pause" title="Pause (P)">${PAUSEI}</button><button id="rsx" aria-label="Restart" title="Restart">↻</button><button id="gfq" aria-label="Graphics" title="Graphics: High or Fast">✨ HIGH</button>${g.tilt||['blade','knight','stick','tanks'].includes(g.id)?'<button id="tlt" aria-label="Tilt steering" title="Tilt your phone to steer">📱</button>':''}</div><div class="ghint" id="gh"></div>
        <div class="rot">↻ Turn your device sideways for a bigger game</div>
        <div class="over" id="pv" role="dialog" aria-label="Game paused" hidden><h2>Paused</h2><p>${g.name}</p><button class="cta" id="pgo">${PLAYI}Keep playing</button><div class="obtns"><button class="ghost" id="prs">↻ Restart</button><button class="ghost" id="psn"></button><button class="ghost" id="pgq"></button><button class="ghost" id="pmn">Menu</button></div></div>
        <div class="over" id="ov" hidden><h2 id="ot"></h2><p id="op">${g.score}</p><div class="sc" id="os"></div><div id="dov"></div><div class="obtns"><button class="cta" id="again">${PLAYI}Play again</button><button class="ghost" id="menu">Menu</button></div></div>
      </div>
    </div>
    </div>
    <aside class="side">
      <div class="box"><h3>How to play</h3><p>${g.how}</p><div class="ctrl"><button id="rs">Restart</button><button id="fs2">Full screen</button></div></div>
      <div class="box lb" id="lbox"></div>
      <div class="box"><h3>More games</h3>${GAMES.filter(x=>x!=g).map(x=>`<a class="mini" href="#play-${x.id}"><span class="mth">${x.art()}<img class="pst" data-p="${x.id}" alt=""></span><span><b>${x.name}</b><br><small style="color:var(--mute)">${x.cat}</small></span></a>`).join('')}</div>
    </aside>
  </div>`;
  const cv=$('#cv'),ctx=cv.getContext('2d'),ov=$('#ov'),cover=$('#cover'),hs=$('#hs'),pad=$('#pad'),gtl=$('#gtl'),fsBtn=$('#fs');
  const st={state:'cover',score:0};
  // Everything this game listens to is switched off together when the player leaves it.
  const AC=new AbortController(),listen=(el,ev,fn,o={})=>el.addEventListener(ev,fn,{...o,signal:AC.signal});
  const hud=()=>{$('#sc').textContent=st.score};
  const showCtl=()=>{const list=(g.ctl&&(dev=='pc'?g.ctl.pc:g.ctl.touch))||[];$('#ctl').innerHTML=list.map(([k,v])=>`<div class="ck"><kbd>${k}</kbd><span>${v}</span></div>`).join('');
    app.querySelectorAll('.devs:not(.difs):not(.gfxs) button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d==dev))};
  app.querySelectorAll('.difs button').forEach(b=>b.onclick=()=>{store.set('diff',+b.dataset.v);app.querySelectorAll('.difs button').forEach(x=>x.setAttribute('aria-pressed',x==b))});
  showCtl();app.querySelectorAll('.devs:not(.difs):not(.gfxs) button').forEach(b=>b.onclick=()=>{const was=dev=='pc';dev=b.dataset.d;CRIMZO.dev=dev;store.set('device2',dev==AUTO?null:dev);if(g.wide&&was!=(dev=='pc'))return route();showCtl()});
  const api={add(n){st.score+=n;hud()},ev(n,v){if(st.state=='play')DY.ev(g.id,n,v)},end(msg){if(st.state!='play')return;releaseAll();G.ended?.();st.state='over';const b=best(g.id);if(b>0&&st.score>b)DY.ev(g.id,'best');$('#dov').innerHTML=DY.overLine(g.id);if(st.score>b)store.set('best-'+g.id,st.score);
    $('#bs').textContent=best(g.id);$('#ot').textContent=msg||(st.score>b&&st.score>0?'New best!':'Game over');$('#os').textContent=st.score;pad.hidden=true;ov.hidden=false;$('#fsb')?.classList.remove('show');saveLB()}};
  const saveLB=()=>{const A=CRIMZO.acct,sc=st.score,d=$('#dov');if(!A||!d||!(sc>0))return;
    if(A.user&&A.prof){d.insertAdjacentHTML('beforeend','<p class="lbsv" id="lbsv">Saving to the leaderboard…</p>');A.submit(g.id,sc).then(r=>{const e=$('#lbsv');if(e)e.textContent=r?.err?'Could not save your score. Check your internet.':r?.all?'🏆 New best on the leaderboard!':r?.week?'🏆 New best this week!':'Your best is still higher. Keep going!';$('#lbox')?._lb?.()})}
    else if(A.ready&&!A.offline)d.insertAdjacentHTML('beforeend','<p class="lbsv"><button class="lbjoin" data-acct="open">Log in to save your score on the leaderboard</button></p>')};
  CRIMZO.acct?.mountBoard($('#lbox'),g.id);
  const G=g.make(api);
  // Sharp graphics: draw at the size the canvas is really shown on screen (up to ~2.4 megapixels), and re-fit on resize / full screen.
  // Smooth on every device: the drawing size adapts to how fast the device really is (checked every ~0.7 s) and is remembered per game.
  const PH=matchMedia('(pointer:coarse)').matches,QK='q3-'+g.id;let RK=0,CAP=clamp(+store.get(QK,PH?2:3)||2,.625,3),fr=0,ft=0,okT=0,slowN=0,warm=0,prevQ=null,lockQ=false,dirty=false;const fit=()=>{const r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=r.width||G.w;let k=clamp(w*dpr/G.w,1,3);k=Math.min(k,Math.sqrt((PH?Math.min(G.big||1.8e6,1.8e6):(G.big||2.4e6))/(G.w*G.h)));k=Math.max(Math.min(1,CAP),Math.round(Math.min(k,CAP)*8)/8);
    if(k==RK)return;RK=k;dirty=true;cv.width=Math.round(G.w*k);cv.height=Math.round(G.h*k);ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingQuality='high'};
  cv.style.setProperty('--ar',G.w/G.h);fit();cv.addEventListener('contextrestored',()=>{RK=0;fit()});const ro=window.ResizeObserver?new ResizeObserver(()=>fit()):null;ro?.observe(cv);listen(window,'resize',()=>{fit();placeTools()});
  $('.screen').dataset.land=G.w>G.h?'1':'0';
  CRIMZO.q=clamp(CAP/2,0,1);G.mount?.($('.screen'),cv);
  // Graphics: High = all effects, sharp; Fast = no extra effects and a lighter picture, so slow devices lag less
  const gfxApply=()=>{const lo=RFX.low;if(lo){CAP=Math.min(CAP,PH?1:1.25);lockQ=true}else{CAP=clamp(+store.get(QK,PH?2:3)||2,.625,3);if(CAP<(PH?1.5:2))CAP=PH?1.5:2;lockQ=false}RK=0;fit();CRIMZO.q=lo?0:clamp(CAP/2,0,1);
    const q=$('#gfq');$('#pgq').textContent=lo?'⚡ Graphics: Fast':'✨ Graphics: High';if(q){q.textContent=lo?'⚡ FAST':'✨ HIGH';q.classList.toggle('on',!lo)}app.querySelectorAll('.gfxs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q==(lo?'low':'high')))};
  app.querySelectorAll('.gfxs button').forEach(b=>b.onclick=()=>{RFX.set(b.dataset.q);gfxApply()});
  $('#gfq').onclick=e=>{e.stopPropagation();RFX.set(RFX.low?'high':'low');gfxApply();if(st.state=='play')cv.focus?.()};if(RFX.low)gfxApply();else $('#pgq').textContent='✨ Graphics: High';
  G.reset();
  // touch buttons
  // Touch buttons: each finger "owns" the button under it, so you can slide from ◀ to ▶ without lifting. A short buzz confirms each press.
  const held=new Map(),buzz=()=>{try{navigator.vibrate?.(12)}catch(_){}};
  const press=(b,on)=>{const code=b.dataset.code;if(on){if(b.classList.contains('on'))return;b.classList.add('on');buzz();if(st.state=='play')G.key?.(code,true)}else{if(!b.classList.contains('on'))return;b.classList.remove('on');if(st.state=='play')G.key?.(code,false)}};
  const btnAt=(x,y)=>{let best=null,bd=1e9;for(const b of pad.querySelectorAll('button')){const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d=Math.hypot(x-cx,y-cy);if(d<r.width*.85&&d<bd){bd=d;best=b}}return best};
  const fingerTo=(id,b)=>{const old=held.get(id);if(old==b)return;held.set(id,b);if(old&&![...held.values()].includes(old))press(old,false);if(b)press(b,true)};
  const fingerUp=id=>{const old=held.get(id);held.delete(id);if(old&&![...held.values()].includes(old))press(old,false)};
  const mkPad=(el,list)=>{el.innerHTML='';for(const [lab,code] of list||[]){const b=document.createElement('button');b.textContent=lab;b.dataset.code=code;b.setAttribute('aria-label',code.replace('Arrow',''));
    b.addEventListener('pointerdown',e=>{e.preventDefault();hideHint();try{b.releasePointerCapture?.(e.pointerId)}catch(_){}fingerTo(e.pointerId,b)});b.addEventListener('contextmenu',e=>e.preventDefault());el.appendChild(b)}};
  pad.onpointermove=e=>{if(held.has(e.pointerId))fingerTo(e.pointerId,btnAt(e.clientX,e.clientY))};
  for(const ev of ['pointerup','pointercancel'])listen(window,ev,e=>{if(held.has(e.pointerId))fingerUp(e.pointerId)});
  mkPad(pad.querySelector('.padl'),g.pad?.l);mkPad(pad.querySelector('.padr'),g.pad?.r);
  if(g.pad?.l?.length==1&&g.pad?.r?.length==1){pad.classList.add('zones');$('#gh')?.classList.add('zh');const CH={ArrowLeft:'<path d="M15 5l-7 7 7 7"/>',ArrowRight:'<path d="M9 5l7 7-7 7"/>'};pad.querySelectorAll('button').forEach(b=>{if(CH[b.dataset.code])b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${CH[b.dataset.code]}</svg><span>${b.dataset.code=='ArrowLeft'?'LEFT':'RIGHT'}</span>`})}
  const start=()=>{pv.hidden=true;CRIMZO.hush=false;lateUp=[];tiltOn?.();cover.hidden=true;hs.hidden=false;G.reset();CRIMZO.soundSync();st.score=0;hud();st.state='play';CRIMZO.music.duck(true);DY.ev(g.id,'play');ov.hidden=true;pad.hidden=!(g.pad&&dev!='pc');
    if(dev!='pc'&&!isFS())enterFS(G.w>G.h);cv.focus?.();placeTools();setTimeout(showFsb,300);showHint()};
  let ghT=0;const gh=$('#gh'),hideHint=()=>{gh.classList.remove('show');clearTimeout(ghT)};
  const showHint=()=>{const list=(g.ctl&&(dev=='pc'?g.ctl.pc:g.ctl.touch))||[];if(!list.length)return;gh.innerHTML=`<b>${dev=='pc'?'Controls':'How to play'}</b>`+list.slice(0,4).map(([k,v])=>`<div><kbd>${k}</kbd><span>${v}</span></div>`).join('');
    gh.classList.add('show');clearTimeout(ghT);ghT=setTimeout(hideHint,3000);const t0=Date.now();let mv=0,lx=null,ly=null;const done=()=>{hideHint();removeEventListener('keydown',off);removeEventListener('pointerdown',off,true);removeEventListener('pointermove',mm,true)},off=()=>{if(Date.now()-t0>350)done()},mm=e=>{if(lx!=null)mv+=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;if(mv>80&&Date.now()-t0>500)done()};addEventListener('keydown',off);addEventListener('pointerdown',off,true);addEventListener('pointermove',mm,true)};
  // Pause: button, P key, controller Start, and by itself when the player switches to another tab or app.
  const pv=$('#pv');let lateUp=[],relock=false;
  const snd=()=>{$('#psn').textContent=SFX.muted?'🔇 Sound off':'🔊 Sound on'};
  const toggleMute=()=>{const was=SFX.muted;G.key?.('KeyM',true);G.key?.('KeyM',false);if(SFX.muted==was)SFX.toggle();CRIMZO.soundSync();snd()};
  const pause=()=>{if(st.state!='play')return;releaseAll();st.state='pause';hideHint();CRIMZO.hush=true;CRIMZO.soundSync();CRIMZO.music.duck(false);
    relock=document.pointerLockElement==cv;if(relock)document.exitPointerLock();
    gtl.classList.remove('show');$('#fsb').classList.remove('show');pad.hidden=true;snd();pv.hidden=false;$('#pgo').focus({preventScroll:true})};
  const resume=()=>{if(st.state!='pause')return;pv.hidden=true;CRIMZO.hush=false;CRIMZO.soundSync();CRIMZO.music.duck(true);pad.hidden=!(g.pad&&dev!='pc');document.activeElement?.blur?.();
    st.state='play';for(const a of lateUp)G.ptr?.(...a);lateUp=[];if(relock)try{cv.requestPointerLock()?.catch?.(()=>{})}catch(e){}};
  gtl.addEventListener('click',()=>document.activeElement?.blur?.());$('#psb').onclick=e=>{e.stopPropagation();pause()};$('#pgo').onclick=resume;$('#prs').onclick=()=>start();$('#pmn').onclick=()=>menu();$('#psn').onclick=toggleMute;
  $('#pgq').onclick=()=>$('#gfq').click();listen(document,'visibilitychange',()=>{if(document.hidden)pause()});
  // Keep the little buttons off the game picture: in the title bar normally, in the black edge when full screen.
  // If the picture fills the whole screen, only the pause button stays (the rest are in the pause menu).
  const placeTools=()=>{const sc=$('.screen');if(!sc||!gtl)return;gtl.className='gtools'+(gtl.classList.contains('show')?' show':'');
    if(!isFS()){gtl.classList.add('inbar');if(gtl.parentNode!=fsBtn.parentNode)fsBtn.before(gtl);return}
    if(gtl.parentNode!=sc)sc.append(gtl);const a=sc.getBoundingClientRect(),b=cv.getBoundingClientRect(),L=b.left-a.left,T=b.top-a.top;
    gtl.classList.add(L>=56?'col':T>=38?'row':'mini');gtl.style.setProperty('--tw',Math.min(92,L-12)+'px');const th=Math.min(44,T-4);gtl.style.setProperty('--th',th+'px');gtl.style.setProperty('--tt',Math.max(2,Math.min(8,(T-th)/2))+'px')};
  const sro=window.ResizeObserver?new ResizeObserver(()=>placeTools()):null;sro?.observe($('.screen'));sro?.observe(cv);
  const menu=()=>{pv.hidden=true;CRIMZO.hush=false;CRIMZO.music.duck(false);exitFS();st.state='cover';ov.hidden=true;pad.hidden=true;hs.hidden=true;cover.hidden=false;G.ended?.();scrollTo(0,0)};
  $('#go').onclick=start;$('#again').onclick=start;$('#rs').onclick=start;
  // in-game restart + tilt (gyro) steering
  $('#rsx').onclick=e=>{e.stopPropagation();start()};
  const tbtn=$('#tlt');CRIMZO.tilt=null;
  // tilt steering: on by itself on phones. Just tip the phone; however you hold it when the game starts counts as straight.
  const TK={blade:1,knight:1,stick:1,tanks:1};let tiltOn=null,tiltRef=null;
  if(tbtn){if(!PH)tbtn.hidden=true;let on=PH&&store.get('tilt2',true),sm=0,kd=0,lis=false;const paint=()=>{tbtn.classList.toggle('on',on);tbtn.textContent=on?'📱 TILT ON':'📱 TILT OFF'};
    const keyDir=d=>{if(d==kd||!TK[g.id]||st.state!='play')return;if(kd)G.key?.(kd<0?'ArrowLeft':'ArrowRight',false);kd=d;if(d)G.key?.(d<0?'ArrowLeft':'ArrowRight',true)};
    // reads gravity from the motion sensor (works held flat, upright, portrait or sideways, Android and iPhone)
    let sg=0;const onOr=e=>{if(!on)return;const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const an=((screen.orientation?.angle??window.orientation)||0)*Math.PI/180,c=Math.cos(an),s=Math.sin(an);
      let sx=a.x*c-a.y*s,sy=a.x*s+a.y*c,sz=a.z||0;const n=Math.hypot(sx,sy,sz)||1;sx/=n;sy/=n;sz/=n;if(!sg)sg=sy<-.25?-1:sy>.25?1:(sz<0?-1:1);sx*=sg;
      const raw=Math.asin(clamp(-sx,-1,1))*57.3;if(tiltRef==null)tiltRef=raw;let v=raw-tiltRef;v=Math.abs(v)<2.5?0:(v-Math.sign(v)*2.5)/18;sm+=(clamp(v,-1,1)-sm)*.3;CRIMZO.tilt=sm;keyDir(sm>.32?1:sm<-.32?-1:0)};
    const enable=async()=>{if(!PH)return;try{const D=window.DeviceMotionEvent;if(D?.requestPermission){const r=await D.requestPermission();if(r!='granted'){on=false;paint();tbtn.textContent='📱 TILT OFF';return}}}catch(_){}if(!lis){listen(window,'devicemotion',onOr);lis=true}};
    tiltOn=()=>{tiltRef=null;sg=0;if(on)enable()};
    if(on&&!window.DeviceMotionEvent?.requestPermission)enable();tbtn.onclick=e=>{e.stopPropagation();on=!on;store.set('tilt2',on);paint();if(on){tiltRef=null;sg=0;enable()}else{CRIMZO.tilt=null;keyDir(0)}};paint()}
  const gtT=setInterval(()=>{gtl.classList.toggle('show',st.state=='play');if(st.state=='play')placeTools()},300);$('#menu').onclick=menu;
  const fsToggle=()=>{if(st.state=='cover')start();if(isFS())exitFS();else enterFS(G.w>G.h)};
  fsBtn.onclick=fsToggle;$('#fs2').onclick=fsToggle;
  const fsb=$('#fsb');let fsbT;const showFsb=()=>{if(!fsb.isConnected||dev=='pc'||isFS()||st.state!='play')return;fsb.classList.add('show');clearTimeout(fsbT);fsbT=setTimeout(()=>fsb.classList.remove('show'),5000)};
  fsb.onclick=e=>{e.stopPropagation();fsb.classList.remove('show');enterFS(G.w>G.h)};
  $('#fsx').onclick=()=>{exitFS();setTimeout(()=>hs.scrollIntoView({block:'start'}),60);showFsb()};
  for(const ev of ['fullscreenchange','webkitfullscreenchange'])listen(document,ev,()=>setTimeout(showFsb,50));
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*G.w,(e.clientY-r.top)/r.height*G.h]};
  for(const [ev,t] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up']])
    cv.addEventListener(ev,e=>{if(ev=='pointerdown'){try{cv.setPointerCapture(e.pointerId)}catch(_){}}if(st.state=='pause'&&t=='up')lateUp.push([t,...pos(e),e]);if(st.state!='play'||!G.ptr)return;if(ev=='pointermove'&&e.pointerType=='mouse'&&!G.hover&&!e.buttons)return;e.preventDefault();G.ptr(t,...pos(e),e)});
    cv.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'&&st.state=='play'&&G.leave)G.ptr('leave',...pos(e))});listen(window,'blur',()=>{if(st.state=='play'&&G.leave)G.ptr('leave',0,0)});
  // soft cinematic vignette over every game (pre-drawn once, so it costs almost nothing)
  const VIG=GFX.mk(256,Math.round(256*G.h/G.w),c=>{const w=256,h=c.canvas.height,g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.42,w/2,h/2,Math.hypot(w,h)*.56);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.26)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  let last=0,raf;
  // Game controllers: stick / d-pad = arrows, A = Space, B / LT = brake (↓), RT = ↑, X = E, Y = C (camera), Start = play again.
  const GP={},GMAP=[[0,'Space'],[1,'ArrowDown'],[2,'KeyE'],[3,'KeyC'],[6,'ArrowDown'],[7,'ArrowUp'],[12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight']];
  const pollPad=()=>{const pads=navigator.getGamepads?.();if(!pads)return;const want={};for(const gp of pads){if(!gp)continue;const ax=gp.axes||[],bt=gp.buttons||[];
      if((ax[0]||0)<-.35)want.ArrowLeft=1;if((ax[0]||0)>.35)want.ArrowRight=1;if((ax[1]||0)<-.5)want.ArrowUp=1;if((ax[1]||0)>.5)want.ArrowDown=1;
      for(const[i,k]of GMAP)if(bt[i]?.pressed||(bt[i]?.value||0)>.4)want[k]=1;if(bt[9]?.pressed)want.Enter=1}
    for(const k of new Set([...Object.keys(GP),...Object.keys(want)])){const on=!!want[k];if(on==!!GP[k])continue;GP[k]=on;
      if(st.state!='play'){if(on&&(k=='Space'||k=='Enter'))st.state=='pause'?resume():start();continue}
      if(k=='Enter'&&on){pause();continue}
      if(on)G.key?.(k,true);else G.key?.(k,false)}};

  // Smooth timing: split each frame into small equal physics steps (works the same at 60, 120 or 144 Hz).
  const loop=t=>{const rdt=last?Math.min(1,(t-last)/1000):0,dt=Math.min(.05,rdt);last=t;pollPad();if(G.padHot&&!pad.hidden){const hot=G.padHot();for(const b of pad.querySelectorAll('button'))b.classList.toggle('hot',hot.includes(b.dataset.code))}
    if(st.state=='play'&&dt>0&&!document.hidden&&(warm+=rdt)>1.5){fr++;ft+=rdt;if(ft>=.7&&fr>=8){const avg=ft/fr;fr=0;ft=0;let skip=false;
      if(prevQ){const [pc,pa]=prevQ;prevQ=null;if(avg>pa*.93){CAP=pc;lockQ=true;fit();store.set(QK,CAP);skip=true}}// smaller picture did not help (e.g. phone in battery saver): go back to sharp
      if(skip){}else if(avg>1/50&&RK>.625&&!lockQ){slowN++;if(slowN>=2||avg>1/30){slowN=0;okT=0;prevQ=[CAP,avg];CAP=Math.max(.625,Math.round(RK*Math.sqrt(Math.max(.45,(1/57)/avg))*8)/8);if(CAP>=RK)CAP=RK-.125;fit();store.set(QK,CAP);CRIMZO.q=clamp(CAP/2,0,1)}}
      else if(avg<1/58){slowN=0;okT++;if(okT>6&&CAP<3){okT=0;CAP=Math.min(3,CAP+.125);fit();store.set(QK,CAP)}}else{okT=0;slowN=0}}}if(st.state=='play'&&dt>0){const n=Math.ceil(dt/(1/120)),h=dt/n;for(let i=0;i<n&&st.state=='play';i++)G.step(h)}if(!hs.hidden&&(st.state!='pause'||dirty)){dirty=false;ctx.clearRect(0,0,G.w,G.h);G.draw(ctx,dt);if(!G.noVig){ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(VIG,0,0,G.w,G.h);ctx.restore()}}raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  const releaseAll=()=>{for(const id of [...held.keys()])fingerUp(id);for(const k of Object.keys(DOWN)){delete DOWN[k];if(st.state=='play')G.key?.(k,false)}};
  run=CRIMZO._run={g:G,st,start,pause,resume,toggleMute,releaseAll,src:g.make.toString(),stop(){CRIMZO.music.duck(false);cancelAnimationFrame(raf);ro?.disconnect();AC.abort();clearInterval(gtT);sro?.disconnect();releaseAll();st.state='off';G.destroy?.();CRIMZO.tilt=null;CRIMZO.hush=false;exitFS()}};
}

const DOWN={},WASD={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'};
const alias=k=>{const a=WASD[k];return a&&run&&!run.src.includes("'"+k+"'")?a:null};
addEventListener('keydown',e=>{if(!run)return;const k=e.code;if(e.target.tagName=='INPUT')return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)&&!(e.target.tagName=='BUTTON'&&run.st.state!='play'))e.preventDefault();
  if(run.st.state=='pause'){if(k=='KeyP'||k=='Escape'||((k=='Space'||k=='Enter')&&e.target.tagName!='BUTTON'))run.resume();else if(k=='KeyM')run.toggleMute();return}
  if(run.st.state!='play'){if((k=='Space'||k=='Enter')&&e.target.tagName!='BUTTON')run.start();return}
  if(k=='KeyP'&&!e.ctrlKey&&!e.metaKey){if(!e.repeat)run.pause();return}if(k=='KeyM'){if(!e.repeat)run.toggleMute();return}
  if(k=='Escape'&&isFS()){exitFS();return}
  if(e.repeat&&DOWN[k])return;DOWN[k]=1;run.g.key?.(k,true);const a=alias(k);if(a){DOWN[a]=1;run.g.key?.(a,true)}});
addEventListener('keyup',e=>{if(!run)return;const k=e.code;delete DOWN[k];if(run.st.state=='play'){run.g.key?.(k,false);const a=alias(k);if(a){delete DOWN[a];run.g.key?.(a,false)}}});
// Let go of every key and button if the window loses focus, so nothing gets stuck "held down".
for(const ev of ['blur','pagehide'])addEventListener(ev,()=>run?.releaseAll());
document.addEventListener('visibilitychange',()=>{if(document.hidden)run?.releaseAll()});

const app=$('#app');
const hdr=()=>{const h=$('#hacts');if(h)h.innerHTML=CRIMZO.music.button()+(CRIMZO.acct?.button()||'')+DY.header()};DY.on(hdr);CRIMZO.hdr=hdr;CRIMZO.acct?.on(()=>$('#lbox')?._lb?.());CRIMZO.fillP=()=>fillP();
function route(){
  run?.stop();run=null;clearInterval(slideT);
  const m=location.hash.match(/^#play-(\w+)$/),g=m&&GAMES.find(x=>x.id==m[1]);
  if(g)play(g);else if(location.hash=='#daily')DY.page(app);else home();fillP();hdr();
  if(location.hash=='#all-games')setTimeout(()=>$('#all-games')?.scrollIntoView({behavior:'smooth'}),60);else scrollTo(0,0);if(!g)DY.tick();if(!g&&!store.get('dintro',false)){store.set('dintro',true);setTimeout(()=>DY.toast('<b>🎯 New: Daily challenges!</b><span>3 new challenges every day. Win coins, badges and avatars. Tap <b style="font:inherit;color:#fff">Daily</b> at the top.</span>','badge'),1200)}
}
const qi=$('#q'),sg=$('#sugg');let sgI=-1;qi.placeholder='Search '+GAMES.length+' free games…';
const sugg=()=>{const q=qi.value.trim().toLowerCase();const list=q?findG(q).slice(0,6):[];sgI=-1;
  sg.innerHTML=list.map(g=>`<a href="#play-${g.id}" role="option"><span class="si">${g.art()}<img class="pst" data-p="${g.id}" alt=""></span><span><b>${g.name}</b><small>${g.cat}</small></span></a>`).join('')||(q?`<p>No games found</p>`:'');
  sg.hidden=!q;fillP()};
qi.addEventListener('input',()=>{query=qi.value.trim().toLowerCase();sugg();if(!location.hash.startsWith('#play-')){home();fillP()}});
qi.addEventListener('focus',sugg);qi.addEventListener('blur',()=>setTimeout(()=>sg.hidden=true,180));
qi.addEventListener('keydown',e=>{const it=[...sg.querySelectorAll('a')];if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();sgI=(sgI+(e.key=='ArrowDown'?1:-1)+it.length)%it.length;it.forEach((a,k)=>a.classList.toggle('on',k==sgI))}
  if(e.key=='Enter'&&it.length){location.hash=(it[sgI]||it[0]).getAttribute('href').slice(1);qi.value='';query='';sg.hidden=true;qi.blur()}if(e.key=='Escape'){qi.value='';query='';sg.hidden=true;home();fillP()}});
sg.addEventListener('click',()=>{qi.value='';query='';sg.hidden=true});
addEventListener('keydown',e=>{if(e.key=='/'&&document.activeElement!=qi&&!(run&&run.st.state=='play')){e.preventDefault();qi.focus()}});
// Background: slow crimson embers and faint neon light
{const cv=$('#fx'),c=cv.getContext('2d');let W,H,P=[];const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;P=[...Array(Math.min(90,Math.round(W*H/16000)))].map(()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*2.2,v:8+Math.random()*26,d:Math.random()*6,a:.25+Math.random()*.6}))};
 rs();addEventListener('resize',rs);const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0;
 const f=t=>{requestAnimationFrame(f);if(t-last<33||document.hidden||(run&&run.st.state=='play'&&!$('#hs')?.hidden))return;const dt=Math.min(.1,(t-last)/1000);last=t;c.clearRect(0,0,W,H);
  for(const p of P){if(!still){p.y-=p.v*dt;p.x+=Math.sin(t/1600+p.d)*.3;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}}const tw=.6+.4*Math.sin(t/500+p.d*3);
   c.globalAlpha=p.a*tw;c.fillStyle='#ff3b50';c.shadowColor='#ff1e3c';c.shadowBlur=10;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}c.globalAlpha=1;c.shadowBlur=0};
 requestAnimationFrame(f)}
addEventListener('hashchange',route);
route();
}
