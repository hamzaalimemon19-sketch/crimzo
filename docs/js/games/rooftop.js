// Rooftop Run: a first-person parkour runner across sunset rooftops.
// Three lanes: jump gaps and crates, slide under pipes, switch lanes around chimneys, grab the coins.
function rooftop(api){
  const W=800,H=450,HZ=170,F=430,DRAW=230,LW=2.3,RW=4.6,STREET=-34,G=32;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const SKYL=mk(1600,140,(c)=>{for(const [k,col,win] of [[0,'#4a1a44',.05],[1,'#2e0e2c',.1]]){let x=0;while(x<1600){const bw=26+Math.random()*60,bh=(k?30:50)+Math.random()*(k?70:90);if(x+bw>1598)break;
      c.fillStyle=col;c.fillRect(x,140-bh,bw,bh);if(Math.random()<.3)c.fillRect(x+bw*.45,140-bh-12,3,12);
      for(let y=140-bh+6;y<136;y+=8)for(let xx=x+4;xx<x+bw-4;xx+=6)if(Math.random()<win){c.fillStyle=`rgba(255,${190+Math.random()*50|0},120,.6)`;c.fillRect(xx,y,2,3);c.fillStyle=col}x+=bw+2}}});
  const CLOUDS=mk(1600,160,(c)=>{for(let i=0;i<26;i++){const x=Math.random()*1560+20,y=20+Math.random()*110,w=70+Math.random()*170,g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,'rgba(255,175,150,.3)');g.addColorStop(1,'rgba(255,175,150,0)');c.save();c.translate(x,y);c.scale(1,.2);c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()}});
  // building fronts: 32 px per metre
  const FAC=[['#7a3242','#4a1826'],['#5e5068','#352a40'],['#86513a','#4e2c1c'],['#3e4a66','#232a40']].map(([a,b])=>mk(320,1600,(c)=>{const g=c.createLinearGradient(0,0,0,1600);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,320,1600);
    c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<1600;y+=8)c.fillRect(0,y,320,1);
    for(let y=40;y<1600;y+=112)for(let x=22;x<300;x+=70){const lit=Math.random()<.4,wg=c.createLinearGradient(0,y,0,y+64);wg.addColorStop(0,lit?'#ffd89a':'#27304a');wg.addColorStop(1,lit?'#ff9e4a':'#141a2c');
      c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x-3,y-3,46,72);c.fillStyle=wg;c.fillRect(x,y,40,64);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x,y,40,4);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+19,y,2,64);c.fillStyle='rgba(255,230,200,.25)';c.fillRect(x-4,y+66,48,4)}}));
  const COLS=[[122,50,66],[94,80,104],[134,81,58],[62,74,102]];
  let aud=null,muted=store.get('mute',false);
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.55;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const wind=A.createBufferSource(),wf=A.createBiquadFilter(),wg=A.createGain();wind.buffer=nb;wind.loop=true;wf.type='bandpass';wf.frequency.value=500;wf.Q.value=.4;wg.gain.value=0;wind.connect(wf).connect(wg).connect(M);wind.start();
    const burst=(f,q,dur,vol,type='bandpass')=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.05)};
    const tone=(f,dur,vol,type='sine',f2)=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(t0);o.stop(t0+dur+.02)};
    return{A,M,wind:(v)=>{wg.gain.setTargetAtTime(v,A.currentTime,.2);wf.frequency.setTargetAtTime(300+v*3000,A.currentTime,.2)},step:()=>burst(160,1.2,.07,.18,'lowpass'),jump:()=>{burst(600,.8,.15,.12);tone(300,.12,.06,'sine',500)},
      land:()=>{burst(120,1,.2,.45,'lowpass');burst(900,1,.08,.1)},coin:()=>{tone(1320,.09,.12,'square');setTimeout(()=>{try{tone(1760,.12,.1,'square')}catch(e){}},70)},slide:()=>burst(1500,.6,.4,.12),
      crash:()=>{burst(90,.8,.6,.8,'lowpass');burst(400,.7,.35,.4)},whoosh:()=>burst(700,.5,.25,.15),stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  let t,P,path,sides,coins,cam,parts,dist,coinN,dead,deadT,deadMsg,keys,touch,flash,stepT,hint,cars;
  const fogT=z=>Math.min(1,Math.max(0,(z-50)/(DRAW-50)));
  const HAZE=[236,120,110];
  const col=(c,z,k=1)=>{const f=fogT(z);return`rgb(${(c[0]*k*(1-f)+HAZE[0]*f)|0},${(c[1]*k*(1-f)+HAZE[1]*f)|0},${(c[2]*k*(1-f)+HAZE[2]*f)|0})`};
  const diff=()=>Math.min(1,dist/1500);
  const genPath=()=>{const L=path[path.length-1],d=diff();let z0,h;
    if(!L){z0=-20;h=0}else{const gap=Math.random()<.22?0:4+Math.random()*(2.5+d*7);z0=L.z1+gap;h=Math.max(-5,Math.min(10,L.h+(gap?-3+Math.random()*3.9:-2+Math.random()*2.4)))}
    const len=L?34+Math.random()*44:90,b={z0,z1:z0+len,h,f:rnd(4),obs:[]};
    if(L)for(let z=z0+12+d*10;z<b.z1-9-d*14;z+=Math.max(13,(14+d*15)*.85)+Math.random()*9){const r=Math.random(),lanes=[-1,0,1];
      if(r<.38){const n=Math.random()<.4+d*.3?2:1,ls=lanes.sort(()=>Math.random()-.5).slice(0,n);for(const l of ls)b.obs.push({k:'box',l,z,d:1.4,h:1})}
      else if(r<.6&&dist+z>120)b.obs.push({k:'bar',l:9,z,d:.5,y0:1.05,y1:1.45});
      else if(r<.82){const ls=lanes.sort(()=>Math.random()-.5).slice(0,Math.random()<d*.6?2:1);for(const l of ls)b.obs.push({k:'chim',l,z,d:2,h:3.4})}
      else{const l=rnd(3)-1;for(let i=0;i<6;i++)coins.push({x:l*LW,y:h+1.1,z:z+i*2.2,got:0})}
      if(Math.random()<.45){const l=rnd(3)-1;if(!b.obs.some(o=>o.l==l||o.l==9))for(let i=0;i<4;i++)coins.push({x:l*LW,y:h+1.1+(i==1||i==2?.3:0),z:z-6+i*1.6,got:0})}}
    if(L&&L.z1<z0)for(let i=0;i<5;i++){const u=i/4;coins.push({x:0,y:Math.max(L.h,h)+1.4+Math.sin(u*Math.PI)*1.6,z:L.z1-1+(z0-L.z1+2)*u,got:0})}
    path.push(b)};
  const genSide=(s)=>{const arr=sides[s],L=arr[arr.length-1],z0=L?L.z1+3+Math.random()*9:-30,len=14+Math.random()*34,xi=8+Math.random()*5,top=-14+Math.random()*48;
    arr.push({z0,z1:z0+len,xi:s?xi:-xi,xo:s?xi+16+Math.random()*16:-(xi+16+Math.random()*16),top,f:rnd(4),seed:Math.random()*1000})};
  const ground=z=>path.find(b=>z>=b.z0&&z<=b.z1);
  const die=(m)=>{if(dead)return;dead=true;deadT=0;deadMsg=m;flash=1;aud?.crash();aud?.wind(0)};
  const jump=()=>{if(dead||!P.ground)return;if(P.slide>0)P.slide=0;P.vy=11.5;P.ground=false;aud?.jump()};
  const slide=()=>{if(dead)return;if(!P.ground){P.vy=Math.min(P.vy,-14);P.slideQ=1;return}P.slide=.75;aud?.slide()};
  const lane=(d)=>{if(dead)return;const n=Math.max(-1,Math.min(1,P.lane+d));if(n!=P.lane){P.lane=n;aud?.whoosh()}};
  // projection
  const pr=(x,y,z)=>{const s=F/(z-cam.z);return[W/2+(x-cam.x)*s,HZ-(y-cam.y)*s]};
  const quad=(pts,fill)=>{c_.beginPath();pts.forEach((p,i)=>{const q=pr(...p);i?c_.lineTo(q[0],q[1]):c_.moveTo(q[0],q[1])});c_.closePath();c_.fillStyle=fill;c_.fill()};
  let c_=null;
  const NEAR=.35;
  // a box with its visible faces (top, front, inner sides)
  const box=(x0,x1,y0,y1,z0,z1,c0,top,opt={})=>{const za=Math.max(z0,cam.z+NEAR),zb=z1;if(zb<=za)return;const zm=(za+zb)/2-cam.z;
    if(cam.x<x0)quad([[x0,y0,za],[x0,y1,za],[x0,y1,zb],[x0,y0,zb]],col(c0,zm,.72));
    if(cam.x>x1)quad([[x1,y0,za],[x1,y1,za],[x1,y1,zb],[x1,y0,zb]],col(c0,zm,.72));
    if(cam.y>y1)quad([[x0,y1,za],[x1,y1,za],[x1,y1,zb],[x0,y1,zb]],col(top||c0,zm,1.15));
    if(cam.y<y0)quad([[x0,y0,za],[x1,y0,za],[x1,y0,zb],[x0,y0,zb]],col(c0,zm,.5));
    if(z0>cam.z+NEAR){const a=pr(x0,y1,z0),b=pr(x1,y0,z0);c_.fillStyle=col(c0,z0-cam.z);c_.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);if(opt.front)opt.front(a,b)}};
  const facade=(f,x0,x1,y0,y1,z)=>{const a=pr(x0,y1,z),b=pr(x1,y0,z),zz=z-cam.z;if(b[0]<0||a[0]>W||b[1]<0||a[1]>H)return;const fw=(x1-x0)*32,fh=(y1-y0)*32;
    c_.drawImage(FAC[f],0,1600-Math.min(1600,fh),Math.min(320,fw),Math.min(1600,fh),a[0],a[1],b[0]-a[0],b[1]-a[1]);const fg=fogT(zz);if(fg>.01){c_.fillStyle=`rgba(${HAZE},${fg})`;c_.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}};
  const drawSide=(s)=>{const zA=Math.max(s.z0,cam.z+NEAR),zB=s.z1;if(zB<=zA)return;const zm=(zA+zB)/2-cam.z,c0=COLS[s.f],xi=s.xi,xo=s.xo,x0=Math.min(xi,xo),x1=Math.max(xi,xo);
    // inner wall facing the runner
    quad([[xi,STREET,zA],[xi,s.top,zA],[xi,s.top,zB],[xi,STREET,zB]],col(c0,zm,.62));
    if(zA-cam.z<75){const lit=(i,j)=>{const v=Math.sin(s.seed+i*12.9+j*78.2)*43758.5;return v-Math.floor(v)};
      for(let fy=STREET+3,i=0;fy<s.top-1.5;fy+=3.4,i++){const sy=pr(xi,fy,zA)[1];if(sy>H+40)continue;if(pr(xi,fy+1.8,zB)[1]<-20&&sy<-20)continue;
        for(let wz=s.z0+1.5,j=0;wz<s.z1-1.5;wz+=3.2,j++){if(wz+1.6<zA)continue;const l=lit(i,j);quad([[xi,fy,Math.max(wz,zA)],[xi,fy+1.8,Math.max(wz,zA)],[xi,fy+1.8,wz+1.6],[xi,fy,wz+1.6]],l<.35?col([255,200,130],(wz-cam.z),1):col([30,36,58],wz-cam.z))}}}
    if(cam.y>s.top)quad([[x0,s.top,zA],[x1,s.top,zA],[x1,s.top,zB],[x0,s.top,zB]],col([70,50,60],zm,1));
    if(s.z0>cam.z+NEAR)facade(s.f,x0,x1,STREET,s.top,s.z0)};
  const drawPath=(b)=>{const zA=Math.max(b.z0,cam.z+NEAR),zB=b.z1;if(zB<=zA)return;const zm=(zA+zB)/2-cam.z,c0=COLS[b.f],h=b.h;
    if(b.z0>cam.z+NEAR){facade(b.f,-RW,RW,STREET,h,b.z0);const a=pr(-RW-.15,h+.25,b.z0),bb=pr(RW+.15,h,b.z0);c_.fillStyle=col([60,30,40],b.z0-cam.z);c_.fillRect(a[0],a[1],bb[0]-a[0],bb[1]-a[1])}
    if(cam.y>h){quad([[-RW,h,zA],[RW,h,zA],[RW,h,zB],[-RW,h,zB]],col([84,74,80],zm));
      for(let z=Math.ceil(zA/3)*3;z<zB;z+=3){const a=pr(-RW,h,z),bb=pr(RW,h,z);c_.strokeStyle=col([62,54,60],z-cam.z);c_.lineWidth=Math.max(.5,F/(z-cam.z)*.06);c_.beginPath();c_.moveTo(a[0],a[1]);c_.lineTo(bb[0],bb[1]);c_.stroke()}
      for(const lx of [-LW/2,LW/2]){quad([[lx-.04,h+.01,zA],[lx+.04,h+.01,zA],[lx+.04,h+.01,zB],[lx-.04,h+.01,zB]],col([110,98,104],zm))}}
    for(const s of [-1,1])box(s<0?-RW-.3:RW,s<0?-RW:RW+.3,h,h+.55,b.z0,b.z1,[150,70,80],[190,110,110]);
    const obs=b.obs.slice().sort((p,q)=>q.z-p.z);
    for(const o of obs){if(o.z+o.d<cam.z+NEAR)continue;
      if(o.k=='box'){const x=o.l*LW;box(x-.85,x+.85,h,h+o.h,o.z,o.z+o.d,[176,120,64],[214,160,96],{front:(a,bb)=>{c_.strokeStyle=col([96,60,28],o.z-cam.z);c_.lineWidth=Math.max(1,(bb[0]-a[0])*.06);c_.strokeRect(a[0],a[1],bb[0]-a[0],bb[1]-a[1]);c_.beginPath();c_.moveTo(a[0],a[1]);c_.lineTo(bb[0],bb[1]);c_.moveTo(bb[0],a[1]);c_.lineTo(a[0],bb[1]);c_.stroke()}})}
      else if(o.k=='chim'){const x=o.l*LW;box(x-.9,x+.9,h,h+o.h,o.z,o.z+o.d,[150,62,56],[90,40,40],{front:(a,bb)=>{c_.fillStyle='rgba(0,0,0,.18)';const rh=(bb[1]-a[1])/8;for(let i=1;i<8;i+=2)c_.fillRect(a[0],a[1]+i*rh,bb[0]-a[0],Math.max(1,rh*.25))}});
        const top=pr(x,h+o.h+.3,o.z+1);if(o.z-cam.z<120){c_.fillStyle=`rgba(200,190,200,${.25*(1-fogT(o.z-cam.z))})`;const r=F/(o.z-cam.z)*.6;for(let i=0;i<3;i++){c_.beginPath();c_.arc(top[0]+Math.sin(t*2+i)*r*.4,top[1]-i*r*1.1-(t*r)%r,r*(1+i*.4),0,7);c_.fill()}}}
      else if(o.k=='bar'){for(const s of [-1,1])box(s*RW-.15,s*RW+.15,h,h+o.y1,o.z,o.z+o.d,[70,74,84]);box(-RW,RW,h+o.y0,h+o.y1,o.z,o.z+o.d,[230,170,40],[250,200,80],{front:(a,bb)=>{c_.fillStyle='#1a1a1a';const w=(bb[1]-a[1])*1.4;for(let x=a[0]-w;x<bb[0];x+=w*2){c_.beginPath();c_.moveTo(x,bb[1]);c_.lineTo(x+w,a[1]);c_.lineTo(x+w*1.6,a[1]);c_.lineTo(x+w*.6,bb[1]);c_.fill()}}})}}};
  const hands=(c)=>{const ph=P.ph,air=!P.ground&&!dead,sl=P.slide>0;
    for(const s of [-1,1]){let sw=Math.sin(ph+(s>0?Math.PI:0)),bx=W/2+s*250,by=H+30-Math.max(0,sw)*70-(air?90:0)-(sl?-10:0),rot=s*(-.5+sw*.25)+(air?s*-.5:0);if(sl){bx=W/2+s*190;rot=s*-1}
      if(dead)by+=deadT*400;
      c.save();c.translate(bx+cam.shx,by+cam.shy);c.rotate(rot);
      const g=c.createLinearGradient(-40,0,40,0);g.addColorStop(0,'#8e0f1c');g.addColorStop(.5,'#e11d2e');g.addColorStop(1,'#7a0c18');c.fillStyle=g;c.beginPath();c.roundRect(-36,-20,72,170,30);c.fill();
      c.fillStyle='#2a0a10';c.fillRect(-36,-8,72,12);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(-26,10,10,120);
      const hg=c.createRadialGradient(-8,-50,4,0,-40,40);hg.addColorStop(0,'#f3c09a');hg.addColorStop(1,'#b87850');c.fillStyle=hg;c.beginPath();c.roundRect(-30,-70,60,64,22);c.fill();
      const kg=c.createLinearGradient(0,-86,0,-56);kg.addColorStop(0,'#e7b08a');kg.addColorStop(1,'#b87850');c.fillStyle=kg;c.beginPath();c.roundRect(-31,-86,62,32,14);c.fill();c.strokeStyle='rgba(120,70,40,.5)';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-31+i*15.5,-84);c.lineTo(-31+i*15.5,-64);c.stroke()}c.fillStyle='#d49a72';c.beginPath();c.roundRect(s>0?-40:20,-62,20,30,10);c.fill();
      c.fillStyle='#ffc857';c.fillRect(-30,-10,60,5);c.restore()}};
  return{w:W,h:H,
    reset(){t=0;dist=0;coinN=0;dead=false;deadT=0;flash=0;stepT=0;keys={};touch=null;hint=1;parts=[];coins=[];path=[];sides=[[],[]];
      P={z:0,y:0,vy:0,lane:0,x:0,ground:true,slide:0,slideQ:0,ph:0,v:14};cam={x:0,y:1.7,z:0,roll:0,shx:0,shy:0};
      cars=[...Array(10)].map(()=>({x:(Math.random()<.5?-1:1)*(3+Math.random()*2),z:Math.random()*300,v:(Math.random()<.5?1:-1)*(8+Math.random()*10)}));
      while(path.length<6)genPath();for(const s of [0,1])while(sides[s].length<12)genSide(s);if(!aud)aud=makeAudio();aud?.A.resume?.()},
    ended(){aud?.wind(0)},destroy(){aud?.stop();aud=null},
    step(dt){t+=dt;flash=Math.max(0,flash-dt*2);
      if(dead){deadT+=dt;P.vy-=G*dt;P.y+=P.vy*dt*.5;P.z+=P.v*dt*Math.max(0,1-deadT*3);if(deadT>1.4)return api.end(deadMsg)}
      else{P.v=Math.min(30,14+t*.22);const dz=P.v*dt,z0=P.z;P.z+=dz;const m=Math.floor(P.z);while(dist<m){dist++;api.add(1)}
        P.x+=(P.lane*LW-P.x)*Math.min(1,dt*12);
        const b=ground(P.z),pb=ground(z0);
        if(b&&b!=pb&&P.y<b.h-.4&&b.z0>z0-.01)return die('You ran into a wall!');
        if(P.ground&&b&&b.h>P.y)P.y=b.h;
        if(P.ground&&(!b||b.h<P.y-.05))P.ground=false;
        if(!P.ground){P.vy-=G*(P.vy>0&&(keys.up||touch?.hold)?.78:1)*dt;P.y+=P.vy*dt;if(b&&P.y<=b.h&&P.vy<=0&&P.y>b.h-.6){P.y=b.h;P.vy=0;P.ground=true;aud?.land();if(P.slideQ){P.slide=.75;P.slideQ=0;aud?.slide()}cam.shy=6}}
        if(P.y<b?.h-.6&&b)return die('You ran into a wall!');
        if(P.y<-6)return die('You fell!');
        if(P.slide>0)P.slide-=dt;
        if(b)for(const o of b.obs){if(P.z+.3<o.z||P.z-.3>o.z+o.d)continue;const rel=P.y-b.h,ph=P.slide>0?.9:1.75;
          if(o.k=='bar'){if(rel+ph>o.y0+.05&&rel<o.y1-.05)return die('You hit a pipe! Slide under it')}
          else if(Math.abs(P.x-o.l*LW)<1.25&&rel<o.h-.08)return die(o.k=='box'?'You tripped on a crate!':'You ran into a chimney!')}
        for(const k of coins)if(!k.got&&Math.abs(k.z-P.z)<.9&&Math.abs(k.x-P.x)<1.1&&Math.abs(k.y-(P.y+1))<1.3){k.got=1;coinN++;api.add(10);aud?.coin();for(let i=0;i<8;i++)parts.push({x:k.x,y:k.y,z:k.z+1.5,vx:(Math.random()-.5)*4,vy:Math.random()*4,t:0})}
        if(P.ground){P.ph+=dt*P.v*.55;stepT+=dt*P.v*.55;if(stepT>Math.PI){stepT-=Math.PI;aud?.step()}}else P.ph+=dt*3;
        aud?.wind(Math.min(.25,(P.v-10)/80+(P.ground?0:.08)))}
      while(path[path.length-1].z0<P.z+DRAW+40)genPath();path=path.filter(b=>b.z1>P.z-20);coins=coins.filter(k=>k.z>P.z-5);
      for(const s of [0,1]){while(sides[s][sides[s].length-1].z0<P.z+DRAW+40)genSide(s);sides[s]=sides[s].filter(b=>b.z1>P.z-10)}
      for(const car of cars){car.z+=car.v*dt;if(car.z<P.z-20)car.z+=300;if(car.z>P.z+300)car.z-=300}
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=10*dt}parts=parts.filter(p=>p.t<.6);
      const eye=P.slide>0?.9:1.7,bob=P.ground&&!dead?Math.abs(Math.sin(P.ph))*.09:0;
      cam.x+=(P.x-cam.x)*Math.min(1,dt*14);cam.y=P.y+eye+bob;cam.z=P.z-.2;cam.roll+=(((P.lane*LW-P.x)*-.04)+(dead?Math.min(.5,deadT):0)-cam.roll)*Math.min(1,dt*8);
      cam.shy*=Math.max(0,1-dt*10);cam.shx=dead?(Math.random()-.5)*10*Math.max(0,1-deadT):0;
      if(hint>0&&t>5)hint=Math.max(0,hint-dt)},
    key(k,down){if(k=='ArrowUp'||k=='KeyW'||k=='Space'){if(down&&!keys.up)jump();keys.up=down}
      if(!down)return;aud?.A.resume?.();if(k=='ArrowLeft'||k=='KeyA')lane(-1);if(k=='ArrowRight'||k=='KeyD')lane(1);if(k=='ArrowDown'||k=='KeyS')slide();
      if(k=='KeyM'){muted=!muted;store.set('mute',muted);if(aud)aud.M.gain.value=muted?0:.55}},
    ptr(type,x,y){aud?.A.resume?.();if(type=='down'){touch={x,y,t:t,done:false,hold:true};return}if(!touch)return;
      const dx=x-touch.x,dy=y-touch.y;
      if(!touch.done&&Math.hypot(dx,dy)>38){touch.done=true;if(Math.abs(dx)>Math.abs(dy))lane(dx>0?1:-1);else if(dy<0)jump();else slide()}
      if(type=='up'){if(!touch.done)jump();touch=null}},
    draw(c,dt){c_=c;c.save();c.translate(cam.shx,cam.shy);
      c.translate(W/2,HZ);c.rotate(cam.roll);c.translate(-W/2,-HZ);
      let g=c.createLinearGradient(0,-200,0,HZ+40);g.addColorStop(0,'#1c0a34');g.addColorStop(.45,'#7a1a4e');g.addColorStop(.8,'#e0533a');g.addColorStop(1,'#ffb25e');c.fillStyle=g;c.fillRect(-100,-200,W+200,HZ+240);
      const sx=W*.62-cam.x*2,sg=c.createRadialGradient(sx,HZ-30,10,sx,HZ-30,260);sg.addColorStop(0,'rgba(255,235,170,.95)');sg.addColorStop(.2,'rgba(255,170,90,.45)');sg.addColorStop(1,'rgba(255,120,80,0)');c.fillStyle=sg;c.fillRect(sx-260,HZ-290,520,520);
      c.fillStyle='#ffe7a8';c.beginPath();c.arc(sx,HZ-30,56,0,7);c.fill();c.fillStyle='rgba(255,140,90,.5)';for(let i=0;i<5;i++)c.fillRect(sx-70,HZ-26+i*10,140,2+i*1.2);
      const co=((t*6+P.z*.2)%1600);c.drawImage(CLOUDS,-co,-10);c.drawImage(CLOUDS,1600-co,-10);
      const so=((cam.x*6)%800+800)%800;c.drawImage(SKYL,-400-so,HZ-128);c.drawImage(SKYL,1200-so,HZ-128);
      g=c.createLinearGradient(0,HZ,0,H+40);g.addColorStop(0,'rgb(236,120,110)');g.addColorStop(.15,'#3a1426');g.addColorStop(1,'#12060c');c.fillStyle=g;c.fillRect(-100,HZ,W+200,H);
      // street far below: road lines and car lights
      for(const car of cars){const z=car.z-cam.z;if(z<3||z>DRAW)continue;const p=pr(car.x,STREET+.5,car.z);if(p[1]>H+20)continue;const r=Math.max(1,F/z*.35);c.fillStyle=car.v>0?`rgba(255,80,70,${1-fogT(z)})`:`rgba(255,245,210,${1-fogT(z)})`;c.beginPath();c.arc(p[0]-r*1.4,p[1],r,0,7);c.arc(p[0]+r*1.4,p[1],r,0,7);c.fill()}
      // world, far to near
      const list=[...path.map(b=>({z:b.z0,b})),...sides[0].map(s=>({z:s.z0,s})),...sides[1].map(s=>({z:s.z0,s}))].sort((a,b)=>b.z-a.z);
      for(const it of list){if(it.z>cam.z+DRAW)continue;if(it.b)drawPath(it.b);else drawSide(it.s)}
      for(const k of coins){if(k.got)continue;const z=k.z-cam.z;if(z<.6||z>DRAW*.7)continue;const p=pr(k.x,k.y,k.z),r=Math.min(34,F/z*.32),sw=Math.abs(Math.cos(t*4+k.z));
        c.fillStyle=`rgba(255,200,80,${.3*(1-fogT(z))})`;c.beginPath();c.arc(p[0],p[1],r*1.4,0,7);c.fill();const cg=c.createLinearGradient(0,p[1]-r,0,p[1]+r);cg.addColorStop(0,'#fff0a0');cg.addColorStop(1,'#d98a1a');c.fillStyle=cg;c.beginPath();c.ellipse(p[0],p[1],r*sw+1,r,0,0,7);c.fill();
        c.fillStyle='rgba(150,80,10,.45)';c.beginPath();c.ellipse(p[0],p[1],r*sw*.5+.5,r*.55,0,0,7);c.fill()}
      for(const q of parts){const z=q.z-cam.z;if(z<.5)continue;const p=pr(q.x,q.y,q.z);c.fillStyle=`rgba(255,215,100,${1-q.t/.6})`;c.beginPath();c.arc(p[0],p[1],Math.max(1,F/z*.08),0,7);c.fill()}
      c.restore();
      // speed lines, hands, vignette
      if(!dead&&P.v>18){c.strokeStyle=`rgba(255,235,220,${(P.v-18)/40})`;c.lineWidth=2;for(let i=0;i<14;i++){const a=i/14*Math.PI*2+i,r0=180+((t*900+i*97)%260);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,HZ+Math.sin(a)*r0*.6);c.lineTo(W/2+Math.cos(a)*(r0+60),HZ+Math.sin(a)*(r0+60)*.6);c.stroke()}}
      hands(c);
      const vg=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,0,6,.55)');c.fillStyle=vg;c.fillRect(0,0,W,H);
      if(flash){c.fillStyle=`rgba(255,40,50,${flash*.45})`;c.fillRect(0,0,W,H)}
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(12,12,180,58,12);c.fill();c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.textAlign='left';c.fillText(dist+' m',26,40);c.fillStyle='#ffc857';c.font='14px Outfit,sans-serif';c.fillText('● '+coinN+' coins',26,60);
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(W-118,12,106,34,12);c.fill();c.fillStyle='#fff';c.font='15px "Russo One",sans-serif';c.textAlign='center';c.fillText(Math.round(P.v*3.6)+' km/h',W-65,35);
      if(hint>0){c.globalAlpha=Math.min(1,hint);c.font='15px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(W/2-260,H-118,520,56,12);c.fill();c.fillStyle='#fff';
        c.fillText('Swipe or use arrow keys:  ← → change lane  ·  ↑ or tap = jump  ·  ↓ = slide',W/2,H-95);c.fillStyle='#ffc857';c.fillText('Jump the gaps and crates, slide under the yellow pipes',W/2,H-74);c.globalAlpha=1}
      if(dead){c.font='34px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(deadMsg,W/2,H/2-30);c.fillStyle='#fff';c.fillText(deadMsg,W/2,H/2-30)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'rooftop',ctl:{pc:[['← →','Change lane'],['↑ / Space','Jump'],['↓','Slide']],touch:[['◀ ▶ or swipe','Change lane'],['▲ or tap','Jump'],['▼ or swipe down','Slide']]},pad:{l:[['◀','ArrowLeft'],['▶','ArrowRight']],r:[['▼','ArrowDown'],['▲','ArrowUp']]},name:'Rooftop Run',cat:'Action',isNew:true,make:rooftop,
  blurb:'First-person parkour across city rooftops at sunset. Leap the gaps, slide under pipes, dodge chimneys and grab the coins as the speed keeps rising.',
  how:'You see through the runner\'s eyes. Swipe left or right (or press the left and right arrows) to change lane. Swipe up, tap or press Up / Space to jump. Swipe down or press Down to slide. Jump over gaps and crates, slide under the yellow pipes, and move around chimneys. Each metre is 1 point and each coin is 10.',score:'Score',
  art:()=>frame('rooftop',`<rect width="320" height="200" fill="#e0533a" opacity=".45"/><circle cx="200" cy="70" r="26" fill="#ffe7a8"/>
    <path d="M0 96 L0 60 L30 60 L30 40 L60 40 L60 70 L90 70 L90 30 L120 30 L120 96Z M220 96 L220 50 L250 50 L250 70 L290 70 L290 40 L320 40 L320 96Z" fill="#4a1a44"/>
    <path d="M0 200 L120 100 L200 100 L320 200Z" fill="#544a50"/><path d="M110 100 L210 100 L210 96 L110 96Z" fill="#7a3242"/><path d="M60 0 L60 200 L0 200 L0 0Z M260 0 L260 200 L320 200 L320 0Z" fill="#3e4a66" opacity=".9"/>
    <path d="M124 110 L196 110 L196 116 L124 116Z" fill="#e6aa28"/><rect x="170" y="122" width="22" height="18" fill="#b07840"/>
    <circle cx="150" cy="130" r="6" fill="#ffc857"/><circle cx="150" cy="150" r="8" fill="#ffc857"/>
    <path d="M30 200 L60 150 L90 160 L80 200Z M290 200 L260 150 L230 160 L240 200Z" fill="#e11d2e"/><ellipse cx="62" cy="146" rx="16" ry="12" fill="#e0a37a"/><ellipse cx="258" cy="146" rx="16" ry="12" fill="#e0a37a"/>`,'#7a1a4e','#1e0a33')
});
