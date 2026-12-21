// Penalty Kings: pick your country and opponent, then a full penalty shootout in a packed stadium.
// You shoot (click where to aim) and you keep goal (click where to dive). Crowd chants with Web Audio.
function penalty(api){
  const W=800,H=450,GB=300,GT=185,GW=170;
  const TEAMS=[['ARG','Argentina','#75aadb','#ffffff'],['BRA','Brazil','#ffdf00','#009c3b'],['FRA','France','#1f3a93','#ffffff'],['ENG','England','#ffffff','#1f3a93'],
    ['ESP','Spain','#c60b1e','#ffc400'],['GER','Germany','#ffffff','#111111'],['POR','Portugal','#c8102e','#046a38'],['ITA','Italy','#0066cc','#ffffff'],
    ['NED','Netherlands','#ff7f00','#ffffff'],['BEL','Belgium','#e30613','#111111'],['PAK','Pakistan','#01411c','#ffffff'],['IND','India','#2e6bd1','#ff9933'],
    ['JPN','Japan','#1e2a78','#ffffff'],['MEX','Mexico','#006847','#ffffff'],['USA','USA','#ffffff','#1f3a93'],['MAR','Morocco','#c1272d','#006233'],
    ['NGA','Nigeria','#008751','#ffffff'],['TUR','Turkey','#e30a17','#ffffff']];
  const SKIN=['#f1c7a5','#e0ac69','#c68642','#8d5524','#5c3a21','#ffdbac'];
  let phase,me,opp,mx=W/2,my=H/2,kicks,turn,t,shot,dive,kdive,msg,msgT,crowd,crowdKey,aud,muted=false,celebrate=0,flashes=[],wave=0,ripple=0,clickDive=null,clock=0,ended;

  // ---------- flags ----------
  const flag=(c,code,x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    const hs=(cols)=>cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(x,y+h*i/cols.length,w,h/cols.length+1)}),vs=(cols)=>cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(x+w*i/cols.length,y,w/cols.length+1,h)});
    const circ=(cx,cy,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(cx,cy,r,0,7);c.fill()};
    const star=(cx,cy,r,col,stroke)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.4:r;c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}c.closePath();if(stroke){c.strokeStyle=col;c.lineWidth=Math.max(1,h*.05);c.stroke()}else{c.fillStyle=col;c.fill()}};
    const cres=(cx,cy,r,bg)=>{circ(cx,cy,r,'#fff');circ(cx+r*.28,cy,r*.82,bg)};
    switch(code){
      case 'ARG':hs(['#75aadb','#fff','#75aadb']);circ(x+w/2,y+h/2,h*.11,'#f6b40e');break;
      case 'BRA':c.fillStyle='#009c3b';c.fillRect(x,y,w,h);c.fillStyle='#ffdf00';c.beginPath();c.moveTo(x+w*.08,y+h/2);c.lineTo(x+w/2,y+h*.1);c.lineTo(x+w*.92,y+h/2);c.lineTo(x+w/2,y+h*.9);c.fill();circ(x+w/2,y+h/2,h*.22,'#002776');break;
      case 'FRA':vs(['#0055a4','#fff','#ef4135']);break;
      case 'ENG':c.fillStyle='#fff';c.fillRect(x,y,w,h);c.fillStyle='#ce1124';c.fillRect(x+w*.43,y,w*.14,h);c.fillRect(x,y+h*.4,w,h*.2);break;
      case 'ESP':hs(['#c60b1e','#ffc400','#ffc400','#c60b1e']);break;
      case 'GER':hs(['#000','#dd0000','#ffce00']);break;
      case 'POR':c.fillStyle='#046a38';c.fillRect(x,y,w*.4,h);c.fillStyle='#da291c';c.fillRect(x+w*.4,y,w*.6,h);circ(x+w*.4,y+h/2,h*.18,'#ffe900');circ(x+w*.4,y+h/2,h*.1,'#da291c');break;
      case 'ITA':vs(['#009246','#fff','#ce2b37']);break;
      case 'NED':hs(['#ae1c28','#fff','#21468b']);break;
      case 'BEL':vs(['#000','#fdda24','#ef3340']);break;
      case 'PAK':c.fillStyle='#fff';c.fillRect(x,y,w*.25,h);c.fillStyle='#01411c';c.fillRect(x+w*.25,y,w*.75,h);cres(x+w*.6,y+h/2,h*.28,'#01411c');star(x+w*.72,y+h*.38,h*.1,'#fff');break;
      case 'IND':hs(['#ff9933','#fff','#138808']);c.strokeStyle='#000080';c.lineWidth=Math.max(1,h*.04);c.beginPath();c.arc(x+w/2,y+h/2,h*.12,0,7);c.stroke();break;
      case 'JPN':c.fillStyle='#fff';c.fillRect(x,y,w,h);circ(x+w/2,y+h/2,h*.3,'#bc002d');break;
      case 'MEX':vs(['#006847','#fff','#ce1126']);circ(x+w/2,y+h/2,h*.12,'#8c5a2b');break;
      case 'USA':for(let i=0;i<13;i++){c.fillStyle=i%2?'#fff':'#b22234';c.fillRect(x,y+h*i/13,w,h/13+1)}c.fillStyle='#3c3b6e';c.fillRect(x,y,w*.42,h*.54);c.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<5;j++)c.fillRect(x+w*.04+j*w*.075,y+h*.07+i*h*.12,Math.max(1,w*.025),Math.max(1,w*.025));break;
      case 'MAR':c.fillStyle='#c1272d';c.fillRect(x,y,w,h);star(x+w/2,y+h/2,h*.28,'#006233',true);break;
      case 'NGA':vs(['#008751','#fff','#008751']);break;
      case 'TUR':c.fillStyle='#e30a17';c.fillRect(x,y,w,h);cres(x+w*.4,y+h/2,h*.26,'#e30a17');star(x+w*.6,y+h/2,h*.11,'#fff');break}
    c.restore()};

  // ---------- crowd (pre-drawn in two frames, animated in slices) ----------
  const makeCrowd=()=>{const frames=[0,1].map(f=>{const cv=document.createElement('canvas');cv.width=W;cv.height=232;const c=cv.getContext('2d');
      const g=c.createLinearGradient(0,0,0,232);g.addColorStop(0,'#0a0406');g.addColorStop(1,'#1a0a0e');c.fillStyle=g;c.fillRect(0,0,W,232);
      let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
      for(let row=0;row<24;row++){const y=14+row*9,dark=.45+row/24*.55;c.fillStyle=`rgba(40,14,20,${dark})`;c.fillRect(0,y+4,W,4);
        if(row%8==7){c.fillStyle='#3a0d16';c.fillRect(0,y+6,W,3)}
        for(let x=(row%2)*3;x<W;x+=6.5){const r=R();const shirt=r<.5?me[2]:r<.75?opp[2]:r<.83?me[3]:['#e11d2e','#f7ecee','#222','#ffc857','#3a6ad4'][Math.floor(R()*5)];
          const jx=x+R()*2,up=f&&R()<.8;c.globalAlpha=dark;c.fillStyle=shirt;c.fillRect(jx-2.4,y-1,4.8,6);c.fillStyle=SKIN[Math.floor(R()*6)];c.beginPath();c.arc(jx,y-3,2.2,0,7);c.fill();
          if(up){c.fillStyle=shirt;c.fillRect(jx-3.4,y-8,1.3,6);c.fillRect(jx+2.1,y-8,1.3,6)}
          c.globalAlpha=1}}
      for(let k=0;k<9;k++){const fx=40+k*90+R()*30,fy=40+R()*140,team=k%3?me:opp;if(f)flag(c,team[0],fx,fy-6,30,20);else flag(c,team[0],fx,fy,30,20)}
      c.fillStyle='rgba(225,29,46,.85)';c.fillRect(120,214,200,14);c.fillRect(480,214,200,14);c.fillStyle='#fff';c.font='10px "Russo One",sans-serif';c.textAlign='center';c.fillText('COME ON '+me[1].toUpperCase()+'!',220,225);c.fillText('CRIMZO STADIUM',580,225);
      return cv});return frames};
  const drawCrowd=(c,y,h)=>{const n=25,sw=W/n;for(let i=0;i<n;i++){const f=celebrate>0||Math.sin(wave*5+i*.55)>.55?1:0,bob=celebrate>0?Math.sin(clock*18+i)*2:0;c.drawImage(crowd[f],i*sw,0,sw+1,232,i*sw,y+bob,sw+1,h)}
    for(const f of flashes){c.fillStyle=`rgba(255,255,255,${f.t*3})`;c.beginPath();c.arc(f.x,y+f.y*h/232,1.6+f.t*4,0,7);c.fill()}
    for(const lx of[60,W-60]){const g=c.createRadialGradient(lx,y+6,2,lx,y+6,140);g.addColorStop(0,'rgba(255,250,235,.6)');g.addColorStop(1,'rgba(255,250,235,0)');c.fillStyle=g;c.fillRect(lx-140,y-60,280,200)}};
  const boards=(c,y,h)=>{c.fillStyle='#0b0406';c.fillRect(0,y,W,h);const txt='CRIMZO  •  PENALTY KINGS  •  ',o=(clock*60)%300;c.save();c.beginPath();c.rect(0,y,W,h);c.clip();
    c.fillStyle=celebrate>0&&Math.sin(clock*20)>0?'#ffc857':'#e11d2e';c.font=`${h*.62}px "Russo One",sans-serif`;for(let x=-o;x<W;x+=300)c.fillText(txt,x,y+h*.74);c.restore()};

  // ---------- people ----------
  // realistic footballers: tapered, shaded limbs with knees and elbows, proper proportions and faces
  const HAIR=['#2a1a10','#3a2414','#1b120c','#0d0a08','#0b0806','#6a4422'];
  const hex6=c=>c.length==4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
  const shade=(c0,f)=>{const n=parseInt(hex6(c0).slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f>0){r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}else{r*=1+f;g*=1+f;b*=1+f}return`rgb(${r|0},${g|0},${b|0})`};
  const limb=(c,x1,y1,x2,y2,w1,w2,col,caps=1)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||.001;let nx=-dy/l,ny=dx/l;if(nx>0){nx=-nx;ny=-ny}
    const g=c.createLinearGradient(x1+nx*w1,y1+ny*w1,x1-nx*w1,y1-ny*w1);g.addColorStop(0,shade(col,.2));g.addColorStop(.5,col);g.addColorStop(1,shade(col,-.4));c.fillStyle=g;
    c.beginPath();c.moveTo(x1+nx*w1,y1+ny*w1);c.lineTo(x2+nx*w2,y2+ny*w2);c.lineTo(x2-nx*w2,y2-ny*w2);c.lineTo(x1-nx*w1,y1-ny*w1);c.closePath();if(caps==1){c.moveTo(x2+w2,y2);c.arc(x2,y2,w2,0,7)}if(caps){c.moveTo(x1+w1,y1);c.arc(x1,y1,w1,0,7)}c.fill()};
  let offC=null;
  const person=(c,x,y,h,shirt,trim,view,o={})=>{
    if(o.alpha!=null&&o.alpha<1){const cv=c.canvas;if(!offC||offC.width!=cv.width||offC.height!=cv.height){offC=document.createElement('canvas');offC.width=cv.width;offC.height=cv.height}
      const oc=offC.getContext('2d');oc.setTransform(1,0,0,1,0,0);oc.clearRect(0,0,offC.width,offC.height);oc.setTransform(c.getTransform());person(oc,x,y,h,shirt,trim,view,{...o,alpha:1});
      c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.alpha;c.drawImage(offC,0,0);c.restore();return}
    const s=h/100,front=view=='front',run=o.run||0,kick=o.kick||0,arms=o.arms||0,keeper=!!o.gloves,si=o.skin??2,skin=SKIN[si],hair=HAIR[si%HAIR.length],sock=o.sock||shirt,shorts=o.shorts||'#111',boot=o.boot||'#151515';
    c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,0,24*s,5*s,0,0,7);c.fill();c.rotate(o.lean||0);c.scale(s,s);
    // legs in 3D (a = thigh swing, k = knee bend), seen from the front or the back
    const legPose=side=>{let a=0,k=.06,sp=1.5;
      if(run){const ph=run+(side>0?Math.PI:0);a=Math.sin(ph)*.65;k=.2+Math.max(0,Math.cos(ph))*1.25}
      if(keeper&&!run&&!kick){if(arms){a=.1;k=.15;sp=5}else{a=.35;k=.75;sp=5}}
      if(kick){if(side>0){a=-.7+kick*2.1;k=Math.max(.05,1.4-kick*1.8)}else{a=-.2;k=.35}}
      const hx=side*6.5,hy=-50,kx=hx+side*sp*.5,ky=hy+24*Math.cos(a),kz=24*Math.sin(a),ax=hx+side*sp,ay=ky+23*Math.cos(a-k),az=kz+23*Math.sin(a-k);return{side,hx,hy,kx,ky,kz,ax,ay,az,sh:a-k}};
    const legs=[legPose(-1),legPose(1)],low=Math.max(legs[0].ay,legs[1].ay);c.translate(0,-3-low+(run?-Math.abs(Math.sin(run))*2:0));
    const depth=l=>(front?1:-1)*l.az;legs.sort((p,q)=>depth(p)-depth(q));
    const drawLeg=l=>{limb(c,l.hx,l.hy,l.kx,l.ky,6.4,4.3,skin);
      const t=.2,sx=l.kx+(l.ax-l.kx)*t,sy=l.ky+(l.ay-l.ky)*t;limb(c,l.kx,l.ky,sx,sy,4.3,4.4,skin);limb(c,sx,sy,l.ax,l.ay,4.7,3.1,sock,0);
      const bx=sx+(l.ax-sx)*.12,by=sy+(l.ay-sy)*.12;limb(c,sx,sy,bx,by,4.75,4.6,trim,0);
      const sole=!front&&l.sh<-.7;
      if(sole){c.fillStyle='#222';c.beginPath();c.ellipse(l.ax,l.ay+3,4.2,6.2,0,0,7);c.fill();c.fillStyle='#bbb';for(const [dx,dy] of [[-1.8,0],[1.8,0],[-1.8,4],[1.8,4],[0,7]]){c.beginPath();c.arc(l.ax+dx,l.ay+dy,.8,0,7);c.fill()}}
      else{const g=c.createLinearGradient(l.ax-4,0,l.ax+4,0);g.addColorStop(0,shade(boot,.35));g.addColorStop(1,shade(boot,-.3));c.fillStyle=g;c.beginPath();c.ellipse(l.ax+l.side*.6,l.ay+1.8,4.3,front?3.4:3,0,0,7);c.fill();
        c.fillStyle=shade(boot,.6);c.fillRect(l.ax-3.6+l.side*.6,l.ay+1.2,7.2,.7);c.fillStyle='#111';c.fillRect(l.ax-4+l.side*.6,l.ay+3.8,8,1.1)}};
    legs.forEach(drawLeg);
    // shorts
    let g=c.createLinearGradient(-14,0,14,0);g.addColorStop(0,shade(shorts,.18));g.addColorStop(.6,shorts);g.addColorStop(1,shade(shorts,-.35));c.fillStyle=g;
    c.beginPath();c.moveTo(-13,-58);c.lineTo(13,-58);c.quadraticCurveTo(15.5,-48,15,-39.5);c.lineTo(1.5,-38.5);c.lineTo(0,-44);c.lineTo(-1.5,-38.5);c.lineTo(-15,-39.5);c.quadraticCurveTo(-15.5,-48,-13,-58);c.fill();
    c.strokeStyle=shade(shorts,-.45);c.lineWidth=.5;c.beginPath();c.moveTo(-6,-46);c.quadraticCurveTo(-4,-42,-6.5,-40);c.moveTo(6,-46);c.quadraticCurveTo(4,-42,6.5,-40);c.stroke();
    c.fillStyle=trim;c.fillRect(-15.2,-50,1.2,10);c.fillRect(14,-50,1.2,10);
    // arms (b = sideways angle, f = swing towards the camera, e = elbow bend)
    const armPose=side=>{let b=.12,f=0,e=.2;
      if(run){const ph=run+(side>0?0:Math.PI);f=Math.sin(ph)*.75;e=1.3;b=.18}
      if(keeper){if(arms){b=2.55;f=.15;e=.12}else{b=.75;f=.55;e=.9}}
      if(kick)f=side>0?-.6+kick*.4:.8-kick*.3,b=side>0?.9:.6,e=.5;
      const sx=side*14.2,sy=-79.2,ux=Math.sin(b)*Math.cos(f),uy=Math.cos(b)*Math.cos(f),ex=sx+side*ux*15.5,ey=sy+uy*15.5,fx=Math.sin(b)*Math.cos(f+e),fy=Math.cos(b)*Math.cos(f+e),hx=ex+side*fx*15,hy=ey+fy*15;
      return{side,sx,sy,ex,ey,hx,hy,z:(front?1:-1)*Math.sin(f)}};
    const armsP=[armPose(-1),armPose(1)];
    const drawArm=a=>{const sl=keeper?1:.5,mx=a.sx+(a.ex-a.sx)*sl,my=a.sy+(a.ey-a.sy)*sl;limb(c,a.sx,a.sy,a.ex,a.ey,4.3,3.4,keeper?shirt:skin);limb(c,a.ex,a.ey,a.hx,a.hy,3.4,2.5,keeper?shirt:skin);
      if(!keeper){limb(c,a.sx,a.sy,mx,my,4.5,4.3,shirt,2);limb(c,mx+(a.sx-mx)*.15,my+(a.sy-my)*.15,mx,my,4.45,4.4,trim,0)}else{limb(c,a.ex+(a.hx-a.ex)*.85,a.ey+(a.hy-a.ey)*.85,a.hx,a.hy,2.7,2.6,trim,0)}
      if(o.gloves){c.save();c.translate(a.hx,a.hy);c.rotate(Math.atan2(a.hy-a.ey,a.hx-a.ex)-Math.PI/2);const gg=c.createLinearGradient(-5,0,5,0);gg.addColorStop(0,'#fff');gg.addColorStop(1,'#c9ccd2');c.fillStyle=gg;c.beginPath();c.roundRect(-4.6,-1,9.2,9.5,3.5);c.fill();
        c.fillStyle='#e11d2e';c.fillRect(-4.6,-1.4,9.2,2.2);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=.5;c.beginPath();for(const fx of [-2,0,2]){c.moveTo(fx,4.5);c.lineTo(fx,8.4)}c.stroke();c.restore()}
      else{c.fillStyle=skin;c.beginPath();c.ellipse(a.hx,a.hy+1,2.5,3.1,0,0,7);c.fill()}};
    armsP.filter(a=>a.z<-.2).forEach(drawArm);
    // torso
    g=c.createLinearGradient(-17,0,17,0);g.addColorStop(0,shade(shirt,.22));g.addColorStop(.45,shirt);g.addColorStop(1,shade(shirt,-.4));c.fillStyle=g;
    c.beginPath();c.moveTo(-13,-55);c.bezierCurveTo(-14,-65,-15.5,-73,-17,-79.5);c.quadraticCurveTo(-16,-84.5,-6.5,-85.5);c.lineTo(6.5,-85.5);c.quadraticCurveTo(16,-84.5,17,-79.5);c.bezierCurveTo(15.5,-73,14,-65,13,-55);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(-13,-55);c.lineTo(13,-55);c.lineTo(13.3,-59);c.lineTo(-13.3,-59);c.fill();
    c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=.7;c.beginPath();c.moveTo(-9,-62);c.quadraticCurveTo(-3,-66,1,-61);c.moveTo(4,-70);c.quadraticCurveTo(8,-73,11,-68);c.stroke();
    c.fillStyle=trim;c.beginPath();if(front){c.moveTo(-5.5,-85.5);c.lineTo(0,-80.5);c.lineTo(5.5,-85.5);c.lineTo(3.6,-85.5);c.lineTo(0,-82.5);c.lineTo(-3.6,-85.5)}else{c.ellipse(0,-85.3,6,1.6,0,0,7)}c.fill();
    if(!front){c.font='17px "Russo One",sans-serif';c.textAlign='center';c.lineWidth=1.4;c.strokeStyle=shade(trim,-.5);c.strokeText(o.num||'10',0,-62);c.fillStyle=trim;c.fillText(o.num||'10',0,-62)}
    else{c.fillStyle=trim;c.beginPath();c.moveTo(5,-76);c.lineTo(10,-76);c.lineTo(10,-72);c.quadraticCurveTo(7.5,-69,5,-72);c.fill();c.font='5px "Russo One",sans-serif';c.textAlign='center';c.fillText(o.num||'10',-6,-72)}
    armsP.filter(a=>a.z>=-.2).forEach(drawArm);
    // neck and head
    limb(c,0,-84,0,-89.5,3.6,3.4,skin);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,-86,3.4,1.2,0,0,7);c.fill();
    const hg=c.createRadialGradient(-2,-96,1,0,-94,9);hg.addColorStop(0,shade(skin,.18));hg.addColorStop(.7,skin);hg.addColorStop(1,shade(skin,-.3));c.fillStyle=hg;
    c.beginPath();c.moveTo(-5.6,-95);c.bezierCurveTo(-5.8,-102,5.8,-102,5.6,-95);c.bezierCurveTo(5.4,-90.5,3.2,-87.6,0,-87.4);c.bezierCurveTo(-3.2,-87.6,-5.4,-90.5,-5.6,-95);c.fill();
    c.fillStyle=shade(skin,-.15);c.beginPath();c.ellipse(-5.7,-94,1.1,1.9,0,0,7);c.ellipse(5.7,-94,1.1,1.9,0,0,7);c.fill();
    c.fillStyle=hair;
    if(front){c.beginPath();c.moveTo(-5.9,-95.5);c.bezierCurveTo(-6.6,-103.5,6.6,-103.5,5.9,-95.5);c.quadraticCurveTo(4.5,-99,0,-98.6);c.quadraticCurveTo(-4.5,-99,-5.9,-95.5);c.fill();
      c.strokeStyle=hair;c.lineWidth=.75;c.beginPath();c.moveTo(-4,-96.2);c.quadraticCurveTo(-2.6,-96.9,-1.1,-96.3);c.moveTo(4,-96.2);c.quadraticCurveTo(2.6,-96.9,1.1,-96.3);c.stroke();
      c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(-2.5,-94.7,1.2,.6,0,0,7);c.ellipse(2.5,-94.7,1.2,.6,0,0,7);c.fill();c.fillStyle='#2a1a10';c.beginPath();c.arc(-2.4,-94.7,.5,0,7);c.arc(2.4,-94.7,.5,0,7);c.fill();
      c.strokeStyle=shade(skin,-.35);c.lineWidth=.55;c.beginPath();c.moveTo(.2,-94.3);c.lineTo(.7,-91.6);c.lineTo(-.6,-91.3);c.stroke();
      c.strokeStyle=shade(skin,-.45);c.lineWidth=.7;c.beginPath();c.moveTo(-1.9,-89.6);c.quadraticCurveTo(0,-89.1,1.9,-89.6);c.stroke();
      if(si%2){c.fillStyle='rgba(20,12,8,.22)';c.beginPath();c.moveTo(-5.2,-93);c.bezierCurveTo(-5,-89,-2.5,-87.4,0,-87.4);c.bezierCurveTo(2.5,-87.4,5,-89,5.2,-93);c.quadraticCurveTo(2.5,-90,0,-90.5);c.quadraticCurveTo(-2.5,-90,-5.2,-93);c.fill()}}
    else{c.beginPath();c.moveTo(-6,-94);c.bezierCurveTo(-6.6,-103.5,6.6,-103.5,6,-94);c.quadraticCurveTo(5.4,-90.4,3,-89.6);c.quadraticCurveTo(0,-89,-3,-89.6);c.quadraticCurveTo(-5.4,-90.4,-6,-94);c.fill();
      c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.ellipse(-2,-99,2.5,1.4,-.4,0,7);c.fill()}
    c.restore()};

  // ---------- audio ----------
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.9;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.5}
    const wb=A.createBuffer(1,A.sampleRate*.5,A.sampleRate),wd=wb.getChannelData(0);for(let i=0;i<wd.length;i++)wd[i]=Math.random()*2-1;
    const noise=(buf,loop)=>{const s=A.createBufferSource();s.buffer=buf;s.loop=loop;return s};
    const base=noise(nb,true),bf=A.createBiquadFilter(),bg=A.createGain();bf.type='bandpass';bf.frequency.value=500;bf.Q.value=.5;bg.gain.value=.55;base.connect(bf).connect(bg).connect(M);base.start();
    const env=(g,t0,a,peak,dec)=>{g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(.001,t0+a+dec)};
    const drum=t0=>{const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(110,t0);o.frequency.exponentialRampToValueAtTime(45,t0+.2);env(g,t0,.005,.5,.3);o.connect(g).connect(M);o.start(t0);o.stop(t0+.4)};
    const clap=t0=>{const s=noise(wb,false),f=A.createBiquadFilter(),g=A.createGain();f.type='bandpass';f.frequency.value=1600;f.Q.value=.8;env(g,t0,.004,.35,.12);s.connect(f).connect(g).connect(M);s.start(t0);s.stop(t0+.2)};
    const sing=(t0,midi,dur)=>{const f=440*2**((midi-69)/12),g=A.createGain(),f1=A.createBiquadFilter(),f2=A.createBiquadFilter(),mixG=A.createGain();f1.type=f2.type='bandpass';f1.frequency.value=750;f2.frequency.value=1150;f1.Q.value=f2.Q.value=3;
      g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.06,t0+.06);g.gain.setValueAtTime(.06,t0+dur*.8);g.gain.linearRampToValueAtTime(0,t0+dur);
      for(let k=0;k<6;k++){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f*(1+(k-2.5)*.006)*(k%3?1:.5);o.connect(g);o.start(t0);o.stop(t0+dur+.05)}
      g.connect(f1).connect(mixG);g.connect(f2).connect(mixG);mixG.connect(M)};
    // a stadium chant: drum beat, claps and a sung "oh-oh-oh" melody, scheduled a little ahead
    const BEAT=.46,MEL=[[64,1],[64,1],[67,1],[64,.5],[62,.5],[60,2],[62,1],[64,1],[60,2]];let next=A.currentTime+.3,step=0;
    const timer=setInterval(()=>{while(next<A.currentTime+.6){const bar=step%16;
        if([0,2,4,5,6,8,10,12,13,14].includes(bar))drum(next);if([1,3,7,9,11,15].includes(bar))clap(next);
        if(step%32==0){let tt=next;for(const [m,b] of MEL){sing(tt,m,b*BEAT*.95);tt+=b*BEAT}}
        next+=BEAT/2;step++}},120);
    const swell=(freq,peak,dur,down)=>{const s=noise(nb,true),f=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(freq,t0);if(down)f.frequency.exponentialRampToValueAtTime(freq*.4,t0+dur);
      g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(peak,t0+.25);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.1)};
    return{A,M,roar:()=>swell(900,2.2,3.5),groan:()=>swell(700,1.2,2.2,true),
      whistle:(n=1)=>{for(let i=0;i<n;i++){const t0=A.currentTime+i*.35,o=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),g=A.createGain();o.frequency.value=3000;l.frequency.value=28;lg.gain.value=180;l.connect(lg).connect(o.frequency);env(g,t0,.01,.12,.3);o.connect(g).connect(M);o.start(t0);l.start(t0);o.stop(t0+.35);l.stop(t0+.35)}},
      thump:()=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime;o.frequency.setValueAtTime(160,t0);o.frequency.exponentialRampToValueAtTime(60,t0+.1);env(g,t0,.003,.6,.12);o.connect(g).connect(M);o.start(t0);o.stop(t0+.2)},
      stop(){clearInterval(timer);A.close().catch(()=>{})}}}catch(e){return null}};
  const setMute=m=>{muted=m;store.set('mute',m);if(aud)aud.M.gain.value=m?0:.9};
  muted=store.get('mute',false);

  // ---------- match logic ----------
  const goals=a=>a.filter(Boolean).length;
  const decided=()=>{const a=goals(kicks.me),b=goals(kicks.opp),na=kicks.me.length,nb=kicks.opp.length;
    if(na<=5&&nb<=5){if(a+(5-na)<b||b+(5-nb)<a)return true;if(na==5&&nb==5)return a!=b;return false}return na==nb&&a!=b};
  const say=(m,col)=>{msg={m,col};msgT=1.9};
  const next=()=>{if(decided()){phase='final';t=0;const win=goals(kicks.me)>goals(kicks.opp);if(win){api.add(50);celebrate=6;aud?.roar()}else aud?.groan();aud?.whistle(3);say(win?'YOU WIN!':'YOU LOSE',win?'#ffc857':'#ff4757');msgT=4;return}
    phase=turn=='shoot'?'aim':'runup';t=0;clickDive=null;dive=null;
    if(phase=='runup'){const off=Math.random()<.1;shot={u:(Math.random()*1.7-.85)*(off?1.4:1),v:off&&Math.random()<.5?1.15:.08+Math.random()*.82}}};
  const outcome=(u,v,saved)=>{const au=Math.abs(u);if(au>1.06||v>1.06)return'miss';if(au>=1||v>=1)return'post';return saved?'saved':'goal'};
  const keeperGuess=(u,v)=>{const zones=[];for(const zu of[-.68,0,.68])for(const zv of[.25,.7])zones.push({u:zu,v:zv});
    if(Math.random()<.38){zones.sort((a,b)=>Math.hypot(a.u-u,a.v-v)-Math.hypot(b.u-u,b.v-v));return zones[0]}return zones[rnd(zones.length)]};
  const reach=(u,v)=>Math.abs(u)>.72&&v>.66?.24:.34;
  const pickAt=(x,y)=>{const cw=118,ch=58,c0=(W-6*cw)/2;const i=Math.floor((x-c0)/cw),j=Math.floor((y-132)/(ch+20));if(i<0||i>5||j<0||j>2||(x-c0)%cw>cw-12)return -1;return j*6+i};

  return {w:W,h:H,hover:true,
    reset(){phase='team';me=null;opp=null;kicks={me:[],opp:[]};turn='shoot';t=0;msg=null;msgT=0;celebrate=0;flashes=[];ended=false;
      if(aud){aud.stop();aud=null}},
    mount(){},
    ended(){},
    destroy(){aud?.stop();aud=null},
    step(dt){
      clock+=dt;wave+=dt;t+=dt;celebrate=Math.max(0,celebrate-dt);ripple=Math.max(0,ripple-dt);if(msgT>0)msgT-=dt;
      if(crowd&&Math.random()<dt*(celebrate?40:6))flashes.push({x:Math.random()*W,y:Math.random()*200,t:.18});for(const f of flashes)f.t-=dt;flashes=flashes.filter(f=>f.t>0);
      if(phase=='kick'&&t>=.38){phase='fly';t=0;kdive=keeperGuess(shot.u,shot.v);aud?.thump()}
      if(phase=='fly'&&t>=.6){const saved=Math.hypot(kdive.u-shot.u,(kdive.v-shot.v)*.75)<reach(shot.u,shot.v),o=outcome(shot.u,shot.v,saved);
        kicks.me.push(o=='goal');if(o=='goal'){api.add(10);ripple=1;celebrate=2.2;aud?.roar();say('GOAL!','#ffc857')}else{aud?.groan();say(o=='saved'?'SAVED!':o=='post'?'OFF THE POST!':'MISSED!','#ff4757')}
        phase='res';t=0}
      if(phase=='runup'&&t>=1.35){phase='kfly';t=0;aud?.thump()}
      if(phase=='kfly'&&t>=.55){const saved=dive&&Math.hypot(dive.u-shot.u,(dive.v-shot.v)*.75)<.36,o=outcome(shot.u,shot.v,saved);
        kicks.opp.push(o=='goal');if(o=='goal'){celebrate=0;aud?.groan();ripple=1;say(opp[1].toUpperCase()+' SCORES','#ff4757')}else{api.add(10);celebrate=2;aud?.roar();say(o=='saved'?'GREAT SAVE!':o=='post'?'OFF THE POST!':'MISSED!','#ffc857')}
        phase='res';t=0}
      if(phase=='res'&&t>=1.9){turn=turn=='shoot'?'keep':'shoot';next()}
      if(phase=='final'&&t>=3.6&&!ended){ended=true;api.end(goals(kicks.me)>goals(kicks.opp)?'Champions!':'Knocked out')}},
    key(k,down){if(down&&k=='KeyM')setMute(!muted)},
    ptr(type,x,y){mx=x;my=y;if(type!='down')return;
      if(x>W-50&&y<44){setMute(!muted);return}
      if(phase=='team'||phase=='opp'){const i=pickAt(x,y);if(i<0)return;if(phase=='team'){me=TEAMS[i];phase='opp'}else if(TEAMS[i]!=me){opp=TEAMS[i];crowd=makeCrowd();aud=makeAudio();if(aud)aud.M.gain.value=muted?0:.9;aud?.whistle(1);next()}return}
      if(phase=='aim'){const sw=[Math.sin(clock*2.1)*.06,Math.cos(clock*1.7)*.05];shot={u:(x-W/2)/GW+sw[0],v:(GB-y)/(GB-GT)+sw[1]};phase='kick';t=0;return}
      if((phase=='runup'||(phase=='kfly'&&t<.18))&&!dive){dive={u:clamp((x-W/2)/360,-1.1,1.1),v:clamp((440-y)/370,0,1.1),at:phase=='runup'?0:t}}},
    draw(c,dt){
      if(phase=='team'||phase=='opp'||!crowd){
        const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d0a0e');g.addColorStop(1,'#08030a');c.fillStyle=g;c.fillRect(0,0,W,H);
        c.fillStyle='#0f3d1c';c.beginPath();c.ellipse(W/2,H+120,W*.7,220,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=3;c.beginPath();c.ellipse(W/2,H+120,W*.3,120,0,0,7);c.stroke();
        c.textAlign='center';c.fillStyle='#fff';c.font='34px "Russo One",sans-serif';c.fillText(phase=='opp'?'Choose your opponent':'Choose your country',W/2,62);
        c.fillStyle='#bfa5aa';c.font='15px Outfit,sans-serif';c.fillText(phase=='opp'?'You are '+me[1]+'. Who do you want to play against?':'Click a flag to pick the team you play for',W/2,92);
        const cw=118,ch=58,c0=(W-6*cw)/2,hov=pickAt(mx,my);
        TEAMS.forEach((tm,i)=>{const x=c0+(i%6)*cw,y=132+Math.floor(i/6)*(ch+20),dis=phase=='opp'&&tm==me,h=i==hov&&!dis;
          c.fillStyle=h?'#e11d2e':'#1f0d12';c.beginPath();c.roundRect(x,y,cw-12,ch+12,10);c.fill();c.globalAlpha=dis?.3:1;flag(c,tm[0],x+14,y+8,cw-40,ch-22);
          c.fillStyle='#fff';c.font='13px Outfit,sans-serif';c.fillText(tm[1],x+(cw-12)/2,y+ch+4);c.globalAlpha=1});
        c.textAlign='left';return}
      const keeping=turn=='keep'&&phase!='final';
      if(!keeping){ // ---------- shooting view ----------
        const sky=c.createLinearGradient(0,0,0,240);sky.addColorStop(0,'#05020a');sky.addColorStop(1,'#140608');c.fillStyle=sky;c.fillRect(0,0,W,240);
        drawCrowd(c,0,232);boards(c,232,30);
        for(let i=0;i<9;i++){c.fillStyle=i%2?'#1d6b33':'#22793a';const y0=262+i*i*2.6,y1=262+(i+1)*(i+1)*2.6;c.fillRect(0,y0,W,y1-y0+1)}
        c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.beginPath();c.moveTo(0,GB);c.lineTo(W,GB);c.moveTo(150,GB);c.lineTo(110,340);c.lineTo(690,340);c.lineTo(650,GB);c.stroke();
        c.fillStyle='#fff';c.beginPath();c.ellipse(W/2,402,6,2.5,0,0,7);c.fill();
        // net
        const L=W/2-GW,R=W/2+GW;c.fillStyle='rgba(255,255,255,.06)';c.fillRect(L+8,GT+10,R-L-16,GB-GT-10);
        c.strokeStyle='rgba(235,235,235,.35)';c.lineWidth=1;const rp=ripple>0&&kicks.me.at(-1)?ripple:0;
        for(let x=L;x<=R;x+=10){c.beginPath();c.moveTo(x,GT);c.lineTo(x+(x-W/2)*.04+(rp?Math.sin(x*.2+clock*30)*rp*3:0),GB);c.stroke()}
        for(let y=GT;y<=GB;y+=9){c.beginPath();c.moveTo(L,y);c.lineTo(R,y+(rp?Math.sin(y*.3)*rp*3:0));c.stroke()}
        c.fillStyle='#f4f4f4';c.fillRect(L-6,GT-6,6,GB-GT+6);c.fillRect(R,GT-6,6,GB-GT+6);c.fillRect(L-6,GT-6,R-L+12,6);
        // keeper
        let kx=W/2,ky=GB,kl=0,ka=0;
        if((phase=='fly'||phase=='res')&&kdive){const p=clamp((phase=='fly'?t:.6)/.42,0,1),e=1-(1-p)**3;kx=W/2+kdive.u*GW*e;ky=GB-kdive.v*(GB-GT)*e*.8;kl=kdive.u*1.25*e;ka=1}
        person(c,kx,ky,108,opp[2]==='#ffdf00'?'#ff7a1a':'#f5e042','#111','front',{lean:kl,arms:ka||Math.sin(clock*3)>.7?1:0,gloves:'#fff',shorts:'#111',sock:'#f5e042',skin:3});
        // striker (you, seen from behind)
        const run=phase=='kick'?t/.38:phase=='fly'||phase=='res'?1:0;
        person(c,W/2-70+run*45,452+run*-12,178,me[2],me[3],'back',{run:run>0&&run<1?clock*16:0,kick:phase=='fly'?Math.min(1,t*5):0,shorts:me[3]=='#ffffff'?'#fff':me[3],num:'10',skin:2});
        // ball
        let bx=W/2,by=400,br=13;
        if(phase=='fly'||phase=='res'){const p=phase=='fly'?Math.min(1,t/.6):1,tx=W/2+shot.u*GW,ty=GB-shot.v*(GB-GT);let ex=tx,ey=ty;
          const o=phase=='res'?outcome(shot.u,shot.v,msg&&msg.m=='SAVED!'):null;
          if(o=='saved'){ex=tx+(tx-W/2)*.3;ey=ty+40}bx=W/2+(ex-W/2)*p;by=400+(ey-400)*p-Math.sin(p*Math.PI)*30;br=13-6.5*p}
        c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx,Math.min(by+br,402)+4,br,br*.35,0,0,7);c.fill();
        c.fillStyle='#fff';c.beginPath();c.arc(bx,by,br,0,7);c.fill();c.fillStyle='#222';const sp=clock*(phase=='fly'?20:0);for(let k=0;k<3;k++){const a=sp+k*2.1;c.beginPath();c.arc(bx+Math.cos(a)*br*.5,by+Math.sin(a)*br*.5,br*.25,0,7);c.fill()}
        // aim reticle
        if(phase=='aim'){const sw=[Math.sin(clock*2.1)*.06,Math.cos(clock*1.7)*.05],rx=mx+sw[0]*GW,ry=my-sw[1]*(GB-GT);
          c.strokeStyle='#ffc857';c.lineWidth=3;c.beginPath();c.arc(rx,ry,14,0,7);c.moveTo(rx-22,ry);c.lineTo(rx-8,ry);c.moveTo(rx+8,ry);c.lineTo(rx+22,ry);c.moveTo(rx,ry-22);c.lineTo(rx,ry-8);c.moveTo(rx,ry+8);c.lineTo(rx,ry+22);c.stroke();
          c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(W/2-150,H-46,300,32,10);c.fill();c.fillStyle='#fff';c.font='15px Outfit,sans-serif';c.textAlign='center';c.fillText('Click where you want to shoot',W/2,H-25);c.textAlign='left'}
      } else { // ---------- goalkeeper view ----------
        const sky=c.createLinearGradient(0,0,0,200);sky.addColorStop(0,'#05020a');sky.addColorStop(1,'#140608');c.fillStyle=sky;c.fillRect(0,0,W,200);
        drawCrowd(c,0,195);boards(c,195,24);
        for(let i=0;i<10;i++){c.fillStyle=i%2?'#1d6b33':'#22793a';const y0=219+i*i*2.4,y1=219+(i+1)*(i+1)*2.4;c.fillRect(0,y0,W,y1-y0+1)}
        c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();c.moveTo(220,262);c.lineTo(580,262);c.moveTo(0,440);c.lineTo(W,440);c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(W/2,300,4,1.6,0,0,7);c.fill();
        const rp=phase=='runup'?Math.min(1,t/1.35):1;
        person(c,W/2-70+rp*62,262+rp*40,70+rp*18,opp[2],opp[3],'front',{run:phase=='runup'?clock*15:0,kick:phase=='kfly'?Math.min(1,t*5):0,shorts:opp[3]=='#ffffff'?'#fff':opp[3],skin:4});
        let bx=W/2,by=300,br=6;
        if(phase=='kfly'||phase=='res'){const p=phase=='kfly'?Math.min(1,t/.55):1,tx=W/2+shot.u*360,ty=440-shot.v*370;let ex=tx,ey=ty;if(phase=='res'&&msg&&msg.m=='GREAT SAVE!'){ex=W/2+(tx-W/2)*1.3;ey=ty+60}
          bx=W/2+(ex-W/2)*p;by=300+(ey-300)*p-Math.sin(p*Math.PI)*40;br=6+22*p}
        // you, the keeper, seen from behind
        let kx=W/2,ky=446,kl=0,ka=0;if(dive&&(phase=='kfly'||phase=='res')){const p=clamp(((phase=='kfly'?t:.55)-dive.at)/.4,0,1),e=1-(1-p)**3;kx=W/2+dive.u*330*e;ky=446-dive.v*260*e;kl=dive.u*1.2*e;ka=1}
        const behind=br<20;if(behind){c.fillStyle='#fff';c.beginPath();c.arc(bx,by,br,0,7);c.fill()}
        person(c,kx,ky,215,me[2]==='#ffdf00'?'#ff7a1a':'#39ff88','#111','back',{lean:kl,arms:ka||1,gloves:'#fff',shorts:'#111',sock:'#39ff88',num:'1',skin:2,alpha:ka?1:.38});
        if(!behind){c.fillStyle='#fff';c.beginPath();c.arc(bx,by,br,0,7);c.fill();c.fillStyle='#222';for(let k=0;k<3;k++){const a=clock*20+k*2.1;c.beginPath();c.arc(bx+Math.cos(a)*br*.5,by+Math.sin(a)*br*.5,br*.25,0,7);c.fill()}}
        c.fillStyle='#f4f4f4';c.fillRect(18,60,16,H-60);c.fillRect(W-34,60,16,H-60);c.fillRect(18,52,W-36,14);
        c.strokeStyle='rgba(235,235,235,.25)';c.lineWidth=1;for(let x=34;x<W-34;x+=26){c.beginPath();c.moveTo(x,66);c.lineTo(x-(x-W/2)*.15,40);c.stroke()}
        if(phase=='runup'){c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(W/2-170,70,340,34,10);c.fill();c.fillStyle=dive?'#6cff9a':'#fff';c.font='16px Outfit,sans-serif';c.textAlign='center';c.fillText(dive?'Dive locked in!':'Click where you want to dive',W/2,93);c.textAlign='left';
          if(!dive){c.strokeStyle='rgba(255,200,87,.8)';c.lineWidth=2;c.beginPath();c.arc(mx,my,18,0,7);c.stroke()}}
      }
      // scoreboard
      c.fillStyle='rgba(8,3,4,.8)';c.beginPath();c.roundRect(W/2-190,8,380,52,12);c.fill();
      flag(c,me[0],W/2-180,16,34,22);flag(c,opp[0],W/2+146,16,34,22);
      c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.textAlign='center';c.fillText(goals(kicks.me)+' - '+goals(kicks.opp),W/2,40);
      c.font='11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(me[0],W/2-163,52);c.fillText(opp[0],W/2+163,52);
      const dots=(arr,x0,dir)=>{const n=Math.max(5,arr.length);for(let i=0;i<Math.min(n,7);i++){const v=arr[i];c.fillStyle=v===undefined?'#3a2a2e':v?'#2ad48a':'#ff4757';c.beginPath();c.arc(x0+dir*i*13,30,5,0,7);c.fill()}};
      dots(kicks.me,W/2-128,1);dots(kicks.opp,W/2+128,-1);
      if(msg&&msgT>0){const a=Math.min(1,msgT*2),sc=1+Math.max(0,msgT-1.6)*1.5;c.save();c.translate(W/2,H/2-20);c.scale(sc,sc);c.globalAlpha=a;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(-210,-42,420,64,16);c.fill();
        c.fillStyle=msg.col;c.font='46px "Russo One",sans-serif';c.fillText(msg.m,0,6);c.restore()}
      if(phase=='final'){c.fillStyle='#fff';c.font='16px Outfit,sans-serif';c.fillText(me[1]+' '+goals(kicks.me)+' - '+goals(kicks.opp)+' '+opp[1],W/2,H/2+30)}
      // sound button
      c.fillStyle='rgba(8,3,4,.7)';c.beginPath();c.roundRect(W-46,8,38,34,8);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(W-38,20);c.lineTo(W-32,20);c.lineTo(W-26,14);c.lineTo(W-26,36);c.lineTo(W-32,30);c.lineTo(W-38,30);c.fill();
      c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();if(muted){c.moveTo(W-22,19);c.lineTo(W-14,31);c.moveTo(W-14,19);c.lineTo(W-22,31)}else{c.arc(W-24,25,5,-1,1);c.moveTo(W-17,17);c.arc(W-24,25,10,-.8,.8)}c.stroke();
      c.textAlign='left'}
  };
}

