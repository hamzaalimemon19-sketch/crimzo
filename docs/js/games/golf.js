// Mini Golf 3D: hold the ball, pull back, aim and let go. 9 holes with posts, slopes, sand, water and moving blocks.
function golf(api){
  const W=800,H=500,TAU=Math.PI*2,{mk,lg,rg,glow}=GFX,BR=.2,WH=.34;let HR=.36;
  const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const HOLES=[
    {par:2,green:rect(-2.5,-1.5,2.5,16),tee:[0,0],hole:[0,13.5]},
    {par:2,green:rect(-3,-1.5,3,18),tee:[0,0],hole:[0,15.5],posts:[[0,7,.45],[-1.6,11,.45],[1.6,11,.45]]},
    {par:3,green:[[-2.5,-1.5],[2.5,-1.5],[2.5,10],[14,10],[14,16],[-2.5,16]],tee:[0,0],hole:[11.5,13],yaw:.25,posts:[[2.5,16,.5]]},
    {par:2,green:rect(-2.5,-1.5,2.5,20),tee:[0,0],hole:[0,17],zones:[{k:'slope',poly:rect(-2.5,7,2.5,12),ax:0,az:-2.4}]},
    {par:3,green:rect(-3.5,-1.5,3.5,18),tee:[0,0],hole:[0,16],walls:[[-3.5,9,-.9,9],[.9,9,3.5,9]],movers:[{z:12.5,w:1.7,d:.5,amp:2.4,sp:1.4}]},
    {par:2,green:rect(-3,-1.5,3,19),tee:[0,0],hole:[-1,16.5],zones:[{k:'sand',poly:rect(-3,8,1,12)}],posts:[[1.8,10,.5]]},
    {par:3,green:rect(-3.5,-1.5,3.5,22),tee:[0,0],hole:[0,19],zones:[{k:'water',poly:rect(-3.5,9,-.7,12)},{k:'water',poly:rect(.7,9,3.5,12)}]},
    {par:4,green:rect(-4,-1.5,4,22),tee:[0,0],hole:[-2.5,20],walls:[[-4,6,1.8,6],[-1.8,12,4,12],[-4,17,1.8,17]]},
    {par:3,green:rect(-3.5,-1.5,3.5,26),tee:[0,0],hole:[0,24],zones:[{k:'slope',poly:rect(-3.5,4,3.5,9),ax:0,az:1.3},{k:'water',poly:rect(-3.5,19,-1,22)},{k:'sand',poly:rect(1,19,3.5,22)}],posts:[[-1.5,13,.45],[1.5,13,.45],[0,16,.45]],movers:[{z:20.5,w:1.2,d:.5,amp:1.2,sp:2}]}];
  // ---------- art ----------
  const BALL=mk(96,96,(c)=>{c.fillStyle=rg(c,34,32,4,52,[[0,'#ffffff'],[.6,'#eceff4'],[1,'#9aa2b0']]);c.beginPath();c.arc(48,48,46,0,TAU);c.fill();
    c.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<60;i++){const a=Math.random()*TAU,r=Math.random()*40;c.beginPath();c.arc(48+Math.cos(a)*r,48+Math.sin(a)*r,3,0,TAU);c.fill()}c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(34,30,12,8,-.6,0,TAU);c.fill()});
  const TREE=[0,1,2].map(v=>mk(160,220,(c)=>{c.fillStyle=lg(c,70,140,90,220,[[0,'#6a4424'],[1,'#3a2410']]);c.fillRect(72,130,16,90);
    const cols=v==2?['#2a6a3a','#3f8a4a','#5aa860']:['#2f7a2a','#4a9a34','#6ab840'];for(let i=0;i<14;i++){const x=80+(Math.random()-.5)*(v==2?60:100),y=(v==2?40:60)+Math.random()*(v==2?110:80),r=v==2?22+Math.random()*14:26+Math.random()*22;c.fillStyle=rg(c,x-r*.3,y-r*.4,2,r,[[0,cols[2]],[.6,cols[1]],[1,cols[0]]]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
    if(v==1){c.fillStyle='#ff4a6a';for(let i=0;i<12;i++){c.beginPath();c.arc(30+Math.random()*100,40+Math.random()*90,3.5,0,TAU);c.fill()}}}));
  const BUSH=mk(80,50,(c)=>{for(let i=0;i<6;i++){const x=16+i*10+Math.random()*6,y=26+Math.random()*10,r=12+Math.random()*6;c.fillStyle=rg(c,x-4,y-5,2,r,[[0,'#7ac850'],[1,'#2a6a20']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.fillStyle='#ffe066';for(let i=0;i<5;i++){c.beginPath();c.arc(14+Math.random()*52,18+Math.random()*16,2.2,0,TAU);c.fill()}});
  const HILLS=mk(1600,140,(c)=>{for(const [col,base,amp,k] of [['#8aa8d0',72,52,3],['#5f8f70',100,36,7],['#457f4c',124,22,13]]){c.fillStyle=col;c.beginPath();c.moveTo(0,140);for(let x=0;x<=1600;x+=8){const u=x/1600*TAU;c.lineTo(x,base-(Math.sin(u*k)*.5+.5)*amp-(Math.sin(u*k*2.3+1)*.5+.5)*amp*.35)}c.lineTo(1600,140);c.fill()}
    c.fillStyle='#3a6a3a';for(let i=0;i<120;i++){const x=Math.random()*1600,h=10+Math.random()*16;c.beginPath();c.moveTo(x,130);c.lineTo(x+5,130-h);c.lineTo(x+10,130);c.fill()}});
  const GSUN=glow('rgba(255,250,220,.9)');
  // ---------- helpers ----------
  const inPoly=(x,z,p)=>{let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,zi]=p[i],[xj,zj]=p[j];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o}return o};
  // ---------- state ----------
  let hi,Hh,ball,vel,strokes,state,stT,yaw,power,drag,keys,total,scores,msg,t,last,segs,trees,cam,intro,sinkT,charge,lastShotPos;
  const load=()=>{Hh=HOLES[hi];ball={x:Hh.tee[0],z:Hh.tee[1],y:0};vel={x:0,z:0};strokes=0;state='aim';stT=0;power=0;drag=null;charge=null;sinkT=0;
    yaw=Hh.yaw??Math.atan2(Hh.hole[0]-Hh.tee[0],Hh.hole[1]-Hh.tee[1]);intro=1.9;lastShotPos={...ball};
    segs=[];const g=Hh.green;for(let i=0;i<g.length;i++){const a=g[i],b=g[(i+1)%g.length];segs.push({x1:a[0],z1:a[1],x2:b[0],z2:b[1],edge:1})}for(const w of Hh.walls||[])segs.push({x1:w[0],z1:w[1],x2:w[2],z2:w[3]});
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of g){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}Hh.bb=[x0,z0,x1,z1];
    trees=[];let n=0;while(trees.length<34&&n++<800){const x=x0-16+Math.random()*(x1-x0+32),z=z0-10+Math.random()*(z1-z0+30);let near=x>x0-2.5&&x<x1+2.5&&z>z0-2.5&&z<z1+2.5;if(near)continue;trees.push({x,z,v:Math.random()<.2?3:(Math.random()*3)|0,s:.8+Math.random()*.6})}
    msg={t:'HOLE '+(hi+1),s:'Par '+Hh.par,l:2.2};cam=null};
  const reset=()=>{hi=0;total=0;scores=[];keys={};t=0;load()};
  reset();
  const movers=()=>(Hh.movers||[]).map(m=>{const x=Math.sin(t*m.sp)*m.amp;return{x0:x-m.w/2,x1:x+m.w/2,z0:m.z-m.d/2,z1:m.z+m.d/2,vx:Math.cos(t*m.sp)*m.amp*m.sp}});
  const shoot=(p)=>{if(state!='aim'||intro>0)return;const sp=1+p*9.5;vel={x:Math.sin(yaw)*sp,z:Math.cos(yaw)*sp};lastShotPos={x:ball.x,z:ball.z};strokes++;state='roll';stT=0;SFX.tone(240+p*200,.08,.25,'triangle',120);SFX.noise(.05,.15,4000,1,2000)};
  const finishHole=(picked)=>{const d=strokes-Hh.par;if(!picked){api.ev?.('hole');if(d<=0)api.ev?.('par');if(d<0)api.ev?.('birdie')}const pts=picked?10:Math.max(20,100-d*30)+(strokes==1?150:0);api.add(pts);total+=pts;scores.push(strokes);
    const nm=picked?'PICKED UP':strokes==1?'HOLE IN ONE!':d<=-2?'EAGLE!':d==-1?'BIRDIE!':d==0?'PAR':d==1?'BOGEY':'+'+d;msg={t:nm,s:'+'+pts+' points',l:2.4};state='done';stT=0};
  const collide=()=>{let bump=0;
    for(const s of segs){const dx=s.x2-s.x1,dz=s.z2-s.z1,L2=dx*dx+dz*dz,u=clamp(((ball.x-s.x1)*dx+(ball.z-s.z1)*dz)/L2,0,1),cx=s.x1+dx*u,cz=s.z1+dz*u,ox=ball.x-cx,oz=ball.z-cz,d=Math.hypot(ox,oz);
      if(d<BR&&d>1e-6){const nx=ox/d,nz=oz/d;ball.x=cx+nx*BR;ball.z=cz+nz*BR;const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.72*vn*nx;vel.z-=1.72*vn*nz;bump=Math.max(bump,-vn)}}}
    for(const [px,pz,r] of Hh.posts||[]){const ox=ball.x-px,oz=ball.z-pz,d=Math.hypot(ox,oz),R=r+BR;if(d<R){const nx=ox/d,nz=oz/d;ball.x=px+nx*R;ball.z=pz+nz*R;const vn=vel.x*nx+vel.z*nz;if(vn<0){vel.x-=1.85*vn*nx;vel.z-=1.85*vn*nz;bump=Math.max(bump,-vn)}}}
    for(const m of movers()){if(ball.x>m.x0-BR&&ball.x<m.x1+BR&&ball.z>m.z0-BR&&ball.z<m.z1+BR){const pen=[ball.x-(m.x0-BR),(m.x1+BR)-ball.x,ball.z-(m.z0-BR),(m.z1+BR)-ball.z],k=pen.indexOf(Math.min(...pen));
      if(k==0){ball.x=m.x0-BR;vel.x=Math.min(vel.x*-.7,m.vx-.5)}else if(k==1){ball.x=m.x1+BR;vel.x=Math.max(-vel.x*.7,m.vx+.5)}else if(k==2){ball.z=m.z0-BR;vel.z=-Math.abs(vel.z)*.7}else{ball.z=m.z1+BR;vel.z=Math.abs(vel.z)*.7}bump=2}}
    if(bump>.6)SFX.tone(500+bump*60,.04,Math.min(.15,bump*.03),'square',300)};
  // ---------- camera & projection ----------
  let ex,ey,ez,cy_,sy_,ca,sa,F=620;
  const toC=(x,y,z)=>{const dx=x-ex,dy=y-ey,dz=z-ez,X=dx*cy_-dz*sy_,Z=dx*sy_+dz*cy_;return[X,dy*ca+Z*sa,Z*ca-dy*sa]};
  const pr=(p)=>[W/2+F*p[0]/p[2],H/2-F*p[1]/p[2]];
  const clipNear=(pts)=>{const out=[],N=.08;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a[2]>=N,ib=b[2]>=N;if(ia)out.push(a);if(ia!=ib){const k=(N-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,N])}}return out};
  const poly3=(c,wpts)=>{const p=clipNear(wpts.map(q=>toC(q[0],q[1],q[2])));if(p.length<3)return false;c.beginPath();p.forEach((q,i)=>{const [x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();return true};
  const ground=(c,pts,y=0)=>poly3(c,pts.map(([x,z])=>[x,y,z]));
  const setCam=(dt)=>{const fx=Math.sin(yaw),fz=Math.cos(yaw),moving=state=='roll';const dist=moving?5.6:4.3,hgt=moving?2.7:1.8,pit=moving?.4:.3;
    let tgt={x:ball.x-fx*dist,y:hgt,z:ball.z-fz*dist,p:pit,yaw};
    if(intro>0){const [x0,z0,x1,z1]=Hh.bb,k=1-Math.pow(1-Math.max(0,1-intro/1.9),3),ov={x:(x0+x1)/2-fx*10,y:15,z:(z0+z1)/2-fz*10,p:.95};tgt={x:ov.x+(tgt.x-ov.x)*k,y:ov.y+(tgt.y-ov.y)*k,z:ov.z+(tgt.z-ov.z)*k,p:ov.p+(tgt.p-ov.p)*k,yaw};cam={...tgt}}
    if(!cam)cam={...tgt};const k=Math.min(1,dt*(moving?2.5:6));for(const q of['x','y','z','p'])cam[q]+=(tgt[q]-cam[q])*k;let dy=tgt.yaw-cam.yaw;dy=((dy+Math.PI*3)%TAU)-Math.PI;cam.yaw+=dy*Math.min(1,dt*8);
    ex=cam.x;ey=cam.y;ez=cam.z;cy_=Math.cos(cam.yaw);sy_=Math.sin(cam.yaw);ca=Math.cos(cam.p);sa=Math.sin(cam.p)};
  return{w:W,h:H,
    reset(){HR=DIFF.p(.46,.36,.3);reset();SFX.resume()},
    step(dt){t+=dt;stT+=dt;if(msg){msg.l-=dt;if(msg.l<=0)msg=null}if(intro>0)intro-=dt;
      if(state=='done'){if(stT>2.4){hi++;if(hi>=HOLES.length){state='over';return api.end('Course finished! '+scores.reduce((a,b)=>a+b,0)+' strokes (par '+HOLES.reduce((a,h)=>a+h.par,0)+')')}load()}return}
      if(state=='over')return;
      if(state=='aim'){if(keys.ArrowLeft||keys.KeyA)yaw-=dt*1.5;if(keys.ArrowRight||keys.KeyD)yaw+=dt*1.5;if(charge!=null){charge=Math.min(1,charge+dt*.8);power=charge}}
      if(state=='sink'){sinkT+=dt;ball.y=-Math.min(.5,sinkT*1.6);ball.x+=(Hh.hole[0]-ball.x)*Math.min(1,dt*10);ball.z+=(Hh.hole[1]-ball.z)*Math.min(1,dt*10);if(sinkT>.45)finishHole(false);return}
      if(state=='roll'){let ax=0,az=0,fr=1.6;for(const z of Hh.zones||[])if(inPoly(ball.x,ball.z,z.poly)){if(z.k=='sand')fr=6;if(z.k=='slope'){ax+=z.ax;az+=z.az}if(z.k=='water'){SFX.noise(.4,.25,800,1,200);msg={t:'SPLASH!',s:'+1 stroke',l:1.6};strokes++;ball.x=lastShotPos.x;ball.z=lastShotPos.z;vel={x:0,z:0};state='aim';return}}
        const s=Math.hypot(vel.x,vel.z);if(s>0){const d=Math.min(s,fr*dt);vel.x-=vel.x/s*d;vel.z-=vel.z/s*d}vel.x+=ax*dt;vel.z+=az*dt;
        const hx=Hh.hole[0]-ball.x,hz=Hh.hole[1]-ball.z,hd=Math.hypot(hx,hz);if(hd<HR*1.6&&s<2.6){vel.x+=hx/hd*4*dt;vel.z+=hz/hd*4*dt}
        ball.x+=vel.x*dt;ball.z+=vel.z*dt;collide();
        if(!inPoly(ball.x,ball.z,Hh.green)){ball.x=lastShotPos.x;ball.z=lastShotPos.z;vel={x:0,z:0}}
        if(hd<HR){if(s<DIFF.p(3.8,3.1,2.6)){state='sink';sinkT=0;SFX.tone(660,.1,.2,'sine',990);setTimeout(()=>SFX.tone(990,.18,.2,'sine',1320),110);return}else{vel.x*=.85;vel.z*=.85;vel.x+=-hz/hd*.4}}
        const s2=Math.hypot(vel.x,vel.z);if(s2<.06&&Math.hypot(ax,az)<.01||s2<.03){vel={x:0,z:0};if(strokes>=10){finishHole(true);return}state='aim';power=0;
          const ty=Math.atan2(hx,hz);if(Hh.walls||Hh.green.length>4)yaw=yaw;else yaw=ty}}},
    key(k,down){keys[k]=down;if(down)SFX.resume();if(k=='KeyM'&&down)SFX.toggle();
      if((k=='Space'||k=='ArrowDown'||k=='KeyS')){if(down&&state=='aim'&&charge==null&&intro<=0){charge=0}else if(!down&&charge!=null){const p=charge;charge=null;shoot(p);power=0}}},
    ptr(type,x,y){if(type=='down'){SFX.resume();if(state=='aim'&&intro>0)intro=0;if(state!='aim')return;drag={x0:x,y0:y,yaw0:yaw};power=0;return}
      if(!drag)return;if(type=='move'){yaw=drag.yaw0+(x-drag.x0)*.006;power=clamp((y-drag.y0)/170,0,1)}if(type=='up'){const p=power;drag=null;power=0;if(p>.05)shoot(p)}},
    draw(c,dt){setCam(dt);
      const hz=H/2-F*Math.tan(cam.p);
      // sky
      c.fillStyle=lg(c,0,0,0,Math.max(10,hz),[[0,'#3a8ae0'],[.7,'#9cd2ff'],[1,'#e6f4ff']]);c.fillRect(0,0,W,Math.max(0,hz)+2);
      const yo=((-cam.yaw/TAU)*1600*2%1600+1600)%1600;
      c.globalCompositeOperation='lighter';c.drawImage(GSUN,W*.72-yo*.05-80,hz-260,220,220);c.globalCompositeOperation='source-over';
      for(let k=0;k<5;k++){const cx=((k*380-yo*1.2)%(W+400)+W+400)%(W+400)-200,cy=hz-150-k%3*30;c.fillStyle='rgba(255,255,255,.85)';for(const [a,b,r] of [[-40,6,26],[0,0,34],[38,8,24],[10,12,28]]){c.beginPath();c.arc(cx+a,cy+b,r,0,TAU);c.fill()}}
      c.drawImage(HILLS,-yo,hz-138);c.drawImage(HILLS,1600-yo,hz-138);
      // rough ground
      c.fillStyle=lg(c,0,hz,0,H,[[0,'#7aa860'],[.25,'#4f8a3a'],[1,'#2f6a24']]);c.fillRect(0,hz,W,H-hz);
      const T=6,bx=Math.floor(ball.x/T),bz=Math.floor(ball.z/T);for(let i=-7;i<=7;i++)for(let j=-3;j<=9;j++){if((i+j+bx+bz)&1)continue;const x=(bx+i)*T,z=(bz+j)*T;if(ground(c,[[x,z],[x+T,z],[x+T,z+T],[x,z+T]])){c.fillStyle='rgba(30,70,20,.18)';c.fill()}}
      // course: fringe + green + stripes
      const g=Hh.green;
      if(ground(c,g)){c.fillStyle='#3e9a3e';c.fill();c.save();c.clip();const [x0,z0,x1,z1]=Hh.bb;for(let z=z0;z<z1;z+=1.2){if(ground(c,[[x0,z],[x1,z],[x1,z+.6],[x0,z+.6]])){c.fillStyle='rgba(255,255,255,.07)';c.fill()}}
        for(const zn of Hh.zones||[]){if(!ground(c,zn.poly))continue;if(zn.k=='sand'){c.fillStyle='#e8d29a';c.fill()}else if(zn.k=='water'){c.fillStyle=lg(c,0,hz,0,H,[[0,'#6ac4ff'],[1,'#1a6ab8']]);c.fill();c.save();c.clip();const [px0,pz0]=zn.poly[0],[px1,,pz1]=[zn.poly[2][0],0,zn.poly[2][1]];c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;for(let k=0;k<6;k++){const zz=pz0+((k*.7+t*.4)%(pz1-pz0));const a=pr(toC(px0,0,zz)),b=pr(toC(px1,0,zz));if(toC(px0,0,zz)[2]>.1){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}c.restore()}
          else{c.fillStyle='rgba(20,60,20,.25)';c.fill();const [px0,pz0]=zn.poly[0],px1=zn.poly[2][0],pz1=zn.poly[2][1],dir=Math.sign(zn.az||1);for(let zz=pz0+.6;zz<pz1;zz+=1.4)for(let xx=px0+.8;xx<px1;xx+=1.6){if(ground(c,[[xx-.35,zz-dir*.25],[xx,zz+dir*.3],[xx+.35,zz-dir*.25],[xx,zz]])){c.fillStyle='rgba(255,255,255,.28)';c.fill()}}}}
        c.restore()}
      // tee mat
      if(ground(c,rect(Hh.tee[0]-.6,Hh.tee[1]-.6,Hh.tee[0]+.6,Hh.tee[1]+.6),.005)){c.fillStyle='rgba(225,29,46,.55)';c.fill()}
      // hole
      {const pts=[];for(let i=0;i<20;i++){const a=i/20*TAU;pts.push([Hh.hole[0]+Math.cos(a)*HR,Hh.hole[1]+Math.sin(a)*HR])}if(ground(c,pts,.003)){c.fillStyle='#0e1a0e';c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.stroke()}}
      // aim line
      if(state=='aim'&&intro<=0){const L=1+power*8,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=fz,rz=-fx,col=power<.5?'255,255,255':power<.8?'255,209,102':'255,74,92';
        for(let d=.4;d<L;d+=.45){const x=ball.x+fx*d,z=ball.z+fz*d;if(ground(c,[[x-rx*.06,z-rz*.06],[x+fx*.22-rx*.06,z+fz*.22-rz*.06],[x+fx*.22+rx*.06,z+fz*.22+rz*.06],[x+rx*.06,z+rz*.06]],.01)){c.fillStyle=`rgba(${col},${.95-d/L*.5})`;c.fill()}}
        const x=ball.x+fx*L,z=ball.z+fz*L;if(ground(c,[[x-rx*.3,z-rz*.3],[x+fx*.45,z+fz*.45],[x+rx*.3,z+rz*.3]],.01)){c.fillStyle=`rgba(${col},.95)`;c.fill()}}
      // depth-sorted objects
      const items=[];const dpt=(x,z)=>toC(x,.2,z)[2];
      for(const s of segs){const L=Math.hypot(s.x2-s.x1,s.z2-s.z1),n=Math.max(1,Math.ceil(L/1.5));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,x1=s.x1+(s.x2-s.x1)*a,z1=s.z1+(s.z2-s.z1)*a,x2=s.x1+(s.x2-s.x1)*b,z2=s.z1+(s.z2-s.z1)*b;items.push({d:dpt((x1+x2)/2,(z1+z2)/2),k:'wall',x1,z1,x2,z2,edge:s.edge})}}
      for(const p of Hh.posts||[])items.push({d:dpt(p[0],p[1]),k:'post',p});
      for(const m of movers())items.push({d:dpt((m.x0+m.x1)/2,(m.z0+m.z1)/2),k:'mover',m});
      for(const tr of trees)items.push({d:dpt(tr.x,tr.z),k:'tree',tr});
      items.push({d:dpt(Hh.hole[0],Hh.hole[1])+.01,k:'flag'});items.push({d:dpt(ball.x,ball.z)-.05,k:'ball'});
      items.sort((a,b)=>b.d-a.d);
      for(const it of items){if(it.d<.15&&it.k!='ball')continue;
        c.globalAlpha=it.k=='wall'?clamp((it.d-1.2)/2.6,.12,1):1;
        if(it.k=='wall'){const {x1,z1,x2,z2}=it,nx=-(z2-z1),nz=x2-x1,nl=Math.hypot(nx,nz),lit=.55+.45*Math.abs((nx/nl)*.6+(nz/nl)*.8);
          if(poly3(c,[[x1,0,z1],[x2,0,z2],[x2,WH,z2],[x1,WH,z1]])){c.fillStyle=`rgb(${Math.round(150*lit)},${Math.round(92*lit)},${Math.round(52*lit)})`;c.fill()}
          const ox=nx/nl*.12,oz=nz/nl*.12;if(poly3(c,[[x1-ox,WH,z1-oz],[x2-ox,WH,z2-oz],[x2+ox,WH,z2+oz],[x1+ox,WH,z1+oz]])){c.fillStyle='#d8a86a';c.fill()}}
        else if(it.k=='post'){const [px,pz,r]=it.p,a=toC(px,0,pz),b=toC(px,.5,pz);if(a[2]<.2)continue;const [sx,sy]=pr(a),[,ty]=pr(b),rw=F*r/a[2];c.fillStyle=lg(c,sx-rw,0,sx+rw,0,[[0,'#7a0a16'],[.4,'#ff4a5c'],[1,'#5a0610']]);c.fillRect(sx-rw,ty,rw*2,sy-ty);c.fillStyle='rgba(255,255,255,.85)';c.fillRect(sx-rw,ty+(sy-ty)*.4,rw*2,(sy-ty)*.18);
          c.fillStyle='#ff8a96';c.beginPath();c.ellipse(sx,ty,rw,rw*Math.max(.15,sa),0,0,TAU);c.fill()}
        else if(it.k=='mover'){const m=it.m,h=.45,faces=[[[m.x0,0,m.z0],[m.x1,0,m.z0],[m.x1,h,m.z0],[m.x0,h,m.z0]],[[m.x1,0,m.z0],[m.x1,0,m.z1],[m.x1,h,m.z1],[m.x1,h,m.z0]],[[m.x0,0,m.z1],[m.x0,0,m.z0],[m.x0,h,m.z0],[m.x0,h,m.z1]]];
          faces.forEach((f,i)=>{if(poly3(c,f)){c.fillStyle=['#2a6ad8','#1a4aa8','#1a4aa8'][i];c.fill()}});if(poly3(c,[[m.x0,h,m.z0],[m.x1,h,m.z0],[m.x1,h,m.z1],[m.x0,h,m.z1]])){c.fillStyle='#6aa8ff';c.fill()}
          const a=toC((m.x0+m.x1)/2,h*.5,m.z0);if(a[2]>.2){const [sx,sy]=pr(a);c.fillStyle='#ffd166';c.font=`bold ${Math.round(F*.28/a[2])}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('⇆',sx,sy);c.textBaseline='alphabetic'}}
        else if(it.k=='tree'){const tr=it.tr,a=toC(tr.x,0,tr.z);if(a[2]<.5)continue;const [sx,sy]=pr(a),sc=F/a[2]*tr.s;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(sx,sy,sc*1.2,sc*1.2*Math.max(.15,sa),0,0,TAU);c.fill();
          if(tr.v==3)c.drawImage(BUSH,sx-sc*1,sy-sc*1.1,sc*2,sc*1.25);else c.drawImage(TREE[tr.v],sx-sc*2,sy-sc*5.6,sc*4,sc*5.6)}
        else if(it.k=='flag'){const a=toC(Hh.hole[0],0,Hh.hole[1]),b=toC(Hh.hole[0],2.2,Hh.hole[1]);if(a[2]<.2)continue;const [sx,sy]=pr(a),[tx,ty]=pr(b),wv=Math.sin(t*4)*.15,s1=pr(toC(Hh.hole[0]+.9,2.0+wv,Hh.hole[1])),s2=pr(toC(Hh.hole[0],1.65,Hh.hole[1]));
          c.strokeStyle='#f0f0f0';c.lineWidth=Math.max(1.5,F*.035/a[2]);c.beginPath();c.moveTo(sx,sy);c.lineTo(tx,ty);c.stroke();c.fillStyle='#e11d2e';c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+s1[0])/2,ty-6,s1[0],s1[1]);c.lineTo(s2[0],s2[1]);c.fill()}
        else if(it.k=='ball'){const a=toC(ball.x,BR+ball.y,ball.z),g0=toC(ball.x,0,ball.z);if(a[2]<.1)continue;const [sx,sy]=pr(a),[gx,gy]=pr(g0),r=F*BR/a[2];
          if(ball.y>-.05){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(gx+r*.3,gy,r*1.1,r*1.1*Math.max(.2,sa),0,0,TAU);c.fill()}
          if(state=='sink'){c.save();const pts=[];for(let i=0;i<20;i++){const q=i/20*TAU;pts.push([Hh.hole[0]+Math.cos(q)*HR*3,Hh.hole[1]+Math.sin(q)*HR*3])}c.beginPath();c.rect(0,0,W,gy+(1-sinkT*2)*r);c.clip();c.drawImage(BALL,sx-r,sy-r,r*2,r*2);c.restore()}else c.drawImage(BALL,sx-r,sy-r,r*2,r*2)}}
      c.globalAlpha=1;
      // HUD
      c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(12,12,230,56,12);c.fill();c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.textAlign='left';c.fillText('HOLE '+(hi+1)+'/'+HOLES.length,24,38);c.font='14px Outfit,sans-serif';c.fillStyle='#ffd6dc';c.fillText('Par '+Hh.par+'   ·   Strokes '+strokes,24,58);
      // mini map
      {const [x0,z0,x1,z1]=Hh.bb,S=Math.min(100/(x1-x0),130/(z1-z0)),ox=W-20-(x1-x0)*S,oy=20,mp=(x,z)=>[ox+(x-x0)*S,oy+(z1-z)*S];c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(ox-8,oy-8,(x1-x0)*S+16,(z1-z0)*S+16,10);c.fill();
        c.fillStyle='#3e9a3e';c.beginPath();g.forEach(([x,z],i)=>{const [a,b]=mp(x,z);i?c.lineTo(a,b):c.moveTo(a,b)});c.fill();for(const zn of Hh.zones||[]){c.fillStyle=zn.k=='sand'?'#e8d29a':zn.k=='water'?'#3a9ae8':'rgba(0,0,0,.2)';c.beginPath();zn.poly.forEach(([x,z],i)=>{const [a,b]=mp(x,z);i?c.lineTo(a,b):c.moveTo(a,b)});c.fill()}
        c.strokeStyle='#d8a86a';c.lineWidth=2;for(const w of Hh.walls||[]){const a=mp(w[0],w[1]),b=mp(w[2],w[3]);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}c.fillStyle='#ff4a5c';for(const p of Hh.posts||[]){const a=mp(p[0],p[1]);c.beginPath();c.arc(a[0],a[1],p[2]*S,0,TAU);c.fill()}
        const h=mp(...Hh.hole);c.fillStyle='#000';c.beginPath();c.arc(h[0],h[1],3.5,0,TAU);c.fill();c.fillStyle='#e11d2e';c.fillRect(h[0],h[1]-12,7,5);c.fillStyle='#fff';c.fillRect(h[0]-.5,h[1]-12,1.5,12);
        const b=mp(ball.x,ball.z);if(state=='aim'){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(b[0]+Math.sin(yaw)*22,b[1]-Math.cos(yaw)*22);c.stroke()}c.fillStyle='#fff';c.beginPath();c.arc(b[0],b[1],3,0,TAU);c.fill()}
      // power meter
      if(state=='aim'&&(drag||charge!=null)){const x=24,y=H-150;c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(x-6,y-6,28,132,10);c.fill();c.fillStyle=lg(c,0,y+120,0,y,[[0,'#6cff6a'],[.6,'#ffd166'],[1,'#ff3b50']]);c.fillRect(x,y+120*(1-power),16,120*power);c.fillStyle='#fff';c.font='11px "Russo One",sans-serif';c.textAlign='center';c.fillText('POWER',x+8,y-12)}
      if(state=='aim'&&intro<=0&&strokes==0&&hi<2&&!drag&&charge==null){c.textAlign='center';c.font='16px Outfit,sans-serif';const tip=matchMedia('(pointer:coarse)').matches?'Hold the ball, pull DOWN for power, slide sideways to aim, let go!':'Hold the mouse, pull DOWN for power, move sideways to aim, let go! (or ← → and hold Space)';const w=c.measureText(tip).width+30;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.roundRect(W/2-w/2,H-56,w,34,10);c.fill();c.fillStyle='#fff';c.fillText(tip,W/2,H-33)}
      if(msg){c.globalAlpha=Math.min(1,msg.l*2);c.textAlign='center';c.font='40px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.5)';c.strokeText(msg.t,W/2,H*.36);c.fillStyle='#fff';c.fillText(msg.t,W/2,H*.36);if(msg.s){c.font='18px Outfit,sans-serif';c.strokeText(msg.s,W/2,H*.36+30);c.fillStyle='#ffd166';c.fillText(msg.s,W/2,H*.36+30)}c.globalAlpha=1}
    }};
}
CRIMZO.add({id:'golf',ctl:{pc:[['Hold mouse + pull down','Power'],['Move sideways','Aim'],['Let go','Hit the ball'],['← → + hold Space','Keyboard aim and power']],touch:[['Touch + pull down','Power'],['Slide sideways','Aim'],['Let go','Hit the ball']]},name:'Mini Golf',cat:'Sports',make:golf,
  blurb:'3D crazy golf! Nine holes with bumpers, slopes, sand, water and moving blocks. Pull back, aim and let go. Can you beat par?',
  how:'Press on the game and hold it, then pull down to choose your power and slide left or right to aim (the line on the grass shows where the ball will go). Let go to hit! On a computer you can also aim with ← → and hold Space for power. The little map in the corner shows the whole hole. Sand slows the ball down, slopes push it, water costs a stroke and the blue blocks move. Under par gives big points and a hole in one gives a huge bonus.',score:'Score',
  art:()=>frame('golf',`<rect width="320" height="200" fill="#9cd2ff"/><rect y="90" width="320" height="110" fill="#4f8a3a"/><path d="M110 90h100l60 110H50z" fill="#3e9a3e"/><path d="M118 96l-62 104M202 96l62 104" stroke="#c88a4a" stroke-width="5"/><ellipse cx="160" cy="104" rx="10" ry="3" fill="#0e1a0e"/><path d="M160 104V60" stroke="#fff" stroke-width="2"/><path d="M160 60l20 6-20 6z" fill="#e11d2e"/><circle cx="160" cy="176" r="12" fill="#fff"/><path d="M160 164v-40" stroke="#fff" stroke-dasharray="4 5" stroke-width="3"/>`,'#3e9a3e','#1a4a1a')});
