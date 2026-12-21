function bricks(api){
  const W=480,H=600,COL=['#ff4757','#ff3348','#e11d2e','#c4162a','#a11024','#7e0c1e'];
  let px,bx,by,vx,vy,list,lives,level,keys={},stuck;
  const mk=()=>{list=[];for(let r=0;r<6;r++)for(let i=0;i<8;i++)list.push({x:15+i*57,y:80+r*26,w:51,h:20,r,hit:false})};
  const serve=()=>{stuck=.8;bx=px;by=545;const a=-Math.PI/2+(Math.random()-.5)*.8,sp=340+level*35;vx=Math.cos(a)*sp;vy=Math.sin(a)*sp};
  return {w:W,h:H,hover:true,
    reset(){px=240;lives=3;level=0;mk();serve()},
    step(dt){if(keys.L)px-=520*dt;if(keys.R)px+=520*dt;px=clamp(px,45,W-45);
      if(stuck>0){stuck-=dt;bx=px;by=545;return}
      bx+=vx*dt;by+=vy*dt;
      if(bx<7){bx=7;vx=Math.abs(vx)}if(bx>W-7){bx=W-7;vx=-Math.abs(vx)}if(by<7){by=7;vy=Math.abs(vy)}
      if(vy>0&&by+7>=560&&by<575&&bx>px-52&&bx<px+52){const o=clamp((bx-px)/45,-1,1),sp=Math.hypot(vx,vy),a=-Math.PI/2+o*1.05;vx=Math.cos(a)*sp;vy=Math.sin(a)*sp;by=552}
      for(const b of list){if(b.hit)continue;if(bx+7>b.x&&bx-7<b.x+b.w&&by+7>b.y&&by-7<b.y+b.h){b.hit=true;api.add(10*(6-b.r));
        const ox=Math.min(bx+7-b.x,b.x+b.w-bx+7),oy=Math.min(by+7-b.y,b.y+b.h-by+7);if(ox<oy)vx=-vx;else vy=-vy;break}}
      if(list.every(b=>b.hit)){level++;mk();serve()}
      if(by>H+12){lives--;if(lives<=0)return api.end();serve()}},
    key(k,down){if(k=='ArrowLeft'||k=='KeyA')keys.L=down;if(k=='ArrowRight'||k=='KeyD')keys.R=down},
    ptr(type,x){if(type!='up')px=clamp(x,45,W-45)},
    draw(c){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#24070d');g.addColorStop(1,'#0a0305');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.strokeStyle='rgba(255,71,87,.06)';for(let i=0;i<W;i+=30){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}
      for(const b of list){if(b.hit)continue;c.fillStyle=COL[b.r];c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,4);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.fillRect(b.x+3,b.y+2,b.w-6,4)}
      c.shadowColor='#ff4757';c.shadowBlur=18;c.fillStyle='#f7ecee';c.beginPath();c.roundRect(px-45,560,90,13,7);c.fill();c.fillStyle='#e11d2e';c.fillRect(px-38,567,76,4);
      c.fillStyle='#fff';c.beginPath();c.arc(bx,by,7,0,7);c.fill();c.shadowBlur=0;
      c.font='18px "Russo One",sans-serif';c.fillStyle='#bfa5aa';c.fillText('Level '+(level+1),14,36);
      for(let i=0;i<lives;i++){c.fillStyle='#ff4757';c.beginPath();c.arc(W-22-i*22,30,7,0,7);c.fill()}}
  };
}

CRIMZO.add({id:'bricks',name:'Brick Blitz',cat:'Action',make:bricks,blurb:'Smash every brick with the ball. Clear the wall to reach a faster level.',how:'Move the paddle with the mouse, your finger or the arrow keys. You have 3 balls.',score:'Score',
  art:()=>frame('bricks',
    `${['#ff4757','#e11d2e','#b3141f','#7e0c1e'].map((c,r)=>Array.from({length:7},(_,i)=>(r==1&&i==3)||(r==2&&(i==2||i==5))?'':`<rect x="${14+i*43}" y="${22+r*22}" width="39" height="17" rx="3" fill="${c}"/><rect x="${14+i*43}" y="${22+r*22}" width="39" height="4" rx="2" fill="#fff" opacity=".25"/>`).join('')).join('')}
     <path d="M150 175 L 200 125 L 185 90" stroke="#fff" stroke-width="2" stroke-dasharray="3 6" fill="none" opacity=".5"/>
     <circle cx="185" cy="90" r="16" fill="#ff4757" opacity=".3"/><circle cx="185" cy="90" r="7" fill="#fff"/>
     <rect x="110" y="176" width="90" height="12" rx="6" fill="#f7ecee"/><rect x="110" y="182" width="90" height="6" rx="3" fill="#e11d2e"/>`)
});
