// Blade Storm: a samurai holds the courtyard. Slash left or right as ninjas, archers, brutes and bombers attack.
function blade(api){
  const W=800,H=450,GY=372,CX=400,TAU=Math.PI*2,{mk,lg,rg,glow,noise}=GFX;
  // ---------- background ----------
  const BG=mk(W,H,(c)=>{c.fillStyle=lg(c,0,0,0,GY,[[0,'#0a0820'],[.45,'#2a1446'],[.8,'#6a2050'],[1,'#a83a52']]);c.fillRect(0,0,W,H);
    for(let i=0;i<160;i++){c.globalAlpha=.3+Math.random()*.7;c.fillStyle='#fff';const s=Math.random()*1.6+.3;c.fillRect(Math.random()*W,Math.random()*GY*.6,s,s)}c.globalAlpha=1;
    const mx=570,my=110;c.fillStyle=rg(c,mx,my,40,260,[[0,'rgba(255,220,230,.45)'],[1,'rgba(255,220,230,0)']]);c.fillRect(0,0,W,H);
    c.fillStyle=rg(c,mx-18,my-18,8,74,[[0,'#fffaf0'],[.8,'#ffe0dc'],[1,'#f0b8c0']]);c.beginPath();c.arc(mx,my,70,0,TAU);c.fill();c.fillStyle='rgba(200,150,170,.25)';for(const [a,b,r] of [[-20,-10,14],[18,16,10],[10,-30,8],[-28,26,9],[30,-8,6]]){c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()}
    const ridge=(base,amp,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,GY);for(let x=0;x<=W;x+=10)c.lineTo(x,base-Math.abs(Math.sin(x*.004+seed))*amp-Math.sin(x*.017+seed*3)*amp*.18);c.lineTo(W,GY);c.fill()};
    ridge(250,110,'#3a2050',1);ridge(285,70,'#2a1438',4);
    // pagoda
    c.fillStyle='#160a20';const px=130;for(let k=0;k<4;k++){const y=150+k*30,w=70-k*12;c.fillRect(px-w*.35,y,w*.7,30);c.beginPath();c.moveTo(px-w/2-12,y+4);c.quadraticCurveTo(px,y-14,px+w/2+12,y+4);c.lineTo(px+w/2,y+10);c.lineTo(px-w/2,y+10);c.fill()}c.fillRect(px-2,120,4,32);
    c.fillStyle='rgba(255,190,110,.7)';for(let k=0;k<4;k++)c.fillRect(px-4,166+k*30,8,8);
    // courtyard wall
    c.fillStyle=lg(c,0,280,0,GY,[[0,'#2a1a30'],[1,'#1a0e1e']]);c.fillRect(0,292,W,GY-292);c.fillStyle='#120812';c.beginPath();c.moveTo(-10,296);c.lineTo(W+10,296);c.lineTo(W+10,284);c.lineTo(-10,284);c.fill();
    c.fillStyle='rgba(255,200,220,.25)';c.fillRect(0,283,W,2);for(let x=0;x<W;x+=14){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,284,2,12)}
    c.fillStyle='rgba(255,255,255,.04)';for(let x=40;x<W;x+=120)c.fillRect(x,300,2,GY-300);
    // cherry trees
    const tree=(x,s,flip)=>{c.save();c.translate(x,GY);c.scale(flip*s,s);c.strokeStyle='#1a0a10';c.lineCap='round';
      const br=(x0,y0,a,l,w,d)=>{if(d>5||l<8)return;const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+Math.sin(d)*8,(y0+y1)/2,x1,y1);c.stroke();br(x1,y1,a-.45-Math.random()*.2,l*.74,w*.68,d+1);br(x1,y1,a+.4+Math.random()*.2,l*.7,w*.65,d+1);
        if(d>=3)for(let k=0;k<6;k++){const bx=x1+(Math.random()-.5)*34,by=y1+(Math.random()-.5)*26,r=8+Math.random()*12;c.fillStyle=rg(c,bx-3,by-3,1,r,[[0,'rgba(255,215,230,.95)'],[.6,'rgba(250,150,185,.85)'],[1,'rgba(200,90,140,0)']]);c.beginPath();c.arc(bx,by,r,0,TAU);c.fill()}};
      br(0,0,-Math.PI/2+.15,110,18,0);c.restore()};
    tree(40,1.1,1);tree(760,1.2,-1);
    // wooden deck
    c.fillStyle=lg(c,0,GY,0,H,[[0,'#4a2a22'],[1,'#1e100c']]);c.fillRect(0,GY,W,H-GY);
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.5;for(let i=-20;i<=20;i++){c.beginPath();c.moveTo(CX+i*12,GY);c.lineTo(CX+i*80,H);c.stroke()}
    for(let y=GY+8,k=0;y<H;y+=6+k*3,k++){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,y,W,1.5)}
    noise(c,W,H-GY,1800,['rgba(0,0,0,.12)','rgba(255,220,180,.05)'],1,2);
    c.fillStyle='rgba(255,200,200,.15)';c.fillRect(0,GY,W,2);
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=lg(c,0,GY,0,H,[[0,'rgba(255,210,220,.22)'],[1,'rgba(255,210,220,0)']]);c.beginPath();c.moveTo(mx-30,GY);c.lineTo(mx+30,GY);c.lineTo(mx+90,H);c.lineTo(mx-90,H);c.fill();c.restore()});
  const LANTERN=mk(60,110,(c)=>{c.fillStyle='#4a4450';c.fillRect(22,70,16,40);c.fillRect(14,100,32,10);c.fillStyle=lg(c,0,40,0,70,[[0,'#6a6470'],[1,'#3a3440']]);c.fillRect(16,42,28,28);
    c.fillStyle='#2a2430';c.beginPath();c.moveTo(4,44);c.lineTo(30,26);c.lineTo(56,44);c.fill();c.fillRect(27,16,6,12);c.fillStyle='#ffcf7a';c.fillRect(22,48,16,16);c.fillStyle='#2a2430';c.fillRect(29,48,2,16)});
  const GW=glow('rgba(255,200,120,.9)'),GP=glow('rgba(255,150,200,.9)'),GR=glow('rgba(255,80,60,.95)'),GB=glow('rgba(150,200,255,.95)');
  // ---------- characters ----------
  const limb=(c,pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.stroke()};
  function drawSamurai(c,x,dir,pose,t,flash){c.save();c.translate(x,GY);c.scale(dir,1);const br=Math.sin(t*3)*1.2;
    const lean=pose=='slash'?.22:pose=='dash'?.3:pose=='whiff'?.12:0;
    c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,2,34,7,0,0,TAU);c.fill();
    c.rotate(lean*.4);
    // hakama
    c.fillStyle=lg(c,-20,-50,20,0,[[0,'#2a3050'],[1,'#141828']]);c.beginPath();c.moveTo(-10,-52);c.lineTo(12,-52);c.lineTo(26,-2);c.lineTo(6,0);c.lineTo(2,-26);c.lineTo(-4,0);c.lineTo(-24,-2);c.fill();
    c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1.5;for(const fx of[-14,-6,10,18]){c.beginPath();c.moveTo(fx*.4,-50);c.lineTo(fx,-4);c.stroke()}
    c.fillStyle='#0a0a10';c.fillRect(-26,-4,14,5);c.fillRect(10,-4,16,5);
    // torso
    c.translate(0,br-52);c.rotate(lean);
    c.fillStyle=lg(c,-14,-40,14,0,[[0,'#3a3a46'],[1,'#16161e']]);c.beginPath();c.moveTo(-13,0);c.lineTo(-12,-34);c.quadraticCurveTo(0,-42,12,-34);c.lineTo(14,0);c.fill();
    c.fillStyle='#f0ece4';c.beginPath();c.moveTo(-4,-36);c.lineTo(2,-18);c.lineTo(8,-36);c.lineTo(5,-36);c.lineTo(2,-24);c.lineTo(-1,-36);c.fill();
    c.fillStyle='#c4162a';c.fillRect(-13,-6,27,8);c.fillStyle='#8a0a18';c.fillRect(-13,0,27,2);
    // back arm + katana
    let arm,ka;if(pose=='slash'){arm=[[4,-30],[22,-28],[40,-30]];ka=-.05}else if(pose=='dash'){arm=[[4,-30],[16,-20],[28,-14]];ka=.5}else if(pose=='whiff'){arm=[[4,-30],[20,-36],[30,-48]];ka=-1.2}else if(pose=='hurt'){arm=[[4,-30],[-6,-20],[-10,-8]];ka=2.2}else{arm=[[4,-30],[14,-18],[22,-10]];ka=-.85+Math.sin(t*3)*.03}
    limb(c,arm,8,'#2a2a36');const hx=arm[2][0],hy=arm[2][1];
    c.save();c.translate(hx,hy);c.rotate(ka);c.fillStyle='#1a1416';c.fillRect(-10,-2.2,14,4.4);c.fillStyle='#d8a83a';c.beginPath();c.ellipse(4,0,2.5,6,0,0,TAU);c.fill();
    c.fillStyle=lg(c,0,-2,0,2,[[0,'#ffffff'],[.5,'#c8ccd8'],[1,'#6a6e7a']]);c.beginPath();c.moveTo(6,-1.8);c.lineTo(66,-3.5);c.quadraticCurveTo(74,-2.5,76,0);c.lineTo(6,1.8);c.fill();c.restore();
    limb(c,[[-4,-30],[8,-22],[hx-6,hy+2]],7,'#33333f');c.fillStyle='#e8b896';c.beginPath();c.arc(hx-4,hy+1,3.5,0,TAU);c.fill();
    // head
    c.fillStyle='#e8b896';c.beginPath();c.ellipse(2,-48,8,9,0,0,TAU);c.fill();c.fillStyle='#14100e';c.beginPath();c.moveTo(-7,-50);c.quadraticCurveTo(0,-62,9,-52);c.lineTo(9,-48);c.quadraticCurveTo(0,-54,-7,-46);c.fill();c.beginPath();c.ellipse(-6,-58,4,3,.6,0,TAU);c.fill();
    c.fillStyle='#fff';c.fillRect(-7,-54,16,3);const tw=Math.sin(t*7)*3;c.beginPath();c.moveTo(-7,-54);c.quadraticCurveTo(-18,-56+tw,-26,-50+tw*1.5);c.lineTo(-24,-48+tw*1.5);c.quadraticCurveTo(-16,-52+tw,-7,-51);c.fill();
    c.fillStyle='#14100e';c.fillRect(6,-49,3,1.6);
    c.restore()}
  const enemyPose=(c,e,t)=>{const run=e.state=='run'?Math.sin(e.ph):0,k=e.k;
    if(k=='brute'){const s=1.25;c.scale(s,s)}
    c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,1,k=='brute'?24:18,5,0,0,TAU);c.fill();
    const dark=k=='brute'?'#3a1a14':'#141018',acc=k=='brute'?'#8a2a1a':k=='archer'?'#2a5a3a':k=='bomber'?'#5a4a1a':'#6a0a1a';
    limb(c,[[-2,-30],[-6-run*10,-14],[-4-run*14,0]],7,dark);limb(c,[[2,-30],[6+run*10,-14],[6+run*14,0]],7,dark);
    c.fillStyle=lg(c,-12,-58,12,-28,[[0,GFX.shade(dark,.25)],[1,dark]]);c.beginPath();c.roundRect(-11,-58,22,30,6);c.fill();
    if(k=='brute'){c.fillStyle=lg(c,-14,-58,14,-30,[[0,'#c84a2a'],[1,'#5a1a0a']]);for(let i=0;i<3;i++){c.beginPath();c.roundRect(-13,-56+i*9,26,8,2);c.fill()}if(e.hp<e.max){c.strokeStyle='#120808';c.lineWidth=2;c.beginPath();c.moveTo(-8,-52);c.lineTo(0,-44);c.lineTo(-4,-36);c.stroke()}}
    c.fillStyle=acc;c.fillRect(-11,-34,22,4);
    // head
    c.fillStyle=dark;c.beginPath();c.arc(1,-66,9,0,TAU);c.fill();
    if(k=='brute'){c.fillStyle='#2a2a30';c.beginPath();c.arc(1,-68,10,Math.PI,TAU);c.fill();c.fillStyle='#d8a83a';c.beginPath();c.moveTo(-6,-74);c.quadraticCurveTo(-14,-86,-6,-92);c.quadraticCurveTo(-8,-82,-2,-76);c.moveTo(8,-74);c.quadraticCurveTo(16,-86,8,-92);c.quadraticCurveTo(10,-82,4,-76);c.fill()}
    c.fillStyle=acc;c.beginPath();c.moveTo(-8,-66);c.lineTo(10,-66);c.lineTo(10,-62);c.lineTo(-8,-62);c.fill();const sc=Math.sin(t*9+e.ph)*3;c.beginPath();c.moveTo(-8,-65);c.quadraticCurveTo(-18,-66+sc,-24,-60+sc);c.lineTo(-8,-62);c.fill();
    c.fillStyle='#ffe6a0';c.fillRect(3,-69,6,2);
    // arms + weapons
    if(k=='archer'){const dr=e.draw||0;limb(c,[[0,-50],[14,-50],[24,-52]],5,dark);c.strokeStyle='#8a5a2a';c.lineWidth=3;c.beginPath();c.arc(24,-52,20,-1.3,1.3);c.stroke();c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(24+Math.cos(-1.3)*20,-52+Math.sin(-1.3)*20);c.lineTo(10-dr*8,-52);c.lineTo(24+Math.cos(1.3)*20,-52+Math.sin(1.3)*20);c.stroke();limb(c,[[0,-50],[6-dr*6,-50]],5,dark)}
    else if(k=='bomber'){limb(c,[[0,-50],[12,-42],[16,-36]],5,dark);c.fillStyle=rg(c,16,-34,1,11,[[0,'#5a5a66'],[1,'#121218']]);c.beginPath();c.arc(18,-30,10,0,TAU);c.fill();c.strokeStyle='#c8a070';c.lineWidth=2;c.beginPath();c.moveTo(22,-38);c.quadraticCurveTo(26,-46,24,-50);c.stroke()}
    else if(k=='brute'){const sw=e.state=='atk'?-1.6+e.atk*3:-.9;c.save();c.translate(8,-48);c.rotate(sw);limb(c,[[0,0],[14,4]],7,dark);c.fillStyle='#2a1a10';c.fillRect(12,-3,40,8);c.fillStyle='#5a4a3a';c.fillRect(30,-6,24,14);c.fillStyle='#888';for(let i=0;i<4;i++){c.beginPath();c.arc(34+i*6,i%2?-6:8,2,0,TAU);c.fill()}c.restore()}
    else{const sw=e.state=='atk'?-1.4+e.atk*3:.2+run*.4;c.save();c.translate(6,-50);c.rotate(sw);limb(c,[[0,0],[16,2]],5,dark);c.fillStyle='#c8ccd8';c.beginPath();c.moveTo(16,-1);c.lineTo(40,0);c.lineTo(16,3);c.fill();c.restore();limb(c,[[-4,-50],[-12-run*8,-38]],5,dark)}};
  const drawEnemy=(c,e,t)=>{c.save();c.translate(e.x,GY+(e.jy||0));c.scale(e.side>0?-1:1,1);enemyPose(c,e,t);c.restore();
    if(e.state=='atk'&&e.atk<.6){c.fillStyle='#ffd166';c.font='22px "Russo One",sans-serif';c.textAlign='center';c.fillText('!',e.x,GY-100)}
    if(e.k=='bomber'){const fx=e.x+(e.side>0?-24:24),fy=GY-50;c.globalCompositeOperation='lighter';c.drawImage(GW,fx-12,fy-12,24,24);c.globalCompositeOperation='source-over'}};
  // ---------- state ----------
  let foes,arrows,parts,halves,petals,flies,S,score,combo,best,hearts,spawnT,T,hitStop,shake,slashFx,storm,stormFx,kills,msg,overT;
  const reset=()=>{foes=[];arrows=[];parts=[];halves=[];slashFx=[];stormFx=0;S={x:CX,dir:1,pose:'idle',pt:0,cd:0,inv:0,home:CX};score=0;combo=0;best=0;hearts=5;spawnT=1.4;T=0;hitStop=0;shake=0;storm=0;kills=0;msg={t:'DEFEND THE COURTYARD',s:'Press ← or → (or tap a side) to slash',d:3};overT=0;
    petals=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,vx:-10-Math.random()*20,vy:20+Math.random()*30,r:Math.random()*6,s:2+Math.random()*2}));flies=Array.from({length:14},()=>({x:Math.random()*W,y:200+Math.random()*160,p:Math.random()*6}))};
  const diff=()=>Math.min(1,kills/160);
  const spawn=()=>{const side=Math.random()<.5?-1:1,r=Math.random(),d=diff();const k=kills>12&&r<.18?'archer':kills>25&&r<.32?'brute':kills>40&&r<.42?'bomber':'ninja';
    const hp=k=='brute'?2:1;foes.push({k,side,x:CX+side*(W/2+40),hp,max:hp,sp:(k=='brute'?95:k=='archer'?110:150)+d*130,state:'run',ph:Math.random()*6,atk:0,shots:0,shootT:1.2,draw:0})};
  const slice=(e,dir)=>{const cv=mk(120,150,(c)=>{c.translate(60,140);c.scale(e.side>0?-1:1,1);enemyPose(c,{...e,state:'idle'},T)});
    for(const h of[1,-1])halves.push({cv,x:e.x,y:GY-10,vx:dir*(120+Math.random()*80)+h*20,vy:-160-Math.random()*120+(h>0?-60:30),rot:0,vr:h*(4+Math.random()*4)*dir,h,l:1.1});
    for(let i=0;i<26;i++){const a=Math.random()*TAU,v=80+Math.random()*260;parts.push({k:i%3?'ink':'spark',x:e.x,y:GY-50,vx:Math.cos(a)*v+dir*80,vy:Math.sin(a)*v-60,l:.6+Math.random()*.4,m:1})}};
  const killE=(e,dir,how)=>{e.dead=true;kills++;combo++;best=Math.max(best,combo);api.ev?.('kill');api.ev?.('combo',combo);const v=10*(1+Math.floor(combo/10));score+=v;api.add(v);storm=Math.min(25,storm+1);slice(e,dir);hitStop=.06;shake=6;
    if(kills%30==0&&hearts<7){hearts++;msg={t:'+1 HEART',s:'',d:1.2}}SFX.noise(.18,.3,4000,1,600);SFX.tone(220,.12,.1,'triangle',80);
    if(e.k=='bomber'){explode(e.x)}};
  const explode=(x)=>{shake=14;SFX.boom(.5);for(let i=0;i<30;i++){const a=Math.random()*TAU,v=60+Math.random()*300;parts.push({k:'fire',x,y:GY-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:.5+Math.random()*.4,m:.9})}
    for(const o of foes)if(!o.dead&&Math.abs(o.x-x)<130){o.hp=0;killE(o,Math.sign(o.x-x)||1)}};
  const slash=(dir)=>{if(S.cd>0||overT)return;S.dir=dir;S.cd=.15;const R=175;
    const ar=arrows.filter(a=>Math.sign(a.x-S.x)==dir&&Math.abs(a.x-S.x)<R).sort((a,b)=>Math.abs(a.x-S.x)-Math.abs(b.x-S.x))[0];
    const tg=foes.filter(e=>!e.dead&&Math.sign(e.x-S.x)==dir&&Math.abs(e.x-S.x)<R).sort((a,b)=>Math.abs(a.x-S.x)-Math.abs(b.x-S.x))[0];
    if(ar&&(!tg||Math.abs(ar.x-S.x)<Math.abs(tg.x-S.x))){ar.dead=true;S.pose='slash';S.pt=.18;slashFx.push({x:S.x+dir*40,dir,l:.18});for(let i=0;i<12;i++)parts.push({k:'spark',x:ar.x,y:ar.y,vx:-dir*(100+Math.random()*200),vy:(Math.random()-.5)*200,l:.4,m:.4});score+=5;api.add(5);SFX.tone(1800,.1,.1,'square',900);return}
    if(tg){const to=tg.x-dir*48;for(let i=0;i<4;i++)parts.push({k:'ghost',x:S.x+(to-S.x)*i/4,dir,l:.25,m:.25});S.x=to;S.pose='slash';S.pt=.22;slashFx.push({x:tg.x,dir,l:.22});
      tg.hp--;if(tg.hp<=0)killE(tg,dir);else{tg.x+=dir*90;tg.state='run';tg.atk=0;for(let i=0;i<14;i++)parts.push({k:'spark',x:tg.x,y:GY-55,vx:dir*(60+Math.random()*200),vy:(Math.random()-.5)*220,l:.4,m:.4});SFX.tone(400,.1,.15,'square',150);hitStop=.04;shake=4}}
    else{S.pose='whiff';S.pt=.35;S.cd=.42;combo=0;slashFx.push({x:S.x+dir*60,dir,l:.15,w:1});SFX.noise(.12,.12,2000,1,500)}};
  const useStorm=()=>{if(storm<25||overT)return;storm=0;stormFx=1;SFX.boom(.7);SFX.tone(80,1,.3,'sawtooth',40);for(const e of foes)if(!e.dead){e.hp=0;killE(e,Math.sign(e.x-CX)||1)}arrows=[];msg={t:'BLADE STORM!',s:'',d:1.2}};
  const hurt=(e)=>{if(S.inv>0)return;hearts--;combo=0;S.inv=1;S.pose='hurt';S.pt=.3;shake=10;SFX.tone(150,.3,.2,'sawtooth',60);for(let i=0;i<16;i++)parts.push({k:'ink',x:S.x,y:GY-60,vx:(Math.random()-.5)*300,vy:-Math.random()*200,l:.6,m:.6});
    if(hearts<=0&&!overT){overT=1.4;msg={t:'DEFEATED',s:'',d:2}}};
  reset();
  return{w:W,h:H,hover:false,
    reset(){reset();SFX.resume()},
    step(dt){T+=dt;for(const p of petals){p.x+=p.vx*dt+Math.sin(T+p.r)*12*dt;p.y+=p.vy*dt;p.r+=dt*p.s;if(p.y>H){p.y=-10;p.x=Math.random()*W+100}if(p.x<-20)p.x=W+20}
      for(const f of flies){f.p+=dt;f.x+=Math.cos(f.p*.7)*14*dt;f.y+=Math.sin(f.p*1.1)*10*dt}
      if(msg){msg.d-=dt;if(msg.d<=0)msg=null}
      if(hitStop>0){hitStop-=dt;return}
      shake=Math.max(0,shake-dt*40);stormFx=Math.max(0,stormFx-dt*1.5);
      if(overT){overT-=dt;if(overT<=0){overT=-1;api.end('Defeated · '+kills+' foes · best combo '+best)}}
      S.cd=Math.max(0,S.cd-dt);S.inv=Math.max(0,S.inv-dt);S.pt-=dt;if(S.pt<=0)S.pose='idle';if(S.pose=='idle'||S.pose=='hurt')S.x+=(CX-S.x)*Math.min(1,dt*5);
      if(!overT){spawnT-=dt;if(spawnT<=0){spawnT=Math.max(.42,1.4-diff()*.95)*(.8+Math.random()*.4)*DIFF.p(1.4,1,.78);spawn();if(diff()>.5&&Math.random()<.25)spawn()}}
      for(const e of foes){e.ph+=dt*12;const dx=S.x-e.x,ad=Math.abs(dx);
        if(e.state=='run'){if(e.k=='archer'&&e.shots<2&&ad<340){e.state='aim';e.shootT=.9}else if(ad<56){e.state='atk';e.atk=0}else e.x+=Math.sign(dx)*e.sp*dt}
        else if(e.state=='aim'){e.draw=Math.min(1,e.draw+dt*1.4);e.shootT-=dt;if(e.shootT<=0){arrows.push({x:e.x-e.side*20,y:GY-52,v:-e.side*(360+diff()*160)});e.shots++;e.draw=0;SFX.noise(.1,.1,3000,1,1200);if(e.shots>=2)e.state='run';else e.shootT=1.4}}
        else if(e.state=='atk'){e.atk+=dt*(e.k=='brute'?1.3:1.9);if(e.atk>=1){if(Math.abs(S.x-e.x)<70)hurt(e);if(e.k=='bomber'){e.dead=true;explode(e.x)}else{e.x-=Math.sign(dx)*110;e.state='run'}}}}
      foes=foes.filter(e=>!e.dead);
      for(const a of arrows){a.x+=a.v*dt;if(Math.abs(a.x-S.x)<18){a.dead=true;hurt()}}arrows=arrows.filter(a=>!a.dead&&a.x>-40&&a.x<W+40);
      for(const h of halves){h.l-=dt;h.vy+=700*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;if(h.y>GY+20){h.y=GY+20;h.vy*=-.3;h.vx*=.6}}halves=halves.filter(h=>h.l>0);
      for(const p of parts){p.l-=dt;if(p.vx!=null){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.k=='ink'?500:200)*dt;p.vx*=1-dt*2}}parts=parts.filter(p=>p.l>0);
      for(const s of slashFx)s.l-=dt;slashFx=slashFx.filter(s=>s.l>0)},
    key(k,down){if(!down)return;SFX.resume();if(k=='ArrowLeft'||k=='KeyA')slash(-1);else if(k=='ArrowRight'||k=='KeyD')slash(1);else if(k=='Space'||k=='ArrowUp'||k=='KeyW')useStorm();else if(k=='KeyM')SFX.toggle()},
    ptr(type,x,y){if(type!='down')return;SFX.resume();if(storm>=25&&Math.hypot(x-CX,y-62)<44){useStorm();return}slash(x<CX?-1:1)},
    draw(c){c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake*.6);c.drawImage(BG,0,0);
      // lanterns with flicker
      for(const lx of[170,630]){c.drawImage(LANTERN,lx-30,GY-108);const fl=.8+Math.sin(T*13+lx)*.08+Math.random()*.06;c.globalCompositeOperation='lighter';c.globalAlpha=fl;c.drawImage(GW,lx-60,GY-110,120,90);c.globalAlpha=fl*.35;c.drawImage(GW,lx-90,GY-20,180,60);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
      c.globalCompositeOperation='lighter';for(const f of flies){const a=.4+.6*Math.max(0,Math.sin(f.p*2));c.globalAlpha=a;c.drawImage(GW,f.x-8,f.y-8,16,16)}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      // enemies (far = drawn first)
      for(const e of [...foes].sort((a,b)=>Math.abs(b.x-S.x)-Math.abs(a.x-S.x)))drawEnemy(c,e,T);
      for(const a of arrows){c.save();c.translate(a.x,a.y);c.scale(a.v>0?1:-1,1);c.strokeStyle='#8a6a4a';c.lineWidth=2.5;c.beginPath();c.moveTo(-30,0);c.lineTo(0,0);c.stroke();c.fillStyle='#ccc';c.beginPath();c.moveTo(6,0);c.lineTo(-2,-4);c.lineTo(-2,4);c.fill();c.fillStyle='#e8e0d0';c.fillRect(-32,-4,8,3);c.fillRect(-32,1,8,3);c.restore()}
      // ghosts of dash
      for(const p of parts)if(p.k=='ghost'){c.globalAlpha=p.l/p.m*.35;drawSamurai(c,p.x,p.dir,'dash',T,0);c.globalAlpha=1}
      if(!(S.inv>0&&Math.floor(T*16)%2))drawSamurai(c,S.x,S.dir,S.pose,T,0);
      // slash trails
      c.globalCompositeOperation='lighter';
      for(const s of slashFx){const k=s.l/.22;c.save();c.translate(s.x,GY-56);c.scale(s.dir,1);c.fillStyle=lg(c,-80,0,90,0,[[0,'rgba(255,255,255,0)'],[.6,`rgba(220,235,255,${.8*k})`],[1,'rgba(255,255,255,0)']]);c.beginPath();c.moveTo(-90,26);c.quadraticCurveTo(0,-60,100,-20);c.quadraticCurveTo(10,-30,-90,26);c.fill();
        c.strokeStyle=`rgba(255,255,255,${k})`;c.lineWidth=2;c.beginPath();c.moveTo(-80,22);c.quadraticCurveTo(0,-52,96,-20);c.stroke();c.restore()}
      for(const p of parts){const a=p.l/p.m;if(p.k=='spark'){c.fillStyle=`rgba(255,230,180,${a})`;c.fillRect(p.x-2,p.y-2,4,4)}else if(p.k=='fire'){c.globalAlpha=a;c.drawImage(GR,p.x-14,p.y-14,28,28);c.globalAlpha=1}}
      c.globalCompositeOperation='source-over';
      for(const p of parts)if(p.k=='ink'){c.fillStyle=`rgba(${p.x%2<1?'120,10,20':'20,10,14'},${p.l/p.m})`;c.beginPath();c.arc(p.x,p.y,2.5,0,TAU);c.fill()}
      for(const h of halves){c.save();c.globalAlpha=Math.min(1,h.l*2);c.translate(h.x,h.y);c.rotate(h.rot);c.beginPath();if(h.h>0){c.moveTo(-60,-130);c.lineTo(60,-130);c.lineTo(60,-26);c.lineTo(-60,-44)}else{c.moveTo(-60,-44);c.lineTo(60,-26);c.lineTo(60,20);c.lineTo(-60,20)}c.clip();c.drawImage(h.cv,-60,-130);c.restore()}
      // petals
      for(const p of petals){c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle='rgba(255,180,205,.85)';c.beginPath();c.ellipse(0,0,4,2,0,0,TAU);c.fill();c.restore()}
      c.restore();
      if(stormFx>0){c.fillStyle=`rgba(200,220,255,${stormFx*.6})`;c.fillRect(0,0,W,H);c.strokeStyle=`rgba(255,255,255,${stormFx})`;c.lineWidth=6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,80+i*60);c.lineTo(W,40+i*70);c.stroke()}}
      c.fillStyle=rg(c,W/2,H/2,H*.4,W*.7,[[0,'rgba(0,0,0,0)'],[1,'rgba(5,0,10,.5)']]);c.fillRect(0,0,W,H);
      // HUD
      for(let i=0;i<Math.max(5,hearts);i++){const x=24+i*30,y=30,on=i<hearts;c.fillStyle=on?'#ff3b50':'rgba(255,255,255,.15)';c.beginPath();c.moveTo(x,y+8);c.bezierCurveTo(x-14,y-2,x-6,y-14,x,y-5);c.bezierCurveTo(x+6,y-14,x+14,y-2,x,y+8);c.fill()}
      c.fillStyle='#fff';c.font='24px "Russo One",sans-serif';c.textAlign='right';c.fillText(score,W-20,36);c.font='12px Outfit,sans-serif';c.fillStyle='#ffd6e0';c.fillText(kills+' foes',W-20,54);
      if(combo>=3){c.textAlign='right';c.fillStyle='#ffd166';c.font='18px "Russo One",sans-serif';c.fillText(combo+' COMBO',W-20,78)}
      const full=storm>=25;c.save();c.translate(CX,62);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(0,0,30,0,TAU);c.fill();c.strokeStyle=full?`rgba(150,200,255,${.6+.4*Math.sin(T*8)})`:'#5a7aa8';c.lineWidth=5;c.beginPath();c.arc(0,0,30,-Math.PI/2,-Math.PI/2+TAU*storm/25);c.stroke();
      if(full){c.globalCompositeOperation='lighter';c.drawImage(GB,-50,-50,100,100);c.globalCompositeOperation='source-over'}c.fillStyle=full?'#fff':'#9ab8e0';c.font='10px "Russo One",sans-serif';c.textAlign='center';c.fillText(full?'STORM!':'STORM',0,4);c.restore();
      if(msg){c.globalAlpha=Math.min(1,msg.d*2);c.textAlign='center';c.fillStyle='#fff';c.font='34px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.8)';c.shadowBlur=16;c.fillText(msg.t,W/2,180);c.shadowBlur=0;if(msg.s){c.font='16px Outfit,sans-serif';c.fillStyle='#ffe0e8';c.fillText(msg.s,W/2,208)}c.globalAlpha=1}
    }};
}
CRIMZO.add({id:'blade',isNew:true,ctl:{pc:[['← / A','Slash left'],['→ / D','Slash right'],['Space','Blade Storm (when full)'],['M','Sound on / off']],touch:[['Tap left side','Slash left'],['Tap right side','Slash right'],['STORM','Tap when it glows']]},
  name:'Blade Storm',cat:'Action',make:blade,blurb:'A lone samurai defends a moonlit courtyard. Time your slashes as ninjas, archers, armoured brutes and bombers attack from both sides.',
  how:'Press ← / → (or A / D, or tap the left / right side) to dash and slash the closest enemy on that side. Slashing at nothing leaves you open for a moment, so time it well! Slash arrows to knock them away. Armoured brutes take two hits, and slashing a bomber blows up everyone near him. Every kill fills the STORM meter: when it glows, press Space or tap it to wipe out every enemy. Every 30 kills gives you an extra heart.',score:'Score',
  art:()=>frame('blade',`<circle cx="230" cy="55" r="34" fill="#ffe8e8"/><path d="M0 150q80-40 160-10t160-20v80H0z" fill="#2a1438"/><rect y="160" width="320" height="40" fill="#3a2018"/>
    <g transform="translate(160 160)"><path d="M-8-42h18l10 40H-16z" fill="#1d2238"/><rect x="-10" y="-70" width="20" height="30" rx="5" fill="#2a2a36"/><rect x="-10" y="-48" width="20" height="5" fill="#c4162a"/><circle cx="1" cy="-78" r="8" fill="#e8b896"/><rect x="-7" y="-84" width="16" height="3" fill="#fff"/><path d="M8-60l60-10" stroke="#eef" stroke-width="3"/></g>
    <path d="M60 120l40 30M250 150l40-30" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="70" cy="145" r="8" fill="#141018"/><circle cx="260" cy="145" r="8" fill="#141018"/>`,'#2a1446','#0a0820')});
