// Ember Snake: a smooth, free-moving snake. The body follows the exact path the head took.
function snake(api){
  const W=480,H=480,R=11,TURN=5.2,EDGE=8;
  let hx,hy,ang,target,speed,len,path,food,drag,mouse,pulse=0,sparks=[];
  const DIRS={ArrowUp:-Math.PI/2,KeyW:-Math.PI/2,ArrowDown:Math.PI/2,KeyS:Math.PI/2,ArrowLeft:Math.PI,KeyA:Math.PI,ArrowRight:0,KeyD:0};
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const place=()=>{for(let k=0;k<60;k++){food={x:40+Math.random()*(W-80),y:40+Math.random()*(H-80)};if(!path.some(p=>Math.hypot(p.x-food.x,p.y-food.y)<40))return}};
  return {w:W,h:H,hover:true,
    reset(){hx=150;hy=240;ang=target=0;speed=150;len=110;path=[];for(let i=60;i>=0;i--)path.push({x:hx-i*2,y:hy});drag=null;mouse=null;sparks=[];place()},
    step(dt){
      if(mouse)target=Math.atan2(mouse.y-hy,mouse.x-hx);
      const d=wrap(target-ang),m=TURN*dt;ang+=Math.abs(d)<m?d:Math.sign(d)*m;
      hx+=Math.cos(ang)*speed*dt;hy+=Math.sin(ang)*speed*dt;path.push({x:hx,y:hy});
      // keep only as much path as the snake is long
      let tot=0,i=path.length-1;for(;i>0;i--){tot+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);if(tot>len)break}
      if(i>0)path.splice(0,i-1);
      if(hx<EDGE+R||hy<EDGE+R||hx>W-EDGE-R||hy>H-EDGE-R)return api.end();
      // bumping into your own body (skip the part right behind the head)
      tot=0;for(let j=path.length-1;j>0;j--){const a=path[j],b=path[j-1];tot+=Math.hypot(a.x-b.x,a.y-b.y);if(tot>R*5&&Math.hypot(b.x-hx,b.y-hy)<R*1.5)return api.end()}
      if(Math.hypot(food.x-hx,food.y-hy)<R+11){api.add(1);len+=26;speed=Math.min(250,speed+3.5);
        for(let k=0;k<14;k++){const a=Math.random()*7,v=60+Math.random()*120;sparks.push({x:food.x,y:food.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.5})}place()}
      for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt}sparks=sparks.filter(s=>s.t>0)},
    key(k,down){if(down&&k in DIRS){target=DIRS[k];mouse=null}},
    ptr(type,x,y){
      if(type=='down'){drag={x,y};mouse=null}
      else if(type=='up')drag=null;
      else if(drag){const dx=x-drag.x,dy=y-drag.y;if(Math.hypot(dx,dy)>10){target=Math.atan2(dy,dx);drag={x:drag.x+dx*.5,y:drag.y+dy*.5}}}
      else mouse={x,y}},
    draw(c,dt){
      pulse+=dt*4;
      c.fillStyle='#12070a';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,71,87,.07)';for(let x=24;x<W;x+=32)for(let y=24;y<H;y+=32){c.beginPath();c.arc(x,y,1.6,0,7);c.fill()}
      c.strokeStyle='#e11d2e';c.lineWidth=4;c.shadowColor='#e11d2e';c.shadowBlur=14;c.beginPath();c.roundRect(EDGE,EDGE,W-EDGE*2,H-EDGE*2,14);c.stroke();c.shadowBlur=0;
      const g=c.createRadialGradient(food.x,food.y,1,food.x,food.y,30);g.addColorStop(0,'rgba(255,177,74,.6)');g.addColorStop(1,'rgba(255,71,87,0)');c.fillStyle=g;c.fillRect(food.x-30,food.y-30,60,60);
      c.fillStyle='#ffb14a';c.beginPath();c.arc(food.x,food.y,8+Math.sin(pulse)*1.5,0,7);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.arc(food.x,food.y,3.5,0,7);c.fill();
      for(const s of sparks){c.fillStyle=`rgba(255,177,74,${s.t*2})`;c.fillRect(s.x-2,s.y-2,4,4)}
      // body: smooth strokes along the path
      c.lineCap='round';c.lineJoin='round';
      const line=()=>{c.beginPath();c.moveTo(path[0].x,path[0].y);for(let i=1;i<path.length;i++)c.lineTo(path[i].x,path[i].y)};
      line();c.strokeStyle='#5a0812';c.lineWidth=R*2+5;c.stroke();
      line();c.strokeStyle='#e11d2e';c.lineWidth=R*2;c.stroke();
      line();c.strokeStyle='rgba(255,140,150,.35)';c.lineWidth=R*.7;c.stroke();
      let acc=0;c.fillStyle='#ff6b78';for(let i=path.length-1;i>0;i--){acc+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);if(acc>=18){acc=0;c.beginPath();c.arc(path[i].x,path[i].y,2.6,0,7);c.fill()}}
      // head
      c.save();c.translate(hx,hy);c.rotate(ang);
      if(Math.sin(pulse*1.7)>.3){c.strokeStyle='#ff9aa4';c.lineWidth=2;c.beginPath();c.moveTo(R,0);c.lineTo(R+9,0);c.lineTo(R+13,-3);c.moveTo(R+9,0);c.lineTo(R+13,3);c.stroke()}
      c.fillStyle='#ff3b4e';c.beginPath();c.ellipse(1,0,R+3,R+1,0,0,7);c.fill();
      for(const s of[-1,1]){c.fillStyle='#fff';c.beginPath();c.arc(4,s*6,4,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(5.5,s*6,2,0,7);c.fill()}
      c.restore()}
  };
}

CRIMZO.add({id:'snake',name:'Ember Snake',cat:'Arcade',make:snake,
  blurb:'Slither around and eat glowing embers to grow. Don\'t hit the walls or your own tail.',
  how:'Move the mouse and the snake follows it. On a phone, drag your finger in the direction you want to go. Arrow keys or WASD work too.',score:'Embers',
  art:()=>frame('snake',
    `${Array.from({length:8},(_,i)=>Array.from({length:13},(_,j)=>`<circle cx="${j*25+12}" cy="${i*25+12}" r="1.5" fill="#ff4757" opacity=".15"/>`).join('')).join('')}
     <circle cx="250" cy="60" r="26" fill="#ff4757" opacity=".25"/><circle cx="250" cy="60" r="11" fill="#ffb14a"/><circle cx="250" cy="60" r="5" fill="#fff3c4"/>
     <path d="M30 160 C 80 160 80 110 130 110 S 180 150 220 120 S 230 70 205 70" fill="none" stroke="#5a0812" stroke-width="26" stroke-linecap="round"/>
     <path d="M30 160 C 80 160 80 110 130 110 S 180 150 220 120 S 230 70 205 70" fill="none" stroke="#e11d2e" stroke-width="21" stroke-linecap="round"/>
     <path d="M30 160 C 80 160 80 110 130 110 S 180 150 220 120 S 230 70 205 70" fill="none" stroke="#ff8a95" stroke-width="7" stroke-linecap="round" opacity=".35"/>
     <circle cx="205" cy="70" r="15" fill="#ff3b4e"/><circle cx="198" cy="63" r="4.5" fill="#fff"/><circle cx="197" cy="62" r="2.2" fill="#111"/><circle cx="212" cy="66" r="4.5" fill="#fff"/><circle cx="211" cy="65" r="2.2" fill="#111"/>`)
});
