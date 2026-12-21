// Plane Pilot: first-person flying from the cockpit. Every 100 points is a new level:
// the sky changes colour and a new kind of obstacle joins in.
function plane(api){
  const W=640,H=400,F=470,XR=700,YMIN=70,YMAX=620,FAR=5200;
  // sky top, sky middle, horizon, ground top, ground bottom, grid lines, mountains, sun
  const PALS=[
    [[13,3,6],[74,13,24],[212,42,58],[42,10,16],[13,3,6],[225,29,46],[58,10,18],[255,217,221]],
    [[2,3,13],[16,22,74],[70,52,160],[10,11,36],[2,3,10],[120,110,255],[21,26,64],[232,232,255]],
    [[26,10,2],[122,58,10],[255,177,74],[58,26,6],[18,6,2],[255,177,74],[90,42,10],[255,243,196]],
    [[2,13,8],[10,58,42],[42,212,138],[6,36,26],[2,10,6],[42,212,138],[10,48,32],[224,255,240]],
    [[18,2,12],[90,11,74],[255,79,176],[42,10,34],[13,3,8],[255,79,176],[58,10,48],[255,224,240]]];
  const NEWS=['','Watch out for towers!','Enemy jets incoming!','Storm clouds: stay clear!','Giant blimps ahead!'];
  const mix=(a,b,t)=>a.map((c,i)=>c.map((v,j)=>v+(b[i][j]-v)*t));
  const col=(a,al)=>al==null?`rgb(${a.map(Math.round)})`:`rgba(${a.map(Math.round)},${al})`;
  let cx,cy,tx,ty,bank,pitch,speed,objs,t,acc,dist,keys={},path,fog,gold,pops,prop=0,pts,lvl,pal,palFrom,palT,banner,boltT=0;
  const mountains=Array.from({length:24},(_,i)=>({x:i*140,h:30+rnd(60)}));
  const add=n=>{pts+=n;api.add(n);const L=Math.floor(pts/100);if(L>lvl){lvl=L;palFrom=pal;palT=0;banner={t:2.6,a:'Level '+(lvl+1),b:NEWS[Math.min(lvl,4)]||'Faster and busier!'}}};
  let holes=[];const far=(x,y,d)=>holes.every(h=>Math.hypot(x-h.x,y-h.y)>d+h.e);
  const spawn=()=>{
    path.x=clamp(path.x+(Math.random()-.5)*700,-XR+150,XR-150);path.y=clamp(path.y+(Math.random()-.5)*320,YMIN+120,YMAX-80);
    const roll=Math.random();holes=[{x:path.x,y:path.y,e:roll<.28?120:roll<.5?210:0}];
    if(roll<.28)objs.push({k:'gate',x:path.x,y:path.y,z:FAR,w:400,h:300,t:42});
    else if(roll<.5)objs.push({k:'ring',x:path.x,y:path.y,bx:path.x,z:FAR,r:150,mv:1,ph:Math.random()*6});
    else objs.push({k:'ring',x:path.x,y:path.y,z:FAR,r:150});
    if(Math.random()<.4){let ax=path.x,ay=path.y;for(let i=1;i<=3;i++){ax=clamp(ax+(Math.random()-.5)*180,-XR+150,XR-150);ay=clamp(ay+(Math.random()-.5)*90,YMIN+120,YMAX-80);objs.push({k:'ring',x:ax,y:ay,z:FAR+i*420,r:120,small:1});holes.push({x:ax,y:ay,e:0})}path.x=ax;path.y=ay}
    const pool=['balloon','bird','balloon'];if(lvl>=1)pool.push('tower','tower');if(lvl>=2)pool.push('jet','jet');if(lvl>=3)pool.push('storm');if(lvl>=4)pool.push('blimp');
    const n=1+rnd(2+Math.min(lvl,4));
    for(let i=0;i<n;i++){const k=pool[rnd(pool.length)],z=FAR+200+Math.random()*1200;let x,y,tries=0;
      const pick=d=>{do{x=(Math.random()*2-1)*XR;y=YMIN+Math.random()*(YMAX-YMIN);tries++}while(!far(x,y,d)&&tries<25);return tries<25};
      if(k=='balloon'&&pick(330))objs.push({k,x,y,z,r:105,c:Math.random()<.5?0:1});
      if(k=='bird'&&pick(330))for(let b=0;b<3;b++)objs.push({k,x:x+b*70-70,y:y+(b%2)*35,z:z+b*60,r:34,ph:Math.random()*6,vx:(Math.random()-.5)*160});
      if(k=='tower'){x=(Math.random()*2-1)*XR;const h=160+Math.random()*(YMAX*.85);if(holes.every(o=>Math.abs(x-o.x)>230+o.e||h<o.y-190-o.e))objs.push({k,x,h,z,w:120,win:Math.random()*99})}
      if(k=='jet'&&pick(360))objs.push({k,x,y,z:z+800,r:80,vx:(Math.random()-.5)*240});
      if(k=='storm'&&pick(450))objs.push({k,x,y,z,r:230,seed:Math.random()*9});
      if(k=='blimp'){x=(Math.random()*2-1)*XR;y=YMIN+120+Math.random()*(YMAX-YMIN-160);if(holes.every(o=>Math.abs(x-o.x)>420+o.e||Math.abs(y-o.y)>230+o.e))objs.push({k,x,y,z,rx:320,ry:110})}}
    if(Math.random()<.35)objs.push({k:'cloud',x:(Math.random()*2-1)*XR,y:YMIN+Math.random()*(YMAX-YMIN),z:FAR+600,r:260})};
  return {w:W,h:H,hover:true,
    reset(){cx=tx=0;cy=ty=300;bank=0;pitch=0;speed=1500;objs=[];t=.4;acc=0;dist=0;path={x:0,y:300};fog=0;gold=0;pops=[];pts=0;lvl=0;pal=palFrom=PALS[0];palT=1;banner={t:2.2,a:'Level 1',b:'Fly through the golden rings'}},
    step(dt){
      speed=Math.min(3400,speed+dt*15);dist+=speed*dt;prop+=dt*60;
      if(keys.L)tx-=900*dt;if(keys.R)tx+=900*dt;if(keys.U)ty+=600*dt;if(keys.D)ty-=600*dt;
      tx=clamp(tx,-XR,XR);ty=clamp(ty,YMIN,YMAX);
      const ox=cx,oy=cy;cx+=(tx-cx)*Math.min(1,dt*2.8);cy+=(ty-cy)*Math.min(1,dt*2.8);
      bank+=(clamp((cx-ox)/dt/900,-.55,.55)-bank)*Math.min(1,dt*5);pitch+=(clamp((cy-oy)/dt*.09,-45,45)-pitch)*Math.min(1,dt*5);
      palT=Math.min(1,palT+dt/1.8);pal=mix(palFrom,PALS[lvl%PALS.length],palT*palT*(3-2*palT));
      if(banner)banner.t-=dt;
      t-=dt;if(t<=0){t=Math.max(.42,1100/speed+.35-lvl*.04);spawn()}
      for(const o of objs){const z0=o.z;o.z-=(o.k=='jet'?speed+900:speed)*dt;if(o.k=='bird'){o.ph+=dt*12;o.x+=o.vx*dt}if(o.k=='jet')o.x+=o.vx*dt;if(o.mv){o.ph+=dt*1.6;o.x=o.bx+Math.sin(o.ph)*200}
        if(z0>0&&o.z<=0){const d=Math.hypot(o.x-cx,o.y-cy);
          if(o.k=='ring'&&d<o.r*.9){const v=o.mv?40:o.small?15:25;add(v);gold=.5;pops.push({t:.8,v})}
          if(o.k=='gate'){const dx=Math.abs(cx-o.x),dy=Math.abs(cy-o.y);
            if(dx<o.w/2-o.t-22&&dy<o.h/2-o.t-22){add(50);gold=.6;pops.push({t:.8,v:50})}
            else if(dx<o.w/2+22&&dy<o.h/2+22)return api.end()}
          if(o.k=='balloon'&&d<o.r+30)return api.end();
          if(o.k=='bird'&&d<o.r+26)return api.end();
          if(o.k=='jet'&&d<o.r+30)return api.end();
          if(o.k=='storm'&&d<o.r*.8)return api.end();
          if(o.k=='tower'&&Math.abs(o.x-cx)<o.w/2+35&&cy<o.h+30)return api.end();
          if(o.k=='blimp'&&((o.x-cx)/(o.rx+30))**2+((o.y-cy)/(o.ry+30))**2<1)return api.end();
          if(o.k=='cloud'&&d<o.r)fog=.8}}
      objs=objs.filter(o=>o.z>-50);fog=Math.max(0,fog-dt);gold=Math.max(0,gold-dt);pops=pops.filter(p=>(p.t-=dt)>0);
      acc+=speed*dt/400;while(acc>=1){acc--;add(1)}},
    key(k,down){const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D'}[k];if(m){keys[m]=down;if(down){tx=cx;ty=cy}}},
    ptr(type,x,y){if(type!='up'){tx=clamp((x/W-.5)*2.3*XR,-XR,XR);ty=clamp(YMAX-(y/(H*.8))*(YMAX-YMIN),YMIN,YMAX)}},
    draw(c,dt){
      boltT+=dt;
      const hy=H/2+pitch,[sT,sM,sH,gT,gB,gl,mo,su]=pal;
      const P=(x,y,z)=>{const s=F/z;return{X:W/2+(x-cx)*s,Y:hy-(y-cy)*s,s}};
      c.save();c.translate(W/2,H/2);c.rotate(-bank);c.translate(-W/2,-H/2);
      const g=c.createLinearGradient(0,hy-H,0,hy);g.addColorStop(0,col(sT));g.addColorStop(.6,col(sM));g.addColorStop(1,col(sH));c.fillStyle=g;c.fillRect(-W,hy-H*1.5,W*3,H*1.5);
      const sx=W*.68-cx*.05;const sg=c.createRadialGradient(sx,hy,5,sx,hy,180);sg.addColorStop(0,col(su,.7));sg.addColorStop(1,col(su,0));c.fillStyle=sg;c.fillRect(sx-200,hy-200,400,400);
      c.fillStyle=col(su);c.beginPath();c.arc(sx,hy-6,38,Math.PI,0);c.fill();
      c.fillStyle=col(mo);c.beginPath();c.moveTo(-W,hy);const mo2=((cx*.08)%140+140)%140;
      for(let i=0;i<mountains.length;i++){const m=mountains[i],x=-W*.5+i*140-mo2;c.lineTo(x+70,hy-m.h);c.lineTo(x+140,hy)}c.lineTo(W*2,hy);c.fill();
      const gg=c.createLinearGradient(0,hy,0,H*1.5);gg.addColorStop(0,col(gT));gg.addColorStop(1,col(gB));c.fillStyle=gg;c.fillRect(-W,hy,W*3,H*2);
      c.lineWidth=1.5;
      for(let k=1;k<45;k++){const z=k*160-(dist%160);if(z<30)continue;const Y=hy+cy*F/z;if(Y>H*2)continue;c.strokeStyle=col(gl,Math.min(.6,90/z+.05));c.beginPath();c.moveTo(-W,Y);c.lineTo(W*2,Y);c.stroke()}
      const gx0=Math.floor((cx-4000)/250)*250;c.strokeStyle=col(gl,.3);
      for(let gx=gx0;gx<cx+4000;gx+=250){const a=P(gx,0,40),b=P(gx,0,FAR*2);c.beginPath();c.moveTo(a.X,a.Y);c.lineTo(b.X,b.Y);c.stroke()}
      for(const o of [...objs].sort((a,b)=>b.z-a.z)){if(o.z<25)continue;const p=P(o.x,o.k=='tower'?0:o.y,o.z),fade=Math.min(1,(FAR+1400-o.z)/900);c.globalAlpha=clamp(fade,0,1);
        if(o.k=='ring'){const r=o.r*p.s,blue=o.mv;c.shadowColor=blue?'#78dcff':'#ffb14a';c.shadowBlur=Math.min(30,r*.3);c.strokeStyle=blue?'#78dcff':'#ffc857';c.lineWidth=Math.max(2,26*p.s);c.beginPath();c.arc(p.X,p.Y,r,0,7);c.stroke();c.shadowBlur=0;
          c.strokeStyle='#e11d2e';c.setLineDash([r*.35,r*.35]);c.lineWidth=Math.max(1,10*p.s);c.beginPath();c.arc(p.X,p.Y,r,0,7);c.stroke();c.setLineDash([])}
        if(o.k=='ring'&&o.mv&&p.s*o.r>8){c.fillStyle='rgba(120,220,255,.9)';c.font=`${Math.max(10,o.r*p.s*.25)}px "Russo One",sans-serif`;c.textAlign='center';c.fillText('+40',p.X,p.Y-o.r*p.s-8);c.textAlign='left'}
        if(o.k=='gate'){const a=P(o.x-o.w/2,o.y+o.h/2,o.z),b=P(o.x+o.w/2,o.y-o.h/2,o.z),th=o.t*p.s;
          c.shadowColor='#ff2b3e';c.shadowBlur=Math.min(25,th);c.strokeStyle='#ff2b3e';c.lineWidth=Math.max(2,th);c.strokeRect(a.X+th/2,a.Y+th/2,b.X-a.X-th,b.Y-a.Y-th);c.shadowBlur=0;
          c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,th*.25);c.strokeRect(a.X+th/2,a.Y+th/2,b.X-a.X-th,b.Y-a.Y-th);
          if(th>3){c.fillStyle='#fff';c.font=`${th*.75}px "Russo One",sans-serif`;c.textAlign='center';c.fillText('+50',(a.X+b.X)/2,a.Y+th*.8);c.textAlign='left'}}
        if(o.k=='balloon'){const r=o.r*p.s,a=o.c?'#f7ecee':'#e11d2e',b=o.c?'#e11d2e':'#f7ecee';c.fillStyle=a;c.beginPath();c.ellipse(p.X,p.Y-r*.15,r,r*1.15,0,0,7);c.fill();c.fillStyle=b;c.beginPath();c.ellipse(p.X,p.Y-r*.15,r*.35,r*1.15,0,0,7);c.fill();
          c.strokeStyle='#2a0a10';c.lineWidth=Math.max(1,4*p.s);c.beginPath();c.moveTo(p.X-r*.6,p.Y+r*.75);c.lineTo(p.X-r*.2,p.Y+r*1.3);c.moveTo(p.X+r*.6,p.Y+r*.75);c.lineTo(p.X+r*.2,p.Y+r*1.3);c.stroke();c.fillStyle='#5a2a1a';c.fillRect(p.X-r*.25,p.Y+r*1.28,r*.5,r*.35)}
        if(o.k=='bird'){const r=o.r*p.s,f=Math.sin(o.ph)*r*.5;c.strokeStyle='#0b0306';c.lineWidth=Math.max(1.5,10*p.s);c.lineCap='round';c.beginPath();c.moveTo(p.X-r,p.Y-f);c.quadraticCurveTo(p.X-r*.4,p.Y-r*.3,p.X,p.Y+r*.15);c.quadraticCurveTo(p.X+r*.4,p.Y-r*.3,p.X+r,p.Y-f);c.stroke()}
        if(o.k=='cloud'){const r=o.r*p.s;c.fillStyle='rgba(255,225,230,.3)';for(const [a,b,q] of [[0,0,1],[-.6,.1,.7],[.6,.15,.75],[.25,-.3,.6]]){c.beginPath();c.arc(p.X+a*r,p.Y+b*r,r*q*.6,0,7);c.fill()}}
        if(o.k=='tower'){const hw=o.w/2*p.s,top=p.Y-o.h*p.s;c.fillStyle='#120609';c.fillRect(p.X-hw,top,hw*2,p.Y-top);c.fillStyle='#22090f';c.fillRect(p.X-hw,top,hw*.5,p.Y-top);
          if(hw>6){c.fillStyle='rgba(255,200,120,.55)';const rows=Math.floor(o.h/60);for(let r=1;r<rows;r++)for(let k=0;k<3;k++)if((r*7+k*3+o.win|0)%4)c.fillRect(p.X-hw*.7+k*hw*.5,top+r*60*p.s,hw*.25,24*p.s)}
          if(Math.sin(boltT*6)>0){c.fillStyle='#ff2b3e';c.shadowColor='#ff2b3e';c.shadowBlur=12;c.beginPath();c.arc(p.X,top-6*p.s,Math.max(2,14*p.s),0,7);c.fill();c.shadowBlur=0}}
        if(o.k=='jet'){const r=o.r*p.s;c.fillStyle='#1d1a22';c.beginPath();c.ellipse(p.X,p.Y,r*.3,r*.22,0,0,7);c.fill();
          c.beginPath();c.moveTo(p.X-r*1.3,p.Y+r*.15);c.lineTo(p.X,p.Y-r*.1);c.lineTo(p.X+r*1.3,p.Y+r*.15);c.lineTo(p.X,p.Y+r*.12);c.fill();
          c.beginPath();c.moveTo(p.X,p.Y-r*.15);c.lineTo(p.X-r*.08,p.Y-r*.6);c.lineTo(p.X+r*.08,p.Y-r*.6);c.fill();
          c.fillStyle='#ffd27a';c.beginPath();c.arc(p.X,p.Y,r*.12,0,7);c.fill();
          if(Math.sin(boltT*10)>0){c.fillStyle='#ff2b3e';c.beginPath();c.arc(p.X-r*1.28,p.Y+r*.15,Math.max(1.5,r*.08),0,7);c.fill();c.fillStyle='#6cff9a';c.beginPath();c.arc(p.X+r*1.28,p.Y+r*.15,Math.max(1.5,r*.08),0,7);c.fill()}}
        if(o.k=='storm'){const r=o.r*p.s;c.fillStyle='rgba(40,30,48,.9)';for(const [a,b,q] of [[0,0,1],[-.55,.15,.75],[.55,.1,.8],[.2,-.35,.7],[-.25,-.3,.6]]){c.beginPath();c.arc(p.X+a*r,p.Y+b*r,r*q*.6,0,7);c.fill()}
          if(Math.sin(boltT*9+o.seed)>.6){c.strokeStyle='#fff6a8';c.lineWidth=Math.max(1.5,8*p.s);c.beginPath();c.moveTo(p.X-r*.1,p.Y);c.lineTo(p.X+r*.1,p.Y+r*.35);c.lineTo(p.X-r*.05,p.Y+r*.4);c.lineTo(p.X+r*.12,p.Y+r*.85);c.stroke()}}
        if(o.k=='blimp'){const rx=o.rx*p.s,ry=o.ry*p.s;c.fillStyle='#d9cdd0';c.beginPath();c.ellipse(p.X,p.Y,rx,ry,0,0,7);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.ellipse(p.X,p.Y,rx,ry*.35,0,0,7);c.fill();
          c.fillStyle='#3a2a2e';c.beginPath();c.roundRect(p.X-rx*.18,p.Y+ry*.85,rx*.36,ry*.35,4);c.fill();
          if(ry>10){c.fillStyle='#fff';c.font=`${ry*.4}px "Russo One",sans-serif`;c.textAlign='center';c.fillText('CRIMZO',p.X,p.Y+ry*.14);c.textAlign='left'}}
        c.globalAlpha=1}
      c.restore();
      if(fog){c.fillStyle=`rgba(255,225,228,${fog*.8})`;c.fillRect(0,0,W,H)}
      if(gold){c.fillStyle=`rgba(255,200,87,${gold*.35})`;c.fillRect(0,0,W,H)}
      // ---- cockpit ----
      const pr=c.createRadialGradient(W/2,H*.86,10,W/2,H*.86,170);pr.addColorStop(0,'rgba(240,225,228,.22)');pr.addColorStop(1,'rgba(240,225,228,0)');c.fillStyle=pr;c.beginPath();c.arc(W/2,H*.86,170,0,7);c.fill();
      c.save();c.translate(W/2,H*.86);c.rotate(prop);c.fillStyle='rgba(30,10,14,.35)';for(let i=0;i<2;i++){c.rotate(Math.PI);c.beginPath();c.ellipse(0,-80,9,80,0,0,7);c.fill()}c.restore();
      c.fillStyle='#e11d2e';c.beginPath();c.moveTo(W*.3,H);c.quadraticCurveTo(W*.5,H*.74,W*.7,H);c.fill();c.fillStyle='#f7ecee';c.beginPath();c.arc(W/2,H*.86,13,0,7);c.fill();c.fillStyle='#b3101f';c.beginPath();c.arc(W/2,H*.86,6,0,7);c.fill();
      c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.beginPath();c.arc(W/2,H/2,16,0,7);c.moveTo(W/2-28,H/2);c.lineTo(W/2-8,H/2);c.moveTo(W/2+8,H/2);c.lineTo(W/2+28,H/2);c.moveTo(W/2,H/2-28);c.lineTo(W/2,H/2-8);c.stroke();
      c.fillStyle='#0b0406';c.beginPath();c.moveTo(0,0);c.lineTo(W*.1,0);c.quadraticCurveTo(W*.03,H*.4,W*.06,H*.82);c.lineTo(0,H*.82);c.fill();
      c.beginPath();c.moveTo(W,0);c.lineTo(W*.9,0);c.quadraticCurveTo(W*.97,H*.4,W*.94,H*.82);c.lineTo(W,H*.82);c.fill();
      c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,H*.05);c.quadraticCurveTo(W/2,H*.11,0,H*.05);c.fill();
      c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.8);c.lineTo(W*.28,H*.84);c.quadraticCurveTo(W*.5,H*1.02,W*.72,H*.84);c.lineTo(W,H*.8);c.lineTo(W,H);c.fill();
      c.strokeStyle='#e11d2e';c.lineWidth=2;c.beginPath();c.moveTo(0,H*.8);c.lineTo(W*.28,H*.84);c.moveTo(W*.72,H*.84);c.lineTo(W,H*.8);c.stroke();
      const gauge=(x,label,val,fn)=>{c.fillStyle='#1a080c';c.beginPath();c.arc(x,H*.92,26,0,7);c.fill();c.strokeStyle='#3a0d16';c.lineWidth=2;c.stroke();fn(x,H*.92);c.fillStyle='#bfa5aa';c.font='10px Outfit,sans-serif';c.textAlign='center';c.fillText(label,x,H*.995);c.fillStyle='#f7ecee';c.font='12px "Russo One",sans-serif';if(val!=null)c.fillText(val,x,H*.92+4)};
      gauge(W*.08,'ALT',Math.round(cy*3),()=>{});
      gauge(W*.19,'',null,(x,y)=>{c.save();c.beginPath();c.arc(x,y,22,0,7);c.clip();c.translate(x,y);c.rotate(-bank);c.fillStyle=col(sM);c.fillRect(-30,-30,60,30+pitch*.3);c.fillStyle=col(gT);c.fillRect(-30,pitch*.3,60,30);c.restore();c.strokeStyle='#ffc857';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y);c.lineTo(x-4,y);c.moveTo(x+4,y);c.lineTo(x+12,y);c.stroke()});
      gauge(W*.81,'LEVEL',lvl+1,()=>{});
      gauge(W*.92,'KNOTS',Math.round(speed/10),()=>{});
      c.font='22px "Russo One",sans-serif';for(const p of pops){c.fillStyle=`rgba(255,200,87,${p.t})`;c.fillText('+'+p.v,W/2,H/2-40-(.8-p.t)*50)}
      if(banner&&banner.t>0){const a=Math.min(1,banner.t*1.5);c.fillStyle=`rgba(8,3,4,${.55*a})`;c.beginPath();c.roundRect(W/2-170,H*.17,340,70,14);c.fill();
        c.fillStyle=`rgba(255,255,255,${a})`;c.font='30px "Russo One",sans-serif';c.fillText(banner.a,W/2,H*.17+34);c.fillStyle=`rgba(255,200,87,${a})`;c.font='15px Outfit,sans-serif';c.fillText(banner.b,W/2,H*.17+56)}
      c.textAlign='left'}
  };
}

