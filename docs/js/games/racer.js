function racer(api){
  const W=400,H=640,L=40,R=360,LANE=80,PY=540,COLS=['#f7ecee','#7e0c1e','#ff8a95','#4a4a55','#ffb14a','#c4162a'];
  let x,tx,cars,coins,sp,t,ct,acc,scroll,keys={},boom=0;
  const lane=i=>L+LANE/2+i*LANE;
  const car=(c,x,y,col,me)=>{
    c.save();c.translate(x,y);
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(-19,-30,40,66,10);c.fill();
    c.fillStyle=col;c.beginPath();c.roundRect(-18,-32,36,64,10);c.fill();
    if(me){c.fillStyle='#f7ecee';c.fillRect(-4,-32,8,64)}
    c.fillStyle='#120609';c.beginPath();c.roundRect(-14,-16,28,12,4);c.fill();c.beginPath();c.roundRect(-13,10,26,9,4);c.fill();
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(-12,-3,24,12,3);c.fill();
    c.fillStyle=me?'#fff3c4':'#ff2b3e';c.fillRect(-15,me?-33:29,7,4);c.fillRect(8,me?-33:29,7,4);
    if(me){c.fillStyle='#ff2b3e';c.fillRect(-15,29,7,4);c.fillRect(8,29,7,4)}
    c.restore()};
  return {w:W,h:H,
    reset(){x=tx=lane(1);cars=[];coins=[];sp=320;t=.6;ct=1.2;acc=0;scroll=0;boom=0},
    step(dt){
      sp=Math.min(780,sp+dt*9);scroll+=sp*dt;
      if(keys.L)tx-=330*dt;if(keys.R)tx+=330*dt;tx=clamp(tx,L+20,R-20);x+=(tx-x)*Math.min(1,dt*12);
      t-=dt;if(t<=0){t=Math.max(.38,1.1-sp/1100);const free=[0,1,2,3].filter(i=>!cars.some(k=>k.l==i&&k.y<170));
        if(free.length>1){const l=free[rnd(free.length)];cars.push({l,x:lane(l),y:-50,v:120+Math.random()*120,col:COLS[rnd(COLS.length)]})}}
      ct-=dt;if(ct<=0){ct=.9+Math.random();const l=rnd(4);if(!cars.some(k=>k.l==l&&k.y<120))coins.push({x:lane(l),y:-20,a:0})}
      for(const k of cars){k.y+=(sp-k.v)*dt;if(Math.abs(k.x-x)<32&&Math.abs(k.y-PY)<58)return api.end()}
      for(const o of coins){o.y+=sp*dt;o.a+=dt*6;if(!o.got&&Math.abs(o.x-x)<30&&Math.abs(o.y-PY)<40){o.got=1;api.add(50);boom=.3}}
      cars=cars.filter(k=>k.y<H+60);coins=coins.filter(o=>o.y<H+30&&!o.got);boom=Math.max(0,boom-dt);
      acc+=sp*dt/40;while(acc>=1){acc--;api.add(1)}},
    key(k,down){if(k=='ArrowLeft'||k=='KeyA')keys.L=down;if(k=='ArrowRight'||k=='KeyD')keys.R=down},
    ptr(type,px){if(type!='up')tx=clamp(px,L+20,R-20)},
    draw(c){
      c.fillStyle='#0f0507';c.fillRect(0,0,W,H);
      const off=scroll%160;
      for(let y=-160+off;y<H;y+=160){for(const sx of[14,W-14]){c.fillStyle='rgba(255,71,87,.16)';c.beginPath();c.arc(sx,y,26,0,7);c.fill();c.fillStyle='#ff4757';c.beginPath();c.arc(sx,y,5,0,7);c.fill()}
        c.fillStyle='#1d0a0e';c.beginPath();c.arc(20,y+80,12,0,7);c.arc(W-20,y+80,12,0,7);c.fill()}
      c.fillStyle='#1a1215';c.fillRect(L,0,R-L,H);
      const ko=scroll%40;for(let y=-40+ko;y<H;y+=40){c.fillStyle='#e11d2e';c.fillRect(L-8,y,8,20);c.fillRect(R,y,8,20);c.fillStyle='#f7ecee';c.fillRect(L-8,y+20,8,20);c.fillRect(R,y+20,8,20)}
      const lo=scroll%70;c.fillStyle='rgba(247,236,238,.55)';for(let i=1;i<4;i++)for(let y=-70+lo;y<H;y+=70)c.fillRect(L+i*LANE-2,y,4,36);
      for(const o of coins){const w=Math.abs(Math.cos(o.a))*11+2;c.fillStyle='rgba(255,177,74,.25)';c.beginPath();c.arc(o.x,o.y,18,0,7);c.fill();c.fillStyle='#ffb14a';c.beginPath();c.ellipse(o.x,o.y,w,13,0,0,7);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.ellipse(o.x,o.y,w*.45,6,0,0,7);c.fill()}
      for(const k of cars)car(c,k.x,k.y,k.col,false);
      c.fillStyle='rgba(255,243,196,.07)';c.beginPath();c.moveTo(x-14,PY-32);c.lineTo(x-40,PY-200);c.lineTo(x+40,PY-200);c.lineTo(x+14,PY-32);c.fill();
      c.save();c.translate(x,PY);c.rotate((tx-x)/400);car(c,0,0,'#e11d2e',true);c.restore();
      if(boom){c.fillStyle=`rgba(255,177,74,${boom*2})`;c.font='22px "Russo One",sans-serif';c.textAlign='center';c.fillText('+50',x,PY-50-(.3-boom)*80);c.textAlign='left'}
      c.fillStyle='rgba(8,3,4,.7)';c.beginPath();c.roundRect(W-118,12,106,34,10);c.fill();
      c.fillStyle='#f7ecee';c.font='18px "Russo One",sans-serif';c.textAlign='right';c.fillText(Math.round(sp/3.2)+' km/h',W-22,36);c.textAlign='left'}
  };
}

