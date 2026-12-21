// Rooftop Run: a parkour runner across sunset rooftops. Jump the gaps, hop the crates, grab the coins.
function rooftop(api){
  const W=800,H=450,PX=210,G=2300;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};
  const sky=(w,h,c0,c1,win,lo,hi)=>mk(w,h,(c)=>{let x=0;while(x<w){const bw=30+Math.random()*60,bh=lo+Math.random()*(hi-lo);if(x+bw>w-2)break;
    const g=c.createLinearGradient(0,h-bh,0,h);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.fillRect(x,h-bh,bw,bh);
    if(Math.random()<.3){c.fillRect(x+bw*.4,h-bh-14,3,14)}if(Math.random()<.2){c.fillRect(x+6,h-bh-8,bw*.4,8)}
    for(let y=h-bh+8;y<h-4;y+=10)for(let xx=x+5;xx<x+bw-6;xx+=8)if(Math.random()<win){c.fillStyle=`rgba(255,${170+Math.random()*60|0},${110+Math.random()*50|0},${.35+Math.random()*.4})`;c.fillRect(xx,y,3,5)}
    x+=bw+3}});
  const FAR=sky(1100,220,'#5a1f4e','#3a1238',.06,60,200),MID=sky(1000,200,'#3a0f2c','#22081c',.12,50,180);
  const CLOUDS=mk(1200,200,(c)=>{for(let i=0;i<22;i++){const x=Math.random()*1150+25,y=30+Math.random()*130,w=80+Math.random()*160,g=c.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,'rgba(255,170,150,.28)');g.addColorStop(1,'rgba(255,170,150,0)');c.save();c.translate(x,y);c.scale(1,.22);c.translate(-x,-y);c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2);c.restore()}});
  const WT=[['#6b2a3a','#4a1826'],['#5a4a5e','#3c3040'],['#7a4a34','#523022']].map(([a,b])=>mk(48,56,(c)=>{c.fillStyle='rgba(0,0,0,0)';c.fillRect(0,0,48,56);
    const lit=Math.random()<.35;const g=c.createLinearGradient(0,10,0,42);g.addColorStop(0,lit?'#ffcf8a':'#2a3350');g.addColorStop(1,lit?'#ff9a4a':'#161a2c');c.fillStyle='rgba(0,0,0,.35)';c.fillRect(11,11,28,34);c.fillStyle=g;c.fillRect(12,10,24,32);
    c.fillStyle='rgba(255,255,255,.18)';c.fillRect(12,10,24,3);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(23,10,2,32);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(10,43,28,3)}));
  const pats=[];const PAT=(c,i)=>pats[i]||(pats[i]=c.createPattern(WT[i],'repeat'));
  const BCOL=[['#6b2a3a','#3a1220'],['#5a4a5e','#2a2030'],['#7a4a34','#3a2014']];
  let cam,sp,t,bs,P,parts,dist,coins,dead,deadT,deadMsg,hold,holdT,best,flashT;
  const lastB=()=>bs[bs.length-1];
  const gen=()=>{const L=lastB(),diff=Math.min(1,(sp-330)/380),gap=L?75+Math.random()*(55+diff*120):0,x=L?L.x+L.w+gap:-200,
      top=L?clamp(L.top+(Math.random()*130-75),230,365):320,w=L?240+Math.random()*320:1100,b={x,w,top,k:rnd(3),props:[],crates:[],coins:[]};
    if(L&&L.top-top>85)b.top=L.top-85;
    for(let px=x+30;px<x+w-40;px+=90+Math.random()*120)if(Math.random()<.5)b.props.push({x:px,k:rnd(3),s:.8+Math.random()*.5});
    if(L&&bs.length>2){const n=Math.random()<.45+diff*.3?(Math.random()<diff*.6?2:1):0;for(let i=0;i<n;i++){const cx=x+90+Math.random()*(w-200);if(!b.crates.some(q=>Math.abs(q.x-cx)<120))b.crates.push({x:cx,w:34+rnd(2)*10,h:28+rnd(2)*12})}}
    if(L&&Math.random()<.7){const x0=L.x+L.w-40,x1=x+50,yA=L.top,yB=b.top;for(let i=0;i<6;i++){const u=i/5;b.coins.push({x:x0+(x1-x0)*u,y:yA+(yB-yA)*u-40-Math.sin(u*Math.PI)*90,got:0})}}
    else if(Math.random()<.6){for(let i=0;i<5;i++)b.coins.push({x:x+60+i*36,y:b.top-36,got:0})}
    bs.push(b)};
  const under=(wx)=>bs.find(b=>wx+8>b.x&&wx-8<b.x+b.w);
  const die=(m)=>{if(dead)return;dead=true;deadT=0;deadMsg=m;P.vx=-80;P.vy=Math.min(P.vy,-300)};
  const dust=(n,y)=>{for(let i=0;i<n;i++)parts.push({x:cam+PX-6+Math.random()*12,y:y-2,vx:-sp*.3-Math.random()*90,vy:-Math.random()*90,t:0,life:.5+Math.random()*.3,r:3+Math.random()*4,c:'rgba(230,200,190,'})};
  const jump=()=>{if(dead)return;if(P.ground){P.vy=-820;P.ground=false;P.jumps=1;holdT=.26;dust(6,P.y)}else if(P.jumps<2){P.vy=-730;P.jumps=2;holdT=.18;for(let i=0;i<10;i++)parts.push({x:cam+PX,y:P.y-20,vx:(Math.random()-.5)*200,vy:Math.random()*120,t:0,life:.4,r:3,c:'rgba(255,200,120,'})}};
  // the runner, drawn at the feet
  const limb=(c,x,y,a1,l1,a2,l2,w,col)=>{const kx=x+Math.sin(a1)*l1,ky=y+Math.cos(a1)*l1,fx=kx+Math.sin(a2)*l2,fy=ky+Math.cos(a2)*l2;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();return[fx,fy]};
  const runner=(c,x,y,ph,air,rot)=>{c.save();c.translate(x,y);if(rot){c.translate(0,-40);c.rotate(rot);c.translate(0,40)}c.lineCap='round';c.lineJoin='round';
    const hip=[0,-38],sh=[7,-62];
    const leg=(p,col,dark)=>{let a1,a2;if(air){a1=dark?.95:.25;a2=dark?-.4:-.9}else{a1=Math.sin(p)*.85;a2=a1-(.25+1.3*Math.max(0,-Math.cos(p)))}
      const f=limb(c,hip[0],hip[1],a1,20,a2,20,9,col);c.fillStyle=dark?'#1a1a22':'#f2f2f5';c.beginPath();c.roundRect(f[0]-4,f[1]-4,15,7,3);c.fill();c.fillStyle='#e11d2e';c.fillRect(f[0]-3,f[1]+1,13,2)};
    const arm=(p,col)=>{const a1=air?-2.2:-Math.sin(p)*.9-.1,a2=air?-2.6:a1+1.5;const h=limb(c,sh[0],sh[1],a1,15,a2,14,7,col);c.fillStyle='#e0a37a';c.beginPath();c.arc(h[0],h[1],3.6,0,7);c.fill()};
    leg(ph+Math.PI,'#23232e',1);arm(ph,'#9c1020');
    // scarf
    c.strokeStyle='#ffc857';c.lineWidth=5;c.beginPath();c.moveTo(sh[0]+2,sh[1]+1);for(let i=1;i<=5;i++)c.lineTo(sh[0]-i*7,sh[1]+2+i*1.5+Math.sin(t*14-i)*3*i/3);c.stroke();
    const tg=c.createLinearGradient(-8,0,14,0);tg.addColorStop(0,'#a3121f');tg.addColorStop(.5,'#e11d2e');tg.addColorStop(1,'#ff4757');c.fillStyle=tg;
    c.beginPath();c.moveTo(hip[0]-8,hip[1]+3);c.lineTo(sh[0]-9,sh[1]-1);c.quadraticCurveTo(sh[0]+1,sh[1]-6,sh[0]+10,sh[1]+1);c.lineTo(hip[0]+9,hip[1]+3);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.15)';c.fillRect(hip[0]-2,hip[1]-14,8,3);
    leg(ph,'#2e2e3c',0);
    c.fillStyle='#e0a37a';c.beginPath();c.arc(sh[0]+5,sh[1]-12,8.5,0,7);c.fill();
    c.fillStyle='#b3101f';c.beginPath();c.arc(sh[0]+3,sh[1]-13,10,Math.PI*.75,Math.PI*2.05);c.lineTo(sh[0]-6,sh[1]-4);c.fill();
    c.fillStyle='#111';c.beginPath();c.arc(sh[0]+10,sh[1]-13,1.6,0,7);c.fill();
    arm(ph+Math.PI,'#e11d2e');c.restore()};
  return{w:W,h:H,
    reset(){cam=0;sp=330;t=0;bs=[];parts=[];dist=0;coins=0;dead=false;deadT=0;hold=false;holdT=0;flashT=0;P={y:320,vy:0,vx:0,ground:true,jumps:0,ph:0,land:0};while(bs.length<6)gen();P.y=bs[0].top},
    step(dt){t+=dt;flashT=Math.max(0,flashT-dt);
      if(!dead){sp=Math.min(720,330+t*7);cam+=sp*dt;const m=Math.floor(cam/10);while(dist<m){dist++;api.add(1)}}else{deadT+=dt;cam+=P.vx*dt*.3;if(deadT>1.3||P.y>H+150)return api.end(deadMsg)}
      while(lastB().x<cam+W+400)gen();bs=bs.filter(b=>b.x+b.w>cam-300);
      const wx=cam+PX,py=P.y;
      let g=G;if(hold&&holdT>0&&P.vy<0){g=G*.45;holdT-=dt}P.vy+=g*dt;P.y+=P.vy*dt;
      const b=under(wx);
      if(!dead&&b){if(P.vy>=0&&py<=b.top+2&&P.y>=b.top){P.y=b.top;if(!P.ground){dust(8,b.top);P.land=.15}P.vy=0;P.ground=true;P.jumps=0}
        else if(P.y>b.top+8&&wx+8>b.x&&wx-8<b.x+12&&!P.ground)die('You hit a wall!')}
      if(P.ground&&(!b||P.y<b.top-1))P.ground=false;
      if(!dead&&P.y>H+40)die('You fell!');
      if(!dead&&b)for(const q of b.crates)if(wx+12>q.x&&wx-12<q.x+q.w&&P.y>b.top-q.h+5)die('You tripped on a crate!');
      if(!dead)for(const bb of bs)for(const o of bb.coins)if(!o.got&&Math.abs(o.x-wx)<24&&Math.abs(o.y-(P.y-36))<36){o.got=1;coins++;api.add(10);flashT=.2;for(let i=0;i<8;i++)parts.push({x:o.x,y:o.y,vx:(Math.random()-.5)*240,vy:(Math.random()-.5)*240,t:0,life:.45,r:2.5,c:'rgba(255,210,90,'})}
      P.ph+=dt*(P.ground?sp/30:4);P.land=Math.max(0,P.land-dt);
      if(P.ground&&!dead&&Math.random()<dt*10)dust(1,P.y);
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt}parts=parts.filter(p=>p.t<p.life)},
    key(k,down){if(k=='Space'||k=='ArrowUp'||k=='KeyW'){if(down&&!hold)jump();hold=down}},
    ptr(type){if(type=='down'){jump();hold=true}if(type=='up')hold=false},
    draw(c){
      let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1e0a33');g.addColorStop(.45,'#7a1a4e');g.addColorStop(.75,'#e0533a');g.addColorStop(1,'#ffb25e');c.fillStyle=g;c.fillRect(0,0,W,H);
      const sg=c.createRadialGradient(560,250,20,560,250,230);sg.addColorStop(0,'rgba(255,230,160,.9)');sg.addColorStop(.25,'rgba(255,170,90,.45)');sg.addColorStop(1,'rgba(255,120,80,0)');c.fillStyle=sg;c.fillRect(300,0,520,H);
      c.fillStyle='#ffe7a8';c.beginPath();c.arc(560,250,62,0,7);c.fill();c.fillStyle='rgba(255,140,90,.55)';for(let i=0;i<5;i++)c.fillRect(490,262+i*12,140,3+i*1.3);
      for(const [img,k,y] of [[CLOUDS,.03,0],[FAR,.1,H-FAR.height-40],[MID,.25,H-MID.height-10]]){const o=(cam*k)%img.width;c.drawImage(img,-o,y);c.drawImage(img,img.width-o,y)}
      g=c.createLinearGradient(0,H-160,0,H);g.addColorStop(0,'rgba(255,140,90,0)');g.addColorStop(1,'rgba(255,140,90,.35)');c.fillStyle=g;c.fillRect(0,H-160,W,160);
      // buildings
      for(const b of bs){const x=b.x-cam;if(x>W+20||x+b.w<-20)continue;const [c0,c1]=BCOL[b.k];
        for(const pr of b.props){const px=pr.x-cam,y=b.top-8;c.fillStyle='#3a1a2a';
          if(pr.k==0){c.fillRect(px-2,y-46*pr.s,3,46*pr.s);c.fillRect(px-10,y-38*pr.s,20,2);c.fillStyle=Math.sin(t*4+px)>.3?'#ff3348':'#5a1a24';c.beginPath();c.arc(px,y-47*pr.s,2.5,0,7);c.fill()}
          else if(pr.k==1){const w=34*pr.s,h=26*pr.s;c.fillRect(px-w/2+3,y-h*.6,3,h*.6);c.fillRect(px+w/2-6,y-h*.6,3,h*.6);const tg=c.createLinearGradient(px-w/2,0,px+w/2,0);tg.addColorStop(0,'#4a2434');tg.addColorStop(.6,'#7a3a4a');tg.addColorStop(1,'#3a1a28');c.fillStyle=tg;c.beginPath();c.roundRect(px-w/2,y-h*1.7,w,h*1.1,3);c.fill();c.beginPath();c.moveTo(px-w/2-2,y-h*1.7);c.lineTo(px,y-h*2.2);c.lineTo(px+w/2+2,y-h*1.7);c.fill()}
          else{c.fillStyle='#4a2434';c.fillRect(px-12,y-14,24,14);c.fillStyle='#2a1018';for(let i=0;i<3;i++)c.fillRect(px-9+i*7,y-11,4,8)}}
        g=c.createLinearGradient(0,b.top,0,H);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.fillRect(x,b.top,b.w,H-b.top);
        c.save();c.beginPath();c.rect(x+10,b.top+18,b.w-20,H-b.top);c.clip();c.translate(x-((b.x)%48)+b.x%48,b.top+14);c.fillStyle=PAT(c,b.k);c.fillRect(-48,0,b.w+96,H);c.restore();
        g=c.createLinearGradient(x,0,x+40,0);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,b.top,40,H-b.top);
        g=c.createLinearGradient(x+b.w-30,0,x+b.w,0);g.addColorStop(0,'rgba(255,170,110,0)');g.addColorStop(1,'rgba(255,170,110,.25)');c.fillStyle=g;c.fillRect(x+b.w-30,b.top,30,H-b.top);
        c.fillStyle='#2a0c18';c.fillRect(x-4,b.top,b.w+8,10);c.fillStyle='rgba(255,200,160,.55)';c.fillRect(x-4,b.top,b.w+8,2);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,b.top+10,b.w,6);
        for(const q of b.crates){const qx=q.x-cam,qy=b.top-q.h;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(qx+q.w/2-6,b.top,q.w*.7,4,0,0,7);c.fill();
          const cg=c.createLinearGradient(qx,qy,qx+q.w,qy+q.h);cg.addColorStop(0,'#d99a52');cg.addColorStop(1,'#8a5426');c.fillStyle=cg;c.fillRect(qx,qy,q.w,q.h);
          c.strokeStyle='#5a3214';c.lineWidth=2.5;c.strokeRect(qx+1.5,qy+1.5,q.w-3,q.h-3);c.beginPath();c.moveTo(qx+3,qy+3);c.lineTo(qx+q.w-3,qy+q.h-3);c.stroke();
          c.fillStyle='rgba(255,230,190,.35)';c.fillRect(qx,qy,q.w,3);c.fillStyle='#e11d2e';c.fillRect(qx+q.w/2-5,qy+q.h/2-5,10,10)}}
      // coins
      for(const b of bs)for(const o of b.coins){if(o.got)continue;const x=o.x-cam;if(x<-20||x>W+20)continue;const s=Math.abs(Math.cos(t*4+o.x*.01));
        c.fillStyle='rgba(255,200,80,.25)';c.beginPath();c.arc(x,o.y,15,0,7);c.fill();const cg=c.createLinearGradient(0,o.y-10,0,o.y+10);cg.addColorStop(0,'#fff0a0');cg.addColorStop(1,'#d98a1a');c.fillStyle=cg;c.beginPath();c.ellipse(x,o.y,10*s+1.5,10,0,0,7);c.fill();
        c.fillStyle='rgba(150,80,10,.5)';c.beginPath();c.ellipse(x,o.y,5*s+.5,5.5,0,0,7);c.fill()}
      // runner shadow
      const b=under(cam+PX);if(b&&!dead){const h=b.top-P.y,k=Math.max(.2,1-h/220);c.fillStyle=`rgba(0,0,0,${.4*k})`;c.beginPath();c.ellipse(PX,b.top+1,18*k,4*k,0,0,7);c.fill()}
      for(const p of parts){c.fillStyle=p.c+(1-p.t/p.life)*.7+')';c.beginPath();c.arc(p.x-cam,p.y,p.r*(1+p.t*1.5),0,7);c.fill()}
      const sq=P.land>0?1-P.land*.8:1;c.save();c.translate(PX,P.y);c.scale(1/sq*(P.land>0?1:1),sq);runner(c,0,0,P.ph,!P.ground&&!dead,dead?Math.min(1.6,deadT*4):0);c.restore();
      if(sp>480&&!dead){c.strokeStyle=`rgba(255,230,210,${(sp-480)/600})`;c.lineWidth=2;for(let i=0;i<8;i++){const y=(i*67+t*40)%H,x=W-((t*1400+i*230)%(W+300));c.beginPath();c.moveTo(x,y);c.lineTo(x+90,y);c.stroke()}}
      if(flashT){c.fillStyle=`rgba(255,210,90,${flashT*.4})`;c.fillRect(0,0,W,H)}
      c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(12,12,190,58,12);c.fill();c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.textAlign='left';c.fillText(dist+' m',26,40);
      c.fillStyle='#ffc857';c.font='14px Outfit,sans-serif';c.fillText('● '+coins+' coins',26,60);
      if(t<3.5){c.textAlign='center';c.font='17px Outfit,sans-serif';c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(W/2-230,90,460,34,10);c.fill();c.fillStyle='#fff';c.fillText('Tap or Space to jump. Hold for higher. Tap again in the air to double jump',W/2,113)}
      if(dead){c.textAlign='center';c.font='34px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(deadMsg,W/2,H/2-20);c.fillStyle='#fff';c.fillText(deadMsg,W/2,H/2-20)}
      c.textAlign='left'}};
}

