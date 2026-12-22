// Hoop Shot: aim the line at the hoop and let go to throw the basketball. 60 seconds, swishes and streaks score more.
function hoops(api){
  const W=800,H=500,FY=432,R=17,G=1500;let TIME=60;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  // arena background, drawn once
  const BG=mk(W,H,(c)=>{let g=c.createLinearGradient(0,0,0,FY);g.addColorStop(0,'#08030a');g.addColorStop(.6,'#1c0710');g.addColorStop(1,'#2c0b14');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let row=0;row<7;row++){const y=150+row*28,s=.55+row*.08;c.fillStyle=`rgb(${30+row*6},${10+row*2},${16+row*3})`;c.fillRect(0,y+10*s,W,30)}
    for(let i=0;i<9;i++){const x=20+i*92;c.fillStyle='#14060b';c.fillRect(x+40,0,3,40);const bg=c.createLinearGradient(x,40,x+80,40);bg.addColorStop(0,'#7e0c1e');bg.addColorStop(.5,'#e11d2e');bg.addColorStop(1,'#7e0c1e');c.fillStyle=i%2?bg:'#1c1c24';
      c.beginPath();c.moveTo(x+18,40);c.lineTo(x+66,40);c.lineTo(x+66,98);c.lineTo(x+42,112);c.lineTo(x+18,98);c.fill();c.fillStyle=i%2?'#fff':'#e11d2e';c.font='11px "Russo One",sans-serif';c.textAlign='center';c.fillText(['20','22','24','25','26'][i%5],x+42,64);c.font='8px Outfit,sans-serif';c.fillText('CHAMPS',x+42,78)}
    for(let x=10;x<W;x+=40){c.fillStyle='#22222a';c.fillRect(x,6,24,10);const lg=c.createRadialGradient(x+12,18,0,x+12,18,14);lg.addColorStop(0,'rgba(255,240,220,.9)');lg.addColorStop(1,'rgba(255,240,220,0)');c.fillStyle=lg;c.fillRect(x-4,4,32,30)}
    c.fillStyle='#14060b';c.fillRect(0,338,W,40);g=c.createLinearGradient(0,338,0,378);g.addColorStop(0,'#e11d2e');g.addColorStop(1,'#7e0c1e');c.fillStyle=g;c.fillRect(0,344,W,26);
    c.fillStyle='rgba(255,255,255,.85)';c.font='16px "Russo One",sans-serif';c.textAlign='center';for(let x=80;x<W;x+=220)c.fillText('CRIMZO',x,363);c.fillStyle='rgba(255,220,225,.6)';for(let x=190;x<W;x+=220)c.fillText('HOOP SHOT',x,363);
  });
  const SEATS=[];for(let row=0;row<7;row++){const y=150+row*28,s=.55+row*.08;for(let x=-10;x<W+10;x+=16*s+Math.random()*6)SEATS.push({x,y,s,row,shirt:Math.random()<.55?['#e11d2e','#b3101f','#ff4757','#fff'][rnd(4)]:`hsl(${Math.random()*360},${20+Math.random()*30}%,${25+Math.random()*25}%)`,skin:`hsl(${20+Math.random()*12},${30+Math.random()*25}%,${28+Math.random()*40}%)`,hair:['#1a1008','#3a2414','#6a4a2a','#c8a060','#111'][rnd(5)],sign:Math.random()<.08,ph:Math.random()*6})}
  const crowdFrame=up=>mk(W,360,(c)=>{for(const p of SEATS){const{x,y,s}=p,ok=up&&Math.random()<.7,dim=1-(6-p.row)*.07;c.globalAlpha=dim;
      c.fillStyle=p.shirt;c.beginPath();c.roundRect(x-8*s,y+5*s,16*s,18*s,5*s);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-8*s,y+15*s,16*s,8*s);
      c.strokeStyle=p.skin;c.lineWidth=3.2*s;c.lineCap='round';c.beginPath();if(ok){c.moveTo(x-6*s,y+8*s);c.lineTo(x-10*s,y-10*s);c.moveTo(x+6*s,y+8*s);c.lineTo(x+10*s,y-10*s)}else{c.moveTo(x-7*s,y+9*s);c.lineTo(x-4*s,y+18*s);c.moveTo(x+7*s,y+9*s);c.lineTo(x+4*s,y+18*s)}c.stroke();
      c.fillStyle=p.skin;c.beginPath();c.arc(x,y,5.5*s,0,7);c.fill();c.fillStyle=p.hair;c.beginPath();c.arc(x,y-1.5*s,5.7*s,Math.PI*1.05,Math.PI*1.95);c.fill();
      if(p.sign&&ok){c.fillStyle=['#ffc857','#fff','#e11d2e'][p.row%3];c.fillRect(x-9*s,y-22*s,18*s,10*s);c.fillStyle='#111';c.fillRect(x-6*s,y-18*s,12*s,2*s)}}c.globalAlpha=1});
  const CROWD=crowdFrame(false),CROWD2=crowdFrame(true);
  const BALLTEX=mk(64,64,(c)=>{for(let i=0;i<700;i++){c.fillStyle=Math.random()<.5?'rgba(80,25,0,.35)':'rgba(255,190,120,.25)';c.fillRect(Math.random()*64,Math.random()*64,1.4,1.4)}});
  const VIG=mk(W,H,(c)=>{const g=c.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.5,W*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,0,W,H)});
  const FLOOR=mk(W,H,(c)=>{let g=c.createLinearGradient(0,378,0,H);g.addColorStop(0,'#7a4a26');g.addColorStop(1,'#b27742');c.fillStyle=g;c.fillRect(0,378,W,H-378);
    for(let y=378,k=0;y<H;k++){const h=5+k*1.6;c.fillStyle=k%2?'rgba(0,0,0,.06)':'rgba(255,220,170,.05)';c.fillRect(0,y,W,h);c.fillStyle='rgba(40,18,6,.25)';c.fillRect(0,y,W,1);
      for(let x=(k*97)%180;x<W;x+=180+k*8)c.fillRect(x,y,1,h);y+=h}
    c.strokeStyle='rgba(255,240,230,.7)';c.lineWidth=3;c.beginPath();c.ellipse(700,445,250,36,0,Math.PI*.5,Math.PI*1.5);c.stroke();
    c.beginPath();c.moveTo(0,400);c.lineTo(W,400);c.stroke();
    c.fillStyle='rgba(225,29,46,.35)';c.beginPath();c.moveTo(620,400);c.lineTo(W,400);c.lineTo(W,480);c.lineTo(600,480);c.fill();
    g=c.createLinearGradient(0,378,0,430);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,378,W,52);
    c.fillStyle='rgba(255,255,255,.75)';c.font='30px "Russo One",sans-serif';c.textAlign='center';c.save();c.translate(300,452);c.scale(1,.35);c.globalAlpha=.25;c.fillText('CRIMZO ARENA',0,0);c.restore()});
  let aud=null,muted=store.get('mute',false);
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.55;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const amb=A.createBufferSource(),af=A.createBiquadFilter(),ag=A.createGain();amb.buffer=nb;amb.loop=true;af.type='bandpass';af.frequency.value=700;af.Q.value=.6;ag.gain.value=0;amb.connect(af).connect(ag).connect(M);amb.start();
    const burst=(f,q,dur,vol,type='bandpass',att=.005)=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.05)};
    const tone=(f,dur,vol,type='sine',f2)=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(t0);o.stop(t0+dur+.02)};
    return{A,M,amb:(v)=>ag.gain.setTargetAtTime(v,A.currentTime,.3),
      bounce:(v)=>{tone(110,.18,Math.min(.6,v),'sine',55);burst(300,1,.08,Math.min(.25,v*.4))},rim:()=>{tone(1250,.35,.12,'triangle');tone(1870,.25,.06,'triangle')},board:()=>{burst(500,1.5,.12,.3);tone(180,.12,.2,'square',90)},
      swish:()=>burst(3500,.8,.35,.35,'bandpass',.08),cheer:(k)=>{burst(1100,.4,1.8+k,.5+k*.2,'bandpass',.25);burst(2400,.5,1.4+k,.2,'bandpass',.3)},buzz:()=>tone(196,.9,.25,'square'),
      stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  let ball,rx,ry,hoopVY,t,left,score,streak,made,aim,parts,pops,net,touched,scored,flash,fire,shotT,cheer,jumbo;
  const newBall=()=>{ball={x:110+Math.random()*(rx-420),y:FY-R,vx:0,vy:0,rot:0,fly:false,rest:true};touched=false;scored=false;shotT=0};
  const pop=(text,col,x,y,size=30)=>pops.push({text,col,x,y,t:0,size});
  const moveHoop=()=>{rx=560+Math.random()*150;ry=175+Math.random()*80};
  const hit=(px,py,pr)=>{const dx=ball.x-px,dy=ball.y-py,d=Math.hypot(dx,dy);if(d<R+pr&&d>0){const nx=dx/d,ny=dy/d,vn=ball.vx*nx+ball.vy*ny;ball.x=px+nx*(R+pr);ball.y=py+ny*(R+pr);
    if(vn<0){ball.vx-=1.62*vn*nx;ball.vy-=1.62*vn*ny;ball.vx*=.92;ball.vy*=.92}if(Math.abs(vn)>60)aud?.rim();touched=true;net.k=Math.max(net.k,.4)}};
  const shotV=(x,y)=>{const dx=x-ball.x,dy=y-ball.y,l=Math.hypot(dx,dy)||1,q=Math.max(40,Math.min(330,l)),p=q*3.7;return{vx:dx/l*p,vy:dy/l*p,pc:(q-40)/290}};
  return{w:W,h:H,hover:true,
    reset(){TIME=DIFF.p(80,60,45);rx=650;ry=215;hoopVY=0;t=0;left=TIME;score=0;streak=0;made=0;aim=null;parts=[];pops=[];net={k:0,sw:0};flash=0;fire=0;cheer=0;jumbo=null;newBall();if(!aud)aud=makeAudio();aud?.A.resume?.();aud?.amb(.05)},
    ended(){aud?.buzz();aud?.amb(0)},destroy(){aud?.stop();aud=null},
    step(dt){t+=dt;cheer=Math.max(0,cheer-dt*.6);if(jumbo)jumbo.t+=dt;if(left>0)left=Math.max(0,left-dt);flash=Math.max(0,flash-dt*2);net.k=Math.max(0,net.k-dt*2.2);net.sw+=dt;
      if(made>=DIFF.p(18,10,4)){ry+=hoopVY*dt;if(!hoopVY)hoopVY=60;if(ry<160)hoopVY=Math.abs(hoopVY);if(ry>260)hoopVY=-Math.abs(hoopVY)}
      if(ball.fly){shotT+=dt;const n=4,h=dt/n;
        for(let i=0;i<n;i++){const py=ball.y;ball.vy+=G*h;ball.x+=ball.vx*h;ball.y+=ball.vy*h;ball.rot+=ball.vx*h/R;
          hit(rx-31,ry,3.5);hit(rx+31,ry,3.5);
          const bx=rx+46;if(ball.y>ry-112&&ball.y<ry+22&&ball.x+R>bx&&ball.x<bx+8){if(ball.vx>40)aud?.board();ball.x=bx-R;ball.vx=-Math.abs(ball.vx)*.6;touched=true}
          hit(bx+4,ry-112,4);
          if(!scored&&py<ry&&ball.y>=ry&&ball.vy>0&&ball.x>rx-27&&ball.x<rx+27){aud?.swish();scored=true;made++;streak++;api.ev?.('basket');api.ev?.('streak',streak);if(!touched)api.ev?.('swish');net.k=1;const sw=!touched,pts=(sw?3:2)*(streak>=3?2:1);api.add(pts);score+=pts;flash=1;
            pop(sw?'SWISH! +'+pts:'+'+pts,sw?'#ffc857':'#fff',rx,ry-40);if(streak==3)pop('ON FIRE x2','#ff4757',rx,ry-80,24);fire=streak>=3?1:0;cheer=1;aud?.cheer(sw?.6:0);jumbo={text:sw?'SWISH!':streak>=3?'ON FIRE!':['NICE!','BUCKET!','SCORE!'][rnd(3)],t:0};
            for(let k=0;k<26;k++)parts.push({x:rx,y:ry+30,vx:(Math.random()-.5)*360,vy:-Math.random()*300-80,t:0,c:['#ffc857','#ff4757','#fff'][k%3]});}
          if(scored&&ball.y>ry&&ball.y<ry+60){ball.vx*=.97}
          if(ball.y>FY-R){ball.y=FY-R;if(Math.abs(ball.vy)>90){aud?.bounce(Math.abs(ball.vy)/900);ball.vy=-ball.vy*.6;ball.vx*=.85}else ball.vy=0;ball.vx*=.995}
          if(ball.x<R){ball.x=R;ball.vx=Math.abs(ball.vx)*.6}if(ball.x>W-R){ball.x=W-R;ball.vx=-Math.abs(ball.vx)*.6}}
        const still=ball.y>=FY-R-1&&Math.abs(ball.vx)<30&&ball.vy==0;
        if(shotT>3.2||still||(shotT>1.2&&ball.y>=FY-R-1&&scored)){if(!scored){if(streak>=3)pop('Fire is out','#bfa5aa',ball.x,ball.y-60,18);streak=0;fire=0}
          if(scored&&made%5==0)moveHoop();if(left<=0)return api.end('Time up! '+made+' baskets');newBall()}}
      else if(left<=0)return api.end('Time up! '+made+' baskets');
      for(const p of parts){p.t+=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.t<1.2);
      for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1.3)},
    ptr(type,x,y){aud?.A.resume?.();if(type=='down'){aim={x,y,down:true};return}if(type=='move'){aim={x,y,down:aim?.down};return}
      if(type=='up'&&aim?.down&&!ball.fly){const v=shotV(aim.x,aim.y);ball.vx=v.vx;ball.vy=v.vy;ball.fly=true;ball.rest=false;aim.down=false}else if(aim)aim.down=false},
    key(k,down){if(down&&k=='KeyM'){muted=!muted;store.set('mute',muted);if(aud)aud.M.gain.value=muted?0:.55}},
    draw(c,dt){c.drawImage(BG,0,0);
      const bounceY=Math.abs(Math.sin(t*13))*7*cheer+Math.sin(t*2)*.8;c.save();c.beginPath();c.rect(0,120,W,218);c.clip();c.drawImage(cheer>.25&&Math.sin(t*14)>-.3?CROWD2:CROWD,0,-bounceY);c.restore();
      let g0=c.createLinearGradient(0,120,0,360);g0.addColorStop(0,'rgba(8,3,10,.8)');g0.addColorStop(.6,'rgba(8,3,10,.15)');g0.addColorStop(1,'rgba(8,3,10,0)');c.fillStyle=g0;c.fillRect(0,120,W,218);
      if(cheer>.2){for(let i=0;i<4;i++){if(Math.random()<cheer*.5){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(Math.random()*W,170+Math.random()*150,2+Math.random()*2,0,7);c.fill()}}}
      c.drawImage(FLOOR,0,0);
      c.save();c.globalCompositeOperation='lighter';for(let x=30;x<W;x+=120){const g=c.createLinearGradient(0,380,0,H);g.addColorStop(0,'rgba(255,230,200,.12)');g.addColorStop(1,'rgba(255,230,200,0)');c.fillStyle=g;c.fillRect(x-8,380,16,H-380)}c.restore();
      {const bx=rx+46;c.save();c.beginPath();c.rect(0,FY-4,W,H);c.clip();c.translate(0,2*FY);c.scale(1,-1);c.globalAlpha=.14;c.fillStyle='#e11d2e';c.fillRect(bx+28,FY-150,30,150);c.fillStyle='#9aa0aa';c.fillRect(bx+32,ry-60,22,FY-ry+60);
        if(ball.y<FY){c.fillStyle='#f2711c';c.beginPath();c.arc(ball.x,ball.y,R,0,7);c.fill()}c.restore()}
      // moving spotlights
      c.save();c.globalCompositeOperation='lighter';for(const [bx,ph] of [[160,0],[640,2]]){const a=Math.sin(t*.5+ph)*.25;const g=c.createLinearGradient(bx,0,bx,FY);g.addColorStop(0,'rgba(255,120,140,.16)');g.addColorStop(1,'rgba(255,120,140,0)');
        c.fillStyle=g;c.beginPath();c.moveTo(bx-10,0);c.lineTo(bx+10,0);c.lineTo(bx+Math.sin(a)*500+90,FY);c.lineTo(bx+Math.sin(a)*500-90,FY);c.fill()}
      for(let i=0;i<6;i++){const x=(i*137+40)%W,y=165+((i*53)%150);if(Math.sin(t*3+i*7)>.96){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x,y,2.5,0,7);c.fill()}}c.restore();
      // scoreboard
      c.fillStyle='#1c1c22';c.fillRect(398,0,4,14);c.fillStyle='#0a0406';c.beginPath();c.roundRect(268,12,264,96,12);c.fill();c.strokeStyle='#4a4d55';c.lineWidth=3;c.stroke();
      c.fillStyle='#e11d2e';c.fillRect(272,88,256,16);c.save();c.beginPath();c.rect(272,88,256,16);c.clip();c.fillStyle='#fff';c.font='11px "Russo One",sans-serif';c.textAlign='left';const tk='CRIMZO ARENA  ★  HOOP SHOT  ★  MAKE SOME NOISE!  ★  ';const tw=c.measureText(tk).width;const ox=-(t*60%tw);c.fillText(tk+tk+tk,272+ox,100);c.restore();
      const jb=jumbo&&jumbo.t<1.6;if(jb){c.save();c.beginPath();c.rect(272,16,256,72);c.clip();const jg=c.createLinearGradient(272,0,528,0);jg.addColorStop(0,'#7e0c1e');jg.addColorStop(.5,'#ff4757');jg.addColorStop(1,'#7e0c1e');c.fillStyle=jg;c.fillRect(272,16,256,72);
        c.fillStyle='#fff';c.font='40px "Russo One",sans-serif';c.textAlign='center';const sc=1+Math.max(0,.3-jumbo.t)*2;c.translate(400,66);c.scale(sc,sc);c.fillText(jumbo.text,0,0);c.restore()}
      c.textAlign='center';c.font='34px "Russo One",sans-serif';c.fillStyle='#ff4757';c.shadowColor='#ff4757';c.shadowBlur=12;if(!jb)c.fillText(String(score).padStart(3,'0'),360,70);
      c.fillStyle=left<10?'#ffc857':'#6cff9a';c.shadowColor=c.fillStyle;if(!jb){c.fillText(Math.ceil(left),448,70);c.shadowBlur=0;c.font='10px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('POINTS',360,34);c.fillText('TIME',448,34)}c.shadowBlur=0;
      // hoop: pole, backboard
      const bx=rx+46;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(bx+50,FY+6,70,10,0,0,7);c.fill();
      let g=c.createLinearGradient(bx+30,0,bx+56,0);g.addColorStop(0,'#3a3d44');g.addColorStop(.4,'#8b8f99');g.addColorStop(1,'#2a2c31');c.fillStyle=g;c.fillRect(bx+32,ry-60,22,FY-ry+60);
      c.fillRect(bx+8,ry-60,30,10);c.fillStyle='#e11d2e';c.fillRect(bx+28,FY-150,30,150);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(bx+30,FY-150,5,150);
      g=c.createLinearGradient(bx,ry-112,bx+10,ry+22);g.addColorStop(0,'rgba(230,240,255,.55)');g.addColorStop(1,'rgba(160,180,210,.35)');c.fillStyle=g;c.fillRect(bx,ry-112,9,134);
      c.strokeStyle='#e8ecf2';c.lineWidth=2;c.strokeRect(bx,ry-112,9,134);c.fillStyle='#e11d2e';c.fillRect(bx-1,ry-52,11,4);c.fillRect(bx-1,ry-8,11,3);
      if(fire||streak>=2){c.save();c.shadowColor='#ff3b50';c.shadowBlur=18;c.strokeStyle=`rgba(255,${fire?90:160},${fire?60:170},${.6+.4*Math.sin(t*10)})`;c.lineWidth=2.5;c.strokeRect(bx-1,ry-113,11,136);c.restore()}
      c.fillStyle='#0a0406';c.beginPath();c.roundRect(bx-10,ry-142,34,24,5);c.fill();c.strokeStyle='#3a3d44';c.lineWidth=2;c.stroke();c.fillStyle=left<10?'#ffc857':'#ff3b50';c.shadowColor=c.fillStyle;c.shadowBlur=8;c.font='15px "Russo One",sans-serif';c.textAlign='center';c.fillText(Math.ceil(left),bx+7,ry-124);c.shadowBlur=0;
      // rim back half and back of net
      const rimC=flash?'#ffd27a':'#ff6a2a';c.strokeStyle='#a33a10';c.lineWidth=4;c.beginPath();c.ellipse(rx,ry,32,6,0,Math.PI,Math.PI*2);c.stroke();
      c.strokeStyle='#888';c.lineWidth=3;c.beginPath();c.moveTo(rx+32,ry);c.lineTo(bx,ry-2);c.stroke();
      const netPts=(side)=>{const pts=[];for(let i=0;i<=6;i++){const u=i/6,a=Math.PI*(side?u:1+u),x0=rx+Math.cos(a)*30,bul=Math.sin(net.sw*8)*net.k*6,x1=rx+Math.cos(a)*(18-net.k*4)+bul,y1=ry+56+net.k*12;pts.push([x0,ry+Math.sin(a)*5,x1,y1])}return pts};
      c.strokeStyle='rgba(220,220,230,.45)';c.lineWidth=1.5;for(const [x0,y0,x1,y1] of netPts(0)){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2-(x1-x0)*.3,(y0+y1)/2,x1,y1);c.stroke()}
      // aim line: from the ball to your finger or mouse
      if(aim&&!ball.fly){const v=shotV(aim.x,aim.y),col=v.pc>.85?'#ff4757':v.pc>.45?'#ffc857':'#6cff9a';
        c.save();c.lineCap='round';c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=8;c.beginPath();c.moveTo(ball.x,ball.y);c.lineTo(aim.x,aim.y);c.stroke();c.strokeStyle=col;c.lineWidth=4;c.shadowColor=col;c.shadowBlur=12;c.stroke();c.shadowBlur=0;
        c.fillStyle=col;c.beginPath();c.arc(aim.x,aim.y,aim.down?10:7,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
        for(let i=1;i<22;i++){const tt=i*.03,x=ball.x+v.vx*tt,y=ball.y+v.vy*tt+G*tt*tt/2;if(y>FY)break;c.fillStyle=`rgba(255,255,255,${.85-i*.035})`;c.beginPath();c.arc(x,y,3.6-i*.1,0,7);c.fill()}
        c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(ball.x-42,ball.y+26,84,12,6);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(ball.x-40,ball.y+28,80*Math.max(.05,v.pc),8,4);c.fill();c.restore()}
      // ball shadow + ball
      {const ry2=FY+(FY-ball.y)*.45+8;if(ry2<H+R){c.globalAlpha=.16;c.fillStyle='#f2711c';c.beginPath();c.ellipse(ball.x,ry2,R,R*.6,0,0,7);c.fill();c.globalAlpha=1}}
      const hgt=FY-R-ball.y,ss=Math.max(.3,1-hgt/400);c.fillStyle=`rgba(0,0,0,${.45*ss})`;c.beginPath();c.ellipse(ball.x+hgt*.05,FY+2,R*1.2*ss+4,5*ss,0,0,7);c.fill();
      if(fire&&ball.fly){for(let i=0;i<3;i++)parts.push({x:ball.x+(Math.random()-.5)*16,y:ball.y+(Math.random()-.5)*16,vx:-ball.vx*.1,vy:-60,t:.6,c:'#ff7a2a',fire:1})}
      c.save();c.translate(ball.x,ball.y);if(fire){c.shadowColor='#ff5a1f';c.shadowBlur=24}
      g=c.createRadialGradient(-6,-7,2,0,0,R);g.addColorStop(0,'#ffb067');g.addColorStop(.55,'#f2711c');g.addColorStop(1,'#9c3a08');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.shadowBlur=0;
      c.save();c.clip();c.rotate(ball.rot);c.drawImage(BALLTEX,-R,-R,R*2,R*2);c.strokeStyle='#2a1206';c.lineWidth=1.6;c.beginPath();c.moveTo(-R,0);c.lineTo(R,0);c.moveTo(0,-R);c.lineTo(0,R);c.stroke();
      c.beginPath();c.arc(-R*1.25,0,R*.95,-1,1);c.stroke();c.beginPath();c.arc(R*1.25,0,R*.95,Math.PI-1,Math.PI+1);c.stroke();c.restore();
      c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(-6,-8,6,3.5,-.6,0,7);c.fill();c.restore();
      // front net and rim
      c.strokeStyle='rgba(245,245,250,.85)';c.lineWidth=1.8;const fp=netPts(1);for(const [x0,y0,x1,y1] of fp){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2,x1,y1);c.stroke()}
      for(let r=1;r<4;r++){c.beginPath();fp.forEach(([x0,y0,x1,y1],i)=>{const u=r/4,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(i+r)*1.5;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
      c.strokeStyle=rimC;c.lineWidth=5;c.beginPath();c.ellipse(rx,ry,32,6,0,0,Math.PI);c.stroke();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.5;c.beginPath();c.ellipse(rx,ry-1,32,6,0,.3,Math.PI-.3);c.stroke();
      for(const p of parts){c.globalAlpha=Math.max(0,1-p.t/1.2);c.fillStyle=p.c;if(p.fire){c.beginPath();c.arc(p.x,p.y,5*(1.2-p.t),0,7);c.fill()}else c.fillRect(p.x,p.y,5,5)}c.globalAlpha=1;
      for(const p of pops){const a=Math.min(1,(1.3-p.t)*3);c.globalAlpha=a;c.font=p.size+'px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(p.text,p.x,p.y-p.t*50);c.fillStyle=p.col;c.fillText(p.text,p.x,p.y-p.t*50)}c.globalAlpha=1;
      c.drawImage(VIG,0,0);
      c.textAlign='left';c.font='14px Outfit,sans-serif';c.fillStyle='#ffd9dd';c.fillText('Baskets '+made,16,30);if(streak>1){c.fillStyle='#ffc857';c.fillText('Streak '+streak,16,50)}
      if(t<4&&!ball.fly&&made==0){c.textAlign='center';c.font='17px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(W/2-270,117,540,34,10);c.fill();c.fillStyle='#fff';c.fillText('Point the line at the hoop. Further away = more power. Let go to shoot!',W/2,140);c.textAlign='left'}}};
}

CRIMZO.add({id:'hoops',ctl:{pc:[['Move mouse','Aim the line'],['Click','Shoot']],touch:[['Touch & slide','Aim the line'],['Let go','Shoot']]},name:'Hoop Shot',cat:'Sports',make:hoops,
  blurb:'Shoot hoops in a packed arena. Swishes, streaks and a moving hoop. How many can you sink in 60 seconds?',
  how:'Touch the screen (or move the mouse) and a line comes out of the ball. Point the line at the hoop: the further your finger is from the ball, the harder the throw. The dots show where the ball will go. Let go (or click) to shoot. A basket is 2 points, a swish (no rim) is 3. Make 3 in a row to go ON FIRE for double points. The hoop moves every 5 baskets.',score:'Points',
  art:()=>frame('hoops',`<rect y="140" width="320" height="60" fill="#9a6234"/><path d="M0 150 H320" stroke="#fff" stroke-width="2" opacity=".6"/><rect y="118" width="320" height="22" fill="#e11d2e"/>
    <rect x="250" y="40" width="6" height="70" fill="#dfe6f0" opacity=".8"/><rect x="262" y="60" width="10" height="80" fill="#6b6f78"/><ellipse cx="226" cy="84" rx="24" ry="5" fill="none" stroke="#ff6a2a" stroke-width="4"/>
    <path d="M203 85 L212 118 M215 87 L218 118 M226 89 L226 118 M237 87 L234 118 M249 85 L240 118" stroke="#eee" stroke-width="1.5"/>
    <circle cx="120" cy="70" r="18" fill="#f2711c"/><path d="M102 70 H138 M120 52 V88 M106 58 Q114 70 106 82 M134 58 Q126 70 134 82" stroke="#2a1206" stroke-width="1.5" fill="none"/>
    <path d="M60 140 Q80 70 112 66" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" fill="none" opacity=".7"/>`,'#3a0c18','#0a0306')
});
