// Mini Golf: six holes of crazy golf with walls, bumpers, sand, water and a windmill.
function golf(api){
  const W=800,H=500,BR=7,HR=11;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const oct=(cx,cy,rx,ry)=>[...Array(8)].map((_,k)=>{const a=(k+.5)*Math.PI/4;return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]});
  const HOLES=[
    {par:2,out:[[60,140],[740,140],[740,360],[60,360]],start:[130,250],hole:[670,250],bump:[[400,250,18]]},
    {par:3,out:[[80,40],[270,40],[270,320],[740,320],[740,460],[80,460]],start:[175,100],hole:[680,390],sand:[[420,320,100,60]],bump:[[175,395,15]]},
    {par:3,out:[[60,80],[740,80],[740,420],[60,420]],start:[120,250],hole:[680,150],water:[[300,80,200,135],[300,285,200,135]]},
    {par:3,out:[[60,110],[740,110],[740,390],[60,390]],start:[120,250],hole:[680,250],blocks:[[385,110,30,95],[385,295,30,95]],mill:{x:400,y:250,len:78,sp:1.5},sand:[[540,175,90,55]]},
    {par:4,out:[[60,40],[740,40],[740,460],[60,460]],start:[120,100],hole:[680,110],blocks:[[200,40,26,300],[400,160,26,300],[580,40,26,300]],bump:[[310,410,15],[495,90,15]],sand:[[230,370,90,90]]},
    {par:3,out:oct(400,255,330,215),start:[400,430],hole:[400,92],bump:[[320,255,18],[480,255,18],[400,185,18],[400,325,15]],sand:[[340,120,120,30]],water:[[150,215,70,80],[580,215,70,80]]}];
  const GR=mk(W,H,(c)=>{c.fillStyle='#3d7a34';c.fillRect(0,0,W,H);for(let i=0;i<4000;i++){c.fillStyle=`hsla(${95+Math.random()*25},45%,${22+Math.random()*16}%,.5)`;c.fillRect(Math.random()*W,Math.random()*H,2,3)}});
  const FELT=mk(W,H,(c)=>{c.fillStyle='#4cb84a';c.fillRect(0,0,W,H);for(let x=-H;x<W;x+=44){c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(x,0);c.lineTo(x+22,0);c.lineTo(x+22+H*.6,H);c.lineTo(x+H*.6,H);c.fill()}
    for(let i=0;i<9000;i++){c.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?40:255},0,.05)`;c.fillRect(Math.random()*W,Math.random()*H,1,2)}});
  const SAND=mk(64,64,(c)=>{c.fillStyle='#e8d39a';c.fillRect(0,0,64,64);for(let i=0;i<260;i++){c.fillStyle=`rgba(${150+Math.random()*80|0},${120+Math.random()*60|0},70,.35)`;c.fillRect(Math.random()*64,Math.random()*64,1.5,1.5)}});
  let hi,Hh,ball,drag,strokes,total,t,state,stT,last,parts,pops,trail,segs,millA,sunk,splashT,holeScores;
  const pop=(text,col,x,y,size=28)=>pops.push({text,col,x,y,t:0,size});
  const load=()=>{Hh=HOLES[hi];ball={x:Hh.start[0],y:Hh.start[1],vx:0,vy:0,s:1};last=[...Hh.start];strokes=0;state='aim';stT=0;trail=[];millA=0;sunk=0;
    segs=[];const O=Hh.out;for(let i=0;i<O.length;i++)segs.push([...O[i],...O[(i+1)%O.length]]);
    for(const [x,y,w,h] of Hh.blocks||[])segs.push([x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]);
    pop('HOLE '+(hi+1)+' · PAR '+Hh.par,'#fff',W/2,70,30)};
  const inR=(r,x,y)=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];
  const seg=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;let u=((ball.x-x1)*dx+(ball.y-y1)*dy)/l2;u=Math.max(0,Math.min(1,u));const px=x1+dx*u,py=y1+dy*u,ex=ball.x-px,ey=ball.y-py,d=Math.hypot(ex,ey);
    if(d<BR+3&&d>0){const nx=ex/d,ny=ey/d;ball.x=px+nx*(BR+3);ball.y=py+ny*(BR+3);const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=1.75*vn*nx;ball.vy-=1.75*vn*ny;if(-vn>120)parts.push(...[0,1,2].map(()=>({x:px,y:py,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,t:0,c:'#fff',l:.3})))}}};
  const millSegs=()=>{const m=Hh.mill;if(!m)return[];const r=[];for(const a of [millA,millA+Math.PI/2]){const ca=Math.cos(a)*m.len,sa=Math.sin(a)*m.len;r.push([m.x-ca,m.y-sa,m.x+ca,m.y+sa])}return r};
  const finishHole=(picked)=>{const d=strokes-Hh.par,pts=picked?10:Math.max(20,100-d*30)+(strokes==1?150:0);api.add(pts);total+=pts;holeScores.push(strokes);
    const name=picked?'Picked up':strokes==1?'HOLE IN ONE!':d<=-2?'EAGLE!':d==-1?'BIRDIE!':d==0?'PAR':d==1?'Bogey':'Double bogey+';
    pop(name,strokes==1||d<0?'#ffd23a':'#fff',W/2,H/2-20,strokes==1?44:36);pop('+'+pts+' points','#6cff9a',W/2,H/2+22,22);state='done';stT=0;
    if(strokes==1)for(let i=0;i<60;i++)parts.push({x:Hh.hole[0],y:Hh.hole[1],vx:(Math.random()-.5)*500,vy:(Math.random()-.5)*500,t:0,c:['#ffd23a','#ff4757','#fff','#4cc3ff'][i%4],l:1.2,big:1})};
  return{w:W,h:H,hover:true,
    reset(){hi=0;total=0;t=0;parts=[];pops=[];drag=null;splashT=0;holeScores=[];load()},
    step(dt){t+=dt;stT+=dt;for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<1.8);for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96}parts=parts.filter(p=>p.t<p.l);
      splashT=Math.max(0,splashT-dt);if(Hh.mill)millA+=Hh.mill.sp*dt;
      if(state=='done'){if(stT>2.2){hi++;if(hi>=HOLES.length)return api.end('Course finished! '+holeScores.reduce((a,b)=>a+b,0)+' strokes (par 18)');load()}return}
      if(state=='sink'){sunk+=dt*3;ball.s=Math.max(0,1-sunk);ball.x+=(Hh.hole[0]-ball.x)*Math.min(1,dt*10);ball.y+=(Hh.hole[1]-ball.y)*Math.min(1,dt*10);if(sunk>=1)finishHole(false);return}
      if(state=='roll'){const n=8,h=dt/n;
        for(let i=0;i<n;i++){const sp=Math.hypot(ball.vx,ball.vy);if(sp<1)break;const inSand=(Hh.sand||[]).some(r=>inR(r,ball.x,ball.y)),dec=(inSand?520:70)*h,k=Math.max(0,sp-dec-sp*(inSand?1.2:.55)*h)/sp;ball.vx*=k;ball.vy*=k;
          ball.x+=ball.vx*h;ball.y+=ball.vy*h;for(const s of segs)seg(...s);for(const s of millSegs())seg(...s);
          for(const [bx,by,br] of Hh.bump||[]){const dx=ball.x-bx,dy=ball.y-by,d=Math.hypot(dx,dy);if(d<br+BR){const nx=dx/d,ny=dy/d;ball.x=bx+nx*(br+BR);ball.y=by+ny*(br+BR);const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=2.05*vn*nx;ball.vy-=2.05*vn*ny}}}
          const hx=Hh.hole[0]-ball.x,hy=Hh.hole[1]-ball.y,hd=Math.hypot(hx,hy);
          if(hd<HR){if(sp<430){state='sink';sunk=0;for(let k2=0;k2<14;k2++)parts.push({x:Hh.hole[0],y:Hh.hole[1],vx:(Math.random()-.5)*160,vy:(Math.random()-.5)*160,t:0,c:'#fff',l:.5});return}ball.vx+=hx*2;ball.vy+=hy*2}
          else if(hd<HR*2.2&&sp<260){ball.vx+=hx/hd*140*h;ball.vy+=hy/hd*140*h}
          if((Hh.water||[]).some(r=>inR(r,ball.x,ball.y))){splashT=1;for(let k2=0;k2<20;k2++)parts.push({x:ball.x,y:ball.y,vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*220,t:0,c:'#bfe6ff',l:.6});
            pop('Splash! +1 stroke','#8fd3ff',ball.x,ball.y-30,22);strokes++;ball.x=last[0];ball.y=last[1];ball.vx=ball.vy=0;break}}
        if(Math.hypot(ball.vx,ball.vy)<6){ball.vx=ball.vy=0;state='aim';last=[ball.x,ball.y];if(strokes>=8){pop('8 strokes: ball picked up','#ffd9dd',W/2,H/2-60,20);finishHole(true)}}
        if(t%0.03<dt)trail.push([ball.x,ball.y,t]);}
      trail=trail.filter(p=>t-p[2]<.5)},
    ptr(type,x,y){if(state!='aim')return;if(type=='down')drag={sx:x,sy:y,x,y};else if(type=='move'&&drag){drag.x=x;drag.y=y}
      else if(type=='up'&&drag){const dx=drag.sx-drag.x,dy=drag.sy-drag.y,l=Math.min(150,Math.hypot(dx,dy));drag=null;if(l<6)return;const k=l*7/Math.hypot(dx,dy);ball.vx=dx*k;ball.vy=dy*k;strokes++;state='roll';last=[ball.x,ball.y]}},
    key(){},
    draw(c){c.drawImage(GR,0,0);
      // trees and flowers around (fixed per hole)
      const rs=(i)=>{const v=Math.sin(i*127.1+hi*311.7)*43758.5;return v-Math.floor(v)};
      const O=Hh.out,path=()=>{c.beginPath();O.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
      for(let i=0;i<26;i++){const x=rs(i)*W,y=rs(i+50)*H;c.save();path();if(c.isPointInPath(x,y)){c.restore();continue}c.restore();
        if(i%3==0){c.fillStyle=['#ffd84a','#ff6b8a','#fff'][i%3==0?(i/3|0)%3:0];for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k)*6,y+Math.sin(k*2)*5,2.5,0,7);c.fill()}continue}
        const r=16+rs(i+9)*16;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+r*.5,y+r*.5,r,r*.8,0,0,7);c.fill();const g=c.createRadialGradient(x-r*.35,y-r*.35,2,x,y,r);g.addColorStop(0,'#6fc25a');g.addColorStop(1,'#256b2a');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
      // course felt with shadowed rim
      c.save();c.translate(5,7);path();c.fillStyle='rgba(0,0,0,.35)';c.fill();c.restore();
      c.save();path();c.clip();c.drawImage(FELT,0,0);
      for(const r of Hh.sand||[]){c.save();c.fillStyle=c.createPattern(SAND,'repeat');c.beginPath();c.roundRect(r[0],r[1],r[2],r[3],18);c.fill();c.strokeStyle='rgba(120,90,40,.35)';c.lineWidth=3;c.stroke();c.restore()}
      for(const r of Hh.water||[]){const g=c.createLinearGradient(r[0],r[1],r[0],r[1]+r[3]);g.addColorStop(0,'#2f8fd8');g.addColorStop(1,'#1a5fa8');c.fillStyle=g;c.beginPath();c.roundRect(r[0],r[1],r[2],r[3],14);c.fill();
        c.save();c.clip();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;for(let y=r[1]+10;y<r[1]+r[3];y+=16){c.beginPath();for(let x=r[0];x<=r[0]+r[2];x+=8)c.lineTo(x,y+Math.sin(x*.08+t*2+y)*3);c.stroke()}c.restore();
        c.strokeStyle='rgba(20,60,100,.6)';c.lineWidth=3;c.beginPath();c.roundRect(r[0],r[1],r[2],r[3],14);c.stroke()}
      c.restore();
      // walls: shadow, wood, highlight
      const wall=(s,w)=>{c.lineCap='round';c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=w;c.beginPath();c.moveTo(s[0]+4,s[1]+6);c.lineTo(s[2]+4,s[3]+6);c.stroke();
        c.strokeStyle='#8a5426';c.lineWidth=w;c.beginPath();c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3]);c.stroke();c.strokeStyle='#c9894a';c.lineWidth=w-5;c.stroke();c.strokeStyle='rgba(255,230,190,.45)';c.lineWidth=1.5;c.beginPath();c.moveTo(s[0]-1,s[1]-2);c.lineTo(s[2]-1,s[3]-2);c.stroke()};
      for(const s of segs)wall(s,10);
      for(const [x,y,w,h] of Hh.blocks||[]){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+5,y+7,w,h);const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#b5763a');g.addColorStop(.5,'#d99a5a');g.addColorStop(1,'#8a5426');c.fillStyle=g;c.fillRect(x,y,w,h);
        c.strokeStyle='rgba(90,50,20,.45)';c.lineWidth=1;for(let yy=y+14;yy<y+h;yy+=14){c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke()}}
      for(const [bx,by,br] of Hh.bump||[]){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(bx+4,by+6,br,0,7);c.fill();const g=c.createRadialGradient(bx-br*.4,by-br*.4,1,bx,by,br);g.addColorStop(0,'#ff8a95');g.addColorStop(.6,'#e11d2e');g.addColorStop(1,'#7e0c1e');c.fillStyle=g;c.beginPath();c.arc(bx,by,br,0,7);c.fill();
        c.fillStyle='#fff';c.beginPath();c.arc(bx,by,br*.35,0,7);c.fill()}
      // hole and flag
      const [hx,hy]=Hh.hole;c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(hx,hy,HR+3,0,7);c.fill();const hg=c.createRadialGradient(hx+3,hy+3,1,hx,hy,HR);hg.addColorStop(0,'#000');hg.addColorStop(1,'#1a1a1a');c.fillStyle=hg;c.beginPath();c.arc(hx,hy,HR,0,7);c.fill();
      // ball
      if(trail.length>1){for(let i=1;i<trail.length;i++){c.strokeStyle=`rgba(255,255,255,${.35*i/trail.length})`;c.lineWidth=BR*1.4*i/trail.length;c.beginPath();c.moveTo(trail[i-1][0],trail[i-1][1]);c.lineTo(trail[i][0],trail[i][1]);c.stroke()}}
      if(ball.s>0){const r=BR*ball.s;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(ball.x+3,ball.y+4,r,r*.8,0,0,7);c.fill();const g=c.createRadialGradient(ball.x-r*.4,ball.y-r*.4,.5,ball.x,ball.y,r);g.addColorStop(0,'#fff');g.addColorStop(.7,'#eef0f2');g.addColorStop(1,'#a9adb4');c.fillStyle=g;c.beginPath();c.arc(ball.x,ball.y,r,0,7);c.fill()}
      // flag (pole shadow, pole, waving cloth)
      const ph=state=='sink'||state=='done'?0:1;if(ph){c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=3;c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+30,hy+40);c.stroke();
        c.strokeStyle='#eee';c.lineWidth=3;c.beginPath();c.moveTo(hx,hy);c.lineTo(hx,hy-58);c.stroke();c.fillStyle='#e11d2e';c.beginPath();c.moveTo(hx,hy-58);for(let i=0;i<=8;i++)c.lineTo(hx+i*4,hy-58+i*1+Math.sin(t*6-i*.7)*2.5);for(let i=8;i>=0;i--)c.lineTo(hx+i*4,hy-38-i*1+Math.sin(t*6-i*.7)*2.5);c.fill();
        c.fillStyle='rgba(255,255,255,.25)';c.fillRect(hx+1,hy-56,20,2)}
      // windmill
      if(Hh.mill){const m=Hh.mill;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(m.x+6,m.y+8,16,0,7);c.fill();
        for(const sh of [1,0])for(const s of millSegs()){c.lineCap='round';c.strokeStyle=sh?'rgba(0,0,0,.3)':'#f2f2f5';c.lineWidth=12;c.beginPath();c.moveTo(s[0]+(sh?6:0),s[1]+(sh?8:0));c.lineTo(s[2]+(sh?6:0),s[3]+(sh?8:0));c.stroke();if(!sh){c.strokeStyle='#e11d2e';c.lineWidth=4;c.stroke()}}
        const g=c.createRadialGradient(m.x-4,m.y-4,1,m.x,m.y,15);g.addColorStop(0,'#fff');g.addColorStop(1,'#999');c.fillStyle=g;c.beginPath();c.arc(m.x,m.y,13,0,7);c.fill()}
      // aim
      if(drag&&state=='aim'){const dx=drag.sx-drag.x,dy=drag.sy-drag.y,l=Math.min(150,Math.hypot(dx,dy));if(l>6){const ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),pc=l/150,len=40+pc*110;
        c.setLineDash([6,6]);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.beginPath();c.moveTo(ball.x,ball.y);c.lineTo(ball.x+ux*len,ball.y+uy*len);c.stroke();c.setLineDash([]);
        const col=pc>.8?'#ff4757':pc>.45?'#ffc857':'#6cff9a';c.fillStyle=col;c.beginPath();c.moveTo(ball.x+ux*(len+12),ball.y+uy*(len+12));c.lineTo(ball.x+ux*len-uy*7,ball.y+uy*len+ux*7);c.lineTo(ball.x+ux*len+uy*7,ball.y+uy*len-ux*7);c.fill();
        c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(W-150,H-36,134,18,9);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(W-148,H-34,130*pc,14,7);c.fill();c.fillStyle='#fff';c.font='11px Outfit,sans-serif';c.textAlign='right';c.fillText('POWER',W-156,H-23)}}
      for(const p of parts){c.globalAlpha=Math.max(0,1-p.t/p.l);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.big?4:2.5,0,7);c.fill()}c.globalAlpha=1;
      if(splashT){c.fillStyle=`rgba(80,170,255,${splashT*.15})`;c.fillRect(0,0,W,H)}
      // HUD
      c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(10,10,210,50,12);c.fill();c.fillStyle='#fff';c.textAlign='left';c.font='17px "Russo One",sans-serif';c.fillText('HOLE '+(hi+1)+'/6  ·  PAR '+Hh.par,22,32);
      c.font='13px Outfit,sans-serif';c.fillStyle='#ffd9dd';c.fillText('Strokes '+strokes+'   ·   Score '+total,22,50);
      c.textAlign='center';for(const p of pops){c.globalAlpha=Math.min(1,(1.8-p.t)*3,p.t*6);c.font=p.size+'px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.55)';c.strokeText(p.text,p.x,p.y-p.t*12);c.fillStyle=p.col;c.fillText(p.text,p.x,p.y-p.t*12)}c.globalAlpha=1;
      if(hi==0&&strokes==0&&!drag&&t>1.5){c.font='16px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(W/2-190,H-50,380,32,10);c.fill();c.fillStyle='#fff';c.fillText('Drag back from anywhere, then let go to putt',W/2,H-29)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'golf',ctl:{pc:[['Drag back','Aim and power'],['Let go','Putt']],touch:[['Drag back','Aim and power'],['Let go','Putt']]},name:'Mini Golf',cat:'Sports',isNew:true,make:golf,
  blurb:'Six holes of crazy golf with bumpers, sand traps, water and a spinning windmill. Can you beat par?',
  how:'Press and drag back to aim (the arrow shows the direction and power), then let go to hit the ball. Get it in the hole in as few strokes as you can. Sand slows the ball down. Water costs you a stroke. Watch out for the windmill! Under par gives big points and a hole in one gives a huge bonus.',score:'Score',
  art:()=>frame('golf',`<rect width="320" height="200" fill="#3d7a34"/><circle cx="30" cy="30" r="22" fill="#2e6a2a"/><circle cx="290" cy="170" r="26" fill="#2e6a2a"/>
    <path d="M40 60 H280 V150 H40Z" fill="#4cb84a" stroke="#c9894a" stroke-width="7" stroke-linejoin="round"/><rect x="150" y="60" width="50" height="30" rx="8" fill="#e8d39a"/>
    <circle cx="240" cy="110" r="7" fill="#111"/><path d="M240 110 V66" stroke="#eee" stroke-width="2.5"/><path d="M240 66 L262 72 L240 80Z" fill="#e11d2e"/>
    <circle cx="160" cy="118" r="10" fill="#e11d2e"/><circle cx="160" cy="118" r="4" fill="#fff"/><circle cx="80" cy="105" r="6" fill="#fff"/><path d="M86 105 L130 105" stroke="#fff" stroke-dasharray="4 4" stroke-width="2"/>`,'#3d7a34','#16361a')
});
