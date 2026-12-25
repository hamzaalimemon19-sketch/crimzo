// Crimzo Range: a shooting range with paper targets and steel plates.
// Three modes: LONG RANGE (rifle + scope, far targets, wind), FAST TARGETS (pistol, pop-ups and sliders, 60 s)
// and ON THE MOVE (walk down a course with a carbine and hit targets as they appear).
function range(api){
  const W=960,H=540,HZ=232,TAU=Math.PI*2,{lg,rg,mk}=GFX,F0=900,ZMAX=7;
  const TCH=matchMedia('(pointer:coarse)').matches;
  const MODES=[
    {name:'LONG RANGE',icon:'🎯',col:'#ffd34a',gun:0,sub:['Rifle with a zoom scope.','Targets 50 to 250 m away.','Watch the wind flags!']},
    {name:'FAST TARGETS',icon:'⚡',col:'#ff4757',gun:1,sub:['Pistol, 60 seconds.','Targets pop up and slide past.','Never shoot the BLUE ones.']},
    {name:'ON THE MOVE',icon:'🏃',col:'#5ad4ff',gun:2,sub:['Carbine, walk the course.','Hit targets while you move.','Do not let them pass you.']}];
  const GUNS=[{name:'RIFLE',mag:5,rof:.8,rel:2,kick:1.5},{name:'PISTOL',mag:12,rof:.17,rel:1.2,kick:1},{name:'CARBINE',mag:20,rof:.13,rel:1.6,kick:.7}];
  let state='menu',mode=0,sel=0,cam,aim,score,targets,covers,scen,parts,pops,shells,ammo,rofT,relT,timeT,stage,shots,wind,scoped,zk,breath,combo,flash,kick,drag,mLast,stageT,stats,endT,T=0,keys={},msg,spawnT,dist,L;
  const rnd=(a,b)=>a+Math.random()*(b-a),gun=()=>GUNS[MODES[mode].gun];
  const best=m=>store.get('range-best-'+m,0);
  const P=(x,y,z)=>{const dz=z-cam.z;if(dz<.25)return null;const f=F0/dz;return[W/2+(x-cam.x)*f,HZ+(cam.h-y)*f,f]};
  const path=z=>Math.sin(z*.035)*3+Math.sin(z*.011)*2;
  // ---------- set up ----------
  const newMode=m=>{mode=m;state='play';cam={x:0,z:0,h:1.6,b:0};aim={x:W/2,y:HZ+40};score=0;targets=[];covers=[];scen=[];parts=[];pops=[];shells=[];
    ammo=gun().mag;rofT=0;relT=0;stage=0;shots=0;wind=0;scoped=0;zk=1;breath=1;combo=0;flash=0;kick=0;drag=null;mLast=null;stageT=0;endT=0;spawnT=.6;dist=0;msg=null;
    stats={shots:0,hits:0,bulls:0,plates:0,missed:0};
    for(let i=0;i<40;i++)scen.push({k:'tree',x:(Math.random()<.5?-1:1)*rnd(17,60),z:rnd(20,340),s:rnd(.8,1.5)});
    if(mode==0){timeT=0;longStage(0)}
    else if(mode==1){timeT=60;for(const z of[9.5,15.5,21.5])covers.push({x0:-8,x1:8,z,h:.75});say('GO! 60 SECONDS','#ff6b7a')}
    else{timeT=0;L=130;for(let z=18;z<L+20;z+=rnd(5.5,8.5)){const sd=Math.random()<.5?-1:1,k=Math.random(),x=path(z)+sd*rnd(2.4,6.5);
        targets.push(k<.18?{k:'noshoot',x,y:1.25,z,r:.36,up:0,wait:1}:k<.5?{k:'plate',x,y:1.1,z,r:.26,up:0,wait:1,vx:Math.random()<.35?sd*-rnd(1.2,2.4):0,x0:x}:{k:'paper',x,y:1.3,z,r:.38,up:0,wait:1,vx:Math.random()<.25?sd*-rnd(1,2):0,x0:x,holes:[]});
        if(Math.random()<.5)scen.push({k:Math.random()<.5?'barrel':'crate',x:x+rnd(-1,1),z:z-1.2})}
      for(let z=4;z<L+60;z+=4)for(const sd of[-1,1])scen.push({k:'post',x:path(z)+sd*8.5,z});
      say('WALK AND SHOOT!','#5ad4ff')}};
  const longStage=n=>{stage=n;shots=0;const D=[50,100,150,200,250][n]*DIFF.p(.8,1,1.12);targets=[];ammo=gun().mag;relT=0;
    for(const x of[-7,0,7])targets.push({k:'paper',x,y:1.1,z:D,r:.6,up:1,holes:[]});
    wind=(Math.random()<.5?-1:1)*rnd(1,2+n*1.3)*DIFF.p(.6,1,1.3);say('STAGE '+(n+1)+' / 5 · '+Math.round(D)+' m','#ffd34a',2.2);state='play';{const q=P(0,1.1,D);if(q){aim.x=q[0]+rnd(-30,30);aim.y=q[1]+rnd(10,30)}}};
  const say=(s,c='#fff',t=1.6)=>{msg={s,c,t}};
  const pop=(s,c,x,y,z)=>pops.push({s,c,x,y,z,t:0});
  // ---------- shooting ----------
  const fire=()=>{if(state!='play')return;if(mode==0&&shots>=5)return;if(relT>0||rofT>0)return;if(ammo<=0){SFX.tone(260,.04,.08,'square');reload();return}
    ammo--;rofT=gun().rof;kick=1;flash=.06;stats.shots++;const g=gun();
    SFX.noise(mode==0?.35:.16,mode==0?.6:.42,mode==0?1800:2600,.7,260);SFX.tone(mode==0?70:110,.16,.28,'sine',35);
    shells.push({x:W*.62+(aim.x-W/2)*.12,y:H*.72,vx:rnd(160,260),vy:-rnd(160,260),r:0,t:0});
    const sw=swayV();let sx=aim.x+sw[0],sy=aim.y+sw[1];
    if(mode==0&&targets[0]){const D=targets[0].z-cam.z;sx+=wind*1.9e-5*Math.pow(D,1.5)*F0/D}
    hitAt(sx,sy);
    aim.y-=g.kick*(scoped>.5?2.2:7);aim.x+=rnd(-1,1)*g.kick*(scoped>.5?.8:2.5);clampAim();
    if(mode==0){shots++;if(shots>=5)stageT=1.6}
    if(ammo==0&&mode!=0)setTimeout(()=>{if(state=='play'&&ammo==0)reload()},250)};
  const reload=()=>{if(relT>0||ammo==gun().mag||mode==0)return;relT=gun().rel;SFX.tone(520,.04,.08,'square');setTimeout(()=>SFX.tone(700,.05,.08,'square'),500)};
  const hitAt=(sx,sy)=>{const list=[];for(const t of targets)if(!t.dead&&t.up>.5&&!t.wait)list.push({t,z:t.z});for(const c2 of covers)list.push({c:c2,z:c2.z});list.sort((a,b)=>a.z-b.z);
    for(const it of list){if(it.c){const a=P(it.c.x0,0,it.c.z),b=P(it.c.x1,it.c.h,it.c.z);if(a&&b&&sx>a[0]&&sx<b[0]&&sy<a[1]&&sy>b[1]){dust(sx,sy,it.c.z,'#9a7650');miss();return}continue}
      const t=it.t,p=P(t.x+(t.xo||0),ty(t),t.z);if(!p)continue;const rp=t.r*p[2],d=Math.hypot(sx-p[0],sy-p[1])/rp;if(d>1)continue;
      if(t.k=='noshoot'){t.dead=1;const dd=Math.min(20,score);score-=dd;api.add(-dd);combo=0;pop('-20 BLUE!','#5ab4ff',t.x,ty(t)+.6,t.z);say("DON'T SHOOT BLUE TARGETS",'#5ab4ff');SFX.tone(200,.3,.2,'sawtooth',90);return}
      stats.hits++;let pts;
      if(t.k=='plate'){t.dead=1;t.fall=0;pts=10;stats.plates++;api.ev?.('plate');SFX.tone(1900,.4,.13,'sine',1500);SFX.tone(2600,.25,.05,'sine');sparks(t)}
      else{const ring=Math.max(1,10-Math.floor(d*10));pts=ring;t.holes.push([(sx-p[0])/p[2],(sy-p[1])/p[2]]);SFX.noise(.06,.18,900);
        if(ring==10){stats.bulls++;api.ev?.('bull');pop('BULLSEYE!','#ffd34a',t.x,ty(t)+.9,t.z)}
        if(mode!=0){t.dead=1;t.fall=0}}
      if(mode!=0){combo++;pts*=Math.min(4,1+Math.floor(combo/3))}
      score+=pts;api.add(pts);pop('+'+pts+(mode!=0&&combo>=3?' x'+Math.min(4,1+Math.floor(combo/3)):''),'#6cff9a',t.x,ty(t)+.45,t.z);return}
    const z=mode==0?(targets[0]?.z||100)+12:mode==1?30:cam.z+40;dust(sx,sy,z,'#b08a5a');miss()};
  const miss=()=>{combo=0};
  const dust=(sx,sy,z,col)=>{for(let i=0;i<8;i++)parts.push({sx,sy,z,vx:rnd(-30,30),vy:rnd(-50,-10),t:0,l:rnd(.4,.8),c:col,r:rnd(2,5)})};
  const sparks=t=>{const p=P(t.x+(t.xo||0),ty(t),t.z);if(!p)return;for(let i=0;i<10;i++)parts.push({sx:p[0],sy:p[1],z:t.z,vx:rnd(-120,120),vy:rnd(-140,20),t:0,l:rnd(.2,.45),c:'#ffd58a',r:rnd(1,2.2),g:1})};
  const ty=t=>{const e=1-Math.pow(1-clamp(t.up,0,1),3);return t.y*e-(1-e)*(t.r+.5)};
  const swayV=()=>{if(mode!=0)return[0,0];const a=(scoped>.5?1:.35)*DIFF.p(.5,.8,1.1)*(breath<1?.25:1);return[(Math.sin(T*1.3)+Math.sin(T*2.3+1)*.6)*a,(Math.sin(T*1.7+2)+Math.sin(T*.9)*.5)*a]};
  const clampAim=()=>{aim.x=clamp(aim.x,10,W-10);aim.y=clamp(aim.y,10,H-10)};
  const finish=()=>{if(state=='done')return;state='done';endT=1.4;const acc=stats.shots?Math.round(stats.hits/stats.shots*100):0;if(score>best(mode))store.set('range-best-'+mode,score);
    say(MODES[mode].name+' DONE!','#6cff9a',3);stats.acc=acc;api.ev?.('done',score)};
  // ---------- update ----------
  const step=dt=>{T+=dt;if(msg){msg.t-=dt;if(msg.t<=0)msg=null}
    for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1);for(const p of parts){p.t+=dt;p.sx+=p.vx*dt;p.sy+=p.vy*dt;p.vy+=(p.g?500:40)*dt}parts=parts.filter(p=>p.t<p.l);
    for(const s of shells){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=900*dt;s.r+=dt*14}shells=shells.filter(s=>s.t<.8);
    if(state=='menu'){cam=cam||{x:0,z:0,h:1.6,b:0};T+=0;return}
    if(state=='done'){endT-=dt;if(endT<=0&&endT>-1){endT=-5;api.end(`${MODES[mode].name}: ${stats.hits} hits · ${stats.bulls} bullseyes · ${stats.acc}% accuracy`)}return}
    rofT=Math.max(0,rofT-dt);if(relT>0){relT-=dt;if(relT<=0){relT=0;ammo=gun().mag}}kick=Math.max(0,kick-dt*7);flash=Math.max(0,flash-dt);
    const wantZ=mode==0&&scoped?ZMAX:1;zk+=(wantZ-zk)*Math.min(1,dt*10);breath=keys.ShiftLeft||keys.ShiftRight?.5:1;
    for(const t of targets){if(t.dead){t.fall=Math.min(Math.PI/2,(t.fall||0)+dt*7);continue}}
    if(mode==0){if(stageT>0){stageT-=dt;if(stageT<=0){if(stage<4)longStage(stage+1);else finish()}}}
    else if(mode==1){timeT-=dt;if(timeT<=0){timeT=0;return finish()}
      spawnT-=dt;if(spawnT<=0){spawnT=rnd(.55,1)*DIFF.p(1.3,1,.78);const r=Math.random(),zi=[9.5,15.5,21.5][Math.floor(Math.random()*3)];
        if(r<.35)targets.push({k:'paper',x:rnd(-6.5,6.5),y:1.35,z:zi+.6,r:.34,up:0,life:rnd(1.6,2.5)*DIFF.p(1.35,1,.8),holes:[]});
        else if(r<.62){const d=Math.random()<.5?1:-1;targets.push({k:Math.random()<.5?'plate':'paper',x:-10*d,y:1.55,z:rnd(11,26),r:.3,up:1,vx:d*rnd(3,6)*DIFF.p(.7,1,1.25),slide:1,holes:[]})}
        else if(r<.8)targets.push({k:'plate',x:rnd(-5,5),y:1.5,z:zi+.6,r:.26,up:0,life:rnd(1.8,2.6)*DIFF.p(1.3,1,.8),sw:rnd(1,1.8),ph:Math.random()*6});
        else targets.push({k:'noshoot',x:rnd(-6,6),y:1.35,z:zi+.6,r:.36,up:0,life:rnd(1.6,2.4)})}
      for(const t of targets){if(t.dead)continue;if(t.slide){t.x+=t.vx*dt;if(Math.abs(t.x)>11){t.gone=1;if(t.k!='noshoot'){combo=0;stats.missed++}}}
        else{t.life-=dt;t.up=t.life>0?Math.min(1,t.up+dt*5):t.up-dt*5;if(t.up<0&&t.life<0){t.gone=1;if(t.k!='noshoot'){combo=0;stats.missed++}}if(t.sw)t.xo=Math.sin(T*2.6+t.ph)*t.sw}}
      targets=targets.filter(t=>!t.gone&&!(t.dead&&t.fall>=Math.PI/2&&(t.fallT=(t.fallT||0)+dt)>.6))}
    else{const sp=2.5*DIFF.p(.85,1,1.15);cam.z+=sp*dt;cam.b+=dt*sp*3.1;cam.x+=(path(cam.z+3)-cam.x)*Math.min(1,dt*2);cam.h=1.6+Math.sin(cam.b)*.035;dist=cam.z;
      for(const t of targets){if(t.dead)continue;const dz=t.z-cam.z;if(t.wait&&dz<36){t.wait=0}if(!t.wait){t.up=Math.min(1,t.up+dt*3);if(t.vx){t.x+=t.vx*dt;if(Math.abs(t.x-t.x0)>3)t.vx*=-1}}
        if(dz<2&&!t.gone){t.gone=1;if(t.k!='noshoot'){combo=0;stats.missed++;say('MISSED ONE!','#ff9a6a',.9)}}}
      targets=targets.filter(t=>t.z>cam.z-2);if(cam.z>=L)finish()}
    // aiming with keys (arrows) for keyboard players
    const ks=scoped>.5?60:420;if(keys.ArrowLeft||keys.KeyA)aim.x-=ks*dt;if(keys.ArrowRight||keys.KeyD)aim.x+=ks*dt;if(keys.ArrowUp||keys.KeyW)aim.y-=ks*dt;if(keys.ArrowDown||keys.KeyS)aim.y+=ks*dt;clampAim()};
  // ---------- drawing ----------
  const SKY=mk(4,256,(c)=>{c.fillStyle=lg(c,0,0,0,256,[[0,'#3f86d8'],[.7,'#9ccbf0'],[1,'#e6f1f6']]);c.fillRect(0,0,4,256)});
  const quad=(c,pts,col)=>{const p=pts.map(q=>P(...q));if(p.some(q=>!q))return false;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=col;c.fill();return true};
  const drawWorld=c=>{
    c.drawImage(SKY,-W,-H,W*3,HZ+H);c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<6;i++){const x=((i*211+40)-cam.x*2)%1200-120,y=40+(i*53)%90;for(let k=0;k<4;k++){c.beginPath();c.arc(x+k*26,y+(k%2)*6,22-k*2,0,TAU);c.fill()}}
    // hills
    c.fillStyle='#7ea36a';c.beginPath();c.moveTo(-W,HZ);for(let x=-W;x<=W*2;x+=60)c.lineTo(x,HZ-22-Math.sin(x*.011-cam.x*.01)*16-Math.sin(x*.027)*8);c.lineTo(W*2,HZ);c.fill();
    c.fillStyle='#5e8a4e';c.beginPath();c.moveTo(-W,HZ);for(let x=-W;x<=W*2;x+=40)c.lineTo(x,HZ-8-Math.sin(x*.02+2)*6);c.lineTo(W*2,HZ);c.fill();
    c.fillStyle=lg(c,0,HZ,0,H,[[0,'#7fae5c'],[1,'#4e8a3a']]);c.fillRect(-W,HZ,W*3,H*2);
    if(mode==2&&state!='menu'){// walking path and fences
      for(let z=Math.floor(cam.z/2)*2+1;z<cam.z+120;z+=2){const a=path(z),b=path(z+2);quad(c,[[a-2,0,z],[a+2,0,z],[b+2,0,z+2],[b-2,0,z+2]],(Math.floor(z/2)%2)?'#c9b48c':'#c2ad84')}}
    else{const zE=mode==0?(targets[0]?.z||100)+12:32;
      quad(c,[[-14,0,cam.z+.5],[14,0,cam.z+.5],[14,0,zE],[-14,0,zE]],'#cbb68e');
      for(let x=-14;x<=14;x+=mode==0?7:4){const a=P(x,0,cam.z+.6),b=P(x,0,zE);if(a&&b){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(1,a[2]*.05);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
      // back berm
      quad(c,[[-80,0,zE],[80,0,zE],[80,7,zE+6],[-80,7,zE+6]],'#9a7a52');quad(c,[[-80,7,zE+6],[80,7,zE+6],[80,7.6,zE+9],[-80,7.6,zE+9]],'#6c9a4c');
      // distance signs
      const step2=mode==0?25:5;for(let z=step2;z<zE;z+=step2)for(const sd of[-1,1]){const p=P(sd*15.5,0,z);if(!p||p[2]<1)continue;const s=p[2];c.fillStyle='#6a4a2a';c.fillRect(p[0]-.06*s,p[1]-1.2*s,.12*s,1.2*s);c.fillStyle='#fff';c.fillRect(p[0]-.5*s,p[1]-1.6*s,s,.5*s);if(s>12){c.fillStyle='#e11d2e';c.font='bold '+Math.round(.34*s)+'px Arial';c.textAlign='center';c.fillText(z+'',p[0],p[1]-1.22*s)}}
      if(mode==1)for(const sd of[-1,1])quad(c,[[sd*9,0,2],[sd*9,0,30],[sd*9,2.6,30],[sd*9,2.6,2]],sd<0?'#a8a8b0':'#b8b8c0');
      if(mode==0)for(const sd of[-1,1]){const z=(targets[0]?.z||100)*.5,p=P(sd*13,0,z);if(p){const s=p[2];c.strokeStyle='#ddd';c.lineWidth=Math.max(1,.08*s);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-5*s);c.stroke();
        const fl=Math.sign(wind)*Math.min(1,Math.abs(wind)/6),wv=Math.sin(T*8)*.15;c.fillStyle='#ff5a2a';c.beginPath();c.moveTo(p[0],p[1]-5*s);c.lineTo(p[0]+fl*1.6*s,p[1]-(4.7+wv)*s);c.lineTo(p[0],p[1]-4.3*s);c.fill()}}}
    // everything with depth, far to near
    const L2=[];for(const s of scen)if(s.z>cam.z+.5&&s.z<cam.z+(mode==0?380:mode==1?60:110))L2.push(s);for(const t of targets)L2.push(t);for(const cv of covers)L2.push({k:'cover',...cv});
    L2.sort((a,b)=>b.z-a.z);for(const o of L2)drawObj(c,o);
    for(const p of parts){c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.beginPath();c.arc(p.sx,p.sy,p.r*(1+p.t*2),0,TAU);c.fill()}c.globalAlpha=1;
    for(const p of pops){const q=P(p.x,p.y+p.t*.6,p.z);if(!q)continue;c.globalAlpha=1-p.t;c.font='bold '+Math.round(clamp(q[2]*.35,14,30))+'px "Russo One",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(p.s,q[0],q[1]);c.fillStyle=p.c;c.fillText(p.s,q[0],q[1])}c.globalAlpha=1;c.textAlign='left'};
  const drawObj=(c,o)=>{const p=P(o.x+(o.xo||0),0,o.z);if(!p)return;const s=p[2];
    if(o.k=='tree'){const h=6*o.s*s;c.fillStyle='#5a3a22';c.fillRect(p[0]-.15*s,p[1]-h*.4,.3*s,h*.4);c.fillStyle='#3f7a3a';c.beginPath();c.moveTo(p[0],p[1]-h);c.lineTo(p[0]+1.6*o.s*s,p[1]-h*.3);c.lineTo(p[0]-1.6*o.s*s,p[1]-h*.3);c.fill();c.fillStyle='#4f8e44';c.beginPath();c.moveTo(p[0],p[1]-h*1.05);c.lineTo(p[0]+1.1*o.s*s,p[1]-h*.55);c.lineTo(p[0]-1.1*o.s*s,p[1]-h*.55);c.fill();return}
    if(o.k=='post'){c.fillStyle='#7a5a3a';c.fillRect(p[0]-.06*s,p[1]-1.1*s,.12*s,1.1*s);c.fillStyle='#8a6a46';c.fillRect(p[0]-2*s,p[1]-.95*s,4*s,.08*s);return}
    if(o.k=='barrel'){c.fillStyle=lg(c,p[0]-.35*s,0,p[0]+.35*s,0,[[0,'#8a1a1a'],[.5,'#d23a2a'],[1,'#7a1414']]);c.fillRect(p[0]-.35*s,p[1]-.95*s,.7*s,.95*s);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(p[0]-.35*s,p[1]-.65*s,.7*s,.05*s);c.fillRect(p[0]-.35*s,p[1]-.3*s,.7*s,.05*s);return}
    if(o.k=='crate'){c.fillStyle='#b08850';c.fillRect(p[0]-.45*s,p[1]-.9*s,.9*s,.9*s);c.strokeStyle='#7a5a30';c.lineWidth=Math.max(1,.06*s);c.strokeRect(p[0]-.45*s,p[1]-.9*s,.9*s,.9*s);c.beginPath();c.moveTo(p[0]-.45*s,p[1]-.9*s);c.lineTo(p[0]+.45*s,p[1]);c.stroke();return}
    if(o.k=='cover'){quad(c,[[o.x0,0,o.z],[o.x1,0,o.z],[o.x1,o.h,o.z],[o.x0,o.h,o.z]],'#8a6038');const a=P(o.x0,o.h,o.z),b=P(o.x1,o.h,o.z);if(a&&b){c.fillStyle='#a87848';c.fillRect(a[0],a[1],b[0]-a[0],Math.max(1,.08*s));c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;for(let k=1;k<3;k++){const y=a[1]+(P(o.x0,0,o.z)[1]-a[1])*k/3;c.beginPath();c.moveTo(a[0],y);c.lineTo(b[0],y);c.stroke()}}return}
    if(o.wait)return;
    const cy=ty(o),q=P(o.x+(o.xo||0),cy,o.z);if(!q)return;const r=o.r*s,fl=o.fall||0,sq=Math.cos(fl);
    // stand
    c.fillStyle='#6a4a2a';const top=q[1]+r*sq;if(o.k=='plate'){c.fillRect(q[0]-.04*s,top,.08*s,p[1]-top)}else{c.fillRect(q[0]-r*.9,top,.07*s,Math.max(0,p[1]-top));c.fillRect(q[0]+r*.9-.07*s,top,.07*s,Math.max(0,p[1]-top))}
    if(r<1.2){c.fillStyle=o.k=='noshoot'?'#2a6fe0':o.k=='plate'?'#ccc':'#fff';c.fillRect(q[0]-1,q[1]-1,2,2);return}
    c.save();c.translate(q[0],q[1]+(1-sq)*r);c.scale(1,Math.max(.05,sq));
    if(o.k=='plate'){c.fillStyle=rg(c,-r*.3,-r*.3,r*.1,r*1.1,[[0,'#f4f4f6'],[1,'#8a8e98']]);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.strokeStyle='#5a5e68';c.lineWidth=Math.max(1,r*.08);c.stroke();c.fillStyle='#e11d2e';c.beginPath();c.arc(0,0,r*.35,0,TAU);c.fill()}
    else if(o.k=='noshoot'){c.fillStyle='#2a6fe0';c.beginPath();c.roundRect(-r*1.15,-r*1.3,r*2.3,r*2.6,r*.2);c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(1.5,r*.16);c.beginPath();c.moveTo(-r*.6,-r*.6);c.lineTo(r*.6,r*.6);c.moveTo(r*.6,-r*.6);c.lineTo(-r*.6,r*.6);c.stroke();if(r>8){c.fillStyle='#fff';c.font='bold '+Math.round(r*.38)+'px Arial';c.textAlign='center';c.fillText("DON'T",0,-r*.85);c.fillText('SHOOT',0,r*1.12);c.textAlign='left'}}
    else{c.fillStyle='#f2ead8';c.fillRect(-r*1.2,-r*1.35,r*2.4,r*2.7);const RC=['#ffffff','#ffffff','#1a1a1e','#1a1a1e','#2a6fe0','#2a6fe0','#e11d2e','#e11d2e','#ffd34a','#ffd34a'];
      for(let k=0;k<10;k++){c.fillStyle=RC[k];c.beginPath();c.arc(0,0,r*(1-k*.1),0,TAU);c.fill();if(r>14){c.strokeStyle=k>=2&&k<4?'rgba(255,255,255,.5)':'rgba(0,0,0,.35)';c.lineWidth=.7;c.stroke()}}
      c.fillStyle='#111';c.beginPath();c.arc(0,0,Math.max(.8,r*.03),0,TAU);c.fill();
      for(const h of o.holes||[]){c.fillStyle='#1a1008';c.beginPath();c.arc(h[0]*s,h[1]*s,Math.max(1.2,.018*s),0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.6;c.stroke()}}
    c.restore()};
  // the gun in your hands
  const drawGun=c=>{const g=MODES[mode].gun,ox=(aim.x-W/2)*.14,oy=(aim.y-H/2)*.1+kick*22+(mode==2?Math.sin(cam.b*2)*5:0)+(relT>0?Math.sin(Math.min(1,relT/gun().rel)*Math.PI)*120:0),rot=-kick*.08;
    c.save();c.translate(ox,oy);
    if(g==1){// pistol: two hands, from behind
      const cx=W/2+70,cy=H-40;c.translate(cx,cy);c.rotate(rot);
      for(const sd of[-1,1]){c.fillStyle=lg(c,sd*60,0,sd*240,0,[[0,'#7a1018'],[1,'#3a0610']]);c.beginPath();c.moveTo(sd*30,40);c.lineTo(sd*50,-20);c.lineTo(sd*200,140);c.lineTo(sd*80,160);c.fill()}
      c.fillStyle='#e0ac84';c.beginPath();c.ellipse(-30,-6,40,34,.3,0,TAU);c.fill();c.beginPath();c.ellipse(30,-4,38,34,-.3,0,TAU);c.fill();
      c.fillStyle='#c68a62';for(let k=0;k<3;k++){c.beginPath();c.roundRect(-58+k*4,-24+k*14,40,12,6);c.fill()}
      c.fillStyle='#111216';c.beginPath();c.moveTo(24,-108);c.lineTo(40,-118);c.lineTo(40,-30);c.lineTo(24,-18);c.closePath();c.fill();c.fillStyle='#2a2c33';c.fillRect(26,-80,10,8);c.fillStyle=lg(c,-26,0,26,0,[[0,'#1a1b20'],[.5,'#3a3c44'],[1,'#141519']]);c.beginPath();c.roundRect(-24,-112,48,96,8);c.fill();c.strokeStyle='#0a0a0c';c.lineWidth=2;c.beginPath();c.moveTo(-24,-60);c.lineTo(24,-60);c.stroke();c.fillStyle='#e11d2e';c.fillRect(-6,-52,12,3);
      c.fillStyle='#24262c';c.fillRect(-24,-112,48,10);c.fillStyle='#0c0c0e';c.fillRect(-20,-122,13,12);c.fillRect(7,-122,13,12);c.fillStyle='#ffd34a';c.beginPath();c.arc(-13,-116,2,0,TAU);c.arc(13,-116,2,0,TAU);c.fill();
      c.fillStyle='#0c0c0e';c.fillRect(-3,-128,6,10);c.fillStyle='#6cff9a';c.beginPath();c.arc(0,-126,2,0,TAU);c.fill();
      c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let k=0;k<5;k++){c.beginPath();c.moveTo(-20,-96+k*6);c.lineTo(20,-96+k*6);c.stroke()}
      if(flash>0)muzzle(c,0,-140,60)}
    else{// rifle / carbine from the right shoulder
      const s=g==0?1:.85;c.translate(W*.68,H+10);c.rotate(rot+.3);c.scale(s*.82,s*.82);
      c.fillStyle=lg(c,0,-60,0,40,[[0,'#3a3c44'],[1,'#15161a']]);c.beginPath();c.moveTo(-40,-70);c.lineTo(-200,-200);c.lineTo(-186,-214);c.lineTo(-10,-120);c.lineTo(90,-80);c.lineTo(160,20);c.lineTo(20,40);c.closePath();c.fill();
      c.fillStyle=g==0?'#6a4a2a':'#26282e';c.beginPath();c.moveTo(20,-60);c.lineTo(170,-30);c.lineTo(200,60);c.lineTo(40,60);c.closePath();c.fill();
      c.fillStyle='#0e0e10';c.beginPath();c.moveTo(-190,-206);c.lineTo(-320,-300);c.lineTo(-314,-306);c.lineTo(-182,-216);c.fill();
      if(g==0){c.fillStyle=lg(c,0,-170,0,-120,[[0,'#4a4c54'],[1,'#1a1b20']]);c.beginPath();c.moveTo(-30,-150);c.lineTo(-210,-262);c.lineTo(-196,-282);c.lineTo(-10,-176);c.closePath();c.fill();c.fillStyle='#0a0a0c';c.beginPath();c.ellipse(-20,-163,22,15,-.6,0,TAU);c.fill();c.fillStyle='#2a4a6a';c.beginPath();c.ellipse(-20,-163,16,10,-.6,0,TAU);c.fill();
        for(const k of[-70,-150]){c.fillStyle='#111';c.fillRect(k-6,-160-(k+70)*-.3,12,30)}}
      else{c.fillStyle='#2a2c33';c.beginPath();c.moveTo(-150,-176);c.lineTo(-268,-262);c.lineTo(-254,-282);c.lineTo(-134,-198);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;for(let k=0;k<5;k++){const t=k/5;c.beginPath();c.moveTo(-150-t*110,-178-t*82);c.lineTo(-138-t*110,-196-t*82);c.stroke()}c.fillStyle='#16171b';c.beginPath();c.roundRect(-120,-190,40,26,5);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.arc(-100,-178,3,0,TAU);c.fill()}
      c.fillStyle='#e0ac84';c.beginPath();c.ellipse(-130,-150,30,22,-.6,0,TAU);c.fill();c.fillStyle='#c68a62';c.beginPath();c.ellipse(60,-40,34,26,-.3,0,TAU);c.fill();
      c.fillStyle='#7a1018';c.beginPath();c.moveTo(-150,-130);c.lineTo(-260,120);c.lineTo(-120,140);c.lineTo(-108,-138);c.fill();c.beginPath();c.moveTo(40,-20);c.lineTo(0,140);c.lineTo(160,140);c.lineTo(90,-30);c.fill();
      if(flash>0)muzzle(c,-322,-306,g==0?90:60)}
    c.restore()};
  const muzzle=(c,x,y,sz)=>{const a=flash/.06;c.save();c.globalAlpha=a;c.fillStyle=rg(c,x,y,0,sz,[[0,'rgba(255,250,210,1)'],[.3,'rgba(255,190,60,.9)'],[1,'rgba(255,120,20,0)']]);c.beginPath();c.arc(x,y,sz,0,TAU);c.fill();
    c.fillStyle='#fff6c8';for(let k=0;k<6;k++){const an=k/6*TAU+T*7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an)*sz*.9,y+Math.sin(an)*sz*.9);c.lineTo(x+Math.cos(an+.3)*sz*.3,y+Math.sin(an+.3)*sz*.3);c.fill()}c.restore()};
  const onTarget=()=>{for(const t of targets){if(t.dead||t.wait||t.up<.5)continue;const q=P(t.x+(t.xo||0),ty(t),t.z);if(q&&Math.hypot(aim.x-q[0],aim.y-q[1])<t.r*q[2])return t}return null};
  const drawCross=c=>{const ot=onTarget(),col=ot?(ot.k=='noshoot'?'#5ab4ff':'#ff4757'):'#fff',sp=6+kick*14;c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=4;
    const ln=()=>{c.beginPath();c.moveTo(aim.x-sp-12,aim.y);c.lineTo(aim.x-sp,aim.y);c.moveTo(aim.x+sp,aim.y);c.lineTo(aim.x+sp+12,aim.y);c.moveTo(aim.x,aim.y-sp-12);c.lineTo(aim.x,aim.y-sp);c.moveTo(aim.x,aim.y+sp);c.lineTo(aim.x,aim.y+sp+12);c.stroke()};
    ln();c.strokeStyle=col;c.lineWidth=2;ln();c.fillStyle=col;c.beginPath();c.arc(aim.x,aim.y,2,0,TAU);c.fill()};
  const drawScope=c=>{const a=clamp((zk-1)/(ZMAX-1),0,1);if(a<.05)return;const R=220,cx=W/2,cy=H/2,sw=swayV(),rx=cx+sw[0]*zk,ry=cy+sw[1]*zk;
    c.save();c.globalAlpha=a;c.fillStyle='#050506';c.beginPath();c.rect(0,0,W,H);c.arc(cx,cy,R,0,TAU,true);c.fill('evenodd');
    c.strokeStyle='#111';c.lineWidth=14;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.fillStyle=rg(c,cx,cy,R*.6,R,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.55)']]);c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
    c.strokeStyle='#0a0a0a';c.lineWidth=1.6;c.beginPath();c.moveTo(rx-R,ry);c.lineTo(rx+R,ry);c.moveTo(rx,ry-R);c.lineTo(rx,ry+R);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(rx-R,ry);c.lineTo(rx-R*.35,ry);c.moveTo(rx+R*.35,ry);c.lineTo(rx+R,ry);c.moveTo(rx,ry+R*.35);c.lineTo(rx,ry+R);c.stroke();
    c.fillStyle='#0a0a0a';for(let k=1;k<5;k++)for(const d of[-1,1]){c.beginPath();c.arc(rx+d*k*16,ry,2,0,TAU);c.arc(rx,ry+d*k*16,2,0,TAU);c.fill()}c.fillStyle='#ff2a3a';c.beginPath();c.arc(rx,ry,2.4,0,TAU);c.fill();
    c.fillStyle='rgba(255,255,255,.75)';c.font='600 12px Outfit,sans-serif';c.textAlign='center';c.fillText(TCH?'drag to aim · 🔭 to leave scope':'move mouse to aim · hold SHIFT to steady · Z to leave scope',cx,cy+R+26);c.textAlign='left';c.restore()};
  const box=(c,x,y,w,h)=>{c.fillStyle='rgba(8,6,10,.66)';c.beginPath();c.roundRect(x,y,w,h,12);c.fill();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;c.stroke()};
  const drawHUD=c=>{const md=MODES[mode];box(c,12,12,200,62);c.fillStyle=md.col;c.font='bold 13px "Russo One",sans-serif';c.fillText(md.icon+' '+md.name,24,34);c.fillStyle='#fff';c.font='bold 24px "Russo One",sans-serif';c.fillText(score,24,64);c.fillStyle='#aaa';c.font='600 11px Outfit,sans-serif';c.fillText('POINTS',150,64);
    box(c,W/2-130,48,260,40);c.textAlign='center';c.fillStyle='#fff';c.font='bold 17px "Russo One",sans-serif';
    if(mode==0)c.fillText('STAGE '+(stage+1)+'/5 · '+Math.round((targets[0]?.z||0))+' m · SHOT '+Math.min(5,shots+1)+'/5',W/2,74);
    else if(mode==1){c.fillStyle=timeT<10?'#ff6b5b':'#fff';c.fillText('⏱ '+Math.ceil(timeT)+' s',W/2,75)}
    else{c.fillText('COURSE '+Math.min(100,Math.round(cam.z/L*100))+'%',W/2,75)}
    c.textAlign='left';
    if(mode==0){box(c,W-172,12,160,62);c.fillStyle='#ccc';c.font='600 11px Outfit,sans-serif';c.fillText('WIND',W-160,30);c.fillStyle='#fff';c.font='bold 18px "Russo One",sans-serif';c.fillText(Math.abs(wind).toFixed(1)+' m/s',W-160,56);
      const ax=W-52,ay=44,d=Math.sign(wind);c.strokeStyle='#ffd34a';c.lineWidth=3;c.beginPath();c.moveTo(ax-18*d,ay);c.lineTo(ax+18*d,ay);c.lineTo(ax+10*d,ay-7);c.moveTo(ax+18*d,ay);c.lineTo(ax+10*d,ay+7);c.stroke()}
    if(mode!=0&&combo>=3){c.textAlign='center';c.fillStyle='#ffd34a';c.font='bold 18px "Russo One",sans-serif';c.fillText('COMBO x'+Math.min(4,1+Math.floor(combo/3)),W/2,112);c.textAlign='left'}
    // ammo
    const g=gun(),bx=16,by=H-30;box(c,bx-6,by-26,Math.min(20,g.mag)*11+90,42);c.fillStyle='#fff';c.font='bold 12px "Russo One",sans-serif';c.fillText(g.name,bx+4,by);
    for(let k=0;k<g.mag;k++){c.fillStyle=k<ammo?'#ffc24a':'rgba(255,255,255,.15)';c.beginPath();c.roundRect(bx+74+k*11,by-14,7,18,3);c.fill()}
    if(relT>0){c.fillStyle='#ff9a6a';c.font='bold 14px "Russo One",sans-serif';c.fillText('RELOADING...',bx+74,by-24)}else if(ammo==0&&mode!=0){c.fillStyle='#ff6b5b';c.font='bold 14px "Russo One",sans-serif';c.fillText(TCH?'TAP ↻ TO RELOAD':'PRESS R TO RELOAD',bx+74,by-24)}
    if(mode==0&&scoped<.5&&state=='play'){c.textAlign='center';c.fillStyle='rgba(255,255,255,.85)';c.font='600 13px Outfit,sans-serif';c.fillText(TCH?'Tap 🔭 to look through the scope':'Press Z (or right side 🔭) to look through the scope',W/2,H-16);c.textAlign='left'}
    if(msg){c.textAlign='center';c.globalAlpha=Math.min(1,msg.t*2);c.font='bold 30px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(msg.s,W/2,H*.34);c.fillStyle=msg.c;c.fillText(msg.s,W/2,H*.34);c.globalAlpha=1;c.textAlign='left'}};
  const MC=k=>({x:W/2-450+k*305,y:190,w:290,h:250});
  const drawMenu=c=>{c.fillStyle='rgba(6,4,8,.55)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='bold 46px "Russo One",sans-serif';c.fillText('CRIMZO RANGE',W/2,90);c.fillStyle='#ffb3bb';c.font='600 17px Outfit,sans-serif';c.fillText('Choose a mode',W/2,128);
    for(let k=0;k<3;k++){const m=MODES[k],r=MC(k),on=k==sel;c.fillStyle=on?'rgba(40,10,16,.92)':'rgba(14,8,12,.85)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,18);c.fill();c.strokeStyle=on?m.col:'rgba(255,255,255,.18)';c.lineWidth=on?3:1.5;c.stroke();
      c.font='44px sans-serif';c.fillText(m.icon,r.x+r.w/2,r.y+62);c.fillStyle=m.col;c.font='bold 22px "Russo One",sans-serif';c.fillText(m.name,r.x+r.w/2,r.y+104);
      c.fillStyle='#ddd';c.font='500 14px Outfit,sans-serif';m.sub.forEach((t,i)=>c.fillText(t,r.x+r.w/2,r.y+136+i*21));c.fillStyle='#ffd34a';c.font='bold 13px "Russo One",sans-serif';c.fillText('BEST '+best(k),r.x+r.w/2,r.y+222);c.fillStyle='#fff'}
    c.fillStyle='rgba(255,255,255,.75)';c.font='600 14px Outfit,sans-serif';c.fillText(TCH?'Tap a mode to start':'Click a mode, or press 1, 2 or 3',W/2,H-36);c.textAlign='left'};
  return{w:W,h:H,hover:true,
    reset(){state='menu';mode=0;cam={x:0,z:0,h:1.6,b:0};aim={x:W/2,y:HZ+40};targets=[{k:'paper',x:0,y:1.2,z:25,r:.6,up:1,holes:[]},{k:'plate',x:-6,y:1.1,z:22,r:.3,up:1},{k:'plate',x:6,y:1.1,z:22,r:.3,up:1}];covers=[];scen=[];parts=[];pops=[];shells=[];score=0;msg=null;scoped=0;zk=1;kick=0;flash=0;relT=0;ammo=0;
      for(let i=0;i<30;i++)scen.push({k:'tree',x:(Math.random()<.5?-1:1)*rnd(17,60),z:rnd(20,200),s:rnd(.8,1.5)});SFX.resume()},
    step,
    draw(c){c.save();
      const u=(zk-1)/(ZMAX-1);if(zk>1.01){const ox=aim.x+(W/2-aim.x)*u,oy=aim.y+(H/2-aim.y)*u;c.translate(ox,oy);c.scale(zk,zk);c.translate(-aim.x,-aim.y)}
      drawWorld(c);c.restore();
      if(state=='menu'){drawMenu(c);return}
      if(zk<2.5)drawGun(c);for(const s of shells){c.save();c.translate(s.x,s.y);c.rotate(s.r);c.fillStyle='#d8a838';c.fillRect(-6,-2.5,12,5);c.restore()}
      if(zk<1.6)drawCross(c);drawScope(c);drawHUD(c)},
    key(code,down){keys[code]=down;if(!down)return;
      if(state=='menu'){if(code=='Digit1'||code=='Digit2'||code=='Digit3')newMode(+code.slice(5)-1);if(code=='ArrowLeft')sel=(sel+2)%3;if(code=='ArrowRight')sel=(sel+1)%3;if(code=='Enter'||code=='Space')newMode(sel);return}
      if(code=='Space'||code=='Enter')fire();if(code=='KeyR')reload();if((code=='KeyZ'||code=='KeyE'||code=='KeyQ')&&mode==0){scoped=scoped?0:1;SFX.tone(scoped?900:600,.04,.06,'square')}},
    ptr(type,x,y){
      if(state=='menu'){for(let k=0;k<3;k++){const r=MC(k);if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h){sel=k;if(type=='down')newMode(k)}}return}
      if(state!='play')return;
      if(TCH){if(type=='down')drag={x,y,ax:aim.x,ay:aim.y};else if(type=='move'&&drag){const k=scoped?.28:1.25;aim.x=drag.ax+(x-drag.x)*k;aim.y=drag.ay+(y-drag.y)*k;clampAim()}else if(type=='up')drag=null;return}
      if(type=='move'||type=='down'){if(scoped&&mLast){aim.x+=(x-mLast.x)*.18;aim.y+=(y-mLast.y)*.18}else if(!scoped){aim.x=x;aim.y=y}clampAim();mLast={x,y}}
      if(type=='down')fire()}};
}
CRIMZO.add({id:'range',isNew:true,name:'Crimzo Range',cat:'Action',make:range,
  pad:{l:[],r:[['🔭','KeyZ'],['↻','KeyR'],['🔫','Space']]},
  ctl:{pc:[['Mouse','Aim'],['Click','Shoot'],['R','Reload'],['Z','Scope (Long Range)'],['Shift','Hold your breath to steady the scope'],['1 · 2 · 3','Pick a mode']],
    touch:[['Drag the screen','Aim'],['🔫','Shoot'],['↻','Reload'],['🔭','Scope (Long Range)']]},
  blurb:'A shooting range with paper targets and steel plates. Pick LONG RANGE with a scope and wind, FAST TARGETS that pop up and slide past, or ON THE MOVE where you walk the course and shoot as you go.',
  how:'Choose a mode. LONG RANGE: use the scope (Z or 🔭), watch the wind flags and arrow, and hold SHIFT to steady your aim. 5 shots per stage, 5 stages from 50 m to 250 m. Hit the yellow centre for 10 points. FAST TARGETS: 60 seconds, targets pop up behind the wooden walls or slide across. Steel plates give 10 points, paper gives points by ring. Hit 3 in a row for a COMBO. Never shoot the BLUE targets (-20). ON THE MOVE: you walk forward along the path. Hit every target before you walk past it. Reload with R (or ↻) when your gun is empty.',
  score:'Points',
  art:()=>frame('range',`<rect width="320" height="200" fill="#8fc3ee"/><path d="M0 92 Q80 72 160 86 T320 80 V200 H0Z" fill="#6f9a5a"/><path d="M60 200 L140 96 H180 L260 200Z" fill="#cbb68e"/><rect x="0" y="94" width="320" height="10" fill="#9a7a52"/>
    ${[[160,78,26],[110,90,12],[210,90,12]].map(([x,y,r])=>`<rect x="${x-r*1.2}" y="${y-r*1.3}" width="${r*2.4}" height="${r*2.7}" fill="#f2ead8"/>`+['#fff','#1a1a1e','#2a6fe0','#e11d2e','#ffd34a'].map((c,i)=>`<circle cx="${x}" cy="${y}" r="${r*(1-i*.2)}" fill="${c}"/>`).join('')).join('')}
    <circle cx="160" cy="78" r="3" fill="#111"/><g stroke="#fff" stroke-width="3"><path d="M160 50 V62 M160 94 V106 M132 78 H144 M176 78 H188"/></g>
    <path d="M200 200 L232 130 H262 L280 200Z" fill="#1e1f24"/><rect x="236" y="122" width="22" height="12" fill="#0c0c0e"/><ellipse cx="226" cy="186" rx="26" ry="20" fill="#e0ac84"/><ellipse cx="270" cy="188" rx="24" ry="20" fill="#e0ac84"/>`)});
