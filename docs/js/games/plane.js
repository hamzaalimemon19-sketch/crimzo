function plane(api){
  const W=640,H=400,PX=130,GROUND=H-34;
  let y,ty,vy,things,t,st,acc,dist,sp,keys={},pop=[];
  const clouds=Array.from({length:7},(_,i)=>({x:i*110+rnd(60),y:30+rnd(170),s:.5+Math.random()*.6}));
  const hills=Array.from({length:12},(_,i)=>({x:i*80,h:30+rnd(50)}));
  const drawPlane=(c,x,y,a,prop)=>{
    c.save();c.translate(x,y);c.rotate(a);
    c.fillStyle='#b3101f';c.beginPath();c.moveTo(-36,-4);c.lineTo(-48,-20);c.lineTo(-40,-20);c.lineTo(-28,-6);c.fill();
    c.fillStyle='#7e0c1e';c.beginPath();c.roundRect(-14,-18,30,5,2);c.fill();
    c.fillStyle='#e11d2e';c.beginPath();c.ellipse(-4,0,34,11,0,0,7);c.fill();
    c.fillStyle='#f7ecee';c.fillRect(-26,-2,40,4);
    c.fillStyle='#120609';c.beginPath();c.ellipse(4,-9,8,6,0,Math.PI,0);c.fill();
    c.fillStyle='#ffc857';c.beginPath();c.arc(4,-12,4,0,7);c.fill();
    c.fillStyle='#ff4757';c.beginPath();c.roundRect(-16,6,36,6,3);c.fill();
    c.strokeStyle='#f7ecee';c.lineWidth=1.5;c.beginPath();c.moveTo(-8,-13);c.lineTo(-8,6);c.moveTo(12,-13);c.lineTo(12,6);c.stroke();
    c.fillStyle='#120609';c.beginPath();c.arc(30,0,4,0,7);c.fill();
    c.fillStyle='rgba(247,236,238,.55)';c.beginPath();c.ellipse(33,0,3,15*Math.abs(Math.sin(prop)),0,0,7);c.fill();
    c.restore()};
  return {w:W,h:H,
    reset(){y=ty=180;vy=0;things=[];t=1;st=.6;acc=0;dist=0;sp=210;pop=[]},
    step(dt){
      sp=Math.min(460,sp+dt*5);dist+=sp*dt;
      if(keys.U)ty-=300*dt;if(keys.D)ty+=300*dt;ty=clamp(ty,20,GROUND);
      const ny=y+(ty-y)*Math.min(1,dt*6);vy=(ny-y)/Math.max(dt,.001);y=ny;
      for(const k of clouds){k.x-=sp*.25*k.s*dt;if(k.x<-120){k.x=W+rnd(80);k.y=30+rnd(170)}}
      t-=dt;if(t<=0){t=Math.max(.45,1.3-sp/700);const kind=Math.random()<.6?'bird':'balloon';
        things.push(kind=='bird'?{k:'bird',x:W+30,y:30+Math.random()*(GROUND-70),ph:Math.random()*6,r:14}:{k:'balloon',x:W+40,y:60+Math.random()*(GROUND-140),r:26,col:Math.random()<.5?'#e11d2e':'#f7ecee'})}
      st-=dt;if(st<=0){st=.5+Math.random()*.7;things.push({k:'star',x:W+20,y:30+Math.random()*(GROUND-60),r:14,a:0})}
      for(const o of things){o.x-=(o.k=='bird'?sp*1.25:sp)*dt;if(o.k=='bird'){o.ph+=dt*10;o.y+=Math.sin(o.ph*.3)*30*dt}if(o.k=='balloon')o.y+=Math.sin(dist/80+o.r)*12*dt;if(o.k=='star')o.a+=dt*3;
        const by=o.k=='balloon'?o.y-6:o.y,d=Math.hypot(o.x-PX,by-y);
        if(o.k=='star'){if(!o.got&&d<o.r+22){o.got=1;api.add(10);pop.push({x:o.x,y:o.y,t:.5})}}
        else if(d<o.r+(o.k=='bird'?14:12))return api.end()}
      if(y>=GROUND-2)return api.end();
      things=things.filter(o=>o.x>-60&&!o.got);pop=pop.filter(p=>(p.t-=dt)>0);
      acc+=sp*dt/60;while(acc>=1){acc--;api.add(1)}},
    key(k,down){if(k=='ArrowUp'||k=='KeyW'||k=='Space')keys.U=down;if(k=='ArrowDown'||k=='KeyS')keys.D=down},
    ptr(type,px,py){if(type!='up')ty=clamp(py,20,GROUND)},
    draw(c){
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14040a');g.addColorStop(.55,'#5a0b16');g.addColorStop(1,'#c4162a');c.fillStyle=g;c.fillRect(0,0,W,H);
      const sg=c.createRadialGradient(470,300,10,470,300,170);sg.addColorStop(0,'rgba(255,200,150,.55)');sg.addColorStop(1,'rgba(255,120,120,0)');c.fillStyle=sg;c.fillRect(0,0,W,H);
      c.fillStyle='#ffd9dd';c.beginPath();c.arc(470,300,48,0,7);c.fill();
      for(const k of clouds){c.fillStyle=`rgba(255,200,205,${.1+k.s*.15})`;c.beginPath();c.ellipse(k.x,k.y,50*k.s+20,14*k.s+6,0,0,7);c.ellipse(k.x+22*k.s,k.y-9*k.s,26*k.s+8,14*k.s+5,0,0,7);c.fill()}
      const ho=(dist*.35)%80;c.fillStyle='#3a0a12';c.beginPath();c.moveTo(0,H);for(let i=0;i<hills.length;i++){const hx=i*80-ho;c.quadraticCurveTo(hx+40,GROUND-hills[i].h-30,hx+80,GROUND-10)}c.lineTo(W,H);c.fill();
      c.fillStyle='#1a0509';c.fillRect(0,GROUND,W,H-GROUND);c.fillStyle='#e11d2e';c.fillRect(0,GROUND,W,3);
      for(const o of things){
        if(o.k=='star'){c.save();c.translate(o.x,o.y);c.rotate(o.a);c.fillStyle='rgba(255,177,74,.25)';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.fillStyle='#ffc857';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?6:14;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}
        if(o.k=='bird'){const f=Math.sin(o.ph)*9;c.strokeStyle='#120609';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(o.x-15,o.y-f);c.quadraticCurveTo(o.x-6,o.y-4,o.x,o.y+2);c.quadraticCurveTo(o.x+6,o.y-4,o.x+15,o.y-f);c.stroke();c.fillStyle='#120609';c.beginPath();c.arc(o.x,o.y+2,4,0,7);c.fill()}
        if(o.k=='balloon'){c.fillStyle=o.col;c.beginPath();c.ellipse(o.x,o.y-8,24,28,0,0,7);c.fill();c.fillStyle=o.col=='#e11d2e'?'#f7ecee':'#e11d2e';c.beginPath();c.ellipse(o.x,o.y-8,8,28,0,0,7);c.fill();
          c.strokeStyle='#3a0a12';c.lineWidth=1.5;c.beginPath();c.moveTo(o.x-14,o.y+14);c.lineTo(o.x-6,o.y+30);c.moveTo(o.x+14,o.y+14);c.lineTo(o.x+6,o.y+30);c.stroke();c.fillStyle='#5a2a1a';c.fillRect(o.x-7,o.y+29,14,10)}}
      c.strokeStyle='rgba(247,236,238,.25)';c.lineWidth=2;c.setLineDash([8,10]);c.beginPath();c.moveTo(0,y);c.lineTo(PX-50,y);c.stroke();c.setLineDash([]);
      drawPlane(c,PX,y,clamp(vy/700,-.45,.45),dist/6);
      c.font='20px "Russo One",sans-serif';c.textAlign='center';for(const p of pop){c.fillStyle=`rgba(255,200,87,${p.t*2})`;c.fillText('+10',p.x,p.y-(.5-p.t)*60)}c.textAlign='left'}
  };
}

