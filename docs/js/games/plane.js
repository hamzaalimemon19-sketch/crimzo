// Plane Pilot: first-person flying from the cockpit. Fly through golden rings, dodge balloons and birds.
function plane(api){
  const W=640,H=400,F=470,XR=700,YMIN=70,YMAX=620,FAR=5200;
  let cx,cy,tx,ty,bank,pitch,speed,objs,t,acc,dist,keys={},path,fog,gold,pops,prop=0;
  const mountains=Array.from({length:24},(_,i)=>({x:i*140,h:30+rnd(60)}));
  const spawn=()=>{
    path.x=clamp(path.x+(Math.random()-.5)*700,-XR+150,XR-150);path.y=clamp(path.y+(Math.random()-.5)*300,YMIN+120,YMAX-80);
    objs.push({k:'ring',x:path.x,y:path.y,z:FAR,r:150});
    const n=1+(speed>2200?1:0)+(Math.random()<.5?1:0);
    for(let i=0;i<n;i++){let x,y,tries=0;do{x=(Math.random()*2-1)*XR;y=YMIN+Math.random()*(YMAX-YMIN);tries++}while(Math.hypot(x-path.x,y-path.y)<330&&tries<20);
      if(Math.random()<.55)objs.push({k:'balloon',x,y,z:FAR+300+Math.random()*900,r:105,col:Math.random()<.5?'#e11d2e':'#f7ecee'});
      else for(let b=0;b<3;b++)objs.push({k:'bird',x:x+b*70-70,y:y+(b%2)*35,z:FAR+400+b*60,r:34,ph:Math.random()*6,vx:(Math.random()-.5)*160})}
    if(Math.random()<.35)objs.push({k:'cloud',x:(Math.random()*2-1)*XR,y:YMIN+Math.random()*(YMAX-YMIN),z:FAR+600,r:260})};
  return {w:W,h:H,hover:true,
    reset(){cx=tx=0;cy=ty=300;bank=0;pitch=0;speed=1500;objs=[];t=.4;acc=0;dist=0;path={x:0,y:300};fog=0;gold=0;pops=[]},
    step(dt){
      speed=Math.min(3000,speed+dt*14);dist+=speed*dt;prop+=dt*60;
      if(keys.L)tx-=900*dt;if(keys.R)tx+=900*dt;if(keys.U)ty+=600*dt;if(keys.D)ty-=600*dt;
      tx=clamp(tx,-XR,XR);ty=clamp(ty,YMIN,YMAX);
      const ox=cx,oy=cy;cx+=(tx-cx)*Math.min(1,dt*2.6);cy+=(ty-cy)*Math.min(1,dt*2.6);
      bank+=(clamp((cx-ox)/dt/900,-.55,.55)-bank)*Math.min(1,dt*5);pitch+=(clamp((cy-oy)/dt*.09,-45,45)-pitch)*Math.min(1,dt*5);
      t-=dt;if(t<=0){t=1100/speed+.35;spawn()}
      for(const o of objs){const z0=o.z;o.z-=speed*dt;if(o.k=='bird'){o.ph+=dt*12;o.x+=o.vx*dt}
        if(z0>0&&o.z<=0){const d=Math.hypot(o.x-cx,o.y-cy);
          if(o.k=='ring'&&d<o.r*.9){api.add(25);gold=.5;pops.push({t:.8})}
          if(o.k=='balloon'&&d<o.r+30)return api.end();
          if(o.k=='bird'&&d<o.r+26)return api.end();
          if(o.k=='cloud'&&d<o.r)fog=.8}}
      objs=objs.filter(o=>o.z>-50);fog=Math.max(0,fog-dt);gold=Math.max(0,gold-dt);pops=pops.filter(p=>(p.t-=dt)>0);
      acc+=speed*dt/400;while(acc>=1){acc--;api.add(1)}},
    key(k,down){const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D'}[k];if(m){keys[m]=down;if(down){tx=cx;ty=cy}}},
    ptr(type,x,y){if(type!='up'){tx=clamp((x/W-.5)*2.3*XR,-XR,XR);ty=clamp(YMAX-(y/(H*.8))*(YMAX-YMIN),YMIN,YMAX)}},
    draw(c,dt){
      const hy=H/2+pitch;
      const P=(x,y,z)=>{const s=F/z;return{X:W/2+(x-cx)*s,Y:hy-(y-cy)*s,s}};
      c.save();c.translate(W/2,H/2);c.rotate(-bank);c.translate(-W/2,-H/2);
      // sky and sun
      const g=c.createLinearGradient(0,hy-H,0,hy);g.addColorStop(0,'#0d0306');g.addColorStop(.6,'#4a0d18');g.addColorStop(1,'#d42a3a');c.fillStyle=g;c.fillRect(-W,hy-H*1.5,W*3,H*1.5);
      const sx=W*.68-cx*.05;const sg=c.createRadialGradient(sx,hy,5,sx,hy,180);sg.addColorStop(0,'rgba(255,210,170,.8)');sg.addColorStop(1,'rgba(255,120,120,0)');c.fillStyle=sg;c.fillRect(sx-200,hy-200,400,400);
      c.fillStyle='#ffd9dd';c.beginPath();c.arc(sx,hy-6,38,Math.PI,0);c.fill();
      // far mountains
      c.fillStyle='#3a0a12';c.beginPath();c.moveTo(-W,hy);const mo=((cx*.08)%140+140)%140;
      for(let i=0;i<mountains.length;i++){const m=mountains[i],x=-W*.5+i*140-mo;c.lineTo(x+70,hy-m.h*(cy<200?1:.8));c.lineTo(x+140,hy)}c.lineTo(W*2,hy);c.fill();
      // ground with a perspective grid
      const gg=c.createLinearGradient(0,hy,0,H*1.5);gg.addColorStop(0,'#2a0a10');gg.addColorStop(1,'#0d0306');c.fillStyle=gg;c.fillRect(-W,hy,W*3,H*2);
      c.lineWidth=1.5;
      for(let k=1;k<45;k++){const z=k*160-(dist%160);if(z<30)continue;const Y=hy+cy*F/z;if(Y>H*2)continue;c.strokeStyle=`rgba(225,29,46,${Math.min(.6,90/z+.05)})`;c.beginPath();c.moveTo(-W,Y);c.lineTo(W*2,Y);c.stroke()}
      const gx0=Math.floor((cx-4000)/250)*250;
      for(let gx=gx0;gx<cx+4000;gx+=250){const a=P(gx,0,40),b=P(gx,0,FAR*2);c.strokeStyle='rgba(225,29,46,.3)';c.beginPath();c.moveTo(a.X,a.Y);c.lineTo(b.X,b.Y);c.stroke()}
      // objects far to near
      for(const o of [...objs].sort((a,b)=>b.z-a.z)){if(o.z<25)continue;const p=P(o.x,o.y,o.z),r=o.r*p.s,fade=Math.min(1,(FAR+900-o.z)/900);c.globalAlpha=Math.max(0,fade);
        if(o.k=='ring'){c.shadowColor='#ffb14a';c.shadowBlur=Math.min(30,r*.3);c.strokeStyle='#ffc857';c.lineWidth=Math.max(2,26*p.s);c.beginPath();c.arc(p.X,p.Y,r,0,7);c.stroke();c.shadowBlur=0;
          c.strokeStyle='#e11d2e';c.setLineDash([r*.35,r*.35]);c.lineWidth=Math.max(1,10*p.s);c.beginPath();c.arc(p.X,p.Y,r,0,7);c.stroke();c.setLineDash([])}
        if(o.k=='balloon'){c.fillStyle=o.col;c.beginPath();c.ellipse(p.X,p.Y-r*.15,r,r*1.15,0,0,7);c.fill();c.fillStyle=o.col=='#e11d2e'?'#f7ecee':'#e11d2e';c.beginPath();c.ellipse(p.X,p.Y-r*.15,r*.35,r*1.15,0,0,7);c.fill();
          c.strokeStyle='#2a0a10';c.lineWidth=Math.max(1,4*p.s);c.beginPath();c.moveTo(p.X-r*.6,p.Y+r*.75);c.lineTo(p.X-r*.2,p.Y+r*1.3);c.moveTo(p.X+r*.6,p.Y+r*.75);c.lineTo(p.X+r*.2,p.Y+r*1.3);c.stroke();c.fillStyle='#5a2a1a';c.fillRect(p.X-r*.25,p.Y+r*1.28,r*.5,r*.35)}
        if(o.k=='bird'){const f=Math.sin(o.ph)*r*.5;c.strokeStyle='#0b0306';c.lineWidth=Math.max(1.5,10*p.s);c.lineCap='round';c.beginPath();c.moveTo(p.X-r,p.Y-f);c.quadraticCurveTo(p.X-r*.4,p.Y-r*.3,p.X,p.Y+r*.15);c.quadraticCurveTo(p.X+r*.4,p.Y-r*.3,p.X+r,p.Y-f);c.stroke()}
        if(o.k=='cloud'){c.fillStyle='rgba(255,205,210,.35)';for(const [a,b,q] of [[0,0,1],[-.6,.1,.7],[.6,.15,.75],[.25,-.3,.6]]){c.beginPath();c.arc(p.X+a*r,p.Y+b*r,r*q*.6,0,7);c.fill()}}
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
      c.fillStyle='#0b0406';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.8);c.lineTo(W*.28,H*.84);c.quadraticCurveTo(W*.5,H*1.02,W*.72,H*.84);c.lineTo(W,H*.8);c.lineTo(W,H);c.fill();
      c.strokeStyle='#e11d2e';c.lineWidth=2;c.beginPath();c.moveTo(0,H*.8);c.lineTo(W*.28,H*.84);c.moveTo(W*.72,H*.84);c.lineTo(W,H*.8);c.stroke();
      const gauge=(x,label,val,fn)=>{c.fillStyle='#1a080c';c.beginPath();c.arc(x,H*.92,26,0,7);c.fill();c.strokeStyle='#3a0d16';c.lineWidth=2;c.stroke();fn(x,H*.92);c.fillStyle='#bfa5aa';c.font='10px Outfit,sans-serif';c.textAlign='center';c.fillText(label,x,H*.995);c.fillStyle='#f7ecee';c.font='12px "Russo One",sans-serif';if(val!=null)c.fillText(val,x,H*.92+4)};
      gauge(W*.08,'ALT',Math.round(cy*3),()=>{});
      gauge(W*.19,'',null,(x,y)=>{c.save();c.beginPath();c.arc(x,y,22,0,7);c.clip();c.translate(x,y);c.rotate(-bank);c.fillStyle='#4a0d18';c.fillRect(-30,-30,60,30+pitch*.3);c.fillStyle='#2a0a10';c.fillRect(-30,pitch*.3,60,30);c.restore();c.strokeStyle='#ffc857';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y);c.lineTo(x-4,y);c.moveTo(x+4,y);c.lineTo(x+12,y);c.stroke()});
      gauge(W*.92,'KNOTS',Math.round(speed/10),()=>{});
      c.font='22px "Russo One",sans-serif';for(const p of pops){c.fillStyle=`rgba(255,200,87,${p.t})`;c.fillText('+25',W/2,H/2-40-(.8-p.t)*50)}c.textAlign='left'}
  };
}