CRIMZO.add({id:'rooftop',name:'Rooftop Run',cat:'Action',isNew:true,make:rooftop,
  blurb:'Parkour across city rooftops at sunset. Leap the gaps, hop the crates and grab the coins as the speed keeps rising.',
  how:'Tap, click, Space or Up to jump. Hold it down to jump higher. Tap again in the air for a double jump. Don\'t fall between buildings, run into a wall or trip on a crate. Each metre is 1 point and each coin is 10.',score:'Score',
  art:()=>frame('rooftop',`<rect width="320" height="200" fill="#e0533a" opacity=".45"/><circle cx="230" cy="110" r="34" fill="#ffe7a8"/>
    <path d="M0 140 L0 90 L30 90 L30 70 L60 70 L60 100 L90 100 L90 60 L120 60 L120 110 L320 110 L320 140Z" fill="#5a1f4e" opacity=".8"/>
    <rect x="0" y="140" width="120" height="60" fill="#6b2a3a"/><rect x="-2" y="136" width="124" height="6" fill="#2a0c18"/><rect x="180" y="120" width="140" height="80" fill="#7a4a34"/><rect x="178" y="116" width="144" height="6" fill="#2a0c18"/>
    <g fill="#ffcf8a">${[[14,152],[44,152],[74,152],[14,176],[74,176],[196,132],[226,132],[286,132],[256,158],[196,158]].map(([x,y])=>`<rect x="${x}" y="${y}" width="16" height="16"/>`).join('')}</g>
    <rect x="270" y="98" width="20" height="18" fill="#b67a3e" stroke="#5a3214" stroke-width="2"/>
    <g transform="translate(150 80) rotate(10)" stroke-linecap="round"><path d="M0 0 L-6 22 L4 34 M0 0 L10 18 L22 20" stroke="#2e2e3c" stroke-width="6" fill="none"/><path d="M0 0 L4 -24" stroke="#e11d2e" stroke-width="12"/><circle cx="7" cy="-34" r="8" fill="#e0a37a"/><path d="M2 -24 L-22 -18" stroke="#ffc857" stroke-width="4"/></g>
    <circle cx="200" cy="60" r="6" fill="#ffc857"/><circle cx="220" cy="54" r="6" fill="#ffc857"/><circle cx="240" cy="58" r="6" fill="#ffc857"/>`,'#7a1a4e','#1e0a33')
});
