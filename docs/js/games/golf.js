// Crimzo Golf: a 3D golf course seen from behind the golfer. 9 holes, from short par 3s to long par 5s.
// Aim, pick a club, then HOLD to fill the power bar and LET GO to swing. You have to judge how much power each shot needs.
function golf(api){
  const W=800,H=450,TAU=Math.PI*2,G=9.81,{mk,lg,rg}=GFX,touch=matchMedia('(pointer:coarse)').matches;
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],rgb=a=>`rgb(${a[0]|0},${a[1]|0},${a[2]|0})`;
  let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;

  // ---------- clubs (max = carry in metres at full power with no wind) ----------
  const CLUBS=[{n:'Driver',max:230,ang:13},{n:'3 Wood',max:200,ang:15},{n:'5 Iron',max:170,ang:19},{n:'7 Iron',max:145,ang:24},{n:'9 Iron',max:120,ang:31},{n:'Wedge',max:90,ang:40},{n:'Sand Wedge',max:60,ang:50},{n:'Putter',max:22,putt:1}];
  const K=.0042,FR={green:.75,fringe:1.6,fairway:1.9,tee:1.9,rough:4.6,sand:9,water:9};
  const carry=(v,ang)=>{let x=0,y=0,vx=v*Math.cos(ang*Math.PI/180),vy=v*Math.sin(ang*Math.PI/180);const dt=.01;for(let i=0;i<4000;i++){const s=Math.hypot(vx,vy);vx-=K*s*vx*dt;vy-=(G+K*s*vy)*dt;x+=vx*dt;y+=vy*dt;if(y<0&&vy<0)return x}return x};
  for(const c of CLUBS){if(c.putt){c.v0=Math.sqrt(2*FR.green*c.max);continue}let a=5,b=150;for(let i=0;i<40;i++){const m=(a+b)/2;if(carry(m,c.ang)<c.max)a=m;else b=m}c.v0=(a+b)/2}

  // ---------- the course ----------
  let HOLES=[
    {par:3,len:140,dx:-6,bend:0,bunk:[[12,136,8,4],[-17,146,7,4]],water:[]},
    {par:4,len:300,dx:32,bend:30,bunk:[[34,205,10,5],[22,312,7,4],[44,298,6,4]],water:[]},
    {par:4,len:280,dx:-22,bend:-40,bunk:[[-34,286,7,4]],water:[[-6,175,28,12]]},
    {par:3,len:165,dx:8,bend:0,bunk:[[20,168,6,5]],water:[[4,95,40,26]]},
    {par:5,len:460,dx:-40,bend:36,bunk:[[34,240,12,6],[-30,452,8,5],[-52,468,6,4]],water:[[42,330,16,40]]},
    {par:4,len:330,dx:4,bend:-26,bunk:[[-20,190,9,5],[16,334,8,4],[-10,342,6,4]],water:[]},
    {par:3,len:185,dx:-14,bend:0,bunk:[[-2,172,14,4],[-28,188,6,5]],water:[[-36,120,22,30]]},
    {par:4,len:355,dx:46,bend:52,bunk:[[60,240,10,6],[36,360,8,4]],water:[[18,290,24,14]]},
    {par:5,len:490,dx:10,bend:-46,bunk:[[-40,260,12,6],[24,480,8,5],[-4,500,7,4]],water:[[-6,420,30,14]]}];
  const FW=32,GR=13;
  let hole,HI=0,path,trees,gc,slope,wind,fz0;
  const buildHole=i=>{HI=i;hole=HOLES[i];seed=11+i*97;const L=hole.len;
    path=[];for(let k=0;k<=60;k++){const t=k/60,u=1-t,x=2*u*t*hole.bend+t*t*hole.dx,z=2*u*t*L*.55+t*t*L;path.push([x,z])}
    gc=[hole.dx+(R()-.5)*4,L+2+(R()-.5)*3];fz0=hole.par==3?L*.6:44;
    trees=[];for(let k=1;k<path.length;k++){const [x0,z0]=path[k-1],[x1,z1]=path[k],dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;
      for(const s of [-1,1])for(let j=0;j<2;j++){if(R()<.35)continue;const off=s*(FW/2+10+R()*42),x=x0+nx*off+(R()-.5)*8,z=z0+nz*off+(R()-.5)*8;if(Math.hypot(x-gc[0],z-gc[1])<GR+12||Math.hypot(x,z)<16)continue;if(onWater(x,z))continue;trees.push({x,z,h:11+R()*9,v:(R()*3)|0})}}
    for(let j=0;j<26;j++){const a=-1.3+j/25*2.6,r=GR+26+R()*30;trees.push({x:gc[0]+Math.sin(a)*r,z:gc[1]+Math.cos(a)*r,h:12+R()*9,v:(R()*3)|0})}
    const sa=R()*TAU,sm=DIFF.p(.05,.11,.17)*(i==0?.5:1);slope=[Math.sin(sa)*sm,Math.cos(sa)*sm];
    const wa=R()*TAU,wm=(i==0?.4:1)*DIFF.p(1.5,3.5,6)*R();wind=[Math.sin(wa)*wm,Math.cos(wa)*wm]};
  const onWater=(x,z)=>hole.water.some(([wx,wz,rx,rz])=>((x-wx)/rx)**2+((z-wz)/rz)**2<1);
  const clDist=(x,z)=>{let best=1e9;for(let k=1;k<path.length;k++){const [ax,az]=path[k-1],[bx,bz]=path[k],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<best)best=d}return best};
  const surf=(x,z)=>{if(onWater(x,z))return'water';if(hole.bunk.some(([bx,bz,rx,rz])=>((x-bx)/rx)**2+((z-bz)/rz)**2<1))return'sand';const dg=Math.hypot(x-gc[0],z-gc[1]);if(dg<GR)return'green';if(dg<GR+3)return'fringe';
    if(Math.abs(x)<5&&z>-4&&z<4)return'tee';if(z>fz0&&clDist(x,z)<FW/2)return'fairway';return'rough'};
  const isOB=(x,z)=>z<-40||z>hole.len+70||clDist(x,z)>85;

  // ---------- art ----------
  const TREE=[0,1,2].map(v=>mk(160,220,(c)=>{c.fillStyle=lg(c,70,140,90,220,[[0,'#6a4424'],[1,'#3a2410']]);c.fillRect(72,128,16,92);
    const cols=v==2?['#1f5a30','#357a40','#4e9a52']:v==1?['#2a6a24','#418a30','#62aa40']:['#245e2a','#3a8236','#5aa64a'];
    for(let i=0;i<16;i++){const x=80+(Math.random()-.5)*(v==2?56:104),y=(v==2?34:56)+Math.random()*(v==2?112:84),r=v==2?20+Math.random()*14:24+Math.random()*22;c.fillStyle=rg(c,x-r*.35,y-r*.45,2,r,[[0,cols[2]],[.55,cols[1]],[1,cols[0]]]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}));
  const CACT=[0,1,2].map(v=>mk(160,220,c=>{const gC=lg(c,60,0,100,0,[[0,'#4a8a3a'],[.5,'#6aaa4a'],[1,'#3a7030']]);c.fillStyle=gC;c.beginPath();c.roundRect(66,30+v*10,28,190-v*10,14);c.fill();c.beginPath();c.roundRect(28,90,22,64,11);c.fill();c.fillRect(30,140,40,14);if(v!=1){c.beginPath();c.roundRect(110,70,22,72,11);c.fill();c.fillRect(90,128,30,14)}}));
  const TINT=(arr,f)=>arr.map(t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';f(c,t.width,t.height)}));
  const TREES_SNOW=TINT(TREE,(c,w,h)=>{c.fillStyle='rgba(225,235,248,.28)';c.fillRect(0,0,w,h);for(let k=0;k<26;k++){const x=20+Math.random()*(w-40),y=20+Math.random()*h*.5,r=6+Math.random()*9;c.fillStyle=rg(c,x,y-r*.3,1,r,[[0,'rgba(255,255,255,.95)'],[1,'rgba(240,246,252,0)']]);c.beginPath();c.ellipse(x,y,r*1.3,r*.7,0,0,TAU);c.fill()}});
  const TREES_DUSK=TINT(TREE,(c,w,h)=>{c.fillStyle='rgba(40,20,50,.45)';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,140,90,.18)';c.fillRect(0,0,w*.5,h)});
  const TSET=()=>[TREE,CACT,TREES_SNOW,TREES_DUSK][PAL.tree];
  const GRASS=mk(128,128,(c)=>{for(let i=0;i<900;i++){const x=Math.random()*128,y=Math.random()*128,l=2+Math.random()*4,v=Math.random();c.strokeStyle=v<.5?`rgba(20,60,10,${.18+Math.random()*.2})`:`rgba(210,255,160,${.1+Math.random()*.14})`;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*2,y-l);c.stroke()}});
  let GPAT=null;
  const CLOUD=mk(200,80,(c)=>{for(let i=0;i<12;i++){const x=30+Math.random()*140,y=40+Math.random()*20-(Math.abs(x-100)<40?10:0),r=14+Math.random()*16;c.fillStyle=rg(c,x-r*.3,y-r*.4,1,r,[[0,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}});
  const CL=[...Array(9)].map((_,i)=>({a:i/9*TAU+R(),e:.12+R()*.16,s:.8+R()*.8}));
  let SKY_T=[64,136,222],SKY_B=[196,226,250],HAZE=[200,222,236];
  // ---------- courses: each has its own 9 holes and colours ----------
  const LINKS=HOLES;
  const gen=(sd,water,sand)=>{let q=sd;const r=()=>(q=(q*16807)%2147483647)/2147483647,pars=[4,3,5,4,3,4,5,3,4];return pars.map((par,i)=>{const len=par==3?130+r()*60|0:par==4?270+r()*95|0:440+r()*70|0,dx=(r()-.5)*90|0,bend=par==3?0:(r()-.5)*110|0;
      const bunk=[],wat=[];const nb=1+(r()*sand|0);for(let k=0;k<nb;k++){const near=k%2==0,z=near?len+(r()-.5)*16:len*(.55+r()*.2),x=(near?dx:bend*.6+dx*.3)+(r()<.5?-1:1)*(near?14+r()*6:18+r()*10);bunk.push([x|0,z|0,6+r()*7|0,4+r()*2|0])}
      if(r()<water){const z=par==3?len*.55:len*(.45+r()*.3),x=(par==3?dx*.5:bend*.5+dx*.25)+(r()-.5)*30,rx=par==3?30+r()*12:14+r()*16,rz=par==3?20+r()*8:10+r()*20;if(Math.hypot(x-dx,z-len)>rz+26)wat.push([x|0,z|0,rx|0,rz|0])}
      return{par,len,dx,bend,bunk,water:wat}})};
  const COURSES=[
    {name:'Crimzo Links',sub:'Green parkland · lakes',holes:LINKS,pal:{sky:[[64,136,222],[196,226,250]],haze:[200,222,236],hills:[[150,176,196],[92,128,96],[60,100,58]],g0:[70,120,52],g1:'#4a8a38',g2:'#3c7a2c',rough:[78,138,58],fw:[[104,172,72],[92,160,64]],tee:[110,178,80],bk:[70,120,50],sand:[[226,206,152],[238,222,176]],wb:[64,104,52],wat:[[46,110,170],[70,140,200]],fr:[96,168,70],grn:[[120,196,88],[132,206,98]],ga:.75,tree:0}},
    {name:'Desert Canyon',sub:'Dry and windy · huge bunkers',holes:gen(4242,.35,4),pal:{sky:[[58,122,208],[246,214,168]],haze:[238,214,180],hills:[[214,160,110],[190,128,86],[160,104,68]],g0:[196,158,104],g1:'#c49a62',g2:'#b08852',rough:[192,156,104],fw:[[156,172,86],[146,162,78]],tee:[150,170,88],bk:[176,140,92],sand:[[236,208,156],[246,222,178]],wb:[150,150,90],wat:[[40,150,190],[70,180,215]],fr:[134,170,82],grn:[[118,184,88],[130,196,98]],ga:.4,tree:1}},
    {name:'Frost Valley',sub:'Snowy mountains · icy lakes',holes:gen(9191,.7,3),pal:{sky:[[120,140,170],[224,232,242]],haze:[226,232,240],hills:[[236,242,250],[200,212,226],[160,176,194]],g0:[226,232,240],g1:'#dfe6ee',g2:'#d2dbe6',rough:[228,234,242],fw:[[138,180,140],[128,170,130]],tee:[140,184,142],bk:[208,218,230],sand:[[244,248,252],[255,255,255]],wb:[190,206,222],wat:[[150,196,228],[186,220,242]],fr:[126,176,130],grn:[[126,190,128],[140,202,140]],ga:.25,tree:2,snow:1}},
    {name:'Twilight Bay',sub:'Sunset by the sea · tricky water',holes:gen(5577,.9,3),pal:{sky:[[52,34,110],[255,158,108]],haze:[232,160,130],hills:[[150,96,130],[90,62,100],[56,46,72]],g0:[60,96,60],g1:'#3e6e3c',g2:'#325c32',rough:[64,112,60],fw:[[92,150,70],[82,138,62]],tee:[96,152,72],bk:[60,100,52],sand:[[222,190,150],[234,206,168]],wb:[56,90,60],wat:[[60,90,170],[110,120,200]],fr:[84,144,66],grn:[[104,172,82],[116,184,92]],ga:.6,tree:3,dusk:1}}];
  let CI=+store.get('golf-course',0)||0,PAL=COURSES[0].pal,pickSel=CI;
  const setCourse=i=>{CI=i;const C0=COURSES[i];HOLES=C0.holes;PAL=C0.pal;SKY_T=PAL.sky[0];SKY_B=PAL.sky[1];HAZE=PAL.haze;GPAT=null};

  // ---------- 3D helpers ----------
  let F=560,ex=0,ey=2,ez=-6,yaw=0,pit=0,ch=1,sh=0,cp=1,sp=0,HY=210,C;
  const cam=(x,y,z)=>{const dx=x-ex,dy=y-ey,dz=z-ez,X=dx*ch-dz*sh,Z1=dx*sh+dz*ch;return[X,dy*cp-Z1*sp,dy*sp+Z1*cp]};
  const scr=r=>[W/2+F*r[0]/r[2],HY-F*r[1]/r[2]];
  const clip=q=>{const o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ai=a[2]>.4,bi=b[2]>.4;if(ai)o.push(a);if(ai!=bi){const k=(.4-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,.4])}}return o.length>2?o:null};
  const pathQ=q=>{const cl=clip(q);if(!cl)return false;C.beginPath();cl.forEach((r,i)=>{const p=scr(r);i?C.lineTo(p[0],p[1]):C.moveTo(p[0],p[1])});C.closePath();return true};
  const haze=(c,d)=>rgb(mix(c,HAZE,clamp((d-40)/900,0,.85)));
  const gpoly=(pts,col,d)=>{const q=pts.map(p=>cam(p[0],0,p[1]));if(q.every(r=>r[2]<=.4))return;if(pathQ(q)){C.fillStyle=typeof col=='string'?col:haze(col,d);C.fill()}};
  const ell=(x,z,rx,rz,n=28)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*TAU)*rx,z+Math.sin(i/n*TAU)*rz]);
  const camDist=(x,z)=>Math.hypot(x-ex,z-ez);

  // ---------- state ----------
  let ball,last,aim,club,state,t,pw,pdir,lastP=null,stroke,total,rel,msg,trail,camP,camL,swing,parts,holed,keys={},btn=null,drag=null,shotStart;
  const say=(text,sub='',col='#fff',dur=2)=>{msg={text,sub,col,t:dur}};
  const toPin=()=>Math.hypot(gc[0]-ball.x,gc[1]-ball.z);
  const pickClub=()=>{const s=surf(ball.x,ball.z),d=toPin();if(s=='green'||(s=='fringe'&&d<26))return 7;if(s=='sand'&&d<70)return 6;for(let i=6;i>=0;i--)if(CLUBS[i].max>=d*1.02)return i;return 0};
  const address=()=>{state='aim';pw=0;pdir=1;swing={ph:'addr',b:0,t:0};aim=Math.atan2(gc[0]-ball.x,gc[1]-ball.z);club=pickClub();trail=[]};
  const startHole=i=>{buildHole(i);ball={x:0,y:0,z:0,vx:0,vy:0,vz:0,roll:false};stroke=0;holed=false;address();camP=null;
    const wk=Math.hypot(wind[0],wind[1]);say('HOLE '+(i+1)+'  ·  PAR '+hole.par,hole.len+' m'+(wk>.5?'  ·  wind '+wk.toFixed(1)+' m/s':''),'#fff',2.6)};

  // ---------- shot ----------
  const hit=()=>{const c=CLUBS[club],lie=surf(ball.x,ball.z),p=pw;lastP=p;stroke++;last={x:ball.x,z:ball.z};shotStart={x:ball.x,z:ball.z};
    let a=aim;if(p>.93&&!c.putt)a+=(Math.random()-.5)*(p-.9)*1.6;
    if(c.putt){const v=p*c.v0;ball.vx=Math.sin(a)*v;ball.vz=Math.cos(a)*v;ball.vy=0;ball.roll=true;SFX.tone(420,.05,.2,'triangle',300)}
    else{const lf=lie=='rough'?.86:lie=='sand'?(club==6?.92:.6):1,v=p*c.v0*lf,el=(c.ang+(lie=='sand'?5:0))*Math.PI/180;ball.vx=Math.sin(a)*Math.cos(el)*v;ball.vz=Math.cos(a)*Math.cos(el)*v;ball.vy=Math.sin(el)*v;ball.roll=false;ball.y=.02;
      SFX.noise(.06,.35,5000,1,1500);SFX.tone(900,.05,.15,'sine',500);if(lie=='sand')splash(ball.x,ball.z,[230,210,160],22);else if(lie!='tee')splash(ball.x,ball.z,[80,140,50],10)}
    state='fly';t=0};
  const splash=(x,z,col,n)=>{for(let i=0;i<n;i++)parts.push({x,y:.05,z,vx:(Math.random()-.5)*3,vy:1+Math.random()*3,vz:(Math.random()-.2)*3,t:.6+Math.random()*.6,col})};
  const penalty=(text,sub)=>{stroke++;ball.x=last.x;ball.z=last.z;ball.y=0;ball.vx=ball.vy=ball.vz=0;say(text,sub,'#ff6b5b',2.2);state='rest';t=0};
  const finishHole=()=>{holed=true;state='holed';t=0;const d=stroke-hole.par,names={'-3':'ALBATROSS!','-2':'EAGLE!','-1':'BIRDIE!','0':'PAR','1':'BOGEY','2':'DOUBLE BOGEY'};
    const nm=stroke==1?'HOLE IN ONE!':names[d]||('+'+d);const pts=stroke==1?500:clamp((hole.par+3-stroke)*50,10,300);total+=stroke;rel+=d;api.add(pts);api.ev?.('hole');if(d<=0)api.ev?.('par');if(d<0)api.ev?.('birdie');
    say(nm,stroke+(stroke==1?' stroke':' strokes')+'  ·  +'+pts+' points',d<0?'#6cff9a':d==0?'#fff':'#ffc857',3);SFX.tone(660,.12,.2,'sine',990);setTimeout(()=>SFX.tone(990,.2,.2,'sine',1320),140)};

  const physics=dt=>{const b=ball;
    if(!b.roll){const rx=b.vx-wind[0],rz=b.vz-wind[1],s=Math.hypot(rx,b.vy,rz);b.vx-=K*s*rx*dt;b.vz-=K*s*rz*dt;b.vy-=(G+K*s*b.vy)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      if(t%.04<dt)trail.push([b.x,b.y,b.z]);if(trail.length>40)trail.shift();
      if(b.y<=0){b.y=0;const s2=surf(b.x,b.z);
        if(s2=='water'){splash(b.x,b.z,[150,200,255],30);SFX.noise(.4,.3,1500,1,300);return penalty('WATER!','+1 penalty stroke · play again from where you hit')}
        if(isOB(b.x,b.z))return penalty('OUT OF BOUNDS','+1 penalty stroke');
        if(Math.hypot(b.x-gc[0],b.z-gc[1])<.16&&Math.hypot(b.vx,b.vz)<9)return finishHole();
        const rest=s2=='green'?.3:s2=='sand'?.05:s2=='rough'?.18:.32,keep=s2=='green'?.62:s2=='sand'?.15:s2=='rough'?.42:.6;
        if(s2=='sand')splash(b.x,b.z,[230,210,160],14);else SFX.tone(160,.04,.12,'sine',90);
        b.vy=-b.vy*rest;b.vx*=keep;b.vz*=keep;if(b.vy<1.2){b.vy=0;b.roll=true}}}
    else{const s2=surf(b.x,b.z);if(s2=='water'){splash(b.x,b.z,[150,200,255],24);return penalty('WATER!','+1 penalty stroke')}
      const sp=Math.hypot(b.vx,b.vz),fr=FR[s2]||2;let ax=0,az=0;if(s2=='green'){ax=slope[0];az=slope[1]}
      const dec=Math.min(sp,fr*dt);if(sp>0){b.vx-=b.vx/sp*dec;b.vz-=b.vz/sp*dec}b.vx+=ax*dt;b.vz+=az*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;
      const dh=Math.hypot(b.x-gc[0],b.z-gc[1]),sp2=Math.hypot(b.vx,b.vz);
      if(dh<.12+(sp2<1.4?.06:0)){if(sp2<2.1)return finishHole();const k=.55;b.vx*=k;b.vz*=k;const nx=(b.x-gc[0])/dh,nz=(b.z-gc[1])/dh,tg=b.vx*nx+b.vz*nz;b.vx-=nx*tg*.6;b.vz-=nz*tg*.6;SFX.tone(700,.03,.1,'square')}
      if(isOB(b.x,b.z))return penalty('OUT OF BOUNDS','+1 penalty stroke');
      if(sp2<.04&&(s2!='green'||Math.hypot(ax,az)<fr*.9)){b.vx=b.vz=0;state='rest';t=0;
        const d=toPin(),s3=surf(b.x,b.z),moved=Math.hypot(b.x-shotStart.x,b.z-shotStart.z);say(s3=='green'?(d<1?'Tap-in!':'On the green'):s3=='sand'?'In the bunker':s3=='rough'?'In the rough':s3=='fairway'?'Fairway':'',CLUBS[club].putt?'':Math.round(moved)+' m shot · '+Math.round(d)+' m to go','#fff',1.6)}}};

  // ---------- golfer (drawn as a jointed figure, seen from the side) ----------
  const ik=(ax,ay,bx,by,l1,l2,bend)=>{const dx=bx-ax,dy=by-ay,d=Math.min(l1+l2-.001,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[ax+Math.cos(a+bend*c)*l1,ay+Math.sin(a+bend*c)*l1]};
  const pose=()=>{const sw=swing;let th,hg,turn=0,fin=0;const A0=-75,H0=8;
    if(sw.ph=='addr'||sw.ph=='back'){const b=sw.b;th=A0-165*b;hg=H0-100*Math.min(1,b*1.25);turn=b}
    else if(sw.ph=='down'){const k=clamp(sw.t/.24,0,1),e=k*k;const b=sw.b;th=A0-165*b*(1-e);hg=(H0-100*Math.min(1,b*1.25))*(1-Math.max(0,(k-.55)/.45))+H0*Math.max(0,(k-.55)/.45);turn=b*(1-e)}
    else{const k=clamp(sw.t/.55,0,1),e=1-(1-k)*(1-k);th=A0+195*e;hg=H0+70*e;fin=e}
    return{th:th*Math.PI/180,hg:hg*Math.PI/180,turn,fin}};
  const drawGolfer=(fx,fy,s)=>{const P=pose(),c=C,X=x=>fx+x*s,Y=y=>fy-y*s;
    const hip=[-.14+P.fin*.05,.94+P.fin*.04],sho=[.02-P.turn*.05+P.fin*.0,1.4+P.fin*.12-P.turn*.02],head=[sho[0]+.1-P.fin*.08,sho[1]+.18+P.fin*.03];
    const hand=[sho[0]+Math.cos(P.th)*.6,sho[1]+Math.sin(P.th)*.6],ca=P.th+P.hg,head2=[hand[0]+Math.cos(ca)*.92,hand[1]+Math.sin(ca)*.92];
    const L=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w*s;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke()};
    // shadow
    c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(X(.05),fy,.55*s,.12*s,0,0,TAU);c.fill();
    // tapered limb with rounded ends
    const T2=(a,b,w1,w2,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=col;c.beginPath();c.moveTo(X(a[0]+nx*w1/2),Y(a[1]+ny*w1/2));c.lineTo(X(b[0]+nx*w2/2),Y(b[1]+ny*w2/2));c.lineTo(X(b[0]-nx*w2/2),Y(b[1]-ny*w2/2));c.lineTo(X(a[0]-nx*w1/2),Y(a[1]-ny*w1/2));c.closePath();c.fill();
      c.beginPath();c.arc(X(a[0]),Y(a[1]),w1/2*s,0,TAU);c.fill();c.beginPath();c.arc(X(b[0]),Y(b[1]),w2/2*s,0,TAU);c.fill()};
    const shoe=(f,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(X(f[0]-.07),Y(.0));c.lineTo(X(f[0]+.17),Y(.0));c.quadraticCurveTo(X(f[0]+.2),Y(.06),X(f[0]+.1),Y(.08));c.lineTo(X(f[0]-.06),Y(.09));c.closePath();c.fill();
      c.fillStyle='#f2f3f5';c.beginPath();c.moveTo(X(f[0]+.02),Y(.075));c.lineTo(X(f[0]+.12),Y(.07));c.lineTo(X(f[0]+.14),Y(.04));c.lineTo(X(f[0]+.03),Y(.04));c.closePath();c.fill();c.fillStyle='#d0d3d8';c.fillRect(X(f[0]-.07),Y(.015),.24*s,.015*s)};
    const fFoot=[-.04,.06],nFoot=[.12,.06],nF2=[nFoot[0]+P.fin*.03,nFoot[1]],fK=ik(hip[0]-.03,hip[1],fFoot[0],fFoot[1],.46,.46,-1),nK=ik(hip[0]+.05,hip[1],nF2[0],nF2[1],.46,.46,-1);
    // far leg (shadowed trousers)
    T2([hip[0]-.03,hip[1]],fK,.19,.14,'#1a2230');T2(fK,fFoot,.14,.1,'#1a2230');shoe(fFoot,'#0e0e10');
    // far arm: short sleeve then skin
    const fsh=[sho[0]-.05,sho[1]-.03],fEl=ik(fsh[0],fsh[1],hand[0],hand[1],.3,.31,P.th>-Math.PI/2&&P.th<Math.PI/2?1:-1);
    T2(fsh,[fsh[0]+(fEl[0]-fsh[0])*.45,fsh[1]+(fEl[1]-fsh[1])*.45],.13,.12,'#8e0e1b');T2([fsh[0]+(fEl[0]-fsh[0])*.45,fsh[1]+(fEl[1]-fsh[1])*.45],fEl,.085,.075,'#c99474');T2(fEl,hand,.075,.06,'#c99474');
    // club: grip, shaft and head
    {const gx=hand[0]+Math.cos(ca)*.2,gy=hand[1]+Math.sin(ca)*.2;c.lineCap='round';c.strokeStyle='#15161a';c.lineWidth=Math.max(1.5,.04*s);c.beginPath();c.moveTo(X(hand[0]-Math.cos(ca)*.06),Y(hand[1]-Math.sin(ca)*.06));c.lineTo(X(gx),Y(gy));c.stroke();
      const sg=c.createLinearGradient(X(gx),Y(gy),X(head2[0]),Y(head2[1]));sg.addColorStop(0,'#e8eaee');sg.addColorStop(1,'#8a8e96');c.strokeStyle=sg;c.lineWidth=Math.max(1,.022*s);c.beginPath();c.moveTo(X(gx),Y(gy));c.lineTo(X(head2[0]),Y(head2[1]));c.stroke()}
    c.save();c.translate(X(head2[0]),Y(head2[1]));c.rotate(-ca+Math.PI/2);const pt=CLUBS[club].putt,cw=CLUBS[club].n=='Driver'?.16:.12;
    c.fillStyle=pt?'#a8aeb8':CLUBS[club].n=='Driver'?'#1c1e24':'#b8bcc4';c.beginPath();c.roundRect(-.025*s,-.03*s,cw*s,(CLUBS[club].n=='Driver'?.08:.055)*s,.02*s);c.fill();c.fillStyle='rgba(255,255,255,.45)';c.fillRect(-.015*s,-.025*s,cw*.8*s,.01*s);c.restore();
    // near leg
    T2([hip[0]+.05,hip[1]],nK,.2,.15,'#2c3a4e');T2(nK,nF2,.15,.105,'#2c3a4e');c.fillStyle='rgba(255,255,255,.08)';T2([hip[0]+.09,hip[1]-.02],[nK[0]+.04,nK[1]],.04,.03,'rgba(255,255,255,.07)');shoe(nF2,'#16161a');
    // torso: polo shirt with shading and collar
    const tg=c.createLinearGradient(X(hip[0]-.15),0,X(hip[0]+.25),0);tg.addColorStop(0,'#8a0d19');tg.addColorStop(.55,'#d9202f');tg.addColorStop(1,'#ef3a4a');
    const hl=[hip[0]-.15,hip[1]-.03],hr=[hip[0]+.15,hip[1]-.05],sl=[sho[0]-.17,sho[1]-.04],sr=[sho[0]+.15,sho[1]-.03];
    c.fillStyle=tg;c.beginPath();c.moveTo(X(hl[0]),Y(hl[1]));c.lineTo(X(hr[0]),Y(hr[1]));c.quadraticCurveTo(X(hr[0]+.06),Y((hr[1]+sr[1])/2),X(sr[0]),Y(sr[1]));c.quadraticCurveTo(X(sho[0]),Y(sho[1]+.11),X(sl[0]),Y(sl[1]));c.quadraticCurveTo(X(hl[0]-.05),Y((hl[1]+sl[1])/2),X(hl[0]),Y(hl[1]));c.closePath();c.fill();
    c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,.025*s);c.beginPath();c.moveTo(X(hl[0]+.02),Y(hl[1]+.2));c.lineTo(X(hr[0]),Y(hr[1]+.2));c.stroke();
    c.fillStyle='#f4f4f6';c.beginPath();c.moveTo(X(sho[0]-.06),Y(sho[1]+.05));c.lineTo(X(sho[0]+.07),Y(sho[1]+.06));c.lineTo(X(sho[0]+.03),Y(sho[1]-.03));c.lineTo(X(sho[0]),Y(sho[1]+.01));c.lineTo(X(sho[0]-.03),Y(sho[1]-.04));c.closePath();c.fill();
    c.fillStyle='#1b1f27';c.beginPath();c.roundRect(X(hip[0]-.15),Y(hip[1]+.03),.31*s,.06*s,.02*s);c.fill();c.fillStyle='#c8a24a';c.fillRect(X(hip[0]+.02),Y(hip[1]+.025),.045*s,.04*s);
    // neck, head, ear, hair and cap
    T2([sho[0]+.03,sho[1]+.03],[head[0]-.01,head[1]-.06],.07,.07,'#c99474');
    c.fillStyle='#e2ac88';c.beginPath();c.ellipse(X(head[0]),Y(head[1]),.1*s,.115*s,0,0,TAU);c.fill();
    c.fillStyle='#c99474';c.beginPath();c.ellipse(X(head[0]-.02),Y(head[1]-.005),.025*s,.035*s,0,0,TAU);c.fill();
    c.fillStyle='#3a2618';c.beginPath();c.ellipse(X(head[0]-.06),Y(head[1]-.02),.05*s,.07*s,0,0,TAU);c.fill();
    c.fillStyle='#1e2a3a';c.fillRect(X(head[0]+.03),Y(head[1]+.01),.075*s,.03*s);
    c.fillStyle='#14181f';c.beginPath();c.arc(X(head[0]-.005),Y(head[1]+.03),.112*s,Math.PI*1.02,Math.PI*1.98);c.closePath();c.fill();
    c.beginPath();c.moveTo(X(head[0]+.05),Y(head[1]+.04));c.quadraticCurveTo(X(head[0]+.2),Y(head[1]+.05),X(head[0]+.21),Y(head[1]+.025));c.lineTo(X(head[0]+.05),Y(head[1]+.02));c.closePath();c.fill();
    c.fillStyle='#e11d2e';c.beginPath();c.arc(X(head[0]-.02),Y(head[1]+.1),.025*s,0,TAU);c.fill();
    // near arm: sleeve, forearm and white glove
    const nsh=[sho[0]+.04,sho[1]-.04],nEl=ik(nsh[0],nsh[1],hand[0],hand[1],.3,.31,P.th>-Math.PI/2&&P.th<Math.PI/2?1:-1),mid=[nsh[0]+(nEl[0]-nsh[0])*.5,nsh[1]+(nEl[1]-nsh[1])*.5];
    T2(nsh,mid,.14,.125,'#c8192a');c.fillStyle='rgba(255,255,255,.18)';T2([nsh[0],nsh[1]+.03],[mid[0],mid[1]+.03],.03,.03,'rgba(255,255,255,.16)');
    T2(mid,nEl,.09,.08,'#e2ac88');T2(nEl,hand,.08,.065,'#e2ac88');
    c.fillStyle='#f6f7f9';c.beginPath();c.ellipse(X(hand[0]),Y(hand[1]),.055*s,.045*s,ca,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=1;c.stroke()};

  // ---------- drawing ----------
  const drawBall=(x,y,z,big)=>{const r=cam(x,y,z);if(r[2]<.5)return;const p=scr(r),rad=Math.max(big?3:2,.06*F/r[2]);
    const g=cam(x,0,z);if(g[2]>.5&&y>.05){const q=scr(g);C.fillStyle='rgba(0,0,0,.28)';C.beginPath();C.ellipse(q[0],q[1],rad*1.1,rad*.45,0,0,TAU);C.fill()}
    const gg=C.createRadialGradient(p[0]-rad*.35,p[1]-rad*.35,rad*.1,p[0],p[1],rad);gg.addColorStop(0,'#ffffff');gg.addColorStop(1,'#b9c0cc');C.fillStyle=gg;C.beginPath();C.arc(p[0],p[1],rad,0,TAU);C.fill()};
  const drawWorld=(c,dt)=>{C=c;ch=Math.cos(yaw);sh=Math.sin(yaw);cp=Math.cos(pit);sp=Math.sin(pit);const yh=HY+F*Math.tan(pit);
    // sky
    let g=lg(c,0,yh-320,0,yh,[[0,rgb(SKY_T)],[.75,rgb(SKY_B)],[1,rgb(mix(SKY_B,[255,250,240],.4))]]);c.fillStyle=g;c.fillRect(0,0,W,Math.max(0,yh)+2);
    const ang=x=>yaw+Math.atan((x-W/2)/F);
    {const sa=.6-yaw,sx=W/2+F*Math.tan(Math.atan2(Math.sin(sa),Math.cos(sa))),sy=yh-F*.45;if(Math.cos(.6-yaw)>.2){const sg=rg(c,sx,sy,0,140,[[0,'rgba(255,253,235,1)'],[.08,'rgba(255,248,210,.9)'],[.3,'rgba(255,240,200,.25)'],[1,'rgba(255,240,200,0)']]);c.fillStyle=sg;c.fillRect(sx-140,sy-140,280,280)}}
    for(const cl of CL){const da=Math.atan2(Math.sin(cl.a+T*.004-yaw),Math.cos(cl.a+T*.004-yaw));if(Math.abs(da)>1)continue;const x=W/2+F*Math.tan(da),y=yh-F*Math.tan(cl.e),w=180*cl.s;c.globalAlpha=.85;c.drawImage(CLOUD,x-w/2,y-w*.2,w,w*.4)}c.globalAlpha=1;
    for(const [k,col,amp,off] of [[0,PAL.hills[0],.05,0],[1,PAL.hills[1],.032,3],[2,PAL.hills[2],.02,7]]){c.fillStyle=rgb(col);c.beginPath();c.moveTo(0,yh+2);for(let x=0;x<=W;x+=8){const a=ang(x)+off,e=amp*(.55+.3*Math.sin(a*3+k)+.2*Math.sin(a*7.3+k*2)+.1*Math.sin(a*17+k))+(k==2?.006*Math.abs(Math.sin(a*60)):0);c.lineTo(x,yh-F*Math.tan(e))}c.lineTo(W,yh+2);c.fill()}
    // ground
    g=lg(c,0,yh,0,H,[[0,rgb(mix(PAL.g0,HAZE,.6))],[.2,PAL.g1],[1,PAL.g2]]);c.fillStyle=g;c.fillRect(0,yh,W,H-yh+1);
    const N=path.length;const edge=w=>{const L=[],Rr=[];for(let k=0;k<N;k++){const a=path[Math.max(0,k-1)],b=path[Math.min(N-1,k+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;L.push([path[k][0]-nx*w/2,path[k][1]-nz*w/2]);Rr.push([path[k][0]+nx*w/2,path[k][1]+nz*w/2])}return[L,Rr]};
    const [L1,R1]=edge(FW+8),[L2,R2]=edge(FW);
    for(let k=1;k<N;k++){if(path[k][1]<fz0-6)continue;const d=camDist(path[k][0],path[k][1]);gpoly([L1[k-1],R1[k-1],R1[k],L1[k]],PAL.rough,d)}
    for(let k=1;k<N;k++){if(path[k][1]<fz0)continue;const d=camDist(path[k][0],path[k][1]);gpoly([L2[k-1],R2[k-1],R2[k],L2[k]],k%2?PAL.fw[0]:PAL.fw[1],d)}
    gpoly([[-5,-4],[5,-4],[5,4],[-5,4]],PAL.tee,camDist(0,0));
    for(const [bx,bz,rx,rz] of hole.bunk){const d=camDist(bx,bz);gpoly(ell(bx,bz,rx+.8,rz+.8),PAL.bk,d);gpoly(ell(bx,bz,rx,rz),PAL.sand[0],d);gpoly(ell(bx-rx*.15,bz-rz*.1,rx*.7,rz*.6),PAL.sand[1],d)}
    for(const [wx,wz,rx,rz] of hole.water){const d=camDist(wx,wz);gpoly(ell(wx,wz,rx+1.2,rz+1.2,36),PAL.wb,d);gpoly(ell(wx,wz,rx,rz,36),PAL.wat[0],d);gpoly(ell(wx,wz-rz*.15,rx*.8,rz*.65,36),PAL.wat[1],d);
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;for(let i=0;i<5;i++){const a=(i*1.7+T*.3)%TAU,px=wx+Math.cos(a)*rx*.5,pz=wz+Math.sin(a*1.3)*rz*.5,r0=cam(px-2,0,pz),r1=cam(px+2,0,pz);if(r0[2]>1&&r1[2]>1){const p0=scr(r0),p1=scr(r1);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke()}}}
    {const d=camDist(gc[0],gc[1]);gpoly(ell(gc[0],gc[1],GR+3,GR+3,40),PAL.fr,d);const q=ell(gc[0],gc[1],GR,GR,40).map(p=>cam(p[0],0,p[1]));
      if(q.some(r=>r[2]>.4)&&pathQ(q)){c.save();c.fillStyle=haze(PAL.grn[0],d);c.fill();c.clip();for(let k=-GR;k<GR;k+=3)if(((k/3)|0)%2==0)gpoly([[gc[0]-GR,gc[1]+k],[gc[0]+GR,gc[1]+k],[gc[0]+GR,gc[1]+k+1.5],[gc[0]-GR,gc[1]+k+1.5]],PAL.grn[1],d);c.restore()}
      const cr=cam(gc[0],0,gc[1]);if(cr[2]>.5){const p=scr(cr),rx=Math.max(1.5,.17*F/cr[2]),ry=Math.max(.8,rx*Math.max(.12,Math.abs(sp)+ey/Math.max(1,cr[2])));c.fillStyle='#f2f2f2';c.beginPath();c.ellipse(p[0],p[1],rx*1.12,ry*1.12,0,0,TAU);c.fill();c.fillStyle='#0b120b';c.beginPath();c.ellipse(p[0],p[1],rx,ry,0,0,TAU);c.fill()}}
    // grass texture over all ground (fine blades near the camera, fading into the distance)
    {if(!GPAT)GPAT=c.createPattern(GRASS,'repeat');const top=Math.max(0,yh+6);c.save();c.globalAlpha=PAL.ga;c.fillStyle=GPAT;c.fillRect(0,top+(H-top)*.25,W,H);c.globalAlpha=PAL.ga*.45;c.fillRect(0,top,W,(H-top)*.25);c.restore();
      const hz=lg(c,0,yh-2,0,yh+40,[[0,`rgba(${HAZE},.7)`],[1,`rgba(${HAZE},0)`]]);c.fillStyle=hz;c.fillRect(0,yh-2,W,42)}
    // tee markers
    for(const sx of [-3.2,3.2]){const r=cam(sx,.12,1.2);if(r[2]>.5){const p=scr(r),rr=Math.max(1.5,.13*F/r[2]);const tg=c.createRadialGradient(p[0]-rr*.3,p[1]-rr*.3,0,p[0],p[1],rr);tg.addColorStop(0,'#ff6a78');tg.addColorStop(1,'#8e0e1a');c.fillStyle=tg;c.beginPath();c.arc(p[0],p[1],rr,0,TAU);c.fill()}}
    // aim line
    if(state=='aim'||state=='swing'){const cl=CLUBS[club],len=cl.putt?Math.min(3,toPin()):Math.min(28,cl.max*.2);c.fillStyle='rgba(255,255,255,.55)';for(let s=.6;s<len;s+=len/14){const r=cam(ball.x+Math.sin(aim)*s,.01,ball.z+Math.cos(aim)*s);if(r[2]<.5)continue;const p=scr(r),rr=Math.max(1,.05*F/r[2]);c.beginPath();c.arc(p[0],p[1],rr,0,TAU);c.fill()}}
    // objects far to near
    const list=[];for(const tr of trees)list.push({k:'t',o:tr,d:camDist(tr.x,tr.z)});list.push({k:'f',d:camDist(gc[0],gc[1])});
    const gp=golferPos();if(gp)list.push({k:'g',d:camDist(gp[0],gp[1])+.3});list.push({k:'b',d:camDist(ball.x,ball.z)});
    list.sort((a,b)=>b.d-a.d);
    for(const o of list){if(o.k=='t'){const tr=o.o,r=cam(tr.x,0,tr.z);if(r[2]<1||o.d>1400)continue;const p=scr(r),h=tr.h*F/r[2],w=h*.75;if(p[0]<-w||p[0]>W+w)continue;
        c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(p[0]+w*.25,p[1],w*.5,Math.max(1,w*.12),0,0,TAU);c.fill();c.globalAlpha=1-clamp((o.d-300)/1100,0,.6);c.drawImage(TSET()[tr.v],p[0]-w/2,p[1]-h,w,h);c.globalAlpha=1}
      else if(o.k=='f'){const r0=cam(gc[0],0,gc[1]),r1=cam(gc[0],2.4,gc[1]);if(r0[2]<.5)continue;const p0=scr(r0),p1=scr(r1),wv=Math.sin(T*6)*.12,wd=Math.atan2(wind[0],wind[1])||0,fx=gc[0]+Math.sin(wd)*.6,fz=gc[1]+Math.cos(wd)*.6,r2=cam(fx,2.25+wv*.3,fz),r3=cam(gc[0],2.05,gc[1]);
        c.strokeStyle='#f4f4f4';c.lineWidth=Math.max(1,.04*F/r0[2]);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke();if(r2[2]>.5&&r3[2]>.5){const p2=scr(r2),p3=scr(r3);c.fillStyle='#e11d2e';c.beginPath();c.moveTo(p1[0],p1[1]);c.quadraticCurveTo((p1[0]+p2[0])/2,(p1[1]+p2[1])/2+wv*8,p2[0],p2[1]);c.lineTo(p3[0],p3[1]);c.closePath();c.fill()}
        if(o.d>60){c.fillStyle='rgba(255,40,60,.85)';c.font='bold 11px Outfit,sans-serif';c.textAlign='center';c.fillText('▼ '+Math.round(toPin())+' m',p1[0],p1[1]-8)}}
      else if(o.k=='g'){const r=cam(gp[0],0,gp[1]);if(r[2]<1.2||r[2]>80)continue;const p=scr(r);drawGolfer(p[0],p[1],F/r[2])}
      else{for(let i=1;i<trail.length;i++){const a=cam(...trail[i-1]),b=cam(...trail[i]);if(a[2]<.5||b[2]<.5)continue;const p=scr(a),q=scr(b);c.strokeStyle=`rgba(255,255,255,${i/trail.length*.6})`;c.lineWidth=2;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}if(!holed||state!='holed')drawBall(ball.x,ball.y,ball.z,state=='fly')}}
    for(const q of parts){const r=cam(q.x,q.y,q.z);if(r[2]<.5)continue;const p=scr(r);c.fillStyle=rgb(q.col);c.globalAlpha=Math.min(1,q.t*2);c.beginPath();c.arc(p[0],p[1],Math.max(1,.05*F/r[2]),0,TAU);c.fill()}c.globalAlpha=1};
  const golferPos=()=>{if(!shotStart&&state!='aim')return null;const bx=state=='aim'||state=='swing'?ball.x:shotStart.x,bz=state=='aim'||state=='swing'?ball.z:shotStart.z,a=state=='aim'||state=='swing'?aim:swing.aim;return[bx-Math.cos(a)*.62,bz+Math.sin(a)*.62]};

  // ---------- HUD ----------
  const BT={left:{x:14,y:318,w:72,h:56},right:{x:94,y:318,w:72,h:56},club:{x:14,y:382,w:152,h:56},swing:{x:654,y:300,w:132,h:136}};
  const box=(c,x,y,w,h,a=.62)=>{c.fillStyle=`rgba(8,4,6,${a})`;c.beginPath();c.roundRect(x,y,w,h,10);c.fill()};
  const btnD=(c,b,label,sub,on)=>{const g=lg(c,0,b.y,0,b.y+b.h,[[0,on?'#ff3b4e':'#34373f'],[1,on?'#b3101f':'#1e2026']]);c.fillStyle=g;c.globalAlpha=.9;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,12);c.fill();c.globalAlpha=1;c.strokeStyle=on?'#fff':'rgba(255,255,255,.25)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#fff';c.textAlign='center';c.font=(label.length<3?'26px':'16px')+' "Russo One",sans-serif';c.fillText(label,b.x+b.w/2,b.y+b.h/2+(sub?2:9));if(sub){c.font='10px Outfit,sans-serif';c.fillStyle='#ddd';c.fillText(sub,b.x+b.w/2,b.y+b.h/2+18)}};
  const drawHUD=c=>{c.textAlign='left';box(c,10,10,196,58);c.fillStyle='#ff4757';c.font='15px "Russo One",sans-serif';c.fillText('HOLE '+(HI+1)+'/9  ·  PAR '+hole.par,20,32);c.fillStyle='#fff';c.font='13px Outfit,sans-serif';c.fillText('Stroke '+(stroke+(state=='aim'?1:0))+'   ·   Total '+(rel==0?'E':(rel>0?'+':'')+rel),20,54);
    // distance + wind
    const d=toPin(),wk=Math.hypot(wind[0],wind[1]);box(c,W/2-120,10,240,46);c.textAlign='center';c.fillStyle='#fff';c.font='19px "Russo One",sans-serif';c.fillText(Math.round(d)+' m to the pin',W/2,33);
    c.font='11px Outfit,sans-serif';c.fillStyle='#cfe';c.fillText(wk<.4?'No wind':'Wind '+wk.toFixed(1)+' m/s',W/2-20,49);if(wk>=.4){const wa=Math.atan2(wind[0],wind[1])-yaw;c.save();c.translate(W/2+40,45);c.rotate(wa);c.fillStyle='#8fd8ff';c.beginPath();c.moveTo(0,-8);c.lineTo(5,3);c.lineTo(1.5,1.5);c.lineTo(1.5,8);c.lineTo(-1.5,8);c.lineTo(-1.5,1.5);c.lineTo(-5,3);c.closePath();c.fill();c.restore()}
    // map
    mapD(c,W-130,10,120,176);
    // club + lie
    const cl=CLUBS[club],lie=surf(ball.x,ball.z);
    if(touch){btnD(c,BT.left,'◀','aim',btn=='left');btnD(c,BT.right,'▶','aim',btn=='right');btnD(c,BT.club,cl.n.toUpperCase(),'max '+cl.max+' m · tap to change',false);btnD(c,BT.swing,state=='aim'&&pw>0?Math.round(pw*100)+'%':'SWING','hold, then let go',state=='aim'&&pw>0)}
    else{box(c,10,386,200,54);c.textAlign='left';c.fillStyle='#ffc857';c.font='16px "Russo One",sans-serif';c.fillText(cl.n.toUpperCase(),20,408);c.fillStyle='#ddd';c.font='12px Outfit,sans-serif';c.fillText('Max '+cl.max+' m  ·  ↑ ↓ change club',20,428)}
    c.textAlign='left';c.font='11px Outfit,sans-serif';c.fillStyle='rgba(255,255,255,.8)';c.fillText('Lie: '+({tee:'Tee',fairway:'Fairway',rough:'Rough (shorter)',sand:'Bunker (much shorter)',green:'Green',fringe:'Fringe'}[lie]||lie),touch?180:220,436);
    // power bar
    const bx=touch?240:250,bw=touch?380:300,by=404;box(c,bx-10,by-26,bw+20,54);c.fillStyle='#ddd';c.font='11px Outfit,sans-serif';c.textAlign='left';c.fillText('POWER',bx,by-10);c.textAlign='right';c.fillText(touch?'hold SWING, let go to hit':'hold SPACE (or the mouse), let go to hit',bx+bw,by-10);
    c.fillStyle='#111';c.fillRect(bx,by-2,bw,16);const pg=lg(c,bx,0,bx+bw,0,[[0,'#2ad48a'],[.6,'#ffd23f'],[.9,'#ff6b2d'],[1,'#e11d2e']]);c.fillStyle=pg;c.fillRect(bx,by-2,bw*(state=='aim'?pw:state=='swing'?swing.p:0),16);
    c.fillStyle='rgba(255,255,255,.35)';for(let i=1;i<10;i++)c.fillRect(bx+bw*i/10,by-2,1,16);c.fillStyle='rgba(225,29,46,.8)';c.fillRect(bx+bw*.93,by-2,2,16);
    if(lastP!=null){c.fillStyle='#fff';c.beginPath();c.moveTo(bx+bw*lastP,by+15);c.lineTo(bx+bw*lastP-5,by+22);c.lineTo(bx+bw*lastP+5,by+22);c.fill();c.font='9px Outfit,sans-serif';c.textAlign='center';c.fillText('last',bx+bw*lastP,by+30)}
    if(state=='aim'&&pw>0){c.textAlign='center';c.font='16px "Russo One",sans-serif';c.fillStyle='#fff';c.fillText(Math.round(pw*100)+'%',bx+bw/2,by+12)}
    if(!touch&&state=='aim'&&pw==0){c.textAlign='center';c.font='12px Outfit,sans-serif';c.fillStyle='rgba(255,255,255,.85)';c.fillText('← → aim  ·  ↑ ↓ club  ·  hold SPACE for power',W/2,370)}
    if(msg&&msg.t>0){c.globalAlpha=Math.min(1,msg.t*2);c.textAlign='center';c.font='34px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(msg.text,W/2,130);c.fillStyle=msg.col;c.fillText(msg.text,W/2,130);
      if(msg.sub){c.font='15px Outfit,sans-serif';c.lineWidth=4;c.strokeText(msg.sub,W/2,156);c.fillStyle='#fff';c.fillText(msg.sub,W/2,156)}c.globalAlpha=1}
    c.textAlign='left'};
  const weather=c=>{if(PAL.snow){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<110;i++){const z=1+(i%3),y=((i*97.3)%H+T*(30+z*18))%(H+10)-5,x=((i*211.7)%W+Math.sin(T+i)*12*z+W)%W;c.globalAlpha=.4+z*.15;c.beginPath();c.arc(x,y,.7+z*.6,0,TAU);c.fill()}c.globalAlpha=1}
    if(PAL.dusk){c.save();c.globalCompositeOperation='soft-light';c.fillStyle=lg(c,0,0,0,H,[[0,'rgba(255,140,90,.35)'],[1,'rgba(40,20,80,.35)']]);c.fillRect(0,0,W,H);c.restore()}};
  const PK=i=>({x:22+i*192,y:112,w:180,h:210}),PLAYB={x:W/2-120,y:350,w:240,h:56};
  const drawPick=c=>{c.fillStyle='rgba(6,3,5,.62)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='30px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=18;c.fillText('CHOOSE A COURSE',W/2,62);c.shadowBlur=0;
    c.font='13px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('Each course has 9 new holes · tap a course, then PLAY',W/2,88);
    COURSES.forEach((co,i)=>{const b=PK(i),on=i==pickSel,P2=co.pal;c.fillStyle=on?'rgba(60,10,18,.94)':'rgba(16,6,9,.88)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,16);c.fill();c.strokeStyle=on?'#ff4757':'rgba(225,29,46,.4)';c.lineWidth=on?3:1.5;c.stroke();
      c.save();c.beginPath();c.roundRect(b.x+10,b.y+10,b.w-20,110,12);c.clip();c.fillStyle=lg(c,0,b.y+10,0,b.y+70,[[0,rgb(P2.sky[0])],[1,rgb(P2.sky[1])]]);c.fillRect(b.x,b.y,b.w,70);c.fillStyle=rgb(P2.hills[1]);c.beginPath();c.moveTo(b.x,b.y+72);for(let k=0;k<=10;k++)c.lineTo(b.x+k*b.w/10,b.y+60-Math.sin(k*1.3+i)*10);c.lineTo(b.x+b.w,b.y+80);c.lineTo(b.x,b.y+80);c.fill();
      c.fillStyle=P2.g1;c.fillRect(b.x,b.y+70,b.w,60);c.fillStyle=rgb(P2.fw[0]);c.beginPath();c.moveTo(b.x+b.w/2-8,b.y+72);c.lineTo(b.x+b.w/2+8,b.y+72);c.lineTo(b.x+b.w/2+50,b.y+122);c.lineTo(b.x+b.w/2-50,b.y+122);c.fill();
      c.fillStyle=rgb(P2.grn[1]);c.beginPath();c.ellipse(b.x+b.w/2,b.y+76,18,4,0,0,TAU);c.fill();c.fillStyle='#e11d2e';c.fillRect(b.x+b.w/2,b.y+60,2,16);c.fillRect(b.x+b.w/2+2,b.y+60,8,5);
      if(co.holes.some(h=>h.water.length)){c.fillStyle=rgb(P2.wat[0]);c.beginPath();c.ellipse(b.x+40,b.y+100,22,6,0,0,TAU);c.fill()}c.fillStyle=rgb(P2.sand[0]);c.beginPath();c.ellipse(b.x+b.w-46,b.y+92,14,4,0,0,TAU);c.fill();
      if(P2.snow){c.fillStyle='#fff';for(let k=0;k<26;k++){c.beginPath();c.arc(b.x+14+(k*37)%(b.w-28),b.y+14+(k*53)%100,1.4,0,TAU);c.fill()}}c.restore();
      c.fillStyle='#fff';c.font='16px "Russo One",sans-serif';c.fillText(co.name,b.x+b.w/2,b.y+146);c.font='11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(co.sub,b.x+b.w/2,b.y+164);
      const par=co.holes.reduce((a,h)=>a+h.par,0),best=store.get('golf-best-'+i,0);c.fillStyle='#ffd34a';c.font='bold 12px Outfit,sans-serif';c.fillText('9 holes · par '+par,b.x+b.w/2,b.y+184);if(best){c.fillStyle='#6cff9a';c.fillText('Best: '+best+' strokes',b.x+b.w/2,b.y+200)}});
    const b=PLAYB;c.fillStyle=lg(c,0,b.y,0,b.y+b.h,[[0,'#ff4a5c'],[1,'#b3101f']]);c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,28);c.fill();c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.fillText('PLAY ›',b.x+b.w/2,b.y+37);
    c.font='12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('← → choose · Enter to play',W/2,430);c.textAlign='left'};
  const mapD=(c,x,y,w,h)=>{box(c,x,y,w,h,.55);c.save();c.beginPath();c.roundRect(x,y,w,h,10);c.clip();const L=hole.len+50,xs=[...path.map(p=>p[0]),gc[0]],mnx=Math.min(...xs)-40,mxx=Math.max(...xs)+40,k=Math.min((w-12)/(mxx-mnx),(h-12)/(L+30)),cx=x+w/2-((mnx+mxx)/2)*k,P=(px,pz)=>[cx+px*k,y+h-8-(pz+20)*k];
    c.fillStyle=PAL.g2;c.fillRect(x,y,w,h);c.strokeStyle=rgb(PAL.fw[0]);c.lineWidth=FW*k;c.lineCap='round';c.beginPath();path.forEach((p,i)=>{if(p[1]<fz0)return;const q=P(p[0],p[1]);c.lineTo(q[0],q[1])});c.stroke();
    for(const [bx,bz,rx,rz] of hole.bunk){const q=P(bx,bz);c.fillStyle=rgb(PAL.sand[0]);c.beginPath();c.ellipse(q[0],q[1],rx*k,rz*k,0,0,TAU);c.fill()}
    for(const [wx,wz,rx,rz] of hole.water){const q=P(wx,wz);c.fillStyle=rgb(PAL.wat[0]);c.beginPath();c.ellipse(q[0],q[1],rx*k,rz*k,0,0,TAU);c.fill()}
    let q=P(gc[0],gc[1]);c.fillStyle=rgb(PAL.grn[1]);c.beginPath();c.arc(q[0],q[1],GR*k,0,TAU);c.fill();c.fillStyle='#e11d2e';c.fillRect(q[0]-1,q[1]-7,2,7);c.fillRect(q[0],q[1]-7,5,3);
    const b=P(ball.x,ball.z);if(state=='aim'){const cl=CLUBS[club],e=P(ball.x+Math.sin(aim)*cl.max,ball.z+Math.cos(aim)*cl.max);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.setLineDash([3,3]);c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.stroke();c.setLineDash([])}
    c.fillStyle='#fff';c.beginPath();c.arc(b[0],b[1],3,0,TAU);c.fill();c.restore();c.fillStyle='#ccc';c.font='9px Outfit,sans-serif';c.textAlign='center';c.fillText('line = full power',x+w/2,y+h-2)};

  // ---------- camera ----------
  const camGoal=()=>{if(state=='fly'&&t<.75&&!ball.roll){const a=swing.aim??aim,D=CLUBS[club].putt?4.4:7.2,h=CLUBS[club].putt?1.6:2.5;return{p:[shotStart.x-Math.sin(a)*D,h,shotStart.z-Math.cos(a)*D],l:[ball.x,Math.min(ball.y*.45,5),ball.z]}}
    if(state=='fly'){const v=Math.hypot(ball.vx,ball.vz),hx=v>.5?ball.vx/v:Math.sin(aim),hz=v>.5?ball.vz/v:Math.cos(aim),back=ball.roll?9:15;return{p:[ball.x-hx*back,Math.max(2.2,ball.y*.6+4),ball.z-hz*back],l:[ball.x+hx*4,ball.y*.8,ball.z+hz*4]}}
    if(state=='holed')return{p:[gc[0]-Math.sin(aim)*6,1.6,gc[1]-Math.cos(aim)*6],l:[gc[0],0,gc[1]]};
    const putt=CLUBS[club].putt,a=aim,D=putt?4.4:7.2,h=putt?1.6:2.5,Lk=putt?Math.min(25,Math.max(3,toPin())):60;return{p:[ball.x-Math.sin(a)*D,h,ball.z-Math.cos(a)*D],l:[ball.x+Math.sin(a)*Lk,putt?0:1.2,ball.z+Math.cos(a)*Lk]}};
  const updCam=(dt,snap)=>{const g=camGoal();if(!camP||snap){camP=g.p.slice();camL=g.l.slice()}else{const k=Math.min(1,dt*(state=='fly'?3.5:state=='aim'?8:2.5));camP=camP.map((v,i)=>v+(g.p[i]-v)*k);camL=camL.map((v,i)=>v+(g.l[i]-v)*k)}
    [ex,ey,ez]=camP;const dx=camL[0]-ex,dy=camL[1]-ey,dz=camL[2]-ez;yaw=Math.atan2(dx,dz);pit=Math.atan2(dy,Math.hypot(dx,dz))};

  let T=0;
  const play=()=>{store.set('golf-course',pickSel);setCourse(pickSel);total=0;rel=0;startHole(0);say(COURSES[CI].name.toUpperCase(),'Hole 1 · par '+hole.par,'#ffd34a',2.2);SFX.tone(660,.12,.15,'sine',990)};
  const nextHole=()=>{if(HI>=8){state='over';{const k='golf-best-'+CI,b=store.get(k,0);if(!b||total<b)store.set(k,total)}api.end(COURSES[CI].name+' · Round over: '+total+' strokes ('+(rel==0?'even par':(rel>0?'+':'')+rel)+')');return}startHole(HI+1)};
  return{w:W,h:H,
    reset(){total=0;rel=0;parts=[];keys={};btn=null;drag=null;lastP=null;shotStart=null;T=0;pickSel=CI;setCourse(CI);startHole(0);state='pick';SFX.resume()},
    step(dt){T+=dt;t+=dt;if(msg)msg.t-=dt;for(const q of parts){q.vy-=G*dt;q.x+=q.vx*dt;q.y=Math.max(0,q.y+q.vy*dt);q.z+=q.vz*dt;q.t-=dt}parts=parts.filter(q=>q.t>0);
      if(state=='pick'){yaw+=0;return}
      if(state=='aim'){const ar=(keys.ArrowLeft||keys.KeyA||btn=='left'?-1:0)+(keys.ArrowRight||keys.KeyD||btn=='right'?1:0);aim+=ar*dt*(CLUBS[club].putt?.35:.5);
        const hold=keys.Space||btn=='swing'||btn=='mouse';if(hold){pw+=pdir*dt/1.5;if(pw>=1){pw=1;pdir=-1}if(pw<=0&&pdir<0){pw=0;pdir=1}swing.ph='back';swing.b=CLUBS[club].putt?pw*.35:Math.min(1,pw*1.05)}else if(pw>0){swing={ph:'down',t:0,b:swing.b,p:pw,aim};state='swing'}}
      else if(state=='swing'){swing.t+=dt;if(swing.ph=='down'&&swing.t>=.24){pw=swing.p;hit();swing.ph='thru';swing.t=0}}
      else if(state=='fly'){swing.t+=dt;for(let i=0;i<2&&state=='fly';i++)physics(dt/2)}
      else if(state=='rest'){if(t>1.5){address();shotStart=null}}
      else if(state=='holed'){if(t>3.2)nextHole()}
      if(state=='aim'||state=='rest'||state=='fly'||state=='holed'||state=='swing')updCam(dt);
      if(state=='aim'&&stroke>=10){say('PICKED UP','10 strokes is the most per hole','#ffc857',2);stroke=10;finishHole()}},
    key(k,down){keys[k]=down;if(state=='pick'){if(!down)return;if(k=='ArrowLeft'||k=='ArrowRight'){pickSel=(pickSel+(k=='ArrowLeft'?3:1))%4;setCourse(pickSel);startHole(0);state='pick';SFX.tone(600,.05,.1)}if(/^Digit[1-4]$/.test(k)){pickSel=+k.slice(5)-1;setCourse(pickSel);startHole(0);state='pick'}if(k=='Enter'||k=='Space'){keys.Space=false;play()}return}if(down&&state=='aim'&&pw==0){if(k=='ArrowUp'){club=(club+CLUBS.length-1)%CLUBS.length;SFX.tone(600,.04,.1)}if(k=='ArrowDown'){club=(club+1)%CLUBS.length;SFX.tone(500,.04,.1)}}},
    ptr(type,x,y){const inb=b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
      if(state=='pick'){if(type!='down')return;SFX.resume();for(let i=0;i<4;i++)if(inb(PK(i))){if(pickSel==i)play();else{pickSel=i;setCourse(i);startHole(0);state='pick';SFX.tone(600,.05,.1)}return}if(inb(PLAYB))play();return}
      if(type=='down'){SFX.resume();if(touch){for(const k of ['left','right','swing'])if(inb(BT[k])){btn=k;return}if(inb(BT.club)){if(state=='aim'&&pw==0){club=(club+1)%CLUBS.length;SFX.tone(600,.04,.1)}return}drag={x,a:aim};return}btn='mouse';return}
      if(type=='move'&&drag&&state=='aim'&&pw==0){aim=drag.a+(x-drag.x)*.0025;return}
      if(type=='up'){btn=null;drag=null}},
    _S:()=>({state,club,pw,aim,stroke,HI,ball,toPin:toPin(),surf:surf(ball.x,ball.z)}),_hole:i=>startHole(i),
    draw(c,dt){if(!hole)return;if(!camP)updCam(0,true);c.save();drawWorld(c,dt);weather(c);if(state=='pick')drawPick(c);else drawHUD(c);c.restore()}};
}
CRIMZO.add({id:'golf',ctl:{pc:[['← →','Aim'],['↑ ↓','Change club'],['Hold SPACE','Fill the power bar'],['Let go','Swing!']],touch:[['◀ ▶ or drag','Aim'],['Club button','Change club'],['Hold SWING','Fill the power bar'],['Let go','Swing!']]},name:'Crimzo Golf',cat:'Sports',make:golf,
  blurb:'Real 3D golf on 4 courses (parkland, desert, snow and sunset)! Nine holes each, with fairways, bunkers, water and wind. Hold to fill the power bar and let go - can you judge the power for every shot?',
  how:'Aim with ← → (or drag / the ◀ ▶ buttons). The best club is picked for you, but you can change it with ↑ ↓ (or the club button): each club shows how far it goes at FULL power. Hold SPACE, the mouse or the SWING button to fill the power bar, then let go to swing. The longer you hold, the harder you hit - but if you hold too long the bar goes back down, and over 93% the shot can go crooked. Look at the distance to the pin and guess the power you need! The little white arrow shows the power of your last shot. Rough and sand make shots shorter, water and out of bounds cost a penalty stroke, wind pushes the ball and greens are sloped. Fewer strokes than par gives big points.',score:'Score',
  art:()=>frame('golf',`<rect width="320" height="200" fill="#9cd2ff"/><rect y="90" width="320" height="110" fill="#4f8a3a"/><path d="M150 90h20l80 110H70z" fill="#5fae48"/><ellipse cx="162" cy="96" rx="26" ry="5" fill="#86d266"/><path d="M162 96V62" stroke="#fff" stroke-width="2"/><path d="M162 62l18 6-18 6z" fill="#e11d2e"/><circle cx="196" cy="186" r="5" fill="#fff"/><path d="M120 196l8-60 14-22 18 10-6 70z" fill="#c8192a"/><circle cx="146" cy="104" r="9" fill="#e9b48f"/><path d="M150 120l40 64" stroke="#ccc" stroke-width="3"/>`,'#3e9a3e','#1a4a1a')});
