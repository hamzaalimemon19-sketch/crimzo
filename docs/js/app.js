{
const $ = s => document.querySelector(s);
const GAMES=CRIMZO.games;
const CATS=['All',...new Set(GAMES.map(g=>g.cat))];
let cat='All',query='';
const best=id=>store.get('best-'+id,0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- Views ---------- */
const card=g=>`<a class="card" href="#play-${g.id}">${g.art()}<div class="t"><div><h3>${g.name}</h3><small>${g.cat}</small></div>${best(g.id)?`<span class="best">Best ${best(g.id)}</span>`:g.isNew?'<span class="best new">New</span>':''}</div></a>`;

function home(){
  const f=GAMES[0];
  const recent=store.get('recent',[]).map(id=>GAMES.find(g=>g.id==id)).filter(Boolean);
  app.innerHTML=`
  <section class="hero">
    <div>
      <h1>Free games, straight in your browser</h1>
      <p>No downloads and no sign-up. Pick a game and you're playing in one tap, on your phone or your computer.</p>
      <a class="cta" href="#play-${f.id}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1l12 7-12 7z" fill="#fff"/></svg>Play ${f.name}</a>
      <div class="stats"><div>${GAMES.length}<span>games to play</span></div><div>${CATS.length-1}<span>categories</span></div><div>0<span>downloads needed</span></div></div>
    </div>
    <a class="art" href="#play-${f.id}" aria-label="Play ${f.name}">${f.art()}</a>
  </section>
  <div class="chips" role="group" aria-label="Categories" style="margin-top:24px">${CATS.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${c==cat}">${c}</button>`).join('')}</div>
  ${recent.length&&!query&&cat=='All'?`<h2>Keep playing</h2><div class="row">${recent.map(card).join('')}</div>`:''}
  <h2>${query?'Results':cat=='All'?'All games':cat+' games'}</h2>
  <div class="grid" id="grid"></div>`;
  drawGrid();
  app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{cat=b.dataset.cat;home()});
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
  run?.stop();run=null;
  const m=location.hash.match(/^#play-(\w+)$/),g=m&&GAMES.find(x=>x.id==m[1]);
  if(g)play(g);else home();
  scrollTo(0,0);
}
$('#q').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();if(location.hash.startsWith('#play-'))location.hash='';else home()});
addEventListener('hashchange',route);
route();
}
