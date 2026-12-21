// Plane Pilot: a first-person airliner landing simulator.
// Fly the approach, lower flaps and gear, follow the PAPI lights and touch down gently on the runway.
function plane(api){
  const W=800,H=450,CY=160,F=540,PY=318,G=9.81,AIM=320,WD=45,KT=1.944,FT=3.281,GS=3*Math.PI/180;
  const VS=[62,57,53,49];  // stall speed (m/s) for flaps 0..3
  const CALLS=[500,100,50,40,30,20,10];
  const LV=[
    {name:'Sunny day',sky:[[40,120,215],[190,226,255]],haze:[196,222,240],light:1,wind:0,turb:0,x:0,h:0,L:2800,fog:[2500,17000],sun:[.5,.32,1]},
    {name:'Golden sunset',sky:[[52,54,128],[255,170,100]],haze:[250,190,150],light:.8,wind:2.5,turb:.15,x:110,h:-.03,L:2600,fog:[2000,15000],sun:[.35,.06,1],sunCol:'#ffb35c'},
    {name:'Night landing',night:1,sky:[[2,5,14],[22,32,60]],haze:[18,24,44],light:.16,wind:-3.5,turb:.25,x:-170,h:.04,L:2600,fog:[1500,9000],moon:[-.4,.35,1]},
    {name:'Rain and fog',rain:1,sky:[[104,112,124],[170,178,186]],haze:[168,176,184],light:.7,wind:5,turb:.45,x:220,h:-.05,L:2400,fog:[250,2900]},
    {name:'Thunderstorm',night:1,rain:2,storm:1,sky:[[6,8,14],[30,34,46]],haze:[30,34,46],light:.14,wind:-7,turb:.7,x:-260,h:.06,L:2200,fog:[600,5200]}];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],rgb=a=>`rgb(${a[0]|0},${a[1]|0},${a[2]|0})`,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;

  // ---------- static scenery ----------
  const FC=[[92,138,60],[112,150,68],[136,148,78],[168,158,92],[118,108,70],[80,118,56],[148,168,88],[100,128,64]];
  const fields=[];for(let i=-8;i<8;i++)for(let j=-16;j<13;j++){const x0=i*500,z0=j*500;
    if(R()<.5){fields.push({x0,z0,x1:x0+502,z1:z0+502,c:FC[(R()*FC.length)|0]})}
    else{const sx=x0+150+R()*200;fields.push({x0,z0,x1:sx+2,z1:z0+502,c:FC[(R()*FC.length)|0]},{x0:sx,z0,x1:x0+502,z1:z0+502,c:FC[(R()*FC.length)|0]})}}
  const trees=[],houses=[],city=[];
  for(let i=0;i<320;i++){const x=(R()-.5)*5000,z=-2800+R()*7600;if(Math.abs(x)<300)continue;trees.push({x,z,h:9+R()*10,c:[38+R()*20,72+R()*30,34+R()*14]})}
  for(let i=0;i<70;i++){const x=(R()<.5?-1:1)*(420+R()*2200),z=-4000+R()*3600,w=8+R()*10,d=8+R()*12;houses.push({x0:x,x1:x+w,z0:z,z1:z+d,y0:0,y1:5+R()*5,c:[[200,190,175],[180,170,160],[215,205,190],[170,150,140]][(R()*4)|0],win:1})}
  for(let i=0;i<70;i++){const x=(R()-.5)*7000,z=3600+R()*3000,w=40+R()*70,h=25+R()*110;if(Math.abs(x)<200)continue;city.push({x0:x,x1:x+w,z0:z,z1:z+w*.8,y0:0,y1:h,c:[[150,155,165],[120,130,145],[170,170,175],[110,120,130]][(R()*4)|0],win:2})}
  const airport=[{x0:200,x1:240,z0:850,z1:1250,y0:0,y1:18,c:[205,205,210],win:1},{x0:175,x1:185,z0:700,z1:710,y0:0,y1:38,c:[225,225,225]},{x0:171,x1:189,z0:696,z1:714,y0:38,y1:45,c:[70,100,120]},{x0:-270,x1:-200,z0:600,z1:690,y0:0,y1:16,c:[175,168,160]},{x0:-270,x1:-200,z0:740,z1:830,y0:0,y1:16,c:[165,160,155]}];
  const OBJS=[...houses,...city,...airport,...trees.map(tr=>({tr,x0:tr.x,x1:tr.x,z0:tr.z,z1:tr.z}))];
  const stars=[...Array(150)].map(()=>{const a=R()*Math.PI*2,e=.04+R()*1.2;return[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e),.4+R()*1.1]});
  const clouds=[...Array(26)].map(()=>({x:(R()-.5)*14000,y:700+R()*900,z:-6000+R()*16000,s:300+R()*500}));
  const drops=[...Array(110)].map(()=>({a:R()*Math.PI*2,r:R()*420,l:4+R()*10,s:.5+R()}));
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const GLOW={},CORE={white:'#fff9e8',green:'#7dffa0',red:'#ff4a3d',amber:'#ffc35a'};
  for(const k in CORE)GLOW[k]=mk(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,CORE[k]);g.addColorStop(.25,CORE[k]+'99');g.addColorStop(1,CORE[k]+'00');c.fillStyle=g;c.fillRect(0,0,64,64)});
  const CLOUD=mk(128,64,(c)=>{for(let i=0;i<14;i++){const x=24+R()*80,y=26+R()*16,r=12+R()*16,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});

  // cockpit frame, drawn once
  const COCK=mk(W*2,H*2,(k)=>{k.scale(2,2);
    const fr=k.createLinearGradient(0,0,0,PY);fr.addColorStop(0,'#2b2e35');fr.addColorStop(1,'#16181d');k.fillStyle=fr;
    k.beginPath();k.moveTo(0,0);k.lineTo(W,0);k.lineTo(W,26);k.quadraticCurveTo(W/2,6,0,26);k.fill();
    k.beginPath();k.moveTo(0,0);k.lineTo(78,0);k.lineTo(30,PY);k.lineTo(0,PY);k.fill();k.beginPath();k.moveTo(W,0);k.lineTo(W-78,0);k.lineTo(W-30,PY);k.lineTo(W,PY);k.fill();
    k.strokeStyle='rgba(255,255,255,.07)';k.lineWidth=2;k.beginPath();k.moveTo(78,0);k.lineTo(30,PY);k.moveTo(W-78,0);k.lineTo(W-30,PY);k.stroke();
    const gs=k.createLinearGradient(0,PY-30,0,PY+16);gs.addColorStop(0,'#24262c');gs.addColorStop(1,'#0e0f12');k.fillStyle=gs;k.beginPath();k.moveTo(0,PY-4);k.quadraticCurveTo(W/2,PY-36,W,PY-4);k.lineTo(W,H);k.lineTo(0,H);k.fill();
    const pn=k.createLinearGradient(0,PY+8,0,H);pn.addColorStop(0,'#3a3d44');pn.addColorStop(1,'#23252a');k.fillStyle=pn;k.beginPath();k.roundRect(4,PY+10,W-8,H-PY-12,10);k.fill();
    k.fillStyle='rgba(0,0,0,.45)';for(const [x,y,w,h] of [[124,330,198,118],[472,330,198,118],[10,332,110,114],[324,332,146,116],[672,332,120,116]]){k.beginPath();k.roundRect(x,y,w,h,8);k.fill()}
    k.fillStyle='#55585f';for(const [x,y] of [[12,PY+14],[W-14,PY+14],[12,H-8],[W-14,H-8]]){k.beginPath();k.arc(x,y,2.2,0,7);k.fill()}});

  // ---------- state ----------
  let lvl=0,lv=LV[0],P=null,phase='fly',t=0,T=0,keys={},stick={x:0,y:0,on:false,ox:0,oy:0},btn=null,td,report,crashMsg,msg=null,callNext=0,shake=0,flash=0,boltT=5,aud=null,muted=store.get('mute',false),lastStep=0,ended=false,stallT=0;
  const level=n=>{if(n<LV.length)return LV[n];const k=n-LV.length,b=LV[3+(k%2)];return{...b,wind:b.wind*(1+.25*(k+1)),turb:Math.min(1.2,b.turb+.1*(k+1)),x:b.x*(k%2?-1:1)}};
  const spawn=()=>{lv=level(lvl);const D=3800+(lvl>1?400:0),v=75,a=10*(VS[0]/v)**2*Math.PI/180;
    P={x:lv.x,y:(D+AIM)*Math.tan(GS),z:-D,v,hdg:lv.h,pitch:a-GS,bank:0,pr:0,gam:-GS,vy:0,thr:.37,flap:0,gear:false,gearT:0,tbP:0,tbR:0};
    phase='fly';t=0;callNext=0;td=null;report=null;
    msg={text:'LANDING '+(lvl+1)+'  ·  '+lv.name.toUpperCase(),sub:lvl==0?'Lower the flaps (F) and the landing gear (G), then fly onto the runway':lv.wind?'Crosswind '+Math.abs(Math.round(lv.wind*KT))+' kt from the '+(lv.wind>0?'left':'right'):'',t:4.5,col:'#fff'}};
  const say=(text,col='#fff',dur=1.6,sub='')=>{msg={text,sub,t:dur,col}};
  const crash=m=>{if(phase=='crash')return;phase='crash';t=0;crashMsg=m;shake=1.2;aud?.boom()};

  // ---------- sound ----------
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.6;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ef=A.createBiquadFilter(),eg=A.createGain();ef.type='lowpass';ef.frequency.value=400;eg.gain.value=0;ef.connect(eg).connect(M);
    const o1=A.createOscillator(),o2=A.createOscillator();o1.type=o2.type='sawtooth';o1.frequency.value=70;o2.frequency.value=105;o1.connect(ef);o2.connect(ef);o1.start();o2.start();
    const wo=A.createOscillator(),wg=A.createGain();wo.frequency.value=1800;wg.gain.value=0;wo.connect(wg).connect(M);wo.start();
    const ns=A.createBufferSource(),nf=A.createBiquadFilter(),ng=A.createGain();ns.buffer=nb;ns.loop=true;nf.type='bandpass';nf.Q.value=.5;ng.gain.value=0;ns.connect(nf).connect(ng).connect(M);ns.start();
    const burst=(f,q,dur,vol,type='bandpass')=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.05)};
    const beep=(f,dur,vol,type='sine')=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(t0);o.stop(t0+dur+.02)};
    return{A,M,beep,
      update(thr,v,rain,on){const t0=A.currentTime,e=on?1:0,f=55+thr*45;eg.gain.setTargetAtTime(e*(.05+thr*.12),t0,.15);ef.frequency.setTargetAtTime(250+thr*900,t0,.2);o1.frequency.setTargetAtTime(f,t0,.3);o2.frequency.setTargetAtTime(f*1.505,t0,.3);
        wo.frequency.setTargetAtTime(1400+thr*1700,t0,.3);wg.gain.setTargetAtTime(e*(.004+thr*.01),t0,.3);ng.gain.setTargetAtTime(e*(Math.min(.2,v/80*.14)+rain*.08),t0,.3);nf.frequency.setTargetAtTime(350+v*6+rain*900,t0,.3)},
      screech:()=>{burst(2600,2,.5,.35);burst(900,1,.25,.3)},boom:()=>{burst(120,.7,2.2,1.2,'lowpass');burst(500,.6,1.2,.6)},clunk:()=>{burst(180,2,.15,.5);beep(90,.12,.3,'square')},
      thunder:()=>{setTimeout(()=>{try{burst(80,.5,3,1.3,'lowpass')}catch(e){}},600+Math.random()*900)},stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  const setMute=m=>{muted=m;store.set('mute',m);if(aud)aud.M.gain.value=m?0:.6};

  // ---------- 3D helpers ----------
  let ex,ey,ez,ch,sh,cp,sp,fog0,fog1,haze,night,C;
  const cam=(x,y,z)=>{const dx=x-ex,dy=y-ey,dz=z-ez,X=dx*ch-dz*sh,Z1=dx*sh+dz*ch;return[X,dy*cp-Z1*sp,dy*sp+Z1*cp]};
  const fogT=d=>Math.min(1,Math.max(0,(d-fog0)/(fog1-fog0)));
  const col=(c0,d,lit=1)=>rgb(mix(mul(c0,lv.light*lit),haze,fogT(d)));
  const clip=q=>{const o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ai=a[2]>1,bi=b[2]>1;if(ai)o.push(a);if(ai!=bi){const k=(1-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,1])}}return o.length>2?o:null};
  const poly=(pts,fill)=>{const q=pts.map(p=>cam(p[0],p[1],p[2]));if(q.every(r=>r[2]<=1))return;const cl=clip(q);if(!cl)return;C.beginPath();cl.forEach((r,i)=>{const sx=F*r[0]/r[2],sy=-F*r[1]/r[2];i?C.lineTo(sx,sy):C.moveTo(sx,sy)});C.closePath();C.fillStyle=fill;C.fill()};
  const quad=(x0,z0,x1,z1,c0,lit,y=0)=>{const d=Math.hypot((x0+x1)/2-ex,(z0+z1)/2-ez)-Math.max(x1-x0,z1-z0)/2;if(d>fog1+400)return;poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col(c0,Math.max(0,d),lit))};
  const light=(x,y,z,k,sz,glow)=>{const r=cam(x,y,z),d=r[2];if(d<2)return;const lim=fog1*1.8;if(d>lim)return;const sx=F*r[0]/d,sy=-F*r[1]/d;if(sx<-700||sx>700||sy<-500||sy>500)return;
    const fa=1-Math.min(1,Math.max(0,(d-fog0*1.6)/(lim-fog0*1.6))),rad=Math.max(.6,sz*F/d);
    if(glow){const Rg=Math.min(22,rad*(night?3.2:2.5)+(night?2:1));C.globalAlpha=fa*(night?.6:.45)*Math.min(1,glow)*Math.min(1,.25+sz*F/d*1.2);C.drawImage(GLOW[k],sx-Rg,sy-Rg,Rg*2,Rg*2)}
    C.globalAlpha=fa;C.fillStyle=CORE[k];C.beginPath();C.arc(sx,sy,rad,0,7);C.fill();C.globalAlpha=1};
  const box=b=>{const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,d=Math.hypot(cx-ex,cz-ez);if(d>fog1+500)return;
    const f=(c0,k)=>col(c0,d,k);
    if(ex<b.x0)poly([[b.x0,b.y0,b.z0],[b.x0,b.y1,b.z0],[b.x0,b.y1,b.z1],[b.x0,b.y0,b.z1]],f(b.c,.72));
    if(ex>b.x1)poly([[b.x1,b.y0,b.z0],[b.x1,b.y1,b.z0],[b.x1,b.y1,b.z1],[b.x1,b.y0,b.z1]],f(b.c,.72));
    if(ez<b.z0)poly([[b.x0,b.y0,b.z0],[b.x1,b.y0,b.z0],[b.x1,b.y1,b.z0],[b.x0,b.y1,b.z0]],f(b.c,.9));
    if(ez>b.z1)poly([[b.x0,b.y0,b.z1],[b.x1,b.y0,b.z1],[b.x1,b.y1,b.z1],[b.x0,b.y1,b.z1]],f(b.c,.9));
    if(ey>b.y1)poly([[b.x0,b.y1,b.z0],[b.x1,b.y1,b.z0],[b.x1,b.y1,b.z1],[b.x0,b.y1,b.z1]],f(b.c,1.08));
    if(night&&b.win&&ez<b.z0){const n=b.win==2?6:2,rows=b.win==2?Math.min(10,b.y1/10|0):1;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){if(((i*7+j*3+(b.x0|0))%5+5)%5<2)continue;
      light(b.x0+(b.x1-b.x0)*(i+.5)/n,b.win==2?6+j*10:2.5,b.z0-.3,'amber',b.win==2?.9:.4,.15)}}};
  const tree=tr=>{const r=cam(tr.x,0,tr.z),d=r[2];if(d<4||d>fog1)return;const sx=F*r[0]/d,sy=-F*r[1]/d;if(sx<-650||sx>650)return;const top=cam(tr.x,tr.h,tr.z),ty=-F*top[1]/top[2],w=tr.h*.32*F/d,hh=sy-ty;
    C.fillStyle=col([70,50,35],d);C.fillRect(sx-w*.12,sy-hh*.35,w*.24,hh*.35);C.fillStyle=col(tr.c,d);C.beginPath();C.ellipse(sx,ty+hh*.4,w,Math.max(.5,Math.abs(hh)*.45),0,0,7);C.fill()};

  // ---------- touchdown / scoring ----------
  const touchdown=()=>{const sink=-P.vy,on=Math.abs(P.x)<WD/2&&P.z>0&&P.z<lv.L;P.y=0;
    if(P.gearT<1)return crash('Belly landing! The landing gear was up');
    if(!on)return crash(P.z<0?'You landed short of the runway':'You missed the runway');
    if(sink>4.6)return crash('Too hard! You hit the runway too fast');
    if(Math.abs(P.bank)>.22)return crash('A wing hit the ground');
    if(P.pitch<-.05)return crash('The nose wheel hit first');
    td={sink,x:P.x,z:P.z};phase='roll';t=0;shake=.15+sink*.07;aud?.screech();
    say(sink<1.2?'BUTTER!':sink<2.2?'NICE TOUCHDOWN':sink<3.3?'FIRM TOUCHDOWN':'HARD TOUCHDOWN',sink<2.2?'#6cff9a':sink<3.3?'#ffc857':'#ff6b5b',2.5,'Power to idle (S). The brakes come on by themselves')};
  const finish=()=>{const s=td.sink,r=s<1.2?['Butter landing',120]:s<2.2?['Smooth landing',70]:s<3.3?['Firm landing',30]:['Hard landing',0],
      cl=Math.max(0,Math.round(60-Math.abs(td.x)*6)),tz=td.z>=150&&td.z<=900?50:0,lb=25*lvl,tot=100+r[1]+cl+tz+lb;
    report={lines:[['Safe landing',100],[r[0]+' ('+Math.round(s*196.85)+' ft/min)',r[1]],['On the centre line ('+Math.abs(td.x).toFixed(1)+' m off)',cl],[tz?'Landed in the touchdown zone':(td.z<150?'Touched down too early':'Touched down too late'),tz],['Level bonus',lb]],tot};
    api.add(tot);phase='report';t=0;msg=null;aud?.beep(660,.15,.15);setTimeout(()=>aud?.beep(990,.25,.15),150)};
  const next=()=>{lvl++;spawn()};

  // ---------- instruments ----------
  const BTN=[{id:'up',x:14,y:376,w:49,h:66,l:'+'},{id:'down',x:67,y:376,w:49,h:66,l:'−'},{id:'gear',x:328,y:336,w:138,h:52},{id:'flaps',x:328,y:392,w:138,h:52},{id:'brake',x:676,y:336,w:112,h:108}];
  const pfd=(c)=>{const x0=128,y0=334,w=190,h=110;c.save();c.beginPath();c.roundRect(x0,y0,w,h,6);c.clip();
    const k=3.2,cx=x0+w/2,cy=y0+h/2;c.save();c.translate(cx,cy);c.rotate(-P.bank);const off=P.pitch*180/Math.PI*k;
    c.fillStyle='#2f78d8';c.fillRect(-200,off-300,400,300);c.fillStyle='#8a5a2b';c.fillRect(-200,off,400,300);c.fillStyle='#fff';c.fillRect(-200,off-1,400,2);
    c.font='9px Outfit,sans-serif';c.textAlign='center';for(let dg=-20;dg<=20;dg+=5){if(!dg)continue;const y=off-dg*k,l=dg%10?10:22;c.fillRect(-l,y-.5,l*2,1);if(!(dg%10)){c.fillText(Math.abs(dg),-l-9,y+3);c.fillText(Math.abs(dg),l+9,y+3)}}
    c.restore();c.strokeStyle='#ffd21f';c.lineWidth=3;c.beginPath();c.moveTo(cx-44,cy);c.lineTo(cx-16,cy);c.lineTo(cx-16,cy+6);c.moveTo(cx+44,cy);c.lineTo(cx+16,cy);c.lineTo(cx+16,cy+6);c.stroke();c.fillStyle='#ffd21f';c.fillRect(cx-2,cy-2,4,4);
    const kt=P.v*KT,vs=VS[P.flap]*KT,lo=vs*1.2,hi=vs*1.45,low=kt<vs*1.05;
    c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x0,y0,40,h);c.fillRect(x0+w-46,y0,46,h);
    const sy=v=>cy-(v-kt)*1.4;c.fillStyle='#ff3b30';c.fillRect(x0+36,sy(vs),4,h);c.fillStyle='#2ad48a';c.fillRect(x0+36,sy(hi),4,sy(lo)-sy(hi));
    c.font='11px Outfit,sans-serif';c.fillStyle='#ddd';c.textAlign='right';for(let v=Math.floor((kt-40)/10)*10;v<kt+40;v+=10){const y=sy(v);if(y>y0+8&&y<y0+h)c.fillText(v,x0+32,y+4)}
    c.fillStyle='#000';c.fillRect(x0,cy-10,40,20);c.strokeStyle=low?'#ff3b30':'#fff';c.lineWidth=1.5;c.strokeRect(x0+.5,cy-10,39,20);c.fillStyle=low?'#ff3b30':'#fff';c.font='bold 13px Outfit,sans-serif';c.fillText(Math.round(kt),x0+36,cy+5);
    const ft=P.y*FT,ay=a=>cy-(a-ft)*.25;c.font='10px Outfit,sans-serif';c.fillStyle='#ddd';for(let a=Math.floor((ft-250)/100)*100;a<ft+250;a+=100){const y=ay(a);if(a>=0&&y>y0+8&&y<y0+h)c.fillText(a,x0+w-4,y+4)}
    c.fillStyle='#000';c.fillRect(x0+w-46,cy-10,46,20);c.strokeStyle='#fff';c.strokeRect(x0+w-45.5,cy-10,45,20);c.fillStyle='#fff';c.font='bold 13px Outfit,sans-serif';c.fillText(Math.round(ft),x0+w-4,cy+5);
    const vsi=Math.round(P.vy*196.85/10)*10;c.font='10px Outfit,sans-serif';c.fillStyle=vsi<-900?'#ff6b5b':'#6cff9a';c.textAlign='center';c.fillText('VS '+vsi,cx,y0+h-6);c.fillStyle='#ddd';c.restore()};
  const nd=(c)=>{const x0=476,y0=334,w=190,h=110;c.save();c.beginPath();c.roundRect(x0,y0,w,h,6);c.clip();c.fillStyle='#06090f';c.fillRect(x0,y0,w,h);
    c.font='10px Outfit,sans-serif';c.textAlign='left';c.fillStyle='#7fb2ff';c.fillText('APPROACH GUIDE',x0+8,y0+13);
    const loc=Math.atan2(P.x,lv.L+300-P.z)*180/Math.PI,gsd=P.z<AIM?Math.atan2(P.y+3,AIM-P.z)*180/Math.PI-3:0;
    const lx=x0+12,lw=130,ly=y0+30;c.strokeStyle='#bbb';c.lineWidth=1;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+lw,ly);c.stroke();for(let i=-2;i<=2;i++){c.beginPath();c.arc(lx+lw/2+i*lw/5,ly,2.2,0,7);c.stroke()}
    const dpos=lx+lw/2+Math.max(-1,Math.min(1,-loc/2.5))*lw/2;c.fillStyle='#ff5ef0';c.beginPath();c.moveTo(dpos,ly-6);c.lineTo(dpos+5,ly);c.lineTo(dpos,ly+6);c.lineTo(dpos-5,ly);c.fill();
    const gx=x0+w-16,gy=y0+58,gh=80;c.beginPath();c.moveTo(gx,gy-gh/2);c.lineTo(gx,gy+gh/2);c.stroke();for(let i=-2;i<=2;i++){c.beginPath();c.arc(gx,gy+i*gh/5,2.2,0,7);c.stroke()}
    const gp=gy+Math.max(-1,Math.min(1,gsd/.7))*gh/2;c.beginPath();c.moveTo(gx,gp-6);c.lineTo(gx+5,gp);c.lineTo(gx,gp+6);c.lineTo(gx-5,gp);c.fill();
    c.fillStyle='#ddd';c.font='11px Outfit,sans-serif';const dist=AIM-P.z;c.fillText(phase=='fly'?(dist>0?'DIST '+(dist/1000).toFixed(1)+' km':'OVER RUNWAY'):'ON GROUND',x0+12,y0+56);
    const wk=Math.round(Math.abs(lv.wind)*KT);c.fillText('WIND '+(wk?wk+' kt '+(lv.wind>0?'→':'←'):'calm'),x0+12,y0+72);
    c.fillText('FLAPS '+P.flap+'/3',x0+12,y0+88);c.fillText('POWER '+Math.round(P.thr*100)+'%',x0+80,y0+88);
    c.fillText('GEAR',x0+12,y0+104);for(let i=0;i<3;i++){c.fillStyle=P.gearT>=1?'#2ad48a':P.gearT>0?'#ff5c4d':'#333';c.beginPath();c.arc(x0+56+i*14,y0+100,5,0,7);c.fill()}c.restore()};
  const button=(c,b,label,sub,on)=>{const pr=btn==b.id;c.fillStyle=pr?'#e11d2e':on?'#4a1d24':'#2b2e35';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,8);c.fill();c.strokeStyle=on?'#e11d2e':'rgba(255,255,255,.15)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#fff';c.textAlign='center';const big=label.length<2;c.font=(big?'28px':'15px')+' "Russo One",sans-serif';c.fillText(label,b.x+b.w/2,b.y+b.h/2+(sub?2:big?10:6));if(sub){c.font='10px Outfit,sans-serif';c.fillStyle='#bbb';c.fillText(sub,b.x+b.w/2,b.y+b.h/2+16)}};

  // ---------- render ----------
  const render=(c,dt)=>{C=c;night=!!lv.night;haze=lv.haze;[fog0,fog1]=lv.fog;const L=lv.L;
    shake=Math.max(0,shake-dt*1.5);const sk=shake*shake,jx=(Math.random()-.5)*sk*14,jy=(Math.random()-.5)*sk*14;
    ex=P.x;ey=P.y+3.2;ez=P.z;ch=Math.cos(P.hdg);sh=Math.sin(P.hdg);const pit=P.pitch+(Math.random()-.5)*sk*.02;cp=Math.cos(pit);sp=Math.sin(pit);
    c.save();c.beginPath();c.rect(0,0,W,PY+10);c.clip();c.translate(W/2+jx,CY+jy);c.rotate(-P.bank);
    const yh=F*Math.tan(pit);
    let g=c.createLinearGradient(0,yh-420,0,yh);g.addColorStop(0,rgb(lv.sky[0]));g.addColorStop(1,rgb(lv.sky[1]));c.fillStyle=g;c.fillRect(-900,yh-1400,1800,1400);
    const dirPt=v=>{const r=cam(ex+v[0]*1e5,ey+v[1]*1e5,ez+v[2]*1e5);return r[2]>0?[F*r[0]/r[2],-F*r[1]/r[2]]:null};
    if(night){c.fillStyle='#fff';for(const s of stars){const p=dirPt(s);if(p&&p[1]<yh-2){c.globalAlpha=.4+.6*Math.abs(Math.sin(T*.7+s[3]*9));c.fillRect(p[0],p[1],s[3],s[3])}}c.globalAlpha=1}
    if(lv.sun){const p=dirPt(lv.sun);if(p){const sg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],160);sg.addColorStop(0,lv.sunCol||'#fffbe8');sg.addColorStop(.12,(lv.sunCol||'#fff6c8')+'cc');sg.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=sg;c.fillRect(p[0]-160,p[1]-160,320,320)}}
    if(lv.moon){const p=dirPt(lv.moon);if(p){c.fillStyle='#f2efe2';c.beginPath();c.arc(p[0],p[1],9,0,7);c.fill();c.fillStyle=rgb(lv.sky[0]);c.beginPath();c.arc(p[0]+4,p[1]-2,8,0,7);c.fill()}}
    for(const cl of clouds){const r=cam(cl.x,cl.y,cl.z);if(r[2]<50)continue;const s=cl.s*F/r[2],sx=F*r[0]/r[2],sy=-F*r[1]/r[2];if(sx<-700-s||sx>700+s)continue;c.globalAlpha=(night?.12:lv.rain?.5:.85)*(1-fogT(r[2])*.6);c.drawImage(CLOUD,sx-s,sy-s/2,s*2,s)}c.globalAlpha=1;
    g=c.createLinearGradient(0,yh,0,yh+F*ey/Math.max(400,fog0)*2+40);g.addColorStop(0,rgb(haze));g.addColorStop(1,rgb(mix(mul([84,120,60],lv.light),haze,.35)));c.fillStyle=g;c.fillRect(-900,yh,1800,1400);
    for(const f of fields)quad(f.x0,f.z0,f.x1,f.z1,f.c,1);
    quad(-8000,-2604,8000,-2590,[95,95,100],1);quad(1400,-8000,1414,6500,[95,95,100],1);quad(-260,-500,260,L+400,[88,134,62],1);
    quad(110,60,132,L-60,[80,82,88],1);quad(22,L-120,132,L-100,[80,82,88],1);quad(22,520,132,540,[80,82,88],1);quad(132,820,340,1320,[150,150,155],1);
    const rw=night?[150,155,170]:[68,70,75],mkc=night?[400,400,400]:[232,232,232];
    quad(-WD/2,0,WD/2,L,rw,night?.9:1);
    if(Math.hypot(ex,ez-L/2)<fog1+L){
      for(let i=0;i<8;i++){const xs=4.5+i*2.4;quad(xs,6,xs+1.6,40,mkc,1);quad(-xs-1.6,6,-xs,40,mkc,1)}
      for(let z=120;z<L-120;z+=60)quad(-.5,z,.5,z+32,mkc,1);
      quad(-WD/2+1,0,-WD/2+1.9,L,mkc,1);quad(WD/2-1.9,0,WD/2-1,L,mkc,1);
      quad(-11,AIM,-6.5,AIM+45,mkc,1);quad(6.5,AIM,11,AIM+45,mkc,1);
      for(const z of [150,450,600])for(const s of [-1,1]){quad(s>0?6:-7.2,z,s>0?7.2:-6,z+22,mkc,1);quad(s>0?8.4:-9.6,z,s>0?9.6:-8.4,z+22,mkc,1)}
      for(let i=0;i<14;i++){const z=240+i*28,x=(i%3-1)*2.2;quad(x-.35,z,x+.35,z+60+i%4*15,night?[60,60,64]:[30,30,32],1)}
      const nr=cam(-6,0,92),n1=cam(6,0,92),n2=cam(-6,0,55);if(nr[2]>20&&n1[2]>20&&n2[2]>20&&nr[2]<fog1){const p=v=>[F*v[0]/v[2],-F*v[1]/v[2]],a=p(nr),b=p(n1),d=p(n2);
        c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);c.fillStyle=col(mkc,nr[2]);c.font='bold 0.95px "Russo One",sans-serif';c.textAlign='center';c.fillText('09',.5,.92);c.restore()}}
    for(const o of OBJS)o.dd=((o.x0+o.x1)/2-ex)**2+((o.z0+o.z1)/2-ez)**2;OBJS.sort((a,b)=>b.dd-a.dd);
    const lim2=(fog1+600)**2;for(const o of OBJS){if(o.dd>lim2)continue;o.tr?tree(o.tr):box(o)}
    if(night)c.globalCompositeOperation='lighter';
    const strobe=(T*1.6)%1;
    for(let z=-900;z<0;z+=30){const bar=z==-300,n=bar?7:2;for(let i=-n;i<=n;i++)light(i*(bar?2.6:2.2),.5,z,'white',.35,.7);if(Math.abs(-z/900-(1-strobe))<.02)light(0,.8,z,'white',1.3,2)}
    for(let z=0;z<=L;z+=60){const k=z>L-600?'amber':'white';light(-WD/2-1,.4,z,k,.3,.6);light(WD/2+1,.4,z,k,.3,.6)}
    for(let x=-WD/2;x<=WD/2;x+=3){light(x,.3,-2,'green',.3,.8);light(x,.3,L+2,'red',.3,.6)}
    const pang=Math.atan2(ey,AIM-ez)*180/Math.PI;[3.5,3.17,2.83,2.5].forEach((th,i)=>light(-WD/2-12-i*9,.8,AIM,ez<AIM&&pang>th?'white':'red',.9,1.6));
    if(night)for(let z=860;z<1300;z+=60)light(330,8,z,'amber',.6,.8);
    if(night&&P.y<350&&P.gearT>0){const D=Math.max(60,Math.min(380,P.y*7+60)),r=cam(ex+sh*D,0,ez+ch*D);if(r[2]>5){const sx=F*r[0]/r[2],sy=-F*r[1]/r[2],rr=Math.max(50,12000/r[2]);
      c.save();c.translate(sx,sy);c.scale(1,.4);const lg=c.createRadialGradient(0,0,0,0,0,rr);lg.addColorStop(0,'rgba(255,245,220,.3)');lg.addColorStop(1,'rgba(255,245,220,0)');c.fillStyle=lg;c.beginPath();c.arc(0,0,rr,0,7);c.fill();c.restore()}}
    c.globalCompositeOperation='source-over';
    if(phase=='fly'){const vx=sh*P.v*Math.cos(P.gam)+lv.wind,vz=ch*P.v*Math.cos(P.gam),r=cam(ex+vx*30,ey+P.vy*30,ez+vz*30);if(r[2]>1){const fx=F*r[0]/r[2],fy=-F*r[1]/r[2];c.strokeStyle='#5dff8f';c.lineWidth=2;c.shadowColor='#000';c.shadowBlur=3;c.beginPath();c.arc(fx,fy,7,0,7);c.moveTo(fx-19,fy);c.lineTo(fx-7,fy);c.moveTo(fx+7,fy);c.lineTo(fx+19,fy);c.moveTo(fx,fy-7);c.lineTo(fx,fy-13);c.stroke();c.shadowBlur=0}}
    c.restore();
    if(lv.rain){c.save();c.beginPath();c.rect(0,0,W,PY);c.clip();c.strokeStyle='rgba(210,225,255,.35)';c.lineWidth=1.2;const sp2=(1+P.v/40)*lv.rain;
      for(const d of drops){d.r+=dt*d.s*90*sp2;if(d.r>440){d.r=Math.random()*60;d.a=Math.random()*Math.PI*2}const x=W/2+Math.cos(d.a)*d.r*1.4,y=CY+Math.sin(d.a)*d.r*.8,l=d.l*(.5+d.r/300);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(d.a)*l*1.4,y+Math.sin(d.a)*l*.8);c.stroke()}
      if(lv.storm&&flash>0){c.fillStyle=`rgba(230,235,255,${flash*.55})`;c.fillRect(0,0,W,PY)}c.restore()}
    c.drawImage(COCK,0,0,W,H);
    c.fillStyle='#bbb';c.font='10px Outfit,sans-serif';c.textAlign='left';c.fillText('POWER (W / S)',16,346);c.fillStyle='#111';c.fillRect(16,352,98,16);c.fillStyle=P.thr>.9?'#ff9f43':'#2ad48a';c.fillRect(17,353,96*P.thr,14);c.fillStyle='#fff';c.font='bold 11px Outfit,sans-serif';c.textAlign='center';c.fillText(Math.round(P.thr*100)+'%',65,364);
    button(c,BTN[0],'+','',0);button(c,BTN[1],'−','',0);
    button(c,BTN[2],P.gear?'GEAR DOWN':'GEAR UP','press G',P.gear);button(c,BTN[3],'FLAPS '+P.flap,'press F',P.flap>0);button(c,BTN[4],'BRAKE','hold B',phase=='roll'&&(btn=='brake'||keys.KeyB||keys.Space));
    pfd(c);nd(c);
    c.textAlign='center';
    if(msg&&msg.t>0){c.globalAlpha=Math.min(1,msg.t*2);c.font='24px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(msg.text,W/2,62);c.fillStyle=msg.col;c.fillText(msg.text,W/2,62);
      if(msg.sub){c.font='15px Outfit,sans-serif';c.lineWidth=4;c.strokeText(msg.sub,W/2,86);c.fillStyle='#fff';c.fillText(msg.sub,W/2,86)}c.globalAlpha=1}
    else if(phase=='fly'){const kt=P.v*KT,vs=VS[P.flap]*KT;let h=null,hc='#ffc857';
      if(P.v<VS[P.flap]){h='STALL! Nose down and more power';hc='#ff4a3d'}
      else if(!P.gear&&P.y<220){h='Landing gear is UP! Press G';hc='#ff4a3d'}
      else if(kt<vs*1.12)h='Too slow: more power (W)';else if(kt>vs*1.6&&P.z>-2500)h='Too fast: less power (S)';
      else if(P.y<9&&P.z>-60){h='Gently raise the nose (↑) to touch down softly';hc='#6cff9a'}
      else if(lvl==0&&P.flap<2){h='Press F to lower the flaps';hc='#fff'}else if(lvl==0&&!P.gear){h='Press G to lower the landing gear';hc='#fff'}
      else if(lvl==0){h='Keep the green circle on the runway · lights: 2 white + 2 red';hc='#fff'}
      if(h){c.font='15px Outfit,sans-serif';const w=c.measureText(h).width+24;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(W/2-w/2,44,w,28,8);c.fill();c.fillStyle=hc;c.fillText(h,W/2,63)}}
    if(stick.on){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(stick.ox,stick.oy,40,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(stick.ox+stick.x*40,stick.oy-stick.y*40,13,0,7);c.fill()}
    if(phase=='report'&&report){c.fillStyle='rgba(8,3,4,.85)';c.beginPath();c.roundRect(W/2-210,40,420,232,16);c.fill();c.strokeStyle='#e11d2e';c.lineWidth=2;c.stroke();
      c.fillStyle='#6cff9a';c.font='24px "Russo One",sans-serif';c.fillText('LANDED!',W/2,78);c.font='14px Outfit,sans-serif';
      report.lines.forEach(([l,v],i)=>{c.textAlign='left';c.fillStyle='#ddd';c.fillText(l,W/2-185,110+i*24);c.textAlign='right';c.fillStyle=v?'#ffc857':'#777';c.fillText('+'+v,W/2+185,110+i*24)});
      c.textAlign='center';c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.fillText('+'+report.tot+' points',W/2,236);c.font='13px Outfit,sans-serif';c.fillStyle='#bbb';c.fillText('Next landing in '+Math.max(1,Math.ceil(5-t))+'…  (click to go now)',W/2,260)}
    if(phase=='crash'){c.fillStyle=`rgba(${t<.3?'255,200,120':'120,0,10'},${Math.min(.65,.3+t*.3)})`;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='40px "Russo One",sans-serif';c.fillText('CRASH',W/2,150);c.font='17px Outfit,sans-serif';c.fillText(crashMsg,W/2,184)}
    c.textAlign='left'};

  return{w:W,h:H,
    reset(){lvl=0;T=0;keys={};stick={x:0,y:0,on:false,ox:0,oy:0};btn=null;ended=false;shake=0;flash=0;spawn();if(!aud)aud=makeAudio();aud?.A.resume?.()},
    ended(){ended=true;aud?.update(0,0,0,false)},
    destroy(){aud?.stop();aud=null},
    step(dt){T+=dt;t+=dt;lastStep=performance.now();if(msg)msg.t-=dt;
      if(phase=='crash'){if(t>1.9&&!ended){ended=true;api.end(crashMsg)}return}
      if(phase=='report'){if(t>5)next();return}
      const px=Math.max(-1,Math.min(1,stick.x+((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0))),py=Math.max(-1,Math.min(1,stick.y+(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0)));
      if(keys.KeyW||btn=='up')P.thr=Math.min(1,P.thr+dt*.45);if(keys.KeyS||btn=='down')P.thr=Math.max(0,P.thr-dt*.45);
      const gt0=P.gearT;P.gearT=Math.max(0,Math.min(1,P.gearT+(P.gear?1:-1)*dt/3));if(gt0<1&&P.gearT==1)aud?.clunk();
      if(lv.storm){boltT-=dt;flash=Math.max(0,flash-dt*2.5);if(boltT<0){boltT=4+Math.random()*7;flash=1;aud?.thunder()}}
      const vs=VS[P.flap];
      if(phase=='fly'){const tb=lv.turb;P.tbP+=((Math.random()-.5)*tb*.5-P.tbP)*Math.min(1,dt*2);P.tbR+=((Math.random()-.5)*tb*1.2-P.tbR)*Math.min(1,dt*2);
        P.pr+=(py*.2-P.pr)*Math.min(1,dt*5);P.pitch=Math.max(-.26,Math.min(.35,P.pitch+(P.pr+P.tbP*.3)*dt));
        if(Math.abs(px)>.05)P.bank+=px*.6*dt;else P.bank-=P.bank*Math.min(1,dt*.9);P.bank=Math.max(-.6,Math.min(.6,P.bank+P.tbR*dt*.4));
        P.hdg+=G*Math.tan(P.bank)/Math.max(30,P.v)*dt;
        const a=10*(vs/P.v)**2*Math.PI/180,stalled=P.v<vs;let gt=P.pitch-a;if(stalled)gt=Math.min(gt,-.2-(vs-P.v)*.01);if(P.y<15)gt+=(15-P.y)/15*.014;
        P.gam+=(gt-P.gam)*Math.min(1,dt*1.6);
        const drag=P.v*P.v*.00035*(1+P.flap*.22+P.gearT*.3);P.v=Math.max(25,P.v+(P.thr*4-drag-G*Math.sin(P.gam))*dt);
        const wx=lv.wind*(1+.3*Math.sin(T*.7)*(lv.storm?1.6:1));
        P.x+=(Math.sin(P.hdg)*P.v*Math.cos(P.gam)+wx)*dt;P.z+=Math.cos(P.hdg)*P.v*Math.cos(P.gam)*dt;P.vy=P.v*Math.sin(P.gam);P.y+=P.vy*dt;
        if(stalled){stallT-=dt;if(stallT<0){stallT=.3;aud?.beep(520,.18,.12,'square')}}
        const ft=P.y*FT;if(callNext<CALLS.length&&ft<=CALLS[callNext]){if(P.vy<0&&!(msg&&msg.t>0&&msg.sub)){say(String(CALLS[callNext]),'#6cff9a',.7);aud?.beep(880,.08,.08)}callNext++}
        if(P.y<=0)touchdown();else if(P.z>lv.L+50)crash('You flew past the runway')}
      else if(phase=='roll'){P.y=0;P.vy=0;P.pitch+=(0-P.pitch)*Math.min(1,dt*1.5);P.bank+=(0-P.bank)*Math.min(1,dt*3);P.hdg+=px*.14*dt*Math.min(1,P.v/30);
        const brake=(keys.Space||keys.KeyB||btn=='brake')?4.2:P.thr<.15?2.4:0,drag=P.v*P.v*.0006*(1+P.flap*.22)+.3;
        P.v=Math.max(0,P.v+(P.thr*4-drag-brake)*dt);P.x+=Math.sin(P.hdg)*P.v*dt;P.z+=Math.cos(P.hdg)*P.v*dt;
        if(Math.abs(P.x)>WD/2+4)crash('You ran off the side of the runway');else if(P.z>lv.L+40)crash('You ran off the end of the runway');else if(P.v<1.5)finish()}},
    key(k,down){keys[k]=down;if(!down)return;aud?.A.resume?.();if(k=='KeyM')setMute(!muted);
      if(phase=='report'){if((k=='Space'||k=='Enter')&&t>.8)next();return}if(phase!='fly'&&phase!='roll')return;
      if(k=='KeyG'&&phase=='fly'){P.gear=!P.gear;aud?.beep(300,.1,.1,'triangle')}if(k=='KeyF'){P.flap=(P.flap+1)%4;aud?.beep(500,.08,.1,'triangle')}if(k=='KeyR'&&P.flap>0)P.flap--},
    ptr(type,x,y){aud?.A.resume?.();
      if(type=='down'){if(phase=='report'){if(t>.8)next();return}const b=BTN.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
        if(b){btn=b.id;if(phase!='fly'&&phase!='roll')return;if(b.id=='gear'&&phase=='fly'){P.gear=!P.gear;aud?.beep(300,.1,.1,'triangle')}if(b.id=='flaps'){P.flap=(P.flap+1)%4;aud?.beep(500,.08,.1,'triangle')}if(b.id=='up')P.thr=Math.min(1,P.thr+.05);if(b.id=='down')P.thr=Math.max(0,P.thr-.05);return}
        if(y<PY)stick={on:true,ox:x,oy:y,x:0,y:0};return}
      if(type=='move'&&stick.on){stick.x=Math.max(-1,Math.min(1,(x-stick.ox)/70));stick.y=Math.max(-1,Math.min(1,-(y-stick.oy)/70));return}
      if(type=='up'){btn=null;stick={on:false,ox:0,oy:0,x:0,y:0}}},
    draw(c,dt){if(!P)return;if(aud)aud.update(P.thr,P.v,lv.rain||0,performance.now()-lastStep<250&&!ended&&phase!='report'&&phase!='crash');render(c,dt)}};
}

