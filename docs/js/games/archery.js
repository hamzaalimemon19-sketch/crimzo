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
  let t,n,tx,ty,ty0,wind,drag,arrow,stuck,ground,pops,zoom,score,endT,hits,parts,gust,nextT=0;
  const setup=()=>{tx=470+Math.min(9,n)*28+Math.random()*30;ty0=GY-120-Math.random()*40;ty=ty0;wind=(Math.random()-.5)*(30+n*14)};
  const pop=(text,col,x,y,size=28)=>pops.push({text,col,x,y,t:0,size});
  const vel=()=>{const dx=drag.sx-drag.x,dy=drag.sy-drag.y,l=Math.min(150,Math.hypot(dx,dy));if(l<10)return null;const a=Math.atan2(dy,dx),s=360+l*6.4;return{vx:Math.cos(a)*s,vy:Math.sin(a)*s,l,a}};
  const arrowShape=(c,x,y,a,len=46)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#6a4428';c.lineWidth=3;c.beginPath();c.moveTo(-len,0);c.lineTo(0,0);c.stroke();c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();c.moveTo(-len,-1);c.lineTo(-4,-1);c.stroke();
    c.fillStyle='#b9c0c9';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-4);c.lineTo(-3,4);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-len+12,0);c.lineTo(-len-1,-7);c.lineTo(-len+3,0);c.lineTo(-len-1,7);c.fill();c.fillStyle='#fff';c.fillRect(-len+4,-1,8,2);c.restore()};
  const RING=['#f4f4f4','#f4f4f4','#222','#222','#2a8fe0','#2a8fe0','#e8262f','#e8262f','#ffd23a','#ffd23a'];
  const target=(c,x,y,sc)=>{// side-ish view, the face turned towards the archer
    c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+20,GY+4,46,7,0,0,7);c.fill();
    c.strokeStyle='#6a4428';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x+10,y);c.lineTo(x-14,GY+2);c.moveTo(x+10,y);c.lineTo(x+40,GY+2);c.moveTo(x+12,y+20);c.lineTo(x+20,GY+2);c.stroke();
    c.fillStyle='#c9a46a';c.beginPath();c.ellipse(x+5,y,18*sc,TR+5,0,0,7);c.fill();
    for(let i=0;i<10;i++){const r=TR*(1-i/10);c.fillStyle=RING[i];c.beginPath();c.ellipse(x,y,r*.3*sc,r,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.8;c.stroke()}
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x-3,y-TR*.4,TR*.1,TR*.4,0,0,7);c.fill()};
  return{w:W,h:H,hover:true,
    reset(){t=0;n=0;score=0;drag=null;arrow=null;stuck=[];ground=[];pops=[];zoom=null;endT=0;hits=[];parts=[];gust=0;nextT=0;setup()},
    step(dt){t+=dt;gust+=dt;for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1.4);if(zoom)zoom.t+=dt;
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt}parts=parts.filter(p=>p.t<.7);
      if(n>=4){ty=ty0+Math.sin(t*(.8+n*.08))*Math.min(70,(n-3)*14);for(const s of stuck)s.y=ty+s.dy}
      if(endT>0){endT-=dt;if(endT<=0)return api.end(`${hits.filter(h=>h==10).length} bullseyes · ${score} points`)}
      if(arrow){const s=6,h=dt/s;for(let i=0;i<s;i++){const px=arrow.x;arrow.vx+=wind*h;arrow.vy+=GR*h;arrow.x+=arrow.vx*h;arrow.y+=arrow.vy*h;arrow.a=Math.atan2(arrow.vy,arrow.vx);
          arrow.trail.push([arrow.x,arrow.y]);if(arrow.trail.length>26)arrow.trail.shift();
          if(px<tx&&arrow.x>=tx){const dy=arrow.y-ty;if(Math.abs(dy)<=TR){const side=(Math.random()-.5)*TR*.16,d=Math.hypot(dy,side),pts=Math.max(1,10-Math.floor(d/(TR/10)));
              stuck.push({x:tx,dy,y:arrow.y,a:arrow.a});hits.push(pts);score+=pts;api.add(pts);zoom={dy,side,pts,t:0};
              pop(pts==10?'BULLSEYE! +10':'+'+pts,pts==10?'#ffd23a':pts>=7?'#fff':'#ffd9dd',tx,ty-TR-20,pts==10?34:28);
              for(let k=0;k<12;k++)parts.push({x:tx,y:arrow.y,vx:-Math.random()*200,vy:(Math.random()-.5)*200,t:0,c:'#c9a46a'});arrow=null;break}}
          if(arrow.y>=GY+Math.min(30,(arrow.x/W)*20)){ground.push({x:arrow.x,y:arrow.y,a:arrow.a});hits.push(0);pop('Miss','#ffd9dd',arrow.x,arrow.y-40,24);for(let k=0;k<8;k++)parts.push({x:arrow.x,y:arrow.y,vx:(Math.random()-.5)*160,vy:-Math.random()*160,t:0,c:'#5a3a1a'});arrow=null;break}
          if(arrow.x>W+60||arrow.x<-60){hits.push(0);pop('Miss','#ffd9dd',W-80,200,24);arrow=null;break}}
        if(!arrow){n++;if(n>=ARROWS)endT=1.6;else nextT=1.1}}
      if(!arrow&&nextT>0){nextT-=dt;if(nextT<=0&&n<ARROWS){setup();zoom=null}}},
    ptr(type,x,y){if(arrow||endT>0||nextT>0)return;if(type=='down')drag={sx:x,sy:y,x,y};else if(type=='move'&&drag){drag.x=x;drag.y=y}
      else if(type=='up'&&drag){const v=vel();drag=null;if(!v)return;arrow={x:BX+8,y:BY,vx:v.vx,vy:v.vy,a:v.a,trail:[]}}},
    key(){},
    draw(c,dt){c.drawImage(BG,0,0);const o=(t*8)%800;c.drawImage(CLD,-o,0);c.drawImage(CLD,1600-o,0);
      target(c,tx,ty,1);for(const s of stuck){c.save();c.beginPath();c.rect(s.x-60,0,60,H);c.clip();arrowShape(c,s.x+8,s.y,s.a);c.restore()}
      for(const s of ground){c.save();c.beginPath();c.rect(0,0,W,s.y);c.clip();arrowShape(c,s.x+10,s.y+6,s.a);c.restore()}
      // windsock
      const wx=tx+70,wy=GY-120,wk=wind/150;c.strokeStyle='#ddd';c.lineWidth=3;c.beginPath();c.moveTo(wx,GY+2);c.lineTo(wx,wy);c.stroke();
      c.save();c.translate(wx,wy+4);const dir=wind>=0?1:-1,len=14+Math.min(1,Math.abs(wk))*40;for(let i=0;i<4;i++){const x0=dir*i*len/4,x1=dir*(i+1)*len/4,dr=(1-Math.min(1,Math.abs(wk)))*i*5+Math.sin(t*8+i)*2;
        c.fillStyle=i%2?'#fff':'#e8262f';c.beginPath();c.moveTo(x0,-7+i*.8+dr*.5);c.lineTo(x1,-6+i*.8+dr);c.lineTo(x1,6-i*.8+dr);c.lineTo(x0,7-i*.8+dr*.5);c.fill()}c.restore();
      // archer
      const v=drag?vel():null,pull=v?v.l/150:0,aim=v?v.a:(arrow?-.2:-.12);
      c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(BX-4,GY+8,40,8,0,0,7);c.fill();c.lineCap='round';c.lineJoin='round';
      const hx=BX-20,hy=GY-62;
      c.strokeStyle='#2d3b55';c.lineWidth=11;c.beginPath();c.moveTo(hx,hy);c.lineTo(hx-12,GY-30);c.lineTo(hx-18,GY+2);c.moveTo(hx,hy);c.lineTo(hx+12,GY-30);c.lineTo(hx+14,GY+2);c.stroke();
      c.fillStyle='#3a2414';c.beginPath();c.roundRect(hx-27,GY-4,16,8,3);c.roundRect(hx+8,GY-4,17,8,3);c.fill();
      const tg=c.createLinearGradient(hx-14,0,hx+14,0);tg.addColorStop(0,'#7e0c1e');tg.addColorStop(.6,'#e11d2e');tg.addColorStop(1,'#ff5a68');c.fillStyle=tg;c.beginPath();c.moveTo(hx-12,hy+4);c.lineTo(hx-10,hy-48);c.quadraticCurveTo(hx+2,hy-54,hx+12,hy-46);c.lineTo(hx+12,hy+4);c.fill();
      c.fillStyle='#6a4428';c.save();c.translate(hx-12,hy-40);c.rotate(-.3);c.fillRect(-5,0,10,34);c.fillStyle='#e11d2e';for(let i=0;i<3;i++)c.fillRect(-4+i*3,-8,2,9);c.restore();
      c.fillStyle='#e8b48a';c.beginPath();c.arc(hx+2,hy-62,11,0,7);c.fill();c.fillStyle='#4a2a14';c.beginPath();c.arc(hx,hy-65,11,Math.PI*.9,Math.PI*2.1);c.fill();c.fillStyle='#111';c.beginPath();c.arc(hx+8,hy-62,1.6,0,7);c.fill();
      // bow
      const sx=hx+6,sy=hy-40,ca=Math.cos(aim),sa=Math.sin(aim),bx=sx+ca*44,by=sy+sa*44,nx=-sa,ny=ca,bh=46,bend=12+pull*10,pb=pull*34;
      const tip1=[bx+nx*bh-ca*bend,by+ny*bh-sa*bend],tip2=[bx-nx*bh-ca*bend,by-ny*bh-sa*bend],nock=[bx-ca*(bend+8+pb),by-sa*(bend+8+pb)];
      c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.2;c.beginPath();c.moveTo(...tip1);c.lineTo(...nock);c.lineTo(...tip2);c.stroke();
      c.strokeStyle='#5a3214';c.lineWidth=5;c.beginPath();c.moveTo(...tip1);c.quadraticCurveTo(bx+ca*10,by+sa*10,...tip2);c.stroke();c.strokeStyle='#a8743a';c.lineWidth=2;c.stroke();
      c.strokeStyle='#e11d2e';c.lineWidth=8;c.beginPath();c.moveTo(sx,sy);c.lineTo(bx,by);c.stroke();c.fillStyle='#e8b48a';c.beginPath();c.arc(bx,by,5,0,7);c.fill();
      c.strokeStyle='#c4162a';c.lineWidth=8;c.beginPath();c.moveTo(sx,sy);c.lineTo((sx+nock[0])/2-sa*6,(sy+nock[1])/2+ca*6);c.lineTo(...nock);c.stroke();c.fillStyle='#e8b48a';c.beginPath();c.arc(nock[0],nock[1],4.5,0,7);c.fill();
      if(!arrow&&n<ARROWS&&!(nextT>0))arrowShape(c,bx+ca*12,by+sa*12,aim,58+pb*.4);
      if(v){c.setLineDash([3,7]);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.beginPath();let x=bx,y=by,vx=v.vx,vy=v.vy;c.moveTo(x,y);for(let i=0;i<14;i++){vx+=wind*.02;vy+=GR*.02;x+=vx*.02;y+=vy*.02;c.lineTo(x,y)}c.stroke();c.setLineDash([])}
      if(arrow){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();arrow.trail.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();arrowShape(c,arrow.x,arrow.y,arrow.a)}
      for(const p of parts){c.fillStyle=p.c;c.globalAlpha=1-p.t/.7;c.fillRect(p.x,p.y,3,3)}c.globalAlpha=1;
      // HUD
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(12,12,250,64,12);c.fill();c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.textAlign='left';c.fillText(score+' points',26,38);
      for(let i=0;i<ARROWS;i++){const h=hits[i];c.fillStyle=h==null?'rgba(255,255,255,.25)':h==10?'#ffd23a':h>=7?'#e8262f':h>0?'#2a8fe0':'#555';c.beginPath();c.arc(32+i*22,58,7,0,7);c.fill()}
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect(W/2-80,12,160,40,12);c.fill();c.fillStyle='#fff';c.font='12px Outfit,sans-serif';c.textAlign='center';c.fillText('WIND',W/2,27);
      const wl=Math.abs(wind)/2.5;c.fillStyle=Math.abs(wind)>90?'#ff6b5b':'#6cff9a';c.font='14px "Russo One",sans-serif';c.fillText((wind<0?'◀ ':'')+Math.round(Math.abs(wind)/10)+' mph'+(wind>=0?' ▶':''),W/2,45);
      if(zoom){const zx=W-120,zy=110,zr=80,k=Math.min(1,zoom.t*4);c.save();c.globalAlpha=k;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(zx+4,zy+6,zr+8,0,7);c.fill();c.fillStyle='#c9a46a';c.beginPath();c.arc(zx,zy,zr+6,0,7);c.fill();
        for(let i=0;i<10;i++){c.fillStyle=RING[i];c.beginPath();c.arc(zx,zy,zr*(1-i/10),0,7);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;c.stroke()}
        const hx2=zx+zoom.side/TR*zr,hy2=zy+zoom.dy/TR*zr;c.fillStyle='#111';c.beginPath();c.arc(hx2,hy2,5,0,7);c.fill();c.strokeStyle='#e11d2e';c.lineWidth=3;c.beginPath();c.arc(hx2,hy2,9+Math.sin(zoom.t*8)*2,0,7);c.stroke();
        c.fillStyle='#fff';c.font='18px "Russo One",sans-serif';c.fillText(zoom.pts+' points',zx,zy+zr+30);c.restore()}
      for(const p of pops){c.globalAlpha=Math.min(1,(1.4-p.t)*3);c.font=p.size+'px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(p.text,p.x,p.y-p.t*40);c.fillStyle=p.col;c.fillText(p.text,p.x,p.y-p.t*40)}c.globalAlpha=1;
      if(n==0&&!arrow&&!drag){c.font='17px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(W/2-200,66,400,32,10);c.fill();c.fillStyle='#fff';c.fillText('Drag back to pull the bow, let go to shoot',W/2,88)}
      if(n>=4&&n<5&&!arrow){c.font='15px Outfit,sans-serif';c.fillStyle='#fff';c.fillText('The target moves now!',tx,ty-TR-50)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'archery',name:'Bullseye',cat:'Sports',isNew:true,make:archery,
  blurb:'Archery in a sunny meadow. Pull the bow, beat the wind and hit the gold. The target gets further away and starts to move.',
  how:'Press and drag back to pull the bow (further = stronger), then let go. The dotted line shows where the arrow starts to go. Watch the WIND at the top and the windsock: it pushes your arrow left or right. You have 10 arrows. Gold is 10 points.',score:'Points',
  art:()=>frame('archery',`<rect width="320" height="200" fill="#7fb7ea"/><circle cx="270" cy="34" r="20" fill="#fff6d0"/><path d="M0 130 Q80 100 160 120 T320 110 V200 H0Z" fill="#6c9a55"/><rect y="150" width="320" height="50" fill="#4f8a3a"/>
    <path d="M236 110 L222 160 M236 110 L256 160" stroke="#6a4428" stroke-width="4"/>${['#f4f4f4','#222','#2a8fe0','#e8262f','#ffd23a'].map((c,i)=>`<ellipse cx="236" cy="104" rx="${(14-i*2.6)}" ry="${40-i*8}" fill="${c}"/>`).join('')}
    <path d="M70 100 L234 98" stroke="#6a4428" stroke-width="3"/><path d="M234 98 l-10 -5 v10z" fill="#bbb"/><path d="M74 100 l-10 -7 l3 7 l-3 7z" fill="#e11d2e"/>
    <path d="M60 50 Q90 100 60 150" stroke="#5a3214" stroke-width="5" fill="none"/><path d="M60 50 L40 100 L60 150" stroke="#fff" stroke-width="1.5" fill="none"/>`,'#2a5fa0','#0d2440')
});