CRIMZO.add({id:'penalty',name:'Penalty Kings',cat:'Sports',isNew:true,make:penalty,
  blurb:'A penalty shootout in a packed, chanting stadium. Pick your country and your rival, then shoot and save.',
  how:'Choose your country and opponent. When shooting, click where in the goal you want to aim (the aim wobbles a little). When in goal, click where to dive before the striker kicks. Best of 5, then sudden death. Sound on: the M key or the speaker button mutes.',score:'Score',
  art:()=>frame('penalty',
    `${Array.from({length:9},(_,r)=>Array.from({length:46},(_,i)=>`<circle cx="${i*7+(r%2)*3}" cy="${8+r*9}" r="2.2" fill="${['#75aadb','#e11d2e','#ffdf00','#f7ecee','#1f3a93'][(i*7+r*3)%5]}" opacity="${.4+r*.05}"/>`).join('')).join('')}
     <rect y="88" width="320" height="14" fill="#0b0406"/><text x="160" y="99" font-family="Russo One,Impact,sans-serif" font-size="10" fill="#e11d2e" text-anchor="middle">CRIMZO  •  PENALTY KINGS</text>
     <rect y="102" width="320" height="98" fill="#1d6b33"/><rect y="120" width="320" height="18" fill="#22793a"/><rect y="160" width="320" height="22" fill="#22793a"/>
     <rect x="90" y="62" width="140" height="56" fill="rgba(255,255,255,.08)"/>${Array.from({length:14},(_,i)=>`<path d="M${90+i*10} 62 V118" stroke="#ddd" stroke-opacity=".3"/>`).join('')}
     <path d="M88 118 V60 H232 V118" stroke="#f4f4f4" stroke-width="4" fill="none"/>
     <g transform="translate(150 116)"><rect x="-8" y="-30" width="16" height="18" rx="3" fill="#f5e042"/><circle cy="-35" r="5" fill="#8d5524"/><rect x="-14" y="-40" width="5" height="12" fill="#fff" transform="rotate(-30)"/><rect x="9" y="-40" width="5" height="12" fill="#fff" transform="rotate(30)"/><rect x="-6" y="-12" width="12" height="12" fill="#111"/></g>
     <circle cx="206" cy="78" r="7" fill="#fff"/><circle cx="204" cy="76" r="2" fill="#222"/><path d="M160 190 Q185 140 206 82" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 5" fill="none"/>
     <g transform="translate(130 200)"><rect x="-16" y="-62" width="32" height="34" rx="6" fill="#75aadb"/><rect x="-5" y="-62" width="10" height="34" fill="#fff"/><circle cy="-70" r="9" fill="#c68642"/><rect x="-13" y="-28" width="26" height="14" fill="#111"/></g>`, '#2a0a10','#080304')
});
