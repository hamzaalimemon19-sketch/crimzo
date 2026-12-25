function range(api){
  const W=960,H=540,TAU=Math.PI*2,F0=560,TCH=matchMedia('(pointer:coarse)').matches,{lg}=GFX;
  const MODES=[
    {k:'grid',name:'GRIDSHOT',icon:'🎯',col:'#3fe0ef',pts:10,d:'3 balls on the wall. Hit one, a new one appears.'},
    {k:'moving',name:'MOVING',icon:'⚡',col:'#ffd34a',pts:15,d:'Balls fly around and change direction.'},
    {k:'long',name:'LONG RANGE',icon:'🔭',col:'#6cff9a',pts:25,d:'Tiny balls far away. Zoom in with the scope.'},
    {k:'walk',name:'ON THE MOVE',icon:'🏃',col:'#ff6b7a',pts:15,d:'You strafe while balls pop up and hide.'},
    {k:'spider',name:'SPIDERSHOT',icon:'🕷️',col:'#c08bff',pts:12,d:'Middle ball, then one around it. Repeat!',nw:1},
    {k:'micro',name:'MICROSHOT',icon:'🔬',col:'#7af0f8',pts:18,d:'Gridshot with tiny balls. Be precise.',nw:1},
    {k:'six',name:'SIXSHOT',icon:'🎲',col:'#ffa24a',pts:8,d:'6 balls at once. Clear them fast.',nw:1},
    {k:'reflex',name:'REFLEX',icon:'⏱️',col:'#ff4f9a',pts:20,d:'A ball flashes up. Hit it before it goes!',nw:1},
    {k:'track',name:'TRACKING',icon:'🧲',col:'#4ab4ff',pts:2,d:'HOLD fire and keep the crosshair on the ball.',nw:1},
    {k:'line',name:'STRAFE LINE',icon:'↔️',col:'#9aff5a',pts:15,d:'A ball dodges left and right at head height.',nw:1},
    {k:'flick',name:'FLICK',icon:'💨',col:'#ff7a5a',pts:20,d:'Balls appear far to the side. Turn fast!',nw:1}];
  const ROOM_A={x0:-10,x1:10,y1:8,z0:-3,z1:18,ts:1,ledge:1},ROOM_L={x0:-7,x1:7,y1:7,z0:-3,z1:72,ts:1.5};
  const XN=['PLUS','CROSS','DOT','CIRCLE','PLUS + DOT','T','CIRCLE + DOT'],XC=['#ffffff','#7dffb0','#3fe0ef','#ff3b4e','#ffd34a','#ff6bd5'];
  let state='menu',mode=0,sel=0,cam,f=F0,zoom=1,scoped=0,targets=[],shards=[],score=0,shots=0,hits=0,timeT=60,kick=0,flash=0,msg=null,T=0,spawnT=0,endT=0,
    locked=false,lockOK=false,drag=null,lastM=null,sens=+store.get('range-sens',1)||1,sensT=0,streak=0,cells=[],holding=false,trackT=0,spiderC=0,flickS=1,sDrag=false,
    xh=clamp(+store.get('range-xh',0)||0,0,6),xc=clamp(+store.get('range-xc',0)||0,0,5),xhT=0;
  const keys={};
  const VIG=GFX.mk(240,135,c=>{c.fillStyle=GFX.rg(c,120,67,60,155,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.32)']]);c.fillRect(0,0,240,135)});
  const best=m=>+store.get('range-best-'+m,0)||0,rnd=(a,b)=>a+Math.random()*(b-a),K=()=>MODES[mode].k,R=()=>K()=='long'?ROOM_L:ROOM_A,DZ=()=>DIFF.p(1.15,1,.86);
  // ---------- 3D ----------
  // ---------- 3D ----------
  let cY,sY,cP,sP;
  const prep=()=>{cY=Math.cos(cam.yaw);sY=Math.sin(cam.yaw);cP=Math.cos(cam.pitch);sP=Math.sin(cam.pitch)};
  const tc=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,x1=dx*cY-dz*sY,z1=dx*sY+dz*cY;return[x1,dy*cP-z1*sP,dy*sP+z1*cP]};
  const pr=q=>[W/2+q[0]*f/q[2],H/2-q[1]*f/q[2]];
  const NZ=.05;
  const poly=(c,pts)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>NZ,bi=b[2]>NZ;if(ai)o.push(a);if(ai!=bi){const t=(NZ-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NZ])}}
    if(o.length<3)return;let p=pr(o[0]);c.moveTo(p[0],p[1]);for(let i=1;i<o.length;i++){p=pr(o[i]);c.lineTo(p[0],p[1])}c.closePath()};
  const face=(c,o,u,v,nu,nv,ts,c1,c2)=>{const P=(a,b)=>tc(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b);
    c.beginPath();poly(c,[P(0,0),P(nu,0),P(nu,nv),P(0,nv)]);c.fillStyle=c1;c.fill();
    const iu=Math.ceil(nu/ts-1e-6),iv=Math.ceil(nv/ts-1e-6),G=[];for(let j=0;j<=iv;j++){const row=[];for(let i=0;i<=iu;i++)row.push(P(Math.min(nu,i*ts),Math.min(nv,j*ts)));G.push(row)}
    c.beginPath();for(let j=0;j<iv;j++)for(let i=j&1;i<iu;i+=2)poly(c,[G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]]);c.fillStyle=c2;c.fill()};
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const drawRoom=c=>{const r=R(),w=r.x1-r.x0,d=r.z1-r.z0;
    face(c,[r.x0,0,r.z0],X,Z,w,d,r.ts,'#d9d5cb','#c8c4b9');
    face(c,[r.x0,r.y1,r.z0],X,Z,w,d,r.ts,'#8d8e92','#7f8084');
    face(c,[r.x0,0,r.z1],X,Y,w,r.y1,r.ts,'#6d6f73','#606266');
    face(c,[r.x0,0,r.z0],X,Y,w,r.y1,r.ts,'#6d6f73','#606266');
    face(c,[r.x0,0,r.z0],Z,Y,d,r.y1,r.ts,'#76787c','#696b6f');
    face(c,[r.x1,0,r.z0],Z,Y,d,r.y1,r.ts,'#7a7c80','#6d6f73');
    if(r.ledge){// a long step along the back wall and two blocks, like a training room
      face(c,[r.x0,0,15.5],X,Y,w,1.4,1,'#76787c','#696b6f');face(c,[r.x0,1.4,15.5],X,Z,w,2.5,1,'#9c9da0','#8f9093');
      for(const [a,b,h] of [[4,7,2],[7.3,9.6,1.6]]){if(cam.x<a)face(c,[a,1.4,16.2],Z,Y,1.8,h,1,'#686a6e','#5c5e62');face(c,[a,1.4+h,16.2],X,Z,b-a,1.8,1,'#a2a3a6','#95969a');face(c,[a,1.4,16.2],X,Y,b-a,h,1,'#7c7e82','#6f7175')}}
    else for(let z=10;z<r.z1;z+=10){c.beginPath();poly(c,[tc(r.x0,.01,z),tc(r.x1,.01,z),tc(r.x1,.01,z+.25),tc(r.x0,.01,z+.25)]);c.fillStyle=z%50?'rgba(225,29,46,.55)':'#e11d2e';c.fill()}};
  const drawBall=(c,t)=>{const q=tc(t.x,t.y,t.z);if(q[2]<.2)return;const p=pr(q),r=t.r*t.s*f/q[2];if(r<.4||p[0]<-r||p[0]>W+r||p[1]<-r||p[1]>H+r)return;
    const g=c.createRadialGradient(p[0]-r*.35,p[1]-r*.42,r*.04,p[0],p[1],r);g.addColorStop(0,'#d6fdff');g.addColorStop(.3,'#5ae6f2');g.addColorStop(.85,'#1eb4c6');g.addColorStop(1,'#138c9c');
    c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.fill();
    if(t.life!=null&&t.max){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=Math.max(1.5,r*.12);c.beginPath();c.arc(p[0],p[1],r+Math.max(3,r*.25),-Math.PI/2,-Math.PI/2+TAU*Math.max(0,t.life/t.max));c.stroke()}};
  const drawShadow=(c,t)=>{const k=clamp(1-t.y/9,.15,1)*.28*t.s;c.beginPath();const pts=[];for(let i=0;i<12;i++){const a=i/12*TAU;pts.push(tc(t.x+Math.cos(a)*t.r*1.1,.01,t.z+Math.sin(a)*t.r*1.1))}poly(c,pts);c.fillStyle=`rgba(20,22,26,${k})`;c.fill()};
  const drawShard=(c,s)=>{const q=tc(s.x,s.y,s.z);if(q[2]<.2)return;const p=pr(q),r=s.sz*f/q[2];if(r<.6)return;c.save();c.globalAlpha=Math.min(1,(s.l-s.t)*3);c.translate(p[0],p[1]);c.rotate(s.a);c.scale(1,Math.max(.15,Math.abs(Math.cos(s.b))));
    c.fillStyle=s.col;c.beginPath();c.arc(0,0,r,0,1.9);c.arc(0,0,r*.4,1.9,0,true);c.closePath();c.fill();c.fillStyle='rgba(220,255,255,.55)';c.beginPath();c.arc(0,0,r,.2,.9);c.arc(0,0,r*.8,.9,.2,true);c.fill();c.restore()};
  // ---------- game ----------
  const say=(s,col='#fff',t=1.4)=>{msg={s,col,t}};
  const ball=(x,y,z,r,extra)=>Object.assign({x,y,z,r,s:0},extra||{});
  const gridSpawn=r=>{const free=[];for(let k=0;k<20;k++)if(!targets.some(t=>t.cell==k)&&!cells.includes(k))free.push(k);const k=free[Math.floor(Math.random()*free.length)];cells=[k];
    targets.push(ball(-3.2+Math.floor(k/4)*1.6,1.9+(k%4)*1.2,13,r*DZ(),{cell:k}))};
  const moveSpawn=()=>{const sp=rnd(3,5)*DIFF.p(.7,1,1.3),a=Math.random()*TAU;targets.push(ball(rnd(-6,6),rnd(1.5,6),rnd(9,14),.42*DZ(),{vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,vz:rnd(-1,1),turn:rnd(.6,1.6)}))};
  const longSpawn=()=>{targets.push(ball(rnd(-5.5,5.5),rnd(.8,5.5),rnd(28,66),.38*DIFF.p(1.2,1,.85),{life:5,max:5}))};
  const popSpawn=()=>{const lf=rnd(1.8,2.6)*DIFF.p(1.3,1,.8);const t=ball(rnd(-6,6)+cam.x*.3,rnd(1.4,5.5),rnd(9,14),.44*DZ(),{life:lf,max:lf,bob:Math.random()<.4?rnd(1,2):0,ph:Math.random()*6});t.y0=t.y;targets.push(t)};
  const spiderSpawn=()=>{spiderC^=1;if(spiderC)targets.push(ball(0,3.6,13,.42*DZ()));else{const a=Math.random()*TAU,d=rnd(1.8,3.4);targets.push(ball(Math.cos(a)*d,clamp(3.6+Math.sin(a)*d*.75,1.2,6.6),13,.42*DZ()))}};
  const reflexSpawn=()=>{const lf=rnd(.8,1.1)*DIFF.p(1.4,1,.75);targets.push(ball(rnd(-5,5),rnd(1.5,6),rnd(10,14),.42*DZ(),{life:lf,max:lf}))};
  const trackSpawn=()=>targets.push(ball(0,3.5,12,.55*DZ(),{tr:1,ph:Math.random()*9}));
  const lineSpawn=()=>{const sp=rnd(4,6.5)*DIFF.p(.7,1,1.25);targets.push(ball(rnd(-5,5),1.85,12,.42*DZ(),{vx:Math.random()<.5?sp:-sp,turn:rnd(.4,1.1)}))};
  const flickSpawn=()=>{flickS*=-1;const a=flickS*rnd(.55,1.1),d=rnd(7,10);targets.push(ball(Math.sin(a)*d,rnd(1.4,5),Math.cos(a)*d,.45*DZ(),{life:3,max:3}))};
  const respawn=()=>{const k=K();if(k=='grid')gridSpawn(.45);else if(k=='micro')gridSpawn(.2);else if(k=='six')gridSpawn(.36);else if(k=='moving')moveSpawn();
    else if(k=='long'&&targets.length<2)spawnT=Math.min(spawnT,.35);else if(k=='spider')spiderSpawn();else if(k=='reflex')spawnT=rnd(.25,.5);else if(k=='line')lineSpawn();else if(k=='flick')flickSpawn()};
  const newMode=m=>{mode=m;state='play';score=0;shots=0;hits=0;streak=0;timeT=60;targets=[];shards=[];cells=[];scoped=0;zoom=1;f=F0;kick=0;flash=0;spawnT=.5;holding=false;trackT=0;spiderC=0;
    cam={x:0,y:1.7,z:0,yaw:0,pitch:K()=='long'?.04:.06};const k=K();
    if(k=='grid')for(let i=0;i<3;i++)gridSpawn(.45);else if(k=='micro')for(let i=0;i<3;i++)gridSpawn(.2);else if(k=='six')for(let i=0;i<6;i++)gridSpawn(.36);
    else if(k=='moving')for(let i=0;i<3;i++)moveSpawn();else if(k=='long'){longSpawn();longSpawn()}else if(k=='spider')spiderSpawn();else if(k=='track')trackSpawn();else if(k=='line')lineSpawn();else if(k=='flick')flickSpawn();
    say(k=='track'?(TCH?'HOLD 🔫 ON THE BALL':'HOLD THE MOUSE ON THE BALL'):TCH?'DRAG TO LOOK · TAP TO SHOOT':'GO!',MODES[m].col,1.8);requestLock()};
  const requestLock=()=>{if(TCH)return;const cv=document.getElementById('cv');try{const p=cv?.requestPointerLock?.();p?.catch?.(()=>{})}catch(_){}};
  const dir=()=>[Math.sin(cam.yaw)*Math.cos(cam.pitch),Math.sin(cam.pitch),Math.cos(cam.yaw)*Math.cos(cam.pitch)];
  const shatter=t=>{for(let i=0;i<14;i++){const a=Math.random()*TAU,b=Math.random()*Math.PI-Math.PI/2,sp=rnd(2,5);
      shards.push({x:t.x,y:t.y,z:t.z,vx:Math.cos(a)*Math.cos(b)*sp,vy:Math.sin(b)*sp+2.5,vz:Math.sin(a)*Math.cos(b)*sp-1,a:Math.random()*TAU,va:rnd(-9,9),b:0,vb:rnd(-8,8),sz:t.r*rnd(.5,.85),t:0,l:rnd(.7,1.1),col:['#3fe0ef','#5ae6f2','#2cc8da','#7af0f8'][i%4]})}};
  const paused=()=>!TCH&&lockOK&&!locked&&state=='play';
  const rayHit=()=>{const d=dir();let bt=null,bd=1e9;
    for(const t of targets){if(t.s<.5)continue;const ox=t.x-cam.x,oy=t.y-cam.y,oz=t.z-cam.z,tca=ox*d[0]+oy*d[1]+oz*d[2];if(tca<0)continue;const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=t.r*t.s;if(d2<rr*rr&&tca<bd){bd=tca;bt=t}}return bt};
  const fire=()=>{if(state!='play'||paused())return;if(K()=='track'){holding=true;return}shots++;kick=1;flash=.05;
    SFX.noise(.14,.38,2600,.7,300);SFX.tone(105,.12,.22,'sine',40);
    const bt=rayHit();
    if(bt){hits++;streak++;const pts=MODES[mode].pts+(streak>=5?5:0);score+=pts;api.add(pts);api.ev?.('hit');if(streak%10==0){say(streak+' IN A ROW!','#ffd34a',1);api.ev?.('streak',streak)}
      shatter(bt);targets=targets.filter(t=>t!=bt);SFX.tone(1250,.07,.12,'triangle',1900);SFX.noise(.18,.16,4200,.8,1200);respawn()}
    else streak=0};
  const finish=()=>{state='done';endT=2;holding=false;targets.forEach(shatter);targets=[];const acc=shots?Math.round(hits/shots*100):0;if(score>best(mode))store.set('range-best-'+mode,score);if(shots>=10)api.ev?.('acc',acc);
    try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}SFX.tone(880,.15,.12,'triangle');setTimeout(()=>SFX.tone(1320,.25,.12,'triangle'),150)};
  const look=(dx,dy)=>{const k=.0022*sens/zoom;cam.yaw=clamp(cam.yaw+dx*k,-1.45,1.45);cam.pitch=clamp(cam.pitch-dy*k,-1.2,1.2)};
  const step=dt=>{T+=dt;if(msg){msg.t-=dt;if(msg.t<=0)msg=null}sensT=Math.max(0,sensT-dt);xhT=Math.max(0,xhT-dt);
    for(const s of shards){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.vy-=11*dt;if(s.y<.05){s.y=.05;s.vy*=-.3;s.vx*=.6;s.vz*=.6}s.a+=s.va*dt;s.b+=s.vb*dt}shards=shards.filter(s=>s.t<s.l);
    kick=Math.max(0,kick-dt*9);flash=Math.max(0,flash-dt);const k=K();
    const wz=k=='long'&&scoped&&state=='play'?4:1;zoom+=(wz-zoom)*Math.min(1,dt*14);f=F0*zoom;
    if(state=='menu'){cam.yaw=Math.sin(T*.25)*.18;for(const t of targets){t.s=Math.min(1,t.s+dt*4);t.y=t.y0+Math.sin(T*1.4+t.x)*.25}return}
    if(state=='done'){endT-=dt;if(endT<=0&&endT>-50){endT=-99;const acc=shots?Math.round(hits/shots*100):0;api.end(`${MODES[mode].name}: ${hits} hits · ${acc}% accuracy · ${score} points`)}return}
    if(paused())return;
    timeT-=dt;if(timeT<=0){timeT=0;return finish()}
    for(const t of targets)if(!(t.life!=null&&t.life<=0))t.s=Math.min(1,t.s+dt*8);
    if(k=='moving')for(const t of targets){t.turn-=dt;if(t.turn<0){t.turn=rnd(.5,1.5);const sp=Math.hypot(t.vx,t.vy)||4,a=Math.random()*TAU;t.vx=Math.cos(a)*sp;t.vy=Math.sin(a)*sp*.6;t.vz=rnd(-1,1)}
      t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;if(t.x<-7||t.x>7)t.vx*=-1;if(t.y<1.2||t.y>6.5)t.vy*=-1;if(t.z<8||t.z>15)t.vz*=-1;t.x=clamp(t.x,-7,7);t.y=clamp(t.y,1.2,6.5);t.z=clamp(t.z,8,15)}
    if(k=='line')for(const t of targets){t.x+=t.vx*dt;t.turn-=dt;if(t.turn<0||Math.abs(t.x)>7){t.vx*=-1;t.turn=rnd(.35,1.1);t.x=clamp(t.x,-7,7)}}
    if(k=='track')for(const t of targets){t.ph+=dt*DIFF.p(.7,1,1.3);t.x=Math.sin(t.ph*.9)*4.5+Math.sin(t.ph*2.3)*1.2;t.y=3.5+Math.sin(t.ph*1.3+1)*1.7}
    if(k=='track'&&holding){trackT-=dt;while(trackT<=0){trackT+=.1;shots++;kick=Math.max(kick,.35);flash=.03;if(rayHit()){hits++;score+=2;api.add(2);api.ev?.('hit');SFX.tone(1500,.03,.05,'triangle')}else SFX.noise(.03,.08,2400)}}
    if(k=='long'||k=='reflex'||k=='flick'){let gone=0;for(const t of targets){t.life-=dt;if(t.life<=0){t.gone=1;gone++;streak=0}}targets=targets.filter(t=>!t.gone);
      if(gone&&k=='flick')flickSpawn();if(gone&&k=='reflex')spawnT=rnd(.25,.5);
      if(k=='long'){spawnT-=dt;if(targets.length<2&&spawnT<=0){longSpawn();spawnT=rnd(.5,1.2)}}
      if(k=='reflex'&&!targets.length){spawnT-=dt;if(spawnT<=0)reflexSpawn()}}
    if(k=='walk'){cam.x=Math.sin(T*.9)*4.5;cam.y=1.7+Math.abs(Math.sin(T*5.5))*.06;
      for(const t of targets){t.life-=dt;if(t.bob)t.y=t.y0+Math.sin(T*t.bob*2+t.ph)*.8;if(t.life<=0){t.s-=dt*10;if(t.s<=0){t.gone=1;streak=0}}}targets=targets.filter(t=>!t.gone);
      spawnT-=dt;if(spawnT<=0&&targets.length<3){popSpawn();spawnT=rnd(.35,.8)*DIFF.p(1.3,1,.8)}}
    const ks=1.6*dt/zoom;if(keys.ArrowLeft)cam.yaw-=ks;if(keys.ArrowRight)cam.yaw+=ks;if(keys.ArrowUp)cam.pitch+=ks;if(keys.ArrowDown)cam.pitch-=ks;cam.yaw=clamp(cam.yaw,-1.45,1.45);cam.pitch=clamp(cam.pitch,-1.2,1.2)};
  // ---------- the pistol in your hands ----------
  const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const drawGun=c=>{const k=kick,bob=K()=='walk'?Math.sin(T*11)*3:0;c.save();c.translate(628+k*6,318-k*16+bob);c.rotate(-k*.12);c.scale(1.4,1.4);
    const skin=(x0,y0,x1,y1)=>lg(c,x0,y0,x1,y1,[[0,'#e2ad89'],[.5,'#c88a68'],[1,'#985c42']]);
    const Q=(pts,col)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=col;c.fill()};
    const fing=(pts,r,nail)=>{c.lineJoin='round';c.lineCap='round';const P=()=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))};
      P();c.strokeStyle='#7e4630';c.lineWidth=r*2+2.2;c.stroke();P();c.strokeStyle=skin(0,pts[0][1]-r,0,pts[0][1]+r);c.lineWidth=r*2;c.stroke();
      c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]-r*.45):c.moveTo(p[0],p[1]-r*.45));c.strokeStyle='rgba(255,228,205,.3)';c.lineWidth=r*.55;c.stroke();
      for(let i=1;i<pts.length-1;i++){c.strokeStyle='rgba(110,55,35,.45)';c.lineWidth=1.2;c.beginPath();c.arc(pts[i][0],pts[i][1],r*.75,-.9,.9);c.stroke()}
      if(nail){const p=pts[pts.length-1],q=pts[pts.length-2],a=Math.atan2(p[1]-q[1],p[0]-q[0]);c.save();c.translate(p[0]-Math.cos(a)*r*.2,p[1]-Math.sin(a)*r*.2-r*.25);c.rotate(a);c.fillStyle='#f0cdb6';c.beginPath();c.ellipse(0,0,r*.7,r*.5,0,0,TAU);c.fill();c.restore()}};
    const RTL=[0,0],RTR=[46,0],RBL=[0,52],FTL=[-46,-38],FTR=[-16,-38],FBL=[-46,-4],FBR=[-16,-4];
    // forearm and the support hand behind the grip
    c.fillStyle=skin(60,90,140,170);c.beginPath();c.moveTo(66,92);c.quadraticCurveTo(110,112,150,170);c.lineTo(70,170);c.closePath();c.fill();
    c.fillStyle=skin(-70,110,10,170);c.beginPath();c.moveTo(-64,170);c.quadraticCurveTo(-58,124,-24,112);c.quadraticCurveTo(4,106,14,124);c.lineTo(18,170);c.closePath();c.fill();
    // frame under the slide, rail and trigger guard
    Q([RBL,[0,70],[-40,24],FBL],'#141518');Q([[0,52],[42,52],[42,64],[0,70]],'#121316');
    c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;for(let i=1;i<6;i++){const a=L(RBL,FBL,.45+i*.08),b=L([0,70],[-40,24],.45+i*.08);c.beginPath();c.moveTo(a[0],a[1]+3);c.lineTo(b[0],b[1]-2);c.stroke()}
    c.strokeStyle='#17181b';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-4,62);c.quadraticCurveTo(-28,94,4,106);c.stroke();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();c.moveTo(-6,64);c.quadraticCurveTo(-27,92,2,103);c.stroke();
    c.fillStyle='#0c0c0e';c.fillRect(-6,70,4,16);
    // grip with texture, beavertail and magazine release
    c.fillStyle=lg(c,0,0,52,0,[[0,'#202126'],[.6,'#17181c'],[1,'#0f1013']]);c.beginPath();c.moveTo(2,62);c.lineTo(44,58);c.lineTo(58,180);c.lineTo(12,186);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.06)';for(let y=84;y<170;y+=6)for(let x=10+(y-60)*.07;x<46+(y-60)*.07;x+=6)c.fillRect(x,y,2,2);
    c.fillStyle='#1d1e22';c.beginPath();c.moveTo(36,56);c.quadraticCurveTo(58,58,56,72);c.lineTo(42,66);c.closePath();c.fill();c.fillStyle='#2a2b30';c.fillRect(3,72,6,10);
    // slide: left side, top, rear
    c.fillStyle=lg(c,-46,0,0,0,[[0,'#16171b'],[1,'#2c2e33']]);c.beginPath();c.moveTo(...RTL);c.lineTo(...FTL);c.lineTo(...FBL);c.lineTo(...RBL);c.closePath();c.fill();
    c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;for(let i=0;i<7;i++){const t=.05+i*.04,a=L(RTL,FTL,t),b=L(RBL,FBL,t);c.beginPath();c.moveTo(a[0],a[1]+4);c.lineTo(b[0],b[1]-5);c.stroke()}
    for(let i=0;i<4;i++){const t=.78+i*.04,a=L(RTL,FTL,t),b=L(RBL,FBL,t);c.beginPath();c.moveTo(a[0],a[1]+4);c.lineTo(b[0],b[1]-5);c.stroke()}
    c.strokeStyle='#c9a640';c.lineWidth=1.3;{const a=L(RTL,FTL,.36),b=L(RTL,FTL,.72);c.beginPath();c.moveTo(a[0],a[1]+3);c.lineTo(b[0],b[1]+3);c.stroke()}
    {const p=L(L(RTL,FTL,.55),L(RBL,FBL,.55),.55);c.fillStyle='#e11d2e';c.font='bold 7px "Russo One",sans-serif';c.globalAlpha=.8;c.save();c.translate(p[0],p[1]);c.transform(1,.83,0,1,0,0);c.fillText('CRIMZO',-13,2);c.globalAlpha=1;c.restore()}
    Q([RTL,RTR,FTR,FTL],'#3e4047');c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.2;c.beginPath();c.moveTo(1,.5);c.lineTo(FTL[0]+1,FTL[1]+.5);c.stroke();
    {const a=L(L(RTL,FTL,.3),L(RTR,FTR,.3),.35),b=L(L(RTL,FTL,.3),L(RTR,FTR,.3),.8),a2=L(L(RTL,FTL,.55),L(RTR,FTR,.55),.35),b2=L(L(RTL,FTL,.55),L(RTR,FTR,.55),.8);Q([a,b,b2,a2],'#232429');c.fillStyle='#c9a640';c.fillRect(a2[0]+2,a2[1]+1,6,2.2)}
    c.fillStyle=lg(c,0,0,46,52,[[0,'#2a2c31'],[1,'#121316']]);c.beginPath();c.roundRect(0,0,46,52,[3,3,6,6]);c.fill();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;c.beginPath();c.roundRect(.5,.5,45,51,[3,3,6,6]);c.stroke();
    c.strokeStyle='rgba(255,255,255,.1)';for(let i=0;i<6;i++){c.beginPath();c.moveTo(7,12+i*6);c.lineTo(39,12+i*6);c.stroke()}
    c.fillStyle='#0b0b0d';c.fillRect(0,-9,15,10);c.fillRect(31,-9,15,10);c.fillStyle='#f0f0f0';c.beginPath();c.arc(9,-4,1.7,0,TAU);c.arc(37,-4,1.7,0,TAU);c.fill();
    {const p=L(FTL,FTR,.5);c.fillStyle='#0b0b0d';c.fillRect(p[0]-3,p[1]-8,6,9);c.fillStyle='#6cff9a';c.beginPath();c.arc(p[0],p[1]-5,1.8,0,TAU);c.fill()}
    // shooting hand: palm, fingers around the front, index on the trigger guard, thumb along the side
    c.fillStyle=skin(20,80,90,170);c.beginPath();c.moveTo(26,86);c.quadraticCurveTo(64,74,82,104);c.quadraticCurveTo(92,132,96,170);c.lineTo(14,170);c.quadraticCurveTo(10,124,18,100);c.closePath();c.fill();
    c.fillStyle='rgba(255,230,210,.18)';c.beginPath();c.ellipse(60,126,11,28,-.2,0,TAU);c.fill();c.strokeStyle='rgba(110,55,35,.3)';c.lineWidth=1.2;c.beginPath();c.moveTo(44,96);c.quadraticCurveTo(54,120,50,150);c.stroke();
    for(const y of[116,137,158])fing([[16,y],[2,y+1],[-8,y+6],[-11,y+12]],9);
    fing([[20,99],[4,97],[-10,93]],6.6,1);
    fing([[46,92],[28,82],[10,72],[-2,66]],7.6,1);
    if(flash>0){const a=Math.min(1,flash/.05),p=L(L(FTL,FTR,.5),L(FBL,FBR,.5),.5),mx=p[0]-6,my=p[1]-4;c.globalAlpha=a;c.fillStyle=GFX.rg(c,mx,my,0,80,[[0,'rgba(255,252,220,1)'],[.25,'rgba(255,200,90,.85)'],[1,'rgba(255,130,30,0)']]);c.beginPath();c.arc(mx,my,80,0,TAU);c.fill();
      c.fillStyle='#fff6d0';for(let i=0;i<5;i++){const an=i/5*TAU+T*13;c.beginPath();c.moveTo(mx,my);c.lineTo(mx+Math.cos(an)*36,my+Math.sin(an)*36);c.lineTo(mx+Math.cos(an+.35)*12,my+Math.sin(an+.35)*12);c.fill()}c.globalAlpha=1}
    c.restore()};
  // ---------- HUD ----------
  const banner=(c,x,y,w,h)=>{c.beginPath();c.moveTo(x+12,y);c.lineTo(x+w-12,y);c.lineTo(x+w,y+h/2);c.lineTo(x+w-12,y+h);c.lineTo(x+12,y+h);c.lineTo(x,y+h/2);c.closePath();
    c.fillStyle=lg(c,0,y,0,y+h,[[0,'rgba(150,20,38,.92)'],[1,'rgba(80,8,20,.92)']]);c.fill();c.strokeStyle='rgba(255,120,130,.35)';c.lineWidth=1;c.stroke()};
  const drawHUD=c=>{const y=50,acc=shots?Math.round(hits/shots*100):0;
    banner(c,262,y,176,32);banner(c,522,y,176,32);
    c.fillStyle='#fff';c.font='600 11px Outfit,sans-serif';c.fillText('PTS',292,y+21);c.font='bold 22px "Russo One",sans-serif';c.fillText(score,320,y+25);
    c.textAlign='right';c.fillText(acc,648,y+25);c.font='600 11px Outfit,sans-serif';c.fillText('%',664,y+25);c.textAlign='center';
    c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(452,y+2);c.lineTo(440,y+16);c.lineTo(452,y+30);c.moveTo(508,y+2);c.lineTo(520,y+16);c.lineTo(508,y+30);c.stroke();
    const s=Math.ceil(timeT);c.fillStyle=timeT<10?'#ff6b6b':'#fff';c.font='bold 22px "Russo One",sans-serif';c.fillText(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),480,y+25);
    c.fillStyle='rgba(255,255,255,.7)';c.font='600 11px Outfit,sans-serif';c.fillText(MODES[mode].name+(streak>=5&&K()!='track'?'  ·  🔥 '+streak+' IN A ROW':''),480,y+48);
    if(sensT>0){c.fillStyle='#fff';c.font='bold 15px "Russo One",sans-serif';c.fillText('SENSITIVITY '+sens.toFixed(1),480,H-30)}
    if(xhT>0){c.fillStyle='#fff';c.font='bold 15px "Russo One",sans-serif';c.fillText('CROSSHAIR: '+XN[xh],480,H-50)}
    if(K()=='long'&&!scoped&&state=='play'){c.fillStyle='rgba(255,255,255,.8)';c.font='600 13px Outfit,sans-serif';c.fillText(TCH?'Tap 🔭 to zoom':'Right-click or Z to zoom',480,H-14)}
    if(!TCH&&locked&&state=='play'){c.textAlign='left';c.fillStyle='rgba(255,255,255,.55)';c.font='600 11px Outfit,sans-serif';c.fillText('ESC: pause & settings  ·  C: crosshair  ·  − / +: sensitivity',14,H-12);c.textAlign='center'}
    if(msg){c.globalAlpha=Math.min(1,msg.t*2);c.font='bold 30px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(msg.s,480,H*.3);c.fillStyle=msg.col;c.fillText(msg.s,480,H*.3);c.globalAlpha=1}
    c.textAlign='left'};
  // crosshair styles: 0 plus, 1 cross, 2 dot, 3 circle, 4 plus + dot, 5 T, 6 circle + dot
  const xhair=(c,x,y,st,col,s=1,g=0)=>{const ln=(x1,y1,x2,y2)=>{c.moveTo(x+x1*s,y+y1*s);c.lineTo(x+x2*s,y+y2*s)};
    const path=()=>{c.beginPath();const a=4+g,b=11+g;
      if(st==0||st==4){ln(-b,0,-a,0);ln(a,0,b,0);ln(0,-b,0,-a);ln(0,a,0,b)}
      if(st==1)for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]])ln(sx*a*.75,sy*a*.75,sx*b*.75,sy*b*.75);
      if(st==5){ln(-b,0,-a,0);ln(a,0,b,0);ln(0,a,0,b)}
      if(st==3||st==6){c.moveTo(x+(8+g)*s,y);c.arc(x,y,(8+g)*s,0,TAU)}};
    c.lineCap='butt';path();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3.6*s;c.stroke();path();c.strokeStyle=col;c.lineWidth=1.7*s;c.stroke();
    if(st==2||st==4||st==6){const r=st==2?2.6:1.8;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(x,y,(r+1)*s,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,r*s,0,TAU);c.fill()}};
  const drawCross=c=>xhair(c,W/2,H/2,xh,XC[xc],1,kick*6);
  // ---------- top bar: crosshair + sensitivity ----------
  const XB=i=>({x:112+i*36,y:8,w:32,h:32}),CB={x:112+7*36+4,y:8,w:32,h:32},SM={x:618,y:8,w:28,h:32},SP={x:820,y:8,w:28,h:32},ST={x:652,y:8,w:162,h:32};
  const inR=(r,x,y)=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h;
  const showTop=()=>state!='play'||paused()||TCH||!locked;
  const setSens=v=>{sens=clamp(Math.round(v*10)/10,.2,3);store.set('range-sens',sens);sensT=state=='play'?1.2:0};
  const topHit=(x,y)=>{if(y>44)return false;for(let i=0;i<7;i++)if(inR(XB(i),x,y)){xh=i;store.set('range-xh',xh);xhT=state=='play'?1.2:0;SFX.tone(900,.03,.05,'square');return true}
    if(inR(CB,x,y)){xc=(xc+1)%XC.length;store.set('range-xc',xc);SFX.tone(1000,.03,.05,'square');return true}
    if(inR(SM,x,y)){setSens(sens-.1);return true}if(inR(SP,x,y)){setSens(sens+.1);return true}
    if(inR(ST,x,y)){sDrag=true;setSens(.2+(x-ST.x-6)/(ST.w-12)*2.8);return true}return x<410||x>520};
  const chip=(c,r,on)=>{c.fillStyle=on?'rgba(225,29,46,.35)':'rgba(255,255,255,.06)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,8);c.fill();c.strokeStyle=on?'#ff4757':'rgba(255,255,255,.18)';c.lineWidth=on?2:1;c.stroke()};
  const drawTop=c=>{c.fillStyle='rgba(10,6,8,.8)';c.beginPath();c.roundRect(8,4,406,40,12);c.fill();c.beginPath();c.roundRect(520,4,432,40,12);c.fill();
    c.fillStyle='#ffb3bb';c.font='bold 11px "Russo One",sans-serif';c.textAlign='left';c.fillText('CROSSHAIR',18,29);
    for(let i=0;i<7;i++){const r=XB(i);chip(c,r,i==xh);xhair(c,r.x+16,r.y+16,i,XC[xc],.72)}
    chip(c,CB,0);c.fillStyle=XC[xc];c.beginPath();c.arc(CB.x+16,CB.y+16,9,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#ffb3bb';c.fillText('SENSITIVITY',530,29);
    for(const [r,t] of [[SM,'−'],[SP,'+']]){chip(c,r,0);c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.textAlign='center';c.fillText(t,r.x+r.w/2,r.y+22)}
    const tx=ST.x+6,tw=ST.w-12,u=(sens-.2)/2.8;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(tx,ST.y+14,tw,5,3);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.roundRect(tx,ST.y+14,tw*u,5,3);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(tx+tw*u,ST.y+16.5,7,0,TAU);c.fill();c.fillStyle='#fff';c.font='bold 14px "Russo One",sans-serif';c.textAlign='left';c.fillText(sens.toFixed(1),SP.x+36,29)};
  const SCOPE=GFX.mk(W,H,c=>{const r=230;c.fillStyle='#050506';c.beginPath();c.rect(0,0,W,H);c.arc(W/2,H/2,r,0,TAU,true);c.fill('evenodd');
    c.strokeStyle='#121214';c.lineWidth=12;c.beginPath();c.arc(W/2,H/2,r,0,TAU);c.stroke();c.fillStyle=GFX.rg(c,W/2,H/2,r*.65,r,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);c.beginPath();c.arc(W/2,H/2,r,0,TAU);c.fill();
    c.strokeStyle='#0a0a0a';c.lineWidth=1.4;c.beginPath();c.moveTo(W/2-r,H/2);c.lineTo(W/2+r,H/2);c.moveTo(W/2,H/2-r);c.lineTo(W/2,H/2+r);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(W/2-r,H/2);c.lineTo(W/2-r*.3,H/2);c.moveTo(W/2+r*.3,H/2);c.lineTo(W/2+r,H/2);c.moveTo(W/2,H/2+r*.3);c.lineTo(W/2,H/2+r);c.stroke();
    c.fillStyle='#ff2a3a';c.beginPath();c.arc(W/2,H/2,2.2,0,TAU);c.fill()});
  const drawScope=c=>{const a=clamp((zoom-1)/3,0,1);if(a<.05)return;c.globalAlpha=a;c.drawImage(SCOPE,0,0,W,H);c.globalAlpha=1};
  const MR=i=>({x:40+(i>5?450:0),y:136+(i%6)*52,w:430,h:46});
  const drawMenu=c=>{c.fillStyle='rgba(6,4,8,.55)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='bold 34px "Russo One",sans-serif';c.fillText('CRIMZO RANGE',W/2,92);c.fillStyle='#ffb3bb';c.font='600 14px Outfit,sans-serif';c.fillText('3D aim trainer · '+MODES.length+' modes · pick one',W/2,118);c.textAlign='left';
    MODES.forEach((m,i)=>{const r=MR(i),on=i==sel;c.fillStyle=on?'rgba(46,10,18,.95)':'rgba(16,10,14,.88)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle=on?m.col:'rgba(255,255,255,.14)';c.lineWidth=on?2.5:1;c.stroke();
      c.fillStyle=m.col;c.fillRect(r.x,r.y+8,4,r.h-16);c.font='22px sans-serif';c.fillText(m.icon,r.x+14,r.y+31);
      c.fillStyle=m.col;c.font='bold 15px "Russo One",sans-serif';c.fillText(m.name,r.x+50,r.y+20);const nw=c.measureText(m.name).width;
      if(m.nw){c.fillStyle='#e11d2e';c.beginPath();c.roundRect(r.x+58+nw,r.y+8,34,15,7);c.fill();c.fillStyle='#fff';c.font='bold 9px "Russo One",sans-serif';c.fillText('NEW',r.x+64+nw,r.y+19)}
      c.fillStyle='#ccc';c.font='500 12px Outfit,sans-serif';c.fillText(m.d,r.x+50,r.y+37);
      c.textAlign='right';c.fillStyle='#ffd34a';c.font='bold 12px "Russo One",sans-serif';c.fillText('BEST '+best(i),r.x+r.w-12,r.y+20);c.fillStyle='rgba(255,255,255,.4)';c.font='600 11px Outfit,sans-serif';c.fillText(i<9?'key '+(i+1):i==9?'key 0':'',r.x+r.w-12,r.y+37);c.textAlign='left'});
    c.textAlign='center';c.fillStyle='rgba(255,255,255,.7)';c.font='600 13px Outfit,sans-serif';c.fillText(TCH?'Tap a mode to start · change the crosshair and sensitivity at the top':'Click a mode to start · change the crosshair and sensitivity at the top · ESC pauses',W/2,H-30);c.textAlign='left'};
  const drawPause=c=>{c.fillStyle='rgba(6,4,8,.6)';c.fillRect(0,52,W,H-52);c.textAlign='center';c.fillStyle='#fff';c.font='bold 34px "Russo One",sans-serif';c.fillText('PAUSED',W/2,H/2-10);c.font='600 16px Outfit,sans-serif';c.fillStyle='#ffb3bb';c.fillText('Change the crosshair or sensitivity at the top',W/2,H/2+22);c.fillStyle='#fff';c.fillText('Click the game to continue',W/2,H/2+48);c.textAlign='left'};
  const drawDone=c=>{const acc=shots?Math.round(hits/shots*100):0;c.fillStyle='rgba(16,10,14,.9)';c.beginPath();c.roundRect(W/2-170,H/2-90,340,170,18);c.fill();c.strokeStyle=MODES[mode].col;c.lineWidth=2;c.stroke();c.textAlign='center';
    c.fillStyle=MODES[mode].col;c.font='bold 24px "Russo One",sans-serif';c.fillText("TIME'S UP!",W/2,H/2-52);c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.fillText(score+' points',W/2,H/2-14);
    c.font='600 15px Outfit,sans-serif';c.fillText(hits+' hits  ·  '+acc+'% accuracy',W/2,H/2+16);c.fillStyle='#ffd34a';c.fillText('Best: '+Math.max(best(mode),score),W/2,H/2+46);c.textAlign='left'};
  const inst={w:W,h:H,hover:true,
    reset(){state='menu';mode=0;score=0;shots=0;hits=0;streak=0;scoped=0;zoom=1;f=F0;msg=null;shards=[];holding=false;cam={x:0,y:1.7,z:0,yaw:0,pitch:.06};
      targets=[[-3,3.2,13],[0,4.2,13],[3,2.6,13],[-1.6,2,11],[1.8,5.4,12]].map(([x,y,z])=>Object.assign(ball(x,y,z,.45),{y0:y}));SFX.resume()},
    step,
    draw(c){prep();drawRoom(c);for(const t of targets)drawShadow(c,t);const sorted=[...targets].sort((a,b)=>b.z-a.z);for(const t of sorted)drawBall(c,t);for(const s of shards)drawShard(c,s);
      c.drawImage(VIG,0,0,W,H);
      if(state=='menu'){drawMenu(c);drawTop(c);return}
      if(zoom<1.6)drawGun(c);drawScope(c);if(zoom<1.6)drawCross(c);drawHUD(c);if(state=='done')drawDone(c);else if(paused())drawPause(c);if(showTop())drawTop(c)},
    key(code,down){keys[code]=down;if(code=='Space'&&K()=='track'&&!down)holding=false;if(!down)return;
      if(code=='Minus'||code=='Equal'||code=='BracketLeft'||code=='BracketRight'){setSens(sens+(code=='Minus'||code=='BracketLeft'?-.1:.1));sensT=1.5;return}
      if(code=='KeyC'){xh=(xh+1)%7;store.set('range-xh',xh);xhT=1.5;return}if(code=='KeyV'){xc=(xc+1)%XC.length;store.set('range-xc',xc);xhT=1.5;return}
      if(state=='menu'){if(/^Digit[0-9]$/.test(code)){const n=+code[5];newMode(n==0?9:n-1)}if(code=='ArrowUp')sel=(sel+MODES.length-1)%MODES.length;if(code=='ArrowDown')sel=(sel+1)%MODES.length;if(code=='ArrowLeft'||code=='ArrowRight')sel=sel>5?sel-6:Math.min(MODES.length-1,sel+6);if(code=='Enter'||code=='Space')newMode(sel);return}
      if(code=='Space'||code=='Enter'||code=='KeyF')fire();if((code=='KeyZ'||code=='KeyQ')&&K()=='long'){scoped=scoped?0:1;SFX.tone(scoped?900:600,.04,.06,'square')}},
    ptr(type,x,y){
      if(sDrag){if(type=='move')setSens(.2+(x-ST.x-6)/(ST.w-12)*2.8);if(type=='up'||type=='leave')sDrag=false;return}
      if(type=='down'&&showTop()&&topHit(x,y)){drag=null;return}
      if(state=='menu'){if(type=='move'||type=='down')MODES.forEach((m,k)=>{if(inR(MR(k),x,y)){sel=k;if(type=='down')newMode(k)}});return}
      if(state!='play')return;
      if(TCH){if(type=='down')drag={x,y,x0:x,y0:y,t:performance.now()};else if(type=='move'&&drag){look((x-drag.x)*1.9,(y-drag.y)*1.9);drag.x=x;drag.y=y}
        else if(type=='up'&&drag){if(Math.hypot(x-drag.x0,y-drag.y0)<10&&performance.now()-drag.t<300&&K()!='track')fire();drag=null}return}
      if(type=='up'){holding=false;return}
      if(type=='down'){if(!locked){const wasPaused=paused();requestLock();if(wasPaused)return}fire();return}
      if(type=='move'&&!locked&&!paused()){if(lastM)look((x-lastM.x)*1.2,(y-lastM.y)*1.2);lastM={x,y}}},
    look(dx,dy){if(state=='play'&&!paused())look(dx*.55,dy*.55)},
    scope(on){if(state=='play'&&K()=='long')scoped=on?1:0},
    lockChange(on){locked=on;if(on){lockOK=true;lastM=null}else holding=false}};
  window.__rgG=inst;return inst;
}
if(!window.__rgL){window.__rgL=1;const G=()=>location.hash.includes('range')?window.__rgG:null;
  document.addEventListener('mousemove',e=>{const g=G();if(g&&document.pointerLockElement)g.look(e.movementX,e.movementY)});
  document.addEventListener('mousedown',e=>{const g=G();if(g&&e.button==2&&e.target.id=='cv')g.scope(true)});
  document.addEventListener('mouseup',e=>{if(e.button==2)G()?.scope(false)});
  document.addEventListener('contextmenu',e=>{if(G()&&e.target.id=='cv')e.preventDefault()});
  document.addEventListener('pointerlockchange',()=>window.__rgG?.lockChange(!!document.pointerLockElement))}
CRIMZO.add({id:'range',isNew:true,name:'Crimzo Range',cat:'Action',make:range,
  pad:{l:[],r:[['🔭','KeyZ'],['🔫','Space']]},
  ctl:{pc:[['Mouse','Look around (click the game first)'],['Click','Shoot'],['Right-click / Z','Zoom (Long Range)'],['Top bar / − +','Sensitivity'],['Top bar / C','Crosshair style'],['ESC','Pause']],
    touch:[['Drag the screen','Look around'],['Tap / 🔫','Shoot (hold 🔫 in Tracking)'],['🔭','Zoom (Long Range)']]},
  blurb:'A 3D aim trainer with 11 modes like Gridshot, Spidershot, Microshot, Tracking and Flick. Shoot the cyan balls and watch them shatter. Pick your own crosshair and sensitivity.',
  how:'Pick a mode from the list. You have 60 seconds. Put the crosshair on a ball and shoot. Every hit gives points, 5 in a row gives bonus points, and misses lower your accuracy %. At the top you can choose your crosshair (plus, cross, dot, circle, T and more), its colour, and your sensitivity. In TRACKING, hold the mouse (or 🔫) and keep the crosshair on the ball. In LONG RANGE, zoom with right-click (or 🔭). On a computer, click the game so the mouse turns your view. Press ESC to pause and change settings.',
  score:'Points',
  art:()=>frame('range',`<defs><pattern id="rgc" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#6d6f73"/><rect width="10" height="10" fill="#606266"/><rect x="10" y="10" width="10" height="10" fill="#606266"/></pattern><pattern id="rgf" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d9d5cb"/><rect width="12" height="12" fill="#c8c4b9"/><rect x="12" y="12" width="12" height="12" fill="#c8c4b9"/></pattern><radialGradient id="rgb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#d6fdff"/><stop offset=".35" stop-color="#5ae6f2"/><stop offset="1" stop-color="#138c9c"/></radialGradient></defs>
    <rect width="320" height="200" fill="#8d8e92"/><path d="M0 0 L70 50 V140 L0 200Z" fill="#76787c"/><path d="M320 0 L250 50 V140 L320 200Z" fill="#7a7c80"/><rect x="70" y="50" width="180" height="90" fill="url(#rgc)"/><path d="M0 200 L70 140 H250 L320 200Z" fill="url(#rgf)"/><rect x="70" y="118" width="180" height="22" fill="#76787c"/>
    <circle cx="120" cy="88" r="15" fill="url(#rgb)"/><circle cx="178" cy="104" r="15" fill="url(#rgb)"/><circle cx="150" cy="70" r="15" fill="url(#rgb)"/><g fill="#5ae6f2"><path d="M196 64 a10 10 0 0 1 12 -6 l-3 5z"/><path d="M204 80 a9 9 0 0 1 10 4 l-6 1z"/><path d="M190 76 a8 8 0 0 1 4 -10 l1 6z"/></g>
    <g stroke="#fff" stroke-width="2"><path d="M160 94 V100 M160 108 V114 M150 104 H156 M164 104 H170"/></g>
    <path d="M222 200 L236 136 L270 130 L276 150 L262 200Z" fill="#1b1c20"/><rect x="246" y="118" width="28" height="22" fill="#18191c"/><path d="M232 200 Q226 160 248 150 Q280 150 290 200Z" fill="#c98a6a"/>
    <path d="M90 6 H150 L156 14 L150 22 H90Z M170 6 H230 L224 14 L230 22 H170Z" fill="#8e1424"/>`)});
