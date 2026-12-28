function range(api){
  const W=960,H=540,TAU=Math.PI*2,F0=560,TCH=matchMedia('(pointer:coarse)').matches,{lg}=GFX;
  const MODES=[
    {k:'grid',name:'GRIDSHOT',icon:'🎯',col:'#3fe0ef',pts:10,d:'3 targets on the wall. Hit one, a new one appears.'},
    {k:'moving',name:'MOVING',icon:'⚡',col:'#ffd34a',pts:15,d:'Targets fly around and change direction.'},
    {k:'long',name:'LONG RANGE',icon:'🔭',col:'#6cff9a',pts:25,d:'Tiny targets far away. Zoom in with the scope.'},
    {k:'walk',name:'ON THE MOVE',icon:'🏃',col:'#ff6b7a',pts:15,d:'You strafe while targets pop up and hide.'},
    {k:'spider',name:'SPIDERSHOT',icon:'🕷️',col:'#c08bff',pts:12,d:'Middle target, then one around it. Repeat!',nw:1},
    {k:'micro',name:'MICROSHOT',icon:'🔬',col:'#7af0f8',pts:18,d:'Gridshot with tiny targets. Be precise.',nw:1},
    {k:'six',name:'SIXSHOT',icon:'🎲',col:'#ffa24a',pts:8,d:'6 targets at once. Clear them fast.',nw:1},
    {k:'reflex',name:'REFLEX',icon:'⏱️',col:'#ff4f9a',pts:20,d:'A target flashes up. Hit it before it goes!',nw:1},
    {k:'track',name:'TRACKING',icon:'🧲',col:'#4ab4ff',pts:2,d:'HOLD fire and keep the crosshair on the target.',nw:1},
    {k:'line',name:'STRAFE LINE',icon:'↔️',col:'#9aff5a',pts:15,d:'A target dodges left and right at head height.',nw:1},
    {k:'flick',name:'FLICK',icon:'💨',col:'#ff7a5a',pts:20,d:'Targets appear far to the side. Turn fast!',nw:1},
    {k:'gun',name:'GUN GAME',icon:'🔫',col:'#ff4757',pts:15,d:'Every 5 hits you get the next weapon!',nw:1}];
  // Weapons. up/side = recoil (0 = none), cd = seconds between shots, auto = hold to keep firing, pm = points multiplier, lv = recoil bars in the menu
  const WP=[
    {n:'PISTOL',up:0,side:0,cd:.05,pm:1,lv:0,kk:.45,fl:.8,mz:[-37,-22],tr:'#ffe7a0'},
    {n:'LASER',up:0,side:0,cd:.22,pm:1.1,lv:0,kk:.3,fl:.7,z:1,pierce:1,mz:[22,22,.95],tr:'#ff4757',fc:'255,71,87'},
    {n:'PLASMA',up:0,side:0,cd:.12,pm:.8,lv:0,kk:.25,fl:.65,auto:1,mz:[22,26,1.15],tr:'#4af0ff',fc:'74,240,255'},
    {n:'CROSSBOW',up:0,side:0,cd:.22,pm:1.6,lv:0,kk:.4,fl:0,mz:[22,14,1],tr:'#e8d2a8'},
    {n:'SMG',up:.0085,side:.004,cd:.075,pm:.9,lv:1,kk:.5,fl:.6,auto:1,mz:[22,26,1],tr:'#ffe7a0'},
    {n:'RIFLE',up:.017,side:.007,cd:.11,pm:1.2,lv:2,kk:.7,fl:.7,auto:1,mz:[22,26,1.45],tr:'#ffe7a0'},
    {n:'SHOTGUN',up:.075,side:.01,cd:.3,pm:1.3,lv:3,kk:1.3,fl:1.2,pel:9,spr:.05,mz:[22,20,1.35],tr:'#ffd9a0'},
    {n:'SNIPER',up:.1,side:.012,cd:.3,pm:2.5,lv:3,kk:1.4,fl:1,scope:3,mz:[22,24,1.8],tr:'#d8ffe4'}];
  const ROOM_A={x0:-10,x1:10,y1:8,z0:-3,z1:18,ts:1,ledge:1},ROOM_L={x0:-7,x1:7,y1:7,z0:-3,z1:72,ts:1.5};
  const XN=['PLUS','CROSS','DOT','CIRCLE','PLUS + DOT','T','CIRCLE + DOT','CORNERS','DIAMOND','ARROW','X + DOT','LONG LINES','TRIPOD','BRACKETS','HEART','STAR'],XC=['#ffffff','#7dffb0','#3fe0ef','#ff3b4e','#ffd34a','#ff6bd5','#ff9a3c','#b98bff'];
  let state='menu',mode=0,sel=0,cam,f=F0,zoom=1,scoped=0,targets=[],shards=[],score=0,shots=0,hits=0,timeT=60,kick=0,flash=0,msg=null,T=0,spawnT=0,endT=0,
    locked=false,lockOK=false,drag=null,lastM=null,sens=+store.get('range-sens',1)||1,sensT=0,streak=0,cells=[],holding=false,trackT=0,spiderC=0,flickS=1,sDrag=false,
    xh=clamp(+store.get('range-xh',0)||0,0,XN.length-1),xc=clamp(+store.get('range-xc',0)||0,0,XC.length-1),xhT=0,
    wsel=0,breaks=[],gg=0,ggH=0,cd=0,queued=false,trig=false,pick=false,swT=0,sinceF=9,spray=0,
    // recoil: rc = how far the view is pushed right now, rt = where it is being pushed to. Both glide, so the view climbs smoothly and never shakes.
    rc=[0,0],rt=[0,0],holes=[],tracers=[],pops=[],aa=store.get('range-aa',false)===true;
  const keys={};
  let VIG=null,VS=0;const vig=s=>{if(VIG&&VS==s)return VIG;VS=s;VIG=GFX.mk(Math.round(W*s),Math.round(H*s),c=>{c.scale(s,s);c.fillStyle=GFX.rg(c,W/2,H*.45,H*.3,W*.62,[[0,'rgba(8,10,40,0)'],[1,'rgba(8,10,40,.5)']]);c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';c.fillStyle=GFX.rg(c,W/2,H*.42,0,W*.5,[[0,'rgba(90,110,220,.16)'],[1,'rgba(90,110,220,0)']]);c.fillRect(0,0,W,H);c.fillStyle=GFX.lg(c,0,H*.55,0,H*.7,[[0,'rgba(120,140,255,0)'],[.5,'rgba(120,140,255,.07)'],[1,'rgba(120,140,255,0)']]);c.fillRect(0,0,W,H)});return VIG};
  const best=m=>+store.get('range-best-'+m,0)||0,rnd=(a,b)=>a+Math.random()*(b-a),K=()=>MODES[mode].k,R=()=>K()=='long'?ROOM_L:ROOM_A,DZ=()=>DIFF.p(1.15,1,.86),wi=()=>K()=='gun'&&state!='menu'?gg:wsel,wp=()=>WP[wi()],canScope=()=>K()=='long'||!!wp().scope,ZM=()=>K()=='long'?4:wp().scope||1;
  // ---------- 3D ----------
  let cY,sY,cP,sP;
  const prep=()=>{cY=Math.cos(cam.yaw);sY=Math.sin(cam.yaw);cP=Math.cos(cam.pitch);sP=Math.sin(cam.pitch)};
  const tc=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,x1=dx*cY-dz*sY,z1=dx*sY+dz*cY;return[x1,dy*cP-z1*sP,dy*sP+z1*cP]};
  const pr=q=>[W/2+q[0]*f/q[2],H/2-q[1]*f/q[2]];
  const NZ=.05;
  const poly=(c,pts)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>NZ,bi=b[2]>NZ;if(ai)o.push(a);if(ai!=bi){const t=(NZ-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NZ])}}
    if(o.length<3)return;let p=pr(o[0]);c.moveTo(p[0],p[1]);for(let i=1;i<o.length;i++){p=pr(o[i]);c.lineTo(p[0],p[1])}c.closePath()};
  const seg=(c,a,b)=>{if(a[2]<NZ&&b[2]<NZ)return;if(a[2]<NZ||b[2]<NZ){const t=(NZ-a[2])/(b[2]-a[2]),m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NZ];if(a[2]<NZ)a=m;else b=m}const p=pr(a),q=pr(b);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])};
  const face=(c,o,u,v,nu,nv,ts,c1,c2)=>{const P=(a,b)=>tc(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b);
    c.beginPath();poly(c,[P(0,0),P(nu,0),P(nu,nv),P(0,nv)]);c.fillStyle=c1;c.fill();
    if(LO())return;c.beginPath();for(let a=ts;a<nu-1e-6;a+=ts)seg(c,P(a,0),P(a,nv));for(let b=ts;b<nv-1e-6;b+=ts)seg(c,P(0,b),P(nu,b));c.strokeStyle=c2;c.lineWidth=1.3;c.stroke()};
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const LO=()=>typeof RFX!='undefined'&&RFX.low;
  const drawRoom=c=>{const r=R(),w=r.x1-r.x0,d=r.z1-r.z0;
    const P2=r.ts*2;
    face(c,[r.x0,0,r.z0],X,Z,w,d,P2,'#1c2352','#2c3878');
    face(c,[r.x0,r.y1,r.z0],X,Z,w,d,P2,'#262e66','#36428a');
    face(c,[r.x0,0,r.z1],X,Y,w,r.y1,P2,'#3a4796','#5263b8');
    face(c,[r.x0,0,r.z0],X,Y,w,r.y1,P2,'#3a4796','#5263b8');
    face(c,[r.x0,0,r.z0],Z,Y,d,r.y1,P2,'#303c84','#4757a6');
    face(c,[r.x1,0,r.z0],Z,Y,d,r.y1,P2,'#33408a','#4a5aaa');
    // glowing strips: red along the floor edges, soft white light lines across the ceiling
    c.beginPath();poly(c,[tc(r.x0,0,r.z1-.01),tc(r.x1,0,r.z1-.01),tc(r.x1,.12,r.z1-.01),tc(r.x0,.12,r.z1-.01)]);for(const x of [r.x0+.01,r.x1-.01])poly(c,[tc(x,0,r.z0),tc(x,0,r.z1),tc(x,.12,r.z1),tc(x,.12,r.z0)]);c.fillStyle='#ff3b5c';c.fill();
    if(!LO()){c.beginPath();for(let z=r.z0+4;z<r.z1-1;z+=(r.ts>1?9:4.5))poly(c,[tc(r.x0+1,r.y1-.01,z),tc(r.x1-1,r.y1-.01,z),tc(r.x1-1,r.y1-.01,z+.35),tc(r.x0+1,r.y1-.01,z+.35)]);c.fillStyle='rgba(215,228,255,.85)';c.fill();
      c.beginPath();poly(c,[tc(r.x0,r.y1*.62,r.z1-.02),tc(r.x1,r.y1*.62,r.z1-.02),tc(r.x1,r.y1*.62+.08,r.z1-.02),tc(r.x0,r.y1*.62+.08,r.z1-.02)]);c.fillStyle='rgba(150,190,255,.55)';c.fill()}
    {const st=r.ts>1?12:6;c.beginPath();for(let z=r.z0+3;z<r.z1-1;z+=st)for(const x of [r.x0+.02,r.x1-.02])poly(c,[tc(x,.12,z),tc(x,.12,z+.22),tc(x,r.y1,z+.22),tc(x,r.y1,z)]);
      if(!LO()){c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(80,190,255,.22)';c.lineWidth=7;c.stroke();c.restore()}c.fillStyle='rgba(120,215,255,.8)';c.fill()}
    if(!LO()){c.save();c.globalCompositeOperation='lighter';const ring=(R0,y0)=>{c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,p=pr(tc(Math.cos(a)*R0,y0+Math.sin(a)*R0,r.z1-.03));c[i?'lineTo':'moveTo'](p[0],p[1])}};
      {const a=pr(tc(0,r.y1,r.z1-.03)),b=pr(tc(0,0,r.z1-.03));c.beginPath();poly(c,[tc(r.x0,0,r.z1-.03),tc(r.x1,0,r.z1-.03),tc(r.x1,r.y1,r.z1-.03),tc(r.x0,r.y1,r.z1-.03)]);c.fillStyle=GFX.lg(c,0,a[1],0,b[1],[[0,'rgba(90,120,255,.06)'],[.55,'rgba(90,120,255,0)'],[.85,'rgba(255,60,100,.05)'],[1,'rgba(255,60,100,.2)']]);c.fill()}
      c.beginPath();poly(c,[tc(r.x0,.01,r.z1-7),tc(r.x1,.01,r.z1-7),tc(r.x1,.01,r.z1),tc(r.x0,.01,r.z1)]);const a=pr(tc(0,.01,r.z1-7)),b=pr(tc(0,.01,r.z1));c.fillStyle=GFX.lg(c,0,a[1],0,b[1],[[0,'rgba(120,150,255,0)'],[1,'rgba(120,150,255,.14)']]);c.fill();c.restore()}
    if(!LO()){const q=tc(0,r.y1*.5,r.z1-.05);if(q[2]>.3){const p=pr(q),rr=Math.min(1400,(r.x1-r.x0)*.6*f/q[2]);c.save();c.globalCompositeOperation='lighter';c.fillStyle=GFX.rg(c,p[0],p[1],0,rr,[[0,'rgba(120,150,255,.22)'],[1,'rgba(120,150,255,0)']]);c.fillRect(p[0]-rr,p[1]-rr,rr*2,rr*2);c.restore()}}
    if(r.ledge){// a long step along the back wall and two blocks, like a training room
      face(c,[r.x0,0,15.5],X,Y,w,1.4,2,'#2b3574','#3f4d9c');face(c,[r.x0,1.4,15.5],X,Z,w,2.5,2,'#3d4a98','#5363b8');
      for(const [a,b,h] of [[4,7,2],[7.3,9.6,1.6]]){if(cam.x<a)face(c,[a,1.4,16.2],Z,Y,1.8,h,2,'#26306a','#36448c');face(c,[a,1.4+h,16.2],X,Z,b-a,1.8,2,'#4757a8','#5b6cc2');face(c,[a,1.4,16.2],X,Y,b-a,h,2,'#2f3a80','#4252a2')}}
    else for(let z=10;z<r.z1;z+=10){c.beginPath();poly(c,[tc(r.x0,.01,z),tc(r.x1,.01,z),tc(r.x1,.01,z+.25),tc(r.x0,.01,z+.25)]);c.fillStyle=z%50?'rgba(255,59,92,.55)':'#ff3b5c';c.fill()}};
  const drawBall=(c,t)=>{const q=tc(t.x,t.y,t.z);if(q[2]<.2)return;const p=pr(q),r=t.r*t.s*f/q[2];if(r<.4||p[0]<-r||p[0]>W+r||p[1]<-r||p[1]>H+r)return;
    const h=t.r*t.s*.86,x0=t.x-h,x1=t.x+h,y0=t.y-h,y1=t.y+h,z0=t.z-h,z1=t.z+h,G=t.g,lo=LO(),
      C=G?{rgb:'255,205,70',ed:'#fff0a8',core:'#ffffff',c2:'#ffe27a'}:{rgb:'255,72,64',ed:'#ffc2b4',core:'#fff3a0',c2:'#ffb04a'};
    const V=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]].map(v=>tc(...v));
    const FACES=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]],NRM=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,1,0],[0,-1,0]];
    if(!lo){c.save();c.globalCompositeOperation='lighter';c.fillStyle=GFX.rg(c,p[0],p[1],r*.3,r*2.6,[[0,`rgba(${C.rgb},.30)`],[1,`rgba(${C.rgb},0)`]]);c.fillRect(p[0]-r*2.7,p[1]-r*2.7,r*5.4,r*5.4);c.restore()}
    // glass body: every face see-through, the faces turned to you a bit stronger
    FACES.forEach((fc,k)=>{const n=NRM[k],cx=t.x+n[0]*h-cam.x,cy=t.y+n[1]*h-cam.y,cz=t.z+n[2]*h-cam.z,front=n[0]*cx+n[1]*cy+n[2]*cz<0;c.beginPath();poly(c,fc.map(q=>V[q]));
      c.fillStyle=`rgba(${C.rgb},${front?(lo?.45:.26):(lo?0:.12)})`;if(front||!lo)c.fill()});
    if(!lo){c.save();c.globalCompositeOperation='lighter';c.fillStyle=GFX.rg(c,p[0],p[1],0,r*1.1,[[0,`rgba(${C.rgb},.28)`],[1,`rgba(${C.rgb},0)`]]);c.fillRect(p[0]-r*1.2,p[1]-r*1.2,r*2.4,r*2.4);c.restore()}
    // bright edges (soft glow + sharp line)
    const ED=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],edges=()=>{c.beginPath();for(const [a,b] of ED)seg(c,V[a],V[b])};
    c.lineJoin='round';c.lineCap='round';if(!lo){edges();c.strokeStyle=`rgba(${C.rgb},.35)`;c.lineWidth=Math.max(2,r*.16);c.stroke()}
    edges();c.strokeStyle=C.ed;c.lineWidth=Math.max(1,r*.05);c.stroke();
    if(!lo&&r>9){c.beginPath();for(const k of [1/3,2/3]){seg(c,tc(x0+2*h*k,y0,z0),tc(x0+2*h*k,y1,z0));seg(c,tc(x0,y0+2*h*k,z0),tc(x1,y0+2*h*k,z0))}c.strokeStyle=`rgba(${C.rgb},.45)`;c.lineWidth=1;c.stroke()}
    if(t.life!=null&&t.max){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=Math.max(1.5,r*.12);c.beginPath();c.arc(p[0],p[1],r+Math.max(3,r*.25),-Math.PI/2,-Math.PI/2+TAU*Math.max(0,t.life/t.max));c.stroke()}};
  const drawShadow=(c,t)=>{if(!LO()){const q=tc(t.x,.02,t.z);if(q[2]>.3){const p=pr(q),rr=t.r*2.4*f/q[2],k=clamp(1-t.y/9,.2,1)*t.s;c.save();c.globalCompositeOperation='lighter';c.translate(p[0],p[1]);c.scale(1,.28);c.fillStyle=GFX.rg(c,0,0,0,rr,[[0,t.g?`rgba(255,200,70,${.32*k})`:`rgba(255,70,70,${.32*k})`],[1,'rgba(0,0,0,0)']]);c.fillRect(-rr,-rr,rr*2,rr*2);c.restore()}}return;const k=clamp(1-t.y/9,.15,1)*.28*t.s;c.beginPath();const pts=[];for(let i=0;i<12;i++){const a=i/12*TAU;pts.push(tc(t.x+Math.cos(a)*t.r*1.1,.01,t.z+Math.sin(a)*t.r*1.1))}poly(c,pts);c.fillStyle=`rgba(6,8,30,${k*1.4})`;c.fill()};
  const drawShard=(c,s)=>{const q=tc(s.x,s.y,s.z);if(q[2]<.2)return;const p=pr(q),r=s.sz*f/q[2];if(r<.6)return;c.save();c.globalAlpha=Math.min(1,(s.l-s.t)*3);c.translate(p[0],p[1]);c.rotate(s.a);c.scale(1,Math.max(.15,Math.abs(Math.cos(s.b))));
    c.fillStyle=s.col;c.beginPath();c.arc(0,0,r,0,1.9);c.arc(0,0,r*.4,1.9,0,true);c.closePath();c.fill();c.fillStyle='rgba(220,255,255,.55)';c.beginPath();c.arc(0,0,r,.2,.9);c.arc(0,0,r*.8,.9,.2,true);c.fill();c.restore()};
  // ---------- game ----------
  const say=(s,col='#fff',t=1.4)=>{msg={s,col,t}};
  const ball=(x,y,z,r,extra)=>Object.assign({x,y,z,r,s:0,g:state=='play'&&K()!='track'&&Math.random()<.08},extra||{});// g = golden ball, worth 3x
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
  const respawn=()=>{const k=K();if(k=='grid'||k=='gun')gridSpawn(.45);else if(k=='micro')gridSpawn(.2);else if(k=='six')gridSpawn(.36);else if(k=='moving')moveSpawn();
    else if(k=='long'&&targets.length<2)spawnT=Math.min(spawnT,.35);else if(k=='spider')spiderSpawn();else if(k=='reflex')spawnT=rnd(.25,.5);else if(k=='line')lineSpawn();else if(k=='flick')flickSpawn()};
  const newMode=m=>{mode=m;state='play';score=0;shots=0;hits=0;streak=0;timeT=60;targets=[];shards=[];cells=[];scoped=0;zoom=1;f=F0;kick=0;flash=0;spawnT=.5;holding=false;trig=false;pick=false;trackT=0;spiderC=0;gg=0;ggH=0;cd=0;queued=false;swT=0;rc=[0,0];rt=[0,0];holes=[];tracers=[];pops=[];
    cam={x:0,y:1.7,z:0,yaw:0,pitch:K()=='long'?.04:.06};const k=K();
    if(k=='grid'||k=='gun')for(let i=0;i<3;i++)gridSpawn(.45);else if(k=='micro')for(let i=0;i<3;i++)gridSpawn(.2);else if(k=='six')for(let i=0;i<6;i++)gridSpawn(.36);
    else if(k=='moving')for(let i=0;i<3;i++)moveSpawn();else if(k=='long'){longSpawn();longSpawn()}else if(k=='spider')spiderSpawn();else if(k=='track')trackSpawn();else if(k=='line')lineSpawn();else if(k=='flick')flickSpawn();
    say(k=='track'?(TCH?'HOLD 🔫 ON THE BALL':'HOLD THE MOUSE ON THE BALL'):k=='gun'?'5 HITS = NEXT WEAPON!':TCH?(wp().auto?'DRAG TO LOOK · HOLD 🔫 TO FIRE':'DRAG TO LOOK · TAP TO SHOOT'):'GO!',MODES[m].col,1.8);requestLock()};
  const requestLock=()=>{if(TCH)return;const cv=document.getElementById('cv');try{const p=cv?.requestPointerLock?.();p?.catch?.(()=>{})}catch(_){}};
  const dir=()=>[Math.sin(cam.yaw)*Math.cos(cam.pitch),Math.sin(cam.pitch),Math.cos(cam.yaw)*Math.cos(cam.pitch)];
  const shatter=t=>{for(let i=0;i<14;i++){const a=Math.random()*TAU,b=Math.random()*Math.PI-Math.PI/2,sp=rnd(2,5);
      shards.push({x:t.x,y:t.y,z:t.z,vx:Math.cos(a)*Math.cos(b)*sp,vy:Math.sin(b)*sp+2.5,vz:Math.sin(a)*Math.cos(b)*sp-1,a:Math.random()*TAU,va:rnd(-9,9),b:0,vb:rnd(-8,8),sz:t.r*rnd(.5,.85),t:0,l:rnd(.7,1.1),col:(t.g?['#ffd34a','#ffe88a','#f0a818','#fff3c0']:['#3fe0ef','#5ae6f2','#2cc8da','#7af0f8'])[i%4]})}};
  const paused=()=>pick||(!TCH&&lockOK&&!locked&&state=='play');
  const sub=(d,yo,po)=>{const y=cam.yaw+yo,p=cam.pitch+po;return[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)]};
  const rayHits=d=>{const o=[];for(const t of targets){if(t.s<.5)continue;const ox=t.x-cam.x,oy=t.y-cam.y,oz=t.z-cam.z,tca=ox*d[0]+oy*d[1]+oz*d[2];if(tca<0)continue;const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=t.r*t.s;if(d2<rr*rr)o.push([tca,t])}return o.sort((a,b)=>a[0]-b[0]).map(q=>q[1])};
  const rayHit=()=>rayHits(dir())[0]||null;
  // where a missed shot lands: the inside of the room, or the front/top of the ledge and blocks
  const rayWall=d=>{const r=R(),o=[cam.x,cam.y,cam.z],lo=[r.x0,0,r.z0],hi=[r.x1,r.y1,r.z1];let bt=1e9,ax=2,sg=-1;
    for(let i=0;i<3;i++)if(Math.abs(d[i])>1e-6){const t=((d[i]>0?hi[i]:lo[i])-o[i])/d[i];if(t<bt){bt=t;ax=i;sg=d[i]>0?-1:1}}
    if(r.ledge)for(const [a,b] of [[[r.x0,0,15.5],[r.x1,1.4,18]],[[4,1.4,16.2],[7,3.4,18]],[[7.3,1.4,16.2],[9.6,3,18]]]){let t0=-1e9,t1=1e9,k=0;
      for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(o[i]<a[i]||o[i]>b[i])t1=-1e9;continue}let u=(a[i]-o[i])/d[i],v=(b[i]-o[i])/d[i];if(u>v)[u,v]=[v,u];if(u>t0){t0=u;k=i}t1=Math.min(t1,v)}
      if(t0<t1&&t0>0&&t0<bt){bt=t0;ax=k;sg=d[k]>0?-1:1}}
    const p=o.map((v,i)=>v+d[i]*bt);p[ax]+=sg*.02;return{p,ax}};
  const shotSound=w=>{const n=w.n;
    if(n=='LASER'){SFX.tone(1900,.16,.16,'sawtooth',260);SFX.tone(2600,.08,.06,'sine',900)}
    else if(n=='PLASMA'){SFX.tone(760,.09,.12,'triangle',180);SFX.noise(.05,.08,5000,1,1500)}
    else if(n=='CROSSBOW'){SFX.tone(190,.12,.2,'triangle',70);SFX.noise(.08,.18,3200,2,700)}
    else if(n=='SMG'){SFX.noise(.08,.26,3000,.7,500);SFX.tone(150,.06,.12,'sine',60)}
    else if(n=='RIFLE'){SFX.noise(.12,.34,2400,.7,300);SFX.tone(110,.1,.2,'sine',42)}
    else if(n=='SHOTGUN'){SFX.noise(.34,.5,1700,.7,120);SFX.tone(80,.25,.32,'sine',30);setTimeout(()=>SFX.noise(.06,.14,2600,3),330);setTimeout(()=>SFX.noise(.06,.14,1900,3),450)}
    else if(n=='SNIPER'){SFX.noise(.45,.5,2200,.7,90);SFX.tone(70,.35,.34,'sine',26);}
    else{SFX.noise(.14,.38,2600,.7,300);SFX.tone(105,.12,.22,'sine',40)}};
  const setWeapon=i=>{return;i=(i+WP.length)%WP.length;if(K()=='gun'&&state=='play')return;if(i!=wsel){wsel=i;store.set('range-wp',i);SFX.noise(.05,.14,2400,3);SFX.tone(420,.04,.05,'square');trig=false}
    if(state=='play'){swT=.22;cd=Math.max(cd,.15);if(!canScope())scoped=0}};
  const brk=t=>{const p=1+Math.random()*.12;SFX.noise(.05,.2,6500,1.2,2500);SFX.tone(980*p,.06,.13,'triangle',1700*p);SFX.tone(160,.07,.14,'sine',60);
    setTimeout(()=>{SFX.tone(2400*p,.12,.06,'sine',2000*p);SFX.noise(.16,.09,7800,2,4200)},35);setTimeout(()=>SFX.tone(3150*p,.14,.04,'sine'),80)};
  const gotHit=(t,w)=>{hits++;streak++;const pts=Math.round((MODES[mode].pts+(streak>=5?5:0))*w.pm)*(t.g?3:1);score+=pts;api.add(pts);api.ev?.('hit');
    if(streak%10==0){say(streak+' IN A ROW!','#ffd34a',1);api.ev?.('streak',streak)}
    pops.push({x:t.x,y:t.y+t.r,z:t.z,t:0,s:'+'+pts,g:t.g});targets=targets.filter(q=>q!=t);brk(t);breaks.push({x:t.x,y:t.y,z:t.z,h:t.r*t.s*.86,g:t.g,t:0});if(t.g){SFX.tone(1570,.12,.12,'triangle');setTimeout(()=>SFX.tone(2100,.2,.12,'triangle'),90)}
    respawn();
    if(K()=='gun'&&++ggH>=5){ggH=0;gg++;swT=.22;cd=.25;scoped=0;trig=false;
      if(gg>=WP.length){gg=0;score+=100;api.add(100);say('ALL 8 WEAPONS! +100','#ffd34a',1.8)}else say(WP[gg].n+'!',WP[gg].lv?'#ff8a95':'#6cff9a',1);SFX.tone(660,.09,.12,'square');setTimeout(()=>SFX.tone(990,.14,.12,'square'),80)}};
  const fire=()=>{if(state!='play'||paused()||cd>0)return;const w=wp(),zf=1+(zoom-1)*.5;cd=w.cd;queued=false;shots++;kick=1;flash=.05;shotSound(w);
    const got=new Set(),n=w.pel||1;
    for(let i=0;i<n;i++){const a=i/(n-1||1)*TAU+shots,q=i&&w.spr?w.spr*(.45+.55*Math.random()):0,d=sub(0,Math.cos(a)*q/zf,Math.sin(a)*q/zf),hs=rayHits(d),used=w.pierce?hs:hs.slice(0,1);used.forEach(t=>got.add(t));
      let e;if(used.length&&!w.pierce)e=[used[0].x,used[0].y,used[0].z];else{const h=rayWall(d);e=h.p;}
      }
    // a few "in a row" is only broken by a shot that hits nothing
    if(got.size){const h0=hits;for(const t of got)gotHit(t,w);if(hits-h0>1){shots+=hits-h0-1;say(hits-h0+' IN ONE SHOT!','#6cff9a',1)}}else streak=0;
    if(w.up){spray++;rt[1]+=w.up/zf;rt[0]+=(w.auto?Math.sin(spray*.55)*w.side*1.6:(spray&1?1:-1)*w.side)/zf;sinceF=0}};
  // press / let go of the trigger
  const pull=()=>{if(state!='play'||paused())return;if(K()=='track'){holding=true;return}trig=true;if(cd>0&&cd<.16)queued=true;fire()};
  const release=()=>{holding=false;trig=false};
  const finish=()=>{state='done';endT=2;release();scoped=0;targets=[];const acc=shots?Math.round(hits/shots*100):0;if(score>best(mode))store.set('range-best-'+mode,score);if(shots>=10)api.ev?.('acc',acc);
    try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}SFX.tone(880,.15,.12,'triangle');setTimeout(()=>SFX.tone(1320,.25,.12,'triangle'),150)};
  const look=(dx,dy)=>{const k=.0022*sens/zoom;cam.yaw=clamp(cam.yaw+dx*k,-1.45,1.45);cam.pitch=clamp(cam.pitch-dy*k,-1.2,1.2);
    // pulling down against recoil counts: the view will not sink below where you were aiming
    if(dy>0&&rc[1]>0){const u=Math.min(rc[1],dy*k);rc[1]-=u;rt[1]=Math.max(0,rt[1]-u)}};
  const step=dt=>{T+=dt;if(msg){msg.t-=dt;if(msg.t<=0)msg=null}sensT=Math.max(0,sensT-dt);xhT=Math.max(0,xhT-dt);
    for(const s of shards){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.vy-=11*dt;if(s.y<.05){s.y=.05;s.vy*=-.3;s.vx*=.6;s.vz*=.6}s.a+=s.va*dt;s.b+=s.vb*dt}shards=shards.filter(s=>s.t<s.l);
    for(const a of [holes,tracers,pops])for(const q of a)q.t+=dt;holes=holes.filter(h=>h.t<7);tracers=tracers.filter(q=>q.t<q.l);pops=pops.filter(q=>q.t<.8);for(const b of breaks)b.t+=dt;breaks=breaks.filter(b=>b.t<.22);swT=Math.max(0,swT-dt);
    kick=Math.max(0,kick-dt*(wp().cd>.4?5:9));flash=Math.max(0,flash-dt);const k=K();
    const wz=scoped&&canScope()&&state=='play'?ZM():1;zoom+=(wz-zoom)*Math.min(1,dt*14);f=F0*zoom;
    if(state=='menu'){mS+=(mT-mS)*Math.min(1,dt*14);cam.yaw=Math.sin(T*.25)*.18;for(const t of targets){t.s=Math.min(1,t.s+dt*4);t.y=t.y0+Math.sin(T*1.4+t.x)*.25}return}
    if(state=='done'){endT-=dt;if(endT<=0&&endT>-50){endT=-99;const acc=shots?Math.round(hits/shots*100):0;api.end(`${MODES[mode].name}: ${hits} hits · ${acc}% accuracy · ${score} points`)}return}
    if(paused())return;
    cd=Math.max(0,cd-dt);sinceF+=dt;if(sinceF>.35)spray=0;if(k!='track'&&cd<=0&&((trig&&wp().auto)||queued))fire();
    {const fall=Math.exp(-dt*(sinceF<wp().cd+.03?2.6:8)),go=Math.min(1,dt*26);for(let i=0;i<2;i++){rt[i]*=fall;const m=(rt[i]-rc[i])*go;rc[i]+=m;if(i)cam.pitch=clamp(cam.pitch+m,-1.2,1.2);else cam.yaw=clamp(cam.yaw+m,-1.45,1.45)}}
    timeT-=dt;if(timeT<=0){timeT=0;return finish()}
    for(const t of targets)if(!(t.life!=null&&t.life<=0))t.s=Math.min(1,t.s+dt*8);
    if(k=='moving')for(const t of targets){t.turn-=dt;if(t.turn<0){t.turn=rnd(.5,1.5);const sp=Math.hypot(t.vx,t.vy)||4,a=Math.random()*TAU;t.vx=Math.cos(a)*sp;t.vy=Math.sin(a)*sp*.6;t.vz=rnd(-1,1)}
      t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;if(t.x<-7||t.x>7)t.vx*=-1;if(t.y<1.2||t.y>6.5)t.vy*=-1;if(t.z<8||t.z>15)t.vz*=-1;t.x=clamp(t.x,-7,7);t.y=clamp(t.y,1.2,6.5);t.z=clamp(t.z,8,15)}
    if(k=='line')for(const t of targets){t.x+=t.vx*dt;t.turn-=dt;if(t.turn<0||Math.abs(t.x)>7){t.vx*=-1;t.turn=rnd(.35,1.1);t.x=clamp(t.x,-7,7)}}
    if(k=='track')for(const t of targets){t.ph+=dt*DIFF.p(.7,1,1.3);t.x=Math.sin(t.ph*.9)*4.5+Math.sin(t.ph*2.3)*1.2;t.y=3.5+Math.sin(t.ph*1.3+1)*1.7}
    if(k=='track'&&holding){trackT-=dt;while(trackT<=0){trackT+=.1;shots++;kick=Math.max(kick,.35);flash=.03;if(rayHit()){hits++;score+=2;api.add(2);api.ev?.('hit');SFX.tone(1400+(hits%4)*120,.045,.07,'triangle',2000);SFX.noise(.025,.05,6000,1.5)}else SFX.noise(.03,.08,2400)}}
    if(k=='long'||k=='reflex'||k=='flick'){let gone=0;for(const t of targets){t.life-=dt;if(t.life<=0){t.gone=1;gone++;streak=0}}targets=targets.filter(t=>!t.gone);
      if(gone&&k=='flick')flickSpawn();if(gone&&k=='reflex')spawnT=rnd(.25,.5);
      if(k=='long'){spawnT-=dt;if(targets.length<2&&spawnT<=0){longSpawn();spawnT=rnd(.5,1.2)}}
      if(k=='reflex'&&!targets.length){spawnT-=dt;if(spawnT<=0)reflexSpawn()}}
    if(k=='walk'){cam.x=Math.sin(T*.9)*4.5;cam.y=1.7+Math.abs(Math.sin(T*5.5))*.06;
      for(const t of targets){t.life-=dt;if(t.bob)t.y=t.y0+Math.sin(T*t.bob*2+t.ph)*.8;if(t.life<=0){t.s-=dt*10;if(t.s<=0){t.gone=1;streak=0}}}targets=targets.filter(t=>!t.gone);
      spawnT-=dt;if(spawnT<=0&&targets.length<3){popSpawn();spawnT=rnd(.35,.8)*DIFF.p(1.3,1,.8)}}
    if(aa&&targets.length){const d=dir();let bt=null,ba=.16/zoom;for(const t of targets){if(t.s<.5)continue;const ox=t.x-cam.x,oy=t.y-cam.y,oz=t.z-cam.z,L=Math.hypot(ox,oy,oz),an=Math.acos(clamp((ox*d[0]+oy*d[1]+oz*d[2])/L,-1,1));if(an<ba){ba=an;bt=t}}
      if(bt){const ox=bt.x-cam.x,oy=bt.y-cam.y,oz=bt.z-cam.z,q=Math.min(1,dt*6);cam.yaw+=(Math.atan2(ox,oz)-cam.yaw)*q;cam.pitch+=(Math.atan2(oy,Math.hypot(ox,oz))-cam.pitch)*q}}
    const ks=1.6*dt/zoom;if(keys.ArrowLeft)cam.yaw-=ks;if(keys.ArrowRight)cam.yaw+=ks;if(keys.ArrowUp)cam.pitch+=ks;if(keys.ArrowDown)cam.pitch-=ks;cam.yaw=clamp(cam.yaw,-1.45,1.45);cam.pitch=clamp(cam.pitch,-1.2,1.2)};
  // ---------- the weapon in your hands ----------
  const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const GX=650,GY=362,GS=1.4,VX=(W/2-GX)/GS,VY=(H/2-GY)/GS;// every long gun points at the crosshair
  const GP=(x,y,z=0)=>[VX+(x-VX)/(1+z),VY+(y-VY)/(1+z)];
  const muzzle=w=>w==WP[0]?[628+w.mz[0]*1.4,318+w.mz[1]*1.4]:(p=>[GX+p[0]*GS,GY+p[1]*GS])(GP(...w.mz));
  const drawGun=c=>{const w=wp(),old=w==WP[0],k=kick*w.kk,bob=(K()=='walk'?Math.sin(T*11)*3:0)+(swT/.22)**2*150;c.save();c.translate((old?628:GX)+k*6,(old?318:GY)-k*16+bob);c.rotate(-k*.12);c.scale(1.4,1.4);
    const skin=(x0,y0,x1,y1)=>lg(c,x0,y0,x1,y1,[[0,'#e2ad89'],[.5,'#c88a68'],[1,'#985c42']]);
    const Q=(pts,col)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=col;c.fill()};
    const fing=(pts,r,nail)=>{c.lineJoin='round';c.lineCap='round';const P=()=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))};
      P();c.strokeStyle='#7e4630';c.lineWidth=r*2+2.2;c.stroke();P();c.strokeStyle=skin(0,pts[0][1]-r,0,pts[0][1]+r);c.lineWidth=r*2;c.stroke();
      c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]-r*.45):c.moveTo(p[0],p[1]-r*.45));c.strokeStyle='rgba(255,228,205,.3)';c.lineWidth=r*.55;c.stroke();
      for(let i=1;i<pts.length-1;i++){c.strokeStyle='rgba(110,55,35,.45)';c.lineWidth=1.2;c.beginPath();c.arc(pts[i][0],pts[i][1],r*.75,-.9,.9);c.stroke()}
      if(nail){const p=pts[pts.length-1],q=pts[pts.length-2],a=Math.atan2(p[1]-q[1],p[0]-q[0]);c.save();c.translate(p[0]-Math.cos(a)*r*.2,p[1]-Math.sin(a)*r*.2-r*.25);c.rotate(a);c.fillStyle='#f0cdb6';c.beginPath();c.ellipse(0,0,r*.7,r*.5,0,0,TAU);c.fill();c.restore()}};
    const RTL=[0,0],RTR=[46,0],RBL=[0,52],FTL=[-46,-38],FTR=[-16,-38],FBL=[-46,-4],FBR=[-16,-4];
    const grip=gc=>{if(!old)Q([[3,46],[43,46],[47,66],[1,70]],lg(c,0,46,0,70,[[0,GFX.shade(gc,-.1)],[1,GFX.shade(gc,-.4)]]));
    c.strokeStyle='#17181b';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-4,62);c.quadraticCurveTo(-28,94,4,106);c.stroke();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();c.moveTo(-6,64);c.quadraticCurveTo(-27,92,2,103);c.stroke();
    c.fillStyle='#0c0c0e';c.fillRect(-6,70,4,16);
    // grip with texture, beavertail and magazine release
    c.fillStyle=lg(c,0,0,52,0,[[0,GFX.shade(gc,.06)],[.6,gc],[1,GFX.shade(gc,-.35)]]);c.beginPath();c.moveTo(2,62);c.lineTo(44,58);c.lineTo(58,180);c.lineTo(12,186);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.06)';for(let y=84;y<170;y+=6)for(let x=10+(y-60)*.07;x<46+(y-60)*.07;x+=6)c.fillRect(x,y,2,2);
    c.fillStyle='#1d1e22';c.beginPath();c.moveTo(36,56);c.quadraticCurveTo(58,58,56,72);c.lineTo(42,66);c.closePath();c.fill();c.fillStyle='#2a2b30';c.fillRect(3,72,6,10);
    };
    let mz;
    if(old){mz=L(L(FTL,FTR,.5),L(FBL,FBR,.5),.5);mz=[mz[0]-6,mz[1]-4];
    // forearm and the support hand behind the grip
    c.fillStyle=skin(60,90,140,170);c.beginPath();c.moveTo(66,92);c.quadraticCurveTo(110,112,150,170);c.lineTo(70,170);c.closePath();c.fill();
    c.fillStyle=skin(-70,110,10,170);c.beginPath();c.moveTo(-64,170);c.quadraticCurveTo(-58,124,-24,112);c.quadraticCurveTo(4,106,14,124);c.lineTo(18,170);c.closePath();c.fill();
    // frame under the slide, rail and trigger guard
    Q([RBL,[0,70],[-40,24],FBL],'#141518');Q([[0,52],[42,52],[42,64],[0,70]],'#121316');
    c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;for(let i=1;i<6;i++){const a=L(RBL,FBL,.45+i*.08),b=L([0,70],[-40,24],.45+i*.08);c.beginPath();c.moveTo(a[0],a[1]+3);c.lineTo(b[0],b[1]-2);c.stroke()}
    grip('#17181c');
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
    }else{mz=GP(...w.mz);
    // boxes and tubes drawn in perspective, far parts first. x,y,w,h,near,far,colour
    const B=(x,y,bw,h,z0,z1,col)=>{const a=GP(x,y,z0),b=GP(x+bw,y,z0),d=GP(x+bw,y+h,z0),e=GP(x,y+h,z0),A=GP(x,y,z1),F=GP(x+bw,y,z1),E=GP(x,y+h,z1);
      Q([a,A,E,e],lg(c,a[0],a[1],e[0],e[1],[[0,GFX.shade(col,-.12)],[1,GFX.shade(col,-.45)]]));Q([a,b,F,A],GFX.shade(col,.22));Q([a,b,d,e],lg(c,a[0],a[1],d[0],d[1],[[0,GFX.shade(col,.1)],[1,GFX.shade(col,-.3)]]));
      c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=.9;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()};
    const C=(x,y,r,z0,z1,col,end)=>{const p=GP(x,y,z0),q=GP(x,y,z1),r0=r/(1+z0),r1=r/(1+z1),an=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2,ux=Math.cos(an),uy=Math.sin(an);
      const gr=lg(c,p[0]+ux*r0,p[1]+uy*r0,p[0]-ux*r0,p[1]-uy*r0,[[0,GFX.shade(col,.1)],[.3,GFX.shade(col,.45)],[.6,col],[1,GFX.shade(col,-.55)]]);
      c.fillStyle=gr;c.beginPath();c.arc(q[0],q[1],r1,0,TAU);c.fill();Q([[p[0]+ux*r0,p[1]+uy*r0],[q[0]+ux*r1,q[1]+uy*r1],[q[0]-ux*r1,q[1]-uy*r1],[p[0]-ux*r0,p[1]-uy*r0]],gr);
      c.fillStyle=end||GFX.shade(col,-.2);c.beginPath();c.arc(p[0],p[1],r0,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=.9;c.stroke()};
    const strip=(x,y0,y1,z0,z1,col)=>{c.shadowColor=col;c.shadowBlur=10;Q([GP(x,y0,z0),GP(x,y0,z1),GP(x,y1,z1),GP(x,y1,z0)],col);c.shadowBlur=0};
    // support hand: arm from below, fingers wrapped around the front part of the gun
    const hold=(z,x,yt,yb)=>{const m=GP(x+18,yb,z),r=10/(1+z)+2;c.fillStyle=skin(m[0]-30,m[1],m[0]+40,m[1]+90);c.beginPath();c.moveTo(m[0]-22,m[1]+2);c.quadraticCurveTo(m[0]-34,m[1]+60,m[0]-40,190);c.lineTo(m[0]+42,190);c.quadraticCurveTo(m[0]+30,m[1]+50,m[0]+24,m[1]);c.closePath();c.fill();
      for(let i=3;i>=0;i--){const zz=z-.16+i*.13,a=GP(x+16,yb+5,zz),b=GP(x-3,yb+2,zz),d=GP(x-5,(yt+yb)/2,zz);fing([a,b,d],r*.62,0)}};
    // main arm
    c.fillStyle=skin(60,90,140,170);c.beginPath();c.moveTo(66,92);c.quadraticCurveTo(110,112,150,170);c.lineTo(70,170);c.closePath();c.fill();
    const n=w.n;
    if(n=='LASER'){C(22,22,6,.5,.95,'#d8d4dc');for(const z of [.88,.76,.64])C(22,22,11,z-.04,z,'#e11d2e');B(6,8,32,30,.05,.52,'#efecf2');strip(5.6,18,24,.1,.5,'#ff4757');B(14,2,16,7,.15,.45,'#c4162a');B(2,6,40,48,0,.12,'#d9d5de');c.fillStyle='#ff4757';c.shadowColor='#ff4757';c.shadowBlur=12;c.beginPath();c.arc(22,26,8,0,TAU);c.fill();c.shadowBlur=0;c.fillStyle='#ffd0d5';c.beginPath();c.arc(20,24,3,0,TAU);c.fill();grip('#c4162a')}
    else if(n=='PLASMA'){C(22,26,11,.85,1.15,'#2b2f3a','#4af0ff');B(4,8,36,36,.35,.9,'#343947');strip(3.6,14,20,.42,.86,'#4af0ff');strip(3.6,28,34,.42,.86,'#4af0ff');hold(.68,4,10,46);B(12,0,20,9,.1,.6,'#1d2029');B(0,6,44,48,0,.35,'#414759');strip(-.4,20,32,.08,.3,'#4af0ff');c.fillStyle='#0e2a33';c.beginPath();c.roundRect(9,15,26,22,4);c.fill();c.fillStyle='#4af0ff';for(let i=0;i<4;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(T*3+i));c.fillRect(12+i*5.5,33-i*4,4,1+i*4)}c.globalAlpha=1;grip('#232733')}
    else if(n=='CROSSBOW'){const l=GP(-96,10,.95),r=GP(140,10,.95),m=GP(22,16,.95),n0=GP(22,8,kick>.25?.9:.25);c.strokeStyle='#5a3a22';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(...l);c.quadraticCurveTo(m[0],m[1]-26,...r);c.stroke();c.strokeStyle='#a87444';c.lineWidth=4;c.stroke();
      B(10,18,24,20,.15,1,'#7a5030');hold(.62,8,20,40);c.strokeStyle='#efe6d2';c.lineWidth=1.6;c.beginPath();c.moveTo(...l);c.lineTo(...n0);c.lineTo(...r);c.stroke();if(cd<.18){C(22,13,2.4,.25,1.05,'#d8c49a');strip(18,6,12,.27,.42,'#e11d2e')}B(2,14,40,40,0,.18,'#8a5c38');B(15,4,14,10,.04,.12,'#23242a');grip('#5a3a22')}
    else if(n=='SMG'){C(22,26,5,.8,1,'#26282e');B(8,14,28,24,.4,.85,'#2f3239');for(const z of [.5,.62,.74])strip(7.6,20,30,z,z+.05,'#0c0d10');hold(.62,8,14,40);B(12,40,18,56,.24,.36,'#1b1c20');B(4,8,36,42,0,.4,'#3a3d45');B(17,0,10,9,.3,.36,'#141519');B(8,2,28,7,.02,.1,'#141519');grip('#1b1c20')}
    else if(n=='RIFLE'){C(22,26,4.5,1,1.45,'#22242a');C(22,26,7,1.35,1.45,'#15161a');B(17,4,10,16,1.02,1.06,'#15161a');B(7,12,30,28,.45,1.05,'#8d7a55');for(const z of [.55,.68,.81,.94])strip(6.6,20,28,z,z+.06,'#3b321f');hold(.72,7,12,42);B(10,42,22,52,.24,.38,'#23252b');B(3,8,38,44,0,.46,'#3a3d44');B(9,-14,26,23,.12,.3,'#1b1c21');c.fillStyle='rgba(120,220,255,.22)';c.fillRect(-1,-13,19,14);c.fillStyle='#ff2a3a';c.beginPath();c.arc(9,-6,1.6,0,TAU);c.fill();grip('#23252b')}
    else if(n=='SHOTGUN'){C(22,32,7,.5,1.2,'#2a2c32');C(22,19,8,.3,1.35,'#3c3f47');hold(.72+(cd>.2&&cd<.5?-.18:0),8,24,44);B(8,26,28,18,.55+(cd>.2&&cd<.5?-.18:0),.92+(cd>.2&&cd<.5?-.18:0),'#8a4f2a');B(4,8,36,44,0,.4,'#4a4d56');strip(3.6,18,28,.12,.3,'#15161a');C(22,8,2.5,1.28,1.34,'#ffd34a');B(12,3,20,6,.02,.36,'#2a2c32');grip('#8a4f2a')}
    else{C(22,24,4.5,.8,1.8,'#2a2d2a');C(22,24,8,1.66,1.8,'#17191a');B(8,16,28,26,.4,1,'#4d6142');hold(.7,8,16,44);B(2,10,40,44,0,.45,'#5a7050');B(18,0,9,12,.42,.48,'#17191a');B(18,0,9,12,.1,.16,'#17191a');C(22,-10,12,.5,.62,'#1b1d20');C(22,-10,8,.14,.55,'#26292d');C(22,-10,13,0,.14,'#1b1d20','#0c1416');c.fillStyle='rgba(110,200,255,.35)';c.beginPath();c.arc(22,-10,10,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(18,-14,3,0,TAU);c.fill();C(48,26,4,0,.08,'#b9bcc4');grip('#4d6142')}
    }
    // shooting hand: palm, fingers around the front, index on the trigger guard, thumb along the side
    c.fillStyle=skin(20,80,90,170);c.beginPath();c.moveTo(26,86);c.quadraticCurveTo(64,74,82,104);c.quadraticCurveTo(92,132,96,170);c.lineTo(14,170);c.quadraticCurveTo(10,124,18,100);c.closePath();c.fill();
    c.fillStyle='rgba(255,230,210,.18)';c.beginPath();c.ellipse(60,126,11,28,-.2,0,TAU);c.fill();c.strokeStyle='rgba(110,55,35,.3)';c.lineWidth=1.2;c.beginPath();c.moveTo(44,96);c.quadraticCurveTo(54,120,50,150);c.stroke();
    for(const y of[116,137,158])fing([[16,y],[2,y+1],[-8,y+6],[-11,y+12]],9);
    fing([[20,99],[4,97],[-10,93]],6.6,1);
    fing([[46,92],[28,82],[10,72],[-2,66]],7.6,1);
    if(flash>0&&w.fl){const a=Math.min(1,flash/.05),[mx,my]=mz,R0=80*w.fl,cc=w.fc||'255,200,90';c.globalAlpha=a;c.fillStyle=GFX.rg(c,mx,my,0,R0,[[0,'rgba(255,252,235,1)'],[.25,`rgba(${cc},.85)`],[1,`rgba(${cc},0)`]]);c.beginPath();c.arc(mx,my,R0,0,TAU);c.fill();
      if(!w.fc){c.fillStyle='#fff6d0';const q=w.fl;for(let i=0;i<5;i++){const an=i/5*TAU+T*13;c.beginPath();c.moveTo(mx,my);c.lineTo(mx+Math.cos(an)*36*q,my+Math.sin(an)*36*q);c.lineTo(mx+Math.cos(an+.35)*12*q,my+Math.sin(an+.35)*12*q);c.fill()}}c.globalAlpha=1}
    c.restore()};
  const drawHole=(c,h)=>{const disc=(r,col)=>{const pts=[];for(let i=0;i<9;i++){const a=i/9*TAU,u=Math.cos(a)*r,v=Math.sin(a)*r,p=[...h.p];p[h.ax==0?2:0]+=u;p[h.ax==1?2:1]+=v;pts.push(tc(...p))}c.beginPath();poly(c,pts);c.fillStyle=col;c.fill()};
    const far=K()=='long'?2.5:1,r=h.r*far;c.globalAlpha=Math.min(1,7-h.t);
    if(h.fc){disc(r*2.2,`rgba(${h.fc},${.35*Math.max(.25,1-h.t)})`);disc(r,'rgba(20,14,18,.75)');if(h.t<1){c.globalAlpha=1-h.t;disc(r*.6,`rgb(${h.fc})`)}}
    else{disc(r*1.7,'rgba(190,190,190,.35)');disc(r,'rgba(12,12,14,.9)');if(h.bolt){const a=tc(...h.p),q=[...h.p];q[h.ax]+=(h.ax==2?-1:h.ax==1?1:Math.sign(-h.p[0]))*.7;const b=tc(...q);if(a[2]>.2&&b[2]>.2){const p1=pr(a),p2=pr(b);c.strokeStyle='#d8c49a';c.lineWidth=2.4;c.beginPath();c.moveTo(...p1);c.lineTo(...p2);c.stroke();c.fillStyle='#e11d2e';c.beginPath();c.arc(...p2,3,0,TAU);c.fill()}}}c.globalAlpha=1};
  const drawTracer=(c,q)=>{const e=tc(...q.e);if(e[2]<.2)return;const p=pr(e),m=zoom<1.6?muzzle(q.w):[W/2,H/2+230],a=1-q.t/q.l,beam=q.w.pierce;c.lineCap='round';c.globalAlpha=a*(beam?.45:.35);c.strokeStyle=q.w.tr;c.lineWidth=beam?11:q.w.fc?7:4;c.beginPath();c.moveTo(...m);c.lineTo(...p);c.stroke();c.globalAlpha=a*.9;c.strokeStyle=beam||q.w.fc?'#fff':q.w.tr;c.lineWidth=beam?3:1.6;c.stroke();c.globalAlpha=1};
  const drawBreak=(c,b)=>{const k=b.t/.22,h=b.h*(1+k*.9),q=tc(b.x,b.y,b.z);if(q[2]<.3)return;const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>tc(b.x+v[0]*h,b.y+v[1]*h,b.z+v[2]*h));
    c.save();c.globalAlpha=1-k;c.globalCompositeOperation='lighter';c.beginPath();for(const [a,e] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])seg(c,V[a],V[e]);c.strokeStyle=b.g?'#ffe27a':'#ff8a7a';c.lineWidth=Math.max(1,2.2*(1-k)*f*b.h/q[2]*.08);c.stroke();
    if(!LO()){const p=pr(q),rr=b.h*2.6*f/q[2]*(.6+k);c.fillStyle=GFX.rg(c,p[0],p[1],0,rr,[[0,b.g?'rgba(255,220,120,.5)':'rgba(255,120,110,.5)'],[1,'rgba(0,0,0,0)']]);c.fillRect(p[0]-rr,p[1]-rr,rr*2,rr*2)}c.restore()};
  const drawPop=(c,q)=>{const e=tc(q.x,q.y+q.t*1.2,q.z);if(e[2]<.2)return;const p=pr(e);c.globalAlpha=Math.min(1,(.8-q.t)*3);c.textAlign='center';c.font=`bold ${q.g?24:17}px "Russo One",sans-serif`;c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(q.s,p[0],p[1]);c.fillStyle=q.g?'#ffd34a':'#fff';c.fillText(q.s,p[0],p[1]);c.globalAlpha=1;c.textAlign='left'};
  // ---------- HUD ----------
  const banner=(c,x,y,w,h)=>{c.beginPath();c.moveTo(x+12,y);c.lineTo(x+w-12,y);c.lineTo(x+w,y+h/2);c.lineTo(x+w-12,y+h);c.lineTo(x+12,y+h);c.lineTo(x,y+h/2);c.closePath();
    c.fillStyle=lg(c,0,y,0,y+h,[[0,'rgba(150,20,38,.92)'],[1,'rgba(80,8,20,.92)']]);c.fill();c.strokeStyle='rgba(255,120,130,.35)';c.lineWidth=1;c.stroke()};
  const drawHUD=c=>{const y=50,acc=shots?Math.round(hits/shots*100):0;
    {const by=H-100,tt=Math.max(0,timeT),mm=Math.floor(tt/60),ss=Math.floor(tt%60),cs=Math.floor(tt*100%100),tx=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'.'+String(cs).padStart(2,'0');
      c.textAlign='center';c.fillStyle='rgba(255,255,255,.6)';c.font='600 11px Outfit,sans-serif';c.fillText(MODES[mode].name+(streak>=5&&K()!='track'?'  ·  🔥 '+streak+' IN A ROW':''),480,by-8);
      c.font='bold 17px "Russo One",sans-serif';const tw=c.measureText(tx).width;const col=timeT<10?'#ff6b7a':'#46c2ff';
      c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(480-tw/2-14,by+9,6.5,0,TAU);c.moveTo(480-tw/2-14,by+2.5);c.lineTo(480-tw/2-14,by-1);c.moveTo(480-tw/2-14,by+9);c.lineTo(480-tw/2-11,by+6);c.stroke();
      c.fillStyle=col;c.fillText(tx,480+4,by+15);c.fillStyle='rgba(70,194,255,.35)';c.fillRect(480-150,by+24,300,2);c.fillStyle=col;c.fillRect(480-150,by+24,300*clamp(tt/60,0,1),2);
      c.font='bold 38px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.35)';c.strokeText(score,480,by+66);c.fillStyle='#fff';c.fillText(score,480,by+66);
      c.font='bold 11px "Russo One",sans-serif';c.fillStyle='rgba(255,255,255,.85)';c.fillText('POINTS',480,by+82);
      c.textAlign='left';c.font='bold 15px "Russo One",sans-serif';c.fillStyle='#fff';c.fillText(acc+'%',560,by+58);c.font='600 10px Outfit,sans-serif';c.fillStyle='rgba(255,255,255,.6)';c.fillText('ACCURACY',560,by+72);c.textAlign='center'}
    if(aa&&state=='play'){c.fillStyle='#6cff9a';c.font='bold 11px "Russo One",sans-serif';c.textAlign='center';c.fillText('🎯 AUTO AIM ON',480,110)}
    if(sensT>0){c.fillStyle='#fff';c.font='bold 15px "Russo One",sans-serif';c.fillText('SENSITIVITY '+sens.toFixed(1),480,H*.7)}
    if(xhT>0){c.fillStyle='#fff';c.font='bold 15px "Russo One",sans-serif';c.fillText('CROSSHAIR: '+XN[xh],480,H*.7-22)}
    if(canScope()&&!scoped&&state=='play'&&!paused()){c.fillStyle='rgba(255,255,255,.8)';c.font='600 13px Outfit,sans-serif';c.textAlign='left';c.fillText(TCH?'Tap 🔭 to zoom':'Right-click or Z to zoom',16,H-86);c.textAlign='center'}
    if(!TCH&&locked&&state=='play'){c.textAlign='left';c.fillStyle='rgba(255,255,255,.55)';c.font='600 11px Outfit,sans-serif';c.fillText('ESC: pause & settings  ·  C: crosshair  ·  T: auto aim  ·  G: graphics  ·  − / +: sensitivity',14,H-12);c.textAlign='center'}
    if(state=='play'&&!paused()&&K()=='gun'){const w=wp();c.textAlign='left';c.fillStyle='rgba(10,6,8,.6)';c.beginPath();c.roundRect(12,H-76,196,44,10);c.fill();sil(c,18,H-68,w,56,28);c.fillStyle='#fff';c.font='bold 14px "Russo One",sans-serif';c.fillText(w.n,82,H-57);
      c.fillStyle=w.lv?'#ff8a95':'#6cff9a';c.font='600 11px Outfit,sans-serif';c.fillText(K()=='gun'?`${ggH}/5 hits · gun ${gg+1} of 8`:(w.lv?'RECOIL '+'▮'.repeat(w.lv)+'▯'.repeat(3-w.lv):'NO RECOIL')+(TCH?'':' · 1–8'),82,H-41);c.textAlign='center'}
    if(msg){c.globalAlpha=Math.min(1,msg.t*2);c.font='bold 30px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(msg.s,480,H*.3);c.fillStyle=msg.col;c.fillText(msg.s,480,H*.3);c.globalAlpha=1}
    c.textAlign='left'};
  // little side-view pictures of the weapons for the picker
  const SIL={PISTOL:[['#c9ccd4',4,8,34,8],['#8d919b',26,14,10,16],['#8d919b',12,16,14,4]],LASER:[['#efecf2',10,8,28,10],['#ff4757',2,10,10,4],['#ff4757',14,12,18,2],['#c4162a',28,16,9,14]],
    PLASMA:[['#5a6278',14,6,34,14],['#4af0ff',2,9,14,7],['#4af0ff',18,9,20,3],['#3a4050',36,18,8,12]],CROSSBOW:[['#a87444',8,12,46,6],['#c98f58',10,1,5,28],['#e11d2e',2,13,10,2],['#7a5030',38,16,8,12]],
    SMG:[['#9da2ad',12,8,32,10],['#767b86',4,11,10,4],['#767b86',18,16,6,14],['#767b86',34,16,8,12]],RIFLE:[['#9da2ad',2,11,16,3],['#b39a6a',14,8,16,9],['#9da2ad',28,7,18,11],['#767b86',28,17,7,12],['#767b86',44,9,12,10],['#767b86',32,2,9,5]],
    SHOTGUN:[['#9da2ad',2,8,32,4],['#767b86',4,13,28,3],['#b0683a',12,12,14,7],['#9da2ad',30,7,14,11],['#b0683a',42,10,14,11]],SNIPER:[['#9da2ad',0,12,24,3],['#7f9c70',18,10,26,8],['#c9ccd4',22,2,18,5],['#7f9c70',42,11,14,11],['#767b86',30,18,6,8]]};
  const sil=(c,x,y,w,bw,bh)=>{const k=Math.min(bw/58,bh/31);for(const [col,a,b,ww,hh] of SIL[w.n]){c.fillStyle=col;c.beginPath();c.roundRect(x+a*k,y+b*k,ww*k,hh*k,1.6*k);c.fill()}};
  // crosshair styles: 0 plus, 1 cross, 2 dot, 3 circle, 4 plus + dot, 5 T, 6 circle + dot, then corners, diamond, arrow, x + dot, long lines, tripod, brackets, heart, star. It never moves when you shoot.
  const xhair=(c,x,y,st,col,s=1)=>{const g=0;const ln=(x1,y1,x2,y2)=>{c.moveTo(x+x1*s,y+y1*s);c.lineTo(x+x2*s,y+y2*s)};
    const path=()=>{c.beginPath();const a=4+g,b=11+g;
      if(st==0||st==4){ln(-b,0,-a,0);ln(a,0,b,0);ln(0,-b,0,-a);ln(0,a,0,b)}
      if(st==1||st==10)for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]])ln(sx*a*.75,sy*a*.75,sx*b*.75,sy*b*.75);
      if(st==5){ln(-b,0,-a,0);ln(a,0,b,0);ln(0,a,0,b)}
      if(st==3||st==6){c.moveTo(x+(8+g)*s,y);c.arc(x,y,(8+g)*s,0,TAU)}
      if(st==7)for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){c.moveTo(x+sx*9*s,y+sy*4*s);c.lineTo(x+sx*9*s,y+sy*9*s);c.lineTo(x+sx*4*s,y+sy*9*s)}
      if(st==8){c.moveTo(x,y-10*s);c.lineTo(x+10*s,y);c.lineTo(x,y+10*s);c.lineTo(x-10*s,y);c.closePath()}
      if(st==9){c.moveTo(x-8*s,y+10*s);c.lineTo(x,y);c.lineTo(x+8*s,y+10*s)}
      if(st==11){ln(-20,0,-5,0);ln(5,0,20,0);ln(0,-20,0,-5);ln(0,5,0,20)}
      if(st==12)for(let i=0;i<3;i++){const q=-Math.PI/2+i*TAU/3;ln(Math.cos(q)*4,Math.sin(q)*4,Math.cos(q)*12,Math.sin(q)*12)}
      if(st==13)for(const k of [-1,1]){c.moveTo(x+k*6*s,y-9*s);c.lineTo(x+k*11*s,y-9*s);c.lineTo(x+k*11*s,y+9*s);c.lineTo(x+k*6*s,y+9*s)}
      if(st==14){c.moveTo(x,y+10*s);c.bezierCurveTo(x-18*s,y-2*s,x-9*s,y-14*s,x,y-5*s);c.bezierCurveTo(x+9*s,y-14*s,x+18*s,y-2*s,x,y+10*s);c.closePath()}
      if(st==15){for(let i=0;i<10;i++){const q=-Math.PI/2+i*TAU/10,r=(i&1?5:12)*s;c[i?'lineTo':'moveTo'](x+Math.cos(q)*r,y+Math.sin(q)*r)}c.closePath()}};
    c.lineCap='round';c.lineJoin='round';if(s>=1){c.save();c.globalCompositeOperation='lighter';path();c.strokeStyle=col;c.globalAlpha=.18;c.lineWidth=6*s;c.stroke();c.restore()}path();c.strokeStyle='rgba(0,0,0,.42)';c.lineWidth=3.4*s;c.stroke();path();c.strokeStyle=col;c.lineWidth=1.8*s;c.stroke();
    if([2,4,6,7,8,10,13,14,15].includes(st)){const r=st==2?2.6:st>10?1.4:1.8;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(x,y,(r+1)*s,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,r*s,0,TAU);c.fill()}};
  const drawCross=c=>xhair(c,W/2,H/2,xh,XC[xc],1);
  // ---------- top bar: crosshair + sensitivity ----------
  const XP={x:104,y:8,w:28,h:32},XV={x:136,y:8,w:40,h:32},XQ={x:180,y:8,w:28,h:32},CB={x:216,y:8,w:32,h:32},AB={x:256,y:8,w:150,h:32},
    PX=i=>({x:62+(i%8)*106,y:104+(i>7?98:0),w:96,h:88}),PC=i=>({x:306+i*44,y:316,w:36,h:36}),PD={x:W/2-80,y:376,w:160,h:44},WR=i=>({x:44+i*109.5,y:454,w:105,h:62}),SM={x:618,y:8,w:28,h:32},SP={x:820,y:8,w:28,h:32},ST={x:652,y:8,w:162,h:32};
  const AA={x:852,y:52,w:100,h:34},GQ={x:852,y:92,w:100,h:34};const inR=(r,x,y)=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h;
  const showTop=()=>state!='play'||paused()||TCH||!locked;
  const setSens=v=>{sens=clamp(Math.round(v*10)/10,.2,3);store.set('range-sens',sens);sensT=state=='play'?1.2:0};
  const setX=i=>{xh=(i+XN.length)%XN.length;store.set('range-xh',xh);xhT=state=='play'?1.2:0;SFX.tone(900,.03,.05,'square')};
  const armsOK=()=>false;
  const wpHit=(x,y)=>{if(armsOK())for(let i=0;i<WP.length;i++)if(inR(WR(i),x,y)){setWeapon(i);return true}return false};
  const pickHit=(x,y)=>{for(let i=0;i<XN.length;i++)if(inR(PX(i),x,y))return setX(i);for(let i=0;i<XC.length;i++)if(inR(PC(i),x,y)){xc=i;store.set('range-xc',i);SFX.tone(1000,.03,.05,'square');return}
    if(wpHit(x,y))return;if(inR(PD,x,y)){pick=false;SFX.tone(700,.05,.06,'square')}};
  const topHit=(x,y)=>{if(y>44)return false;if(inR(XP,x,y)){setX(xh-1);return true}if(inR(XQ,x,y)||inR(XV,x,y)){setX(xh+1);return true}if(inR(AB,x,y)){pick=true;release();SFX.tone(700,.05,.06,'square');return true}
    if(inR(CB,x,y)){xc=(xc+1)%XC.length;store.set('range-xc',xc);SFX.tone(1000,.03,.05,'square');return true}
    if(inR(SM,x,y)){setSens(sens-.1);return true}if(inR(SP,x,y)){setSens(sens+.1);return true}
    if(inR(ST,x,y)){sDrag=true;setSens(.2+(x-ST.x-6)/(ST.w-12)*2.8);return true}return x<410||x>520};
  const togAA=()=>{aa=!aa;store.set('range-aa',aa);say(aa?'AUTO AIM ON':'AUTO AIM OFF','#ffd34a',1.1);SFX.tone(aa?1100:700,.04,.06,'square')};
  const chip=(c,r,on)=>{c.fillStyle=on?'rgba(225,29,46,.35)':'rgba(255,255,255,.06)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,8);c.fill();c.strokeStyle=on?'#ff4757':'rgba(255,255,255,.18)';c.lineWidth=on?2:1;c.stroke()};
  const drawAA=c=>{c.fillStyle=aa?'rgba(20,70,40,.92)':'rgba(10,6,8,.85)';c.beginPath();c.roundRect(AA.x,AA.y,AA.w,AA.h,10);c.fill();c.strokeStyle=aa?'#6cff9a':'rgba(255,255,255,.25)';c.lineWidth=aa?2:1;c.stroke();c.textAlign='center';c.fillStyle='#fff';c.font='bold 10px "Russo One",sans-serif';c.fillText('🎯 AUTO AIM',AA.x+AA.w/2,AA.y+14);c.fillStyle=aa?'#6cff9a':'rgba(255,255,255,.6)';c.font='bold 11px "Russo One",sans-serif';c.fillText(aa?'ON':'OFF',AA.x+AA.w/2,AA.y+28);c.textAlign='left'};
  const togGQ=()=>{const b=document.getElementById('gfq');if(b)b.click();else if(typeof RFX!='undefined')RFX.set(LO()?'high':'low');say(LO()?'FAST GRAPHICS (LESS LAG)':'HIGH GRAPHICS','#ffd34a',1.1);SFX.tone(900,.04,.06,'square')};
  const drawGQ=c=>{const lo=LO();c.fillStyle=lo?'rgba(80,60,10,.92)':'rgba(10,6,8,.85)';c.beginPath();c.roundRect(GQ.x,GQ.y,GQ.w,GQ.h,10);c.fill();c.strokeStyle=lo?'#ffd34a':'rgba(255,255,255,.25)';c.lineWidth=lo?2:1;c.stroke();c.textAlign='center';c.fillStyle='#fff';c.font='bold 10px "Russo One",sans-serif';c.fillText('GRAPHICS',GQ.x+GQ.w/2,GQ.y+14);c.fillStyle=lo?'#ffd34a':'rgba(255,255,255,.6)';c.font='bold 11px "Russo One",sans-serif';c.fillText(lo?'⚡ FAST':'✨ HIGH',GQ.x+GQ.w/2,GQ.y+28);c.textAlign='left'};
  const drawTop=c=>{drawAA(c);drawGQ(c);c.fillStyle='rgba(10,6,8,.8)';c.beginPath();c.roundRect(8,4,406,40,12);c.fill();c.beginPath();c.roundRect(520,4,432,40,12);c.fill();
    c.fillStyle='#ffb3bb';c.font='bold 11px "Russo One",sans-serif';c.textAlign='left';c.fillText('CROSSHAIR',18,29);
    for(const [r,t] of [[XP,'‹'],[XQ,'›']]){chip(c,r,0);c.fillStyle='#fff';c.font='bold 20px "Russo One",sans-serif';c.textAlign='center';c.fillText(t,r.x+r.w/2,r.y+22)}chip(c,XV,1);xhair(c,XV.x+20,XV.y+16,xh,XC[xc],.75);
    c.fillStyle='#e11d2e';c.beginPath();c.roundRect(AB.x,AB.y,AB.w,AB.h,8);c.fill();c.fillStyle='#fff';c.font='bold 12px "Russo One",sans-serif';c.textAlign='center';c.fillText('ALL CROSSHAIRS',AB.x+AB.w/2,29);c.textAlign='left';
    chip(c,CB,0);c.fillStyle=XC[xc];c.beginPath();c.arc(CB.x+16,CB.y+16,9,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#ffb3bb';c.font='bold 11px "Russo One",sans-serif';c.fillText('SENSITIVITY',530,29);
    for(const [r,t] of [[SM,'−'],[SP,'+']]){chip(c,r,0);c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.textAlign='center';c.fillText(t,r.x+r.w/2,r.y+22)}
    const tx=ST.x+6,tw=ST.w-12,u=(sens-.2)/2.8;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(tx,ST.y+14,tw,5,3);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.roundRect(tx,ST.y+14,tw*u,5,3);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(tx+tw*u,ST.y+16.5,7,0,TAU);c.fill();c.fillStyle='#fff';c.font='bold 14px "Russo One",sans-serif';c.textAlign='left';c.fillText(sens.toFixed(1),SP.x+36,29)};
  // weapon strip (main menu, pause and crosshair screen)
  const drawArms=c=>{if(!armsOK())return;WP.forEach((w,i)=>{const r=WR(i),on=i==wsel;c.fillStyle=on?'rgba(70,12,24,.96)':'rgba(16,10,14,.9)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,10);c.fill();c.strokeStyle=on?'#ff4757':'rgba(255,255,255,.16)';c.lineWidth=on?2.5:1;c.stroke();
      sil(c,r.x+27,r.y+5,w,52,26);c.textAlign='center';c.fillStyle='#fff';c.font='bold 12px "Russo One",sans-serif';c.fillText(w.n,r.x+r.w/2,r.y+43);c.fillStyle=w.lv?'#ff8a95':'#6cff9a';c.font='600 10.5px Outfit,sans-serif';c.fillText(w.lv?'RECOIL '+'▮'.repeat(w.lv)+'▯'.repeat(3-w.lv):'NO RECOIL',r.x+r.w/2,r.y+56)});c.textAlign='left'};
  const drawPick=c=>{c.fillStyle='rgba(8,5,9,.93)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='bold 28px "Russo One",sans-serif';c.fillText('PICK YOUR CROSSHAIR',W/2,84);
    XN.forEach((n,i)=>{const r=PX(i);chip(c,r,i==xh);xhair(c,r.x+r.w/2,r.y+36,i,XC[xc],1.35);c.fillStyle=i==xh?'#fff':'#c9b6ba';c.font='600 11px Outfit,sans-serif';c.textAlign='center';c.fillText(n,r.x+r.w/2,r.y+78)});
    XC.forEach((k,i)=>{const r=PC(i);chip(c,r,i==xc);c.fillStyle=k;c.beginPath();c.arc(r.x+18,r.y+18,11,0,TAU);c.fill()});
    c.fillStyle='#e11d2e';c.beginPath();c.roundRect(PD.x,PD.y,PD.w,PD.h,22);c.fill();c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.textAlign='center';c.fillText('✓ DONE',W/2,PD.y+29);c.textAlign='left';drawArms(c)};
  const SCOPE=GFX.mk(W,H,c=>{const r=230;c.fillStyle='#050506';c.beginPath();c.rect(0,0,W,H);c.arc(W/2,H/2,r,0,TAU,true);c.fill('evenodd');
    c.strokeStyle='#121214';c.lineWidth=12;c.beginPath();c.arc(W/2,H/2,r,0,TAU);c.stroke();c.fillStyle=GFX.rg(c,W/2,H/2,r*.65,r,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.5)']]);c.beginPath();c.arc(W/2,H/2,r,0,TAU);c.fill();
    c.strokeStyle='#0a0a0a';c.lineWidth=1.4;c.beginPath();c.moveTo(W/2-r,H/2);c.lineTo(W/2+r,H/2);c.moveTo(W/2,H/2-r);c.lineTo(W/2,H/2+r);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(W/2-r,H/2);c.lineTo(W/2-r*.3,H/2);c.moveTo(W/2+r*.3,H/2);c.lineTo(W/2+r,H/2);c.moveTo(W/2,H/2+r*.3);c.lineTo(W/2,H/2+r);c.stroke();
    c.fillStyle='#ff2a3a';c.beginPath();c.arc(W/2,H/2,2.2,0,TAU);c.fill()});
  const drawScope=c=>{const a=clamp((zoom-1)/Math.max(1,ZM()-1),0,1);if(a<.05)return;c.globalAlpha=a;c.drawImage(SCOPE,0,0,W,H);c.globalAlpha=1};
  const LB={x:W/2-290,y:134,w:580,h:H-134-30},RH=62,MR=i=>({x:LB.x,y:LB.y+i*RH-mS,w:LB.w-16,h:RH-8}),mMax=()=>Math.max(0,MODES.length*RH-8-LB.h),
    seeSel=()=>{const y=sel*RH;if(y<mT)mT=y;if(y+RH-8>mT+LB.h)mT=y+RH-8-LB.h;mT=clamp(mT,0,mMax())};let mS=0,mT=0,mDrag=null;
  const drawMenu=c=>{
    c.fillStyle=GFX.lg(c,0,0,0,H,[[0,'rgba(8,10,34,.78)'],[.3,'rgba(10,14,44,.45)'],[.75,'rgba(10,14,44,.45)'],[1,'rgba(8,10,34,.85)']]);c.fillRect(0,0,W,H);
    c.textAlign='center';c.save();c.globalCompositeOperation='lighter';c.fillStyle=GFX.rg(c,W/2,84,0,240,[[0,'rgba(90,120,255,.25)'],[1,'rgba(90,120,255,0)']]);c.fillRect(W/2-260,0,520,180);c.restore();
    c.font='bold 36px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.35)';c.strokeText('CRIMZO RANGE',W/2,92);c.fillStyle='#fff';c.fillText('CRIMZO RANGE',W/2,92);
    c.fillStyle='#9fb4ff';c.font='600 14px Outfit,sans-serif';c.fillText('3D aim trainer · '+MODES.length+' drills · scroll and pick one',W/2,118);c.textAlign='left';
    c.save();c.beginPath();c.roundRect(LB.x-6,LB.y-6,LB.w+12,LB.h+12,16);c.fillStyle='rgba(10,14,40,.55)';c.fill();c.strokeStyle='rgba(140,160,255,.18)';c.lineWidth=1;c.stroke();c.beginPath();c.rect(LB.x-6,LB.y-2,LB.w+12,LB.h+4);c.clip();
    MODES.forEach((m,i)=>{const r=MR(i),on=i==sel;if(r.y+r.h<LB.y-4||r.y>LB.y+LB.h+4)return;
      c.fillStyle=on?'rgba(40,52,120,.95)':'rgba(22,28,70,.88)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,14);c.fill();c.strokeStyle=on?m.col:'rgba(160,180,255,.16)';c.lineWidth=on?2.5:1;c.stroke();
      if(on){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.strokeStyle=m.col;c.lineWidth=7;c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,14);c.stroke();c.restore()}
      c.fillStyle=m.col;c.beginPath();c.roundRect(r.x+10,r.y+10,4,r.h-20,2);c.fill();
      c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.roundRect(r.x+22,r.y+8,38,38,10);c.fill();c.font='22px sans-serif';c.textAlign='center';c.fillText(m.icon,r.x+41,r.y+35);c.textAlign='left';
      c.fillStyle=m.col;c.font='bold 16px "Russo One",sans-serif';c.fillText(m.name,r.x+72,r.y+23);const nw=c.measureText(m.name).width;
      if(m.nw){c.fillStyle='#e11d2e';c.beginPath();c.roundRect(r.x+80+nw,r.y+10,34,15,7);c.fill();c.fillStyle='#fff';c.font='bold 9px "Russo One",sans-serif';c.fillText('NEW',r.x+86+nw,r.y+21)}
      c.fillStyle='#c9d3ff';c.font='500 12.5px Outfit,sans-serif';c.fillText(m.d,r.x+72,r.y+41);
      c.textAlign='right';c.fillStyle='#ffd34a';c.font='bold 12px "Russo One",sans-serif';c.fillText('BEST '+best(i),r.x+r.w-14,r.y+23);
      c.fillStyle=on?'#fff':'rgba(255,255,255,.4)';c.font=on?'bold 11px "Russo One",sans-serif':'600 11px Outfit,sans-serif';c.fillText(on?(TCH?'TAP TO PLAY ▶':'CLICK TO PLAY ▶'):(i<9?'key '+(i+1):i==9?'key 0':''),r.x+r.w-14,r.y+41);c.textAlign='left'});
    c.restore();
    // fade at the top/bottom edge of the list and a scroll bar
    c.fillStyle=GFX.lg(c,0,LB.y+LB.h-26,0,LB.y+LB.h+6,[[0,'rgba(10,14,40,0)'],[1,'rgba(10,14,40,.9)']]);c.fillRect(LB.x-6,LB.y+LB.h-26,LB.w+12,32);
    if(mS>2){c.fillStyle=GFX.lg(c,0,LB.y-6,0,LB.y+20,[[0,'rgba(10,14,40,.9)'],[1,'rgba(10,14,40,0)']]);c.fillRect(LB.x-6,LB.y-6,LB.w+12,26)}
    {const tot=MODES.length*RH-8,th=Math.max(30,LB.h*LB.h/tot),ty=LB.y+(LB.h-th)*(mMax()?mS/mMax():0);c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.roundRect(LB.x+LB.w-6,LB.y,5,LB.h,3);c.fill();c.fillStyle='rgba(160,180,255,.7)';c.beginPath();c.roundRect(LB.x+LB.w-6,ty,5,th,3);c.fill()}
    if(mS<mMax()-2){c.textAlign='center';c.fillStyle='rgba(200,215,255,.85)';c.font='bold 12px "Russo One",sans-serif';c.fillText('▼  SCROLL FOR MORE  ▼',W/2,LB.y+LB.h-4);c.textAlign='left'}
    c.textAlign='center';c.fillStyle='rgba(255,255,255,.6)';c.font='600 12px Outfit,sans-serif';c.fillText(TCH?'Swipe the list up and down · tap a drill to start':'Scroll with the mouse wheel or ↑ ↓ · click a drill (or Enter) to start',W/2,H-10);c.textAlign='left'};
  const drawPause=c=>{c.fillStyle='rgba(6,4,8,.6)';c.fillRect(0,52,W,H-52);c.textAlign='center';c.fillStyle='#fff';c.font='bold 34px "Russo One",sans-serif';c.fillText('PAUSED',W/2,H/2-10);c.font='600 16px Outfit,sans-serif';c.fillStyle='#ffb3bb';c.fillText(K()=='gun'?'Change the crosshair or sensitivity at the top':'Change your crosshair or sensitivity at the top',W/2,H/2+22);c.fillStyle='#fff';c.fillText('Click the game to continue',W/2,H/2+48);c.textAlign='left';drawArms(c)};
  const drawDone=c=>{const acc=shots?Math.round(hits/shots*100):0;c.fillStyle='rgba(16,10,14,.9)';c.beginPath();c.roundRect(W/2-170,H/2-90,340,170,18);c.fill();c.strokeStyle=MODES[mode].col;c.lineWidth=2;c.stroke();c.textAlign='center';
    c.fillStyle=MODES[mode].col;c.font='bold 24px "Russo One",sans-serif';c.fillText("TIME'S UP!",W/2,H/2-52);c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.fillText(score+' points',W/2,H/2-14);
    c.font='600 15px Outfit,sans-serif';c.fillText(hits+' hits  ·  '+acc+'% accuracy',W/2,H/2+16);c.fillStyle='#ffd34a';c.fillText('Best: '+Math.max(best(mode),score),W/2,H/2+46);c.textAlign='left'};
  const inst={w:W,h:H,hover:true,
    reset(){state='menu';mode=0;score=0;shots=0;hits=0;streak=0;scoped=0;zoom=1;f=F0;msg=null;shards=[];holding=false;trig=false;pick=false;holes=[];tracers=[];pops=[];breaks=[];rc=[0,0];rt=[0,0];swT=0;kick=0;cam={x:0,y:1.7,z:0,yaw:0,pitch:.06};
      targets=[[-3,3.2,13],[0,4.2,13],[3,2.6,13],[-1.6,2,11],[1.8,5.4,12]].map(([x,y,z])=>Object.assign(ball(x,y,z,.45),{y0:y}));SFX.resume()},
    step,
    draw(c){if(TCH){const p=document.getElementById('pad'),v=state=='menu'||pick?'hidden':'';if(p&&p.style.visibility!=v)p.style.visibility=v}// the round buttons would cover the weapon list
      prep();drawRoom(c);for(const h of holes)drawHole(c,h);if(!LO())for(const t of targets)drawShadow(c,t);const sorted=[...targets].sort((a,b)=>b.z-a.z);for(const t of sorted)drawBall(c,t);for(const s of shards)drawShard(c,s);for(const q of tracers)drawTracer(c,q);for(const b of breaks)drawBreak(c,b);for(const q of pops)drawPop(c,q);
      if(pick)return drawPick(c);
      if(!LO())c.drawImage(vig(Math.round((c.getTransform().a||1)*4)/4),0,0,W,H);
      if(state=='menu'){drawMenu(c);drawTop(c);return}
      drawScope(c);if(zoom<1.6)drawCross(c);drawHUD(c);if(state=='done')drawDone(c);else if(paused())drawPause(c);if(showTop())drawTop(c)},
    key(code,down){keys[code]=down;if((code=='Space'||code=='KeyF'||code=='Enter')&&!down)release();if(!down)return;
      if(pick){if(code=='Enter'||code=='Space')pick=false;return}
      if(code=='KeyX'){setWeapon(wsel+1);return}if(state=='play'&&/^Digit[1-8]$/.test(code)){setWeapon(+code[5]-1);return}
      if(code=='Minus'||code=='Equal'||code=='BracketLeft'||code=='BracketRight'){setSens(sens+(code=='Minus'||code=='BracketLeft'?-.1:.1));sensT=1.5;return}
      if(code=='KeyT'){togAA();return}if(code=='KeyG'){togGQ();return}if(code=='KeyC'){setX(xh+1);xhT=1.5;return}if(code=='KeyV'){xc=(xc+1)%XC.length;store.set('range-xc',xc);xhT=1.5;return}
      if(state=='menu'){if(/^Digit[0-9]$/.test(code)){const n=+code[5];newMode(n==0?9:n-1)}if(code=='ArrowUp'){sel=(sel+MODES.length-1)%MODES.length;seeSel()}if(code=='ArrowDown'){sel=(sel+1)%MODES.length;seeSel()}if(code=='Enter'||code=='Space')newMode(sel);return}
      if(code=='Space'||code=='Enter'||code=='KeyF')pull();if((code=='KeyZ'||code=='KeyQ')&&canScope()&&!paused()){scoped=scoped?0:1;SFX.tone(scoped?900:600,.04,.06,'square')}},
    ptr(type,x,y,ev){
      if(type=='down'&&ev&&ev.pointerType=='mouse'&&ev.button!==0)return;
      if(sDrag){if(type=='move')setSens(.2+(x-ST.x-6)/(ST.w-12)*2.8);if(type=='up'||type=='leave')sDrag=false;return}
      if(pick){if(type=='down'){pickHit(x,y);drag=null}return}
      if(type=='down'&&(showTop()||state=='menu')&&inR(AA,x,y)){togAA();drag=null;return}
      if(type=='down'&&(showTop()||state=='menu')&&inR(GQ,x,y)){togGQ();drag=null;return}
      if(type=='down'&&showTop()&&topHit(x,y)){drag=null;return}
      if(type=='down'&&(state=='menu'||(paused()&&!TCH))&&wpHit(x,y))return;
      if(state=='menu'){const inL=x>LB.x&&x<LB.x+LB.w&&y>LB.y&&y<LB.y+LB.h,at=()=>MODES.findIndex((m,k)=>inR(MR(k),x,y));
        if(type=='down'){mDrag=inL?{y,t0:mT,mv:0}:null;return}
        if(type=='move'){if(mDrag&&(ev?ev.buttons||ev.pointerType!='mouse':1)){const d=y-mDrag.y;if(Math.abs(d)>6)mDrag.mv=1;if(mDrag.mv){mT=clamp(mDrag.t0-d,0,mMax());mS=mT}}else if(inL&&!TCH){const k=at();if(k>=0)sel=k}return}
        if(type=='up'||type=='leave'){const d=mDrag;mDrag=null;if(type=='up'&&d&&!d.mv&&inL){const k=at();if(k>=0){sel=k;newMode(k)}}}return}
      if(state!='play')return;
      if(TCH){if(type=='down')drag={x,y,x0:x,y0:y,t:performance.now()};else if(type=='move'&&drag){look((x-drag.x)*1.9,(y-drag.y)*1.9);drag.x=x;drag.y=y}
        else if(type=='up'&&drag){if(Math.hypot(x-drag.x0,y-drag.y0)<10&&performance.now()-drag.t<300&&K()!='track')fire();drag=null}return}
      if(type=='up'){release();return}
      if(type=='down'){if(!locked){const wasPaused=paused();requestLock();if(wasPaused)return}pull();return}
      if(type=='move'&&!locked&&!paused()){if(lastM)look((x-lastM.x)*1.2,(y-lastM.y)*1.2);lastM={x,y}}},
    look(dx,dy){if(state=='play'&&!paused())look(dx*.55,dy*.55)},
    wheel(d){if(state=='play'&&!paused())setWeapon(wsel+(d>0?1:-1))},
    menuWheel(d){if(state!='menu'||pick)return false;mT=clamp(mT+d*.6,0,mMax());return true},
    scope(on){if(state=='play'&&(!on||canScope()))scoped=on?1:0},
    lockChange(on){locked=on;if(on){lockOK=true;lastM=null}else{release();scoped=0}}};
  window.__rgG=inst;return inst;
}
if(!window.__rgL){window.__rgL=1;const G=()=>location.hash.includes('range')?window.__rgG:null;
  document.addEventListener('mousemove',e=>{const g=G();if(g&&document.pointerLockElement)g.look(e.movementX,e.movementY)});
  document.addEventListener('mousedown',e=>{const g=G();if(g&&e.button==2&&e.target.id=='cv')g.scope(true)});
  document.addEventListener('mouseup',e=>{if(e.button==2)G()?.scope(false)});
  document.addEventListener('wheel',e=>{const g=G();if(g&&e.target.id=='cv'&&g.menuWheel?.(e.deltaY))e.preventDefault()},{passive:false});
  let wt=0;document.addEventListener('wheel',e=>{const g=G();if(!g||!document.pointerLockElement||!e.deltaY)return;const n=performance.now();if(n-wt<120)return;wt=n;g.wheel(e.deltaY)},{passive:true});
  document.addEventListener('contextmenu',e=>{if(G()&&e.target.id=='cv')e.preventDefault()});
  document.addEventListener('pointerlockchange',()=>window.__rgG?.lockChange(!!document.pointerLockElement))}
