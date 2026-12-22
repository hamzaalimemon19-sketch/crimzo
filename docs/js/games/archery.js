// Bullseye: archery in a summer meadow. Drag back to draw the bow, watch the wind, hit the gold.
function archery(api){
  const W=800,H=450,GY=380,GR=520,ARROWS=10,TR=54,BX=112,BY=300;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const BG=mk(W,H,(c)=>{let g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#3d7fd6');g.addColorStop(.7,'#a9d4f5');g.addColorStop(1,'#e8f4ff');c.fillStyle=g;c.fillRect(0,0,W,H);
    g=c.createRadialGradient(660,70,10,660,70,170);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.15,'rgba(255,245,200,.8)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(480,-100,360,340);
    const hills=(base,amp,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,GY);for(let x=0;x<=W;x+=10)c.lineTo(x,base-amp*(.5+.3*Math.sin(x*.006+seed)+.2*Math.sin(x*.017+seed*3)));c.lineTo(W,GY);c.fill()};
    hills(270,120,'#9fb8d6',1);hills(300,80,'#7fa37a',2.5);
    for(let i=0;i<40;i++){const x=Math.random()*W,y=300+Math.random()*30,s=.4+Math.random()*.5;c.fillStyle='#4f7a46';c.beginPath();c.ellipse(x,y-12*s,9*s,14*s,0,0,7);c.fill()}
    hills(330,40,'#6c9a55',4);
    g=c.createLinearGradient(0,330,0,H);g.addColorStop(0,'#6fae4e');g.addColorStop(1,'#3f7a2e');c.fillStyle=g;c.fillRect(0,GY-30,W,H);
    c.fillStyle=g;c.beginPath();c.moveTo(0,GY-20);for(let x=0;x<=W;x+=20)c.lineTo(x,GY-24+Math.sin(x*.02)*6);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    for(let i=0;i<1600;i++){const x=Math.random()*W,y=GY-20+Math.random()*(H-GY+20),l=3+Math.random()*6*(y-GY+40)/90;c.strokeStyle=`hsla(${90+Math.random()*30},50%,${25+Math.random()*25}%,.7)`;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*3,y-l);c.stroke()}
    for(let i=0;i<30;i++){const x=Math.random()*W,y=GY+Math.random()*(H-GY);c.fillStyle=['#fff','#ffd84a','#ff6b8a'][i%3];c.beginPath();c.arc(x,y,2,0,7);c.fill()}
    // big tree on the left
    c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(40,GY+12,110,16,0,0,7);c.fill();
    g=c.createLinearGradient(20,0,46,0);g.addColorStop(0,'#3a2414');g.addColorStop(1,'#6a4428');c.fillStyle=g;c.beginPath();c.moveTo(18,GY+8);c.lineTo(26,180);c.lineTo(40,180);c.lineTo(48,GY+8);c.fill();
    for(const [x,y,r,l] of [[0,150,70,30],[60,130,60,38],[30,90,62,42],[-10,90,50,34],[80,180,46,32]]){c.fillStyle=`hsl(110,40%,${l-10}%)`;c.beginPath();c.arc(x+6,y+8,r,0,7);c.fill();c.fillStyle=`hsl(105,45%,${l}%)`;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=`hsla(90,55%,${l+15}%,.6)`;c.beginPath();c.arc(x-r*.3,y-r*.35,r*.45,0,7);c.fill()}});
  const CLD=mk(1600,180,(c)=>{for(let k=0;k<7;k++){const cx=k*230+Math.random()*100,cy=40+Math.random()*90;for(let i=0;i<9;i++){const x=cx+i*14-56+Math.random()*10,y=cy-Math.sin(i/8*Math.PI)*22+Math.random()*6,r=18+Math.sin(i/8*Math.PI)*16;
    const g=c.createRadialGradient(x-r*.3,y-r*.4,2,x,y,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(225,235,248,.85)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}});
  let t,n,tx,ty,ty0,wind,drag,arrow,stuck,ground,pops,zoom,score,endT,hits,parts,gust,nextT=0,left,balloons,balT,streak,fireOn,popped,slow=1;
  let aud=null,muted=store.get('mute',false);
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.6;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const burst=(f,q,dur,vol,type='bandpass')=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.05)};
    const tone=(f,dur,vol,type='sine',f2,dl=0)=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime+dl;o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(.0001,A.currentTime);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(A.currentTime);o.stop(t0+dur+.02)};
    return{A,M,twang:()=>{tone(220,.35,.25,'triangle',140);burst(1800,1,.25,.15)},whoosh:()=>burst(900,.6,.5,.12),thunk:()=>{tone(130,.15,.5,'sine',60);burst(400,1,.1,.4)},
      pop:()=>{burst(2500,.7,.12,.6,'highpass');tone(600,.06,.2,'square',200)},ding:(k)=>{[0,1,2].slice(0,k).forEach(i=>tone(660*Math.pow(1.26,i),.4,.15,'sine',0,i*.09))},miss:()=>tone(160,.25,.15,'sawtooth',90),stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  const BCOL=[['#ff4757','#a3121f'],['#3d9bff','#1a5fb0'],['#5ee07a','#1f8a3a'],['#c77dff','#6a2aa0'],['#ff9a3d','#b8560e']];
  const ORG=[BX+20,280];
  const setup=()=>{if(stuck)stuck.length=0;tx=470+Math.min(9,n)*28+Math.random()*30;ty0=GY-120-Math.random()*40;ty=ty0;wind=(Math.random()-.5)*(30+n*14)*DIFF.p(.4,1,1.6)};
  const pop=(text,col,x,y,size=28)=>pops.push({text,col,x,y,t:0,size});
  const vel=()=>{const dx=drag.x-ORG[0],dy=drag.y-ORG[1],d=Math.hypot(dx,dy);if(d<20||dx<5)return null;const q=Math.max(40,Math.min(340,d)),a=Math.atan2(dy,dx),s=360+(q-40)*2.9;return{vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:(q-40)*.5,a,q}};
  const arrowShape=(c,x,y,a,len=46)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#6a4428';c.lineWidth=3;c.beginPath();c.moveTo(-len,0);c.lineTo(0,0);c.stroke();c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();c.moveTo(-len,-1);c.lineTo(-4,-1);c.stroke();
    c.fillStyle='#b9c0c9';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-4);c.lineTo(-3,4);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-len+12,0);c.lineTo(-len-1,-7);c.lineTo(-len+3,0);c.lineTo(-len-1,7);c.fill();c.fillStyle='#fff';c.fillRect(-len+4,-1,8,2);c.restore()};
  const RING=['#f4f4f4','#f4f4f4','#222','#222','#2a8fe0','#2a8fe0','#e8262f','#e8262f','#ffd23a','#ffd23a'];
  const target=(c,x,y,sc)=>{// side-ish view, the face turned towards the archer
    c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+20,GY+4,46,7,0,0,7);c.fill();
    c.strokeStyle='#6a4428';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x+10,y);c.lineTo(x-14,GY+2);c.moveTo(x+10,y);c.lineTo(x+40,GY+2);c.moveTo(x+12,y+20);c.lineTo(x+20,GY+2);c.stroke();
    for(let k=12;k>=0;k-=2){c.fillStyle=k?`hsl(38,${45+k}%,${44-k*1.2}%)`:'#d8b878';c.beginPath();c.ellipse(x+5+k,y,18*sc,TR+5,0,0,7);c.fill()}
    c.save();c.beginPath();c.ellipse(x+5,y,18*sc,TR+5,0,0,7);c.clip();c.strokeStyle='rgba(120,80,30,.35)';c.lineWidth=1;for(let k=-TR;k<TR;k+=4){c.beginPath();c.moveTo(x-20,y+k);c.lineTo(x+30,y+k+3);c.stroke()}c.restore();
    for(let i=0;i<10;i++){const r=TR*(1-i/10);c.fillStyle=RING[i];c.beginPath();c.ellipse(x,y,r*.3*sc,r,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.8;c.stroke()}
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x-3,y-TR*.4,TR*.1,TR*.4,0,0,7);c.fill();c.fillStyle='rgba(0,0,0,.55)';c.font='bold 8px Arial';c.textAlign='center';c.fillText('10',x,y+3)};
  return{w:W,h:H,hover:true,
    reset(){t=0;n=0;score=0;drag=null;arrow=null;stuck=[];ground=[];pops=[];zoom=null;endT=0;hits=[];parts=[];gust=0;nextT=0;left=10;balloons=[];balT=1;streak=0;fireOn=false;popped=0;slow=1;setup();if(!aud)aud=makeAudio();aud?.A.resume?.()},
    destroy(){aud?.stop();aud=null},
    step(dt){const tgt=arrow&&arrow.x>tx-150&&arrow.x<tx+10&&Math.abs(arrow.y-ty)<TR+50?.3:1;slow+=(tgt-slow)*Math.min(1,dt*12);dt*=slow;t+=dt;gust+=dt;
      balT-=dt;if(balT<=0){balT=.9+Math.random()*1.3;const gold=Math.random()<.14;balloons.push({x:250+Math.random()*(tx-330),y:H+30,vy:-(45+Math.random()*40),ph:Math.random()*6,gold,c:gold?['#ffe066','#c98a00']:BCOL[rnd(BCOL.length)]})}
      for(const b of balloons){b.y+=b.vy*dt;b.x+=Math.sin(t*1.5+b.ph)*12*dt+wind*.04*dt}balloons=balloons.filter(b=>b.y>-60&&!b.dead);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1.4);if(zoom)zoom.t+=dt;
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt}parts=parts.filter(p=>p.t<.7);
      if(n>=4){ty=ty0+Math.sin(t*(.8+n*.08))*Math.min(70,(n-3)*14);for(const s of stuck)s.y=ty+s.dy}
      if(endT>0){endT-=dt;if(endT<=0)return api.end(`${hits.filter(h=>h==10).length} bullseyes · ${popped} balloons`)}
      if(arrow){const s=6,h=dt/s;for(let i=0;i<s;i++){const px=arrow.x;arrow.vx+=wind*h;arrow.vy+=GR*h;arrow.x+=arrow.vx*h;arrow.y+=arrow.vy*h;arrow.a=Math.atan2(arrow.vy,arrow.vx);
          arrow.trail.push([arrow.x,arrow.y]);if(arrow.trail.length>26)arrow.trail.shift();
          for(const b of balloons)if(!b.dead&&Math.hypot(arrow.x-b.x,arrow.y-b.y)<20){b.dead=1;popped++;api.ev?.('balloon');const pts=(b.gold?20:5)*(arrow.fire?2:1);score+=pts;api.add(pts);aud?.pop();
            if(b.gold){left++;pop('GOLD! +'+pts+'  +1 arrow','#ffd23a',b.x,b.y-20,24)}else pop('POP +'+pts,'#fff',b.x,b.y-20,22);for(let k=0;k<16;k++){const a=k/16*6.28;parts.push({x:b.x,y:b.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,t:0,c:b.c[0]})}}
          if(px<tx&&arrow.x>=tx){const dy=arrow.y-ty;if(Math.abs(dy)<=TR){const side=(Math.random()-.5)*TR*.16,d=Math.hypot(dy,side),ring=Math.max(1,10-Math.floor(d/(TR/10))),pts=ring*(arrow.fire?2:1);
              stuck.push({x:tx,dy,y:arrow.y,a:arrow.a});hits.push(ring);if(ring==10)api.ev?.('bullseye');score+=pts;api.add(pts);zoom={dy,side,pts,t:0};aud?.thunk();aud?.ding(ring==10?3:ring>=8?2:1);
              if(ring>=8){streak++;if(streak==3&&!fireOn){fireOn=true;pop('FIRE ARROWS! x2','#ff7a2a',W/2,150,30)}}else{streak=0;fireOn=false}
              if(ring==10){left++;pop('+1 arrow','#6cff9a',tx,ty-TR-60,20)}
              pop(ring==10?'BULLSEYE! +'+pts:'+'+pts,ring==10?'#ffd23a':ring>=7?'#fff':'#ffd9dd',tx,ty-TR-20,ring==10?34:28);
              for(let k=0;k<12;k++)parts.push({x:tx,y:arrow.y,vx:-Math.random()*200,vy:(Math.random()-.5)*200,t:0,c:'#c9a46a'});arrow=null;break}}
          if(arrow.y>=GY+Math.min(30,(arrow.x/W)*20)){ground.push({x:arrow.x,y:arrow.y,a:arrow.a});hits.push(0);streak=0;fireOn=false;aud?.miss();pop('Miss','#ffd9dd',arrow.x,arrow.y-40,24);for(let k=0;k<8;k++)parts.push({x:arrow.x,y:arrow.y,vx:(Math.random()-.5)*160,vy:-Math.random()*160,t:0,c:'#5a3a1a'});arrow=null;break}
          if(arrow.x>W+60||arrow.x<-60||arrow.y<-400){hits.push(0);streak=0;fireOn=false;pop('Miss','#ffd9dd',W-80,200,24);arrow=null;break}}
        if(!arrow){n++;if(left<=0)endT=1.8;else nextT=1}}
      if(!arrow&&nextT>0){nextT-=dt;if(nextT<=0&&left>0){setup();zoom=null}}},
    ptr(type,x,y){aud?.A.resume?.();if(type=='down'){drag={x,y,down:true};return}if(type=='move'){drag={x,y,down:drag?.down};return}
      if(type=='up'){const was=drag?.down;if(drag)drag.down=false;if(!was||arrow||endT>0||nextT>0||left<=0)return;const v=vel();if(!v)return;left--;arrow={x:ORG[0]+Math.cos(v.a)*50,y:ORG[1]+Math.sin(v.a)*50,vx:v.vx,vy:v.vy,a:v.a,trail:[],fire:fireOn};aud?.twang();aud?.whoosh()}},
    key(k,down){if(down&&k=='KeyM'){muted=!muted;store.set('mute',muted);if(aud)aud.M.gain.value=muted?0:.6}},
    draw(c,dt){c.drawImage(BG,0,0);const o=(t*8)%800;c.drawImage(CLD,-o,0);c.drawImage(CLD,1600-o,0);
      target(c,tx,ty,1);for(const s of stuck){c.save();c.beginPath();c.rect(s.x-60,0,60,H);c.clip();arrowShape(c,s.x+8,s.y,s.a);c.restore()}
      for(const s of ground){c.save();c.beginPath();c.rect(0,0,W,s.y);c.clip();arrowShape(c,s.x+10,s.y+6,s.a);c.restore()}
      for(const b of balloons){const sw=Math.sin(t*2+b.ph)*.12;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.beginPath();c.moveTo(b.x,b.y+22);c.quadraticCurveTo(b.x+8*Math.sin(t*3+b.ph),b.y+40,b.x,b.y+58);c.stroke();
        c.save();c.translate(b.x,b.y);c.rotate(sw);const g=c.createRadialGradient(-6,-8,2,0,0,22);g.addColorStop(0,'#fff');g.addColorStop(.25,b.c[0]);g.addColorStop(1,b.c[1]);c.fillStyle=g;c.beginPath();c.ellipse(0,0,16,20,0,0,7);c.fill();
        c.fillStyle=b.c[1];c.beginPath();c.moveTo(-3,20);c.lineTo(3,20);c.lineTo(0,24);c.fill();if(b.gold){c.fillStyle='#fff';c.font='12px "Russo One",sans-serif';c.textAlign='center';c.fillText('★',0,5)}c.restore()}
      // windsock
      const wx=tx+70,wy=GY-120,wk=wind/150;c.strokeStyle='#ddd';c.lineWidth=3;c.beginPath();c.moveTo(wx,GY+2);c.lineTo(wx,wy);c.stroke();
      c.save();c.translate(wx,wy+4);const dir=wind>=0?1:-1,len=14+Math.min(1,Math.abs(wk))*40;for(let i=0;i<4;i++){const x0=dir*i*len/4,x1=dir*(i+1)*len/4,dr=(1-Math.min(1,Math.abs(wk)))*i*5+Math.sin(t*8+i)*2;
        c.fillStyle=i%2?'#fff':'#e8262f';c.beginPath();c.moveTo(x0,-7+i*.8+dr*.5);c.lineTo(x1,-6+i*.8+dr);c.lineTo(x1,6-i*.8+dr);c.lineTo(x0,7-i*.8+dr*.5);c.fill()}c.restore();
      // archer
      const can=!arrow&&!(nextT>0)&&left>0&&endT<=0,v=drag&&can?vel():null,pull=v?v.l/150:0,aim=v?v.a:(arrow?-.2:-.12);
      c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(BX-4,GY+8,44,8,0,0,7);c.fill();c.lineCap='round';c.lineJoin='round';
      const hx=BX-20,hy=GY-62,LG=(x0,x1,a,b)=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,a);g.addColorStop(1,b);return g};
      // quiver on the back
      c.save();c.translate(hx-14,hy-38);c.rotate(-.35);c.fillStyle=LG(-7,7,'#4a2a14','#8a5a30');c.beginPath();c.roundRect(-7,0,14,40,4);c.fill();c.strokeStyle='#c8a060';c.lineWidth=1.5;c.beginPath();c.moveTo(-7,8);c.lineTo(7,8);c.moveTo(-7,32);c.lineTo(7,32);c.stroke();
        for(let i=0;i<4;i++){c.strokeStyle='#6a4428';c.lineWidth=2;c.beginPath();c.moveTo(-4+i*2.6,0);c.lineTo(-4+i*2.6,-10);c.stroke();c.fillStyle=i%2?'#fff':'#e11d2e';c.beginPath();c.moveTo(-4+i*2.6,-6);c.lineTo(-7+i*2.6,-14);c.lineTo(-1+i*2.6,-14);c.fill()}c.restore();
      // legs with boots
      for(const [d,k] of [[-1,0],[1,1]]){c.strokeStyle=k?'#34445f':'#2a3850';c.lineWidth=12;c.beginPath();c.moveTo(hx+d*4,hy);c.lineTo(hx+d*13,GY-30);c.lineTo(hx+d*16,GY-6);c.stroke();
        c.strokeStyle='#4a2c16';c.lineWidth=12;c.beginPath();c.moveTo(hx+d*15,GY-16);c.lineTo(hx+d*16,GY-4);c.stroke();c.fillStyle='#3a2210';c.beginPath();c.roundRect(hx+d*16-(d<0?12:4),GY-6,17,9,3);c.fill();c.fillStyle='rgba(255,255,255,.15)';c.fillRect(hx+d*16-(d<0?12:4),GY-6,17,2)}
      // tunic + leather vest + belt
      c.fillStyle=LG(hx-15,hx+15,'#8a0c1e','#ff4a5c');c.beginPath();c.moveTo(hx-14,hy+8);c.lineTo(hx-11,hy-48);c.quadraticCurveTo(hx+2,hy-55,hx+13,hy-47);c.lineTo(hx+15,hy+8);c.closePath();c.fill();
      c.fillStyle=LG(hx-12,hx+12,'#4a2a14','#8a5a30');c.beginPath();c.moveTo(hx-12,hy+2);c.lineTo(hx-10,hy-44);c.lineTo(hx-2,hy-46);c.lineTo(hx+2,hy+2);c.closePath();c.fill();c.beginPath();c.moveTo(hx+5,hy+2);c.lineTo(hx+7,hy-46);c.lineTo(hx+12,hy-44);c.lineTo(hx+13,hy+2);c.closePath();c.fill();
      c.fillStyle='#2a1808';c.fillRect(hx-14,hy-6,29,6);c.fillStyle='#d8b060';c.fillRect(hx-2,hy-6,6,6);
      // head: neck, face, ear, hair, hat with feather
      c.fillStyle='#d8a07a';c.fillRect(hx-2,hy-56,8,8);c.fillStyle='#f0c098';c.beginPath();c.ellipse(hx+3,hy-64,10,11.5,0,0,7);c.fill();c.fillStyle='#d8a07a';c.beginPath();c.ellipse(hx-4,hy-63,2.6,3.6,0,0,7);c.fill();
      c.fillStyle='#e0a888';c.beginPath();c.moveTo(hx+12,hy-65);c.lineTo(hx+15,hy-60);c.lineTo(hx+11,hy-59);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(hx+8.5,hy-65,2.4,1.8,0,0,7);c.fill();c.fillStyle='#2a1a10';c.beginPath();c.arc(hx+9.2,hy-65,1.3,0,7);c.fill();
      c.strokeStyle='#3a2414';c.lineWidth=1.5;c.beginPath();c.moveTo(hx+6,hy-69);c.lineTo(hx+11,hy-69.5);c.stroke();c.strokeStyle='#b06a50';c.beginPath();c.moveTo(hx+8,hy-57);c.lineTo(hx+11,hy-57.5);c.stroke();
      c.fillStyle='#4a2a14';c.beginPath();c.arc(hx+1,hy-66,10.5,Math.PI*.8,Math.PI*1.7);c.fill();
      c.fillStyle=LG(hx-12,hx+16,'#1f5a2c','#3e8a44');c.beginPath();c.moveTo(hx-11,hy-69);c.quadraticCurveTo(hx+2,hy-90,hx+18,hy-71);c.quadraticCurveTo(hx+4,hy-73,hx-11,hy-69);c.fill();c.fillStyle='#163f20';c.fillRect(hx-9,hy-72,22,3);
      c.strokeStyle='#e11d2e';c.lineWidth=3;c.beginPath();c.moveTo(hx-6,hy-74);c.quadraticCurveTo(hx-16,hy-90,hx-24,hy-94);c.stroke();c.strokeStyle='#ff8a96';c.lineWidth=1;c.stroke();
      // bow
      const sx=hx+6,sy=hy-40,ca=Math.cos(aim),sa=Math.sin(aim),bx=sx+ca*44,by=sy+sa*44,nx=-sa,ny=ca,bh=46,bend=12+pull*10,pb=pull*34;
      const tip1=[bx+nx*bh-ca*bend,by+ny*bh-sa*bend],tip2=[bx-nx*bh-ca*bend,by-ny*bh-sa*bend],nock=[bx-ca*(bend+8+pb),by-sa*(bend+8+pb)];
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.2;c.beginPath();c.moveTo(...tip1);c.lineTo(...nock);c.lineTo(...tip2);c.stroke();
      c.strokeStyle='#5a3214';c.lineWidth=5;c.beginPath();c.moveTo(...tip1);c.quadraticCurveTo(bx+ca*10,by+sa*10,...tip2);c.stroke();c.strokeStyle='#a8743a';c.lineWidth=2;c.stroke();
      c.strokeStyle='#e11d2e';c.lineWidth=9;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+(bx-sx)*.55,sy+(by-sy)*.55);c.stroke();c.strokeStyle='#6a4428';c.lineWidth=8;c.beginPath();c.moveTo(sx+(bx-sx)*.55,sy+(by-sy)*.55);c.lineTo(bx,by);c.stroke();c.fillStyle='#4a2a14';c.beginPath();c.arc(bx,by,5.5,0,7);c.fill();
      c.strokeStyle='#c4162a';c.lineWidth=8;c.beginPath();c.moveTo(sx,sy);c.lineTo((sx+nock[0])/2-sa*6,(sy+nock[1])/2+ca*6);c.lineTo(...nock);c.stroke();c.fillStyle='#e8b48a';c.beginPath();c.arc(nock[0],nock[1],4.5,0,7);c.fill();
      if(can)arrowShape(c,bx+ca*12,by+sa*12,aim,58+pb*.4);
      if(v){c.setLineDash([3,7]);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.beginPath();let x=bx,y=by,vx=v.vx,vy=v.vy;c.moveTo(x,y);for(let i=0;i<22;i++){vx+=wind*.02;vy+=GR*.02;x+=vx*.02;y+=vy*.02;c.lineTo(x,y)}c.stroke();c.setLineDash([])}
      if(v){const col=v.q>300?'#ff4757':v.q>170?'#ffc857':'#6cff9a';c.save();c.strokeStyle=col;c.globalAlpha=.6;c.lineWidth=3;c.beginPath();c.moveTo(ORG[0],ORG[1]);c.lineTo(drag.x,drag.y);c.stroke();c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(drag.x,drag.y,drag.down?9:6,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.restore()}
      if(arrow){
        if(arrow.fire){c.fillStyle='rgba(255,150,40,.8)';c.shadowColor='#ff7a1a';c.shadowBlur=16;c.beginPath();c.arc(arrow.x,arrow.y,5,0,7);c.fill();c.shadowBlur=0}arrowShape(c,arrow.x,arrow.y,arrow.a)}
      for(const p of parts){c.fillStyle=p.c;c.globalAlpha=1-p.t/.7;c.fillRect(p.x,p.y,3,3)}c.globalAlpha=1;
      c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const a=2.2+i*.16+Math.sin(t*.2+i)*.03;c.fillStyle=`rgba(255,245,210,${.035+.015*Math.sin(t+i)})`;c.beginPath();c.moveTo(660,70);c.lineTo(660+Math.cos(a-.04)*900,70+Math.sin(a-.04)*900);c.lineTo(660+Math.cos(a+.04)*900,70+Math.sin(a+.04)*900);c.fill()}c.restore();
      for(let i=0;i<3;i++){const bx2=200+i*170+Math.sin(t*.7+i*2)*60,by2=GY-60-i*25+Math.sin(t*1.3+i)*20,fl=Math.abs(Math.sin(t*14+i*3));c.fillStyle=['#ffd23a','#ff6b8a','#fff'][i];c.beginPath();c.ellipse(bx2-4*fl,by2,5*fl+1,3.5,-.4,0,7);c.ellipse(bx2+4*fl,by2,5*fl+1,3.5,.4,0,7);c.fill();c.fillStyle='#222';c.fillRect(bx2-.8,by2-3,1.6,6)}
      for(let i=0;i<26;i++){const x=(i*41)%W+10,b=Math.sin(t*2+i)*3+wind*.04;c.strokeStyle=i%2?'#3a7a2a':'#2e6a22';c.lineWidth=2.2;c.beginPath();for(let k=-2;k<=2;k++){c.moveTo(x+k*4,H+2);c.quadraticCurveTo(x+k*4+b*.5,H-10,x+k*5+b,H-16-((i+k)%3)*5)}c.stroke()}
      {const g=c.createRadialGradient(W/2,H*.45,H*.4,W/2,H*.5,W*.65);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,10,0,.35)');c.fillStyle=g;c.fillRect(0,0,W,H)}
      // HUD
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(12,12,260,64,12);c.fill();c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.textAlign='left';c.fillText(score+' points',26,38);
      c.font='12px Outfit,sans-serif';c.fillStyle='#ffd9dd';c.fillText('ARROWS',26,60);for(let i=0;i<Math.min(14,left);i++){c.save();c.translate(92+i*11,64);c.fillStyle='#e11d2e';c.beginPath();c.moveTo(0,0);c.lineTo(-3,-6);c.lineTo(3,-6);c.fill();c.fillStyle='#c9a46a';c.fillRect(-1,-20,2,14);c.fillStyle='#ccc';c.beginPath();c.moveTo(0,-26);c.lineTo(-3,-20);c.lineTo(3,-20);c.fill();c.restore()}
      if(fireOn){c.fillStyle='#ff7a2a';c.font='13px "Russo One",sans-serif';c.fillText('FIRE x2',180,38)}
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(W/2-80,12,160,40,12);c.fill();c.fillStyle='#fff';c.font='12px Outfit,sans-serif';c.textAlign='center';c.fillText('WIND',W/2,27);
      const wl=Math.abs(wind)/2.5;c.fillStyle=Math.abs(wind)>90?'#ff6b5b':'#6cff9a';c.font='14px "Russo One",sans-serif';c.fillText((wind<0?'◀ ':'')+Math.round(Math.abs(wind)/10)+' mph'+(wind>=0?' ▶':''),W/2,45);
      if(zoom){const zx=W-120,zy=110,zr=80,k=Math.min(1,zoom.t*4);c.save();c.globalAlpha=k;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(zx+4,zy+6,zr+8,0,7);c.fill();c.fillStyle='#c9a46a';c.beginPath();c.arc(zx,zy,zr+6,0,7);c.fill();
        for(let i=0;i<10;i++){c.fillStyle=RING[i];c.beginPath();c.arc(zx,zy,zr*(1-i/10),0,7);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;c.stroke()}
        const hx2=zx+zoom.side/TR*zr,hy2=zy+zoom.dy/TR*zr;c.fillStyle='#111';c.beginPath();c.arc(hx2,hy2,5,0,7);c.fill();c.strokeStyle='#e11d2e';c.lineWidth=3;c.beginPath();c.arc(hx2,hy2,9+Math.sin(zoom.t*8)*2,0,7);c.stroke();
        c.fillStyle='#fff';c.font='18px "Russo One",sans-serif';c.fillText(zoom.pts+' points',zx,zy+zr+30);c.restore()}
      for(const p of pops){c.globalAlpha=Math.min(1,(1.4-p.t)*3);c.font=p.size+'px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(p.text,p.x,p.y-p.t*40);c.fillStyle=p.col;c.fillText(p.text,p.x,p.y-p.t*40)}c.globalAlpha=1;
      if(n==0&&!arrow&&!drag){c.font='17px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(W/2-250,66,500,32,10);c.fill();c.fillStyle='#fff';c.fillText('Point where you want to shoot. Further = stronger. Let go to fire!',W/2,88)}
      if(n==4&&!arrow){c.font='15px Outfit,sans-serif';c.fillStyle='#fff';c.fillText('The target moves now!',tx,ty-TR-50)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'archery',ctl:{pc:[['Move mouse','Aim the bow'],['Click','Fire']],touch:[['Touch & slide','Aim the bow'],['Let go','Fire']]},name:'Bullseye',cat:'Sports',make:archery,
  blurb:'Archery in a sunny meadow. Hit the gold, pop balloons, earn bonus arrows and light up fire arrows for double points.',
  how:'Touch the screen (or move the mouse) to aim: a line comes out of the bow. The further your finger is from the bow, the stronger the shot. Let go (or click) to fire. Watch the WIND. Pop balloons for 5 points (gold ones give 20 and a free arrow). A bullseye gives a free arrow. 3 great shots in a row light up FIRE ARROWS for double points. The game ends when you run out of arrows.',score:'Points',
  art:()=>frame('archery',`<rect width="320" height="200" fill="#7fb7ea"/><circle cx="270" cy="34" r="20" fill="#fff6d0"/><path d="M0 130 Q80 100 160 120 T320 110 V200 H0Z" fill="#6c9a55"/><rect y="150" width="320" height="50" fill="#4f8a3a"/>
    <path d="M236 110 L222 160 M236 110 L256 160" stroke="#6a4428" stroke-width="4"/>${['#f4f4f4','#222','#2a8fe0','#e8262f','#ffd23a'].map((c,i)=>`<ellipse cx="236" cy="104" rx="${(14-i*2.6)}" ry="${40-i*8}" fill="${c}"/>`).join('')}
    <path d="M70 100 L234 98" stroke="#6a4428" stroke-width="3"/><path d="M234 98 l-10 -5 v10z" fill="#bbb"/><path d="M74 100 l-10 -7 l3 7 l-3 7z" fill="#e11d2e"/>
    <path d="M60 50 Q90 100 60 150" stroke="#5a3214" stroke-width="5" fill="none"/><path d="M60 50 L40 100 L60 150" stroke="#fff" stroke-width="1.5" fill="none"/>`,'#2a5fa0','#0d2440')
});
