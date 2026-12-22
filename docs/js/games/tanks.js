// Tank Siege: top-down tank battles in a walled arena, endless waves with a boss every 5th wave.
function tanks(api){
  const W=800,H=500,TAU=Math.PI*2,{mk,lg,rg,glow,noise}=GFX;
  const TOUCH=matchMedia('(pointer:coarse)').matches;
  // ---------- ground + decals ----------
  const GROUND=mk(W,H,(c)=>{c.fillStyle=lg(c,0,0,W,H,[[0,'#6b6a3c'],[.5,'#5d5a33'],[1,'#4c4a2c']]);c.fillRect(0,0,W,H);
    for(let i=0;i<60;i++){const x=Math.random()*W,y=Math.random()*H,r=30+Math.random()*90;c.fillStyle=rg(c,x,y,0,r,[[0,i%3?'rgba(120,140,60,.35)':'rgba(150,120,80,.35)'],[1,'rgba(0,0,0,0)']]);c.fillRect(x-r,y-r,r*2,r*2)}
    noise(c,W,H,9000,['rgba(0,0,0,.12)','rgba(255,255,220,.07)','rgba(60,80,20,.15)'],1,2.4);
    c.strokeStyle='rgba(110,150,50,.5)';c.lineWidth=1;for(let i=0;i<2500;i++){const x=Math.random()*W,y=Math.random()*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*3,y-3-Math.random()*4);c.stroke()}
    for(let i=0;i<80;i++){const x=Math.random()*W,y=Math.random()*H,r=2+Math.random()*5;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+2,y+2,r,r*.7,0,0,TAU);c.fill();c.fillStyle=lg(c,x-r,y-r,x+r,y+r,[[0,'#bdb7a2'],[1,'#6f6a5c']]);c.beginPath();c.ellipse(x,y,r,r*.7,Math.random(),0,TAU);c.fill()}
    c.strokeStyle='rgba(40,30,15,.35)';for(let i=0;i<14;i++){let x=Math.random()*W,y=Math.random()*H;c.lineWidth=1+Math.random();c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*30;y+=(Math.random()-.5)*30;c.lineTo(x,y)}c.stroke()}});
  const DEC=mk(W,H);const dc=DEC.getContext('2d');
  const STONE=mk(80,80,(c)=>{c.fillStyle='#8a8a86';c.fillRect(0,0,80,80);noise(c,80,80,500,['rgba(0,0,0,.18)','rgba(255,255,255,.12)'],1,3);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();let x=Math.random()*80,y=Math.random()*80;c.moveTo(x,y);for(let k=0;k<3;k++){x+=(Math.random()-.5)*24;y+=(Math.random()-.5)*24;c.lineTo(x,y)}c.stroke()}
    for(let i=0;i<6;i++){const x=Math.random()*80,y=Math.random()*80;c.fillStyle=rg(c,x,y,0,10,[[0,'rgba(90,130,50,.6)'],[1,'rgba(90,130,50,0)']]);c.fillRect(x-10,y-10,20,20)}});
  const CRATE=mk(40,40,(c)=>{c.fillStyle='#a8743a';c.fillRect(0,0,40,40);for(let i=0;i<4;i++){c.fillStyle=i%2?'#9a6830':'#b07a3e';c.fillRect(0,i*10,40,10);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,i*10+9,40,1)}
    noise(c,40,40,120,['rgba(0,0,0,.15)','rgba(255,220,160,.12)'],1,2);c.strokeStyle='#6a4318';c.lineWidth=5;c.strokeRect(2.5,2.5,35,35);c.beginPath();c.moveTo(4,4);c.lineTo(36,36);c.stroke();c.fillStyle='#d8d0c0';for(const [x,y] of [[5,5],[35,5],[5,35],[35,35]]){c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill()}});
  const GF=glow('rgba(255,190,90,.95)'),GS=glow('rgba(255,120,40,.8)'),GB=glow('rgba(90,190,255,.8)'),GG=glow('rgba(120,255,140,.8)');
  // ---------- arena ----------
  const CELL=40,B=20;
  const STONES=[[3,3,2,1],[15,3,2,1],[9,5,2,2],[3,8,1,2],[16,8,1,2],[6,6,1,1],[13,6,1,1],[9,9,2,1]].map(([x,y,w,h])=>({x:x*CELL,y:y*CELL,w:w*CELL,h:h*CELL,k:'stone'}));
  let blocks,crates;
  const freeCell=(x,y)=>!STONES.some(b=>x+CELL>b.x&&x<b.x+b.w&&y+CELL>b.y&&y<b.y+b.h)&&Math.hypot(x+20-400,y+20-420)>90&&(!P||Math.hypot(x+20-P.x,y+20-P.y)>70)&&y>60&&x>40&&x<W-80&&y<H-60;
  const layCrates=()=>{crates=[];let n=8+rnd(5),g=0;while(crates.length<n&&g++<300){const x=(1+rnd(18))*CELL,y=(2+rnd(9))*CELL;if(freeCell(x,y)&&!crates.some(c=>c.x==x&&c.y==y))crates.push({x,y,w:CELL,h:CELL,k:'crate',hp:2})}blocks=STONES.concat(crates)};
  const solidAt=(x,y)=>x<B||y<B||x>W-B||y>H-B||blocks.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);
  const los=(x0,y0,x1,y1)=>{const d=Math.hypot(x1-x0,y1-y0),n=d/10|0;for(let i=1;i<n;i++){const t=i/n;if(blocks.some(b=>{const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;return x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h}))return false}return true};
  const GW=W/CELL|0,GH=Math.ceil(H/CELL);let flow=null,flowT=0;
  const cellFree=(i,j)=>{if(i<0||j<0||i>=GW||j>=GH)return false;const x=i*CELL,y=j*CELL;if(x<B||y<B||x+CELL>W-B+1||y+CELL>H-B+1)return false;return!blocks.some(b=>x<b.x+b.w&&x+CELL>b.x&&y<b.y+b.h&&y+CELL>b.y)};
  const buildFlow=()=>{const D=new Array(GW*GH).fill(1e9),free=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)free[j*GW+i]=cellFree(i,j);
    const si=clamp(P.x/CELL|0,0,GW-1),sj=clamp(P.y/CELL|0,0,GH-1),q=[[si,sj]];D[sj*GW+si]=0;
    while(q.length){const [i,j]=q.shift(),d=D[j*GW+i];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GW||nj>=GH||!free[nj*GW+ni])continue;if(D[nj*GW+ni]>d+1){D[nj*GW+ni]=d+1;q.push([ni,nj])}}}
    flow={D,free}};
  const flowDir=(f)=>{if(!flow)return null;const i=clamp(f.x/CELL|0,0,GW-1),j=clamp(f.y/CELL|0,0,GH-1);let best=null,bd=flow.D[j*GW+i];
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;let d=flow.D[nj*GW+ni];if(di&&dj&&(!flow.free[j*GW+ni]||!flow.free[nj*GW+i]))continue;if(di&&dj)d+=.4;if(d<bd){bd=d;best=[ni,nj]}}
    if(!best)return null;return Math.atan2(best[1]*CELL+20-f.y,best[0]*CELL+20-f.x)};
  const push=(t)=>{const r=t.r;t.x=clamp(t.x,B+r,W-B-r);t.y=clamp(t.y,B+r,H-B-r);
    for(const b of blocks){const cx=clamp(t.x,b.x,b.x+b.w),cy=clamp(t.y,b.y,b.y+b.h),dx=t.x-cx,dy=t.y-cy,d=Math.hypot(dx,dy);if(d<r){if(d<.01){t.y=b.y-r;continue}t.x=cx+dx/d*r;t.y=cy+dy/d*r}}};
  // ---------- state ----------
  const TYPES={light:{col:'#6f7d3c',sp:95,hp:40,rl:2.1,dmg:8,val:100,s:.9,keep:220},fast:{col:'#c9a75e',sp:150,hp:28,rl:1.7,dmg:6,val:120,s:.8,keep:130},
    heavy:{col:'#5c6270',sp:55,hp:130,rl:2.8,dmg:16,val:250,s:1.15,keep:170},boss:{col:'#6a2f78',sp:45,hp:700,rl:1.4,dmg:12,val:1500,s:1.6,keep:200}};
  let P,foes,shells,fx,pick,marks,score,wave,waveT,banner,keys,mouse,stick,T,shake,overT,hitStop;
  const reset=()=>{P={x:400,y:430,a:-Math.PI/2,ta:-Math.PI/2,r:19,hp:100,max:100,rl:0,tread:0,recoil:0,flash:0,triple:0,rapid:0,shield:0,s:1,col:'#c4162a',dist:0,vx:0,vy:0};
    foes=[];shells=[];fx=[];pick=[];marks=[];score=0;wave=0;waveT=1.2;banner=null;keys={};mouse={x:400,y:200,down:false};stick=null;T=0;shake=0;overT=0;hitStop=0;
    dc.clearRect(0,0,W,H);layCrates()};
  const say=(t,sub='')=>banner={t,sub,d:2.4};
  const nextWave=()=>{wave++;api.ev?.('wave',wave);layCrates();P.hp=Math.min(P.max,P.hp+20);dc.globalCompositeOperation='destination-out';dc.fillStyle='rgba(0,0,0,.45)';dc.fillRect(0,0,W,H);dc.globalCompositeOperation='source-over';
    const list=[];if(wave%5==0){list.push('boss');for(let i=0;i<Math.floor(wave/5);i++)list.push('fast','light')}else{const n=1+wave;for(let i=0;i<n;i++){const r=Math.random();list.push(wave>=3&&r<.22?'heavy':wave>=2&&r<.5?'fast':'light')}}
    say(wave%5==0?'BOSS WAVE':'WAVE '+wave,wave==1?(TOUCH?'Drag to drive · your tank aims and fires by itself':'Arrows / WASD to drive · your tank aims and fires by itself'):list.length+' enemy tanks');
    const spots=[[60,60],[W-60,60],[400,50],[60,250],[W-60,250],[200,50],[600,50]];
    list.forEach((k,i)=>{const s=spots[(i+rnd(7))%spots.length];marks.push({x:s[0]+(Math.random()-.5)*30,y:s[1]+(Math.random()-.5)*20,k,t:1.2+i*.7})})};
  const spawn=(m)=>{const ty=TYPES[m.k],hp=Math.round(ty.hp*(m.k=='boss'?1+wave*.15:1+wave*.06));foes.push({x:m.x,y:m.y,a:Math.PI/2,ta:Math.PI/2,r:18*ty.s,hp,max:hp,rl:1+Math.random(),tread:0,recoil:0,flash:0,s:ty.s,col:ty.col,k:m.k,ty,side:Math.random()<.5?1:-1,dist:0});
    burst(m.x,m.y,'dust',1.2)};
  const burst=(x,y,kind,s=1)=>{if(kind=='dust'){for(let i=0;i<14*s;i++){const a=Math.random()*TAU,v=20+Math.random()*80*s;fx.push({k:'smoke',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.8,m:.8,r:6+Math.random()*10*s,col:'150,130,90'})}return}
    for(let i=0;i<18*s;i++){const a=Math.random()*TAU,v=60+Math.random()*240*s;fx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.3+Math.random()*.4,m:.6})}
    for(let i=0;i<8*s;i++){const a=Math.random()*TAU,v=10+Math.random()*60*s;fx.push({k:'smoke',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1+Math.random(),m:2,r:(8+Math.random()*14)*s,col:'40,36,34'})}
    for(let i=0;i<4*s;i++){const a=Math.random()*TAU,v=60+Math.random()*120*s;fx.push({k:'fire',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.35+Math.random()*.3,m:.65,r:(10+Math.random()*12)*s})}
    fx.push({k:'ring',x,y,r:5,max:40*s,l:.4,m:.4});
    const sr=18*s;dc.fillStyle=rg(dc,x,y,0,sr*1.6,[[0,'rgba(20,14,8,.55)'],[1,'rgba(20,14,8,0)']]);dc.fillRect(x-sr*2,y-sr*2,sr*4,sr*4);shake=Math.min(14,shake+4*s)};
  const fire=(t,isP)=>{const n=isP&&P.triple>0?3:t.k=='boss'?3:1,sp=isP?560:380+wave*6;
    const spr=isP?0:(Math.random()-.5)*.12;for(let i=0;i<n;i++){const a=t.ta+spr+(i-(n-1)/2)*.16,bx=t.x+Math.cos(t.ta)*34*t.s,by=t.y+Math.sin(t.ta)*34*t.s;shells.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,p:isP,dmg:isP?20:t.ty.dmg,l:2})}
    t.recoil=1;t.flash=.08;fx.push({k:'flash',x:t.x+Math.cos(t.ta)*38*t.s,y:t.y+Math.sin(t.ta)*38*t.s,a:t.ta,l:.08,m:.08,s:t.s});
    for(let i=0;i<4;i++)fx.push({k:'smoke',x:t.x+Math.cos(t.ta)*36*t.s,y:t.y+Math.sin(t.ta)*36*t.s,vx:Math.cos(t.ta)*60+(Math.random()-.5)*40,vy:Math.sin(t.ta)*60+(Math.random()-.5)*40,l:.6,m:.6,r:5+Math.random()*6,col:'200,200,190'});
    SFX.noise(.25,isP?.3:.18,900,1,200);SFX.tone(isP?110:90,.15,isP?.2:.12,'sine',40)};
  const turnTo=(cur,want,rate,dt)=>{let d=((want-cur+Math.PI*3)%TAU)-Math.PI;return cur+clamp(d,-rate*dt,rate*dt)};
  const drive=(t,dx,dy,sp,dt)=>{const L=Math.hypot(dx,dy);if(L<.1)return 0;const want=Math.atan2(dy,dx);t.a=turnTo(t.a,want,5,dt);const al=Math.cos(((want-t.a+Math.PI*3)%TAU)-Math.PI);
    const v=sp*Math.max(0,al)*Math.min(1,L);const ox=t.x,oy=t.y;t.x+=Math.cos(t.a)*v*dt;t.y+=Math.sin(t.a)*v*dt;push(t);const moved=Math.hypot(t.x-ox,t.y-oy);t.tread+=moved;t.dist+=moved;
    if(t.dist>7){t.dist=0;dc.save();dc.translate(t.x,t.y);dc.rotate(t.a);dc.fillStyle='rgba(30,24,12,.22)';for(const sd of[-1,1])dc.fillRect(-4,sd*13*t.s-4*t.s,7,8*t.s);dc.restore()}return moved/dt};
  const damage=(t,d,isP)=>{if(isP){if(P.shield>0){P.shield=Math.max(0,P.shield-2);SFX.tone(700,.08,.1,'triangle',300);return}P.hp-=d*DIFF.p(.5,1,1.45);P.hurtT=0;P.flash=.15;shake=Math.min(14,shake+5);SFX.tone(240,.1,.15,'square',120);
      if(P.hp<=0&&!overT){P.hp=0;overT=2;burst(P.x,P.y,'boom',2.2);SFX.boom(.6)}return}
    t.hp-=d;t.flash=.1;SFX.tone(600,.05,.08,'square',300);if(t.hp<=0&&!t.dead){t.dead=true;api.ev?.('kill');burst(t.x,t.y,'boom',t.k=='boss'?3:1.5);SFX.boom(t.k=='boss'?.8:.45);hitStop=.05;
      const v=Math.round(t.ty.val*(1+wave*.1));score+=v;api.add(v);fx.push({k:'txt',x:t.x,y:t.y-20,t:'+'+v,l:1,m:1});
      dc.save();dc.translate(t.x,t.y);dc.rotate(t.a);dc.globalAlpha=.75;drawHull(dc,t,'#1d1a16',true);dc.restore();
      if(Math.random()<(t.k=='boss'?1:.18))dropPick(t.x,t.y)}};
  const dropPick=(x,y)=>{const ks=['repair','repair','triple','rapid','shield'];pick.push({x,y,k:ks[rnd(ks.length)],t:0,life:14})};
  // ---------- drawing ----------
  function drawHull(c,t,over,wreck){const s=t.s,L=46*s,Wd=34*s;
    for(const sd of[-1,1]){c.fillStyle=wreck?over:'#1a1814';c.beginPath();c.roundRect(-L/2,sd*Wd/2-(sd>0?10*s:0),L,10*s,3*s);c.fill();
      if(!wreck){c.fillStyle='#3a3630';const o=(t.tread%6);for(let x=-L/2+o;x<L/2;x+=6)c.fillRect(x,sd*Wd/2-(sd>0?10*s:0)+1,2,10*s-2)}}
    c.fillStyle=wreck?over:lg(c,-L/2,-Wd/2,L/2,Wd/2,[[0,GFX.shade(t.col,.35)],[.5,t.col],[1,GFX.shade(t.col,-.45)]]);c.beginPath();c.roundRect(-L/2+3*s,-Wd/2+7*s,L-6*s,Wd-14*s,5*s);c.fill();
    if(wreck)return;
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.strokeRect(-L/2+8*s,-Wd/2+10*s,L-16*s,Wd-20*s);
    c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-L/2+4*s,-Wd/2+8*s,L-8*s,2*s);c.fillStyle='rgba(0,0,0,.3)';for(let i=0;i<4;i++)c.fillRect(-L/2+5*s+i*3*s,-6*s,1.5*s,12*s);
    c.fillStyle='rgba(255,255,255,.2)';c.fillRect(L/2-9*s,-Wd/2+9*s,5*s,Wd-18*s)}
  function drawTank(c,t){const s=t.s;
    c.save();c.translate(t.x+6,t.y+8);c.rotate(t.a);c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.roundRect(-24*s,-18*s,48*s,36*s,6*s);c.fill();c.restore();
    c.save();c.translate(t.x+6,t.y+8);c.rotate(t.ta);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,-3*s,36*s,6*s);c.restore();
    c.save();c.translate(t.x,t.y);c.rotate(t.a);drawHull(c,t);c.restore();
    c.save();c.translate(t.x,t.y);c.rotate(t.ta);const rc=t.recoil*6*s;
    c.fillStyle=lg(c,0,-3*s,0,3*s,[[0,'#9a9a92'],[.5,'#4a4a44'],[1,'#25251f']]);c.fillRect(6*s-rc,-3.2*s,30*s,6.4*s);c.fillStyle='#22221d';c.fillRect(32*s-rc,-4.4*s,7*s,8.8*s);
    c.fillStyle=rg(c,-3*s,-4*s,1,16*s,[[0,GFX.shade(t.col,.45)],[.6,t.col],[1,GFX.shade(t.col,-.5)]]);c.beginPath();c.roundRect(-12*s,-11*s,22*s,22*s,8*s);c.fill();
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke();c.fillStyle=GFX.shade(t.col,-.3);c.beginPath();c.arc(-3*s,4*s,4*s,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(-4*s,-5*s,2*s,0,TAU);c.fill();
    if(t.flash>0){c.globalAlpha=.6;c.fillStyle='#fff';c.beginPath();c.roundRect(-12*s,-11*s,22*s,22*s,8*s);c.fill();c.globalAlpha=1}
    c.restore();
    if(t!==P&&t.hp<t.max){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(t.x-20*s,t.y-30*s,40*s,4);c.fillStyle=t.hp/t.max>.4?'#6cff9a':'#ff5a4a';c.fillRect(t.x-20*s,t.y-30*s,40*s*t.hp/t.max,4)}}
  function drawBlock(c,b){const hgt=b.k=='stone'?14:11;
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(b.x+b.w,b.y-hgt);c.lineTo(b.x+b.w+12,b.y-hgt+10);c.lineTo(b.x+b.w+12,b.y+b.h+10);c.lineTo(b.x+12,b.y+b.h+10);c.lineTo(b.x,b.y+b.h);c.fill();
    if(b.k=='stone'){c.fillStyle=lg(c,0,b.y+b.h-hgt,0,b.y+b.h,[[0,'#6a6a66'],[1,'#3a3a37']]);c.fillRect(b.x,b.y+b.h-hgt,b.w,hgt);
      c.save();c.beginPath();c.rect(b.x,b.y-hgt,b.w,b.h);c.clip();c.drawImage(STONE,b.x,b.y-hgt,Math.max(80,b.w),Math.max(80,b.h));c.restore();
      c.fillStyle='rgba(255,255,255,.18)';c.fillRect(b.x,b.y-hgt,b.w,2);c.strokeStyle='rgba(0,0,0,.35)';c.strokeRect(b.x+.5,b.y-hgt+.5,b.w-1,b.h-1)}
    else{c.fillStyle='#5e3d18';c.fillRect(b.x,b.y+b.h-hgt,b.w,hgt);c.fillStyle='rgba(0,0,0,.2)';for(let i=1;i<4;i++)c.fillRect(b.x+i*10,b.y+b.h-hgt,1,hgt);c.drawImage(CRATE,b.x,b.y-hgt);
      if(b.hp<2){c.strokeStyle='rgba(30,15,5,.8)';c.lineWidth=2;c.beginPath();c.moveTo(b.x+8,b.y-hgt+6);c.lineTo(b.x+20,b.y-hgt+18);c.lineTo(b.x+16,b.y-hgt+30);c.moveTo(b.x+20,b.y-hgt+18);c.lineTo(b.x+33,b.y-hgt+14);c.stroke()}}}
  reset();
  return{w:W,h:H,hover:true,
    reset(){reset();SFX.resume()},
    step(dt){if(hitStop>0){hitStop-=dt;return}T+=dt;shake=Math.max(0,shake-dt*30);if(banner){banner.d-=dt;if(banner.d<=0)banner=null}
      if(overT){overT-=dt;for(const f of fx){f.l-=dt;f.x+=f.vx*dt||0;f.y+=f.vy*dt||0}fx=fx.filter(f=>f.l>0);if(overT<=0){overT=-1;api.end('Your tank was destroyed · wave '+wave)}return}
      // spawns and waves
      for(const m of marks){m.t-=dt;if(m.t<=0){m.done=true;spawn(m)}}marks=marks.filter(m=>!m.done);
      if(!foes.length&&!marks.length){waveT-=dt;if(waveT<=0){if(wave>0){const bon=200*wave;score+=bon;api.add(bon);fx.push({k:'txt',x:400,y:300,t:'WAVE CLEAR +'+bon,l:1.6,m:1.6,big:1})}waveT=2.5;nextWave()}}
      // player
      let mx=0,my=0;if(keys.KeyW||keys.ArrowUp)my--;if(keys.KeyS||keys.ArrowDown)my++;if(keys.KeyA||keys.ArrowLeft)mx--;if(keys.KeyD||keys.ArrowRight)mx++;
      if(stick){const dx=stick.x-stick.ox,dy=stick.y-stick.oy,L=Math.hypot(dx,dy);if(L>8){mx=dx/Math.max(L,50);my=dy/Math.max(L,50)}}
      const L=Math.hypot(mx,my);if(L>1){mx/=L;my/=L}
      drive(P,mx,my,P.rapid>0?175:150,dt);
      let aimX=mouse.x,aimY=mouse.y,auto=false;
      if(TOUCH||mouse.idle==null||mouse.idle>1.5){const tg=foes.filter(f=>los(P.x,P.y,f.x,f.y)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(tg){aimX=tg.x;aimY=tg.y;auto=true}}
      if(mouse.idle!=null)mouse.idle+=dt;
      P.ta=turnTo(P.ta,Math.atan2(aimY-P.y,aimX-P.x),auto?6:14,dt);P.rl-=dt;P.recoil=Math.max(0,P.recoil-dt*4);P.flash=Math.max(0,P.flash-dt);
      P.hurtT=(P.hurtT||0)+dt;if(P.hurtT>4&&P.hp>0)P.hp=Math.min(P.max,P.hp+4*dt);P.triple=Math.max(0,P.triple-dt);P.rapid=Math.max(0,P.rapid-dt);P.shield=Math.max(0,P.shield-dt);
      const want=(TOUCH||auto)&&!mouse.down&&!keys.Space?auto&&Math.abs(((Math.atan2(aimY-P.y,aimX-P.x)-P.ta+Math.PI*3)%TAU)-Math.PI)<.2:mouse.down||keys.Space;
      if(want&&P.rl<=0){P.rl=P.rapid>0?.22:.45;fire(P,true)}
      if(P.hp<35&&Math.random()<dt*10)fx.push({k:'smoke',x:P.x,y:P.y,vx:(Math.random()-.5)*20,vy:-30,l:1,m:1,r:6,col:'50,45,40'});
      // enemies
      flowT-=dt;if(flowT<=0){flowT=.4;buildFlow()}
      for(const f of foes){const dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy),see=los(f.x,f.y,P.x,P.y);let vx,vy;
        if(d>f.ty.keep||!see){vx=dx/d;vy=dy/d}else{vx=-dy/d*f.side;vy=dx/d*f.side;if(Math.random()<dt*.3)f.side*=-1}
        let fa=null;if(!see){fa=flowDir(f);if(fa!=null){vx=Math.cos(fa);vy=Math.sin(fa)}}
        const probe=(a)=>!solidAt(f.x+Math.cos(a)*(f.r+16),f.y+Math.sin(a)*(f.r+16));let a=Math.atan2(vy,vx);
        if(fa==null&&!probe(a)){for(const o of[.7,-.7,1.4,-1.4,2.2,-2.2])if(probe(a+o)){a+=o;break}}
        if(f.esc>0){f.esc-=dt;a=f.escA}
        const v=drive(f,Math.cos(a),Math.sin(a),f.ty.sp*(1+wave*.02),dt);if(v<5)f.stuck=(f.stuck||0)+dt;else f.stuck=0;if(f.stuck>.8){f.side*=-1;f.stuck=0;f.esc=1.1;let best=0,bs=-1;for(let k=0;k<12;k++){const aa=k/12*TAU;let free=0;for(let r=20;r<120;r+=10)if(!solidAt(f.x+Math.cos(aa)*(f.r+r),f.y+Math.sin(aa)*(f.r+r)))free++;else break;if(free>bs){bs=free;best=aa}}f.escA=best}
        f.ta=turnTo(f.ta,Math.atan2(dy,dx),1.8+wave*.05,dt);f.rl-=dt;f.recoil=Math.max(0,f.recoil-dt*4);f.flash=Math.max(0,f.flash-dt);
        if(f.rl<=0&&see&&d<520&&Math.abs(((Math.atan2(dy,dx)-f.ta+Math.PI*3)%TAU)-Math.PI)<.12){f.rl=f.ty.rl*(.8+Math.random()*.4)/(1+wave*.03);fire(f,false)}
        for(const g of foes)if(g!==f){const ex=f.x-g.x,ey=f.y-g.y,ed=Math.hypot(ex,ey),mn=f.r+g.r;if(ed<mn&&ed>0){f.x+=ex/ed*(mn-ed)/2;f.y+=ey/ed*(mn-ed)/2}}
        {const ex=f.x-P.x,ey=f.y-P.y,ed=Math.hypot(ex,ey),mn=f.r+P.r;if(ed<mn&&ed>0){f.x+=ex/ed*(mn-ed);f.y+=ey/ed*(mn-ed)}}push(f)}
      foes=foes.filter(f=>!f.dead);
      // shells
      for(const s of shells){s.l-=dt;const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.random()<.6)fx.push({k:'smoke',x:ox,y:oy,vx:0,vy:0,l:.35,m:.35,r:3,col:'220,220,210'});
        let hit=solidAt(s.x,s.y);
        if(hit){const cr=crates.find(b=>s.x>b.x-2&&s.x<b.x+b.w+2&&s.y>b.y-2&&s.y<b.y+b.h+2);if(cr){cr.hp--;if(cr.hp<=0){cr.gone=true;burst(cr.x+20,cr.y+20,'boom',.8);for(let i=0;i<10;i++){const a=Math.random()*TAU;fx.push({k:'plank',x:cr.x+20,y:cr.y+20,vx:Math.cos(a)*150,vy:Math.sin(a)*150,l:.8,m:.8,rot:Math.random()*6,vr:(Math.random()-.5)*20})}if(Math.random()<.5)dropPick(cr.x+20,cr.y+20);crates=crates.filter(c=>!c.gone);blocks=STONES.concat(crates)}}}
        if(!hit){if(s.p){for(const f of foes)if(!f.dead&&Math.hypot(f.x-s.x,f.y-s.y)<f.r+3){damage(f,s.dmg,false);hit=true;break}}else if(Math.hypot(P.x-s.x,P.y-s.y)<P.r+3){damage(P,s.dmg,true);hit=true}}
        if(hit||s.l<=0){s.dead=true;burst(s.x,s.y,'boom',.45)}}
      shells=shells.filter(s=>!s.dead);
      for(const p of pick){p.t+=dt;p.life-=dt;if(Math.hypot(p.x-P.x,p.y-P.y)<28){p.got=true;SFX.tone(520,.1,.15,'triangle',1040);
        if(p.k=='repair'){P.hp=Math.min(P.max,P.hp+35)}else if(p.k=='triple')P.triple=12;else if(p.k=='rapid')P.rapid=12;else P.shield=8;fx.push({k:'txt',x:p.x,y:p.y-16,t:{repair:'+35 HP',triple:'TRIPLE SHOT',rapid:'RAPID FIRE',shield:'SHIELD'}[p.k],l:1,m:1})}}
      pick=pick.filter(p=>!p.got&&p.life>0);
      for(const f of fx){f.l-=dt;if(f.vx!=null){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt*3;f.vy*=1-dt*3}if(f.rot!=null)f.rot+=f.vr*dt;if(f.k=='ring')f.r+=(f.max-f.r)*Math.min(1,dt*10);if(f.k=='txt')f.y-=30*dt}
      fx=fx.filter(f=>f.l>0);if(fx.length>700)fx.splice(0,fx.length-700)},
    key(k,down){keys[k]=down;if(down){SFX.resume();if(k=='KeyM')SFX.toggle()}},
    ptr(type,x,y){SFX.resume();if(TOUCH){if(type=='down')stick={ox:x,oy:y,x,y};else if(type=='move'&&stick){stick.x=x;stick.y=y}else if(type=='up')stick=null;return}
      mouse.x=x;mouse.y=y;mouse.idle=0;if(type=='down')mouse.down=true;if(type=='up')mouse.down=false},
    draw(c){c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
      c.drawImage(GROUND,0,0);c.drawImage(DEC,0,0);
      // arena wall
      c.fillStyle=lg(c,0,0,0,B,[[0,'#3a3a36'],[1,'#77776f']]);c.fillRect(0,0,W,B);c.fillStyle=lg(c,0,H-B,0,H,[[0,'#55554e'],[1,'#2a2a27']]);c.fillRect(0,H-B,W,B);c.fillStyle='#55554e';c.fillRect(0,0,B,H);c.fillRect(W-B,0,B,H);
      c.fillStyle='rgba(0,0,0,.3)';c.fillRect(B,B,W-B*2,8);c.fillRect(B,B,8,H-B*2);
      c.fillStyle='rgba(255,255,255,.08)';for(let x=0;x<W;x+=40){c.fillRect(x,0,1,B);c.fillRect(x,H-B,1,B)}
      // spawn markers
      for(const m of marks){const p=(T*3)%1;c.strokeStyle=`rgba(255,60,60,${.9-p*.7})`;c.lineWidth=3;c.beginPath();c.arc(m.x,m.y,12+p*22,0,TAU);c.stroke();c.fillStyle='rgba(255,60,60,.5)';c.beginPath();c.arc(m.x,m.y,6,0,TAU);c.fill()}
      // pickups
      for(const p of pick){const bob=Math.sin(p.t*4)*3,col={repair:'#5aff9a',triple:'#ff8a3c',rapid:'#ffd166',shield:'#5ab8ff'}[p.k],g={repair:GG,triple:GS,rapid:GF,shield:GB}[p.k];
        if(p.life<3&&Math.floor(p.t*8)%2)continue;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(p.x+4,p.y+12,13,5,0,0,TAU);c.fill();
        c.globalCompositeOperation='lighter';c.drawImage(g,p.x-30,p.y-30+bob,60,60);c.globalCompositeOperation='source-over';
        c.fillStyle=lg(c,0,p.y-14+bob,0,p.y+14+bob,[[0,'#fff'],[.35,col],[1,'#222']]);c.beginPath();c.roundRect(p.x-14,p.y-14+bob,28,28,8);c.fill();c.fillStyle='#111';c.font='15px "Russo One",sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText({repair:'+',triple:'3',rapid:'»',shield:'◆'}[p.k],p.x,p.y+bob+1)}
      // tanks + blocks sorted by y for depth
      const ents=[...blocks.map(b=>({y:b.y+b.h,d:()=>drawBlock(c,b)})),...foes.map(f=>({y:f.y+10,d:()=>drawTank(c,f)}))];if(P.hp>0)ents.push({y:P.y+10,d:()=>{drawTank(c,P);if(P.shield>0){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(90,190,255,${.5+.3*Math.sin(T*10)})`;c.lineWidth=3;c.beginPath();c.arc(P.x,P.y,32,0,TAU);c.stroke();c.drawImage(GB,P.x-44,P.y-44,88,88);c.restore()}}});
      ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
      // shells
      for(const s of shells){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(s.x+5,s.y+7,3,0,TAU);c.fill();c.globalCompositeOperation='lighter';c.drawImage(s.p?GF:GS,s.x-10,s.y-10,20,20);c.globalCompositeOperation='source-over';c.fillStyle='#fff6d8';c.beginPath();c.arc(s.x,s.y,3,0,TAU);c.fill()}
      // effects
      for(const f of fx){const a=f.l/f.m;if(f.k=='smoke'){c.fillStyle=`rgba(${f.col},${a*.4})`;c.beginPath();c.arc(f.x,f.y,f.r*(1.8-a*.8),0,TAU);c.fill()}
        else if(f.k=='plank'){c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.fillStyle=`rgba(150,100,50,${a})`;c.fillRect(-6,-2,12,4);c.restore()}}
      c.globalCompositeOperation='lighter';
      for(const f of fx){const a=f.l/f.m;if(f.k=='spark'){c.fillStyle=`rgba(255,${180+a*60|0},90,${a})`;c.fillRect(f.x-1.5,f.y-1.5,3,3)}else if(f.k=='fire'){c.globalAlpha=a;c.drawImage(GS,f.x-f.r,f.y-f.r,f.r*2,f.r*2);c.globalAlpha=1}
        else if(f.k=='ring'){c.strokeStyle=`rgba(255,200,140,${a})`;c.lineWidth=3;c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.stroke()}
        else if(f.k=='flash'){c.save();c.translate(f.x,f.y);c.rotate(f.a);c.drawImage(GF,-10*f.s,-14*f.s,40*f.s,28*f.s);c.fillStyle='#fffbe0';c.beginPath();c.moveTo(0,-5*f.s);c.lineTo(22*f.s,0);c.lineTo(0,5*f.s);c.fill();c.restore()}}
      c.globalCompositeOperation='source-over';
      for(const f of fx)if(f.k=='txt'){c.globalAlpha=Math.min(1,f.l*2);c.fillStyle=f.big?'#ffd166':'#fff';c.font=(f.big?26:15)+'px "Russo One",sans-serif';c.textAlign='center';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=4;c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y);c.globalAlpha=1}
      if(stick){c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(stick.ox,stick.oy,46,0,TAU);c.stroke();const dx=stick.x-stick.ox,dy=stick.y-stick.oy,L=Math.min(46,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);c.fillStyle='#fff';c.beginPath();c.arc(stick.ox+Math.cos(a)*L,stick.oy+Math.sin(a)*L,20,0,TAU);c.fill();c.globalAlpha=1}
      if(!TOUCH&&P.hp>0){c.strokeStyle='rgba(255,80,80,.9)';c.lineWidth=2;c.beginPath();c.arc(mouse.x,mouse.y,10,0,TAU);c.moveTo(mouse.x-16,mouse.y);c.lineTo(mouse.x-6,mouse.y);c.moveTo(mouse.x+6,mouse.y);c.lineTo(mouse.x+16,mouse.y);c.moveTo(mouse.x,mouse.y-16);c.lineTo(mouse.x,mouse.y-6);c.moveTo(mouse.x,mouse.y+6);c.lineTo(mouse.x,mouse.y+16);c.stroke()}
      c.restore();
      c.fillStyle=rg(c,W/2,H/2,H*.4,W*.7,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);c.fillRect(0,0,W,H);
      // HUD
      c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(28,28,230,52,12);c.fill();c.fillStyle='#fff';c.font='13px "Russo One",sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillText('ARMOR',42,48);
      c.fillStyle='rgba(255,255,255,.15)';c.fillRect(42,56,200,12);c.fillStyle=P.hp>40?lg(c,42,0,242,0,[[0,'#3ad46a'],[1,'#9aff7a']]):'#ff4a3a';c.fillRect(42,56,200*P.hp/P.max,12);
      let bx=270;for(const [k,v,col] of [['TRIPLE',P.triple,'#ff8a3c'],['RAPID',P.rapid,'#ffd166'],['SHIELD',P.shield,'#5ab8ff']])if(v>0){c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(bx,34,88,40,10);c.fill();c.fillStyle=col;c.font='12px "Russo One",sans-serif';c.fillText(k,bx+10,52);c.fillRect(bx+10,60,68*v/12,5);bx+=96}
      c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(W-200,28,172,52,12);c.fill();c.fillStyle='#fff';c.textAlign='right';c.font='20px "Russo One",sans-serif';c.fillText(score,W-42,52);c.font='12px Outfit,sans-serif';c.fillStyle='#ffd6da';c.fillText('WAVE '+Math.max(1,wave)+' · '+(foes.length+marks.length)+' tanks left',W-42,71);
      const boss=foes.find(f=>f.k=='boss');if(boss){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(200,H-46,400,12);c.fillStyle=lg(c,200,0,600,0,[[0,'#a24bff'],[1,'#ff3b6b']]);c.fillRect(200,H-46,400*boss.hp/boss.max,12);c.fillStyle='#fff';c.textAlign='center';c.font='12px "Russo One",sans-serif';c.fillText('IRON GOLIATH',W/2,H-52)}
      if(banner){const a=Math.min(1,banner.d*2,(2.4-banner.d)*4);c.globalAlpha=a;c.textAlign='center';c.fillStyle=banner.t=='BOSS WAVE'?'#ff5466':'#fff';c.font='44px "Russo One",sans-serif';c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=14;c.fillText(banner.t,W/2,H*.42);c.font='17px Outfit,sans-serif';c.fillStyle='#ffe6c8';c.fillText(banner.sub,W/2,H*.42+32);c.shadowBlur=0;c.globalAlpha=1}
    }};
}
CRIMZO.add({id:'tanks',isNew:true,ctl:{pc:[['Arrows / W A S D','Drive'],['Auto','Your tank aims and fires by itself'],['Mouse + click','Optional: aim and fire yourself'],['M','Sound on / off']],touch:[['Drag anywhere','Drive'],['Auto','Your tank aims and fires by itself']]},
  name:'Tank Siege',cat:'Action',make:tanks,blurb:'Command a red battle tank in a walled arena. Smash crates, grab power-ups and survive endless waves of enemy armour.',
  how:'Drive with the arrow keys or W A S D (on a phone, drag anywhere). Your tank aims and fires at the closest enemy by itself, so just focus on driving! If you want, aim with the mouse and click to fire yourself. Stone walls block shells, wooden crates break and may drop power-ups: + repairs your armour, 3 gives a triple shot, » gives rapid fire and ◆ gives a shield. Every 5th wave the Iron Goliath attacks.',score:'Score',
  art:()=>frame('tanks',`<rect width="320" height="200" fill="#5d5a33"/><rect x="40" y="40" width="70" height="30" fill="#8a8a86"/><rect x="220" y="120" width="40" height="40" fill="#a8743a" stroke="#6a4318" stroke-width="4"/>
    <g transform="translate(160 120) rotate(-20)"><rect x="-26" y="-20" width="52" height="10" rx="3" fill="#1a1814"/><rect x="-26" y="10" width="52" height="10" rx="3" fill="#1a1814"/><rect x="-22" y="-12" width="44" height="24" rx="5" fill="#c4162a"/><rect x="4" y="-3" width="40" height="6" fill="#444"/><rect x="-12" y="-11" width="22" height="22" rx="8" fill="#e11d2e"/></g>
    <circle cx="250" cy="60" r="18" fill="#ffb03a" opacity=".8"/><circle cx="250" cy="60" r="8" fill="#fff6d8"/>`,'#6b6a3c','#2a2914')});
