function hopper(api){
  const W=400,H=600,BX=110; let GAP=170,y,vy,pipes,t,dist,flap=0,rot=0,wing=0,T=0,puffs=[];
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'));return cv};
  const STARS=Array.from({length:50},()=>[Math.random()*W,Math.random()*H*.5,Math.random()*1.4+.4,Math.random()*6]);
  const sky=(w,h,c0,c1,win,maxH)=>mk(w,h,(c)=>{let x=0;while(x<w){const bw=26+Math.random()*30,bh=h*.35+Math.random()*(h*.65);if(x+bw>w-2){x=w;break}
      const g=c.createLinearGradient(0,h-bh,0,h);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.fillRect(x,h-bh,bw,bh);
      for(let yy=h-bh+6;yy<h-4;yy+=9)for(let xx=x+4;xx<x+bw-5;xx+=7)if(Math.random()<win){c.fillStyle=`rgba(255,${180+Math.random()*60|0},120,${.3+Math.random()*.5})`;c.fillRect(xx,yy,3,4)}x+=bw+2}});
  const FAR=sky(600,150,'#3a0c18','#24070f',.12),NEAR=sky(560,110,'#20060c','#140408',.25);
  const CLD=mk(800,300,(c)=>{for(let i=0;i<14;i++){const x=Math.random()*760+20,y=60+Math.random()*200,r=30+Math.random()*50,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,160,175,.12)');g.addColorStop(1,'rgba(255,160,175,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}});
  const PG=(()=>{const c=document.createElement('canvas').getContext('2d'),g=c.createLinearGradient(0,0,60,0);g.addColorStop(0,'#3a0f17');g.addColorStop(.3,'#6a1a26');g.addColorStop(.55,'#3a0f17');g.addColorStop(1,'#14050a');return g})();
  const CG=(()=>{const c=document.createElement('canvas').getContext('2d'),g=c.createLinearGradient(-6,0,66,0);g.addColorStop(0,'#a50e1d');g.addColorStop(.3,'#ff4a5c');g.addColorStop(.6,'#e11d2e');g.addColorStop(1,'#7e0c1e');return g})();
  const BRK=(()=>{const c=document.createElement('canvas').getContext('2d'),t=mk(60,24,(k)=>{k.fillStyle='rgba(0,0,0,.18)';k.fillRect(0,11,60,2);k.fillRect(0,23,60,1);k.fillRect(20,0,2,11);k.fillRect(44,12,2,11)});return c.createPattern(t,'repeat')})();
  const CGLOW=GFX.glow('rgba(255,60,80,.55)',64);let trail=[];
  const city=Array.from({length:14},(_,i)=>({x:i*40,h:40+rnd(90),w:30+rnd(14)}));
  return {w:W,h:H,
    reset(){trail=[];GAP=DIFF.p(215,170,138);y=270;vy=-250;pipes=[];t=.9;dist=0;rot=0;wing=0;puffs=[]},
    step(dt){vy=Math.min(620,vy+1350*dt);y+=vy*dt;rot+=(clamp(vy/800,-.45,1.2)-rot)*Math.min(1,dt*9);wing+=dt*(vy<0?26:10);dist+=dt;flap+=dt;t-=dt;
      if(t<=0){t=1.45;pipes.push({x:W+20,g:150+Math.random()*(H-60-300),p:false})}
      for(const p of pipes){p.x-=175*dt;if(!p.p&&p.x+60<BX){p.p=true;api.add(1);api.ev?.('pipe')}
        if(BX+14>p.x&&BX-14<p.x+60&&(y-14<p.g-GAP/2||y+14>p.g+GAP/2))return api.end()}
      pipes=pipes.filter(p=>p.x>-80);if(y>H-60-14||y<-60)return api.end()},
    key(k,down){if(down&&(k=='Space'||k=='ArrowUp'||k=='KeyW')){vy=-410;flap=0;puffs.push({x:BX-14,y:y+6,t:0})}},
    ptr(type){if(type=='down'){vy=-410;flap=0;puffs.push({x:BX-14,y:y+6,t:0})}},
    draw(c,dt){T+=dt;
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0610');g.addColorStop(.45,'#4a0d1c');g.addColorStop(.8,'#7a1a24');g.addColorStop(1,'#2a080e');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(const [x,yy,r,ph] of STARS){c.globalAlpha=.3+.4*Math.sin(T*1.3+ph);c.fillStyle='#ffe9ec';c.fillRect(x,yy,r,r)}c.globalAlpha=1;
      const mg=c.createRadialGradient(300,110,20,300,110,120);mg.addColorStop(0,'rgba(255,217,221,.35)');mg.addColorStop(1,'rgba(255,217,221,0)');c.fillStyle=mg;c.fillRect(180,-10,240,240);
      const mo=c.createRadialGradient(290,100,4,300,110,34);mo.addColorStop(0,'#fff6f7');mo.addColorStop(1,'#f2c6cc');c.fillStyle=mo;c.beginPath();c.arc(300,110,34,0,7);c.fill();
      c.fillStyle='rgba(200,140,150,.35)';for(const [dx,dy,r] of [[-10,-8,7],[9,6,5],[4,-15,4],[-6,13,4]]){c.beginPath();c.arc(300+dx,110+dy,r,0,7);c.fill()}
      for(const [img,sp,yy] of [[CLD,8,0],[FAR,18,H-60-FAR.height],[NEAR,40,H-60-NEAR.height]]){const o=(dist*sp)%img.width;c.drawImage(img,-o,yy);c.drawImage(img,img.width-o,yy)}
      for(const p of pipes){const top=p.g-GAP/2,bot=p.g+GAP/2;
        c.fillStyle='rgba(0,0,0,.35)';c.fillRect(p.x+60,0,10,top-18);c.fillRect(p.x+60,bot+18,10,H-60-bot-18);
        c.fillStyle=PG;c.save();c.translate(p.x,0);c.fillRect(0,0,60,top);c.fillRect(0,bot,60,H-bot);
        c.fillStyle=BRK;c.fillRect(0,0,60,top-18);c.fillRect(0,bot+18,60,H-bot);
        c.fillStyle=CG;c.beginPath();c.roundRect(-6,top-22,72,22,5);c.roundRect(-6,bot,72,22,5);c.fill();
        c.globalCompositeOperation='lighter';c.globalAlpha=.55+.15*Math.sin(T*3+p.x*.05);c.drawImage(CGLOW,-30,top-50,120,70);c.drawImage(CGLOW,-30,bot-20,120,70);c.globalAlpha=1;c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,200,120,.55)';for(let yy=top-60;yy>8;yy-=46)c.fillRect(24,yy,12,16);for(let yy=bot+50;yy<H-80;yy+=46)c.fillRect(24,yy,12,16);
        c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-2,top-19,64,3);c.fillRect(-2,bot+3,64,3);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-6,top-4,72,4);c.fillRect(-6,bot+18,72,4);c.restore()}
      const gg=c.createLinearGradient(0,H-60,0,H);gg.addColorStop(0,'#4a1420');gg.addColorStop(1,'#1a060b');c.fillStyle=gg;c.fillRect(0,H-60,W,60);
      for(const p of pipes){const g2=c.createLinearGradient(0,H-56,0,H-10);g2.addColorStop(0,'rgba(255,74,92,.28)');g2.addColorStop(1,'rgba(255,74,92,0)');c.fillStyle=g2;c.fillRect(p.x-6,H-56,72,46)}
      c.fillStyle='#ff3348';c.fillRect(0,H-60,W,4);c.fillStyle='rgba(255,180,190,.4)';c.fillRect(0,H-60,W,1);
      c.fillStyle='rgba(0,0,0,.25)';const go=(dist*175)%40;for(let x=-go;x<W+40;x+=40){c.beginPath();c.moveTo(x,H-56);c.lineTo(x+20,H-56);c.lineTo(x+4,H);c.lineTo(x-16,H);c.fill()}
      const sh=clamp((H-60-y)/400,0,1);c.fillStyle=`rgba(0,0,0,${.35*(1-sh)})`;c.beginPath();c.ellipse(BX,H-57,18*(1-sh*.5),4,0,0,7);c.fill();
      for(const q of puffs){q.t+=dt;q.x-=dt*120;q.y+=dt*30}puffs=puffs.filter(q=>q.t<.5);for(const q of puffs){c.globalAlpha=.5*(1-q.t/.5);c.fillStyle='#ffd9dd';c.beginPath();c.arc(q.x,q.y,4+q.t*18,0,7);c.fill()}c.globalAlpha=1;
      trail.push({x:BX-12,y:y+2,t:0});for(const q of trail){q.t+=dt;q.x-=175*dt}trail=trail.filter(q=>q.t<.35);c.globalCompositeOperation='lighter';for(const q of trail){c.globalAlpha=(1-q.t/.35)*.35;c.fillStyle='#ff6a7a';c.beginPath();c.arc(q.x,q.y,5*(1-q.t/.35)+1,0,7);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      c.save();c.translate(BX,y);c.rotate(rot);
      c.fillStyle='#b3101f';c.beginPath();c.moveTo(-14,-2);c.lineTo(-27,-9);c.lineTo(-24,0);c.lineTo(-28,6);c.lineTo(-14,5);c.fill();
      const bd=c.createRadialGradient(-4,-7,2,0,0,19);bd.addColorStop(0,'#ff7a86');bd.addColorStop(.6,'#ff3b4e');bd.addColorStop(1,'#a50e1d');c.fillStyle=bd;c.beginPath();c.ellipse(0,0,18,16,0,0,7);c.fill();
      c.fillStyle='#ffc2c8';c.beginPath();c.ellipse(-1,8,11,6.5,0,0,7);c.fill();
      const wa=flap<.18?-.9+flap/.18*1.6:.7*Math.sin(wing)*.6;c.save();c.translate(-4,0);c.rotate(wa);const wg2=c.createLinearGradient(0,-8,0,8);wg2.addColorStop(0,'#d4182a');wg2.addColorStop(1,'#7e0c1e');c.fillStyle=wg2;
      c.beginPath();c.moveTo(4,-3);c.quadraticCurveTo(-8,-14,-17,-4);c.quadraticCurveTo(-10,0,-15,4);c.quadraticCurveTo(-4,6,4,3);c.fill();c.restore();
      c.fillStyle='#fff';c.beginPath();c.ellipse(8,-6,6.5,7,0,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(10,-5.5,3.2,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(11,-7,1.2,0,7);c.fill();
      c.fillStyle='#ffc857';c.beginPath();c.moveTo(14,-2);c.quadraticCurveTo(22,-2,27,2);c.lineTo(14,3);c.fill();c.fillStyle='#e0962a';c.beginPath();c.moveTo(14,3);c.lineTo(25,3.5);c.quadraticCurveTo(20,7,14,7);c.fill();
      c.restore()}
  };
}

CRIMZO.add({id:'hopper',ctl:{pc:[['Space / Click','Flap']],touch:[['Tap','Flap']]},name:'Sky Hopper',cat:'Arcade',make:hopper,blurb:'Flap a tiny red bird through the pillars of a midnight city.',how:'Tap, click, Space or Up to flap. Each pillar you pass is a point.',score:'Pillars',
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