CRIMZO.add({id:'plane',name:'Plane Pilot',cat:'Flying',isNew:true,make:plane,
  blurb:'A real landing simulator. Fly the airliner from the cockpit, lower the flaps and gear and touch down gently on the runway.',
  how:'Up and down arrows raise and lower the nose, left and right arrows bank the wings (or drag on the screen like a joystick). W / S or the + and − buttons change the power. F lowers the flaps, G lowers the landing gear, B brakes after landing. Keep the green circle on the runway and the 4 lights beside the runway at 2 white + 2 red. Touch down softly for a Butter landing! Every landing gets harder: sunset, night, fog and rain, then a thunderstorm.',score:'Score',
  art:()=>frame('plane',
    `<rect width="320" height="120" fill="#ff9e64" opacity=".35"/><circle cx="230" cy="112" r="22" fill="#ffd28a" opacity=".8"/>
     <rect y="112" width="320" height="88" fill="#3e5a30"/><path d="M150 112 L170 112 L230 200 L90 200Z" fill="#45474c"/>
     <path d="M159.4 114 L160.6 114 L161 124 L159 124Z M158.6 130 L161.4 130 L162.4 146 L157.6 146Z M157.4 154 L162.6 154 L164.6 180 L155.4 180Z" fill="#eee"/>
     ${[0,1,2,3].map(i=>`<circle cx="${128-i*7}" cy="126" r="2.4" fill="${i<2?'#ff4a3d':'#fff'}"/>`).join('')}
     <path d="M0 0 H320 V14 Q160 2 0 14Z M0 0 H40 L14 200 H0Z M320 0 H280 L306 200 H320Z" fill="#1b1d22"/>
     <path d="M0 168 Q160 150 320 168 V200 H0Z" fill="#1b1d22"/><rect x="60" y="174" width="70" height="22" rx="4" fill="#2f78d8"/><rect x="60" y="185" width="70" height="11" fill="#8a5a2b"/><rect x="190" y="174" width="70" height="22" rx="4" fill="#06090f"/>
     <circle cx="160" cy="138" r="5" fill="none" stroke="#5dff8f" stroke-width="1.6"/><path d="M147 138 H155 M165 138 H173" stroke="#5dff8f" stroke-width="1.6"/>`,'#2a1a2a','#0b0507')
});