CRIMZO.add({id:'plane',name:'Plane Pilot',cat:'Flying',isNew:true,make:plane,
  blurb:'Fly a red stunt plane from the cockpit. Every 100 points the sky changes colour and new obstacles appear.',
  how:'Point the mouse or drag your finger where you want to fly, or use the arrow keys. Fly through golden rings (+25), small ring trails (+15 each), moving blue rings (+40) and red neon gates (+50, don\'t clip the frame!). Each level adds something new: towers, enemy jets, storm clouds and giant blimps. Light clouds are safe.',score:'Score',
  art:()=>frame('plane',
    `<rect width="320" height="110" fill="#4a0d18" opacity=".6"/><circle cx="220" cy="108" r="40" fill="#ffc8a0" opacity=".3"/><path d="M200 108 A20 20 0 0 1 240 108Z" fill="#ffd9dd"/>
     <path d="M0 108 L30 90 L60 108 L95 85 L130 108 L170 92 L205 108 L250 88 L290 108 L320 95 L320 108Z" fill="#3a0a12"/>
     <rect y="108" width="320" height="92" fill="#2a0a10"/>
     ${[118,132,152,180].map(y=>`<path d="M0 ${y} H320" stroke="#e11d2e" stroke-width="1.5" opacity=".45"/>`).join('')}
     ${[-200,-100,0,100,200].map(d=>`<path d="M${160+d*.1} 108 L${160+d*2} 200" stroke="#e11d2e" stroke-width="1.2" opacity=".35"/>`).join('')}
     <rect x="56" y="40" width="22" height="70" fill="#120609"/><rect x="60" y="50" width="4" height="5" fill="#ffc878" opacity=".6"/><rect x="68" y="62" width="4" height="5" fill="#ffc878" opacity=".6"/><circle cx="67" cy="36" r="3" fill="#ff2b3e"/>
     <circle cx="160" cy="80" r="34" fill="none" stroke="#ffc857" stroke-width="7"/><circle cx="160" cy="80" r="34" fill="none" stroke="#e11d2e" stroke-width="3" stroke-dasharray="12 12"/>
     <g transform="translate(250 50)"><ellipse rx="16" ry="19" fill="#f7ecee"/><ellipse rx="6" ry="19" fill="#e11d2e"/><rect x="-4" y="20" width="8" height="6" fill="#5a2a1a"/></g>
     <g transform="translate(110 45)"><path d="M-22 3 L0 -2 L22 3 L0 2Z" fill="#1d1a22"/><ellipse rx="6" ry="4" fill="#1d1a22"/><circle cx="-21" cy="3" r="1.5" fill="#ff2b3e"/><circle cx="21" cy="3" r="1.5" fill="#6cff9a"/></g>
     <path d="M0 0 L32 0 Q12 80 20 165 L0 165Z M320 0 L288 0 Q308 80 300 165 L320 165Z M0 0 H320 V10 Q160 22 0 10Z" fill="#0b0406"/>
     <path d="M100 200 Q160 150 220 200Z" fill="#e11d2e"/><circle cx="160" cy="172" r="7" fill="#f7ecee"/>
     <path d="M0 200 L0 160 L90 168 Q160 205 230 168 L320 160 L320 200Z" fill="#0b0406"/>`, '#7a1020','#14040a')
});
