// Meteor Dodge: steer through a meteor storm. Every 100 points is a new level:
// the space colours change and a new hazard joins in.
function meteor(api){
  const W=400,H=600,SY=530,HIT=10;
  // background, nebula, accent
  const PALS=[[[7,3,10],[140,16,34],[255,71,87]],[[3,4,16],[40,40,160],[120,140,255]],[[12,6,2],[170,80,10],[255,177,74]],[[2,10,8],[10,120,80],[42,212,138]],[[12,2,12],[150,20,120],[255,79,176]]];
  const NEWS=['','Drifting rocks!','Fast comets!','Laser beams: watch the red lines!','Meteor swarms!'];
  const mix=(a,b,t)=>a.map((c,i)=>c.map((v,j)=>v+(b[i][j]-v)*t)),col=(a,al)=>`rgba(${a.map(Math.round)},${al==null?1:al})`;
  let x,tx,vx,tilt,rocks,comets,lasers,t,ct,lt,el,acc,keys={},pts,lvl,pal,palFrom,palT,banner,trail=[],boom=[];
  const stars=Array.from({length:110},(_,i)=>({x:Math.random()*W,y:Math.random()*H,d:i%3,r:Math.random()*1.4+.4}));
  const add=n=>{pts+=n;api.add(n);const L=Math.floor(pts/100);if(L>lvl){lvl=L;palFrom=pal;palT=0;banner={t:2.4,a:'Level '+(lvl+1),b:NEWS[Math.min(lvl,4)]||'Faster and faster!'}}};
  const rock=(px,r,v,dx)=>{rocks.push({x:px,y:-r-10,r,v,vx:dx,a:0,s:(Math.random()-.5)*3,pts:Array.from({length:10},()=>r*(.78+Math.random()*.3))})};
  const die=()=>{for(let i=0;i<40;i++){const a=Math.random()*7,v=60+Math.random()*260;boom.push({x,y:SY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.9,c:i%3})}api.end()};
  return {w:W,h:H,hover:true,
    reset(){x=tx=200;vx=0;tilt=0;rocks=[];comets=[];lasers=[];t=.4;ct=3;lt=3;el=0;acc=0;pts=0;lvl=0;pal=palFrom=PALS[0];palT=1;banner={t:2,a:'Level 1',b:'Dodge the meteors'};trail=[];boom=[]},
    step(dt){
      el+=dt;
      if(keys.L)tx-=520*dt;if(keys.R)tx+=520*dt;tx=clamp(tx,18,W-18);
      const ox=x;x+=(tx-x)*Math.min(1,dt*16);vx=(x-ox)/dt;tilt+=(clamp(vx/700,-.5,.5)-tilt)*Math.min(1,dt*10);
      palT=Math.min(1,palT+dt/1.5);pal=mix(palFrom,PALS[lvl%PALS.length],palT*palT*(3-2*palT));if(banner)banner.t-=dt;
      const speedUp=1+el/40+lvl*.12;
      for(const s of stars){s.y+=(30+s.d*45)*dt*speedUp;if(s.y>H){s.y=0;s.x=Math.random()*W}}
      t-=dt;if(t<=0){t=Math.max(.11,.5-el*.006-lvl*.03);
        const r=12+Math.random()*22,drift=lvl>=1&&Math.random()<.45?(Math.random()-.5)*160:0;
        rock(Math.random()*W,r,(190+Math.random()*130)*speedUp,drift);
        if(lvl>=4&&Math.random()<.18){const cx0=40+Math.random()*(W-80);for(let i=0;i<6;i++)rock(cx0+(Math.random()-.5)*90,7+Math.random()*7,(240+Math.random()*60)*speedUp,(Math.random()-.5)*60)}}
      if(lvl>=2){ct-=dt;if(ct<=0){ct=Math.max(.8,2.4-lvl*.25);const fromL=Math.random()<.5;comets.push({x:fromL?-20:W+20,y:-20,vx:(fromL?1:-1)*(120+Math.random()*120),vy:420*speedUp})}}
      if(lvl>=3){lt-=dt;if(lt<=0){lt=Math.max(1.4,3.2-lvl*.25);let lx;do{lx=30+Math.random()*(W-60)}while(lasers.some(l=>Math.abs(l.x-lx)<60));lasers.push({x:lx,w:1.1,on:.45})}}
      for(const k of rocks){k.y+=k.v*dt;k.x+=k.vx*dt;k.a+=k.s*dt;if(Math.hypot(k.x-x,k.y-SY)<k.r*.8+HIT)return die()}
      for(const k of comets){k.x+=k.vx*dt;k.y+=k.vy*dt;if(Math.hypot(k.x-x,k.y-SY)<8+HIT)return die()}
      for(const l of lasers){if(l.w>0)l.w-=dt;else{l.on-=dt;if(Math.abs(l.x-x)<14+HIT)return die()}}
      rocks=rocks.filter(k=>k.y<H+50&&k.x>-60&&k.x<W+60);comets=comets.filter(k=>k.y<H+40);lasers=lasers.filter(l=>l.w>0||l.on>0);
      trail.push({x:x+(Math.random()-.5)*6,y:SY+22,t:.4});for(const p of trail){p.y+=160*dt;p.t-=dt}trail=trail.filter(p=>p.t>0);
      acc+=dt;while(acc>=.1){acc-=.1;add(1)}},
    key(k,down){if(k=='ArrowLeft'||k=='KeyA')keys.L=down;if(k=='ArrowRight'||k=='KeyD')keys.R=down},
    ptr(type,px){if(type!='up')tx=clamp(px,18,W-18)},
    draw(c,dt){
      const [bg,neb,acc2]=pal;
      c.fillStyle=col(bg);c.fillRect(0,0,W,H);
      const g=c.createRadialGradient(300,140,10,300,140,320);g.addColorStop(0,col(neb,.5));g.addColorStop(1,col(neb,0));c.fillStyle=g;c.fillRect(0,0,W,H);
      const g2=c.createRadialGradient(60,420,10,60,420,240);g2.addColorStop(0,col(neb,.25));g2.addColorStop(1,col(neb,0));c.fillStyle=g2;c.fillRect(0,0,W,H);
      for(const s of stars){c.fillStyle=`rgba(255,255,255,${.25+s.d*.25})`;c.fillRect(s.x,s.y,s.r,s.r*(1+s.d))}
      for(const l of lasers){if(l.w>0){const a=.4+.4*Math.sin(l.w*30);c.strokeStyle=`rgba(255,43,62,${a})`;c.lineWidth=2;c.setLineDash([10,8]);c.beginPath();c.moveTo(l.x,0);c.lineTo(l.x,H);c.stroke();c.setLineDash([]);
          c.fillStyle=`rgba(255,43,62,${a+.2})`;c.beginPath();c.moveTo(l.x,8);c.lineTo(l.x+12,30);c.lineTo(l.x-12,30);c.fill();c.fillStyle='#fff';c.fillRect(l.x-1.5,15,3,9)}
        else{c.fillStyle='rgba(255,43,62,.35)';c.fillRect(l.x-22,0,44,H);c.fillStyle='#ff2b3e';c.fillRect(l.x-13,0,26,H);c.fillStyle='#fff';c.fillRect(l.x-4,0,8,H)}}
      for(const k of rocks){c.strokeStyle=col(acc2,.22);c.lineWidth=k.r*.7;c.lineCap='round';c.beginPath();c.moveTo(k.x,k.y-k.r*.5);c.lineTo(k.x-k.vx*.15,k.y-k.r*3);c.stroke();
        c.save();c.translate(k.x,k.y);c.rotate(k.a);c.fillStyle='#7a2a24';c.beginPath();k.pts.forEach((r,i)=>{const a=i/10*Math.PI*2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)});c.fill();
        c.fillStyle='#9a3a30';c.beginPath();c.arc(-k.r*.2,-k.r*.35,k.r*.35,0,7);c.fill();c.fillStyle='#5a1c18';c.beginPath();c.arc(-k.r*.3,-k.r*.1,k.r*.22,0,7);c.arc(k.r*.3,k.r*.3,k.r*.16,0,7);c.fill();c.restore()}
      for(const k of comets){const n=Math.hypot(k.vx,k.vy),ux=k.vx/n,uy=k.vy/n;const tg=c.createLinearGradient(k.x,k.y,k.x-ux*110,k.y-uy*110);tg.addColorStop(0,'rgba(255,255,255,.9)');tg.addColorStop(1,col(acc2,0));
        c.strokeStyle=tg;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(k.x,k.y);c.lineTo(k.x-ux*110,k.y-uy*110);c.stroke();c.fillStyle='#fff';c.shadowColor=col(acc2);c.shadowBlur=14;c.beginPath();c.arc(k.x,k.y,7,0,7);c.fill();c.shadowBlur=0}
      for(const p of trail){c.fillStyle=`rgba(255,${150+p.t*200|0},80,${p.t*1.6})`;c.beginPath();c.arc(p.x,p.y,p.t*12,0,7);c.fill()}
      if(!boom.length){c.save();c.translate(x,SY);c.rotate(tilt);
        c.fillStyle='#ffb14a';c.beginPath();c.moveTo(-7,20);c.lineTo(0,30+Math.random()*12);c.lineTo(7,20);c.fill();
        c.shadowColor=col(acc2);c.shadowBlur=16;c.fillStyle='#f7ecee';c.beginPath();c.moveTo(0,-22);c.lineTo(18,20);c.lineTo(0,12);c.lineTo(-18,20);c.fill();c.shadowBlur=0;
        c.fillStyle=col(acc2);c.beginPath();c.moveTo(0,-8);c.lineTo(7,10);c.lineTo(-7,10);c.fill();c.restore()}
      for(const p of boom){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.t-=dt;c.fillStyle=p.c==0?`rgba(255,255,255,${p.t})`:p.c==1?`rgba(255,177,74,${p.t})`:col(acc2,p.t);c.beginPath();c.arc(p.x,p.y,3+p.t*3,0,7);c.fill()}boom=boom.filter(p=>p.t>0);
      c.textAlign='center';c.fillStyle='rgba(255,255,255,.6)';c.font='14px "Russo One",sans-serif';c.fillText('Level '+(lvl+1),W/2,26);
      if(banner&&banner.t>0){const a=Math.min(1,banner.t*1.5);c.fillStyle=`rgba(0,0,0,${.5*a})`;c.beginPath();c.roundRect(40,200,W-80,80,14);c.fill();
        c.fillStyle=`rgba(255,255,255,${a})`;c.font='32px "Russo One",sans-serif';c.fillText(banner.a,W/2,240);c.fillStyle=`rgba(255,200,87,${a})`;c.font='15px Outfit,sans-serif';c.fillText(banner.b,W/2,264)}
      c.textAlign='left'}
  };
}