CRIMZO.add({id:'range',isNew:true,name:'Crimzo Range',cat:'Action',make:range,
  pad:{l:[],r:[['🔭','KeyZ'],['🔫','Space']]},
  ctl:{pc:[['Mouse','Look around (click the game first)'],['Click','Shoot'],['Right-click / Z','Zoom (Sniper or Long Range)'],['Top bar / − +','Sensitivity'],['Top bar / C','Crosshair style'],['Top bar / T','Auto aim on / off'],['ESC','Pause']],
    touch:[['Drag the screen','Look around'],['Top bar','Auto aim on / off'],['Tap / 🔫','Shoot'],['🔭','Zoom (Sniper or Long Range)']]},
  blurb:'A 3D aim trainer with 12 modes, 8 weapons and 16 crosshairs. Shoot the glowing cube targets in a neon training room and watch them vanish. Pick a drill from the list and beat your best score.',
  how:'Pick a weapon and a mode. You have 60 seconds. Put the crosshair on a target and shoot. Every hit gives points, 5 in a row gives bonus points, and misses lower your accuracy %. Golden targets are worth 3 times the points. PISTOL, LASER, PLASMA and CROSSBOW have no recoil. SMG, RIFLE, SHOTGUN and SNIPER push your aim up, so pull back down while you fire. In GUN GAME every 5 hits gives you the next weapon. At the top you can choose from 16 crosshairs, their colour, and your sensitivity. In TRACKING there is no recoil: hold the mouse (or 🔫) and keep the crosshair on the target. With the SNIPER or in LONG RANGE, zoom with right-click (or 🔭). On a computer, click the game so the mouse turns your view. Press ESC to pause and change settings. Want help aiming? Turn on AUTO AIM at the top (or press T). It is off until you switch it on.',
  score:'Points',
  art:()=>frame('range',`<defs><pattern id="rgc" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#3a4796"/><rect width="10" height="10" fill="#33408a"/><rect x="10" y="10" width="10" height="10" fill="#33408a"/></pattern><pattern id="rgf" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#1c2352"/><rect width="12" height="12" fill="#262e66"/><rect x="12" y="12" width="12" height="12" fill="#262e66"/></pattern><radialGradient id="rgb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffb48a"/><stop offset=".35" stop-color="#ff5a46"/><stop offset="1" stop-color="#c0142e"/></radialGradient></defs>
    <rect width="320" height="200" fill="#262e66"/><path d="M0 0 L70 50 V140 L0 200Z" fill="#303c84"/><path d="M320 0 L250 50 V140 L320 200Z" fill="#33408a"/><rect x="70" y="50" width="180" height="90" fill="url(#rgc)"/><path d="M0 200 L70 140 H250 L320 200Z" fill="url(#rgf)"/><rect x="70" y="118" width="180" height="22" fill="#303c84"/>
    <circle cx="120" cy="88" r="15" fill="url(#rgb)"/><circle cx="178" cy="104" r="15" fill="url(#rgb)"/><circle cx="150" cy="70" r="15" fill="url(#rgb)"/><g fill="#ff8a6a"><path d="M196 64 a10 10 0 0 1 12 -6 l-3 5z"/><path d="M204 80 a9 9 0 0 1 10 4 l-6 1z"/><path d="M190 76 a8 8 0 0 1 4 -10 l1 6z"/></g>
    <g stroke="#fff" stroke-width="2"><path d="M160 94 V100 M160 108 V114 M150 104 H156 M164 104 H170"/></g>
    <circle cx="232" cy="92" r="20" fill="#e11d2e" opacity=".25"/><circle cx="232" cy="92" r="13" fill="#e11d2e"/><circle cx="232" cy="92" r="9" fill="#fff"/><circle cx="232" cy="92" r="5" fill="#e11d2e"/>
    <path d="M90 6 H150 L156 14 L150 22 H90Z M170 6 H230 L224 14 L230 22 H170Z" fill="#8e1424"/>`)});
