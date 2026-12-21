{
const $ = s => document.querySelector(s);
const GAMES=CRIMZO.games;
const CATS=['All',...new Set(GAMES.map(g=>g.cat))];
let cat='All',query='';
const best=id=>store.get('best-'+id,0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- Views ---------- */
const PLAYI='<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.5l11 6.5-11 6.5z" fill="#fff"/></svg>';
const card=g=>`<a class="card" href="#play-${g.id}"><div class="thumb">${g.art()}<span class="shine"></span><span class="playb">${PLAYI}</span>${g.isNew&&!best(g.id)?'<span class="ribbon">NEW</span>':''}</div><div class="t"><div><h3>${g.name}</h3><small>${g.cat}</small></div>${best(g.id)?`<span class="best">Best ${best(g.id)}</span>`:''}</div></a>`;
const ICON={All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',Sports:'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20',Action:'M13 2L4 14h7l-1 8 9-12h-7z',Flying:'M2 16l20-8-6 10-4-3-4 5v-5z',Racing:'M4 21V4h12l-2 4 2 4H6',Arcade:'M6 9h12a4 4 0 014 4v2a3 3 0 01-5 2l-2-2H9l-2 2a3 3 0 01-5-2v-2a4 4 0 014-4zM8 11v4M6 13h4',Puzzle:'M4 4h6v3a2 2 0 104 0V4h6v6h-3a2 2 0 100 4h3v6h-6v-3a2 2 0 10-4 0v3H4z',Strategy:'M9 3h6v4l2 2v2H7V9l2-2zM8 11h8l1 8H7zM5 19h14v2H5z'};
let slideT=null,slide=0;
function home(){
  const feat=[...GAMES.filter(g=>g.isNew),...GAMES.filter(g=>!g.isNew)].slice(0,5);if(slide>=feat.length)slide=0;
  const recent=store.get('recent',[]).map(id=>GAMES.find(g=>g.id==id)).filter(Boolean);
  app.innerHTML=`
  <section class="hero" aria-roledescription="carousel" aria-label="Featured games">
    <div class="glow g1"></div><div class="glow g2"></div><div class="gridbg"></div>
    ${[...Array(14)].map((_,i)=>`<i class="spark" style="left:${(i*37)%100}%;animation-delay:${-(i*.83)%9}s;animation-duration:${7+(i%5)}s"></i>`).join('')}
    ${feat.map((f,i)=>`<div class="slide${i==slide?' on':''}" aria-hidden="${i!=slide}">
      <div class="copy"><span class="tag"><b>FEATURED</b> ${f.cat}</span><h1>${f.name}</h1><p>${f.blurb}</p>
        <div class="btns"><a class="cta" href="#play-${f.id}" tabindex="${i==slide?0:-1}">${PLAYI}Play now</a><span class="free">100% free · no download</span></div></div>
      <a class="art" href="#play-${f.id}" tabindex="-1" aria-label="Play ${f.name}">${f.art()}</a></div>`).join('')}
    <div class="dots">${feat.map((f,i)=>`<button aria-label="Show ${f.name}" aria-pressed="${i==slide}" data-i="${i}"><span></span></button>`).join('')}</div>
  </section>
  <div class="perks"><div><b>${GAMES.length}</b><span>free games</span></div><div><b>0</b><span>downloads</span></div><div><b>1 tap</b><span>to start playing</span></div><div><b>Phone + PC</b><span>works everywhere</span></div></div>
  <div class="chips" role="group" aria-label="Categories">${CATS.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${ICON[c]||ICON.All}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>${c}</button>`).join('')}</div>
  ${recent.length&&!query&&cat=='All'?`<h2><span class="bar2"></span>Keep playing</h2><div class="row">${recent.map(card).join('')}</div>`:''}
  <h2><span class="bar2"></span>${query?'Results':cat=='All'?'All games':cat+' games'}</h2>
  <div class="grid" id="grid"></div>`;
  drawGrid();
  app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;home()});
  const show=i=>{slide=(i+feat.length)%feat.length;app.querySelectorAll('.slide').forEach((el,k)=>{el.classList.toggle('on',k==slide);el.setAttribute('aria-hidden',k!=slide);el.querySelector('.cta').tabIndex=k==slide?0:-1});app.querySelectorAll('.dots button').forEach((b,k)=>b.setAttribute('aria-pressed',k==slide))};
  app.querySelectorAll('.dots button').forEach(b=>b.onclick=()=>{show(+b.dataset.i);clearInterval(slideT);slideT=setInterval(()=>show(slide+1),6000)});
  clearInterval(slideT);slideT=setInterval(()=>{if(document.querySelector('.hero'))show(slide+1);else clearInterval(slideT)},6000);
  const hero=app.querySelector('.hero');hero.onmousemove=e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));hero.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))};
}
function drawGrid(){
  const list=GAMES.filter(g=>(cat=='All'||g.cat==cat)&&(g.name+' '+g.cat+' '+g.blurb).toLowerCase().includes(query));
  const el=$('#grid');if(el)el.innerHTML=list.length?list.map(card).join(''):`<p class="empty">No games match “${esc(query)}”.</p>`;
}

let run=null;
function play(g){
  const r=store.get('recent',[]).filter(i=>i!=g.id);r.unshift(g.id);store.set('recent',r.slice(0,6));
  app.innerHTML=`
  <a class="back" href="#">← All games</a>
  <div class="gwrap">
    <div class="housing">
      <div class="hud"><h1>${g.name}</h1><div class="pills"><div class="pill"><span>${g.score}</span><b id="sc">0</b></div><div class="pill"><span>Best</span><b id="bs">${best(g.id)}</b></div></div></div>
      <div class="screen"><canvas id="cv"></canvas>
        <div class="over" id="ov"><h2 id="ot">${g.name}</h2><p id="op">${g.blurb}</p><div class="sc" id="os" hidden></div><button class="cta" id="go">Play</button><p style="font-size:14px">or press Space</p></div>
      </div>
    </div>
    <aside class="side">
      <div class="box"><h3>How to play</h3><p>${g.how}</p><div class="ctrl"><button id="rs">Restart</button><button id="fs">Full screen</button></div></div>
      <div class="box"><h3>More games</h3>${GAMES.filter(x=>x!=g).map(x=>`<a class="mini" href="#play-${x.id}">${x.art()}<span><b>${x.name}</b><br><small style="color:var(--mute)">${x.cat}</small></span></a>`).join('')}</div>
    </aside>
  </div>`;
  const cv=$('#cv'),ctx=cv.getContext('2d'),ov=$('#ov');
  const st={state:'ready',score:0};
  const hud=()=>{$('#sc').textContent=st.score};
  const api={add(n){st.score+=n;hud()},end(msg){if(st.state!='play')return;G.ended?.();st.state='over';const b=best(g.id);if(st.score>b)store.set('best-'+g.id,st.score);
    $('#bs').textContent=best(g.id);$('#ot').textContent=msg||(st.score>b&&st.score>0?'New best!':'Game over');$('#op').textContent=g.score;$('#os').hidden=false;$('#os').textContent=st.score;$('#go').textContent='Play again';ov.hidden=false}};
  const G=g.make(api);
  const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=G.w*dpr;cv.height=G.h*dpr;cv.style.aspectRatio=G.w+'/'+G.h;ctx.scale(dpr,dpr);
  G.mount?.($('.screen'),cv);
  G.reset();
  const start=()=>{G.reset();st.score=0;hud();st.state='play';ov.hidden=true;cv.focus?.()};
  $('#go').onclick=start;$('#rs').onclick=start;
  $('#fs').onclick=()=>{const el=$('.screen');(el.requestFullscreen?.()||Promise.resolve()).catch(()=>{})};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*G.w,(e.clientY-r.top)/r.height*G.h]};
  for(const [ev,t] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up']])
    cv.addEventListener(ev,e=>{if(st.state!='play'||!G.ptr)return;if(ev=='pointermove'&&e.pointerType=='mouse'&&!G.hover&&!e.buttons)return;e.preventDefault();G.ptr(t,...pos(e))});
  let last=0,raf;
  // Smooth timing: split each frame into small equal physics steps (works the same at 60, 120 or 144 Hz).
  const loop=t=>{const dt=Math.min(.05,last?(t-last)/1000:0);last=t;if(st.state=='play'&&dt>0){const n=Math.ceil(dt/(1/120)),h=dt/n;for(let i=0;i<n&&st.state=='play';i++)G.step(h)}G.draw(ctx,dt);raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  run={g:G,st,start,stop(){cancelAnimationFrame(raf);G.destroy?.()}};
}

addEventListener('keydown',e=>{if(!run)return;const k=e.code;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)&&e.target.tagName!='INPUT')e.preventDefault();
  if(run.st.state!='play'){if((k=='Space'||k=='Enter')&&e.target.tagName!='BUTTON'&&e.target.tagName!='INPUT')run.start();return}
  run.g.key?.(k,true)});
addEventListener('keyup',e=>{if(run&&run.st.state=='play')run.g.key?.(e.code,false)});

const app=$('#app');
function route(){
  run?.stop();run=null;clearInterval(slideT);
  const m=location.hash.match(/^#play-(\w+)$/),g=m&&GAMES.find(x=>x.id==m[1]);
  if(g)play(g);else home();
  scrollTo(0,0);
}
$('#q').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();if(location.hash.startsWith('#play-'))location.hash='';else home()});
addEventListener('hashchange',route);
route();
}
