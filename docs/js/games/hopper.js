function hopper(api){
  const W=400,H=600,GAP=170,BX=110; let y,vy,pipes,t,dist,flap=0,rot=0,wing=0;
  const city=Array.from({length:14},(_,i)=>({x:i*40,h:40+rnd(90),w:30+rnd(14)}));
  return {w:W,h:H,
    reset(){y=270;vy=-250;pipes=[];t=.9;dist=0;rot=0;wing=0},
    step(dt){vy=Math.min(620,vy+1350*dt);y+=vy*dt;rot+=(clamp(vy/800,-.45,1.2)-rot)*Math.min(1,dt*9);wing+=dt*(vy<0?26:10);dist+=dt;flap+=dt;t-=dt;
      if(t<=0){t=1.45;pipes.push({x:W+20,g:150+Math.random()*(H-60-300),p:false})}
      for(const p of pipes){p.x-=175*dt;if(!p.p&&p.x+60<BX){p.p=true;api.add(1)}
        if(BX+14>p.x&&BX-14<p.x+60&&(y-14<p.g-GAP/2||y+14>p.g+GAP/2))return api.end()}
      pipes=pipes.filter(p=>p.x>-80);if(y>H-60-14||y<-60)return api.end()},
    key(k,down){if(down&&(k=='Space'||k=='ArrowUp'||k=='KeyW')){vy=-410;flap=0}},
    ptr(type){if(type=='down'){vy=-410;flap=0}},
    draw(c,dt){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4a0d18');g.addColorStop(.7,'#1a0509');g.addColorStop(1,'#0d0306');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,217,221,.12)';c.beginPath();c.arc(300,110,60,0,7);c.fill();c.fillStyle='#ffd9dd';c.beginPath();c.arc(300,110,34,0,7);c.fill();
      c.fillStyle='#2a080f';const off=(dist*30)%560;for(const b of city){let x=b.x-off;if(x<-50)x+=560;c.fillRect(x,H-60-b.h,b.w,b.h);c.fillStyle='rgba(255,177,74,.35)';for(let k=12;k<b.h-6;k+=16)c.fillRect(x+6,H-60-b.h+k,4,5);c.fillStyle='#2a080f'}
      for(const p of pipes){const top=p.g-GAP/2,bot=p.g+GAP/2;c.fillStyle='#1b080c';c.fillRect(p.x,0,60,top);c.fillRect(p.x,bot,60,H-bot);
        c.fillStyle='#e11d2e';c.beginPath();c.roundRect(p.x-6,top-18,72,18,4);c.roundRect(p.x-6,bot,72,18,4);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.fillRect(p.x,top-15,60,3);c.fillRect(p.x,bot+3,60,3)}
      c.fillStyle='#3a0f17';c.fillRect(0,H-60,W,60);c.fillStyle='#e11d2e';c.fillRect(0,H-60,W,4);c.fillStyle='#2a0a10';const go=(dist*175)%40;for(let x=-go;x<W;x+=40){c.beginPath();c.moveTo(x,H-56);c.lineTo(x+20,H-56);c.lineTo(x+4,H);c.lineTo(x-16,H);c.fill()}
      c.save();c.translate(BX,y);c.rotate(rot);
      c.fillStyle='#ff3b4e';c.beginPath();c.arc(0,0,17,0,7);c.fill();c.fillStyle='#ff8a95';c.beginPath();c.ellipse(-3,7,11,7,0,0,7);c.fill();
      c.fillStyle='#b3101f';c.beginPath();c.ellipse(-8,-1,10,6,Math.sin(wing)*.55-.25,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(7,-6,6,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(9,-6,3,0,7);c.fill();
      c.fillStyle='#ffc857';c.beginPath();c.moveTo(14,-1);c.lineTo(25,3);c.lineTo(14,7);c.fill();c.restore()}
  };
}

CRIMZO.add({id:'hopper',name:'Sky Hopper',cat:'Arcade',make:hopper,blurb:'Flap a tiny red bird through the pillars of a midnight city.',how:'Tap, click, Space or Up to flap. Each pillar you pass is a point.',score:'Pillars',
  art:()=>frame('hopper',
    `<circle cx="165" cy="40" r="22" fill="#ffd9dd" opacity=".9"/><circle cx="157" cy="35" r="5" fill="#f0bcc2"/>
     <path d="M0 170 L0 140 L20 140 L20 120 L45 120 L45 150 L70 150 L70 110 L95 110 L95 145 L130 145 L130 125 L160 125 L160 150 L320 150 L320 170Z" fill="#26070d"/>
     <rect x="70" y="0" width="44" height="70" fill="#1b080c"/><rect x="64" y="58" width="56" height="16" rx="3" fill="#e11d2e"/>
     <rect x="70" y="140" width="44" height="60" fill="#1b080c"/><rect x="64" y="136" width="56" height="16" rx="3" fill="#e11d2e"/>
     <rect x="230" y="0" width="44" height="40" fill="#1b080c"/><rect x="224" y="30" width="56" height="16" rx="3" fill="#e11d2e"/>
     <rect x="230" y="125" width="44" height="80" fill="#1b080c"/><rect x="224" y="121" width="56" height="16" rx="3" fill="#e11d2e"/>
     <rect y="180" width="320" height="20" fill="#3a0f17"/>
     <g transform="translate(170 100) rotate(-12)"><circle r="20" fill="#ff3b4e"/><ellipse cx="-4" cy="8" rx="13" ry="8" fill="#ff8a95"/><ellipse cx="-10" cy="-2" rx="11" ry="7" fill="#b3101f" transform="rotate(-25)"/><circle cx="8" cy="-7" r="7" fill="#fff"/><circle cx="10" cy="-7" r="3.5" fill="#111"/><path d="M17 -1 L29 3 L17 7Z" fill="#ffc857"/></g>`, '#4a0d18','#120408')
});