CRIMZO.add({id:'racer',name:'Redline Rush',cat:'Racing',make:racer,
  blurb:'Race down a midnight highway, weave through traffic and grab gold coins.',
  how:'Steer with the mouse, your finger or the arrow keys. The road keeps getting faster. Coins are worth 50.',score:'Score',
  art:()=>frame('racer',
    `<rect x="70" y="0" width="180" height="200" fill="#1a1215"/>
     ${[0,1,2,3,4].map(i=>`<rect x="62" y="${i*40}" width="8" height="20" fill="#e11d2e"/><rect x="62" y="${i*40+20}" width="8" height="20" fill="#f7ecee"/><rect x="250" y="${i*40}" width="8" height="20" fill="#e11d2e"/><rect x="250" y="${i*40+20}" width="8" height="20" fill="#f7ecee"/>`).join('')}
     ${[115,160,205].map(x=>[10,80,150].map(y=>`<rect x="${x-2}" y="${y}" width="4" height="32" fill="#f7ecee" opacity=".5"/>`).join('')).join('')}
     <circle cx="30" cy="40" r="22" fill="#ff4757" opacity=".18"/><circle cx="30" cy="40" r="5" fill="#ff4757"/><circle cx="290" cy="130" r="22" fill="#ff4757" opacity=".18"/><circle cx="290" cy="130" r="5" fill="#ff4757"/>
     <g transform="translate(182 40)"><rect x="-16" y="-28" width="32" height="56" rx="9" fill="#f7ecee"/><rect x="-12" y="-14" width="24" height="10" rx="3" fill="#120609"/><rect x="-14" y="24" width="7" height="4" fill="#ff2b3e"/><rect x="7" y="24" width="7" height="4" fill="#ff2b3e"/></g>
     <circle cx="92" cy="95" r="12" fill="#ffb14a"/><circle cx="92" cy="95" r="5" fill="#fff3c4"/>
     <path d="M126 120 L100 20 L152 20Z" fill="#fff3c4" opacity=".07"/>
     <g transform="translate(126 150) rotate(-6)"><rect x="-17" y="-30" width="34" height="60" rx="9" fill="#e11d2e"/><rect x="-4" y="-30" width="8" height="60" fill="#f7ecee"/><rect x="-13" y="-15" width="26" height="11" rx="3" fill="#120609"/><rect x="-13" y="-31" width="7" height="4" fill="#fff3c4"/><rect x="6" y="-31" width="7" height="4" fill="#fff3c4"/></g>`, '#2a0a10','#080304')
});
