// Redline Rush: first-person highway racer drawn with a pseudo-3D road (curves, hills, traffic).
function racer(api){
  const W=640,H=400,SEG=200,RW=2000,DRAW=170,CAMH=720,D=1/Math.tan(50*Math.PI/180),CARW=760;
  const COLS=['#f7ecee','#7e0c1e','#ff8a95','#5a5a66','#ffb14a','#c4162a','#2b2b33'];
  // ---- build a looping track out of curvy, hilly sections ----
  const segs=[];
  const lastY=()=>segs.length?segs[segs.length-1].y:0;
  const add=(n,curve,dh)=>{const y0=lastY();for(let i=0;i<n;i++){const t=(i+1)/n,e=t<.25?t/.25:t>.75?(1-t)/.25:1;segs.push({curve:curve*e*e*(3-2*e),y:y0+dh*(1-Math.cos(Math.PI*t))/2,deco:[]})}};
  add(80,0,0);
  for(let k=0;k<26;k++)add(70+rnd(110),[0,0,-2.5,2.5,-4.5,4.5,-6.5,6.5][rnd(8)],[0,0,0,1600,-1600,2600,-2600][rnd(7)]);
  add(120,0,-lastY());add(60,0,0);
  const N=segs.length,LEN=N*SEG;
  segs.forEach((s,i)=>{s.y1=i?segs[i-1].y:0;
    if(i%5==0)s.deco.push({k:'lamp',off:-1.32},{k:'lamp',off:1.32});
    if(i%60==30)s.deco.push({k:'sign',off:i%120==30?-1.9:1.9});
    if(i%7==3&&i>20){const sd=(i*37)%2?-1:1,h=(i*7919)%100/100;s.deco.push({k:'bld',off:sd*(2.3+h*1.4),bw:2200+h*2600,bh:3000+((i*131)%100)/100*7000,c:(i*13)%4,sd:i})}});
  const BR={x:10,y:H-96,w:108,h:86},NBR={x:W-118,y:H-96,w:108,h:86},SNB={x:W-92,y:10,w:82,h:30};let snow=!!store.get('racer-snow',false);let nitro=1,nT=0;
  const mkc=(w,h,fn)=>GFX.mk(w,h,fn);
  const SKY=[0,1].map(k=>mkc(960,200,(c)=>{let x=0;while(x<960){const bw=30+Math.random()*50,bh=(k?50:80)+Math.random()*(k?60:110);x+=bw+4;
    const g=c.createLinearGradient(0,200-bh,0,200);g.addColorStop(0,k?'#2c0a12':'#1f060c');g.addColorStop(1,k?'#14040a':'#0c0306');c.fillStyle=g;c.fillRect(x-bw,200-bh,bw,bh);
    for(let wy=200-bh+6;wy<196;wy+=8)for(let wx=x-bw+4;wx<x-6;wx+=7)if(Math.random()<.22){c.fillStyle=Math.random()<.7?`rgba(255,${190+Math.random()*50|0},${120+Math.random()*60|0},${.35+Math.random()*.5})`:'rgba(255,90,110,.6)';c.fillRect(wx,wy,3,4)}
    if(Math.random()<.25){c.fillStyle='#ff3348';c.fillRect(x-bw/2-1,200-bh-8,2,8);c.beginPath();c.arc(x-bw/2,200-bh-9,2,0,7);c.fill()}}}));
  const NEB=mkc(1280,220,(c)=>{for(let i=0;i<26;i++){const x=Math.random()*1280,y=40+Math.random()*140,r=60+Math.random()*130,g=c.createRadialGradient(x,y,0,x,y,r),hue=[[255,40,90],[170,40,255],[255,120,60],[90,40,200]][i%4];g.addColorStop(0,`rgba(${hue},${.1+Math.random()*.12})`);g.addColorStop(1,`rgba(${hue},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}});
  const MTN=mkc(1280,120,(c)=>{const g=c.createLinearGradient(0,0,0,120);g.addColorStop(0,'#3a0d24');g.addColorStop(1,'#12040b');c.fillStyle=g;c.beginPath();c.moveTo(0,120);let y=70;for(let x=0;x<=1280;x+=16){y=Math.max(18,Math.min(100,y+(Math.random()-.5)*26));c.lineTo(x,x>1250?70+(y-70)*(1280-x)/30:y)}c.lineTo(1280,120);c.fill();
    c.strokeStyle='rgba(255,90,140,.35)';c.lineWidth=1.2;c.stroke()});
  const BEAM=[{x:.22,p:0,sp:.5},{x:.63,p:2,sp:.37},{x:.85,p:4,sp:.43}];let shoot=null;
  const STARS=[...Array(140)].map(()=>[Math.random()*W,Math.random()*H*.4,Math.random()*1.4+.3,Math.random()*6]);
  const GL=mkc(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,120,130,.9)');g.addColorStop(.3,'rgba(255,60,80,.35)');g.addColorStop(1,'rgba(255,40,60,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
  let DUST=null;
  const GW=mkc(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,235,200,.95)');g.addColorStop(.3,'rgba(255,200,150,.35)');g.addColorStop(1,'rgba(255,190,140,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
  const HZ=[70,14,26],mixc=(a,t)=>`rgb(${a[0]+(HZ[0]-a[0])*t|0},${a[1]+(HZ[1]-a[1])*t|0},${a[2]+(HZ[2]-a[2])*t|0})`;
  let drg=null,pos,speed,max,px,tx,keys={},cars,coins,acc,sky,shake,steer,flash,hit=0,spark=0,sparkSide=0,pops=[],ncoin=0,crashT=null,crashDir=1,spinA=0,deb=[],crack=null;const LIM=.95;
  const segAt=z=>segs[Math.floor(z/SEG)%N];
  // traffic: all cars cruise at the same speed and are placed so one lane is always open
  const TC=matchMedia('(pointer:coarse)').matches,LANE=[-.66,0,.66],LSP=[.36,.36,.36],sd=(a,b)=>{let d=(a-b)%LEN;if(d>LEN/2)d-=LEN;if(d<-LEN/2)d+=LEN;return d};
  const spawnCar=z=>{z=(z%LEN+LEN)%LEN;const ok=[0,1,2].filter(l=>!cars.some(c=>c.l==l&&Math.abs(sd(c.z,z))<1100)&&new Set(cars.filter(c=>Math.abs(sd(c.z,z))<1500).map(c=>c.l).concat(l)).size<3);
    if(ok.length){const l=ok[rnd(ok.length)];cars.push({z,l,off:LANE[l],col:COLS[rnd(COLS.length)],t:[0,0,1,2,3,3][rnd(6)]})}};
  const rel=z=>((z-pos)%LEN+LEN)%LEN;
  return {w:W,h:H,hover:true,
    reset(){nitro=1;nT=0;pops=[];ncoin=0;crashT=null;spinA=0;deb=[];crack=null;pos=0;speed=0;max=TC?10400:12600;px=tx=0;hit=0;spark=0;cars=[];coins=[];acc=0;sky=0;shake=0;steer=0;flash=0;
      for(let z=6500;z<DRAW*SEG;z+=(1200+Math.random()*1100)*DIFF.p(1.5,1,.75)*(TC?1.45:1)){spawnCar(z);if(Math.random()<(TC?.12:.35))spawnCar(z+Math.random()*300)}
      for(let i=0;i<14;i++)coins.push({z:2500+i*LEN/14+Math.random()*800,off:[-.66,0,.66][rnd(3)],spin:Math.random()*6})},
    step(dt){
      if(crashT!==null){crashT+=dt;speed*=Math.exp(-dt*2.4);pos=(pos+speed*dt)%LEN;const k=Math.max(0,1-crashT/1.3);spinA+=crashDir*dt*5.5*k;px+=crashDir*dt*.5*k;shake=Math.max(0,2.6-crashT*1.8);flash=Math.max(0,flash-dt*1.2);
        for(const d of deb){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=420*dt;d.r+=d.vr*dt;d.l-=dt*.6}deb=deb.filter(d=>d.l>0&&d.y<H+40);if(crashT>1.7){crashT=99;return api.end('You crashed into a car!')}return}
      max=Math.min(19000,max+dt*36);
      const off=false;
      if(keys.B||keys.PB)speed-=max*1.1*dt;else speed+=max*(off?-.1:.32)*dt;
      if(off)speed=Math.max(speed-max*.6*dt,Math.min(speed,max*.35));
      if(nT>0){nT-=dt;nitro=Math.max(0,nitro-dt/2.6);speed+=max*.9*dt}else nitro=Math.min(1,nitro+dt/12);if(speed>max&&nT<=0)speed=Math.max(max,speed-max*.5*dt);
      speed=clamp(speed,0,max*(nT>0||speed>max?1.35:1));const pct=Math.min(1.35,speed/max);
      pos=(pos+speed*dt)%LEN;
      const s=segAt(pos);
      const sr=snow?2:2.6;if(CRIMZO.tilt!=null&&!keys.L&&!keys.R&&!drg)tx=CRIMZO.tilt*LIM;if(!TC&&keys.L)tx=Math.max(-LIM,tx-dt*sr);if(!TC&&keys.R)tx=Math.min(LIM,tx+dt*sr);tx=clamp(tx,-LIM,LIM);hit=Math.max(0,hit-dt);spark=Math.max(0,spark-dt);
      const before=px;px+=(tx-px)*Math.min(1,dt*(snow?4.2:7)*(TC?1.5:1));px-=s.curve*dt*pct*pct*.15;if(Math.abs(px)>LIM){const sg=Math.sign(px);px=sg*LIM;if(hit<=0&&pct>.15){speed*=.72;hit=.35;spark=.45;sparkSide=sg;tx=sg*(LIM-.25)}else tx=clamp(tx,-LIM,LIM)}
      {const want=clamp((keys.L?-.8:0)+(keys.R?.8:0)+(keys.L||keys.R?0:(tx-px)*2.4)+s.curve*.06*pct,-1,1),d=want-steer;steer+=clamp(d*Math.min(1,dt*6),-dt*3,dt*3)}
      sky+=s.curve*pct*dt*.004;shake=spark>0?spark*1.6:0;flash=Math.max(0,flash-dt);
      for(const c of cars){c.z=(c.z+LSP[c.l]*max*dt)%LEN;const r=rel(c.z);const dz=sd(c.z,pos);if(dz<(TC?270:330)&&dz>-100&&Math.abs(c.off-px)<(TC?.29:.36)){crashT=0;crashDir=c.off>px?-1:1;flash=.9;c.z+=500;c.hitT=1;
        SFX.noise(.5,.6,800,.8,120);SFX.tone(70,.4,.45,'square',30);setTimeout(()=>SFX.noise(.7,.25,3500,2,1500),60);
        const ix=W/2-crashDir*70,iy=H*.32;crack={x:ix,y:iy,l:[...Array(14)].map((_,i)=>{const a=i/14*Math.PI*2+Math.random()*.3;let x=ix,y=iy;const pts=[[x,y]];for(let k=0;k<5;k++){x+=Math.cos(a+(Math.random()-.5)*.5)*(18+Math.random()*30);y+=Math.sin(a+(Math.random()-.5)*.5)*(14+Math.random()*24);pts.push([x,y])}return pts})};
        for(let k=0;k<70;k++){const a=Math.random()*Math.PI*2,sp=120+Math.random()*420;deb.push({x:ix,y:iy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-160,r:Math.random()*6,vr:(Math.random()-.5)*14,l:1+Math.random(),sz:2+Math.random()*5,k:k%3==0?'spark':k%3==1?'glass':'part',col:c.col})}return}}
      const gone=cars.filter(c=>rel(c.z)>LEN-1500);if(gone.length){cars=cars.filter(c=>!gone.includes(c));for(const g of gone){spawnCar(pos+DRAW*SEG-1500+Math.random()*3000);if(Math.random()<(TC?.08:.3))spawnCar(pos+DRAW*SEG-1500+Math.random()*3000)}}
      for(const o of coins){o.spin+=dt*5;const r=rel(o.z);if(r<320&&Math.abs(o.off-px)<.45){api.add(50);api.ev?.('coin');flash=.35;ncoin++;pops.push({t:1.1,x:(o.off-px)*120});o.z=(pos+LEN*.4+Math.random()*LEN*.4)%LEN;o.off=[-.66,0,.66][rnd(3)]}}
      for(const q of pops)q.t-=dt;pops=pops.filter(q=>q.t>0);
      acc+=speed*dt/350;while(acc>=1){acc--;api.add(1)}},
    fire(){if(nT>0||nitro<.3||crashT!==null)return;nT=nitro*2.6;SFX.noise(.9,.35,700,.6,2400);SFX.tone(160,.5,.18,'sawtooth',420)},
    key(k,down){if(down&&(k=='KeyN'||k=='ShiftLeft'||k=='ShiftRight'||k=='ArrowUp'||k=='KeyW'))this.fire();const lane=d=>{const cur=LANE.reduce((b,l,i)=>Math.abs(l-tx)<Math.abs(LANE[b]-tx)?i:b,0);tx=LANE[clamp(cur+d,0,2)]};if(k=='ArrowLeft'||k=='KeyA'){keys.L=down;if(down){if(TC)lane(-1);else tx=px}}if(k=='ArrowRight'||k=='KeyD'){keys.R=down;if(down){if(TC)lane(1);else tx=px}}if(k=='ArrowDown'||k=='KeyS'||k=='Space')keys.B=down;if(down&&k=='KeyO'){snow=!snow;store.set('racer-snow',snow)}},
    ptr(type,x,y){if(type=='down'&&x>SNB.x&&x<SNB.x+SNB.w&&y>SNB.y&&y<SNB.y+SNB.h){snow=!snow;store.set('racer-snow',snow);SFX.tone(700,.06,.1,'sine');return}if(type=='down'&&x>NBR.x&&x<NBR.x+NBR.w&&y>NBR.y&&y<NBR.y+NBR.h){this.fire();return}const inB=x>BR.x&&x<BR.x+BR.w&&y>BR.y&&y<BR.y+BR.h;if(type=='down'&&inB){keys.PB=true;return}if(type=='up'){keys.PB=false;drg=null;return}if(inB)return;if(TC){if(type=='down')drg={f:x,t:tx};else if(drg)tx=clamp(drg.t+(x-drg.f)/W*3.2,-LIM,LIM);return}tx=clamp((x/W-.5)*2.6,-LIM,LIM)},
    draw(c){
      const pct=speed/max;
      c.save();if(shake)c.translate((Math.random()-.5)*6*shake,(Math.random()-.5)*6*shake);if(spinA){c.translate(W/2,H*.6);c.rotate(spinA*.35);c.scale(1.2,1.2);c.translate(-W/2,-H*.6)}
      // sky, moon and city skyline
      const g=c.createLinearGradient(0,0,0,H*.55);g.addColorStop(0,'#04010a');g.addColorStop(.45,'#1d0526');g.addColorStop(.8,'#5c0b2a');g.addColorStop(1,'#a3172e');c.fillStyle=g;c.fillRect(-10,-10,W+20,H+20);
      {const o=((-sky*120)%1280+1280)%1280;c.globalCompositeOperation='lighter';c.drawImage(NEB,-o,0);c.drawImage(NEB,1280-o,0);c.globalCompositeOperation='source-over'}
      for(const [x,y,r,ph] of STARS){c.globalAlpha=.4+.4*Math.sin(performance.now()/700+ph);c.fillStyle='#ffe9ec';c.fillRect(((x-sky*200)%W+W)%W,y,r,r)}c.globalAlpha=1;
      const mx=((W*.75-sky*900)%(W+200)+W+200)%(W+200)-100;const mg0=c.createRadialGradient(mx,70,10,mx,70,90);mg0.addColorStop(0,'rgba(255,217,221,.35)');mg0.addColorStop(1,'rgba(255,217,221,0)');c.fillStyle=mg0;c.fillRect(mx-90,-20,180,180);
      c.fillStyle='#ffe3e6';c.beginPath();c.arc(mx,70,24,0,7);c.fill();
      {const now=performance.now()/1000;if(!shoot&&Math.random()<.004)shoot={x:Math.random()*W*.8+W*.1,y:Math.random()*60+10,t:0};if(shoot){shoot.t+=1/60;const L=shoot.t*400,a=Math.max(0,1-shoot.t*1.6);const sg=c.createLinearGradient(shoot.x+L,shoot.y+L*.35,shoot.x+L-70,shoot.y+L*.35-25);sg.addColorStop(0,`rgba(255,255,255,${a})`);sg.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=sg;c.lineWidth=1.6;c.beginPath();c.moveTo(shoot.x+L,shoot.y+L*.35);c.lineTo(shoot.x+L-70,shoot.y+L*.35-25);c.stroke();if(a<=0)shoot=null}
       {const o=((-sky*200)%1280+1280)%1280;c.drawImage(MTN,-o,H/2-112);c.drawImage(MTN,1280-o,H/2-112)}
       c.globalCompositeOperation='lighter';for(const b of BEAM){const bx=((b.x*W-sky*380)%(W+200)+W+200)%(W+200)-100,ang=Math.sin(now*b.sp+b.p)*.5-Math.PI/2,bg=c.createLinearGradient(bx,H/2,bx+Math.cos(ang)*260,H/2+Math.sin(ang)*260);bg.addColorStop(0,'rgba(255,170,200,.22)');bg.addColorStop(1,'rgba(255,170,200,0)');c.fillStyle=bg;c.beginPath();c.moveTo(bx,H/2-10);c.lineTo(bx+Math.cos(ang-.06)*300,H/2-10+Math.sin(ang-.06)*300);c.lineTo(bx+Math.cos(ang+.06)*300,H/2-10+Math.sin(ang+.06)*300);c.fill()}c.globalCompositeOperation='source-over'}c.fillStyle='rgba(200,160,170,.35)';for(const [a,b,r] of [[-7,-5,5],[6,4,4],[2,-10,3],[-4,9,3]]){c.beginPath();c.arc(mx+a,70+b,r,0,7);c.fill()}
      for(const [k,sp] of [[1,300],[0,600]]){const o=((-sky*sp)%960+960)%960;c.drawImage(SKY[k],-o,H/2+6-200);c.drawImage(SKY[k],960-o,H/2+6-200)}
      const hz=c.createLinearGradient(0,H/2-30,0,H/2+8);hz.addColorStop(0,'rgba(120,20,35,0)');hz.addColorStop(1,'rgba(120,20,35,.55)');c.fillStyle=hz;c.fillRect(0,H/2-30,W,40);
      // road
      const base=Math.floor(pos/SEG),pp=(pos%SEG)/SEG,s0=segs[base%N],camY=s0.y1+(s0.y-s0.y1)*pp+CAMH;
      let x=0,dx=-s0.curve*pp,maxy=H;const camX=px*RW;
      const proj=(wy,wz,xs)=>{const sc=D/wz;return{X:W/2+sc*(xs-camX)*W/2,Y:H/2-sc*(wy-camY)*H/2,w:sc*RW*W/2,s:sc*W/2}};
      const quad=(col,x1,y1,w1,x2,y2,w2)=>{c.fillStyle=col;c.beginPath();c.moveTo(x1-w1,y1);c.lineTo(x2-w2,y2);c.lineTo(x2+w2,y2);c.lineTo(x1+w1,y1+1);c.lineTo(x1-w1,y1+1);c.fill()};
      const vis=[];
      for(let n=0;n<DRAW;n++){
        const i=(base+n)%N,s=segs[i],z1=n*SEG-pp*SEG,z2=z1+SEG;
        s.clip=maxy;s.vis=false;
        if(z1<=60){x+=dx;dx+=s.curve;continue}
        const p1=proj(s.y1,z1,x),p2=proj(s.y,z2,x+dx);x+=dx;dx+=s.curve;
        s.p1=p1;s.p2=p2;s.z1=z1;s.vis=true;vis.push(i);
        if(p2.Y>=p1.Y||p2.Y>=maxy)continue;
        const alt=Math.floor(i/3)%2,fg=Math.min(1,(n/DRAW)**1.4*1.3),lit=Math.max(0,1-Math.abs((i%5)-.5)/3)*.5*(1-fg);
        c.fillStyle=mixc(snow?(alt?[190,196,210]:[172,178,194]):(alt?[30,8,13]:[22,6,10]),fg);c.fillRect(0,p2.Y,W,p1.Y-p2.Y+1);
        quad(mixc(alt?[225,29,46]:[247,236,238],fg),p1.X,p1.Y,p1.w*1.12,p2.X,p2.Y,p2.w*1.12);
        quad(mixc([43+lit*60|0,34+lit*40|0,38+lit*40|0].map((v,j)=>v+(alt?3:0)),fg),p1.X,p1.Y,p1.w,p2.X,p2.Y,p2.w);
        if(n<40)for(const l of[-.75,-.25,.25,.75])quad(`rgba(0,0,0,${.12*(1-n/40)})`,p1.X+p1.w*l,p1.Y,p1.w/14,p2.X+p2.w*l,p2.Y,p2.w/14);
        if(alt)for(const l of[-1/3,1/3])quad(`rgba(247,236,238,${.8*(1-fg)})`,p1.X+p1.w*l,p1.Y,p1.w/55,p2.X+p2.w*l,p2.Y,p2.w/55);
        // road surface with depth: cracks you can see into, raised patches (High graphics only)
        if(n<46&&!RFX.low&&!snow){const hh=k=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};const fa=(1-n/46);
          if(hh(1)<.12){const o=(hh(2)*2-1)*.6,ww=.08+hh(3)*.12,lip=Math.max(1,p1.w*.006);c.globalAlpha=fa;c.fillStyle='rgba(16,12,14,.45)';c.beginPath();c.moveTo(p1.X+p1.w*(o-ww),p1.Y-lip);c.lineTo(p2.X+p2.w*(o-ww),p2.Y-lip*.6);c.lineTo(p2.X+p2.w*(o+ww),p2.Y-lip*.6);c.lineTo(p1.X+p1.w*(o+ww),p1.Y-lip);c.fill();
            c.fillStyle='rgba(120,110,116,.5)';c.fillRect(p1.X+p1.w*(o-ww),p1.Y-lip,p1.w*ww*2,lip);c.globalAlpha=1}
          if(hh(4)<.4){const pts=[];let o=(hh(5)*2-1)*.8;for(let k=0;k<=4;k++){const f=k/4;pts.push([p1.X+(p2.X-p1.X)*f+(p1.w+(p2.w-p1.w)*f)*o,p1.Y+(p2.Y-p1.Y)*f,p1.w+(p2.w-p1.w)*f]);o+=(hh(6+k)-.5)*.12}
            const cw=q=>Math.max(.6,q[2]*.012),dep=q=>Math.max(.5,q[2]*.016);c.globalAlpha=fa;
            const poly=(dy,k)=>{c.beginPath();pts.forEach((q,j)=>j?c.lineTo(q[0]-cw(q)*k,q[1]+dy(q)):c.moveTo(q[0]-cw(q)*k,q[1]+dy(q)));for(let j=pts.length-1;j>=0;j--){const q=pts[j];c.lineTo(q[0]+cw(q)*k,q[1]+dy(q))}c.closePath()};
            poly(()=>0,1);c.fillStyle='#4a3e44';c.fill();c.save();c.clip();poly(dep,1);c.fillStyle='#060405';c.fill();c.restore();poly(()=>-.5,1.9);c.fillStyle='rgba(0,0,0,.18)';c.fill();c.globalAlpha=1}}
        maxy=p2.Y}
      // things on the road, far to near
      const at=(s,z)=>{const f=clamp((z-s.z1)/SEG,0,1),a=s.p1,b=s.p2;return{X:a.X+(b.X-a.X)*f,Y:a.Y+(b.Y-a.Y)*f,s:a.s+(b.s-a.s)*f,w:a.w+(b.w-a.w)*f}};
      const byseg={};const put=(z,o)=>{const r=rel(z);const n=Math.floor((r+pp*SEG)/SEG);if(n<DRAW){(byseg[n]=byseg[n]||[]).push([r,o])}};
      for(const k of cars)put(k.z,k);for(const o of coins)put(o.z,o);
      for(let n=DRAW-1;n>=0;n--){const i=(base+n)%N,s=segs[i];if(!s.vis)continue;
        c.save();c.beginPath();c.rect(0,0,W,s.clip);c.clip();
        if(n>0&&s.p2.Y<s.p1.Y){const a1=s.p1,b1=s.p2,hr1=a1.s*420,hr2=b1.s*420,alt=Math.floor(i/3)%2,fg=Math.min(1,(n/DRAW)**1.4*1.3);
          for(const sd2 of[-1,1]){const x1=a1.X+sd2*a1.w*1.2,x2=b1.X+sd2*b1.w*1.2;c.fillStyle=mixc(alt?[120,125,140]:[150,155,170],fg);c.beginPath();c.moveTo(x1,a1.Y-hr1);c.lineTo(x2,b1.Y-hr2);c.lineTo(x2,b1.Y);c.lineTo(x1,a1.Y);c.fill();
            c.fillStyle=mixc([225,29,46],fg);c.beginPath();c.moveTo(x1,a1.Y-hr1);c.lineTo(x2,b1.Y-hr2);c.lineTo(x2,b1.Y-hr2*.72);c.lineTo(x1,a1.Y-hr1*.72);c.fill();
            if(i%2==0){c.fillStyle=`rgba(255,230,150,${.9*(1-fg)})`;c.fillRect(x1-a1.s*30,a1.Y-hr1*.5,Math.max(1,a1.s*60),Math.max(1,a1.s*50))}}}
        for(const d of (n>2?s.deco:[])){const sx=s.p1.X+s.p1.s*d.off*RW,sy=s.p1.Y,k=s.p1.s;
          if(d.k=='bld'){const bw=k*d.bw,bh=k*d.bh,x0=sx-bw/2,fg=Math.min(1,(n/DRAW)**1.4*1.3),BC=[[40,14,22],[28,18,34],[46,24,28],[22,22,30]][d.c];
            c.fillStyle=mixc(BC,fg);c.fillRect(x0,sy-bh,bw,bh);c.fillStyle=mixc(BC.map(v=>v*.6|0),fg);c.fillRect(d.off<0?x0+bw*.92:x0,sy-bh,bw*.08,bh);
            if(snow){c.fillStyle=mixc([220,226,236],fg);c.fillRect(x0-bw*.02,sy-bh-Math.max(1,k*120),bw*1.04,Math.max(1,k*140))}
            if(bw>14&&fg<.9){const cw=Math.max(2,k*260),rh=Math.max(2,k*420);for(let yy=sy-bh+rh;yy<sy-rh*1.2;yy+=rh*1.7)for(let xx=x0+cw;xx<x0+bw-cw*1.6;xx+=cw*1.9){const h=((d.sd*31+(xx-x0)/cw*7+(yy-sy)/rh*13)|0)%9;if(h<4){c.fillStyle=h<1?'rgba(255,110,130,.85)':`rgba(255,${200+h*10},${140+h*15},${.85*(1-fg)})`;c.fillRect(xx,yy,cw,rh)}}}
            if(d.c==1&&bh>20){c.fillStyle='#ff3348';c.fillRect(sx-1,sy-bh-k*600,Math.max(1,k*40),k*600)}continue}
          if(d.k=='lamp'){const hx=sx-Math.sign(d.off)*k*700,hy=sy-k*2400;c.fillStyle='#2a0d12';c.fillRect(sx-k*28,hy,k*56,k*2400);c.strokeStyle='#2a0d12';c.lineWidth=Math.max(1,k*40);c.beginPath();c.moveTo(sx,hy+k*40);c.quadraticCurveTo(sx,hy-k*60,hx,hy);c.stroke();
            c.fillStyle='#ffe7cf';c.beginPath();c.ellipse(hx,hy+k*20,k*140,k*40,0,0,7);c.fill();const gr=k*520;c.globalCompositeOperation='lighter';c.drawImage(GW,hx-gr,hy-gr*.7,gr*2,gr*1.6);c.globalAlpha=.18;c.drawImage(GW,hx-gr*2,sy-gr*.3,gr*4,gr*.6);c.globalAlpha=.22;c.drawImage(GW,hx-gr*.25,sy-gr*.1,gr*.5,gr*1.4);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
          else{const bw=k*2600,bh=k*1100;c.fillStyle='#2a0d12';c.fillRect(sx-bw*.35,sy-bh*1.6,k*60,bh*1.6);c.fillRect(sx+bw*.3,sy-bh*1.6,k*60,bh*1.6);c.fillStyle='#e11d2e';c.fillRect(sx-bw/2,sy-bh*2.4,bw,bh);
            if(bh>6){c.fillStyle='#fff';c.font=`${bh*.55}px "Russo One",sans-serif`;c.textAlign='center';c.fillText('CRIMZO',sx,sy-bh*1.75);c.textAlign='left'}}}
        for(const [r,o] of (byseg[n]||[]).sort((a,b)=>b[0]-a[0])){const p=at(s,r);const X=p.X+p.w*o.off;
          if(o.col&&o.t){const w=p.s*CARW*(o.t==1?1.12:o.t==2?1.02:1.06),y=p.Y;if(w<1)continue;
            const sg=c.createRadialGradient(X,y,0,X,y,w*.7);sg.addColorStop(0,'rgba(0,0,0,.6)');sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.ellipse(X,y,w*.7,w*.12,0,0,7);c.fill();
            c.fillStyle='#050203';c.beginPath();c.roundRect(X-w*.46,y-w*.15,w*.16,w*.15,w*.02);c.roundRect(X+w*.3,y-w*.15,w*.16,w*.15,w*.02);c.fill();
            if(o.t==1){const h=w*1.05;c.fillStyle='#d8d4d8';c.beginPath();c.roundRect(X-w*.5,y-h,w,h*.86,w*.03);c.fill();c.fillStyle=o.col;c.fillRect(X-w*.5,y-h*.55,w,h*.08);
              c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=Math.max(1,w*.012);c.beginPath();c.moveTo(X,y-h*.98);c.lineTo(X,y-h*.16);c.stroke();c.fillStyle='#1a1418';c.fillRect(X-w*.5,y-h*.16,w,h*.08);
              c.fillStyle='#ff2b3e';c.fillRect(X-w*.47,y-h*.26,w*.08,h*.06);c.fillRect(X+w*.39,y-h*.26,w*.08,h*.06);c.fillStyle='#ffb14a';c.fillRect(X-w*.47,y-h*.995,w*.06,h*.03);c.fillRect(X+w*.41,y-h*.995,w*.06,h*.03)}
            else if(o.t==2){const h=w*.82;c.fillStyle=o.col;c.beginPath();c.roundRect(X-w*.49,y-h,w*.98,h*.86,w*.06);c.fill();c.fillStyle='#120609';c.beginPath();c.roundRect(X-w*.4,y-h*.92,w*.8,h*.3,w*.03);c.fill();
              c.fillStyle='rgba(255,255,255,.15)';c.fillRect(X-w*.49,y-h*.56,w*.98,Math.max(1,h*.02));c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=Math.max(1,w*.01);c.beginPath();c.moveTo(X,y-h*.6);c.lineTo(X,y-h*.18);c.stroke();
              c.fillStyle='#ff2b3e';c.fillRect(X-w*.48,y-h*.5,w*.07,h*.22);c.fillRect(X+w*.41,y-h*.5,w*.07,h*.22);c.fillStyle='#111';c.fillRect(X-w*.46,y-h*.2,w*.92,h*.07)}
            else{const h=w*.4;c.fillStyle=o.col;c.beginPath();c.moveTo(X-w*.52,y-h*.2);c.lineTo(X-w*.52,y-h*.9);c.lineTo(X-w*.32,y-h*1.45);c.lineTo(X+w*.32,y-h*1.45);c.lineTo(X+w*.52,y-h*.9);c.lineTo(X+w*.52,y-h*.2);c.fill();
              c.fillStyle='#100609';c.beginPath();c.moveTo(X-w*.28,y-h*1.0);c.lineTo(X-w*.24,y-h*1.38);c.lineTo(X+w*.24,y-h*1.38);c.lineTo(X+w*.28,y-h*1.0);c.fill();
              c.fillStyle='#111';c.fillRect(X-w*.5,y-h*1.62,w,h*.12);c.fillRect(X-w*.4,y-h*1.5,w*.04,h*.2);c.fillRect(X+w*.36,y-h*1.5,w*.04,h*.2);
              c.fillStyle='#ff2b3e';c.fillRect(X-w*.48,y-h*.85,w*.96,h*.1);c.fillStyle='#222';c.beginPath();c.arc(X-w*.12,y-h*.32,w*.04,0,7);c.arc(X+w*.12,y-h*.32,w*.04,0,7);c.fill()}
            const gr=w*.3;c.globalCompositeOperation='lighter';c.drawImage(GL,X-w*.42-gr,y-w*.35-gr,gr*2,gr*2);c.drawImage(GL,X+w*.42-gr,y-w*.35-gr,gr*2,gr*2);c.globalCompositeOperation='source-over'}
          else if(o.col){const w=p.s*CARW,h=w*.55,y=p.Y;if(w<1)continue;
            const sg=c.createRadialGradient(X,y,0,X,y,w*.7);sg.addColorStop(0,'rgba(0,0,0,.6)');sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.ellipse(X,y,w*.7,w*.12,0,0,7);c.fill();
            c.fillStyle='#050203';c.beginPath();c.roundRect(X-w*.46,y-h*.3,w*.17,h*.3,w*.03);c.roundRect(X+w*.29,y-h*.3,w*.17,h*.3,w*.03);c.fill();
            const bg=c.createLinearGradient(0,y-h,0,y-h*.15);bg.addColorStop(0,o.col);bg.addColorStop(.55,o.col);bg.addColorStop(1,'#0b0507');
            c.fillStyle=bg;c.beginPath();c.moveTo(X-w*.5,y-h*.2);c.lineTo(X-w*.5,y-h*.78);c.quadraticCurveTo(X-w*.5,y-h*.95,X-w*.4,y-h*.96);c.lineTo(X+w*.4,y-h*.96);c.quadraticCurveTo(X+w*.5,y-h*.95,X+w*.5,y-h*.78);c.lineTo(X+w*.5,y-h*.2);c.closePath();c.fill();
            c.fillStyle=o.col;c.beginPath();c.moveTo(X-w*.42,y-h*.96);c.lineTo(X-w*.33,y-h*1.38);c.lineTo(X+w*.33,y-h*1.38);c.lineTo(X+w*.42,y-h*.96);c.fill();
            const wg=c.createLinearGradient(X-w*.3,y-h*1.3,X+w*.3,y-h);wg.addColorStop(0,'#3a2a3a');wg.addColorStop(.45,'#120609');wg.addColorStop(.5,'#2e1d28');wg.addColorStop(1,'#0b0406');
            c.fillStyle=wg;c.beginPath();c.moveTo(X-w*.36,y-h*1.0);c.lineTo(X-w*.29,y-h*1.32);c.lineTo(X+w*.29,y-h*1.32);c.lineTo(X+w*.36,y-h*1.0);c.fill();
            c.fillStyle='rgba(255,255,255,.18)';c.fillRect(X-w*.48,y-h*.93,w*.96,Math.max(1,h*.03));
            c.fillStyle='#ff2b3e';c.beginPath();c.roundRect(X-w*.47,y-h*.78,w*.2,h*.15,w*.02);c.roundRect(X+w*.27,y-h*.78,w*.2,h*.15,w*.02);c.fill();c.fillStyle='#ffb3ba';c.fillRect(X-w*.44,y-h*.74,w*.08,h*.05);c.fillRect(X+w*.36,y-h*.74,w*.08,h*.05);
            const gr=w*.35;c.globalCompositeOperation='lighter';c.drawImage(GL,X-w*.37-gr,y-h*.7-gr,gr*2,gr*2);c.drawImage(GL,X+w*.37-gr,y-h*.7-gr,gr*2,gr*2);for(const sx2 of[-.37,.37]){const rx=X+w*sx2,rf=c.createLinearGradient(0,y,0,y+h*1.3);rf.addColorStop(0,'rgba(255,40,60,.45)');rf.addColorStop(1,'rgba(255,40,60,0)');c.fillStyle=rf;c.fillRect(rx-w*.07,y,w*.14,h*1.3)}c.globalCompositeOperation='source-over';
            c.fillStyle='#f7ecee';c.fillRect(X-w*.1,y-h*.48,w*.2,h*.12);c.fillStyle='#111';c.fillRect(X-w*.38,y-h*.32,w*.76,h*.08)}
          else{const r2=p.s*170,y=p.Y-r2*1.6,sw=Math.abs(Math.cos(o.spin));c.fillStyle='rgba(255,177,74,.3)';c.beginPath();c.arc(X,y,r2*1.6,0,7);c.fill();const cg=c.createLinearGradient(X,y-r2,X,y+r2);cg.addColorStop(0,'#ffe08a');cg.addColorStop(1,'#d9781a');c.fillStyle=cg;c.beginPath();c.ellipse(X,y,r2*sw+1,r2,0,0,7);c.fill();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(X,p.Y,r2,r2*.2,0,0,7);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.ellipse(X,y,r2*sw*.45+.5,r2*.45,0,0,7);c.fill()}}
        c.restore()}
      // own headlight beams on the tarmac
      {c.globalCompositeOperation='lighter';const hb=c.createLinearGradient(0,H,0,H*.56);hb.addColorStop(0,'rgba(255,240,210,.20)');hb.addColorStop(1,'rgba(255,240,210,0)');c.fillStyle=hb;
        for(const sd of[-1,1]){c.beginPath();c.moveTo(W/2+sd*W*.08,H);c.lineTo(W/2+sd*W*.5,H);c.lineTo(W/2+sd*W*.05,H*.56);c.lineTo(W/2+sd*W*.01,H*.56);c.fill()}c.globalCompositeOperation='source-over'}
      // speed streaks
      if(pct>.6){c.strokeStyle=`rgba(255,220,225,${(pct-.6)*.5})`;c.lineWidth=2;for(let k=0;k<10;k++){const a=(k/10)*Math.PI*2+pos*.0007,r1=120+((pos*.05+k*53)%160);c.beginPath();c.moveTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1*.6);c.lineTo(W/2+Math.cos(a)*(r1+40),H/2+Math.sin(a)*(r1+40)*.6);c.stroke()}}
      if(spark>0){c.globalCompositeOperation='lighter';const sx=W/2+sparkSide*W*.42;for(let k=0;k<22;k++){const a=Math.random()*Math.PI-(sparkSide>0?Math.PI*.1:Math.PI*.9),L=10+Math.random()*60;c.strokeStyle=`rgba(255,${180+Math.random()*60|0},80,${spark*2})`;c.lineWidth=1.5;c.beginPath();const y0=H*.66+Math.random()*30;c.moveTo(sx,y0);c.lineTo(sx-Math.cos(a)*L*sparkSide,y0-Math.abs(Math.sin(a))*L);c.stroke()}c.globalCompositeOperation='source-over'}
      c.restore();
      if(hit>0){c.fillStyle=`rgba(255,40,60,${hit*.5})`;c.fillRect(0,0,W,H)}
      // windscreen: faint reflections and dust catching the street lights
      {if(!DUST)DUST=mkc(W/2,H/2,(d)=>{const w=W/2,h=H/2,g2=d.createLinearGradient(0,0,w*.7,h*.8);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.5,'rgba(255,220,230,.07)');g2.addColorStop(.62,'rgba(255,255,255,0)');d.fillStyle=g2;d.fillRect(0,0,w,h*.7);
          for(let i=0;i<200;i++){d.fillStyle=`rgba(255,240,240,${Math.random()*.12})`;d.beginPath();d.arc(Math.random()*w,Math.random()*h*.7,Math.random()*.8+.3,0,7);d.fill()}});
        c.globalCompositeOperation='lighter';c.globalAlpha=.6+pct*.4;c.drawImage(DUST,0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
      // ---- inside the car ----
      if(flash){c.fillStyle=`rgba(255,177,74,${flash*.4})`;c.fillRect(0,0,W,H)}
      // roof, pillars, mirror
      c.fillStyle='#0b0406';c.beginPath();c.moveTo(0,0);c.lineTo(W*.08,0);c.lineTo(W*.01,H*.72);c.lineTo(0,H*.72);c.fill();c.beginPath();c.moveTo(W,0);c.lineTo(W*.92,0);c.lineTo(W*.99,H*.72);c.lineTo(W,H*.72);c.fill();
      c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,H*.04);c.quadraticCurveTo(W/2,H*.075,0,H*.04);c.fill();
      c.fillStyle='#1a080c';c.fillRect(W/2-3,H*.04,6,H*.03);c.beginPath();c.roundRect(W*.41,H*.065,W*.18,H*.075,8);c.fill();
      const mg=c.createLinearGradient(0,H*.07,0,H*.135);mg.addColorStop(0,'#5a0b16');mg.addColorStop(1,'#1d0a0e');c.fillStyle=mg;c.beginPath();c.roundRect(W*.42,H*.075,W*.16,H*.055,5);c.fill();
      // dashboard
      const dg=c.createLinearGradient(0,H*.74,0,H);dg.addColorStop(0,'#1c0a0e');dg.addColorStop(1,'#080304');c.fillStyle=dg;
      c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.8);c.quadraticCurveTo(W*.25,H*.74,W*.5,H*.735);c.quadraticCurveTo(W*.75,H*.74,W,H*.8);c.lineTo(W,H);c.fill();
      c.strokeStyle='#e11d2e';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(0,H*.815);c.quadraticCurveTo(W*.25,H*.755,W*.5,H*.75);c.quadraticCurveTo(W*.75,H*.755,W,H*.815);c.stroke();c.setLineDash([]);
      for(const vx of[W*.12,W*.88]){c.fillStyle='#0b0406';c.beginPath();c.roundRect(vx-30,H*.83,60,22,8);c.fill();c.strokeStyle='#2a0d12';c.lineWidth=2;for(let k=1;k<4;k++){c.beginPath();c.moveTo(vx-26,H*.83+k*5.5);c.lineTo(vx+26,H*.83+k*5.5);c.stroke()}}
      c.fillStyle='#0b0406';c.beginPath();c.roundRect(W*.72,H*.86,W*.12,H*.1,6);c.fill();c.fillStyle='#3a0d16';c.beginPath();c.roundRect(W*.73,H*.87,W*.1,H*.08,4);c.fill();
      c.fillStyle='#ff4757';c.font='11px "Russo One",sans-serif';c.textAlign='center';c.fillText('CRIMZO',W*.78,H*.92);c.fillStyle='#bfa5aa';c.font='9px Outfit,sans-serif';c.fillText('RADIO 99.1',W*.78,H*.945);
      // instrument cluster behind the wheel
      c.fillStyle='#120608';c.beginPath();c.moveTo(W*.31,H);c.lineTo(W*.31,H*.8);c.quadraticCurveTo(W*.5,H*.7,W*.69,H*.8);c.lineTo(W*.69,H);c.fill();
      const dial=(x,y,r,v,lab,red)=>{c.fillStyle='#050203';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#3a0d16';c.lineWidth=2;c.stroke();
        for(let k=0;k<=10;k++){const a=Math.PI*.75+k/10*Math.PI*1.5;c.strokeStyle=red&&k>7?'#ff4757':'#bfa5aa';c.lineWidth=k%5?1:2;c.beginPath();c.moveTo(x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78);c.lineTo(x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92);c.stroke()}
        const a=Math.PI*.75+clamp(v,0,1)*Math.PI*1.5;c.strokeStyle='#ff4757';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);c.stroke();
        c.fillStyle='#e11d2e';c.beginPath();c.arc(x,y,3.5,0,7);c.fill();c.fillStyle='#bfa5aa';c.font='8px Outfit,sans-serif';c.fillText(lab,x,y+r*.55)};
      const rpm=(pct*5.3)%1*.75+.2;
      dial(W*.42,H*.86,34,pct,'km/h',false);dial(W*.58,H*.86,34,rpm,'x1000',true);
      c.fillStyle='#f7ecee';c.font='17px "Russo One",sans-serif';c.fillText(Math.round(speed/11000*260),W*.5,H*.84);c.fillStyle='#ff4757';c.font='10px "Russo One",sans-serif';c.fillText(String(Math.min(6,1+Math.floor(pct*5.3))),W*.5,H*.875);
      // steering wheel with gloved hands
      c.save();c.translate(W/2,H*1.02);c.rotate(steer*.9);
      c.strokeStyle='#120608';c.lineWidth=22;c.beginPath();c.arc(0,0,118,0,7);c.stroke();
      c.strokeStyle='#241014';c.lineWidth=14;c.beginPath();c.arc(0,0,118,0,7);c.stroke();
      c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=3;c.beginPath();c.arc(0,0,122,Math.PI*1.1,Math.PI*1.9);c.stroke();
      c.strokeStyle='#e11d2e';c.lineWidth=12;c.beginPath();c.arc(0,0,118,Math.PI*1.47,Math.PI*1.53);c.stroke();
      c.fillStyle='#160709';for(const sgn of[-1,1]){c.beginPath();c.moveTo(sgn*24,-12);c.lineTo(sgn*110,-16);c.lineTo(sgn*110,10);c.lineTo(sgn*24,14);c.fill()}
      c.beginPath();c.moveTo(-14,20);c.lineTo(-10,110);c.lineTo(10,110);c.lineTo(14,20);c.fill();
      c.fillStyle='#1d0a0e';c.beginPath();c.arc(0,0,34,0,7);c.fill();c.strokeStyle='#3a0d16';c.lineWidth=2;c.stroke();
      c.fillStyle='#e11d2e';c.beginPath();c.roundRect(-12,-12,24,24,6);c.fill();c.fillStyle='#0b0507';c.beginPath();c.moveTo(-4,-7);c.lineTo(7,0);c.lineTo(-4,7);c.fill();
      for(const sgn of[-1,1]){c.save();c.rotate(sgn*-.95);c.translate(0,-118);c.fillStyle='#3a0d16';c.beginPath();c.ellipse(0,0,19,15,0,0,7);c.fill();c.fillStyle='#5a1520';c.beginPath();c.ellipse(0,-6,15,7,0,0,7);c.fill();
        c.fillStyle='#2a0a10';c.beginPath();c.roundRect(-14,8,28,26,6);c.fill();c.restore()}
      c.restore();
      // nitro: blue rush at the edges
      if(nT>0){c.globalCompositeOperation='lighter';const gq=c.createRadialGradient(W/2,H*.45,H*.25,W/2,H*.45,W*.7);gq.addColorStop(0,'rgba(40,120,255,0)');gq.addColorStop(1,'rgba(60,150,255,.35)');c.fillStyle=gq;c.fillRect(0,0,W,H);
        c.strokeStyle='rgba(150,210,255,.35)';c.lineWidth=2;c.beginPath();const t=performance.now()/1000;for(let i=0;i<24;i++){const a=i*.9+t*.3,r0=120+((t*1600+i*71)%260);c.moveTo(W/2+Math.cos(a)*r0,H*.45+Math.sin(a)*r0*.6);c.lineTo(W/2+Math.cos(a)*(r0+70),H*.45+Math.sin(a)*(r0+70)*.6)}c.stroke();c.globalCompositeOperation='source-over'}
      // crash: cracked windscreen, flying glass, sparks and parts
      if(crack){c.strokeStyle='rgba(235,245,255,.75)';c.lineWidth=1.3;c.beginPath();for(const l of crack.l){l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))}c.stroke();c.strokeStyle='rgba(235,245,255,.35)';c.beginPath();for(let r=1;r<4;r++){for(let i=0;i<crack.l.length;i++){const a=crack.l[i][r],b=crack.l[(i+1)%crack.l.length][r];c.moveTo(...a);c.lineTo(...b)}}c.stroke();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(crack.x,crack.y,14,0,7);c.fill()}
      for(const d of deb){c.save();c.translate(d.x,d.y);c.rotate(d.r);c.globalAlpha=Math.min(1,d.l);if(d.k=='spark'){c.globalCompositeOperation='lighter';c.fillStyle='#ffc860';c.fillRect(-d.sz*1.5,-1,d.sz*3,2)}else if(d.k=='glass'){c.fillStyle='rgba(210,235,255,.7)';c.beginPath();c.moveTo(0,-d.sz);c.lineTo(d.sz,d.sz*.6);c.lineTo(-d.sz*.7,d.sz*.4);c.fill()}else{c.fillStyle=d.col;c.fillRect(-d.sz,-d.sz*.6,d.sz*2,d.sz*1.2)}c.restore()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      if(crashT!==null&&crashT<99){c.fillStyle=`rgba(255,40,50,${Math.max(0,.35-crashT*.25)})`;c.fillRect(-50,-50,W+100,H+100)}
      if(snow){const t=performance.now()/1000,sp=speed/max;c.fillStyle='#fff';for(let i=0;i<150;i++){const z=1+(i%4),yy=((i*131.7)%H+t*(50+z*30+sp*300))%(H+20)-10,xx=((((i*211.3)%W)+Math.sin(t+i)*12-steer*yy*.25)%W+W)%W;c.globalAlpha=.4+z*.13;c.beginPath();c.arc(xx,yy,.7+z*.5,0,7);c.fill()}c.globalAlpha=1}
      {const b=SNB;c.fillStyle=snow?'#e8f2ff':'rgba(20,6,10,.8)';c.strokeStyle=snow?'#fff':'#5a1520';c.lineWidth=2;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,10);c.fill();c.stroke();c.fillStyle=snow?'#14080a':'#fff';c.font='13px "Russo One",sans-serif';c.textAlign='center';c.fillText('❄ SNOW',b.x+b.w/2,b.y+20);c.textAlign='left'}
      // brake button (tap and hold)
      const on=keys.B||keys.PB;c.fillStyle=on?'#e11d2e':'rgba(20,6,10,.85)';c.strokeStyle=on?'#fff':'#e11d2e';c.lineWidth=2;c.beginPath();c.roundRect(BR.x,BR.y,BR.w,BR.h,14);c.fill();c.stroke();
      c.fillStyle=on?'#fff':'#3a0d16';c.beginPath();c.roundRect(BR.x+30,BR.y+12,48,38,8);c.fill();c.strokeStyle=on?'#e11d2e':'#5a1520';c.lineWidth=3;for(let k=0;k<3;k++){c.beginPath();c.moveTo(BR.x+38,BR.y+21+k*10);c.lineTo(BR.x+70,BR.y+21+k*10);c.stroke()}
      c.fillStyle='#fff';c.font='15px "Russo One",sans-serif';c.textAlign='center';c.fillText('BRAKE',BR.x+BR.w/2,BR.y+72);c.textAlign='left';
      {const b=NBR,on=nT>0,rd=nitro>=.3;c.fillStyle=on?'#1a5ad8':'rgba(8,10,24,.85)';c.strokeStyle=rd||on?'#8fd0ff':'rgba(90,150,255,.35)';c.lineWidth=2;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,14);c.fill();c.stroke();
        c.fillStyle='rgba(90,160,255,.25)';c.beginPath();c.roundRect(b.x+10,b.y+58,b.w-20,10,5);c.fill();c.fillStyle='#8fe0ff';c.beginPath();c.roundRect(b.x+10,b.y+58,(b.w-20)*nitro,10,5);c.fill();
        c.font='24px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('🔥',b.x+b.w/2,b.y+38);c.font='13px "Russo One",sans-serif';c.fillText(on?'BOOST!':'NITRO',b.x+b.w/2,b.y+82);c.textAlign='left'}
      c.save();c.textAlign='center';for(const q of pops){const k=1.1-q.t;c.globalAlpha=Math.min(1,q.t*2);c.font=`${30+k*14}px "Russo One",sans-serif`;c.lineWidth=6;c.strokeStyle='rgba(60,30,0,.8)';c.strokeText('+50',W/2+q.x,H*.42-k*70);c.fillStyle='#ffd23f';c.fillText('+50',W/2+q.x,H*.42-k*70)}
      c.globalAlpha=1;if(ncoin){c.textAlign='left';c.font='18px "Russo One",sans-serif';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText('🪙 '+ncoin+'  (+'+ncoin*50+')',W*.61,H*.115);c.fillStyle='#ffd23f';c.fillText('🪙 '+ncoin+'  (+'+ncoin*50+')',W*.61,H*.115)}c.restore();
    }
  };
}

CRIMZO.add({tilt:true,id:'racer',ctl:{pc:[['Mouse or ← →','Steer'],['N / Shift / ↑','Nitro boost'],['↓ / Space','Brake'],['O','Snow on / off']],touch:[['◀ ▶ (one lane per tap) or slide your finger','Steer'],['📱 TILT (top)','Tilt your phone to steer'],['🔥 NITRO (bottom right)','Speed boost'],['BRAKE','Slow down'],['❄ SNOW (top right)','Snow on / off']]},pad:{l:[['◀','ArrowLeft'],['▶','ArrowRight']],r:[]},name:'Redline Rush',cat:'Racing',make:racer,
  blurb:'Car racing from the driver\'s seat. Speed down a midnight highway full of curves, hills and traffic.',
  how:'Steer with the mouse, your finger or the arrow keys. Hold the BRAKE button (or Down / Space) to slow down. Stay on the road to keep your speed, dodge cars and grab gold coins for 50 points.',score:'Score',
  art:()=>frame('racer',
    `<rect width="320" height="200" fill="#5a0b16" opacity=".35"/><circle cx="250" cy="34" r="14" fill="#ffd9dd"/>
     ${[[0,40],[40,70],[80,30],[120,90],[160,55],[200,35],[240,80],[280,45]].map(([x,h])=>`<rect x="${x}" y="${100-h*.6}" width="36" height="${h*.6}" fill="#1a0509"/>`).join('')}
     <rect y="100" width="320" height="100" fill="#160509"/>
     <path d="M150 100 L170 100 L300 200 L20 200Z" fill="#e11d2e"/><path d="M152 100 L168 100 L285 200 L35 200Z" fill="#2b2226"/>
     <path d="M156 100 L158 100 L118 200 L108 200Z M162 100 L164 100 L212 200 L202 200Z" fill="#f7ecee" opacity=".6"/>
     <g transform="translate(176 128)"><rect x="-17" y="-16" width="34" height="18" rx="3" fill="#f7ecee"/><rect x="-12" y="-22" width="24" height="8" rx="2" fill="#120609"/><rect x="-16" y="-11" width="6" height="3" fill="#ff2b3e"/><rect x="10" y="-11" width="6" height="3" fill="#ff2b3e"/></g>
     <circle cx="140" cy="140" r="9" fill="#ffb14a"/><circle cx="140" cy="140" r="4" fill="#fff3c4"/>
     <path d="M0 0 L22 0 L0 150Z M320 0 L298 0 L320 150Z" fill="#0b0406"/>
     <path d="M40 200 Q70 158 160 156 Q250 158 280 200Z" fill="#e11d2e"/><path d="M154 156 L166 156 L172 200 L148 200Z" fill="#fff" opacity=".85"/>
     <path d="M0 200 L0 178 Q160 166 320 178 L320 200Z" fill="#0b0406"/><path d="M0 178 Q160 166 320 178" stroke="#e11d2e" stroke-width="2" fill="none"/>
     <path d="M110 200 A60 60 0 0 1 210 200" stroke="#1a0a0e" stroke-width="10" fill="none"/>`, '#2a0a10','#080304')
});
