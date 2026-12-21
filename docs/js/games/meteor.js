function meteor(api){
  const W=400,H=600,SY=535; let x,tx,rocks,t,el,acc,keys={};
  const stars=Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*H,s:20+Math.random()*80,r:Math.random()*1.6+.3}));
  return {w:W,h:H,hover:true,
    reset(){x=tx=200;rocks=[];t=.5;el=0;acc=0},
    step(dt){el+=dt;if(keys.L)tx-=400*dt;if(keys.R)tx+=400*dt;tx=clamp(tx,20,W-20);x+=(tx-x)*Math.min(1,dt*14);
      for(const s of stars){s.y+=s.s*dt*(1+el/30);if(s.y>H){s.y=0;s.x=Math.random()*W}}
      t-=dt;if(t<=0){t=Math.max(.16,.7-el*.012);const r=12+Math.random()*20;rocks.push({x:Math.random()*W,y:-30,r,v:170+Math.random()*120+el*5,a:0,s:(Math.random()-.5)*3,pts:Array.from({length:9},()=>r*(.78+Math.random()*.3))})}
      for(const k of rocks){k.y+=k.v*dt;k.a+=k.s*dt;if(Math.hypot(k.x-x,k.y-SY)<k.r*.85+12)return api.end()}
      rocks=rocks.filter(k=>k.y<H+40);acc+=dt;while(acc>=.1){acc-=.1;api.add(1)}},
    key(k,down){if(k=='ArrowLeft'||k=='KeyA')keys.L=down;if(k=='ArrowRight'||k=='KeyD')keys.R=down},
    ptr(type,px){if(type!='up')tx=clamp(px,20,W-20)},
    draw(c){c.fillStyle='#07030a';c.fillRect(0,0,W,H);const g=c.createRadialGradient(300,120,10,300,120,300);g.addColorStop(0,'rgba(140,16,34,.45)');g.addColorStop(1,'rgba(140,16,34,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.fillStyle='#fff';for(const s of stars){c.globalAlpha=.3+s.r/3;c.fillRect(s.x,s.y,s.r,s.r)}c.globalAlpha=1;
      for(const k of rocks){c.strokeStyle='rgba(255,71,87,.25)';c.lineWidth=k.r*.7;c.lineCap='round';c.beginPath();c.moveTo(k.x,k.y-k.r*.5);c.lineTo(k.x,k.y-k.r*3);c.stroke();
        c.save();c.translate(k.x,k.y);c.rotate(k.a);c.fillStyle='#7a2a24';c.beginPath();k.pts.forEach((r,i)=>{const a=i/9*Math.PI*2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)});c.fill();
        c.fillStyle='#5a1c18';c.beginPath();c.arc(-k.r*.3,-k.r*.2,k.r*.22,0,7);c.arc(k.r*.3,k.r*.3,k.r*.15,0,7);c.fill();c.restore()}
      c.fillStyle='#ffb14a';c.beginPath();c.moveTo(x-7,SY+20);c.lineTo(x,SY+30+Math.random()*12);c.lineTo(x+7,SY+20);c.fill();
      c.shadowColor='#ff4757';c.shadowBlur=16;c.fillStyle='#f7ecee';c.beginPath();c.moveTo(x,SY-22);c.lineTo(x+18,SY+20);c.lineTo(x,SY+12);c.lineTo(x-18,SY+20);c.fill();c.shadowBlur=0;
      c.fillStyle='#e11d2e';c.beginPath();c.moveTo(x,SY-8);c.lineTo(x+7,SY+10);c.lineTo(x-7,SY+10);c.fill()}
  };
}

CRIMZO.add({id:'meteor',name:'Meteor Dodge',cat:'Action',make:meteor,blurb:'Steer your ship through a meteor storm that keeps getting thicker.',how:'Drag, move the mouse or use the arrow keys. Survive as long as you can.',score:'Score',
  art:()=>frame('meteor',
    `${Array.from({length:40},(_,i)=>`<circle cx="${(i*73)%320}" cy="${(i*41)%200}" r="${i%3?.8:1.6}" fill="#fff" opacity="${.3+(i%4)*.15}"/>`).join('')}
     <path d="M40 10 L95 75" stroke="#ff4757" stroke-width="10" stroke-linecap="round" opacity=".25"/><circle cx="100" cy="80" r="20" fill="#7a2a24"/><circle cx="94" cy="76" r="5" fill="#5a1c18"/><circle cx="106" cy="88" r="3" fill="#5a1c18"/>
     <path d="M220 0 L262 50" stroke="#ff4757" stroke-width="8" stroke-linecap="round" opacity=".25"/><circle cx="266" cy="55" r="14" fill="#8e352c"/>
     <path d="M150 20 L178 60" stroke="#ff4757" stroke-width="6" stroke-linecap="round" opacity=".25"/><circle cx="180" cy="64" r="9" fill="#7a2a24"/>
     <path d="M160 128 L180 178 L160 168 L140 178Z" fill="#f7ecee"/><path d="M160 145 L170 170 L150 170Z" fill="#e11d2e"/><path d="M152 176 L160 198 L168 176Z" fill="#ffb14a"/>`, '#2a0610','#050205')
});
