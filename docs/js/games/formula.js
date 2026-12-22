// Formula Crimzo: a 3D open-wheel racer. Three circuits (day, sunset, night), five rivals, three laps,
// F1-style start lights and seven camera angles (chase, far, cockpit, nose, TV, helicopter, side).
function formula(api){
  const W=960,H=540,TAU=Math.PI*2,{lg,rg}=GFX,F=620,HW=7.5,LAPS=3,NC=6;
  const mk=(w,h,fn)=>GFX.mk(w,h,fn);
  // ---------- circuits ----------
  const TR=[
    {name:'Crimson Park',sub:'Sunny day · flowing',sky:['#2a78d8','#bfe2ff'],grass:['#4e9a3c','#3d8530'],hz:'#a8d0b8',sun:1,
      pts:[[0,0],[0,300],[40,420],[150,470],[260,430],[300,330],[380,280],[480,300],[540,220],[520,100],[430,40],[400,-80],[300,-150],[160,-160],[40,-110]]},
    {name:'Harbour Street',sub:'Golden sunset · tight hairpins',sky:['#3a2a78','#ffae6a'],grass:['#6a8a3a','#56742e'],hz:'#e8b080',sunset:1,city:1,
      pts:[[0,0],[0,260],[60,300],[120,260],[130,150],[200,110],[300,160],[330,300],[420,330],[480,250],[460,60],[520,-20],[480,-120],[340,-140],[250,-60],[150,-110],[60,-90]]},
    {name:'Midnight Ring',sub:'Night race · fast sweepers',sky:['#02040c','#16224a'],grass:['#1c3a1c','#163016'],hz:'#18244a',night:1,
      pts:[[0,0],[-30,320],[60,520],[260,560],[420,460],[440,280],[360,180],[420,60],[600,40],[680,-120],[560,-260],[300,-250],[200,-140],[80,-140]]}];
  const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)};
  const build=T=>{const P=T.pts,n=P.length,raw=[];for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<40;k++){const t=k/40;raw.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
    // resample every 5 m
    const S=[];let acc=0;S.push(raw[0]);for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];let L=Math.hypot(b[0]-a[0],b[1]-a[1]),px=a[0],pz=a[1];while(acc+L>=5){const k=(5-acc)/L;px+=(b[0]-px)*k;pz+=(b[1]-pz)*k;S.push([px,pz]);L-=5-acc;L=Math.hypot(b[0]-px,b[1]-pz);acc=0}acc+=L}
    if(Math.hypot(S[S.length-1][0]-S[0][0],S[S.length-1][1]-S[0][1])<2.5)S.pop();
    const N=S.length,seg=S.map((p,i)=>{const q=S[(i+1)%N],o=S[(i-1+N)%N],dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz);return{x:p[0],z:p[1],tx:dx/l,tz:dz/l,nx:dz/l,nz:-dx/l}});
    for(let i=0;i<N;i++){const a=seg[(i-2+N)%N],b=seg[(i+2)%N];let d=Math.atan2(b.tx,b.tz)-Math.atan2(a.tx,a.tz);while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;seg[i].k=d/20}
    for(let i=0;i<N;i++){let m=0;for(let j=-3;j<=3;j++)m+=Math.abs(seg[(i+j+N)%N].k);seg[i].kerb=m/7>.012;
      // racing line: drift to the inside of the curve ahead
      let s=0;for(let j=0;j<10;j++)s+=seg[(i+j)%N].k;seg[i].line=clamp(-s*40,-1,1)*HW*.4}
    for(let r=0;r<3;r++)for(let i=0;i<N;i++)seg[i].line=(seg[(i-1+N)%N].line+seg[i].line*2+seg[(i+1)%N].line)/4;
    // scenery
    const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(T.name.length*999+7),obj=[];
    const far=(x,z,m)=>{for(let i=0;i<N;i+=2){if(Math.hypot(seg[i].x-x,seg[i].z-z)<m)return false}return true};
    for(let k=0;k<(T.city?110:220);k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+24+R()*90,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+18))obj.push({k:'tree',x,z,v:(R()*3)|0,s:.8+R()*.6})}
    if(T.city)for(let k=0;k<60;k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+40+R()*70,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+30))obj.push({k:'bld',x,z,w:14+R()*16,h:18+R()*50,d:14+R()*16,a:R()*TAU,c:['#d8b49a','#c88a6a','#9aa6b8','#e0d0b8'][(R()*4)|0]})}
    for(let i=4;i<N;i+=(T.night?9:60)){const s=seg[i];if(T.night)obj.push({k:'lamp',x:s.x+s.nx*(HW+9),z:s.z+s.nz*(HW+9)});else if(i<N-10&&R()<.6)obj.push({k:'board',x:s.x-s.nx*(HW+11),z:s.z-s.nz*(HW+11),a:Math.atan2(s.tx,s.tz)})}
    for(const j of[6,16,26]){const s=seg[j];obj.push({k:'stand',x:s.x-s.nx*(HW+22),z:s.z-s.nz*(HW+22),a:Math.atan2(s.tx,s.tz)})}
    obj.push({k:'gantry',i:2});
    const tv=[];for(let i=0;i<N;i+=26){const s=seg[i],side=s.k>0?-1:1;tv.push({x:s.x+s.nx*side*(HW+20),y:7,z:s.z+s.nz*side*(HW+20)})}
    let len=N*5;return{...T,seg,N,obj,tv,len}};
  const TRK=TR.map(build);
  // ---------- sprites ----------
  const TREE=[0,1,2].map(v=>mk(160,240,c=>{c.fillStyle='#4a2e18';c.fillRect(72,150,16,90);const cols=v==2?['#1f5a2c','#2e7a3a','#4a9a48']:['#2a6a2a','#3e8a34','#62aa44'];
    if(v==2){for(let k=0;k<4;k++){c.fillStyle=lg(c,30,0,130,0,[[0,cols[1]],[1,cols[0]]]);c.beginPath();c.moveTo(80,10+k*30);c.lineTo(140-k*4,90+k*40);c.lineTo(20+k*4,90+k*40);c.fill()}}
    else for(let k=0;k<14;k++){const a=k/14*TAU,r=30+(k%3)*8,x=80+Math.cos(a)*r*.9,y=90+Math.sin(a)*r*.8;c.fillStyle=rg(c,x-8,y-10,2,30,[[0,cols[2]],[.6,cols[1]],[1,cols[0]]]);c.beginPath();c.arc(x,y,26,0,TAU);c.fill()}}));
  const TREEN=TREE.map(t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(4,8,20,.66)';c.fillRect(0,0,t.width,t.height)}));
  const GLOW=GFX.glow('rgba(255,236,190,.9)',64),RGLOW=GFX.glow('rgba(255,40,50,.95)',48),SMK=GFX.glow('rgba(220,220,220,.7)',64);
  const CROWD=mk(256,64,c=>{c.fillStyle='#2a2a36';c.fillRect(0,0,256,64);for(let y=4;y<64;y+=8)for(let x=2;x<256;x+=5){c.fillStyle=['#ff4757','#ffd34a','#fff','#4a8aff','#2ac46a','#ff8a3a','#c8b0a0'][(x*7+y*13)%7];c.fillRect(x,y+((x+y)%3),3,5)}});
  const AD=mk(256,48,c=>{c.fillStyle='#e11d2e';c.fillRect(0,0,256,48);c.fillStyle='#fff';c.font='bold 30px Arial';c.textAlign='center';c.fillText('CRIMZO',128,35)});
  // ---------- 3D ----------
  let cam={x:0,y:5,z:-10,yaw:0,p:.1},cy,sy,cp,sp;
  const setCam=()=>{cy=Math.cos(cam.yaw);sy=Math.sin(cam.yaw);cp=Math.cos(cam.p);sp=Math.sin(cam.p)};
  const toC=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,xr=dx*cy-dz*sy,zr=dx*sy+dz*cy;return[xr,dy*cp+zr*sp,zr*cp-dy*sp]};
  const pr=q=>[W/2+q[0]/q[2]*F,H/2-q[1]/q[2]*F];
  const clipNear=pts=>{const out=[],N=.3;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a[2]>=N,ib=b[2]>=N;if(ia)out.push(a);if(ia!=ib){const k=(N-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,N])}}return out};
  const polyC=(c,cp_)=>{const p=clipNear(cp_);if(p.length<3)return false;c.beginPath();for(let i=0;i<p.length;i++){const[x,y]=pr(p[i]);i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();return true};
  const shade=(hex,f)=>GFX.shade(hex,f);
  // car model: boxes in local coords [x0,x1,y0,y1,z0,z1,colourKey]
  const CAR=[[-.85,.85,.12,.5,-1.7,.9,'b'],[-.32,.32,.5,.92,-2,.7,'b'],[-.2,.2,.18,.46,.9,2.5,'b'],[-1.05,1.05,.06,.14,2.35,2.8,'w'],[-1.05,-.95,.06,.42,2.3,2.8,'b'],[.95,1.05,.06,.42,2.3,2.8,'b'],
    [-.8,.8,.88,1.06,-2.45,-2.05,'w'],[-.8,-.72,.3,1.06,-2.5,-2,'b'],[.72,.8,.3,1.06,-2.5,-2,'b'],[-.08,.08,.5,.9,-2.3,-2.1,'d'],[-.25,.25,.78,1.08,-.3,.15,'h'],[-.18,.18,.92,1.18,-.9,-.45,'b']];
  const WHEELS=[[-1,.34,1.65,.32,.36],[1,.34,1.65,.32,.36],[-1,.38,-1.6,.38,.46],[1,.38,-1.6,.38,.46]];
  const LIGHT=[.45,.8,-.35];
  const carFaces=(car,out)=>{const ch=Math.cos(car.h),sh=Math.sin(car.h),W2=(lx,ly,lz)=>[car.x+lx*ch+lz*sh,ly,car.z-lx*sh+lz*ch];
    const col={b:car.col,w:car.col2,d:'#1a1a1e',h:car.helm,t:'#151518'};
    const face=(pts,n,key,extra)=>{const wn=[n[0]*ch+n[2]*sh,n[1],-n[0]*sh+n[2]*ch];const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cyy=pts.reduce((s,p)=>s+p[1],0)/pts.length,cz=pts.reduce((s,p)=>s+p[2],0)/pts.length;
      if((cam.x-cx)*wn[0]+(cam.y-cyy)*wn[1]+(cam.z-cz)*wn[2]<=0)return;const cc=pts.map(p=>toC(...p));const d=cc.reduce((s,p)=>s+p[2],0)/cc.length;if(d<.3&&cc.every(p=>p[2]<.3))return;
      const l=clamp(wn[0]*LIGHT[0]+wn[1]*LIGHT[1]+wn[2]*LIGHT[2],-1,1);out.push({d,cc,fill:shade(extra||col[key],l*.35-.1),car})};
    for(const[x0,x1,y0,y1,z0,z1,k]of CAR){const v=(x,y,z)=>W2(x,y,z);
      face([v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1)],[0,1,0],k);face([v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)],[0,0,1],k);face([v(x1,y0,z0),v(x0,y0,z0),v(x0,y1,z0),v(x1,y1,z0)],[0,0,-1],k);
      face([v(x1,y0,z1),v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1)],[1,0,0],k);face([v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0)],[-1,0,0],k)}
    for(const[sx,y,z,w,r]of WHEELS){const steer=z>0?car.steer*.4:0,cs=Math.cos(steer),ss=Math.sin(steer),xa=sx>0?.85:-.85-w,xb=xa+w+(sx>0?w:0);const xi=sx>0?.85:-.85,xo=sx>0?.85+w*1.1:-.85-w*1.1;
      const ring=[];for(let k=0;k<8;k++){const a=k/8*TAU+car.spin*(1+(z<0?0:.1));ring.push([Math.sin(a)*r,Math.cos(a)*r])}
      const v=(lx,ly,lz)=>{const dx=lx-sx*1,dz=lz;const rx=sx*1+dx*cs+dz*ss,rz=-dx*ss+dz*cs;return W2(rx+(sx>0?0:0),ly,z+rz)};
      for(let k=0;k<8;k++){const a=ring[k],b=ring[(k+1)%8],na=(k+.5)/8*TAU+car.spin;face([v(xi,y+a[1],a[0]),v(xo,y+a[1],a[0]),v(xo,y+b[1],b[0]),v(xi,y+b[1],b[0])],[0,Math.cos(na),Math.sin(na)],'t',k%2?'#1c1c20':'#26262a')}
      face(ring.map(p=>v(xo,y+p[1],p[0])),[sx,0,0],'t','#3a3a40')}};
  // ---------- race state ----------
  let state,T,tk,sel=store.get('formula-track',0)|0,cars,me,lights,lightT,camMode=store.get('formula-cam',0)|0,keys,gasUsed,raceT,smoke,flash,shake,msg,finishT,results,tvCam,aud,lapT,bestLap,lastLap;
  const CAMS=['CHASE','FAR CHASE','COCKPIT','NOSE CAM','TV CAMERA','HELICOPTER','SIDE'];
  const LIV=[['#e11d2e','#ffffff','#ffd34a','CRIMZO'],['#1a5ad8','#ffd34a','#fff','AZURE'],['#ff8a1a','#1a1a1e','#2ac46a','FLAME'],['#1aa86a','#ffffff','#e11d2e','JADE'],['#f2f2f2','#e11d2e','#1a1a1e','IVORY'],['#7a2ad8','#1ad8d8','#ffd34a','VIOLET']];
  const SKILL=()=>DIFF.p(.83,.93,1.01);
  const newRace=()=>{tk=TRK[sel];const s=tk.seg;cars=[];
    for(let i=0;i<NC;i++){const gi=tk.N-4-i*3,g=s[(gi+tk.N)%tk.N],side=i%2?1:-1,[c1,c2,hl,nm]=LIV[i];
      cars.push({x:g.x+g.nx*side*3,z:g.z+g.nz*side*3,h:Math.atan2(g.tx,g.tz),v:0,idx:(gi+tk.N)%tk.N,lap:-1,prog:0,steer:0,spin:0,col:c1,col2:c2,helm:hl,name:i==0?'YOU':nm,ai:i!=0,skill:SKILL()*(1-i*.006)+(Math.random()-.5)*.015,off:0,slip:0,done:false,ft:0,best:1e9,lt:0})}
    me=cars[0];me.name='YOU';state='grid';lights=0;lightT=0;raceT=0;smoke=[];flash=0;shake=0;msg=null;finishT=0;results=null;tvCam=null;lapT=0;bestLap=0;lastLap=0;keys={};gasUsed=false};
  const reset=()=>{state='menu';T=0;keys={};tk=TRK[sel];newRace();state='menu';flyT=0};
  let flyT=0;
  const nearest=(car)=>{const s=tk.seg,N=tk.N;let bi=car.idx,bd=1e9;for(let j=-6;j<=12;j++){const i=(car.idx+j+N)%N,d=(s[i].x-car.x)**2+(s[i].z-car.z)**2;if(d<bd){bd=d;bi=i}}
    if(bd>900){for(let i=0;i<N;i++){const d=(s[i].x-car.x)**2+(s[i].z-car.z)**2;if(d<bd){bd=d;bi=i}}}
    const prev=car.idx;car.idx=bi;if(prev>N*.8&&bi<N*.2){car.lap++;return 1}if(prev<N*.2&&bi>N*.8){car.lap--}return 0};
  const lat=car=>{const g=tk.seg[car.idx];return(car.x-g.x)*g.nx+(car.z-g.z)*g.nz};
  const order=()=>cars.slice().sort((a,b)=>b.done-a.done||(a.done&&b.done?a.ft-b.ft:(b.lap*tk.N+b.idx)-(a.lap*tk.N+a.idx)));
  // engine sound
  const mkAud=()=>{try{if(store.get('mute',false))return null;const A=new (window.AudioContext||window.webkitAudioContext)(),g=A.createGain(),f=A.createBiquadFilter(),o=A.createOscillator(),o2=A.createOscillator();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=900;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(A.destination);o.start();o2.start();return{A,g,o,o2,f}}catch(e){return null}};
  const sound=()=>{if(!aud)return;const t=aud.A.currentTime,rpm=me.v/88,gear=Math.min(7,1+Math.floor(rpm*7)),inG=rpm*7-(gear-1),f=90+Math.min(1,inG)*230+gear*14;aud.o.frequency.setTargetAtTime(f,t,.03);aud.o2.frequency.setTargetAtTime(f*.5,t,.03);aud.g.gain.setTargetAtTime(state=='menu'?0:(state=='done'?.02:.045),t,.1)};
  // ---------- physics ----------
  const drive=(car,dt,thr,brk,st)=>{const g=tk.seg[car.idx],L=lat(car),off=Math.abs(L)>HW+.4,top=88*(car.ai?car.skill:1)*(off?.55:1);
    car.steer+=(st-car.steer)*Math.min(1,dt*(car.ai?6:9));
    const acc=thr*(16*(1-car.v/top))-brk*30-(off?9:0)*Math.sign(car.v)-car.v*.004*car.v/10;car.v=Math.max(0,car.v+acc*dt);
    const grip=(off?13:34)*(car.ai?car.skill:1),wantW=car.steer*Math.min(1,car.v/10)*(1.35/(1+car.v/45));let w=wantW;car.slip=0;
    if(Math.abs(w*car.v)>grip){w=Math.sign(w)*grip/Math.max(1,car.v);car.slip=Math.min(1,(Math.abs(wantW*car.v)-grip)/20);car.v*=1-dt*.6*car.slip}
    car.h+=w*dt;car.x+=Math.sin(car.h)*car.v*dt;car.z+=Math.cos(car.h)*car.v*dt;car.spin+=car.v*dt/.36;
    // barriers
    const L2=lat(car);if(Math.abs(L2)>HW+13){const s=Math.sign(L2);car.x-=g.nx*s*(Math.abs(L2)-HW-13);car.z-=g.nz*s*(Math.abs(L2)-HW-13);const th=Math.atan2(g.tx,g.tz);let d=th-car.h;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;car.h+=d*.5;if(car.v>15){if(car==me){shake=10;flash=.25;SFX.noise(.25,.35,1500,1,200)}}car.v*=.6}
    if(car.slip>.25||(off&&car.v>20))if(Math.random()<.5)smoke.push({x:car.x-Math.sin(car.h)*1.6,z:car.z-Math.cos(car.h)*1.6,y:.4,l:1,s:1+Math.random(),dirt:off})};
  const safeV=(idx,sk)=>{const s=tk.seg,N=tk.N;let v=200;for(let j=1;j<40;j++){const k=Math.max(.0004,Math.abs(s[(idx+j)%N].k)),vc=Math.sqrt(27*sk/k),d=j*5;v=Math.min(v,Math.sqrt(vc*vc+2*24*d))}return v};
  const aiDrive=(car,dt)=>{const s=tk.seg,N=tk.N,look=Math.round(4+car.v/9),tg=s[(car.idx+look)%N],tx=tg.x+tg.nx*tg.line,tz=tg.z+tg.nz*tg.line;
    let a=Math.atan2(tx-car.x,tz-car.z)-car.h;while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;
    // avoid cars just ahead
    for(const o of cars){if(o==car)continue;const dx=o.x-car.x,dz=o.z-car.z,fw=dx*Math.sin(car.h)+dz*Math.cos(car.h),sd=dx*Math.cos(car.h)-dz*Math.sin(car.h);if(fw>0&&fw<14&&Math.abs(sd)<2.6&&o.v<car.v+2)a+=(sd>0?-1:1)*.25}
    const vmax=safeV(car.idx,car.skill);
    const brk=car.v>vmax+2?1:0,thr=car.v<vmax?1:0;const L=lat(car),ln=s[car.idx].line;drive(car,dt,thr,brk,clamp(a*2.6-(L-ln)*.04,-1,1))};
  const collide=()=>{for(let i=0;i<NC;i++)for(let j=i+1;j<NC;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<2.6&&d>0){const push=(2.6-d)/2,nx=dx/d,nz=dz/d;a.x-=nx*push;a.z-=nz*push;b.x+=nx*push;b.z+=nz*push;
    const fa=nx*Math.sin(a.h)+nz*Math.cos(a.h);if(fa>.5){a.v=Math.min(a.v,b.v*.97)}else if(fa<-.5)b.v=Math.min(b.v,a.v*.97);if((a==me||b==me)&&Math.abs(a.v-b.v)>3){shake=5;SFX.tone(120,.1,.2,'square',60)}}}};
  // ---------- camera ----------
  const look=(tx,ty,tz)=>{const dx=tx-cam.x,dy=ty-cam.y,dz=tz-cam.z;cam.yaw=Math.atan2(dx,dz);cam.p=Math.atan2(-dy,Math.hypot(dx,dz))};
  const updCam=(dt)=>{const c=me,fx=Math.sin(c.h),fz=Math.cos(c.h),rx=fz,rz=-fx,m=camMode;
    if(state=='menu'){flyT+=dt*.05;const s=tk.seg[Math.floor(flyT*tk.N)%tk.N];cam.x=s.x+s.nx*40;cam.z=s.z+s.nz*40;cam.y=26;look(s.x+s.tx*40,0,s.z+s.tz*40);setCam();return}
    const sm=(k)=>Math.min(1,dt*k);
    if(m==0||m==1){const back=m?17:8.5,up=m?6.5:2.9;if(!cam.ch)cam.ch={h:c.h};let d=c.h-cam.ch.h;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;cam.ch.h+=d*sm(6);const hx=Math.sin(cam.ch.h),hz=Math.cos(cam.ch.h);
      cam.x=c.x-hx*back;cam.z=c.z-hz*back;cam.y=up;look(c.x+hx*6,1+(m?0:.3),c.z+hz*6)}
    else if(m==2){cam.x=c.x-fx*.35;cam.z=c.z-fz*.35;cam.y=1.06;cam.yaw=c.h+c.steer*.05;cam.p=.035}
    else if(m==3){cam.x=c.x+fx*2.2;cam.z=c.z+fz*2.2;cam.y=.62;cam.yaw=c.h;cam.p=.02}
    else if(m==4){if(!tvCam||Math.hypot(tvCam.x-c.x,tvCam.z-c.z)>150){let b=null,bd=1e9;for(const t of tk.tv){const dx=t.x-c.x,dz=t.z-c.z,ahead=dx*fx+dz*fz,d=Math.hypot(dx,dz);if(ahead>0&&d<bd){bd=d;b=t}}tvCam=b||tk.tv[0]}
      cam.x=tvCam.x;cam.y=tvCam.y;cam.z=tvCam.z;look(c.x+fx*3,.6,c.z+fz*3)}
    else if(m==5){cam.x+=(c.x-fx*30+rx*12-cam.x)*sm(2);cam.z+=(c.z-fz*30+rz*12-cam.z)*sm(2);cam.y=42;look(c.x+fx*10,0,c.z+fz*10)}
    else{cam.x+=(c.x+rx*7-cam.x)*sm(5);cam.z+=(c.z+rz*7-cam.z)*sm(5);cam.y=1.3;look(c.x+fx*1.5,.6,c.z+fz*1.5)}
    if(shake>0){cam.x+=(Math.random()-.5)*shake*.03;cam.y+=(Math.random()-.5)*shake*.02}setCam()};
  // ---------- drawing ----------
  const drawSky=c=>{const hy=H/2-F*Math.tan(cam.p),t=tk;c.fillStyle=lg(c,0,Math.min(hy-260,0),0,hy,[[0,t.sky[0]],[1,t.sky[1]]]);c.fillRect(0,0,W,Math.max(0,hy)+2);
    if(t.night){c.fillStyle='#fff';for(let i=0;i<90;i++){const a=((i*137.5)%360)/360*TAU,x=((a-cam.yaw)/TAU*W*3%(W*3)+W*3)%(W*3)-W,y=hy-30-((i*53)%300);if(x>-2&&x<W)c.fillRect(x,y,1.5,1.5)}}
    const sa=t.sunset?.6:t.night?2.2:1.1,sx=W/2+Math.tan(((sa-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI)*F;
    if(Math.abs(((sa-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI)<1.2){const syy=hy-(t.sunset?30:t.night?180:200);c.drawImage(GLOW,sx-160,syy-160,320,320);c.fillStyle=t.night?'#f0f0ff':t.sunset?'#ffd8a0':'#fffbe8';c.beginPath();c.arc(sx,syy,t.night?18:t.sunset?34:22,0,TAU);c.fill()}
    // distant hills / skyline (parallax)
    for(const[layer,col,amp]of[[0,shade(t.hz,-.15),60],[1,shade(t.grass[1],-.35),30]]){c.fillStyle=t.night?['#0a1028','#060c08'][layer]:col;c.beginPath();c.moveTo(0,hy+2);
      for(let x=0;x<=W;x+=12){const a=cam.yaw+(x-W/2)/F*(1-layer*.0)+layer*9,hh=t.city&&layer==0?(Math.floor(a*30)%5+2)*14*(.5+.5*Math.sin(Math.floor(a*30)*7)):amp*(.5+.3*Math.sin(a*3)+.2*Math.sin(a*7.3+layer));c.lineTo(x,hy-hh)}c.lineTo(W,hy+2);c.fill()}
    c.fillStyle=lg(c,0,hy,0,H,[[0,t.night?'#0a160a':shade(t.grass[0],-.15)],[1,t.grass[0]]]);c.fillRect(0,hy,W,H-hy+2);
    c.fillStyle=lg(c,0,hy-40,0,hy+6,[[0,'rgba(0,0,0,0)'],[1,t.night?'rgba(20,30,70,.5)':'rgba(255,255,255,.35)']]);c.fillRect(0,hy-40,W,46);return hy};
  const drawTrack=c=>{const s=tk.seg,N=tk.N,cx=cam.x,cz=cam.z,R=cam.y>20?900:520,items=[];
    const P=(g,o,y=0)=>toC(g.x+g.nx*o,y,g.z+g.nz*o);
    for(let i=0;i<N;i++){const a=s[i],b=s[(i+1)%N],d=Math.hypot(a.x-cx,a.z-cz);if(d>R)continue;const q=toC(a.x,0,a.z);if(q[2]<-30)continue;items.push({i,a,b,d:q[2]})}
    items.sort((p,q)=>q.d-p.d);
    for(const it of items){const{a,b,i}=it;
      c.fillStyle=tk.night?'#1a261a':i%2?shade(tk.grass[1],.05):tk.grass[1];if(polyC(c,[P(a,-HW-13),P(b,-HW-13),P(b,HW+13),P(a,HW+13)]))c.fill()}
    for(const it of items){const{a,b,i}=it;
      if(a.kerb){c.fillStyle=tk.night?'#3a3428':'#d8c8a0';for(const sd of[-1,1]){if(polyC(c,[P(a,sd*(HW+1.4)),P(b,sd*(HW+1.4)),P(b,sd*(HW+8)),P(a,sd*(HW+8))]))c.fill()}}}
    for(const it of items){const{a,b,i}=it;
      const ash=i%2?'#4a4a52':'#47474f';c.fillStyle=tk.night?(i%2?'#2c2c36':'#2a2a33'):ash;if(polyC(c,[P(a,-HW),P(b,-HW),P(b,HW),P(a,HW)]))c.fill()}
    for(const it of items){const{a,b,i}=it;
      if(a.kerb){c.fillStyle=Math.floor(i/1)%2?'#e11d2e':'#f4f4f4';for(const sd of[-1,1])if(polyC(c,[P(a,sd*HW),P(b,sd*HW),P(b,sd*(HW+1.4)),P(a,sd*(HW+1.4))]))c.fill()}
      else{c.fillStyle='#e8e8e8';for(const sd of[-1,1])if(polyC(c,[P(a,sd*(HW-.5)),P(b,sd*(HW-.5)),P(b,sd*(HW-.2)),P(a,sd*(HW-.2))]))c.fill()}
      if(i<2){for(let k=-6;k<6;k++){c.fillStyle=(k+i)%2?'#111':'#fff';const o0=k*HW/6,o1=(k+1)*HW/6;if(polyC(c,[P(a,o0),P(b,o0),P(b,o1),P(a,o1)]))c.fill()}}
      if(i>=tk.N-4-NC*3&&i<tk.N-3&&i%3==2){c.fillStyle='#f4f4f4';for(const sd of[-1,1])if(polyC(c,[P(a,sd*3-1),P(b,sd*3-1),P(b,sd*3+1),P(a,sd*3+1)])){c.globalAlpha=.6;c.fill();c.globalAlpha=1}}
      if(tk.night&&i%9==4){/* lamp pool */const g=s[i];const q=toC(g.x+g.nx*(HW-1),0,g.z+g.nz*(HW-1));if(q[2]>1){const[x,y]=pr(q),r=F*14/q[2];c.globalAlpha=.25;c.drawImage(GLOW,x-r,y-r*.35,r*2,r*.7);c.globalAlpha=1}}}};
  const drawScene=c=>{const out=[],R=cam.y>20?700:420;
    // world objects
    for(const o of tk.obj){if(o.k=='gantry'){const g=tk.seg[o.i];const q=toC(g.x,6,g.z);if(q[2]>0)out.push({d:q[2],o,g})}else{const dx=o.x-cam.x,dz=o.z-cam.z;if(dx*dx+dz*dz>R*R)continue;const q=toC(o.x,2,o.z);if(q[2]<-20)continue;out.push({d:q[2],o})}}
    // barrier walls
    const s=tk.seg,N=tk.N;for(let i=0;i<N;i++){const a=s[i],dx=a.x-cam.x,dz=a.z-cam.z;if(dx*dx+dz*dz>200*200)continue;const b=s[(i+1)%N];for(const sd of[-1,1]){const p=[[a.x+a.nx*sd*(HW+13),a.z+a.nz*sd*(HW+13)],[b.x+b.nx*sd*(HW+13),b.z+b.nz*sd*(HW+13)]];const q=toC((p[0][0]+p[1][0])/2,.5,(p[0][1]+p[1][1])/2);if(q[2]<.3)continue;out.push({d:q[2],wall:p,i,sd})}}
    const faces=[];for(const car of cars){const dx=car.x-cam.x,dz=car.z-cam.z;if(dx*dx+dz*dz>R*R)continue;if(camMode==2&&car==me)continue;const q=toC(car.x,0,car.z);if(q[2]<-6)continue;
      out.push({d:q[2]+.01,shadow:car});carFaces(car,faces)}
    for(const f of faces)out.push(f);
    for(const p of smoke){const q=toC(p.x,p.y,p.z);if(q[2]>.5)out.push({d:q[2],sm:p,q})}
    out.sort((a,b)=>b.d-a.d);
    for(const it of out){
      if(it.cc){if(polyC(c,it.cc)){c.fillStyle=it.fill;c.fill()}continue}
      if(it.shadow){const car=it.shadow,ch=Math.cos(car.h),sh=Math.sin(car.h),v=(x,z)=>toC(car.x+x*ch+z*sh+.3,.02,car.z-x*sh+z*ch-.2);if(polyC(c,[v(-1.2,-2.4),v(1.2,-2.4),v(1.2,2.8),v(-1.2,2.8)])){c.fillStyle='rgba(0,0,0,.35)';c.fill()}
        if(tk.night||state=='grid'){const q=toC(car.x-sh*2.5,.5,car.z-ch*2.5);if(q[2]>.5){const[x,y]=pr(q),r=F*.9/q[2]*(1+.4*Math.sin(T*12));c.drawImage(RGLOW,x-r,y-r,r*2,r*2)}}continue}
      if(it.sm){const p=it.sm,[x,y]=pr(it.q),r=F*p.s*(2.2-p.l)/it.q[2];c.globalAlpha=p.l*.5;if(p.dirt){c.globalAlpha=p.l*.3;c.fillStyle='rgb(150,120,80)';c.beginPath();c.arc(x,y,r*.28,0,TAU);c.fill()}else c.drawImage(SMK,x-r,y-r,r*2,r*2);c.globalAlpha=1;continue}
      if(it.wall){const[p0,p1]=it.wall,hh=it.sd>0?1:1.1;if(polyC(c,[toC(p0[0],0,p0[1]),toC(p1[0],0,p1[1]),toC(p1[0],hh,p1[1]),toC(p0[0],hh,p0[1])])){c.fillStyle=tk.night?'#3a3a4a':(it.i%4<2?'#d8dce4':'#e11d2e');c.fill()}continue}
      const o=it.o;
      if(o.k=='tree'){const q=toC(o.x,0,o.z);if(q[2]<1)continue;const[x,y]=pr(q),h=F*14*o.s/q[2],w=h*.66;c.drawImage((tk.night?TREEN:TREE)[o.v],x-w/2,y-h,w,h)}
      else if(o.k=='lamp'){const q=toC(o.x,0,o.z),q2=toC(o.x,12,o.z);if(q[2]<1)continue;const[x,y]=pr(q),[x2,y2]=pr(q2);c.strokeStyle='#5a5a66';c.lineWidth=Math.max(1,F*.25/q[2]);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();const r=F*5/q[2];c.drawImage(GLOW,x2-r,y2-r,r*2,r*2)}
      else if(o.k=='board'||o.k=='stand'){const ca=Math.cos(o.a),sa=Math.sin(o.a),len=o.k=='stand'?22:9,ht=o.k=='stand'?9:2.2,v=(l,y,dd=0)=>toC(o.x+sa*l+ca*dd,y,o.z+ca*l-sa*dd);
        if(o.k=='stand'){for(const[a,b,col]of[[[v(-len,0,0),v(len,0,0),v(len,ht,-8),v(-len,ht,-8)],'crowd'],[[v(-len,ht,-8),v(len,ht,-8),v(len,ht+3,-8),v(-len,ht+3,-8)],'#e11d2e'],[[v(-len,ht+3,-8),v(len,ht+3,-8),v(len,ht+3.4,2),v(-len,ht+3.4,2)],'#2a2a32']].map(x=>[x[0],0,x[1]])){
            const p=clipNear(a);if(p.length<3)continue;c.beginPath();p.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();if(col=='crowd'){c.save();c.clip();const[x0,y0]=pr(p[0]),[x1,y1]=pr(p[2]||p[1]);c.drawImage(CROWD,Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0)+1,Math.abs(y1-y0)+1);if(tk.night){c.fillStyle='rgba(0,0,20,.5)';c.fill()}c.restore()}else{c.fillStyle=col;c.fill()}}}
        else{const a=[v(-len,.4),v(len,.4),v(len,ht),v(-len,ht)];const p=clipNear(a);if(p.length>=3){c.beginPath();p.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.save();c.clip();const xs=p.map(q=>pr(q)[0]),ys=p.map(q=>pr(q)[1]);c.drawImage(AD,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs)+1,Math.max(...ys)-Math.min(...ys)+1);c.restore()}}}
      else if(o.k=='bld'){const ca=Math.cos(o.a),sa=Math.sin(o.a),v=(x,y,z)=>toC(o.x+x*ca+z*sa,y,o.z-x*sa+z*ca),w=o.w/2,d=o.d/2;
        const fs=[[[v(-w,0,d),v(w,0,d),v(w,o.h,d),v(-w,o.h,d)],[sa,0,ca]],[[v(w,0,-d),v(-w,0,-d),v(-w,o.h,-d),v(w,o.h,-d)],[-sa,0,-ca]],[[v(w,0,d),v(w,0,-d),v(w,o.h,-d),v(w,o.h,d)],[ca,0,-sa]],[[v(-w,0,-d),v(-w,0,d),v(-w,o.h,d),v(-w,o.h,-d)],[-ca,0,sa]],[[v(-w,o.h,d),v(w,o.h,d),v(w,o.h,-d),v(-w,o.h,-d)],[0,1,0]]];
        for(const[pts,n]of fs){const fx=o.x+n[0]*w,fz=o.z+n[2]*d;if((cam.x-o.x)*n[0]+(cam.y-o.h/2)*n[1]*0+(cam.z-o.z)*n[2]<=0&&n[1]==0)continue;if(polyC(c,pts)){c.fillStyle=shade(o.c,(n[0]*.4-n[2]*.3+n[1]*.5)*.5-.1);c.fill()}}}
      else if(o.k=='gantry'){const g=it.g,v=(l,y)=>toC(g.x+g.nx*l,y,g.z+g.nz*l);for(const sd of[-1,1]){const a=[v(sd*(HW+1),0),v(sd*(HW+1.6),0),v(sd*(HW+1.6),7),v(sd*(HW+1),7)];if(polyC(c,a)){c.fillStyle='#2a2a32';c.fill()}}
        if(polyC(c,[v(-HW-1.6,5.6),v(HW+1.6,5.6),v(HW+1.6,7.4),v(-HW-1.6,7.4)])){c.fillStyle='#1a1a20';c.fill()}
        for(let k=0;k<5;k++){const q=v(-3+k*1.5,6.5);if(q[2]<.5)continue;const[x,y]=pr(q),r=F*.5/q[2],on=state=='grid'&&lights>k;c.fillStyle=on?'#ff2a3a':'#3a0a10';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();if(on)c.drawImage(RGLOW,x-r*3,y-r*3,r*6,r*6)}}}};
  const cockpit=c=>{// halo + wheel
    c.fillStyle='#14141a';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.72);c.quadraticCurveTo(W*.18,H*.78,W*.3,H*.78);c.lineTo(W*.7,H*.78);c.quadraticCurveTo(W*.82,H*.78,W,H*.72);c.lineTo(W,H);c.fill();
    c.fillStyle=me.col;c.beginPath();c.moveTo(W*.38,H*.78);c.lineTo(W*.47,H*.6);c.lineTo(W*.53,H*.6);c.lineTo(W*.62,H*.78);c.fill();
    c.strokeStyle='#202026';c.lineWidth=22;c.lineCap='round';c.beginPath();c.moveTo(W*.5,H*.78);c.lineTo(W*.5,H*.04);c.stroke();c.lineWidth=16;c.beginPath();c.moveTo(W*.5,H*.06);c.quadraticCurveTo(W*.16,H*.12,W*.08,H*.72);c.moveTo(W*.5,H*.06);c.quadraticCurveTo(W*.84,H*.12,W*.92,H*.72);c.stroke();
    // mirrors
    for(const sd of[-1,1]){c.fillStyle='#1a1a20';c.fillRect(W/2+sd*290-50,H*.66,100,40);c.fillStyle=lg(c,0,H*.66,0,H*.66+34,[[0,tk.sky[1]],[1,tk.grass[0]]]);c.fillRect(W/2+sd*290-46,H*.66+4,92,32)}
    c.save();c.translate(W/2,H*.95);c.rotate(me.steer*.9);c.fillStyle='#1c1c22';c.beginPath();c.roundRect(-150,-70,300,110,30);c.fill();c.fillStyle='#2a2a32';c.beginPath();c.roundRect(-120,-60,240,70,16);c.fill();
    c.fillStyle='#0a0a10';c.fillRect(-56,-52,112,48);c.fillStyle='#6cff9a';c.font='bold 26px "Russo One",sans-serif';c.textAlign='center';c.fillText(Math.round(me.v*3.6),0,-18);c.font='11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('KM/H',0,-8);
    const rpm=(me.v/88*7)%1;for(let k=0;k<10;k++){c.fillStyle=k/10<rpm?(k<4?'#2ac46a':k<7?'#ff3b50':'#5ad4ff'):'#2a2a32';c.beginPath();c.arc(-45+k*10,-62,3.5,0,TAU);c.fill()}
    for(const sd of[-1,1]){c.fillStyle='#e8b896';c.beginPath();c.ellipse(sd*128,-20,22,30,sd*.2,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(sd*128,-20,24,32,sd*.2,0,TAU);c.fill()}
    c.restore()};
  const fmt=t=>{const m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
  const BTN={cam:{x:W-70,y:12,w:58,h:46}};
  const drawHUD=c=>{const o=order(),pos=o.indexOf(me)+1;c.textBaseline='alphabetic';
    const box=(x,y,w,h)=>{c.fillStyle='rgba(8,4,6,.72)';c.beginPath();c.roundRect(x,y,w,h,12);c.fill();c.strokeStyle='rgba(225,29,46,.5)';c.lineWidth=1;c.stroke()};
    box(12,12,150,78);c.fillStyle='#ff4757';c.font='400 34px "Russo One",sans-serif';c.textAlign='left';c.fillText('P'+pos,24,52);c.fillStyle='#bfa5aa';c.font='600 14px Outfit,sans-serif';c.fillText('/ '+NC,24+c.measureText('P'+pos).width*2.3+4,52);
    c.fillStyle='#fff';c.font='600 14px Outfit,sans-serif';c.fillText('LAP '+clamp(me.lap+1,1,LAPS)+' / '+LAPS,24,76);
    box(172,12,180,78);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('LAP TIME',184,32);c.fillStyle='#fff';c.font='400 22px "Russo One",sans-serif';c.fillText(fmt(lapT),184,58);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(bestLap?'BEST '+fmt(bestLap):'BEST –',184,78);
    if(camMode!=2){const X=W/2+95;box(X-178,H-82,166,70);c.textAlign='right';c.fillStyle='#fff';c.font='400 36px "Russo One",sans-serif';c.fillText(Math.round(me.v*3.6),X-62,H-34);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('KM/H',X-24,H-34);
      const gear=me.v<1?'N':Math.min(7,1+Math.floor(me.v/88*7));c.fillStyle='#ffd34a';c.font='400 20px "Russo One",sans-serif';c.textAlign='left';c.fillText(gear,X-166,H-34);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(X-166,H-26,142,6);c.fillStyle=lg(c,X-166,0,X-24,0,[[0,'#2ac46a'],[.6,'#ffd34a'],[1,'#ff3b50']]);c.fillRect(X-166,H-26,142*Math.min(1,me.v/88),6)}
    // minimap
    const mm={x:W-178,y:68,w:166,h:120};box(mm.x,mm.y,mm.w,mm.h);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const s of tk.seg){x0=Math.min(x0,s.x);x1=Math.max(x1,s.x);z0=Math.min(z0,s.z);z1=Math.max(z1,s.z)}
    const sc=Math.min((mm.w-20)/(x1-x0),(mm.h-20)/(z1-z0)),M=(x,z)=>[mm.x+mm.w/2+(x-(x0+x1)/2)*sc,mm.y+mm.h/2-(z-(z0+z1)/2)*sc];c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();tk.seg.forEach((s,i)=>{const[x,y]=M(s.x,s.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();
    for(const car of cars.slice().reverse()){const[x,y]=M(car.x,car.z);c.fillStyle=car.col;c.beginPath();c.arc(x,y,car==me?5:3.5,0,TAU);c.fill();if(car==me){c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}}
    // standings
    box(12,100,150,22+NC*20);c.font='600 12px Outfit,sans-serif';o.forEach((car,i)=>{const y=120+i*20;c.fillStyle=car==me?'#ffd34a':'#fff';c.textAlign='left';c.fillText((i+1)+'. '+car.name,24,y);c.fillStyle=car.col;c.fillRect(140,y-10,10,10)});
    // camera button
    const b=BTN.cam;box(b.x,b.y,b.w,b.h);c.fillStyle='#fff';c.beginPath();c.roundRect(b.x+13,b.y+14,24,18,4);c.fill();c.beginPath();c.moveTo(b.x+37,b.y+23);c.lineTo(b.x+47,b.y+16);c.lineTo(b.x+47,b.y+30);c.fill();
    c.textAlign='center';c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(CAMS[camMode]+'  ·  C / 🎥 to change',W/2,26);
    if(msg&&msg.t>0){c.globalAlpha=Math.min(1,msg.t*2);c.font='400 42px "Russo One",sans-serif';c.fillStyle=msg.c||'#fff';c.shadowColor='rgba(225,29,46,.8)';c.shadowBlur=20;c.fillText(msg.s,W/2,H*.32);c.shadowBlur=0;if(msg.sub){c.font='600 18px Outfit,sans-serif';c.fillStyle='#fff';c.fillText(msg.sub,W/2,H*.32+32)}c.globalAlpha=1}
    if(state=='grid'){const n=lights;c.fillStyle='rgba(8,4,6,.8)';c.beginPath();c.roundRect(W/2-150,40,300,70,16);c.fill();for(let k=0;k<5;k++){const on=n>k;c.fillStyle=on?'#ff2a3a':'#2a0a10';c.shadowColor='#ff2a3a';c.shadowBlur=on?24:0;c.beginPath();c.arc(W/2-112+k*56,75,20,0,TAU);c.fill()}c.shadowBlur=0}
    c.textAlign='left'};
  const drawMenu=c=>{c.fillStyle='rgba(5,2,3,.55)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='400 40px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=24;c.fillText('CHOOSE A CIRCUIT',W/2,74);c.shadowBlur=0;
    c.font='600 15px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('3 laps · 6 cars · '+['Easy','Normal','Hard'][DIFF.v]+' rivals',W/2,102);
    TRK.forEach((t,i)=>{const x=W/2-450+i*305,y=130,w=290,h=300,on=i==sel;c.fillStyle=on?'rgba(60,10,18,.92)':'rgba(16,6,9,.86)';c.beginPath();c.roundRect(x,y,w,h,20);c.fill();c.strokeStyle=on?'#ff4757':'rgba(225,29,46,.4)';c.lineWidth=on?3:1.5;c.stroke();
      c.fillStyle=lg(c,0,y+14,0,y+180,[[0,t.sky[0]],[1,t.sky[1]]]);c.beginPath();c.roundRect(x+14,y+14,w-28,170,14);c.fill();
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const s of t.seg){x0=Math.min(x0,s.x);x1=Math.max(x1,s.x);z0=Math.min(z0,s.z);z1=Math.max(z1,s.z)}const sc=Math.min((w-70)/(x1-x0),140/(z1-z0));
      c.strokeStyle='#14141a';c.lineWidth=9;c.lineJoin='round';const path=()=>{c.beginPath();t.seg.forEach((s,k)=>{const px=x+w/2+(s.x-(x0+x1)/2)*sc,py=y+99-(s.z-(z0+z1)/2)*sc;k?c.lineTo(px,py):c.moveTo(px,py)});c.closePath()};path();c.stroke();c.strokeStyle=on?'#ff4757':'#fff';c.lineWidth=3;path();c.stroke();
      c.fillStyle='#fff';c.font='400 22px "Russo One",sans-serif';c.fillText(t.name,x+w/2,y+218);c.font='600 14px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(t.sub,x+w/2,y+242);c.fillText((t.len/1000).toFixed(2)+' km lap',x+w/2,y+262);
      const b=store.get('formula-best-'+i,0);if(b){c.fillStyle='#ffd34a';c.fillText('Best lap '+fmt(b),x+w/2,y+284)}});
    const b={x:W/2-110,y:452,w:220,h:56};c.fillStyle=lg(c,0,b.y,0,b.y+b.h,[[0,'#ff4a5c'],[1,'#b3101f']]);c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,28);c.fill();c.fillStyle='#fff';c.font='400 22px "Russo One",sans-serif';c.fillText('START RACE',W/2,b.y+36);
    c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('Tap a circuit, then Start · or press 1 2 3 and Enter',W/2,H-10);c.textAlign='left'};
  const finish=()=>{const o=order(),pos=o.indexOf(me)+1;const pts=[500,350,250,180,120,80][pos-1]*DIFF.p(.7,1,1.5);api.add(Math.round(pts));
    if(bestLap){const k='formula-best-'+sel,b=store.get(k,0);if(!b||bestLap<b)store.set(k,bestLap)}
    api.end((pos==1?'🏆 WINNER! ':'')+'P'+pos+' at '+tk.name+' · '+fmt(raceT)+(bestLap?' · best lap '+fmt(bestLap):''))};
  return{w:W,h:H,
    reset(){reset();SFX.resume();if(!aud)aud=mkAud();aud?.A.resume?.()},
    ended(){if(aud)aud.g.gain.value=0},destroy(){try{aud?.o.stop();aud?.o2.stop();aud?.A.close()}catch(e){}aud=null},
    step(dt){T+=dt;shake=Math.max(0,shake-dt*20);flash=Math.max(0,flash-dt);if(msg)msg.t-=dt;
      for(const p of smoke){p.l-=dt*1.1;p.y+=dt*.8}smoke=smoke.filter(p=>p.l>0);if(smoke.length>160)smoke.splice(0,smoke.length-160);
      if(state=='menu'){updCam(dt);sound();return}
      if(state=='grid'){lightT+=dt;const n=Math.min(5,Math.floor(lightT/.8));if(n>lights){lights=n;SFX.tone(440,.18,.2,'square')}
        if(lightT>4.6+(lightT>0?0:0)){state='race';lights=0;msg={s:'GO! GO! GO!',t:1.4,c:'#6cff9a'};SFX.tone(880,.4,.25,'square')}
        updCam(dt);sound();return}
      raceT+=dt;lapT+=dt;
      const L=keys.ArrowLeft||keys.KeyA,R=keys.ArrowRight||keys.KeyD,up=keys.ArrowUp||keys.KeyW,dn=keys.ArrowDown||keys.KeyS||keys.Space;if(up)gasUsed=true;
      let st=(R?1:0)-(L?1:0);const thr=state=='done'?.6:(up||(!gasUsed&&!dn))?1:0;let brk=dn?1:0;
      // easy assist: brake for corners and keep the car pointed along the road
      if(DIFF.v==0&&state=='race'){const vmax=safeV(me.idx,1.05);if(me.v>vmax+3&&!up)brk=Math.max(brk,.7)}
      if(me.ai){}else if(state=='done'){aiDrive(me,dt)}else drive(me,dt,brk?0:thr,brk,st);
      for(const car of cars){if(car.ai)aiDrive(car,dt);const crossed=nearest(car);
        if(crossed&&car.lap>=1&&!car.done){const lt=raceT-car.lt;car.lt=raceT;if(car==me){lastLap=lapT;if(!bestLap||lapT<bestLap)bestLap=lapT;msg={s:car.lap>=LAPS?'CHEQUERED FLAG!':car.lap==LAPS-1?'FINAL LAP':'LAP '+(car.lap+1),sub:'Lap time '+fmt(lapT),t:2};lapT=0;SFX.tone(660,.2,.2,'triangle',990)}
          if(car.lap>=LAPS){car.done=true;car.ft=raceT;if(car==me){state='done';finishT=4}}}
        else if(crossed&&car.lap==0&&car==me){lapT=0}}
      collide();if(state=='done'){finishT-=dt;if(finishT<=0){finishT=1e9;finish()}}
      updCam(dt);sound()},
    draw(c){c.save();drawSky(c);drawTrack(c);drawScene(c);
      if(state!='menu'&&camMode==2)cockpit(c);
      // speed rush
      if(state!='menu'&&me.v>55&&camMode<4){c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;for(let i=0;i<14;i++){const a=(i*2.4+T*7)%TAU,r0=200+((T*900+i*80)%300);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0*.6);c.lineTo(W/2+Math.cos(a)*(r0+60),H/2+Math.sin(a)*(r0+60)*.6);c.stroke()}}
      if(tk.night){c.fillStyle=rg(c,W/2,H/2,H*.3,W*.75,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,10,.45)']]);c.fillRect(0,0,W,H)}
      if(flash>0){c.fillStyle=`rgba(255,40,60,${flash})`;c.fillRect(0,0,W,H)}
      if(state=='menu')drawMenu(c);else drawHUD(c);c.restore()},
    key(code,down){keys[code]=down;if(!down)return;
      if(state=='menu'){if(code=='Digit1'||code=='Digit2'||code=='Digit3'){sel=+code.slice(5)-1;store.set('formula-track',sel);tk=TRK[sel];newRace();state='menu'}
        if(code=='ArrowLeft'||code=='ArrowRight'){sel=(sel+(code=='ArrowLeft'?2:1))%3;store.set('formula-track',sel);tk=TRK[sel];newRace();state='menu'}
        if(code=='Enter'||code=='Space'){newRace()}return}
      if(code=='KeyC'){camMode=(camMode+1)%CAMS.length;store.set('formula-cam',camMode);tvCam=null;cam.ch=null;msg={s:CAMS[camMode],t:.9}}},
    ptr(type,x,y){if(type!='down')return;
      if(state=='menu'){for(let i=0;i<3;i++){const bx=W/2-450+i*305;if(x>bx&&x<bx+290&&y>130&&y<430){if(sel!=i){sel=i;store.set('formula-track',sel);tk=TRK[sel];newRace();state='menu';SFX.tone(600,.05,.1,'sine')}else newRace();return}}
        if(x>W/2-110&&x<W/2+110&&y>452&&y<508)newRace();return}
      const b=BTN.cam;if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h){this.key('KeyC',true);keys.KeyC=false}},
    _S:()=>({state,lap:me.lap,idx:me.idx,v:me.v|0,pos:order().indexOf(me)+1,raceT:raceT|0,lat:+lat(me).toFixed(1),N:tk.N}),_C:()=>cars,_K:k=>{keys=k},_TK:()=>tk};
}
CRIMZO.add({id:'formula',isNew:true,pad:{l:[['◀','ArrowLeft'],['▶','ArrowRight']],r:[['▼','ArrowDown']]},name:'Formula Crimzo',cat:'Racing',make:formula,
  blurb:'A real 3D formula race. Pick one of three circuits, wait for the five red lights, then battle five rivals over three laps.',
  how:'Your car speeds up by itself: just steer, and brake before tight corners. Stay on the grey track; grass slows you down. Press C or tap the camera button to switch between 7 views: chase, far chase, cockpit, nose cam, TV camera, helicopter and side view.',
  score:'Points',
  ctl:{pc:[['← →','Steer'],['↓ / Space','Brake'],['↑','Accelerate (optional)'],['C','Change camera']],touch:[['◀ ▶','Steer'],['▼','Brake for corners'],['🎥 top right','Change camera']]},
  art:()=>frame('formula',`<rect width="320" height="200" fill="#2a78d8"/><rect y="110" width="320" height="90" fill="#3d8530"/><path d="M130 110h60l130 90H0z" fill="#4a4a52"/><path d="M150 110h20l40 90h-100z" fill="#55555e"/>
    <g transform="translate(160 160)"><rect x="-44" y="-18" width="88" height="14" rx="3" fill="#e11d2e"/><rect x="-14" y="-34" width="28" height="22" rx="6" fill="#e11d2e"/><rect x="-40" y="-40" width="80" height="8" fill="#fff"/><circle cx="-6" cy="-30" r="6" fill="#ffd34a"/>
    <rect x="-62" y="-16" width="18" height="20" rx="4" fill="#151518"/><rect x="44" y="-16" width="18" height="20" rx="4" fill="#151518"/></g>`,'#1a2a4a','#0d0406')});
