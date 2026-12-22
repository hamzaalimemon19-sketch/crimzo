// Metro Dash: 3D endless runner through a train yard. Switch lanes, jump, roll, climb on trains, grab coins.
function metro(api){
  const W=800,H=500,TAU=Math.PI*2,{mk,lg,rg,glow,noise}=GFX,LX=[-2.5,0,2.5],TH=3.1,RAMP=7;
  // ---------- sprites ----------
  const TCOL=[['#e11d2e','#7a0a16'],['#2a6ad8','#123a7a'],['#f0b020','#8a5a08'],['#3aa86a','#14583a']];
  const TFRONT=TCOL.map(([a,b],v)=>mk(260,320,(c)=>{c.fillStyle=lg(c,0,0,260,0,[[0,b],[.25,a],[.75,a],[1,b]]);c.beginPath();c.roundRect(4,10,252,310,[60,60,10,10]);c.fill();
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(14,16,232,40,[50,50,0,0]);c.fill();
    c.fillStyle=lg(c,0,60,0,170,[[0,'#9ad0ff'],[.5,'#2a5a8a'],[1,'#0e2238']]);c.beginPath();c.roundRect(30,62,200,110,16);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(48,70);c.lineTo(110,70);c.lineTo(70,160);c.lineTo(40,160);c.fill();
    c.strokeStyle='#14161e';c.lineWidth=5;c.beginPath();c.moveTo(130,64);c.lineTo(130,170);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(80,165);c.lineTo(110,110);c.moveTo(180,165);c.lineTo(210,110);c.stroke();
    c.fillStyle='#fff';c.fillRect(0,196,260,16);c.fillStyle=b;c.fillRect(0,212,260,8);
    for(const x of[50,210]){c.fillStyle=rg(c,x,250,2,22,[[0,'#ffffff'],[.4,'#fff2b0'],[1,'rgba(255,220,120,0)']]);c.beginPath();c.arc(x,250,22,0,TAU);c.fill();c.fillStyle='#fffbe8';c.beginPath();c.arc(x,250,9,0,TAU);c.fill()}
    c.fillStyle='#14161e';c.beginPath();c.roundRect(96,232,68,34,6);c.fill();c.fillStyle='#ffd166';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText(['C7','M2','X9','R4'][v],130,257);
    c.fillStyle='#2a2a30';c.fillRect(0,286,260,34);c.fillStyle='#55555e';for(let x=10;x<260;x+=24)c.fillRect(x,292,12,6);noise(c,260,320,500,['rgba(0,0,0,.08)','rgba(255,255,255,.05)'],1,2)}));
  const BLOW=mk(260,120,(c)=>{c.fillStyle='#3a3a40';c.fillRect(30,50,14,70);c.fillRect(216,50,14,70);c.save();c.beginPath();c.roundRect(6,10,248,52,8);c.clip();c.fillStyle='#fff';c.fillRect(0,0,260,70);c.fillStyle='#e11d2e';for(let x=-60;x<300;x+=52){c.beginPath();c.moveTo(x,10);c.lineTo(x+26,10);c.lineTo(x+56,62);c.lineTo(x+30,62);c.fill()}c.restore();c.strokeStyle='#14161e';c.lineWidth=4;c.beginPath();c.roundRect(6,10,248,52,8);c.stroke();
    c.fillStyle=rg(c,130,6,1,12,[[0,'#fff6a0'],[1,'#ff8a00']]);c.beginPath();c.arc(130,8,8,0,TAU);c.fill()});
  const BHIGH=mk(260,280,(c)=>{c.fillStyle=lg(c,0,0,20,0,[[0,'#5a5e6a'],[.5,'#c8ccd8'],[1,'#4a4e5a']]);c.fillRect(14,20,20,260);c.fillRect(226,20,20,260);c.save();c.beginPath();c.roundRect(4,12,252,92,10);c.clip();c.fillStyle='#ffd23a';c.fillRect(0,0,260,110);c.fillStyle='#14161e';for(let x=-80;x<320;x+=60){c.beginPath();c.moveTo(x,12);c.lineTo(x+30,12);c.lineTo(x+80,104);c.lineTo(x+50,104);c.fill()}c.restore();
    c.fillStyle='#14161e';c.beginPath();c.roundRect(80,34,100,48,10);c.fill();c.fillStyle='#ffd23a';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('⇩ ⇩',130,70);c.strokeStyle='#14161e';c.lineWidth=4;c.beginPath();c.roundRect(4,12,252,92,10);c.stroke()});
  const COIN=mk(64,64,(c)=>{c.fillStyle=rg(c,24,22,2,34,[[0,'#fff6b0'],[.45,'#ffcf2a'],[1,'#a86a08']]);c.beginPath();c.arc(32,32,29,0,TAU);c.fill();c.strokeStyle='#8a5a08';c.lineWidth=3;c.beginPath();c.arc(32,32,21,0,TAU);c.stroke();c.fillStyle='#8a5a08';c.font='bold 26px "Russo One",sans-serif';c.textAlign='center';c.fillText('C',32,42)});
  const PW={magnet:['#ff4a5c','U'],boots:['#5ad4ff','⇧'],x2:['#ffd23a','×2']},PWS={};for(const k in PW)PWS[k]=mk(80,80,(c)=>{c.fillStyle=rg(c,30,28,2,40,[[0,'#ffffff'],[.3,PW[k][0]],[1,GFX.shade(PW[k][0],-.5)]]);c.beginPath();c.arc(40,40,34,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.fillStyle='#fff';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(PW[k][1],40,42)});
  const BLD=[0,1,2,3].map(v=>mk(220,520,(c)=>{const col=['#3a2a4a','#4a2a3a','#2a3450','#3a3040'][v];c.fillStyle=lg(c,0,0,220,0,[[0,GFX.shade(col,.15)],[1,GFX.shade(col,-.3)]]);c.fillRect(0,0,220,520);
    for(let y=20;y<500;y+=34)for(let x=14;x<206;x+=30){const on=Math.random();c.fillStyle=on<.45?`rgba(255,${190+Math.random()*50|0},120,.9)`:on<.6?'rgba(120,200,255,.6)':'rgba(10,10,20,.7)';c.fillRect(x,y,18,22)}
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,220,10);if(v%2){c.fillStyle='#e11d2e';c.fillRect(60,30,100,26);c.fillStyle='#fff';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText(['','CRIMZO','','METRO'][v],110,50)}}));
  const GSUN=glow('rgba(255,210,150,.95)'),GW=glow('rgba(255,230,150,.9)');
  const SKY=mk(W,H,(c)=>{c.fillStyle=lg(c,0,0,0,H*.55,[[0,'#2a1650'],[.55,'#a83a6a'],[1,'#ffb06a']]);c.fillRect(0,0,W,H);for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.6})`;c.fillRect(Math.random()*W,Math.random()*H*.25,1.5,1.5)}
    c.fillStyle=rg(c,W*.5,H*.36,6,120,[[0,'rgba(255,240,200,1)'],[.25,'rgba(255,190,120,.6)'],[1,'rgba(255,160,100,0)']]);c.fillRect(0,0,W,H);
    for(const [col,base,mx,seed] of [['#5a2a5a',.42,90,1],['#3a1a3e',.47,130,2]]){c.fillStyle=col;let x=-10;while(x<W){const bw=20+Math.random()*50,bh=20+Math.random()*mx;c.fillRect(x,H*base-bh,bw,bh+40);if(Math.random()<.4){c.fillStyle='rgba(255,200,140,.6)';for(let k=0;k<4;k++)c.fillRect(x+4+Math.random()*(bw-8),H*base-bh+6+Math.random()*bh,3,4);c.fillStyle=col}x+=bw+2}}});
  // ---------- runner ----------
  const limb=(c,pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);for(const q of pts.slice(1))c.lineTo(...q);c.stroke()};
  function drawRunner(c,x,y,s,p,pose,lean){c.save();c.translate(x,y);c.scale(s,s);c.rotate(lean*.25);
    if(pose=='roll'){c.rotate(p*2);c.fillStyle=rg(c,-10,-50,4,46,[[0,'#ff6a7a'],[.6,'#e11d2e'],[1,'#6a0a16']]);c.beginPath();c.arc(0,-40,40,0,TAU);c.fill();c.fillStyle='#2a3a6a';c.beginPath();c.arc(0,-40,40,.6,1.6);c.lineTo(0,-40);c.fill();c.fillStyle='#2a2a30';c.beginPath();c.roundRect(-18,-64,36,30,8);c.fill();c.fillStyle='#ff9a2a';c.fillRect(-14,-52,28,3);c.restore();return}
    const st=pose=='air'?0:Math.sin(p),lift=(k)=>Math.max(0,k);
    // legs (back view): lifted leg shows sole
    const leg=(sd,k)=>{const up=pose=='air'?18:lift(k)*26,bend=pose=='air'?14:lift(k)*14;limb(c,[[sd*8,-64],[sd*9,-36-bend],[sd*8,-4-up]],14,'#2a3a6a');c.fillStyle='#14161e';c.fillRect(sd*8-6,-40-bend,12,4);
      c.fillStyle='#fff';c.beginPath();c.roundRect(sd*8-9,-10-up,18,12,5);c.fill();c.fillStyle=up>6?'#e11d2e':'#c8ccd8';c.fillRect(sd*8-9,-1-up,18,4)};
    leg(-1,st);leg(1,-st);
    // torso hoodie
    c.fillStyle=lg(c,-22,-118,22,-58,[[0,'#ff5a6a'],[.5,'#e11d2e'],[1,'#8a0a18']]);c.beginPath();c.roundRect(-22,-120,44,62,14);c.fill();c.fillStyle='#b3101f';c.fillRect(-22,-66,44,8);
    // arms
    const arm=(sd,k)=>{const sw=pose=='air'?-1:k;limb(c,[[sd*20,-112],[sd*(28+sw*3),-90+sw*8],[sd*(24-sw*4),-72+sw*14]],11,'#d81a2c');c.fillStyle='#e8b896';c.beginPath();c.arc(sd*(24-sw*4),-70+sw*14,5.5,0,TAU);c.fill()};
    if(pose=='air'){limb(c,[[-20,-112],[-36,-128],[-40,-146]],11,'#d81a2c');limb(c,[[20,-112],[36,-128],[40,-146]],11,'#d81a2c');c.fillStyle='#e8b896';c.beginPath();c.arc(-40,-148,5.5,0,TAU);c.arc(40,-148,5.5,0,TAU);c.fill()}else{arm(-1,-st);arm(1,st)}
    // backpack
    c.fillStyle=lg(c,-16,-114,16,-70,[[0,'#3a3a46'],[1,'#16161e']]);c.beginPath();c.roundRect(-17,-114,34,46,9);c.fill();c.fillStyle='#ff9a2a';c.fillRect(-13,-98,26,3);c.fillStyle='#55555e';c.beginPath();c.roundRect(-11,-90,22,16,4);c.fill();c.strokeStyle='#14161e';c.lineWidth=3;c.beginPath();c.moveTo(-14,-114);c.lineTo(-18,-120);c.moveTo(14,-114);c.lineTo(18,-120);c.stroke();
    // hood + head + backwards cap
    c.fillStyle='#b3101f';c.beginPath();c.ellipse(0,-120,16,7,0,0,TAU);c.fill();c.fillStyle='#e8b896';c.fillRect(-6,-130,12,10);
    c.fillStyle='#3a2414';c.beginPath();c.arc(0,-140,15,0,TAU);c.fill();c.fillStyle='#e8b896';c.beginPath();c.ellipse(-15,-139,3,5,0,0,TAU);c.ellipse(15,-139,3,5,0,0,TAU);c.fill();
    c.fillStyle='#14161e';c.beginPath();c.arc(0,-144,15.5,Math.PI*1.05,TAU*.98);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.ellipse(0,-136,14,5,0,0,Math.PI);c.fill();c.fillStyle='#fff';c.fillRect(-5,-147,10,5);
    c.restore()}
  // ---------- state ----------
  let pz,px,py,vy,lane,pLane,rollT,speed,objs,coins,pws,genZ,laneFree,state,crashT,t,dist,coinN,mult,pw,ex,ey,ez,ca,sa,F=560,camX,camY,shake,stumble,swipe,flash,lastAdd,keys;
  const reset=()=>{pz=0;px=0;py=0;vy=0;lane=1;pLane=1;rollT=0;speed=13;objs=[];coins=[];pws=[];genZ=40;laneFree=[0,0,0];state='run';crashT=0;t=0;dist=0;coinN=0;mult=1;pw={magnet:0,boots:0,x2:0};camX=0;camY=3.6;shake=0;stumble=0;swipe=null;flash=0;lastAdd=0;keys={};
    for(let i=0;i<14;i++)coins.push({x:LX[1],y:.9,z:12+i*2.2});while(genZ<pz+190)gen()};
  const D=()=>Math.min(1,pz/4000);
  const gen=()=>{const d=D(),L=36-d*10,z=genZ;const pick=()=>{const r=Math.random();return r<.3?'none':r<.55?'train':r<.67?'ramp':r<.8?'low':r<.92?'high':'moving'};
    let types=[pick(),pick(),pick()];for(let i=0;i<3;i++)if(laneFree[i]>z)types[i]='none';
    if(d<.15)types=types.map(k=>k=='moving'?'train':k);
    const block=k=>k=='train'||k=='moving';if(types.filter(block).length>=3)types[(Math.random()*3)|0]='ramp';if(types.filter(block).length==2&&Math.random()<.5){const i=types.findIndex(k=>!block(k));types[i]=Math.random()<.5?'ramp':'none'}
    types.forEach((k,i)=>{const x=LX[i];
      if(k=='train'||k=='ramp'){const z0=z+Math.random()*8,len=14+Math.random()*14;objs.push({k:'train',x,z0,z1:z0+len,h:TH,ramp:k=='ramp',v:(Math.random()*4)|0,vz:0});laneFree[i]=z0+len+5;
        if(k=='ramp')for(let j=0;j<8;j++){const cz=z0-RAMP+1+j*2.6;coins.push({x,y:(cz<z0?Math.max(0,(cz-(z0-RAMP))/RAMP)*TH:TH)+.9,z:cz})}}
      else if(k=='moving'){const z0=z+70+Math.random()*20,len=16;objs.push({k:'train',x,z0,z1:z0+len,h:TH,ramp:false,v:(Math.random()*4)|0,vz:-(7+d*8),mov:1});laneFree[i]=z+170}
      else if(k=='low'||k=='high'){const bz=z+6+Math.random()*20;objs.push({k,x,z0:bz});laneFree[i]=bz+3;if(k=='low')for(let j=-3;j<=3;j++)coins.push({x,y:.9+Math.cos(j/3*Math.PI/2)*1.9,z:bz+j*1.4})}
      else if(Math.random()<.5){const n=6+(Math.random()*6|0),z0=z+4+Math.random()*10;for(let j=0;j<n;j++)coins.push({x,y:.9,z:z0+j*2.2})}
      else if(Math.random()<.12){pws.push({x,y:1.2,z:z+12,k:['magnet','boots','x2'][(Math.random()*3)|0]})}});
    genZ+=L};
  const groundAt=(x,z)=>{let g=0;for(const o of objs){if(o.k!='train'||Math.abs(x-o.x)>1.25)continue;if(z>=o.z0&&z<=o.z1)g=Math.max(g,o.h);else if(o.ramp&&z>=o.z0-RAMP&&z<o.z0)g=Math.max(g,(z-(o.z0-RAMP))/RAMP*o.h)}return g};
  const crash=(why)=>{if(state!='run')return;state='crash';crashT=0;shake=14;flash=1;SFX.boom(.6);SFX.tone(160,.4,.25,'sawtooth',60);api.__why=why};
  const jump=()=>{if(state!='run')return;const g=groundAt(px,pz);if(py<=g+.05){vy=pw.boots>0?15.5:11.2;rollT=0;SFX.tone(420,.12,.12,'triangle',760)}};
  const roll=()=>{if(state!='run')return;rollT=.65;if(py>groundAt(px,pz)+.1)vy=-26;SFX.noise(.15,.12,1200,1,400)};
  const move=(d)=>{if(state!='run')return;const nl=clamp(lane+d,0,2);if(nl!=lane){pLane=lane;lane=nl;SFX.noise(.06,.08,2500,1,1200)}};
  reset();
  // ---------- projection ----------
  const toC=(x,y,z)=>{const dx=x-ex,dy=y-ey,dz=z-ez;return[dx,dy*ca+dz*sa,dz*ca-dy*sa]};
  const pr=(p)=>[W/2+F*p[0]/p[2],H/2-F*p[1]/p[2]];
  const clipNear=(pts)=>{const out=[],N=.3;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a[2]>=N,ib=b[2]>=N;if(ia)out.push(a);if(ia!=ib){const k=(N-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,N])}}return out};
  const poly=(c,w)=>{const p=clipNear(w.map(q=>toC(...q)));if(p.length<3)return false;c.beginPath();p.forEach((q,i)=>{const [x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();return true};
  const fog=(z)=>clamp((185-(z-pz))/50,0,1);
  const board=(c,img,x0,x1,y0,y1,z)=>{const a=toC(x0,y0,z),b=toC(x1,y1,z);if(a[2]<.4)return;const [sx0,sy0]=pr(a),[sx1,sy1]=pr(b);c.drawImage(img,sx0,sy1,sx1-sx0,sy0-sy1)};
  return{w:W,h:H,
    reset(){reset();SFX.resume()},
    step(dt){t+=dt;shake=Math.max(0,shake-dt*30);flash=Math.max(0,flash-dt*2);
      if(state=='crash'){crashT+=dt;if(crashT>1.4&&state!='over'){state='over';api.end((api.__why||'You crashed!')+' · '+Math.floor(dist)+' m · '+coinN+' coins')}return}
      if(state!='run')return;
      speed=Math.min(31,13+pz/170);const prevZ=pz;pz+=speed*dt;dist=pz;
      if(Math.floor(pz/2)>lastAdd){api.add((Math.floor(pz/2)-lastAdd)*mult);lastAdd=Math.floor(pz/2)}
      for(const k in pw)pw[k]=Math.max(0,pw[k]-dt);mult=pw.x2>0?2:1;stumble=Math.max(0,stumble-dt);
      // lateral
      const tx=LX[lane];const prevX=px;px+=clamp(tx-px,-dt*17,dt*17);
      // vertical
      vy-=34*dt;py+=vy*dt;rollT=Math.max(0,rollT-dt);const g=groundAt(px,pz);if(py<=g){py=g;if(vy<0)vy=0}
      // moving trains
      for(const o of objs)if(o.vz){o.z0+=o.vz*dt;o.z1+=o.vz*dt}
      // collisions with trains
      for(const o of objs){if(o.k!='train')continue;const inLane=Math.abs(px-o.x)<1.15;
        const f0=o.z0-o.vz*dt;if(inLane&&!o.ramp&&prevZ+.35<=f0&&pz+.35>o.z0&&py<o.h-.45){crash(o.mov?'Hit by a train!':'You ran into a train!');return}
        if(pz>o.z0+.3&&pz<o.z1&&py<o.h-.35&&Math.abs(px-o.x)<1.6){const side=Math.sign(LX[pLane]-o.x)||Math.sign(prevX-o.x)||1;px=o.x+side*1.6;lane=pLane==lane?clamp(lane+side,0,2):pLane;shake=6;SFX.tone(200,.15,.15,'square',100);if(stumble>0){crash('You tripped into a train!');return}stumble=4;flash=.4;speed*=.85}}
      for(const o of objs){if(o.k=='train')continue;if(Math.abs(px-o.x)>1.1)continue;if(prevZ+.3<=o.z0&&pz+.3>o.z0){if(o.k=='low'&&py<.85){crash('You hit a barrier!');return}if(o.k=='high'&&rollT<=0&&py<2.9){crash('Roll under the high barriers!');return}}}
      // coins + powerups
      const mag=pw.magnet>0;for(const cn of coins){const dz=cn.z-pz;if(dz<-2||dz>(mag?14:2))continue;if(mag&&dz<14){cn.x+=(px-cn.x)*Math.min(1,dt*9);cn.y+=(py+.9-cn.y)*Math.min(1,dt*9);cn.z+=(pz+.3-cn.z)*Math.min(1,dt*6)}
        if(Math.abs(cn.x-px)<.9&&Math.abs(cn.y-(py+.9))<1.3&&Math.abs(cn.z-pz)<.9){cn.got=1;coinN++;api.add(10*mult);SFX.tone(1320+(coinN%5)*80,.05,.06,'square',1760)}}
      for(const p of pws)if(Math.abs(p.x-px)<1&&Math.abs(p.z-pz)<1&&Math.abs(p.y-(py+.9))<1.5){p.got=1;pw[p.k]=p.k=='x2'?15:10;SFX.tone(660,.25,.15,'triangle',1320)}
      coins=coins.filter(c=>!c.got&&c.z>pz-6);pws=pws.filter(p=>!p.got&&p.z>pz-6);objs=objs.filter(o=>(o.z1??o.z0)>pz-12);
      while(genZ<pz+190)gen()},
    key(k,down){keys[k]=down;if(!down)return;SFX.resume();if(k=='ArrowLeft'||k=='KeyA')move(-1);else if(k=='ArrowRight'||k=='KeyD')move(1);else if(k=='ArrowUp'||k=='KeyW'||k=='Space')jump();else if(k=='ArrowDown'||k=='KeyS')roll();else if(k=='KeyM')SFX.toggle()},
    ptr(type,x,y){if(type=='down'){SFX.resume();swipe={x,y,done:false};return}if(!swipe)return;const dx=x-swipe.x,dy=y-swipe.y;
      if(type=='move'&&!swipe.done&&Math.hypot(dx,dy)>28){swipe.done=true;if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);else if(dy<0)jump();else roll()}
      if(type=='up'){if(!swipe.done)jump();swipe=null}},
    draw(c,dt){camX+=(px*.65-camX)*Math.min(1,dt*8);camY+=(3.5+py*.8-camY)*Math.min(1,dt*6);ex=camX;ey=camY;ez=pz-6.4;const pit=.2;ca=Math.cos(pit);sa=Math.sin(pit);
      c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
      const hz=H/2-F*Math.tan(pit);c.drawImage(SKY,-camX*4-20,hz-H*.47+10,W+40,H);
      c.globalCompositeOperation='lighter';c.drawImage(GSUN,W/2-120-camX*4,hz-150,240,240);c.globalCompositeOperation='source-over';
      // ground
      c.fillStyle=lg(c,0,hz,0,H,[[0,'#6a4a50'],[.15,'#5a4a48'],[1,'#3a302c']]);c.fillRect(0,hz,W,H-hz);
      const Z0=pz-6,Z1=pz+190;
      for(const lx of LX){if(poly(c,[[lx-1.35,0,Z0],[lx+1.35,0,Z0],[lx+1.35,0,Z1],[lx-1.35,0,Z1]])){c.fillStyle='#6a5e58';c.fill()}}
      // sleepers
      c.fillStyle='#4a3020';const s0=Math.ceil(Z0/1.4)*1.4;for(let z=s0;z<pz+55;z+=1.4)for(const lx of LX){if(poly(c,[[lx-1.15,.02,z],[lx+1.15,.02,z],[lx+1.15,.02,z+.45],[lx-1.15,.02,z+.45]]))c.fill()}
      for(const lx of LX)for(const o of[-.72,.72]){if(poly(c,[[lx+o-.06,.12,Z0],[lx+o+.06,.12,Z0],[lx+o+.06,.12,Z1],[lx+o-.06,.12,Z1]])){c.fillStyle='#c8ccd8';c.fill()}}
      // side walls with murals + buildings
      const sg=12,w0=Math.floor(Z0/sg)*sg;const objsD=[];
      for(let z=w0;z<Z1;z+=sg){const k=Math.abs(Math.floor(z/sg))%5;for(const sd of[-1,1]){const x=sd*4.5;objsD.push({z,draw:()=>{if(poly(c,[[x,0,z],[x,0,z+sg],[x,2.6,z+sg],[x,2.6,z]])){c.fillStyle=['#8a3a5a','#3a6a8a','#c8643a','#5a3a8a','#3a8a6a'][(k+(sd>0?2:0))%5];c.fill();c.globalAlpha=.25;c.fillStyle='#000';c.fill();c.globalAlpha=1}
        if(poly(c,[[x,2.6,z],[x,2.6,z+sg],[x+sd*.3,2.7,z+sg],[x+sd*.3,2.7,z]])){c.fillStyle='#c8c0b8';c.fill()}
        if(k%2==0&&poly(c,[[x-sd*.01,.5,z+2],[x-sd*.01,.5,z+8],[x-sd*.01,2.2,z+8],[x-sd*.01,2.2,z+2]])){c.fillStyle=['#ffd23a','#ff4a6a','#5ad4ff'][(k/2)%3|0];c.globalAlpha=.75;c.fill();c.globalAlpha=1}}})}}
      const bs=16,b0=Math.floor(Z0/bs)*bs;for(let z=b0;z<Z1;z+=bs)for(const sd of[-1,1]){const hsh=Math.abs(Math.sin(z*12.9898+sd*78.233)*43758.5453)%1,bh=8+hsh*16,bx0=sd>0?6.5:-6.5-9,bx1=bx0+9,v=(hsh*4)|0;
        objsD.push({z:z+.5,far:1,draw:()=>{const a=fog(z);c.globalAlpha=a;const sx=sd>0?bx0:bx1;if(poly(c,[[sx,0,z],[sx,0,z+bs-2],[sx,bh,z+bs-2],[sx,bh,z]])){c.fillStyle=['#2a2040','#3a2030','#1e2840','#2e2436'][v];c.fill()}board(c,BLD[v],bx0,bx1,0,bh,z);c.globalAlpha=1}})}
      // shadows of trains on ground
      for(const o of objs)if(o.k=='train'){if(poly(c,[[o.x+1.2,.01,o.z0],[o.x+2.4,.01,o.z0+.8],[o.x+2.4,.01,o.z1+.8],[o.x+1.2,.01,o.z1]])){c.fillStyle='rgba(0,0,0,.28)';c.fill()}}
      // objects
      for(const o of objs){const key=o.k=='train'&&o.z0<pz&&o.z1>pz?pz+.02:o.z0;objsD.push({z:key,draw:()=>{const a=fog(o.z0);c.globalAlpha=a;
        if(o.k=='train'){const [ca_,cb]=TCOL[o.v],x0=o.x-1.25,x1=o.x+1.25;
          const sx=ex<x0?x0:ex>x1?x1:null;if(sx!=null&&poly(c,[[sx,0,o.z0],[sx,0,o.z1],[sx,o.h,o.z1],[sx,o.h,o.z0]])){c.fillStyle=cb;c.fill();
            for(let wz=o.z0+1.2;wz<o.z1-1.5;wz+=2.6){if(poly(c,[[sx,1.5,wz],[sx,1.5,wz+1.7],[sx,2.4,wz+1.7],[sx,2.4,wz]])){c.fillStyle='rgba(150,200,240,.75)';c.fill()}}
            if(poly(c,[[sx,.9,o.z0],[sx,.9,o.z1],[sx,1.15,o.z1],[sx,1.15,o.z0]])){c.fillStyle='rgba(255,255,255,.8)';c.fill()}}
          if(poly(c,[[x0,o.h,o.z0],[x1,o.h,o.z0],[x1,o.h,o.z1],[x0,o.h,o.z1]])){c.fillStyle='#7a7e8a';c.fill();for(let kz=o.z0+3;kz<o.z1-2;kz+=6)if(poly(c,[[o.x-.6,o.h+.25,kz],[o.x+.6,o.h+.25,kz],[o.x+.6,o.h+.25,kz+2],[o.x-.6,o.h+.25,kz+2]])){c.fillStyle='#5a5e6a';c.fill()}}
          if(o.z0>ez+.5){board(c,TFRONT[o.v],x0,x1,0,o.h,o.z0);if(o.mov){const p=toC(o.x,.8,o.z0);if(p[2]>1){const [hx,hy]=pr(p),r=F*1.6/p[2];c.globalCompositeOperation='lighter';c.drawImage(GW,hx-r*2,hy-r,r*4,r*2);c.globalCompositeOperation='source-over'}}}
          if(o.ramp){const rz=o.z0-RAMP;for(const sxx of[x0,x1]){if((sxx==x0&&ex<x0)||(sxx==x1&&ex>x1)){if(poly(c,[[sxx,0,rz],[sxx,0,o.z0],[sxx,o.h,o.z0]])){c.fillStyle='#4a4e5a';c.fill()}}}
            if(poly(c,[[x0,0,rz],[x1,0,rz],[x1,o.h,o.z0],[x0,o.h,o.z0]])){c.fillStyle=lg(c,0,0,0,H,[[0,'#c8a040'],[1,'#8a6a20']]);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.5;for(let k=1;k<7;k++){const zz=rz+k,yy=k/RAMP*o.h,a=pr(toC(x0,yy,zz)),b=pr(toC(x1,yy,zz));if(toC(x0,yy,zz)[2]>.4){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}}}}}
        else if(o.k=='low')board(c,BLOW,o.x-1.2,o.x+1.2,0,1.05,o.z0);else board(c,BHIGH,o.x-1.25,o.x+1.25,0,2.9,o.z0);
        c.globalAlpha=1}})}
      for(const cn of coins){if(cn.z>pz+120)continue;objsD.push({z:cn.z,draw:()=>{const p=toC(cn.x,cn.y,cn.z);if(p[2]<.5)return;const [sx,sy]=pr(p),r=F*.42/p[2],sw=Math.abs(Math.cos(t*5+cn.z*.3));c.globalAlpha=fog(cn.z);c.drawImage(COIN,sx-r*sw,sy-r,r*2*sw,r*2);c.globalAlpha=1}})}
      for(const p of pws)objsD.push({z:p.z,draw:()=>{const q=toC(p.x,p.y+Math.sin(t*4)*.2,p.z);if(q[2]<.5)return;const [sx,sy]=pr(q),r=F*.6/q[2];c.globalCompositeOperation='lighter';c.drawImage(GW,sx-r*2,sy-r*2,r*4,r*4);c.globalCompositeOperation='source-over';c.drawImage(PWS[p.k],sx-r,sy-r,r*2,r*2)}});
      // runner
      objsD.push({z:pz,draw:()=>{const g=groundAt(px,pz),sp=toC(px,g+.02,pz);if(sp[2]>.3){const [sx,sy]=pr(sp),r=F*.7/sp[2];c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(sx,sy,r,r*.3,0,0,TAU);c.fill()}
        const p=toC(px,py,pz);if(p[2]<.3)return;const [sx,sy]=pr(p),s=F*1.75/150/p[2];const air=py>g+.15;if(stumble>0&&Math.floor(t*12)%2)c.globalAlpha=.6;drawRunner(c,sx,sy,s,rollT>0?t*14:pz*.55,rollT>0?'roll':air?'air':'run',(LX[lane]-px)*-.5);c.globalAlpha=1;
        if(pw.magnet>0||pw.boots>0){c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.drawImage(GW,sx-60,sy-170*s-40,120,120);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}});
      objsD.sort((a,b)=>b.z-a.z);for(const o of objsD)if(o.far)o.draw();for(const o of objsD)if(!o.far)o.draw();
      // haze + speed lines
      c.fillStyle=lg(c,0,hz-20,0,hz+60,[[0,'rgba(255,170,120,0)'],[.4,'rgba(255,170,120,.28)'],[1,'rgba(255,170,120,0)']]);c.fillRect(0,hz-20,W,80);
      if(speed>20){c.strokeStyle=`rgba(255,255,255,${(speed-20)/40})`;c.lineWidth=2;for(let i=0;i<8;i++){const a=i/8*TAU+t,r0=220+((t*900+i*97)%200);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,hz+60+Math.sin(a)*r0*.6);c.lineTo(W/2+Math.cos(a)*(r0+60),hz+60+Math.sin(a)*(r0+60)*.6);c.stroke()}}
      c.restore();
      c.fillStyle=rg(c,W/2,H/2,H*.4,W*.7,[[0,'rgba(0,0,0,0)'],[1,'rgba(10,0,10,.45)']]);c.fillRect(0,0,W,H);
      if(flash){c.fillStyle=`rgba(255,60,60,${flash*.4})`;c.fillRect(0,0,W,H)}
      // HUD
      c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(12,12,190,50,12);c.fill();c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.textAlign='left';c.fillText(Math.floor(dist)+' m',24,45);
      c.drawImage(COIN,120,22,28,28);c.font='18px "Russo One",sans-serif';c.fillText(coinN,152,44);
      let ix=W-20;for(const k of['x2','boots','magnet'])if(pw[k]>0){c.drawImage(PWS[k],ix-40,16,40,40);c.fillStyle='#fff';c.fillRect(ix-40,60,40*pw[k]/(k=='x2'?15:10),4);ix-=50}
      if(t<4&&state=='run'){c.globalAlpha=Math.min(1,4-t);c.textAlign='center';c.font='16px Outfit,sans-serif';const tip=matchMedia('(pointer:coarse)').matches?'Swipe ← → to change lane · swipe ↑ (or tap) to jump · swipe ↓ to roll':'← → change lane · ↑ / Space jump · ↓ roll';const w=c.measureText(tip).width+30;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.roundRect(W/2-w/2,H-54,w,34,10);c.fill();c.fillStyle='#fff';c.fillText(tip,W/2,H-31);c.globalAlpha=1}
      if(state!='run'){c.fillStyle=`rgba(120,0,10,${Math.min(.5,crashT*.6)})`;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='40px "Russo One",sans-serif';c.fillText('CRASH!',W/2,H*.4)}
    }};
}
CRIMZO.add({id:'metro',isNew:true,ctl:{pc:[['← →','Change lane'],['↑ / Space','Jump'],['↓','Roll']],touch:[['Swipe ← →','Change lane'],['Swipe ↑ or tap','Jump'],['Swipe ↓','Roll']]},
  name:'Metro Dash',cat:'Action',make:metro,blurb:'Sprint through a sunset train yard! Dodge trains, jump barriers, roll under signs, run along train roofs and grab every coin.',
  how:'Your runner sprints by himself and gets faster and faster. Press ← / → (or swipe) to change lanes, ↑ or Space (or swipe up / tap) to jump and ↓ (or swipe down) to roll. Jump over the red and white barriers, roll under the yellow signs and use the ramps to run along the top of the trains. Trains with bright headlights are coming towards you! Bumping the side of a train makes you stumble, and a second bump in a row ends the run. Power-ups: U magnet pulls in coins, ⇧ boots give super jumps and ×2 doubles your points.',score:'Score',
  art:()=>frame('metro',`<rect width="320" height="200" fill="#a83a6a"/><rect y="90" width="320" height="110" fill="#5a4a48"/><path d="M100 90h40l-40 110H20zM180 90h40l80 110h-80z" fill="#6a5e58"/><rect x="40" y="70" width="60" height="70" rx="12" fill="#e11d2e"/><rect x="48" y="80" width="44" height="24" rx="4" fill="#9ad0ff"/><rect x="220" y="80" width="50" height="58" rx="10" fill="#2a6ad8"/>
    <g transform="translate(160 180)"><rect x="-12" y="-46" width="24" height="30" rx="7" fill="#e11d2e"/><rect x="-9" y="-44" width="18" height="22" rx="4" fill="#2a2a30"/><circle cy="-54" r="8" fill="#14161e"/><path d="M-6-16l-2 16M6-16l3 14" stroke="#2a3a6a" stroke-width="7"/></g><circle cx="160" cy="110" r="6" fill="#ffcf2a"/><circle cx="160" cy="96" r="5" fill="#ffcf2a"/>`,'#a83a6a','#2a1650')});
