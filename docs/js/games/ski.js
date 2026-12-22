// Slope Rush: race down a snowy mountain. Steer through the flag gates, jump the ramps, miss the trees.
function ski(api){
  const W=480,H=640,SY=210;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const SNOW=mk(W,512,(c)=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#dfe9f5');g.addColorStop(.5,'#f7fbff');g.addColorStop(1,'#dbe6f3');c.fillStyle=g;c.fillRect(0,0,W,512);
    for(let i=0;i<70;i++){const x=Math.random()*W,y=Math.random()*512,r=20+Math.random()*60,gg=c.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);gg.addColorStop(0,'rgba(255,255,255,.5)');gg.addColorStop(.6,'rgba(200,215,235,.18)');gg.addColorStop(1,'rgba(200,215,235,0)');
      c.fillStyle=gg;c.beginPath();c.ellipse(x,y,r*1.4,r*.6,0,0,7);c.fill();c.fillStyle=gg;c.beginPath();c.ellipse(x,y+512,r*1.4,r*.6,0,0,7);c.fill();c.beginPath();c.ellipse(x,y-512,r*1.4,r*.6,0,0,7);c.fill()}
    for(let i=0;i<500;i++){c.fillStyle=`rgba(150,175,210,${Math.random()*.25})`;c.fillRect(Math.random()*W,Math.random()*512,1.5,1.5)}});
  const TREE=[0,1,2].map(v=>mk(80,110,(c)=>{const cx=40;c.fillStyle='#5a3a22';c.fillRect(cx-4,90,8,16);
    for(let k=0;k<4;k++){const y=18+k*20,w=14+k*7+v*2,g=c.createLinearGradient(cx-w,0,cx+w,0);g.addColorStop(0,'#2f7a46');g.addColorStop(.6,'#1d5a32');g.addColorStop(1,'#0f3a20');c.fillStyle=g;
      c.beginPath();c.moveTo(cx,y-14);c.lineTo(cx+w,y+20);c.quadraticCurveTo(cx,y+14,cx-w,y+20);c.closePath();c.fill();
      c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.moveTo(cx,y-14);c.lineTo(cx-w*.55,y+6);c.quadraticCurveTo(cx-w*.2,y+3,cx,y+8);c.quadraticCurveTo(cx+w*.15,y+2,cx+w*.4,y+4);c.closePath();c.fill()}}));
  let t,sp,x,vx,steer,target,objs,dist,gates,air,airV,airH,dead,deadT,deadMsg,trail,parts,flakes,score,keys,nextY,combo,pops,snowY,lean,lastGate;
  const pop=(text,col,x,y,size=24)=>pops.push({text,col,x,y,t:0,size});
  const spawnRow=(y)=>{const diff=Math.min(1,dist/3000),r=Math.random();
    if(dist>600&&Math.random()<.12+diff*.12){const gw=130-diff*35,gx=50+gw/2+Math.random()*(W-100-gw);for(const o of objs)if((o.k=='tree'||o.k=='rock')&&Math.abs(o.y-y)<90&&Math.abs(o.x-gx)<gw)o.y=-999;for(let xx=14;xx<W;xx+=34)if(Math.abs(xx-gx)>gw/2)objs.push({k:'tree',x:xx+Math.random()*8,y:y+Math.random()*14,v:rnd(3),s:.85+Math.random()*.25});return}
    if(dist>900&&Math.random()<.18+diff*.15){const dir=Math.random()<.5?1:-1;objs.push({k:'npc',x:dir>0?-30:W+30,y:y+40,vx:dir*(70+Math.random()*80+diff*60),col:['#2a6fe0','#1fa36a','#ffb000','#8a3ad8'][rnd(4)],ph:Math.random()*6})}
    if(r<.33){const gw=140-diff*60,gx=60+gw/2+Math.random()*(W-120-gw);objs.push({k:'gate',x:gx,y,w:gw,col:Math.random()<.5?'#e11d2e':'#2a6fe0',done:0})}
    else if(r<.42&&dist>500)objs.push({k:'ramp',x:60+Math.random()*(W-120),y});
    const n=2+(Math.random()<.5+diff*.4?1:0)+(Math.random()<diff*.8?1:0)+(Math.random()<diff*.5?1:0);
    for(let i=0;i<n;i++){const ox=20+Math.random()*(W-40),oy=y+60+Math.random()*80;if(objs.some(o=>o.k!='tree'&&o.k!='rock'&&Math.abs(o.x-ox)<(o.w||60)/2+40&&Math.abs(o.y-oy)<90))continue;
      objs.push(Math.random()<.75?{k:'tree',x:ox,y:oy,v:rnd(3),s:.8+Math.random()*.45}:{k:'rock',x:ox,y:oy,s:.8+Math.random()*.5,seed:Math.random()})}
    if(Math.random()<.25)objs.push({k:'tree',x:Math.random()<.5?10+Math.random()*25:W-10-Math.random()*25,y:y+Math.random()*100,v:rnd(3),s:1+Math.random()*.3})};
  const crash=(m)=>{if(dead)return;dead=true;deadT=0;deadMsg=m;for(let i=0;i<30;i++)parts.push({x,y:SY,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,t:0,l:.8,r:3+Math.random()*4})};
  const skier=(c,x,y,lean,crouch,air)=>{c.save();c.translate(x,y);c.rotate(lean*.35);c.lineCap='round';
    for(const s of [-1,1]){c.save();c.translate(s*7,6);c.rotate(-lean*.5);const g=c.createLinearGradient(-3,-22,3,24);g.addColorStop(0,'#ff4757');g.addColorStop(1,'#7e0c1e');c.fillStyle=g;c.beginPath();c.roundRect(-3,-24,6,48,3);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-1,-22,1,40);c.restore()}
    c.strokeStyle='#bbb';c.lineWidth=2;for(const s of [-1,1]){c.beginPath();c.moveTo(s*17,-6);c.lineTo(s*22-lean*4,14+crouch*4);c.stroke()}
    c.fillStyle='#1c2233';c.beginPath();c.ellipse(-6,2,5,8,0,0,7);c.ellipse(6,2,5,8,0,0,7);c.fill();
    const jg=c.createRadialGradient(-4,-12,2,0,-8,16);jg.addColorStop(0,'#ff5a68');jg.addColorStop(1,'#a3121f');c.fillStyle=jg;c.beginPath();c.ellipse(0,-8+crouch*3,13,12-crouch*2,0,0,7);c.fill();
    c.fillStyle='#e11d2e';c.beginPath();c.arc(-15,-6,4.5,0,7);c.arc(15,-6,4.5,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(-17,-5,3,0,7);c.arc(17,-5,3,0,7);c.fill();
    c.fillStyle='#fff';c.fillRect(-11,-8+crouch*3,22,3);
    const hg=c.createRadialGradient(-3,-24,1,0,-20,10);hg.addColorStop(0,'#fff');hg.addColorStop(1,'#9aa3b5');c.fillStyle=hg;c.beginPath();c.arc(0,-20+crouch*4,8.5,0,7);c.fill();c.fillStyle='#ffb84a';c.beginPath();c.ellipse(0,-15+crouch*4,6,2.5,0,0,7);c.fill();
    c.restore()};
  return{w:W,h:H,hover:true,
    reset(){t=0;sp=240;x=W/2;vx=0;steer=0;target=null;objs=[];dist=0;gates=0;air=0;airV=0;airH=0;dead=false;deadT=0;trail=[];parts=[];score=0;keys={};nextY=SY+420;combo=0;pops=[];snowY=0;lean=0;lastGate=0;
      flakes=[...Array(60)].map(()=>({x:Math.random()*W,y:Math.random()*H,s:.5+Math.random()*1.5}));while(nextY<H+400){spawnRow(nextY);nextY+=170}},
    step(dt){t+=dt;for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1.2);
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95}parts=parts.filter(p=>p.t<p.l);
      if(dead){deadT+=dt;sp*=Math.max(0,1-dt*4);if(deadT>1.4)return api.end(deadMsg)}
      else{let st=0;if(keys.L)st-=1;if(keys.R)st+=1;if(target!=null&&!keys.L&&!keys.R)st=clamp((target-x)/60,-1,1);
        steer+=(st-steer)*Math.min(1,dt*7);const maxS=Math.min(780,270+t*11)*DIFF.p(.78,1,1.18);sp+=(maxS*(1-Math.abs(steer)*.28)-sp)*Math.min(1,dt*.9);
        if(!air){vx=steer*sp*.75;x=clamp(x+vx*dt,14,W-14);if(Math.abs(steer)>.55&&Math.random()<dt*30)parts.push({x:x-steer*8,y:SY+14,vx:-steer*120+(Math.random()-.5)*60,vy:-sp*.25,t:0,l:.5,r:2+Math.random()*3})}
        else{x=clamp(x+vx*dt*.8,14,W-14);airH+=airV*dt;airV-=900*dt;if(airH<=0){airH=0;air=0;for(let i=0;i<14;i++)parts.push({x,y:SY+10,vx:(Math.random()-.5)*200,vy:-Math.random()*100,t:0,l:.5,r:3});api.ev?.('jump');pop('Nice jump! +20','#2a6fe0',x,SY-40,18);score+=20;api.add(20)}}
        lean+=(steer-lean)*Math.min(1,dt*8);
        const m=Math.floor(dist/30);const d0=dist;dist+=sp*dt;const m1=Math.floor(dist/30);if(m1>m){api.add(m1-m);score+=m1-m}}
      const dy=sp*dt;snowY=(snowY+dy)%512;for(const o of objs){o.y-=dy;if(o.k=='npc'){o.x+=o.vx*dt;o.ph+=dt*6}}for(const p of trail)p[1]-=dy;for(const p of parts)p.y-=dy*.3;
      nextY-=dy;while(nextY<H+300){spawnRow(nextY);nextY+=Math.max(105,140+Math.random()*50-dist/3000*25)*DIFF.p(1.3,1,.86)}
      objs=objs.filter(o=>o.y>-120&&o.x>-60&&o.x<W+60);
      if(!dead&&!air)for(const o of objs){const ddy=o.y-SY;
        if(o.k=='tree'&&Math.abs(ddy)<10*o.s&&Math.abs(o.x-x)<14*o.s+6)crash('You hit a tree!');
        if(o.k=='rock'&&Math.abs(ddy)<9*o.s&&Math.abs(o.x-x)<16*o.s+5)crash('You hit a rock!');
        if(o.k=='npc'&&Math.abs(ddy)<16&&Math.abs(o.x-x)<20)crash('You crashed into a skier!');
        if(o.k=='ramp'&&Math.abs(ddy)<8&&Math.abs(o.x-x)<30){air=1;airV=420+sp*.35;airH=1;vx=steer*sp*.5}}
      for(const o of objs)if(o.k=='gate'&&!o.done&&o.y<SY){o.done=1;if(!dead&&Math.abs(o.x-x)<o.w/2){gates++;api.ev?.('gate');combo++;const pts=10*Math.min(5,combo);score+=pts;api.add(pts);o.ok=1;pop((combo>1?'x'+Math.min(5,combo)+' ':'')+'+'+pts,'#6cff9a',o.x,SY-30,22)}else{if(combo>1)pop('Missed gate','#ff6b5b',o.x,SY-30,18);combo=0;o.ok=-1}}
      if(!air&&!dead&&t%0.02<dt)trail.push([x,SY+20,lean]);trail=trail.filter(p=>p[1]>-20);
      for(const f of flakes){f.y+=(40+f.s*30)*dt-dy*.15;f.x+=Math.sin(t+f.s*9)*12*dt;if(f.y<-5)f.y+=H+10;if(f.y>H+5)f.y-=H+10}},
    key(k,down){if(k=='ArrowLeft'||k=='KeyA')keys.L=down;if(k=='ArrowRight'||k=='KeyD')keys.R=down},
    ptr(type,px){if(type=='down'||type=='move')target=px;if(type=='up'&&!('ontouchstart' in window))target=px},
    draw(c){c.drawImage(SNOW,0,-snowY);c.drawImage(SNOW,0,512-snowY);c.drawImage(SNOW,0,1024-snowY);
      // ski tracks
      c.strokeStyle='rgba(130,155,190,.4)';c.lineWidth=2.2;for(const s of [-7,7]){c.beginPath();trail.forEach((p,i)=>{const xx=p[0]+s*Math.cos(p[2]*.4);i?c.lineTo(xx,p[1]):c.moveTo(xx,p[1])});c.stroke()}
      const ord=objs.slice().sort((a,b)=>a.y-b.y);
      // shadows first
      for(const o of ord){c.fillStyle='rgba(60,80,130,.22)';if(o.k=='tree'){c.beginPath();c.ellipse(o.x+16*o.s,o.y+6,26*o.s,9*o.s,.35,0,7);c.fill()}else if(o.k=='rock'){c.beginPath();c.ellipse(o.x+8*o.s,o.y+6,20*o.s,7*o.s,.3,0,7);c.fill()}}
      const drawObj=(o)=>{if(o.k=='tree'){const s=o.s;c.drawImage(TREE[o.v],o.x-40*s,o.y-104*s,80*s,110*s)}
        else if(o.k=='rock'){const s=o.s;const g=c.createLinearGradient(o.x-18*s,o.y-20*s,o.x+18*s,o.y);g.addColorStop(0,'#9aa1ad');g.addColorStop(1,'#4a505c');c.fillStyle=g;c.beginPath();c.moveTo(o.x-20*s,o.y+4);c.lineTo(o.x-14*s,o.y-12*s);c.lineTo(o.x-2*s,o.y-20*s);c.lineTo(o.x+12*s,o.y-14*s);c.lineTo(o.x+20*s,o.y+4);c.closePath();c.fill();
          c.fillStyle='#fff';c.beginPath();c.moveTo(o.x-14*s,o.y-12*s);c.lineTo(o.x-2*s,o.y-20*s);c.lineTo(o.x+12*s,o.y-14*s);c.quadraticCurveTo(o.x,o.y-11*s,o.x-14*s,o.y-12*s);c.fill()}
        else if(o.k=='npc'){c.fillStyle='rgba(60,80,130,.25)';c.beginPath();c.ellipse(o.x+6,o.y+10,14,22,0,0,7);c.fill();c.save();c.translate(o.x,o.y);c.rotate(Math.sign(o.vx)*-.9);
          for(const sd of [-1,1]){c.fillStyle='#333';c.beginPath();c.roundRect(sd*6-2.5,-18,5,40,2);c.fill()}c.fillStyle=o.col;c.beginPath();c.ellipse(0,-6,11,10,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-16,7,0,7);c.fill();c.restore();
          c.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<3;i++){c.beginPath();c.arc(o.x-Math.sign(o.vx)*(16+i*8),o.y+8+Math.sin(o.ph+i)*3,3-i*.6,0,7);c.fill()}}
        else if(o.k=='ramp'){c.fillStyle='rgba(60,80,130,.25)';c.beginPath();c.ellipse(o.x+6,o.y+8,36,9,0,0,7);c.fill();const g=c.createLinearGradient(0,o.y-26,0,o.y+6);g.addColorStop(0,'#c98a4a');g.addColorStop(1,'#7a4a20');c.fillStyle=g;
          c.beginPath();c.moveTo(o.x-30,o.y+6);c.lineTo(o.x-24,o.y-24);c.lineTo(o.x+24,o.y-24);c.lineTo(o.x+30,o.y+6);c.closePath();c.fill();c.fillStyle='#ffc857';for(let i=0;i<4;i++)c.fillRect(o.x-24+i*14,o.y-24,7,4);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(o.x-24,o.y-20,48,2)}
        else if(o.k=='gate'){const ok=o.ok==1?'#6cff9a':o.ok==-1?'rgba(0,0,0,.2)':null;for(const s of [-1,1]){const fx=o.x+s*o.w/2;c.fillStyle='rgba(60,80,130,.22)';c.beginPath();c.ellipse(fx+12,o.y+3,16,4,.3,0,7);c.fill();
            c.strokeStyle='#333';c.lineWidth=3;c.beginPath();c.moveTo(fx,o.y);c.lineTo(fx,o.y-38);c.stroke();c.fillStyle=o.col;c.beginPath();c.moveTo(fx,o.y-38);for(let i=0;i<=5;i++)c.lineTo(fx-s*i*4.4,o.y-38+i*1.3+Math.sin(t*9+i)*1.5);for(let i=5;i>=0;i--)c.lineTo(fx-s*i*4.4,o.y-22-i*1.3+Math.sin(t*9+i)*1.5);c.fill();
            if(ok){c.fillStyle=ok;c.beginPath();c.arc(fx,o.y-41,4,0,7);c.fill()}}
          if(!o.done){c.strokeStyle='rgba(225,29,46,.18)';c.setLineDash([4,6]);c.lineWidth=2;c.beginPath();c.moveTo(o.x-o.w/2,o.y);c.lineTo(o.x+o.w/2,o.y);c.stroke();c.setLineDash([])}}};
      let drawn=false;for(const o of ord){if(!drawn&&o.y>SY+4&&!air){drawSkier();drawn=true}drawObj(o)}if(!drawn)drawSkier();
      function drawSkier(){const h=airH;c.fillStyle=`rgba(60,80,130,${air?.18:.3})`;c.beginPath();c.ellipse(x+6+h*.15,SY+12+h*.1,16,26,lean*.3,0,7);c.fill();
        const sc=1+h/260;c.save();c.translate(x,SY-h*.5);c.scale(sc,sc);if(dead)c.rotate(Math.min(2.5,deadT*6));skier(c,0,0,lean,Math.abs(lean)>.5?1:0,air);c.restore()}
      for(const p of parts){c.globalAlpha=Math.max(0,1-p.t/p.l);c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}c.globalAlpha=1;
      c.fillStyle='rgba(255,255,255,.85)';for(const f of flakes){c.beginPath();c.arc(f.x,f.y,f.s,0,7);c.fill()}
      const vg=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);vg.addColorStop(0,'rgba(20,40,80,0)');vg.addColorStop(1,'rgba(20,40,80,.28)');c.fillStyle=vg;c.fillRect(0,0,W,H);
      if(sp>480&&!dead){c.strokeStyle=`rgba(255,255,255,${(sp-480)/400})`;c.lineWidth=1.5;for(let i=0;i<10;i++){const xx=(i*53+17)%W,yy=H-((t*900+i*97)%(H+100));c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,yy+60);c.stroke()}}
      c.fillStyle='rgba(10,20,40,.55)';c.beginPath();c.roundRect(10,10,200,58,12);c.fill();c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.textAlign='left';c.fillText(score+' points',22,36);
      c.font='13px Outfit,sans-serif';c.fillStyle='#cfe2ff';c.fillText(Math.round(dist/30)+' m  ·  '+gates+' gates'+(combo>1?'  ·  x'+Math.min(5,combo):''),22,57);
      c.fillStyle='rgba(10,20,40,.55)';c.beginPath();c.roundRect(W-110,10,100,34,12);c.fill();c.fillStyle='#fff';c.font='16px "Russo One",sans-serif';c.textAlign='center';c.fillText(Math.round(sp/6)+' km/h',W-60,33);
      for(const p of pops){c.globalAlpha=Math.min(1,(1.2-p.t)*3);c.font=p.size+'px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(10,20,40,.6)';c.strokeText(p.text,p.x,p.y-p.t*40);c.fillStyle=p.col;c.fillText(p.text,p.x,p.y-p.t*40)}c.globalAlpha=1;
      if(t<4){c.font='15px Outfit,sans-serif';c.fillStyle='rgba(10,20,40,.6)';c.beginPath();c.roundRect(W/2-200,H-70,400,46,10);c.fill();c.fillStyle='#fff';c.fillText('Steer with the mouse, your finger or the arrow keys.',W/2,H-50);c.fillText('Ski between the flags, use the ramps, miss the trees!',W/2,H-32)}
      if(dead){c.font='32px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(10,20,40,.6)';c.strokeText(deadMsg,W/2,H/2);c.fillStyle='#fff';c.fillText(deadMsg,W/2,H/2)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'ski',ctl:{pc:[['Mouse or ← →','Steer']],touch:[['◀ ▶','Steer'],['Or touch & slide','Steer']]},pad:{l:[['◀','ArrowLeft']],r:[['▶','ArrowRight']]},name:'Slope Rush',cat:'Sports',make:ski,
  blurb:'Race down a snowy mountain. Ski through the flag gates, fly off ramps and dodge the trees as you go faster and faster.',
  how:'Steer with the mouse, your finger or the left and right arrow keys. Ski between two flags for points, and keep doing it in a row for up to x5. Ramps launch you into the air over everything. Hitting a tree, a rock or another skier ends the run. It gets faster and busier the further you go.',score:'Points',
  art:()=>frame('ski',`<rect width="320" height="200" fill="#eef5fd"/><path d="M0 60 Q160 40 320 70" stroke="#d5e2f2" stroke-width="30" fill="none"/>
    ${[[40,80],[270,60],[230,150],[60,170]].map(([x,y])=>`<path d="M${x} ${y-40} l18 34 h-36z M${x} ${y-22} l22 34 h-44z" fill="#1d5a32"/><path d="M${x} ${y-40} l-9 18 q9 -4 9 3z" fill="#fff"/>`).join('')}
    <path d="M120 120 V86 M200 120 V86" stroke="#333" stroke-width="3"/><path d="M120 86 l-18 6 l18 6z M200 86 l18 6 l-18 6z" fill="#e11d2e"/>
    <path d="M150 40 Q140 80 160 120 T150 200 M166 40 Q156 80 176 120 T166 200" stroke="#9fb4d2" stroke-width="2" fill="none" opacity=".7"/>
    <g transform="translate(160 110) rotate(-15)"><rect x="-10" y="-20" width="6" height="44" rx="3" fill="#e11d2e"/><rect x="4" y="-20" width="6" height="44" rx="3" fill="#e11d2e"/><ellipse cx="0" cy="-6" rx="12" ry="11" fill="#c4162a"/><circle cx="0" cy="-18" r="8" fill="#fff"/></g>`,'#cfe2ff','#6f8fbf')
});