CRIMZO.add({id:'meteor',name:'Meteor Dodge',cat:'Action',make:meteor,
  blurb:'Steer your ship through a meteor storm. Every 100 points space changes colour and a new hazard appears.',
  how:'Move the mouse, drag your finger or use the arrow keys. Each level adds something new: drifting rocks, fast comets, laser beams (the red line warns you first) and meteor swarms.',score:'Score',
  art:()=>frame('meteor',
    `${Array.from({length:40},(_,i)=>`<circle cx="${(i*73)%320}" cy="${(i*41)%200}" r="${i%3?.8:1.6}" fill="#fff" opacity="${.3+(i%4)*.15}"/>`).join('')}
     <rect x="228" y="0" width="22" height="200" fill="#ff2b3e" opacity=".35"/><rect x="234" y="0" width="10" height="200" fill="#ff2b3e"/><rect x="237" y="0" width="4" height="200" fill="#fff"/>
     <path d="M40 10 L95 75" stroke="#ff4757" stroke-width="10" stroke-linecap="round" opacity=".25"/><circle cx="100" cy="80" r="20" fill="#7a2a24"/><circle cx="94" cy="72" r="7" fill="#9a3a30"/><circle cx="106" cy="88" r="3" fill="#5a1c18"/>
     <path d="M300 10 L268 60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/><circle cx="266" cy="63" r="5" fill="#fff"/>
     <path d="M150 20 L178 60" stroke="#ff4757" stroke-width="6" stroke-linecap="round" opacity=".25"/><circle cx="180" cy="64" r="9" fill="#7a2a24"/>
     <path d="M160 128 L180 178 L160 168 L140 178Z" fill="#f7ecee"/><path d="M160 145 L170 170 L150 170Z" fill="#e11d2e"/><path d="M152 176 L160 198 L168 176Z" fill="#ffb14a"/>`, '#2a0610','#050205')
});