CRIMZO.add({id:'plane',name:'Sky Ace',cat:'Flying',make:plane,
  blurb:'Fly a red stunt plane through a sunset sky. Grab stars, dodge birds and hot-air balloons.',
  how:'Move the mouse or drag your finger up and down to fly. On a keyboard use Up and Down. Stars are worth 10. Don\'t touch the ground.',score:'Score',
  art:()=>frame('plane',
    `<rect width="320" height="200" fill="#5a0b16" opacity=".5"/><circle cx="240" cy="150" r="60" fill="#ffc8a0" opacity=".25"/><circle cx="240" cy="150" r="30" fill="#ffd9dd"/>
     <ellipse cx="80" cy="50" rx="40" ry="10" fill="#ffc8cd" opacity=".25"/><ellipse cx="200" cy="80" rx="30" ry="8" fill="#ffc8cd" opacity=".2"/>
     <path d="M0 200 Q40 140 80 175 Q120 130 160 175 Q200 145 240 178 Q280 135 320 170 L320 200Z" fill="#3a0a12"/><rect y="186" width="320" height="14" fill="#1a0509"/><rect y="186" width="320" height="2" fill="#e11d2e"/>
     <g transform="translate(250 55)"><ellipse cy="-6" rx="20" ry="23" fill="#f7ecee"/><ellipse cy="-6" rx="7" ry="23" fill="#e11d2e"/><path d="M-12 12 L-5 26 M12 12 L5 26" stroke="#3a0a12" stroke-width="1.5"/><rect x="-6" y="25" width="12" height="8" fill="#5a2a1a"/></g>
     <path d="M190 40 q8 -8 14 0 q6 -8 14 0" stroke="#120609" stroke-width="3" fill="none" stroke-linecap="round"/>
     <g transform="translate(175 120) rotate(12)"><circle r="18" fill="#ffc857" opacity=".25"/><path d="M0 -12 L3 -4 L12 -4 L5 2 L8 11 L0 5 L-8 11 L-5 2 L-12 -4 L-3 -4Z" fill="#ffc857"/></g>
     <path d="M20 110 H80" stroke="#f7ecee" stroke-width="2" stroke-dasharray="6 8" opacity=".4"/>
     <g transform="translate(120 105) rotate(-10) scale(1.3)"><path d="M-36 -4 L-48 -20 L-40 -20 L-28 -6Z" fill="#b3101f"/><rect x="-14" y="-18" width="30" height="5" rx="2" fill="#7e0c1e"/><ellipse cx="-4" rx="34" ry="11" fill="#e11d2e"/><rect x="-26" y="-2" width="40" height="4" fill="#f7ecee"/><circle cx="4" cy="-12" r="4" fill="#ffc857"/><rect x="-16" y="6" width="36" height="6" rx="3" fill="#ff4757"/><ellipse cx="33" rx="3" ry="13" fill="#f7ecee" opacity=".6"/></g>`, '#7a1020','#14040a')
});
