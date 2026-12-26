function hopper(api){
  const WD=CRIMZO.wide,W=WD?960:400,H=600,BX=WD?250:110,SW=400,OX=(W-SW)/2; let GAP=170,y,vy,pipes,t,dist,flap=0,rot=0,wing=0,T=0,puffs=[];
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'));return cv};
  const STARS=Array.from({length:50},()=>[Math.random()*W,Math.random()*H*.5,Math.random()*1.4+.4,Math.random()*6]);
  const sky=(w,h,c0,c1,win,maxH)=>mk(w,h,(c)=>{let x=0;while(x<w){const bw=26+Math.random()*30,bh=h*.35+Math.random()*(h*.65);if(x+bw>w-2){x=w;break}
      const g=c.createLinearGradient(0,h-bh,0,h);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.fillRect(x,h-bh,bw,bh);
      for(let yy=h-bh+6;yy<h-4;yy+=9)for(let xx=x+4;xx<x+bw-5;xx+=7)if(Math.random()<win){c.fillStyle=`rgba(255,${180+Math.random()*60|0},120,${.3+Math.random()*.5})`;c.fillRect(xx,yy,3,4)}x+=bw+2}});
  const FAR=sky(600,150,'#3a0c18','#24070f',.12),NEAR=sky(560,110,'#20060c','#140408',.25);
  const CLD=mk(800,300,(c)=>{for(let i=0;i<14;i++){const x=Math.random()*760+20,y=60+Math.random()*200,r=30+Math.random()*50,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,160,175,.12)');g.addColorStop(1,'rgba(255,160,175,0)');c.fillStyle=g;for(const dx of [-800,0,800]){c.save();c.translate(dx,0);c.fillRect(x-r,y-r,r*2,r*2);c.restore()}}});
  const PG=(()=>{const c=document.createElement('canvas').getContext('2d'),g=c.createLinearGradient(0,0,60,0);g.addColorStop(0,'#3a0f17');g.addColorStop(.3,'#6a1a26');g.addColorStop(.55,'#3a0f17');g.addColorStop(1,'#14050a');return g})();
  const CG=(()=>{const c=document.createElement('canvas').getContext('2d'),g=c.createLinearGradient(-6,0,66,0);g.addColorStop(0,'#a50e1d');g.addColorStop(.3,'#ff4a5c');g.addColorStop(.6,'#e11d2e');g.addColorStop(1,'#7e0c1e');return g})();
  const BRK=(()=>{const c=document.createElement('canvas').getContext('2d'),t=mk(60,24,(k)=>{k.fillStyle='rgba(0,0,0,.18)';k.fillRect(0,11,60,2);k.fillRect(0,23,60,1);k.fillRect(20,0,2,11);k.fillRect(44,12,2,11)});return c.createPattern(t,'repeat')})();
  const CGLOW=GFX.glow('rgba(255,60,80,.55)',64);let trail=[];
  // ---------- coins + shop ----------
  const SKINS=[{n:'Crimzo',p:0,b:['#ff7a86','#ff3b4e','#a50e1d'],w:['#d4182a','#7e0c1e'],bel:'#ffc2c8',tr:'#ff6a7a'},{n:'Goldie',p:40,b:['#fff2a0','#ffd23a','#b8860b'],w:['#e8b020','#8a6008'],bel:'#fff6cc',tr:'#ffd860',crown:1},
    {n:'Frosty',p:90,b:['#e8faff','#7ad8ff','#2a7ab0'],w:['#5ac0f0','#1a5a90'],bel:'#f2fcff',tr:'#a8ecff'},{n:'Shadow',p:180,b:['#5a5a66','#2a2a32','#0a0a0e'],w:['#3a3a44','#0e0e12'],bel:'#4a4a54',tr:'#ff2a3a',eyes:'#ff2a3a'},
    {n:'Rainbow',p:350,b:['#ffffff','#ff5ad8','#7a2ad8'],w:['#3ad8ff','#2a6ad8'],bel:'#fff0fa',tr:'rainbow'}];
  let coins=+store.get('hop-coins',0)||0,owned=store.get('hop-owned',[0]),skin=+store.get('hop-skin',0)||0,magL=+store.get('hop-mag',0)||0,shieldN=+store.get('hop-shield',0)||0,mode='shop',runC=0,shieldOn=false,hurt=0,cms=[],shopMsg=null;
  if(!Array.isArray(owned))owned=[0];if(!owned.includes(skin))skin=0;
  const MAGP=[60,150,300],SHP=25,saveC=()=>store.set('hop-coins',coins);
  const SB=i=>({x:12+i*76,y:176,w:70,h:100}),PB={sh:{x:16,y:330,w:178,h:96},mg:{x:206,y:330,w:178,h:96},go:{x:70,y:458,w:260,h:64}};
  const inB=(b,x,y)=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h;
  const start=()=>{mode='play';shieldOn=false;if(shieldN>0){shieldN--;store.set('hop-shield',shieldN);shieldOn=true}runC=0;vy=-410;SFX.tone(660,.08,.1,'sine',990)};
  const tapShop=(x,y)=>{for(let i=0;i<SKINS.length;i++)if(inB(SB(i),x,y)){const k=SKINS[i];if(owned.includes(i)){skin=i;store.set('hop-skin',i);SFX.tone(700,.05,.1)}else if(coins>=k.p){coins-=k.p;saveC();owned.push(i);store.set('hop-owned',owned);skin=i;store.set('hop-skin',i);SFX.tone(880,.15,.15,'triangle',1320);shopMsg={s:'You got '+k.n+'!',t:2}}else{SFX.tone(160,.15,.12,'square');shopMsg={s:'Need '+(k.p-coins)+' more coins',t:2}}return}
    if(inB(PB.sh,x,y)){if(shieldN>=3){shopMsg={s:'You can hold 3 shields',t:2};return}if(coins>=SHP){coins-=SHP;saveC();shieldN++;store.set('hop-shield',shieldN);SFX.tone(880,.12,.15,'triangle',1320);shopMsg={s:'Shield ready for your next run!',t:2}}else{SFX.tone(160,.15,.12,'square');shopMsg={s:'Need '+(SHP-coins)+' more coins',t:2}}return}
    if(inB(PB.mg,x,y)){if(magL>=3){shopMsg={s:'Magnet is maxed out!',t:2};return}const pr=MAGP[magL];if(coins>=pr){coins-=pr;saveC();magL++;store.set('hop-mag',magL);SFX.tone(880,.12,.15,'triangle',1320);shopMsg={s:'Magnet level '+magL+'!',t:2}}else{SFX.tone(160,.15,.12,'square');shopMsg={s:'Need '+(pr-coins)+' more coins',t:2}}return}
    if(inB(PB.go,x,y))start()};
  const coinD=(c,x,y,r,t)=>{const sq=Math.abs(Math.cos(t*4));c.save();c.translate(x,y);c.scale(Math.max(.15,sq),1);c.fillStyle='#b8860b';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle='#ffd23a';c.beginPath();c.arc(0,0,r*.82,0,7);c.fill();c.fillStyle='#fff2a0';c.beginPath();c.arc(-r*.25,-r*.25,r*.3,0,7);c.fill();c.fillStyle='#b8860b';c.font=`bold ${r}px sans-serif`;c.textAlign='center';c.fillText('C',0,r*.36);c.restore()};
  const drawBird=(c,bx,by,rt,S,sc=1)=>{c.save();c.translate(bx,by);c.rotate(rt);c.scale(sc,sc);
      c.fillStyle=S.w[1];c.beginPath();c.moveTo(-14,-2);c.lineTo(-27,-9);c.lineTo(-24,0);c.lineTo(-28,6);c.lineTo(-14,5);c.fill();
      const bd=c.createRadialGradient(-4,-7,2,0,0,19);bd.addColorStop(0,S.b[0]);bd.addColorStop(.6,S.b[1]);bd.addColorStop(1,S.b[2]);c.fillStyle=bd;c.beginPath();c.ellipse(0,0,18,16,0,0,7);c.fill();
      c.fillStyle=S.bel;c.beginPath();c.ellipse(-1,8,11,6.5,0,0,7);c.fill();
      const wa=flap<.18?-.9+flap/.18*1.6:.7*Math.sin(wing)*.6;c.save();c.translate(-4,0);c.rotate(wa);const wg2=c.createLinearGradient(0,-8,0,8);wg2.addColorStop(0,S.w[0]);wg2.addColorStop(1,S.w[1]);c.fillStyle=wg2;
      c.beginPath();c.moveTo(4,-3);c.quadraticCurveTo(-8,-14,-17,-4);c.quadraticCurveTo(-10,0,-15,4);c.quadraticCurveTo(-4,6,4,3);c.fill();c.restore();
      c.fillStyle='#fff';c.beginPath();c.ellipse(8,-6,6.5,7,0,0,7);c.fill();c.fillStyle=S.eyes||'#111';c.beginPath();c.arc(10,-5.5,3.2,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(11,-7,1.2,0,7);c.fill();
      c.fillStyle='#ffc857';c.beginPath();c.moveTo(14,-2);c.quadraticCurveTo(22,-2,27,2);c.lineTo(14,3);c.fill();c.fillStyle='#e0962a';c.beginPath();c.moveTo(14,3);c.lineTo(25,3.5);c.quadraticCurveTo(20,7,14,7);c.fill();
      if(S.crown){c.fillStyle='#ffd23a';c.beginPath();c.moveTo(-6,-14);c.lineTo(-6,-22);c.lineTo(-2,-17);c.lineTo(2,-24);c.lineTo(6,-17);c.lineTo(10,-22);c.lineTo(10,-14);c.closePath();c.fill();c.fillStyle='#e11d2e';c.beginPath();c.arc(2,-17,1.6,0,7);c.fill()}
      c.restore()};
  const drawShop=c=>{c.fillStyle='rgba(8,3,6,.8)';c.fillRect(0,0,W,H);c.save();c.translate(OX,0);c.textAlign='center';c.fillStyle='#fff';c.font='26px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=16;c.fillText('SKY HOPPER',SW/2,62);c.shadowBlur=0;
    c.font='13px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('Grab coins between the pillars, spend them here',SW/2,86);
    coinD(c,SW/2-46,118,13,T);c.fillStyle='#ffd34a';c.font='26px "Russo One",sans-serif';c.textAlign='left';c.fillText(coins,SW/2-26,128);
    c.textAlign='left';c.font='bold 12px Outfit,sans-serif';c.fillStyle='#ff4757';c.fillText('▸ BIRDS',14,166);
    SKINS.forEach((k,i)=>{const b=SB(i),own=owned.includes(i),on=skin==i;c.fillStyle=on?'rgba(70,12,22,.95)':'rgba(20,8,12,.92)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,12);c.fill();c.strokeStyle=on?'#fff':own?'rgba(225,29,46,.7)':'rgba(225,29,46,.3)';c.lineWidth=on?2.5:1.2;c.stroke();
      drawBird(c,b.x+b.w/2-2,b.y+38,Math.sin(T*3+i)*.1,k,.95);c.textAlign='center';c.fillStyle='#fff';c.font='bold 11px Outfit,sans-serif';c.fillText(k.n,b.x+b.w/2,b.y+72);
      c.font='bold 11px Outfit,sans-serif';c.fillStyle=on?'#6cff9a':own?'#ddd':coins>=k.p?'#ffd34a':'#8a6a70';c.fillText(on?'✓ ON':own?'USE':k.p+' 🪙',b.x+b.w/2,b.y+90)});
    c.textAlign='left';c.fillStyle='#ff4757';c.font='bold 12px Outfit,sans-serif';c.fillText('▸ POWER-UPS',14,320);
    for(const[key,title,sub,price,lv]of[['sh','🛡 SHIELD','Survive one crash · used next run',SHP,'Have: '+shieldN+' / 3'],['mg','🧲 MAGNET','Pulls coins to you',magL>=3?0:MAGP[magL],'Level '+magL+' / 3']]){const b=PB[key];c.fillStyle='rgba(20,8,12,.92)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,12);c.fill();c.strokeStyle='rgba(225,29,46,.55)';c.lineWidth=1.2;c.stroke();
      c.textAlign='center';c.fillStyle='#fff';c.font='15px "Russo One",sans-serif';c.fillText(title,b.x+b.w/2,b.y+26);c.font='11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(sub,b.x+b.w/2,b.y+44);c.fillStyle='#ddd';c.fillText(lv,b.x+b.w/2,b.y+62);
      c.font='bold 13px Outfit,sans-serif';c.fillStyle=price==0?'#6cff9a':coins>=price?'#ffd34a':'#8a6a70';c.fillText(price==0?'MAX':'BUY · '+price+' 🪙',b.x+b.w/2,b.y+84)}
    const g=PB.go,gr=c.createLinearGradient(0,g.y,0,g.y+g.h);gr.addColorStop(0,'#ff4a5c');gr.addColorStop(1,'#b3101f');c.fillStyle=gr;c.beginPath();c.roundRect(g.x,g.y,g.w,g.h,32);c.fill();c.fillStyle='#fff';c.font='24px "Russo One",sans-serif';c.textAlign='center';c.fillText('PLAY ›',SW/2,g.y+41);
    c.font='12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('Tap a bird to buy or choose it · Space to play',SW/2,548);
    if(shopMsg&&shopMsg.t>0){c.fillStyle='rgba(10,4,6,.95)';c.beginPath();c.roundRect(40,560,320,30,15);c.fill();c.fillStyle='#ffd34a';c.font='bold 13px Outfit,sans-serif';c.fillText(shopMsg.s,SW/2,580)}c.textAlign='left';c.restore()};
  const city=Array.from({length:14},(_,i)=>({x:i*40,h:40+rnd(90),w:30+rnd(14)}));
  // ---- obstacles: towers, moving towers, spinning saws, laser fences and crow flocks ----
  const newObs=()=>{const r=Math.random(),k=dist<6?'tower':r<.34?'tower':r<.54?'move':r<.70?'saw':r<.86?'laser':'crow',FL=H-60;
    const o={k,x:W+20,g:150+Math.random()*(FL-300),p:false,pw:60,ph:Math.random()*6,lt:0};
    if(k=='move'){o.amp=DIFF.p(40,55,70);o.g0=clamp(o.g,150+o.amp*.6,FL-150-o.amp*.6);o.g=o.g0}
    if(k=='saw'){o.r=DIFF.p(34,40,46);o.sy=90+Math.random()*(FL-180);o.x=W+60;o.pw=o.r;o.g=o.sy<FL/2?Math.min(FL-50,o.sy+o.r+80):Math.max(50,o.sy-o.r-80)}
    if(k=='laser'){o.len=150;o.pw=o.len;o.y0=150+Math.random()*(FL-300);o.amp=DIFF.p(60,85,110);o.by=o.y0;o.g=o.y0<FL/2?Math.min(FL-40,o.y0+o.amp+60):Math.max(40,o.y0-o.amp-60)}
    if(k=='crow'){o.vx=DIFF.p(50,80,110);o.cy=110+Math.random()*(FL-220);o.birds=[0,1,2].map(i=>({dx:i*44,dy:(i-1)*38*(Math.random()<.5?1:-1),ph:Math.random()*6}));o.pw=110;o.g=o.cy<FL/2?Math.min(FL-50,o.cy+150):Math.max(50,o.cy-150)}
    return o};
  const hitObs=p=>{if(!p.k||p.k=='tower'||p.k=='move')return BX+14>p.x&&BX-14<p.x+60&&(y-14<p.g-GAP/2||y+14>p.g+GAP/2);
    if(p.k=='saw')return Math.hypot(BX-p.x,y-p.sy)<p.r+11;
    if(p.k=='laser')return BX+14>p.x&&BX-14<p.x+p.len&&Math.abs(y-p.by)<14+5;
    if(p.k=='crow')return p.birds.some(b=>Math.hypot(BX-(p.x+b.dx),y-(p.cy+b.dy+Math.sin(p.lt*4+b.ph)*10))<13+16);return false};
  const drawObs=(c,p)=>{const FL=H-60;
    if(p.k=='saw'){c.save();c.translate(p.x,p.sy);c.strokeStyle='rgba(40,10,16,.8)';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(0,p.sy<FL/2?-p.sy:FL-p.sy);c.stroke();
      c.rotate(-p.lt*9);const r=p.r;c.fillStyle='#d8d4dc';c.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,a2=a+Math.PI/16;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a2)*r*.8,Math.sin(a2)*r*.8)}c.closePath();c.fill();
      c.fillStyle='#9a96a4';c.beginPath();c.arc(0,0,r*.72,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.55,0,4.2);c.stroke();
      c.fillStyle='#e11d2e';c.beginPath();c.arc(0,0,r*.28,0,7);c.fill();c.fillStyle='#2a0a10';c.beginPath();c.arc(0,0,r*.1,0,7);c.fill();c.restore();
      c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.drawImage(CGLOW,p.x-p.r*1.6,p.sy-p.r*1.6,p.r*3.2,p.r*3.2);c.globalAlpha=1;c.globalCompositeOperation='source-over';return}
    if(p.k=='laser'){const yy=p.by;for(const ex of[p.x,p.x+p.len]){c.fillStyle='#2a0a12';c.beginPath();c.roundRect(ex-9,yy-14,18,28,5);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.arc(ex,yy,5,0,7);c.fill()}
      c.globalCompositeOperation='lighter';const fl=.75+.25*Math.sin(p.lt*40);c.strokeStyle=`rgba(255,40,70,${.35*fl})`;c.lineWidth=14;c.beginPath();c.moveTo(p.x+6,yy);c.lineTo(p.x+p.len-6,yy);c.stroke();
      c.strokeStyle=`rgba(255,170,180,${.95*fl})`;c.lineWidth=4;c.stroke();c.globalCompositeOperation='source-over';return}
    if(p.k=='crow'){for(const b of p.birds){const bx=p.x+b.dx,by=p.cy+b.dy+Math.sin(p.lt*4+b.ph)*10,fw=Math.sin(p.lt*16+b.ph);c.save();c.translate(bx,by);c.scale(1.35,1.35);
      c.fillStyle='#14080c';c.beginPath();c.ellipse(0,0,14,8,0,0,7);c.fill();c.beginPath();c.moveTo(-4,-2);c.quadraticCurveTo(4,-14-fw*10,14,-6-fw*14);c.lineTo(6,0);c.fill();c.beginPath();c.moveTo(4,-2);c.quadraticCurveTo(-6,-12-fw*8,-14,-4-fw*12);c.lineTo(-4,0);c.fill();
      c.beginPath();c.arc(-12,-3,6,0,7);c.fill();c.fillStyle='#ffb020';c.beginPath();c.moveTo(-17,-4);c.lineTo(-24,-1);c.lineTo(-17,0);c.fill();c.fillStyle='#ff3348';c.beginPath();c.arc(-13,-5,1.8,0,7);c.fill();c.fillStyle='#14080c';c.beginPath();c.moveTo(12,-1);c.lineTo(22,-4);c.lineTo(22,4);c.fill();c.restore()}}};
  return {w:W,h:H,
    reset(){trail=[];GAP=DIFF.p(215,170,138);y=270;vy=-250;pipes=[];t=.9;dist=0;rot=0;wing=0;puffs=[];cms=[];mode='shop';hurt=0;shopMsg=null},
    step(dt){if(shopMsg)shopMsg.t-=dt;if(mode=='shop'){wing+=dt*10;y=270+Math.sin(T*2.2)*14;rot=0;return}hurt=Math.max(0,hurt-dt);
      vy=Math.min(620,vy+1350*dt);y+=vy*dt;rot+=(clamp(vy/800,-.45,1.2)-rot)*Math.min(1,dt*9);wing+=dt*(vy<0?26:10);dist+=dt;flap+=dt;t-=dt;
      if(t<=0){t=1.45;const o=newObs(),g=o.g;pipes.push(o);cms.push({x:W+50,y:g,got:0});if(Math.random()<.5){const g0=pipes.length>1?pipes[pipes.length-2].g:g;for(let k=1;k<4;k++)cms.push({x:W+50-k*254/4,y:g0+(g-g0)*(1-k/4)+Math.sin(k)*18,got:0})}}
      for(const m of cms){m.x-=175*dt;if(m.got)continue;const dx=BX-m.x,dy=y-m.y,dd=Math.hypot(dx,dy),R=[0,70,110,160][magL];if(R&&dd<R){m.x+=dx*dt*6;m.y+=dy*dt*6}if(dd<24){m.got=1;coins++;runC++;saveC();SFX.tone(1320,.06,.08,'sine',1760)}}cms=cms.filter(m=>m.x>-30&&!m.got);
      for(const p of pipes){p.x-=(175+(p.vx||0))*dt;p.lt=(p.lt||0)+dt;if(p.k=='move')p.g=p.g0+Math.sin(p.lt*1.7+p.ph)*p.amp;if(p.k=='laser')p.by=p.y0+Math.sin(p.lt*1.5+p.ph)*p.amp;
        if(!p.p&&p.x+(p.pw??60)<BX){p.p=true;api.add(1);api.ev?.('pipe')}
        if(hurt<=0&&hitObs(p)){if(shieldOn){shieldOn=false;hurt=1.3;const cy=p.k=='saw'?p.sy:p.k=='laser'?p.by:p.k=='crow'?p.cy:p.g;vy=(p.k=='tower'||p.k=='move'||!p.k)?(y<p.g?260:-430):(y<cy?-430:260);SFX.tone(600,.2,.2,'triangle',300)}else return api.end(runC?'+'+runC+' coins this run':undefined)}}
      pipes=pipes.filter(p=>p.x>-80);if(y>H-60-14&&shieldOn&&hurt<=0){shieldOn=false;hurt=1.3;vy=-520;SFX.tone(600,.2,.2,'triangle',300)}if(y>H-60-14&&hurt>0){y=H-60-14;vy=-520}if(y>H-60-14||y<-60)return api.end(runC?'+'+runC+' coins this run':undefined)},
    _S:()=>({y,vy,pipes,coins,runC,mode,GAP}),
    key(k,down){if(mode=='shop'){if(down&&(k=='Space'||k=='Enter'))start();return}if(down&&(k=='Space'||k=='ArrowUp'||k=='KeyW')){vy=-410;flap=0;puffs.push({x:BX-14,y:y+6,t:0})}},
    ptr(type,x,y2){if(mode=='shop'){if(type=='down')tapShop(x-OX,y2);return}if(type=='down'){vy=-410;flap=0;puffs.push({x:BX-14,y:y+6,t:0})}},
    draw(c,dt){T+=dt;
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0610');g.addColorStop(.45,'#4a0d1c');g.addColorStop(.8,'#7a1a24');g.addColorStop(1,'#2a080e');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(const [x,yy,r,ph] of STARS){c.globalAlpha=.3+.4*Math.sin(T*1.3+ph);c.fillStyle='#ffe9ec';c.fillRect(x,yy,r,r)}c.globalAlpha=1;
      const MX=W-100;c.save();c.translate(MX-300,0);const mg=c.createRadialGradient(300,110,20,300,110,120);mg.addColorStop(0,'rgba(255,217,221,.35)');mg.addColorStop(1,'rgba(255,217,221,0)');c.fillStyle=mg;c.fillRect(180,-10,240,240);
      const mo=c.createRadialGradient(290,100,4,300,110,34);mo.addColorStop(0,'#fff6f7');mo.addColorStop(1,'#f2c6cc');c.fillStyle=mo;c.beginPath();c.arc(300,110,34,0,7);c.fill();
      c.fillStyle='rgba(200,140,150,.35)';for(const [dx,dy,r] of [[-10,-8,7],[9,6,5],[4,-15,4],[-6,13,4]]){c.beginPath();c.arc(300+dx,110+dy,r,0,7);c.fill()}c.restore();
      for(const [img,sp,yy] of [[CLD,8,0],[FAR,18,H-60-FAR.height],[NEAR,40,H-60-NEAR.height]]){const o=(dist*sp)%img.width;for(let xx=-o;xx<W;xx+=img.width)c.drawImage(img,xx,yy)}
      for(const p of pipes){if(p.k&&p.k!='tower'&&p.k!='move'){drawObs(c,p);continue}const top=p.g-GAP/2,bot=p.g+GAP/2;
        c.fillStyle='rgba(0,0,0,.35)';c.fillRect(p.x+60,0,10,top-18);c.fillRect(p.x+60,bot+18,10,H-60-bot-18);
        c.fillStyle=PG;c.save();c.translate(p.x,0);c.fillRect(0,0,60,top);c.fillRect(0,bot,60,H-bot);
        c.fillStyle=BRK;c.fillRect(0,0,60,top-18);c.fillRect(0,bot+18,60,H-bot);
        c.fillStyle=CG;c.beginPath();c.roundRect(-6,top-22,72,22,5);c.roundRect(-6,bot,72,22,5);c.fill();
        c.globalCompositeOperation='lighter';c.globalAlpha=.55+.15*Math.sin(T*3+p.x*.05);c.drawImage(CGLOW,-30,top-50,120,70);c.drawImage(CGLOW,-30,bot-20,120,70);c.globalAlpha=1;c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,200,120,.55)';for(let yy=top-60;yy>8;yy-=46)c.fillRect(24,yy,12,16);for(let yy=bot+50;yy<H-80;yy+=46)c.fillRect(24,yy,12,16);
        c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-2,top-19,64,3);c.fillRect(-2,bot+3,64,3);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-6,top-4,72,4);c.fillRect(-6,bot+18,72,4);
        if(p.k=='move'){const d=Math.cos(p.lt*1.7+p.ph)>0?1:-1;c.fillStyle='#ffd34a';for(const yy of[top-11,bot+11]){c.beginPath();c.moveTo(24,yy-5*d);c.lineTo(36,yy-5*d);c.lineTo(30,yy+5*d);c.fill()}}c.restore()}
      const gg=c.createLinearGradient(0,H-60,0,H);gg.addColorStop(0,'#4a1420');gg.addColorStop(1,'#1a060b');c.fillStyle=gg;c.fillRect(0,H-60,W,60);
      for(const p of pipes){if(p.k&&p.k!='tower'&&p.k!='move')continue;const g2=c.createLinearGradient(0,H-56,0,H-10);g2.addColorStop(0,'rgba(255,74,92,.28)');g2.addColorStop(1,'rgba(255,74,92,0)');c.fillStyle=g2;c.fillRect(p.x-6,H-56,72,46)}
      c.fillStyle='#ff3348';c.fillRect(0,H-60,W,4);c.fillStyle='rgba(255,180,190,.4)';c.fillRect(0,H-60,W,1);
      c.fillStyle='rgba(0,0,0,.25)';const go=(dist*175)%40;for(let x=-go;x<W+40;x+=40){c.beginPath();c.moveTo(x,H-56);c.lineTo(x+20,H-56);c.lineTo(x+4,H);c.lineTo(x-16,H);c.fill()}
      const sh=clamp((H-60-y)/400,0,1);c.fillStyle=`rgba(0,0,0,${.35*(1-sh)})`;c.beginPath();c.ellipse(BX,H-57,18*(1-sh*.5),4,0,0,7);c.fill();
      for(const q of puffs){q.t+=dt;q.x-=dt*120;q.y+=dt*30}puffs=puffs.filter(q=>q.t<.5);for(const q of puffs){c.globalAlpha=.5*(1-q.t/.5);c.fillStyle='#ffd9dd';c.beginPath();c.arc(q.x,q.y,4+q.t*18,0,7);c.fill()}c.globalAlpha=1;
      if(mode=='play')trail.push({x:BX-12,y:y+2,t:0});for(const q of trail){q.t+=dt;q.x-=175*dt}trail=trail.filter(q=>q.t<.35);c.globalCompositeOperation='lighter';for(const q of trail){c.globalAlpha=(1-q.t/.35)*.35;c.fillStyle=SKINS[skin].tr=='rainbow'?`hsl(${(q.t*900+T*200)%360},90%,65%)`:SKINS[skin].tr;c.beginPath();c.arc(q.x,q.y,5*(1-q.t/.35)+1,0,7);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      for(const m of cms)coinD(c,m.x,m.y,10,T+m.x*.01);
      if(hurt>0&&Math.floor(T*14)%2)c.globalAlpha=.4;drawBird(c,BX,y,rot,SKINS[skin]);c.globalAlpha=1;
      if(shieldOn&&mode=='play'){c.strokeStyle=`rgba(120,220,255,${.6+.3*Math.sin(T*8)})`;c.lineWidth=3;c.beginPath();c.arc(BX,y,26,0,7);c.stroke();c.fillStyle='rgba(120,220,255,.12)';c.fill()}
      if(mode=='play'){coinD(c,24,24,11,T);c.fillStyle='#ffd34a';c.font='18px "Russo One",sans-serif';c.textAlign='left';c.fillText(coins,40,31)}
      if(mode=='shop')drawShop(c)}
  };
}

CRIMZO.add({id:'hopper',wide:1,ctl:{pc:[['Space / Click','Flap']],touch:[['Tap','Flap']]},name:'Sky Hopper',cat:'Arcade',make:hopper,blurb:'Flap a tiny red bird through the pillars of a midnight city.',how:'Tap, click, Space or Up to flap. Each obstacle you pass is a point: towers, moving towers, spinning saws, red laser fences and flocks of crows. Grab the gold coins and spend them in the shop before each run: new birds, a shield and a coin magnet.',score:'Pillars',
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