CRIMZO.add({id:'plane',name:'Plane Pilot',cat:'Flying',isNew:true,make:plane,
  blurb:'Fly a red stunt plane from the cockpit. Thread golden rings and dodge balloons and birds.',
  how:'Point the mouse or drag your finger where you want to fly, or use the arrow keys. Each golden ring is worth 25. Clouds are safe to fly through.',score:'Score',
  art:()=>frame('plane',
    `<rect width="320" height="110" fill="#4a0d18" opacity=".6"/><circle cx="220" cy="108" r="40" fill="#ffc8a0" opacity=".3"/><path d="M200 108 A20 20 0 0 1 240 108Z" fill="#ffd9dd"/>
     <path d="M0 108 L30 90 L60 108 L95 85 L130 108 L170 92 L205 108 L250 88 L290 108 L320 95 L320 108Z" fill="#3a0a12"/>
     <rect y="108" width="320" height="92" fill="#2a0a10"/>
     ${[118,132,152,180].map(y=>`<path d="M0 ${y} H320" stroke="#e11d2e" stroke-width="1.5" opacity=".45"/>`).join('')}
     ${[-200,-100,0,100,200].map(d=>`<path d="M${160+d*.1} 108 L${160+d*2} 200" stroke="#e11d2e" stroke-width="1.2" opacity=".35"/>`).join('')}
     <circle cx="160" cy="80" r="34" fill="none" stroke="#ffc857" stroke-width="7"/><circle cx="160" cy="80" r="34" fill="none" stroke="#e11d2e" stroke-width="3" stroke-dasharray="12 12"/>
     <circle cx="90" cy="60" r="14" fill="none" stroke="#ffc857" stroke-width="3"/>
     <g transform="translate(250 50)"><ellipse rx="16" ry="19" fill="#f7ecee"/><ellipse rx="6" ry="19" fill="#e11d2e"/><rect x="-4" y="20" width="8" height="6" fill="#5a2a1a"/></g>
     <path d="M60 30 q6 -6 12 0 q6 -6 12 0" stroke="#0b0306" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M0 0 L32 0 Q12 80 20 165 L0 165Z M320 0 L288 0 Q308 80 300 165 L320 165Z M0 0 H320 V10 Q160 22 0 10Z" fill="#0b0406"/>
     <path d="M100 200 Q160 150 220 200Z" fill="#e11d2e"/><circle cx="160" cy="172" r="7" fill="#f7ecee"/>
     <path d="M0 200 L0 160 L90 168 Q160 205 230 168 L320 160 L320 200Z" fill="#0b0406"/>`, '#7a1020','#14040a')
});
