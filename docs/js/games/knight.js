// Last Knight: survive endless monster hordes, collect XP, pick upgrades. A boss every 3 minutes.
function knight(api){
  const W=800,H=500,TAU=Math.PI*2,{mk,lg,rg,glow,noise}=GFX;
  const TOUCH=matchMedia('(pointer:coarse)').matches;
  // ---------- world art ----------
  const TS=256,GRASS=mk(TS,TS,(c)=>{c.fillStyle='#4f8a34';c.fillRect(0,0,TS,TS);
    const wrap=(fn)=>{for(const dx of[-TS,0,TS])for(const dy of[-TS,0,TS]){c.save();c.translate(dx,dy);fn();c.restore()}};
    for(let i=0;i<26;i++){const x=Math.random()*TS,y=Math.random()*TS,r=20+Math.random()*50,col=i%2?'rgba(110,160,60,.35)':'rgba(40,90,30,.35)';wrap(()=>{c.fillStyle=rg(c,x,y,0,r,[[0,col],[1,'rgba(0,0,0,0)']]);c.fillRect(x-r,y-r,r*2,r*2)})}
    for(let i=0;i<1400;i++){const x=Math.random()*TS,y=Math.random()*TS,h=3+Math.random()*6,col=['#3d7428','#5fa03c','#6fb048','#2f6220'][i%4],lean=(Math.random()-.5)*3;wrap(()=>{c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+lean,y-h);c.stroke()})}
    noise(c,TS,TS,800,['rgba(0,0,0,.08)','rgba(255,255,200,.06)'],1,2)});
  const shadowE=(c,x,y,rx,ry=rx*.38,a=.3)=>{c.fillStyle=`rgba(0,0,0,${a})`;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()};
  // decorations per chunk (seeded)
  const hash=(i,j)=>{let h=i*374761393+j*668265263;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295};
  const DECO=[mk(40,30,(c)=>{for(let k=0;k<5;k++){const x=8+Math.random()*24,y=10+Math.random()*14,col=['#ff6b8a','#ffd166','#ffffff','#b48aff'][k%4];c.strokeStyle='#2f6220';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+8);c.stroke();c.fillStyle=col;for(let p=0;p<5;p++){c.beginPath();c.arc(x+Math.cos(p/5*TAU)*2.5,y+Math.sin(p/5*TAU)*2.5,2,0,TAU);c.fill()}c.fillStyle='#ffcf3a';c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill()}}),
    mk(50,36,(c)=>{shadowE(c,28,28,20,7,.3);c.fillStyle=lg(c,10,6,40,30,[[0,'#c8c4b6'],[1,'#6c695e']]);c.beginPath();c.moveTo(8,28);c.quadraticCurveTo(6,8,24,6);c.quadraticCurveTo(44,6,44,26);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(20,12,8,3,-.3,0,TAU);c.fill();c.fillStyle='rgba(80,130,50,.6)';c.beginPath();c.ellipse(30,9,8,3,0,0,TAU);c.fill()}),
    mk(64,50,(c)=>{shadowE(c,34,42,28,8,.3);for(const [x,y,r] of [[20,30,14],[36,24,18],[48,32,12],[32,34,14]]){c.fillStyle=rg(c,x-4,y-6,2,r,[[0,'#6fb048'],[1,'#2a5a1c']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.fillStyle='#ff3b50';for(const [x,y] of [[26,22],[40,18],[44,30],[30,34]]){c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill()}}),
    mk(30,30,(c)=>{shadowE(c,15,26,10,3,.3);c.fillStyle='#efe6d6';c.fillRect(12,16,6,10);c.fillStyle=rg(c,12,10,1,12,[[0,'#ff7a6a'],[1,'#a3172e']]);c.beginPath();c.ellipse(15,16,11,8,0,Math.PI,TAU);c.fill();c.fillStyle='#fff';for(const [x,y] of [[10,12],[17,10],[20,14]]){c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill()}})];
  // ---------- enemy sprite sheets ----------
  const FR=8,sheet=(w,h,fn)=>{const f=[],fl=[];for(let i=0;i<FR;i++){const s=mk(w,h,(c)=>{c.translate(w/2,h*.8);fn(c,i/FR*TAU)});f.push(s);fl.push(mk(w,h,(c)=>{c.drawImage(s,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.9)';c.fillRect(0,0,w,h)}))}return{f,fl,w,h}};
  const SP={
    slime:sheet(44,40,(c,p)=>{const sq=Math.sin(p)*.14;c.scale(1+sq,1-sq);c.fillStyle=rg(c,-5,-16,2,20,[[0,'#b8ff8a'],[.5,'#4fc23a'],[1,'#1f6a1a']]);c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(-18,-22,0,-24);c.quadraticCurveTo(18,-22,16,0);c.closePath();c.fill();
      c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-6,-17,4,2.5,-.4,0,TAU);c.fill();c.fillStyle='#10300c';c.beginPath();c.arc(-5,-10,2.6,0,TAU);c.arc(5,-10,2.6,0,TAU);c.fill()}),
    bat:sheet(60,50,(c,p)=>{c.translate(0,-22);const fl=Math.sin(p)*.9;c.fillStyle='#3a1a4a';for(const sd of[-1,1]){c.save();c.scale(sd,1);c.rotate(-fl*.5);c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(14,-14,26,-6);c.quadraticCurveTo(22,0,24,6);c.quadraticCurveTo(16,2,12,8);c.quadraticCurveTo(8,2,4,4);c.fill();c.restore()}
      c.fillStyle=rg(c,-2,-3,1,9,[[0,'#7a4a8a'],[1,'#2a0f3a']]);c.beginPath();c.ellipse(0,0,7,8,0,0,TAU);c.fill();c.beginPath();c.moveTo(-5,-6);c.lineTo(-3,-12);c.lineTo(-1,-6);c.moveTo(5,-6);c.lineTo(3,-12);c.lineTo(1,-6);c.fill();c.fillStyle='#ff3b50';c.beginPath();c.arc(-2.5,-2,1.6,0,TAU);c.arc(2.5,-2,1.6,0,TAU);c.fill()}),
    skel:sheet(44,60,(c,p)=>{const st=Math.sin(p)*5;c.strokeStyle='#e8e2d2';c.lineCap='round';c.lineWidth=3.5;c.beginPath();c.moveTo(-3,-18);c.lineTo(-4-st,0);c.moveTo(3,-18);c.lineTo(4+st,0);c.stroke();
      c.lineWidth=3;c.beginPath();c.moveTo(0,-18);c.lineTo(0,-34);c.stroke();c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,-22-k*4,7-k,1.6,0,0,TAU);c.stroke()}
      c.lineWidth=3;c.beginPath();c.moveTo(-1,-32);c.lineTo(-9,-22+st*.6);c.moveTo(1,-32);c.lineTo(10,-26-st*.6);c.stroke();c.strokeStyle='#9aa0ac';c.lineWidth=2.5;c.beginPath();c.moveTo(10,-26-st*.6);c.lineTo(18,-40-st*.6);c.stroke();
      c.fillStyle=rg(c,-2,-44,1,9,[[0,'#ffffff'],[1,'#c8c0ac']]);c.beginPath();c.arc(0,-41,8,0,TAU);c.fill();c.fillStyle='#1a1410';c.beginPath();c.arc(-3,-42,2.2,0,TAU);c.arc(3,-42,2.2,0,TAU);c.fill();c.fillStyle='#ff5a3a';c.beginPath();c.arc(-3,-42,.9,0,TAU);c.arc(3,-42,.9,0,TAU);c.fill();c.fillStyle='#1a1410';c.fillRect(-3,-37,6,1.5)}),
    orc:sheet(70,80,(c,p)=>{const st=Math.sin(p)*6,bob=Math.abs(Math.cos(p))*2;c.translate(0,-bob);c.fillStyle='#3a2a1a';c.beginPath();c.roundRect(-12-st*.5,-20,9,20,3);c.roundRect(3+st*.5,-20,9,20,3);c.fill();
      c.fillStyle=rg(c,-6,-40,2,26,[[0,'#8ac25a'],[.6,'#4f7a2a'],[1,'#2a4a14']]);c.beginPath();c.ellipse(0,-34,20,20,0,0,TAU);c.fill();c.fillStyle='#6a4a2a';c.fillRect(-20,-26,40,7);
      c.fillStyle='#4f7a2a';c.beginPath();c.arc(0,-58,12,0,TAU);c.fill();c.fillStyle='#fff6d8';c.beginPath();c.moveTo(-6,-52);c.lineTo(-5,-58);c.lineTo(-3,-52);c.moveTo(6,-52);c.lineTo(5,-58);c.lineTo(3,-52);c.fill();c.fillStyle='#ff3b1a';c.beginPath();c.arc(-4,-61,2,0,TAU);c.arc(4,-61,2,0,TAU);c.fill();
      c.save();c.translate(18,-36);c.rotate(-.6+Math.sin(p)*.25);c.fillStyle='#7a5228';c.fillRect(-3,-30,7,34);c.fillStyle='#5a3a18';c.beginPath();c.ellipse(0,-30,8,10,0,0,TAU);c.fill();c.fillStyle='#bbb';for(const [x,y] of [[-6,-32],[6,-28],[0,-38]]){c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()}c.restore()}),
    boss:sheet(140,150,(c,p)=>{const st=Math.sin(p)*8,bob=Math.abs(Math.cos(p))*3;c.translate(0,-bob);c.fillStyle='#2a1a2a';c.beginPath();c.roundRect(-26-st*.4,-36,18,36,6);c.roundRect(8+st*.4,-36,18,36,6);c.fill();
      c.fillStyle=rg(c,-14,-80,4,56,[[0,'#b07ac8'],[.6,'#6a3a82'],[1,'#2a0f3a']]);c.beginPath();c.ellipse(0,-70,44,42,0,0,TAU);c.fill();c.fillStyle='#4a2a1a';c.fillRect(-44,-54,88,12);c.fillStyle='#ffd166';c.fillRect(-8,-56,16,16);
      c.fillStyle='#7a4a92';c.beginPath();c.arc(0,-118,22,0,TAU);c.fill();c.fillStyle='#ffd166';c.beginPath();c.moveTo(-18,-134);c.lineTo(-14,-150);c.lineTo(-6,-138);c.lineTo(0,-154);c.lineTo(6,-138);c.lineTo(14,-150);c.lineTo(18,-134);c.fill();
      c.fillStyle='#ff3b1a';c.beginPath();c.arc(-8,-120,3.5,0,TAU);c.arc(8,-120,3.5,0,TAU);c.fill();c.fillStyle='#fff6d8';c.beginPath();c.moveTo(-10,-106);c.lineTo(-8,-116);c.lineTo(-5,-106);c.moveTo(10,-106);c.lineTo(8,-116);c.lineTo(5,-106);c.fill();
      c.save();c.translate(40,-80);c.rotate(-.5+Math.sin(p)*.3);c.fillStyle='#5a3a18';c.fillRect(-5,-60,10,64);c.fillStyle='#8a8a92';c.beginPath();c.moveTo(-22,-56);c.lineTo(22,-56);c.lineTo(14,-74);c.lineTo(-14,-74);c.fill();c.restore()})};
  const TYPES={slime:{hp:10,sp:52,dmg:4,r:13,xp:1},bat:{hp:6,sp:105,dmg:3,r:10,xp:1,fly:1},skel:{hp:24,sp:64,dmg:7,r:13,xp:2},orc:{hp:75,sp:48,dmg:12,r:21,xp:5},boss:{hp:1400,sp:44,dmg:20,r:42,xp:60}};
  const GL={b:glow('rgba(90,170,255,.9)'),g:glow('rgba(110,255,140,.9)'),r:glow('rgba(255,90,90,.9)'),o:glow('rgba(255,170,60,.9)'),w:glow('rgba(255,245,200,.95)'),p:glow('rgba(190,120,255,.9)')};
  // ---------- upgrades ----------
  const UP={sword:{n:'Knight Sword',d:'A big slash at nearby monsters',max:6,ic:'⚔',col:'#d8dce8'},orbs:{n:'Holy Orbs',d:'Glowing orbs circle around you',max:5,ic:'◎',col:'#ffd166'},
    bolt:{n:'Magic Bolt',d:'Shoots at the closest monster',max:5,ic:'✦',col:'#7ab8ff'},aura:{n:'Fire Ring',d:'Burns monsters close to you',max:5,ic:'✺',col:'#ff7a3c'},axe:{n:'Throwing Axe',d:'Spinning axes fly up and fall',max:5,ic:'⚒',col:'#c8a070'},
    hp:{n:'Iron Heart',d:'+25 max health and heal',max:5,ic:'♥',col:'#ff4a5c'},spd:{n:'Swift Boots',d:'Move 12% faster',max:4,ic:'»',col:'#9aff7a'},might:{n:'Might',d:'All damage +15%',max:5,ic:'✊',col:'#ff9a4a'},
    haste:{n:'Haste',d:'Weapons attack 10% faster',max:5,ic:'⌛',col:'#c8a0ff'},magnet:{n:'Magnet',d:'Pick up XP from further away',max:4,ic:'U',col:'#5ad4ff'},regen:{n:'Healing',d:'Slowly heal over time',max:4,ic:'+',col:'#6cff9a'}};
  // ---------- state ----------
  let P,foes,gems,shots,fx,dmgTxt,lvl,xp,need,t,kills,spawnAcc,cards,cardT,boss,bossT,keys,stick,mouse,shake,score1,deadT,chest;
  const reset=()=>{P={x:0,y:0,f:1,hp:100,max:100,sp:150,ph:0,inv:0,vx:0,vy:0,lv:{sword:1},swT:0,sw:null,boltT:1,auraT:0,axeT:1.5,orbA:0};
    foes=[];gems=[];shots=[];fx=[];dmgTxt=[];lvl=1;xp=0;need=5;t=0;kills=0;spawnAcc=0;cards=null;cardT=0;boss=null;bossT=180;keys={};stick=null;mouse=null;shake=0;score1=0;deadT=0;chest=[]};
  const L=k=>P.lv[k]||0,mult=()=>1+.15*L('might'),cdm=()=>Math.pow(.9,L('haste'));
  const spawn=(k,ang)=>{const ty=TYPES[k],a=ang??Math.random()*TAU,d=Math.hypot(W,H)/2+40,s=1+t/120+Math.pow(t/300,2);const hp=Math.round(ty.hp*(k=='boss'?1+t/360:s));
    const e={k,x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,hp,max:hp,ty,ph:Math.random()*TAU,fl:0,kb:{x:0,y:0},hitCd:{}};foes.push(e);return e};
  const hurt=(e,d,kx=0,ky=0)=>{if(e.dead)return;d=Math.round(d*mult());e.hp-=d;e.fl=.12;e.kb.x+=kx;e.kb.y+=ky;dmgTxt.push({x:e.x+(Math.random()-.5)*10,y:e.y-e.ty.r*2-6,t:d,l:.7});
    if(e.hp<=0){e.dead=true;kills++;const v=e.ty.xp*5;score1+=v;api.add(v);for(let i=0;i<(e.k=='boss'?24:6);i++){const a=Math.random()*TAU,s=40+Math.random()*120;fx.push({k:'puff',x:e.x,y:e.y-8,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.5,m:.5,col:{slime:'110,220,90',bat:'150,90,190',skel:'230,225,210',orc:'110,150,60',boss:'190,120,230'}[e.k]})}
      if(e.k=='boss'){boss=null;chest.push({x:e.x,y:e.y,t:0});shake=12;SFX.boom(.6)}else SFX.noise(.08,.12,2400,1,800);
      const n=e.ty.xp;gems.push({x:e.x,y:e.y,v:n,t:0});if(Math.random()<.012)gems.push({x:e.x+8,y:e.y,heal:1,t:0})}};
  const gain=(v)=>{xp+=v;if(xp>=need&&!cards){xp-=need;lvl++;need=Math.round(5+lvl*4.5+Math.pow(lvl,1.5));openCards()}};
  const openCards=()=>{const pool=Object.keys(UP).filter(k=>L(k)<UP[k].max);const owned=Object.keys(P.lv).filter(k=>UP[k]&&['sword','orbs','bolt','aura','axe'].includes(k)).length;
    let opts=pool.filter(k=>!(owned>=4&&['sword','orbs','bolt','aura','axe'].includes(k)&&!L(k)));opts.sort(()=>Math.random()-.5);cards=opts.slice(0,3);if(!cards.length)cards=['hp'];cardT=0;SFX.tone(660,.15,.15,'triangle',990);setTimeout(()=>SFX.tone(990,.2,.15,'triangle',1320),120)};
  const pickCard=(i)=>{const k=cards&&cards[i];if(!k||cardT<.35)return;P.lv[k]=L(k)+1;if(k=='hp'){P.max+=25;P.hp=Math.min(P.max,P.hp+40)}if(k=='spd')P.sp*=1.12;cards=null;SFX.tone(880,.12,.15,'square',1320);if(xp>=need)gain(0)};
  let mouseHover=null;
  reset();
  // ---------- knight drawing ----------
  function drawKnight(c){const x=P.x,y=P.y,f=P.f,mv=Math.hypot(P.vx,P.vy)>10,st=mv?Math.sin(P.ph):0,bob=mv?Math.abs(Math.cos(P.ph))*2:Math.sin(t*2)*.8;
    shadowE(c,x,y+2,18,6,.35);c.save();c.translate(x,y-bob);c.scale(f,1);
    if(P.inv>0&&Math.floor(t*20)%2)c.globalAlpha=.55;
    // cape
    const sw=Math.sin(t*3)*3+(mv?6:0);c.fillStyle=lg(c,-10,-40,-20,0,[[0,'#c4162a'],[1,'#6a0a16']]);c.beginPath();c.moveTo(-4,-38);c.quadraticCurveTo(-16-sw,-20,-14-sw*1.6,-2);c.lineTo(-2,-6);c.lineTo(4,-36);c.fill();
    // legs
    c.fillStyle='#3a3d4a';c.beginPath();c.roundRect(-7+st*3,-16,6,16,2);c.roundRect(1-st*3,-16,6,16,2);c.fill();c.fillStyle=lg(c,0,-8,0,0,[[0,'#c8ccd8'],[1,'#6a6e7a']]);c.fillRect(-7+st*3,-8,6,8);c.fillRect(1-st*3,-8,6,8);
    // body armour + tabard
    c.fillStyle=lg(c,-10,-38,10,-14,[[0,'#eef0f6'],[.5,'#a8adbc'],[1,'#5a5e6c']]);c.beginPath();c.roundRect(-10,-38,20,24,6);c.fill();
    c.fillStyle='#c4162a';c.beginPath();c.moveTo(-6,-34);c.lineTo(6,-34);c.lineTo(5,-12);c.lineTo(0,-9);c.lineTo(-5,-12);c.fill();c.strokeStyle='#ffd166';c.lineWidth=1.2;c.stroke();c.fillStyle='#ffd166';c.fillRect(-1,-30,2,10);c.fillRect(-4,-27,8,2);
    c.fillStyle='#5a3a18';c.fillRect(-10,-18,20,3);
    // shield arm (back)
    c.save();c.translate(-9,-26);c.fillStyle=rg(c,-2,-4,1,11,[[0,'#ff5a6a'],[1,'#7a0a16']]);c.beginPath();c.arc(0,0,9,0,TAU);c.fill();c.strokeStyle='#ffd166';c.lineWidth=2;c.stroke();c.fillStyle='#ffd166';c.fillRect(-1,-6,2,12);c.fillRect(-5,-1,10,2);c.restore();
    // head
    c.fillStyle=lg(c,-8,-56,8,-38,[[0,'#ffffff'],[.5,'#b8bdca'],[1,'#5a5e6c']]);c.beginPath();c.roundRect(-8,-56,16,18,6);c.fill();c.fillStyle='#14161e';c.fillRect(0,-49,8,3);c.fillRect(3,-46,2,5);
    c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-2,-56);c.quadraticCurveTo(-10-sw*.3,-66,-16-sw*.5,-58);c.quadraticCurveTo(-8,-60,-4,-54);c.fill();
    // sword arm
    let sa=-.5+(mv?Math.sin(P.ph)*.15:0);if(P.sw){const k=1-P.sw.l/P.sw.m;sa=-2.2+k*3.4}
    c.save();c.translate(7,-28);c.rotate(sa);c.fillStyle='#a8adbc';c.fillRect(-2,-2,10,5);c.translate(9,0);c.fillStyle='#5a3a18';c.fillRect(-1,-2,5,4);c.fillStyle='#ffd166';c.fillRect(3,-6,3,12);
    c.fillStyle=lg(c,0,-2,0,2,[[0,'#ffffff'],[1,'#8a8e9a']]);c.beginPath();c.moveTo(6,-2.5);c.lineTo(32+L('sword')*2,0);c.lineTo(6,2.5);c.fill();c.restore();
    c.restore()}
  return{w:W,h:H,hover:true,
    reset(){reset();SFX.resume()},
    step(dt){if(cards){cardT+=dt;return}
      if(deadT){deadT-=dt;if(deadT<=0){deadT=-1;api.end('The knight has fallen · '+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+' · '+kills+' monsters')}return}
      t+=dt;shake=Math.max(0,shake-dt*25);const prevS=Math.floor(t-dt);if(Math.floor(t)>prevS){api.add(2);score1+=2}
      // move
      let mx=0,my=0;if(keys.KeyW||keys.ArrowUp)my--;if(keys.KeyS||keys.ArrowDown)my++;if(keys.KeyA||keys.ArrowLeft)mx--;if(keys.KeyD||keys.ArrowRight)mx++;
      if(stick){const dx=stick.x-stick.ox,dy=stick.y-stick.oy,l=Math.hypot(dx,dy);if(l>6){mx=dx/Math.max(l,40);my=dy/Math.max(l,40)}}
      if(mouse){const dx=mouse.x-W/2,dy=mouse.y-H/2+24,l=Math.hypot(dx,dy);if(l>12){mx=dx/l;my=dy/l}}
      const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
      P.vx+=(mx*P.sp-P.vx)*Math.min(1,dt*12);P.vy+=(my*P.sp-P.vy)*Math.min(1,dt*12);P.x+=P.vx*dt;P.y+=P.vy*dt;if(Math.abs(P.vx)>10)P.f=P.vx>0?1:-1;P.ph+=Math.hypot(P.vx,P.vy)*dt*.07;
      P.inv=Math.max(0,P.inv-dt);if(L('regen'))P.hp=Math.min(P.max,P.hp+L('regen')*.6*dt);
      // spawn
      const rate=.9+t/28,alive=foes.length;spawnAcc+=dt*rate;while(spawnAcc>1&&alive<230){spawnAcc--;const r=Math.random();spawn(t>150&&r<.08?'orc':t>55&&r<.32?'skel':r<.55?'bat':'slime')}
      if(t>30&&Math.random()<dt/25){const a=Math.random()*TAU,k=t>120?'skel':'slime';for(let i=0;i<14;i++)spawn(k,a+(i-7)*.05)}
      bossT-=dt;if(bossT<=0){bossT=180;boss=spawn('boss');fx.push({k:'banner',t:'THE OGRE KING',l:3,m:3});SFX.tone(110,.8,.25,'sawtooth',70)}
      // weapons
      const near=(r=1e9)=>{let b=null,bd=r;for(const e of foes){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}return b};
      P.swT-=dt;if(P.sw){P.sw.l-=dt;if(P.sw.l<=0)P.sw=null}
      if(P.swT<=0&&L('sword')){const tg=near(150);const a=tg?Math.atan2(tg.y-P.y,tg.x-P.x):(P.f>0?0:Math.PI);if(tg)P.f=Math.cos(a)>=0?1:-1;P.swT=Math.max(.35,1.15-L('sword')*.08)*cdm();
        const R=78+L('sword')*8,arc=1.2+L('sword')*.15;P.sw={a,R,arc,l:.22,m:.22};SFX.noise(.12,.15,3000,1,900);
        for(const e of foes){const dx=e.x-P.x,dy=e.y-14-P.y+14,d=Math.hypot(dx,dy);if(d<R+e.ty.r){const da=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);if(da<arc/2+.2)hurt(e,10+L('sword')*5,dx/d*90,dy/d*90)}}}
      if(L('orbs')){P.orbA+=dt*(2.6+L('orbs')*.2);const n=L('orbs'),R=72+n*4;for(let i=0;i<n;i++){const a=P.orbA+i/n*TAU,ox=P.x+Math.cos(a)*R,oy=P.y-16+Math.sin(a)*R*.8;
        for(const e of foes){if(Math.hypot(e.x-ox,e.y-12-oy)<e.ty.r+12&&!(e.hitCd['o'+i]>t)){e.hitCd['o'+i]=t+.45;hurt(e,7+n*2,(e.x-P.x)*.6,(e.y-P.y)*.6)}}}}
      P.boltT-=dt;if(L('bolt')&&P.boltT<=0){P.boltT=Math.max(.3,1.3-L('bolt')*.15)*cdm();const tg=near(520);if(tg){for(let i=0;i<Math.ceil(L('bolt')/2);i++){const a=Math.atan2(tg.y-P.y,tg.x-P.x)+(i-(Math.ceil(L('bolt')/2)-1)/2)*.2;shots.push({k:'bolt',x:P.x,y:P.y-24,vx:Math.cos(a)*420,vy:Math.sin(a)*420,l:1.4,dmg:12+L('bolt')*4,tg})}SFX.tone(1200,.08,.06,'sine',600)}}
      if(L('aura')){P.auraT-=dt;if(P.auraT<=0){P.auraT=.45;const R=64+L('aura')*12;for(const e of foes)if(Math.hypot(e.x-P.x,e.y-P.y)<R+e.ty.r)hurt(e,3+L('aura')*2)}}
      P.axeT-=dt;if(L('axe')&&P.axeT<=0){P.axeT=Math.max(.8,2.2-L('axe')*.25)*cdm();for(let i=0;i<L('axe');i++){const sd=(i%2?-1:1)*(1+Math.floor(i/2)*.6);shots.push({k:'axe',x:P.x,y:P.y-24,vx:sd*90+P.vx*.3,vy:-420-Math.random()*60,l:2.2,dmg:22+L('axe')*6,rot:0,hit:new Set()})}SFX.noise(.1,.1,1500,1,600)}
      for(const s of shots){s.l-=dt;if(s.k=='bolt'){if(s.tg&&!s.tg.dead){const a=Math.atan2(s.tg.y-14-s.y,s.tg.x-s.x),ca=Math.atan2(s.vy,s.vx),da=((a-ca+Math.PI*3)%TAU)-Math.PI,na=ca+clamp(da,-dt*5,dt*5);s.vx=Math.cos(na)*460;s.vy=Math.sin(na)*460}
          s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.random()<.7)fx.push({k:'spark',x:s.x,y:s.y,vx:0,vy:0,l:.25,m:.25,col:'140,200,255'});for(const e of foes)if(Math.hypot(e.x-s.x,e.y-14-s.y)<e.ty.r+6){hurt(e,s.dmg,s.vx*.15,s.vy*.15);s.l=0;break}}
        else{s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.rot+=dt*14;for(const e of foes)if(!s.hit.has(e)&&Math.hypot(e.x-s.x,e.y-14-s.y)<e.ty.r+12){s.hit.add(e);hurt(e,s.dmg,0,-40)}}}
      shots=shots.filter(s=>s.l>0&&Math.abs(s.x-P.x)<700&&Math.abs(s.y-P.y)<600);
      // enemies: chase + separation (grid)
      const grid=new Map(),key=(x,y)=>((x/48)|0)+','+((y/48)|0);for(const e of foes){const k=key(e.x,e.y);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}
      for(const e of foes){e.ph+=dt*(e.k=='bat'?14:7);e.fl=Math.max(0,e.fl-dt);const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;let sp=e.ty.sp*(1+t/600);
        let vx=dx/d*sp,vy=dy/d*sp;if(e.k=='bat'){vx+=Math.cos(e.ph*.3)*40;vy+=Math.sin(e.ph*.3)*40}
        const gx=(e.x/48)|0,gy=(e.y/48)|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=grid.get((gx+i)+','+(gy+j));if(!a)continue;for(const o of a){if(o===e)continue;const ox=e.x-o.x,oy=e.y-o.y,od=Math.hypot(ox,oy),mn=e.ty.r+o.ty.r;if(od<mn&&od>0){const pf=(mn-od)/mn*120;vx+=ox/od*pf;vy+=oy/od*pf}}}
        e.x+=(vx+e.kb.x)*dt;e.y+=(vy+e.kb.y)*dt;e.kb.x*=1-dt*8;e.kb.y*=1-dt*8;
        if(d<e.ty.r+14&&P.inv<=0){P.hp-=e.ty.dmg;P.inv=.6;shake=6;SFX.tone(180,.12,.15,'square',90);dmgTxt.push({x:P.x,y:P.y-60,t:'-'+e.ty.dmg,l:.8,red:1});if(P.hp<=0){P.hp=0;deadT=2;SFX.boom(.5)}}
        if(d>1100&&e.k!='boss'){e.dead=true}}
      foes=foes.filter(e=>!e.dead);
      // gems
      const mag=70*(1+.45*L('magnet'));if(gems.length>350){const i=gems.findIndex(g=>!g.heal&&!g.pull),j=gems.findIndex((g,k)=>k>i&&!g.heal&&!g.pull);if(i>=0&&j>=0){gems[j].v+=gems[i].v;gems.splice(i,1)}}
      for(const g of gems){g.t+=dt;const d=Math.hypot(P.x-g.x,P.y-12-g.y);if(d<mag||g.pull){g.pull=1;const s=Math.min(900,200+g.t*300);g.x+=(P.x-g.x)/d*s*dt;g.y+=(P.y-12-g.y)/d*s*dt}
        if(d<18){g.got=1;if(g.heal){P.hp=Math.min(P.max,P.hp+30);dmgTxt.push({x:P.x,y:P.y-60,t:'+30',l:.8,heal:1});SFX.tone(520,.15,.12,'triangle',780)}else{gain(g.v);SFX.tone(900+Math.random()*300,.04,.04,'sine')}}}
      gems=gems.filter(g=>!g.got);
      for(const ch of chest){ch.t+=dt;if(Math.hypot(P.x-ch.x,P.y-ch.y)<30){ch.got=1;P.hp=P.max;gain(need-xp)}}chest=chest.filter(c=>!c.got);
      for(const f of fx){f.l-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt*4;f.vy*=1-dt*4}}fx=fx.filter(f=>f.l>0);
      for(const d of dmgTxt){d.l-=dt;d.y-=40*dt}dmgTxt=dmgTxt.filter(d=>d.l>0)},
    key(k,down){keys[k]=down;if(down){SFX.resume();if(k=='KeyM')SFX.toggle();if(cards&&(k=='Digit1'||k=='Digit2'||k=='Digit3'))pickCard(+k.slice(5)-1)}},
    ptr(type,x,y){mouseHover={x,y};if(type!='move')SFX.resume();if(cards){if(type=='down'){const i=[0,1,2].find(i=>x>cardX(i)&&x<cardX(i)+200&&y>150&&y<400);if(i!=null)pickCard(i)}return}
      if(TOUCH){if(type=='down')stick={ox:x,oy:y,x,y};else if(type=='move'&&stick){stick.x=x;stick.y=y}else if(type=='up')stick=null}
      else{if(type=='down')mouse={x,y};else if(type=='move'&&!mouse)return;else if(type=='move'&&mouse){mouse.x=x;mouse.y=y}else if(type=='up')mouse=null}},
    draw(c,dt){const Z=1.22,vw=W/Z,vh=H/Z,cx=P.x-vw/2,cy=P.y-vh/2;c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
      c.scale(Z,Z);c.translate(-cx,-cy);
      // ground
      for(let x=Math.floor(cx/TS)*TS;x<cx+vw;x+=TS)for(let y=Math.floor(cy/TS)*TS;y<cy+vh;y+=TS)c.drawImage(GRASS,x,y);
      const C=120,i0=Math.floor(cx/C)-1,j0=Math.floor(cy/C)-1;for(let i=i0;i<i0+vw/C+3;i++)for(let j=j0;j<j0+vh/C+3;j++){const h=hash(i,j);if(h<.3)continue;const d=DECO[Math.floor(hash(j,i)*4)];c.drawImage(d,i*C+hash(i+7,j)*90,j*C+hash(i,j+7)*90)}
      // aura
      if(L('aura')){const R=64+L('aura')*12;c.save();c.globalCompositeOperation='lighter';c.fillStyle=rg(c,P.x,P.y-6,R*.5,R,[[0,'rgba(255,120,40,0)'],[.85,`rgba(255,120,40,${.22+.08*Math.sin(t*8)})`],[1,'rgba(255,120,40,0)']]);c.beginPath();c.ellipse(P.x,P.y-6,R,R*.8,0,0,TAU);c.fill();
        for(let k=0;k<10;k++){const a=t*1.5+k/10*TAU;c.globalAlpha=.6;c.drawImage(GL.o,P.x+Math.cos(a)*R-10,P.y-6+Math.sin(a)*R*.8-14,20,24)}c.restore()}
      // gems
      for(const g of gems){if(g.heal){shadowE(c,g.x,g.y+4,8,3);c.fillStyle='#c8643a';c.beginPath();c.ellipse(g.x,g.y-4,9,6,.4,0,TAU);c.fill();c.fillStyle='#efe6d6';c.fillRect(g.x+4,g.y-8,7,3);continue}
        const col=g.v>=20?'r':g.v>=5?'g':'b',s=g.v>=20?8:g.v>=5?6:4.5,bob=Math.sin(g.t*5+g.x)*2;c.globalCompositeOperation='lighter';c.globalAlpha=.6;c.drawImage(GL[col],g.x-s*2.5,g.y-s*2.5+bob-4,s*5,s*5);c.globalAlpha=1;c.globalCompositeOperation='source-over';
        c.fillStyle={b:'#5ab8ff',g:'#5aff8a',r:'#ff5a6a'}[col];c.beginPath();c.moveTo(g.x,g.y-s-4+bob);c.lineTo(g.x+s*.7,g.y-4+bob);c.lineTo(g.x,g.y+s-4+bob);c.lineTo(g.x-s*.7,g.y-4+bob);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(g.x-1,g.y-s-1+bob,2,s*.8)}
      for(const ch of chest){shadowE(c,ch.x,ch.y+2,20,6);c.fillStyle=lg(c,0,ch.y-30,0,ch.y,[[0,'#ffd166'],[1,'#a86a1a']]);c.fillRect(ch.x-18,ch.y-26,36,26);c.fillStyle='#6a3a10';c.fillRect(ch.x-18,ch.y-16,36,4);c.globalCompositeOperation='lighter';c.drawImage(GL.w,ch.x-40,ch.y-60,80,80);c.globalCompositeOperation='source-over'}
      // entities sorted by y
      const ents=foes.filter(e=>Math.abs(e.x-P.x)<vw/2+80&&Math.abs(e.y-P.y)<vh/2+120).map(e=>({y:e.y,e}));ents.push({y:P.y,p:1});ents.sort((a,b)=>a.y-b.y);
      for(const o of ents){if(o.p){drawKnight(c);continue}const e=o.e,s=SP[e.k],fi=Math.floor(((e.ph%TAU)+TAU)%TAU/TAU*FR)%FR,flip=e.x>P.x?-1:1;
        shadowE(c,e.x,e.y+1,e.ty.r*1.1,e.ty.r*.4,e.ty.fly?.18:.3);c.save();c.translate(e.x,e.y);if(e.k!='bat'&&e.k!='slime')c.scale(flip,1);c.drawImage(e.fl>0?s.fl[fi]:s.f[fi],-s.w/2,-s.h*.8);c.restore();
        if(e.k=='boss'){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(e.x-50,e.y-160,100,7);c.fillStyle='#c84aff';c.fillRect(e.x-50,e.y-160,100*e.hp/e.max,7)}}
      // sword slash
      if(P.sw){const s=P.sw,k=1-s.l/s.m,a0=s.a-s.arc/2,a1=a0+s.arc*Math.min(1,k*1.6);c.save();c.globalCompositeOperation='lighter';c.translate(P.x,P.y-18);c.scale(1,.8);
        c.fillStyle=rg(c,0,0,s.R*.45,s.R,[[0,'rgba(255,255,255,0)'],[.75,`rgba(220,235,255,${.55*(1-k)})`],[1,'rgba(255,255,255,0)']]);c.beginPath();c.arc(0,0,s.R,a0,a1);c.arc(0,0,s.R*.45,a1,a0,true);c.fill();
        c.strokeStyle=`rgba(255,255,255,${.9*(1-k)})`;c.lineWidth=3;c.beginPath();c.arc(0,0,s.R*.92,a0,a1);c.stroke();c.restore()}
      // orbs
      if(L('orbs')){const n=L('orbs'),R=72+n*4;c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=P.orbA+i/n*TAU,x=P.x+Math.cos(a)*R,y=P.y-16+Math.sin(a)*R*.8;c.drawImage(GL.w,x-22,y-22,44,44);c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y,6,0,TAU);c.fill()}c.globalCompositeOperation='source-over'}
      for(const s of shots){if(s.k=='bolt'){c.globalCompositeOperation='lighter';c.drawImage(GL.b,s.x-16,s.y-16,32,32);c.fillStyle='#fff';c.beginPath();c.arc(s.x,s.y,4,0,TAU);c.fill();c.globalCompositeOperation='source-over'}
        else{c.save();c.translate(s.x,s.y);c.rotate(s.rot);c.fillStyle='#6a4a28';c.fillRect(-2,-12,4,24);c.fillStyle=lg(c,-12,0,0,0,[[0,'#ffffff'],[1,'#8a8e9a']]);c.beginPath();c.moveTo(-1,-12);c.quadraticCurveTo(-14,-10,-12,0);c.lineTo(-1,-4);c.fill();c.restore()}}
      c.globalCompositeOperation='lighter';for(const f of fx){const a=f.l/f.m;if(f.k=='spark'){c.fillStyle=`rgba(${f.col},${a})`;c.fillRect(f.x-2,f.y-2,4,4)}}c.globalCompositeOperation='source-over';
      for(const f of fx){const a=f.l/f.m;if(f.k=='puff'){c.fillStyle=`rgba(${f.col},${a*.8})`;c.beginPath();c.arc(f.x,f.y,3+(1-a)*6,0,TAU);c.fill()}}
      c.font='14px "Russo One",sans-serif';c.textAlign='center';for(const d of dmgTxt){c.globalAlpha=Math.min(1,d.l*2);c.fillStyle=d.red?'#ff4a4a':d.heal?'#6cff9a':'#fff';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3;c.strokeText(d.t,d.x,d.y);c.fillText(d.t,d.x,d.y)}c.globalAlpha=1;
      // player hp bar
      c.fillStyle='rgba(0,0,0,.55)';c.fillRect(P.x-22,P.y+8,44,6);c.fillStyle=P.hp/P.max>.35?'#6cff6a':'#ff4a4a';c.fillRect(P.x-22,P.y+8,44*P.hp/P.max,6);
      c.restore();
      if(stick){c.globalAlpha=.45;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(stick.ox,stick.oy,40,0,TAU);c.stroke();const dx=stick.x-stick.ox,dy=stick.y-stick.oy,l=Math.min(40,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);c.fillStyle='#fff';c.beginPath();c.arc(stick.ox+Math.cos(a)*l,stick.oy+Math.sin(a)*l,18,0,TAU);c.fill();c.globalAlpha=1}
      c.fillStyle=rg(c,W/2,H/2,H*.45,W*.72,[[0,'rgba(0,0,0,0)'],[1,'rgba(10,0,10,.45)']]);c.fillRect(0,0,W,H);
      // HUD
      c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,W,16);c.fillStyle=lg(c,0,0,W,0,[[0,'#2a8aff'],[1,'#7ad8ff']]);c.fillRect(0,0,W*xp/need,16);c.fillStyle='#fff';c.font='11px "Russo One",sans-serif';c.textAlign='left';c.fillText('LV '+lvl,8,12);
      c.textAlign='center';c.font='22px "Russo One",sans-serif';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=4;const tm=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');c.strokeText(tm,W/2,44);c.fillText(tm,W/2,44);
      c.textAlign='right';c.font='14px "Russo One",sans-serif';c.strokeText('☠ '+kills,W-14,40);c.fillText('☠ '+kills,W-14,40);
      c.textAlign='left';let ix=12;for(const k of Object.keys(P.lv)){c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(ix,24,30,30,7);c.fill();c.fillStyle=UP[k].col;c.font='15px sans-serif';c.textAlign='center';c.fillText(UP[k].ic,ix+15,44);c.font='9px "Russo One",sans-serif';c.fillStyle='#fff';c.fillText(P.lv[k],ix+24,52);ix+=34}
      for(const f of fx)if(f.k=='banner'){c.globalAlpha=Math.min(1,f.l,(f.m-f.l)*3);c.textAlign='center';c.fillStyle='#c84aff';c.font='40px "Russo One",sans-serif';c.shadowColor='#000';c.shadowBlur=12;c.fillText(f.t,W/2,H*.32);c.shadowBlur=0;c.globalAlpha=1}
      if(t<6&&!cards){c.globalAlpha=Math.min(1,6-t);c.textAlign='center';c.font='16px Outfit,sans-serif';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=4;const tip=TOUCH?'Drag anywhere to walk · you attack by yourself':'WASD / arrows (or hold the mouse) to walk · you attack by yourself';c.strokeText(tip,W/2,H-30);c.fillText(tip,W/2,H-30);c.globalAlpha=1}
      // level-up cards
      if(cards){const a=Math.min(1,cardT*4);c.fillStyle=`rgba(8,4,12,${.7*a})`;c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#ffd166';c.font='34px "Russo One",sans-serif';c.fillText('LEVEL UP!',W/2,110);c.font='14px Outfit,sans-serif';c.fillStyle='#e8d6d9';c.fillText(TOUCH?'Tap a power':'Click a power or press 1, 2 or 3',W/2,134);
        cards.forEach((k,i)=>{const u=UP[k],x=cardX(i),y=150+(1-a)*40,hv=(mouseHover&&mouseHover.x>x&&mouseHover.x<x+200&&mouseHover.y>150&&mouseHover.y<400);
          c.fillStyle=lg(c,x,y,x,y+250,[[0,hv?'#4a1520':'#2a0c14'],[1,'#12060a']]);c.strokeStyle=u.col;c.lineWidth=hv?4:2;c.beginPath();c.roundRect(x,y,200,250,16);c.fill();c.stroke();
          c.globalCompositeOperation='lighter';c.drawImage(GL.w,x+60,y+22,80,80);c.globalCompositeOperation='source-over';c.fillStyle=u.col;c.font='44px sans-serif';c.fillText(u.ic,x+100,y+78);
          c.fillStyle='#fff';c.font='18px "Russo One",sans-serif';c.fillText(u.n,x+100,y+132);c.font='13px Outfit,sans-serif';c.fillStyle='#e8d6d9';c.fillText(u.d,x+100,y+160);
          c.fillStyle=L(k)?'#ffd166':'#6cff9a';c.font='13px "Russo One",sans-serif';c.fillText(L(k)?'LEVEL '+(L(k)+1):'NEW!',x+100,y+196);for(let q=0;q<u.max;q++){c.fillStyle=q<L(k)+1?u.col:'rgba(255,255,255,.15)';c.fillRect(x+100-u.max*9+q*18,y+210,14,6)}
          c.fillStyle='rgba(255,255,255,.4)';c.font='12px "Russo One",sans-serif';c.fillText(String(i+1),x+18,y+24)})}
    }};
  function cardX(i){return W/2-320+i*220}
}
CRIMZO.add({id:'knight',isNew:true,ctl:{pc:[['W A S D','Walk'],['Hold mouse','Walk toward the cursor'],['Auto','Your knight attacks by himself'],['1 2 3','Pick a power']],touch:[['Drag anywhere','Walk'],['Auto','Your knight attacks by himself'],['Tap','Pick a power']]},
  name:'Last Knight',cat:'Action',make:knight,blurb:'Hold out against endless hordes of slimes, bats, skeletons and orcs. Level up, stack new powers and face the Ogre King.',
  how:'Walk with W A S D, the arrow keys or by holding the mouse (on a phone, drag anywhere). Your knight swings his sword by himself. Monsters drop blue XP gems: fill the bar to level up and choose a new power like Holy Orbs, Magic Bolts, a Fire Ring or Throwing Axes. Meat heals you. Every 3 minutes the Ogre King appears and drops a treasure chest. How long can you survive?',score:'Score',
  art:()=>frame('knight',`<rect width="320" height="200" fill="#4f8a34"/><circle cx="60" cy="150" r="14" fill="#4fc23a"/><circle cx="260" cy="60" r="12" fill="#4fc23a"/><circle cx="250" cy="150" r="14" fill="#4fc23a"/>
    <path d="M160 70a60 50 0 0 1 60 40" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/><rect x="148" y="90" width="24" height="34" rx="6" fill="#a8adbc"/><path d="M154 95h12l-1 24-5 3-5-3z" fill="#c4162a"/><rect x="150" y="70" width="20" height="22" rx="6" fill="#d8dce8"/><path d="M152 70q-8-10-16-2" stroke="#e11d2e" stroke-width="5" fill="none"/>
    <rect x="152" y="124" width="7" height="18" fill="#3a3d4a"/><rect x="162" y="124" width="7" height="18" fill="#3a3d4a"/><circle cx="145" cy="105" r="10" fill="#c4162a" stroke="#ffd166" stroke-width="2"/><path d="M172 100l40-20" stroke="#eef" stroke-width="4"/>`,'#4f8a34','#1f4a14')});
