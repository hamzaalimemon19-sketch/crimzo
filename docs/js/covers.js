// Crimzo cover posters: one hand-drawn, cinematic illustration per game (drawn once, cached as an image).
(function(){
const W=1280,H=720,TAU=Math.PI*2;
let seed=1;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const rg=(c,x,y,r0,r,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const glow=(c,x,y,r,col,a=1)=>{c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=rg(c,x,y,0,r,[[0,col],[1,'rgba(0,0,0,0)']]);c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
const bokeh=(c,n,cols,y0,y1,r0,r1,a=.35)=>{c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=R()*W,y=y0+R()*(y1-y0),r=r0+R()*(r1-r0);c.globalAlpha=a*(.3+R()*.7);c.fillStyle=rg(c,x,y,0,r,[[0,cols[i%cols.length]],[.6,cols[i%cols.length]],[1,'rgba(0,0,0,0)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.restore()};
const stars=(c,n,y1)=>{for(let i=0;i<n;i++){c.globalAlpha=.3+R()*.7;c.fillStyle='#fff';const s=R()*1.8+.4;c.fillRect(R()*W,R()*y1,s,s)}c.globalAlpha=1};
const rays=(c,x,y,n,col,a=.12,spread=1)=>{c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const an=Math.PI/2+(R()-.5)*Math.PI*spread,w=.02+R()*.05;c.globalAlpha=a*(.4+R()*.6);c.fillStyle=lg(c,x,y,x+Math.cos(an)*1400,y+Math.sin(an)*1400,[[0,col],[1,'rgba(0,0,0,0)']]);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an-w)*1600,y+Math.sin(an-w)*1600);c.lineTo(x+Math.cos(an+w)*1600,y+Math.sin(an+w)*1600);c.fill()}c.restore()};
const finish=(c,tint='rgba(225,29,46,.18)')=>{
  c.fillStyle=rg(c,W*.62,H*.45,H*.35,W*.85,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.7)']]);c.fillRect(0,0,W,H);
  c.save();c.globalCompositeOperation='soft-light';c.fillStyle=tint;c.fillRect(0,0,W,H);c.restore();
  c.save();c.globalAlpha=.05;for(let i=0;i<5000;i++){c.fillStyle=R()<.5?'#000':'#fff';c.fillRect(R()*W,R()*H,1.5,1.5)}c.restore()};
const speed=(c,cx,cy,n,col,a=.35)=>{c.save();c.strokeStyle=col;c.lineCap='round';for(let i=0;i<n;i++){const an=R()*TAU,r0=260+R()*300,r1=r0+80+R()*260;c.globalAlpha=a*R();c.lineWidth=1+R()*3;c.beginPath();c.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0*.6);c.lineTo(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1*.6);c.stroke()}c.restore()};
const cloud=(c,x,y,s,top,bot,a=1)=>{c.save();c.globalAlpha=a;c.fillStyle=lg(c,0,y-s*.8,0,y+s*.4,[[0,top],[1,bot]]);c.beginPath();for(const [dx,dy,r] of [[-1.1,.1,.5],[-.55,-.25,.62],[0,-.45,.75],[.6,-.2,.6],[1.1,.12,.45],[0,.1,.7]])c.arc(x+dx*s,y+dy*s,r*s,0,TAU);c.fill();c.restore()};
const limb=(c,pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.stroke()};

const grade=c=>{const cv=c.canvas;
  if(typeof c.filter=='string'){const b=document.createElement('canvas');b.width=W/4;b.height=H/4;const bc=b.getContext('2d');bc.filter='blur(6px) brightness(1.1)';bc.drawImage(cv,0,0,W/4,H/4);if(bc.filter!='none'){c.save();c.globalCompositeOperation='screen';c.globalAlpha=.35;c.drawImage(b,0,0,W,H);c.restore()}}
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=lg(c,0,0,W*.5,H*.6,[[0,'rgba(255,120,90,.16)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,W,H);c.restore();
  c.save();c.strokeStyle='rgba(255,71,87,.35)';c.lineWidth=6;c.shadowColor='#ff2a3a';c.shadowBlur=30;c.strokeRect(-2,-2,W+4,H+4);c.restore()};
const P={
plane(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#120a2e'],[.38,'#5b1a4e'],[.62,'#e2504a'],[.75,'#ffb35c'],[1,'#3a1a26']]);c.fillRect(0,0,W,H);
  stars(c,90,H*.3);
  const sx=W*.7,sy=H*.68;glow(c,sx,sy,520,'rgba(255,170,90,.55)');c.fillStyle=rg(c,sx,sy,0,95,[[0,'#fff6d8'],[.7,'#ffd27a'],[1,'#ff9a4a']]);c.beginPath();c.arc(sx,sy,95,0,TAU);c.fill();
  for(let i=0;i<7;i++)cloud(c,R()*W,H*.42+R()*H*.2,40+R()*60,'rgba(255,170,150,.55)','rgba(120,40,80,.6)',.8);
  // ground + runway in perspective
  c.fillStyle=lg(c,0,H*.72,0,H,[[0,'#3b1c2a'],[1,'#0b0508']]);c.fillRect(0,H*.72,W,H);
  c.fillStyle='#1b1016';c.beginPath();c.moveTo(W*.66,H*.72);c.lineTo(W*.74,H*.72);c.lineTo(W*1.15,H);c.lineTo(W*.25,H);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.setLineDash([26,26]);c.beginPath();c.moveTo(W*.7,H*.72);c.lineTo(W*.7,H);c.stroke();c.setLineDash([]);
  for(let i=0;i<14;i++){const t=(i/14)**1.8,y=H*.72+t*H*.28;for(const sd of[-1,1]){const x=W*.7+sd*(W*.04+t*W*.45);glow(c,x,y,8+t*26,i%3?'rgba(255,230,170,.9)':'rgba(255,60,80,.9)')}}
  // city lights horizon
  for(let i=0;i<160;i++)glow(c,R()*W,H*.72+R()*14,2+R()*4,'rgba(255,200,140,.8)');
  // contrails
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=lg(c,0,0,W*.6,0,[[0,'rgba(255,255,255,0)'],[1,'rgba(255,240,230,.5)']]);c.lineWidth=7;c.lineCap='round';
  c.beginPath();c.moveTo(-40,H*.08);c.quadraticCurveTo(W*.3,H*.18,W*.44,H*.31);c.stroke();c.beginPath();c.moveTo(-40,H*.2);c.quadraticCurveTo(W*.28,H*.33,W*.42,H*.42);c.stroke();c.restore();
  // big airliner, banking toward the viewer
  c.save();c.translate(W*.6,H*.44);c.rotate(.07);c.scale(1.12,1.12);
  const rim='rgba(255,170,100,.9)';
  // far wing (behind the body) + far engine
  c.fillStyle=lg(c,0,-120,0,0,[[0,'#8d90a3'],[1,'#c9ccd8']]);c.beginPath();c.moveTo(10,-14);c.lineTo(-70,-118);c.lineTo(-52,-124);c.lineTo(70,-18);c.fill();
  c.fillStyle='#9a9db0';c.beginPath();c.moveTo(-70,-118);c.lineTo(-78,-140);c.lineTo(-64,-124);c.fill();
  c.fillStyle=lg(c,0,-70,0,-40,[[0,'#b9bccb'],[1,'#5d6072']]);c.beginPath();c.roundRect(-28,-74,62,26,12);c.fill();c.fillStyle='#22242e';c.beginPath();c.ellipse(34,-61,5,12,0,0,TAU);c.fill();
  // tail
  c.fillStyle=lg(c,-300,-150,-200,0,[[0,'#ff4a5c'],[1,'#8a0a18']]);c.beginPath();c.moveTo(-220,-24);c.lineTo(-290,-150);c.quadraticCurveTo(-300,-160,-286,-160);c.lineTo(-256,-160);c.lineTo(-170,-30);c.fill();
  c.strokeStyle='#fff';c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(-246,-104,15,.9,5.4);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(-232,-104,3.5,0,TAU);c.fill();
  c.fillStyle='#b9bccb';c.beginPath();c.moveTo(-230,-8);c.lineTo(-300,-44);c.lineTo(-284,-48);c.lineTo(-190,-12);c.fill();
  // fuselage
  c.fillStyle=lg(c,0,-36,0,32,[[0,'#ffffff'],[.35,'#eef0f6'],[.7,'#b4b7c6'],[1,'#5c5f72']]);
  c.beginPath();c.moveTo(-262,-8);c.quadraticCurveTo(-266,-30,-210,-34);c.lineTo(170,-32);c.bezierCurveTo(232,-30,262,-16,276,0);c.bezierCurveTo(262,18,232,28,170,30);c.lineTo(-200,30);c.quadraticCurveTo(-258,22,-262,-8);c.fill();
  c.strokeStyle=rim;c.lineWidth=2.5;c.beginPath();c.moveTo(-200,30);c.lineTo(170,30);c.bezierCurveTo(232,28,262,18,276,0);c.stroke();
  c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-250,4);c.lineTo(200,4);c.quadraticCurveTo(240,6,262,12);c.lineTo(250,16);c.quadraticCurveTo(230,12,200,12);c.lineTo(-252,12);c.fill();
  c.fillStyle='#8a0a18';c.fillRect(-250,13,440,3);
  c.fillStyle='#1d2030';for(let i=0;i<22;i++){c.beginPath();c.roundRect(-176+i*16,-17,7,10,3.5);c.fill()}
  c.fillStyle='#d9dce6';c.fillRect(-188,-22,12,30);c.fillRect(176,-22,12,28);c.strokeStyle='#9a9db0';c.lineWidth=1;c.strokeRect(-188,-22,12,30);c.strokeRect(176,-22,12,28);
  c.fillStyle='#10131c';c.beginPath();c.moveTo(226,-20);c.quadraticCurveTo(250,-17,262,-6);c.lineTo(250,-4);c.lineTo(240,-10);c.lineTo(226,-10);c.fill();
  c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-20,-26,180,3,0,0,TAU);c.fill();
  c.fillStyle='#8a0a18';c.font='13px "Russo One",sans-serif';c.fillText('CRIMZO AIR',-40,-21);
  // near wing (in front), swept toward the viewer
  c.fillStyle=lg(c,0,10,-60,190,[[0,'#f2f3f8'],[.6,'#b0b3c3'],[1,'#6a6d80']]);c.beginPath();c.moveTo(-40,14);c.lineTo(-140,180);c.lineTo(-112,186);c.lineTo(60,18);c.fill();
  c.strokeStyle=rim;c.lineWidth=2;c.beginPath();c.moveTo(-140,180);c.lineTo(-112,186);c.lineTo(60,18);c.stroke();
  c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-140,180);c.lineTo(-150,214);c.lineTo(-128,186);c.fill();
  c.strokeStyle='rgba(60,60,80,.35)';c.lineWidth=1.5;c.beginPath();c.moveTo(-20,30);c.lineTo(-118,170);c.stroke();
  // near engine under the wing
  c.fillStyle='#8d90a3';c.fillRect(-40,58,26,16);
  c.fillStyle=lg(c,0,64,0,118,[[0,'#f0f1f6'],[.5,'#b6b9c8'],[1,'#4c4f60']]);c.beginPath();c.roundRect(-92,66,128,52,24);c.fill();
  c.fillStyle='#e11d2e';c.fillRect(-60,66,10,52);
  c.fillStyle=rg(c,34,92,2,26,[[0,'#3a3d4a'],[.7,'#15171e'],[1,'#c9ccd8']]);c.beginPath();c.ellipse(34,92,13,26,0,0,TAU);c.fill();
  c.strokeStyle='#5d6072';c.lineWidth=1.4;for(let i=0;i<8;i++){const an=i/8*TAU;c.beginPath();c.moveTo(34,92);c.lineTo(34+Math.cos(an)*9,92+Math.sin(an)*20);c.stroke()}
  c.strokeStyle=rim;c.lineWidth=2;c.beginPath();c.moveTo(-80,118);c.lineTo(20,118);c.stroke();
  // heat haze from the engines
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=lg(c,-92,0,-260,0,[[0,'rgba(255,200,160,.25)'],[1,'rgba(255,200,160,0)']]);c.beginPath();c.moveTo(-92,72);c.lineTo(-260,60);c.lineTo(-260,120);c.lineTo(-92,112);c.fill();c.restore();
  glow(c,-146,212,46,'rgba(80,255,140,.95)');glow(c,272,2,70,'rgba(255,255,255,.95)');glow(c,-78,-142,30,'rgba(255,60,60,.9)');glow(c,-60,26,26,'rgba(255,60,60,.8)');
  c.restore();
  rays(c,sx,sy,10,'rgba(255,200,140,1)',.08);finish(c,'rgba(255,120,80,.2)')},

rooftop(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#1a0820'],[.45,'#8a1d3a'],[.7,'#ff7a45'],[1,'#ffcf7a']]);c.fillRect(0,0,W,H);
  const sx=W*.62,sy=H*.62;glow(c,sx,sy,600,'rgba(255,150,80,.6)');c.fillStyle=rg(c,sx,sy,0,150,[[0,'#fff3cf'],[1,'#ffb057']]);c.beginPath();c.arc(sx,sy,150,0,TAU);c.fill();
  for(const [col,base,hmax,a] of [['#5a1d3a',H*.7,260,1],['#34102a',H*.78,330,1]]){c.fillStyle=col;let x=0;while(x<W){const bw=40+R()*90,bh=80+R()*hmax;c.fillRect(x,base-bh,bw,H);if(R()<.3)c.fillRect(x+bw*.4,base-bh-30,4,30);x+=bw+2}}
  // near rooftops with gap
  const roof=(x0,x1,y)=>{c.fillStyle=lg(c,0,y,0,H,[[0,'#1d0a14'],[1,'#07030a']]);c.fillRect(x0,y,x1-x0,H-y);c.fillStyle='#ff9a5c';c.globalAlpha=.6;c.fillRect(x0,y,x1-x0,3);c.globalAlpha=1;
    c.fillStyle='rgba(255,190,110,.75)';for(let wy=y+40;wy<H;wy+=46)for(let wx=x0+18;wx<x1-30;wx+=52)if(R()<.45)c.fillRect(wx,wy,22,28);
    c.fillStyle='#120610';c.fillRect(x0+30,y-40,46,40);c.fillRect(x1-120,y-22,70,22)};
  roof(-20,W*.43,H*.74);roof(W*.68,W+20,H*.8);
  // runner silhouette mid-leap
  c.save();c.translate(W*.56,H*.44);c.rotate(-.12);const k='#0a0308';
  limb(c,[[0,0],[-10,-70]],34,k);c.fillStyle=k;c.beginPath();c.arc(-14,-100,24,0,TAU);c.fill();
  limb(c,[[-8,-58],[40,-80],[78,-108]],15,k);limb(c,[[-8,-58],[-52,-40],[-86,-62]],15,k);
  limb(c,[[0,0],[54,4],[66,48]],19,k);limb(c,[[0,0],[-40,28],[-92,20]],19,k);
  c.strokeStyle='rgba(255,180,110,.9)';c.lineWidth=3;c.beginPath();c.arc(-14,-100,25,-2.6,-.9);c.stroke();
  c.restore();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,210,160,.45)';c.lineCap='round';for(let i=0;i<14;i++){c.lineWidth=1+R()*3;const y=H*.25+R()*H*.4;c.beginPath();c.moveTo(W*.2+R()*80,y);c.lineTo(W*.48-R()*40,y-20);c.stroke()}c.restore();
  for(let i=0;i<8;i++){const x=W*.62+i*40,y=H*.32-Math.sin(i*.5)*50;glow(c,x,y,30,'rgba(255,210,80,.8)');c.fillStyle=lg(c,0,y-14,0,y+14,[[0,'#fff0a8'],[1,'#e08a1a']]);c.beginPath();c.ellipse(x,y,9,14,0,0,TAU);c.fill()}
  rays(c,sx,sy,12,'rgba(255,200,150,1)',.08);finish(c,'rgba(255,90,60,.2)')},

hoops(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#07030a'],[.6,'#1d0610'],[1,'#3a0d18']]);c.fillRect(0,0,W,H);
  bokeh(c,220,['#ff3b50','#ffcf8a','#ffffff','#ff7a3c'],H*.3,H*.85,3,16,.45);
  for(let r=0;r<9;r++){const y=H*.42+r*34;for(let i=0;i<70;i++){const x=i*19+(r%2)*9;c.fillStyle=`rgba(${60+R()*90|0},${20+R()*30|0},${30+R()*30|0},.85)`;c.beginPath();c.arc(x,y,8,0,TAU);c.fill();c.fillRect(x-8,y+6,16,18)}}
  c.fillStyle=lg(c,0,H*.78,0,H,[[0,'#8a4b23'],[1,'#3d1d0d']]);c.fillRect(0,H*.8,W,H);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=4;c.beginPath();c.ellipse(W*.6,H*1.02,420,90,0,Math.PI,TAU);c.stroke();
  rays(c,W*.78,-40,6,'rgba(255,240,220,1)',.16,.35);
  // backboard + hoop
  const hx=W*.8,hy=H*.36;c.fillStyle='rgba(255,255,255,.14)';c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.roundRect(hx-20,hy-150,170,120,6);c.fill();c.stroke();c.strokeRect(hx+30,hy-100,70,52);
  c.fillStyle='#d9d9e0';c.fillRect(hx+120,hy-30,14,420);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(hx-60+i*15,hy);c.lineTo(hx-46+i*10,hy+90);c.stroke()}for(let j=1;j<4;j++){c.beginPath();c.moveTo(hx-60+j*4,hy+j*22);c.lineTo(hx+60-j*4,hy+j*22);c.stroke()}
  c.strokeStyle='#ff4a2a';c.lineWidth=9;c.beginPath();c.ellipse(hx,hy,62,14,0,0,TAU);c.stroke();glow(c,hx,hy,120,'rgba(255,90,40,.35)');
  // ball with motion trail
  for(let i=0;i<10;i++){const t=i/10,x=W*.42+t*(W*.34),y=H*.62-Math.sin(t*2.6)*H*.42;c.globalAlpha=t*.18;c.fillStyle='#ff8a3c';c.beginPath();c.arc(x,y,40,0,TAU);c.fill()}c.globalAlpha=1;
  const bx=W*.73,by=H*.2,br=62;glow(c,bx,by,180,'rgba(255,140,60,.5)');
  c.fillStyle=rg(c,bx-20,by-22,5,br,[[0,'#ffb067'],[.6,'#e8641e'],[1,'#8a2f08']]);c.beginPath();c.arc(bx,by,br,0,TAU);c.fill();
  c.strokeStyle='#2a1006';c.lineWidth=4;c.beginPath();c.arc(bx,by,br,0,TAU);c.stroke();c.beginPath();c.moveTo(bx-br,by);c.quadraticCurveTo(bx,by+18,bx+br,by);c.stroke();c.beginPath();c.moveTo(bx,by-br);c.quadraticCurveTo(bx-14,by,bx,by+br);c.stroke();
  c.beginPath();c.arc(bx-br*1.25,by,br*.9,-.9,.9);c.stroke();c.beginPath();c.arc(bx+br*1.25,by,br*.9,Math.PI-.9,Math.PI+.9);c.stroke();
  // confetti
  for(let i=0;i<90;i++){c.save();c.translate(R()*W,R()*H*.6);c.rotate(R()*6);c.fillStyle=['#ff3b50','#ffd166','#fff','#ff7a3c'][i%4];c.fillRect(-5,-2,10,5);c.restore()}
  finish(c,'rgba(255,60,60,.2)')},

ski(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#0b2a6b'],[.55,'#4d8fe0'],[1,'#cfe6ff']]);c.fillRect(0,0,W,H);
  const sx=W*.84,sy=H*.15;glow(c,sx,sy,420,'rgba(255,255,230,.55)');c.fillStyle='#fffbe8';c.beginPath();c.arc(sx,sy,50,0,TAU);c.fill();
  const mtn=(pts,top,bot)=>{c.fillStyle=lg(c,0,H*.2,0,H*.8,[[0,top],[1,bot]]);c.beginPath();c.moveTo(0,H);for(const [x,y] of pts)c.lineTo(x*W,y*H);c.lineTo(W,H);c.fill()};
  mtn([[0,.55],[.12,.3],[.22,.45],[.36,.18],[.5,.42],[.66,.26],[.8,.48],[1,.34]],'#e9f3ff','#7fa6d6');
  c.fillStyle='rgba(255,255,255,.9)';for(const [x,y] of [[.12,.3],[.36,.18],[.66,.26]]){c.beginPath();c.moveTo(x*W,y*H);c.lineTo(x*W-40,y*H+60);c.lineTo(x*W+44,y*H+58);c.fill()}
  // slope
  c.fillStyle=lg(c,0,H*.4,0,H,[[0,'#f4f9ff'],[1,'#c4d9f2']]);c.beginPath();c.moveTo(0,H*.62);c.quadraticCurveTo(W*.5,H*.45,W,H*.88);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  const tree=(x,y,s)=>{c.fillStyle='#3b2316';c.fillRect(x-s*.08,y-s*.1,s*.16,s*.25);for(let i=0;i<3;i++){c.fillStyle=i%2?'#1d5a36':'#174a2c';c.beginPath();c.moveTo(x,y-s*(1.05-i*.28));c.lineTo(x-s*(.32+i*.08),y-s*(.45-i*.22));c.lineTo(x+s*(.32+i*.08),y-s*(.45-i*.22));c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(x,y-s*(1.05-i*.28));c.lineTo(x-s*.14,y-s*(.8-i*.28));c.lineTo(x+s*.1,y-s*(.82-i*.28));c.fill()}};
  for(let i=0;i<9;i++){const x=R()*W*.4,y=H*.62+R()*H*.3;tree(x,y,90+R()*90)}tree(W*.93,H*.98,240);tree(W*.05,H*1.02,260);
  // snow spray
  c.save();for(let i=0;i<220;i++){const a=R()*1.4+2.3,d=R()*240;c.globalAlpha=.4+R()*.6;c.fillStyle='#fff';c.beginPath();c.arc(W*.6+Math.cos(a)*d,H*.6+Math.sin(a)*d*.6,R()*6+1,0,TAU);c.fill()}c.restore();
  // skier mid-air
  c.save();c.translate(W*.66,H*.4);c.rotate(-.3);
  c.strokeStyle='#111';c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(-120,72);c.lineTo(110,96);c.stroke();c.beginPath();c.moveTo(-100,92);c.lineTo(130,116);c.stroke();
  limb(c,[[0,0],[-10,48],[-22,82]],24,'#1b1b2a');limb(c,[[0,0],[24,46],[18,92]],24,'#1b1b2a');
  limb(c,[[0,0],[4,-70]],38,'#e11d2e');c.fillStyle='#e11d2e';c.beginPath();c.arc(6,-102,22,0,TAU);c.fill();c.fillStyle='#111';c.fillRect(-12,-110,36,12);c.fillStyle='#ffcf5a';c.fillRect(-8,-108,28,8);
  limb(c,[[2,-52],[-40,-30],[-90,-8]],13,'#c4162a');limb(c,[[2,-52],[46,-34],[90,-2]],13,'#c4162a');
  c.strokeStyle='#777';c.lineWidth=4;c.beginPath();c.moveTo(-90,-8);c.lineTo(-150,70);c.moveTo(90,-2);c.lineTo(150,80);c.stroke();
  c.restore();
  c.fillStyle='#fff';for(let i=0;i<180;i++){c.globalAlpha=.5+R()*.5;c.beginPath();c.arc(R()*W,R()*H,R()*3+.5,0,TAU);c.fill()}c.globalAlpha=1;
  rays(c,sx,sy,8,'rgba(255,255,230,1)',.1);finish(c,'rgba(120,180,255,.15)')},

archery(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#2b1a5a'],[.5,'#e8775a'],[.72,'#ffc07a'],[1,'#26361a']]);c.fillRect(0,0,W,H);
  const sx=W*.3,sy=H*.6;glow(c,sx,sy,500,'rgba(255,190,110,.6)');
  c.fillStyle='#3d3a3a';c.beginPath();c.moveTo(0,H*.66);for(let x=0;x<=W;x+=40)c.lineTo(x,H*.62+Math.sin(x*.01)*14);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  c.fillStyle=lg(c,0,H*.66,0,H,[[0,'#4f6b26'],[1,'#17220a']]);c.beginPath();c.moveTo(0,H*.72);for(let x=0;x<=W;x+=40)c.lineTo(x,H*.7+Math.sin(x*.006+1)*16);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  bokeh(c,60,['#ffd28a','#ffffff'],H*.1,H*.7,6,24,.3);
  // huge target
  const tx=W*.74,ty=H*.46;c.save();c.translate(tx,ty);c.scale(.82,1);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(14,18,300,0,TAU);c.fill();
  const rings=['#f4efe4','#f4efe4','#1d1d1f','#1d1d1f','#2f7de0','#2f7de0','#e11d2e','#e11d2e','#ffcf3a','#ffcf3a'];
  rings.forEach((col,i)=>{const r=300-i*28;c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.stroke()});
  c.fillStyle=rg(c,-80,-90,10,300,[[0,'rgba(255,255,255,.3)'],[1,'rgba(0,0,0,.25)']]);c.beginPath();c.arc(0,0,300,0,TAU);c.fill();
  c.restore();
  // arrows in bullseye and one flying
  const arrow=(x,y,ang,len)=>{c.save();c.translate(x,y);c.rotate(ang);c.fillStyle='#5a3a1a';c.fillRect(-len,-4,len,8);c.fillStyle='#ccc';c.beginPath();c.moveTo(14,0);c.lineTo(-4,-10);c.lineTo(-4,10);c.fill();
    c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-len,0);c.lineTo(-len+44,-4);c.lineTo(-len+20,-24);c.lineTo(-len-12,-20);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-len,0);c.lineTo(-len+44,4);c.lineTo(-len+20,24);c.lineTo(-len-12,20);c.fill();c.restore()};
  arrow(tx-14,ty+6,Math.PI+.25,190);arrow(tx+12,ty-10,Math.PI-.2,170);
  
  arrow(W*.5,H*.42,-.08,220);glow(c,W*.5,H*.42,90,'rgba(255,140,60,.6)');
  for(let i=0;i<14;i++)glow(c,W*.47+R()*30,H*.4+R()*20,6,'rgba(255,200,80,1)');
  // balloons
  for(const [x,y,col] of [[W*.42,H*.16,'#ffcf3a'],[W*.52,H*.24,'#c13cff'],[W*.95,H*.12,'#2f7de0']]){c.fillStyle=rg(c,x-12,y-16,4,46,[[0,'#fff'],[.25,col],[1,'#000']]);c.beginPath();c.ellipse(x,y,36,44,0,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+44);c.quadraticCurveTo(x+10,y+90,x-4,y+130);c.stroke()}
  finish(c,'rgba(255,140,60,.2)')},

golf(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#0b3a66'],[.45,'#6ab0e0'],[.5,'#9bd56a'],[1,'#123a10']]);c.fillRect(0,0,W,H);
  glow(c,W*.2,H*.1,500,'rgba(255,250,210,.5)');
  for(let i=0;i<4;i++)cloud(c,R()*W,H*.1+R()*H*.18,40+R()*50,'#ffffff','#bcd6ee',.9);
  c.fillStyle='#2a6a2a';c.beginPath();c.moveTo(0,H*.5);for(let x=0;x<=W;x+=30)c.lineTo(x,H*.47+Math.sin(x*.008)*18);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  for(let i=0;i<20;i++){const x=R()*W,y=H*.46+R()*12;c.fillStyle='#1a4a1c';c.beginPath();c.arc(x,y,18+R()*26,0,TAU);c.fill()}
  // green in perspective
  c.fillStyle=lg(c,0,H*.5,0,H,[[0,'#5fbf4a'],[1,'#2f8a2a']]);c.beginPath();c.ellipse(W*.6,H*.88,W*.62,H*.36,0,0,TAU);c.fill();
  c.save();c.globalAlpha=.08;for(let i=0;i<16;i++){c.fillStyle=i%2?'#fff':'#000';c.beginPath();c.moveTo(W*.6,H*.5);c.lineTo(-200+i*120,H);c.lineTo(-140+i*120,H);c.fill()}c.restore();
  // hole + flag
  const hx=W*.7,hy=H*.66;c.fillStyle='#0a1a08';c.beginPath();c.ellipse(hx,hy,40,13,0,0,TAU);c.fill();c.fillStyle='#e8e8e8';c.fillRect(hx-4,hy-300,8,300);
  c.fillStyle=lg(c,hx,0,hx+170,0,[[0,'#ff3b50'],[1,'#a50e1d']]);c.beginPath();c.moveTo(hx+4,hy-300);c.quadraticCurveTo(hx+90,hy-280,hx+170,hy-262);c.quadraticCurveTo(hx+90,hy-240,hx+4,hy-220);c.fill();
  c.fillStyle='#fff';c.font='40px "Russo One",sans-serif';c.fillText('1',hx+50,hy-246);
  // ball rolling in with a dotted path
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=5;c.setLineDash([2,18]);c.lineCap='round';c.beginPath();c.moveTo(W*.18,H*1.02);c.quadraticCurveTo(W*.38,H*.6,hx-60,hy+10);c.stroke();c.setLineDash([]);
  const bx=hx-60,by=hy+8;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+6,by+18,26,8,0,0,TAU);c.fill();
  c.fillStyle=rg(c,bx-8,by-10,2,26,[[0,'#ffffff'],[.7,'#e9edf2'],[1,'#9aa4b0']]);c.beginPath();c.arc(bx,by,24,0,TAU);c.fill();
  c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<14;i++){c.beginPath();c.arc(bx-14+R()*28,by-14+R()*28,2.4,0,TAU);c.fill()}
  glow(c,hx,hy,160,'rgba(255,255,200,.25)');
  for(let i=0;i<40;i++)glow(c,R()*W,R()*H*.5,3+R()*5,'rgba(255,255,220,.8)');
  finish(c,'rgba(120,255,140,.1)')},

racer(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#05020c'],[.35,'#2a0838'],[.52,'#a3172e'],[.53,'#16060c'],[1,'#050204']]);c.fillRect(0,0,W,H);
  stars(c,120,H*.3);glow(c,W*.5,H*.5,600,'rgba(255,40,80,.35)');
  for(const [col,hmax,a] of [['#2a0a1a',230,.9],['#13040a',300,1]]){let x=0;while(x<W){const bw=30+R()*70,bh=60+R()*hmax;c.fillStyle=col;c.fillRect(x,H*.53-bh,bw,bh);for(let wy=H*.53-bh+8;wy<H*.53-6;wy+=12)for(let wx=x+5;wx<x+bw-8;wx+=10)if(R()<.25){c.fillStyle=R()<.8?'rgba(255,200,140,.75)':'rgba(255,60,100,.8)';c.fillRect(wx,wy,4,6)}x+=bw+3}}
  // road
  const vx=W*.5,vy=H*.53;c.fillStyle='#120b10';c.beginPath();c.moveTo(vx-14,vy);c.lineTo(vx+14,vy);c.lineTo(W*1.3,H);c.lineTo(-W*.3,H);c.fill();
  for(const s of[-1,1]){c.strokeStyle='#ff2a46';c.lineWidth=6;c.beginPath();c.moveTo(vx+s*14,vy);c.lineTo(vx+s*W*.8,H);c.stroke();glow(c,vx+s*W*.3,H*.8,180,'rgba(255,40,70,.25)')}
  c.strokeStyle='rgba(255,255,255,.7)';for(let i=0;i<9;i++){const t1=(i/9)**2,t2=((i+.45)/9)**2;for(const s of[-1/3,1/3]){c.lineWidth=2+t1*10;c.beginPath();c.moveTo(vx+s*W*1.6*t1,vy+(H-vy)*t1);c.lineTo(vx+s*W*1.6*t2,vy+(H-vy)*t2);c.stroke()}}
  for(let i=0;i<10;i++){const t=(i/10)**1.6;for(const s of[-1,1]){const x=vx+s*(30+t*W*.75),y=vy-30-t*260;c.fillStyle='#1a0a10';c.fillRect(x-2-t*3,y,4+t*6,(vy-y)+t*(H-vy)*.9);glow(c,x,y,20+t*80,'rgba(255,220,170,.8)')}}
  speed(c,vx,vy,70,'#ffd6dc',.5);
  // sports car from behind
  c.save();c.translate(W*.5,H*.86);
  c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.ellipse(0,40,300,30,0,0,TAU);c.fill();
  c.fillStyle='#0a0506';c.beginPath();c.roundRect(-270,-10,90,60,12);c.roundRect(180,-10,90,60,12);c.fill();
  c.fillStyle=lg(c,0,-170,0,40,[[0,'#ff4a5c'],[.5,'#b3101f'],[1,'#3a0509']]);c.beginPath();c.moveTo(-290,30);c.lineTo(-290,-60);c.quadraticCurveTo(-284,-96,-240,-104);c.lineTo(-170,-110);c.quadraticCurveTo(-130,-200,-60,-205);c.lineTo(60,-205);c.quadraticCurveTo(130,-200,170,-110);c.lineTo(240,-104);c.quadraticCurveTo(284,-96,290,-60);c.lineTo(290,30);c.closePath();c.fill();
  c.fillStyle=lg(c,0,-200,0,-110,[[0,'#3a2a3a'],[1,'#0b0406']]);c.beginPath();c.moveTo(-150,-112);c.quadraticCurveTo(-118,-188,-56,-192);c.lineTo(56,-192);c.quadraticCurveTo(118,-188,150,-112);c.fill();
  c.fillStyle='#1a0507';c.fillRect(-300,-128,600,14);
  c.fillStyle='#ff1f36';c.beginPath();c.roundRect(-262,-84,170,26,8);c.roundRect(92,-84,170,26,8);c.fill();glow(c,-180,-70,170,'rgba(255,30,60,.9)');glow(c,180,-70,170,'rgba(255,30,60,.9)');
  c.fillStyle='#ffe0e4';c.fillRect(-250,-76,146,6);c.fillRect(104,-76,146,6);
  c.fillStyle='#0b0506';c.beginPath();c.roundRect(-160,-30,320,44,10);c.fill();c.fillStyle='#f7ecee';c.beginPath();c.roundRect(-70,-50,140,30,5);c.fill();c.fillStyle='#1a0a0e';c.font='22px "Russo One",sans-serif';c.textAlign='center';c.fillText('CRIMZO',0,-27);c.textAlign='left';
  c.fillStyle='#2a2a30';c.beginPath();c.ellipse(-120,8,24,12,0,0,TAU);c.ellipse(120,8,24,12,0,0,TAU);c.fill();glow(c,-120,14,60,'rgba(80,160,255,.6)');glow(c,120,14,60,'rgba(80,160,255,.6)');
  c.restore();
  finish(c,'rgba(255,40,80,.22)')},

hopper(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#0a0420'],[.6,'#3a0d3e'],[1,'#a3172e']]);c.fillRect(0,0,W,H);
  stars(c,200,H*.7);
  const mx=W*.76,my=H*.26;glow(c,mx,my,380,'rgba(255,220,230,.4)');c.fillStyle=rg(c,mx-20,my-20,10,110,[[0,'#fff6f6'],[1,'#ffc2cb']]);c.beginPath();c.arc(mx,my,110,0,TAU);c.fill();
  c.fillStyle='rgba(200,140,160,.35)';for(const [a,b,r] of [[-30,-20,22],[30,20,16],[10,-50,12],[-40,40,14]]){c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()}
  let x=0;while(x<W){const bw=40+R()*70,bh=60+R()*170;c.fillStyle='#14040c';c.fillRect(x,H-bh,bw,bh);for(let wy=H-bh+8;wy<H;wy+=14)for(let wx=x+6;wx<x+bw-8;wx+=12)if(R()<.25){c.fillStyle='rgba(255,190,140,.7)';c.fillRect(wx,wy,5,7)}x+=bw+3}
  // glowing towers (gaps)
  const tower=(tx,gy,gap)=>{for(const [y0,y1] of [[-20,gy-gap/2],[gy+gap/2,H+20]]){c.fillStyle=lg(c,tx-60,0,tx+60,0,[[0,'#5a0b16'],[.4,'#e11d2e'],[1,'#5a0b16']]);c.fillRect(tx-55,y0,110,y1-y0);c.fillStyle='#ff5466';c.fillRect(tx-66,y0<0?y1-28:y0,132,28);glow(c,tx,y0<0?y1-14:y0+14,100,'rgba(255,60,90,.5)')}};
  tower(W*.32,H*.46,260);tower(W*.92,H*.56,250);
  // trail sparkles
  for(let i=0;i<26;i++){const t=i/26;glow(c,W*.36+t*W*.2+R()*20,H*.62-Math.sin(t*3)*60+R()*20,4+R()*10,'rgba(255,220,120,.9)')}
  // bird
  c.save();c.translate(W*.6,H*.43);c.rotate(-.22);c.scale(2.2,2.2);
  glow(c,0,0,120,'rgba(255,80,100,.35)');
  c.fillStyle=rg(c,-10,-14,4,60,[[0,'#ff7a88'],[.6,'#e11d2e'],[1,'#7a0a16']]);c.beginPath();c.ellipse(0,0,52,42,0,0,TAU);c.fill();
  c.fillStyle='#ffd9de';c.beginPath();c.ellipse(6,16,30,20,0,0,TAU);c.fill();
  c.fillStyle='#a50e1d';c.beginPath();c.moveTo(-14,-4);c.quadraticCurveTo(-70,-70,-40,-6);c.quadraticCurveTo(-60,-40,-14,6);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(22,-12,15,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(26,-12,7,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(28,-15,2.5,0,TAU);c.fill();
  c.fillStyle='#ffb02e';c.beginPath();c.moveTo(42,-2);c.lineTo(72,6);c.lineTo(42,14);c.fill();
  c.fillStyle='#7a0a16';c.beginPath();c.moveTo(-50,-4);c.lineTo(-74,-16);c.lineTo(-70,6);c.fill();
  c.restore();
  finish(c,'rgba(255,60,120,.2)')},

match(c){
  c.fillStyle=rg(c,W*.65,H*.5,40,W*.8,[[0,'#7a0a16'],[.5,'#2a050c'],[1,'#07020a']]);c.fillRect(0,0,W,H);
  rays(c,W*.66,H*.52,24,'rgba(255,90,110,1)',.1,2);
  bokeh(c,80,['#ff3b50','#ffcf8a'],0,H,4,20,.35);
  const card=(x,y,rot,face,sym,col)=>{c.save();c.translate(x,y);c.rotate(rot);c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=40;c.shadowOffsetY=20;
    c.fillStyle=face?'#fbf6f2':lg(c,-90,-130,90,130,[[0,'#ff4a5c'],[1,'#8a0a18']]);c.beginPath();c.roundRect(-95,-135,190,270,18);c.fill();c.shadowColor='transparent';
    if(face){c.strokeStyle='#e8d6d9';c.lineWidth=3;c.beginPath();c.roundRect(-82,-122,164,244,12);c.stroke();c.fillStyle=col;c.font='120px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sym,0,6);c.font='34px serif';c.fillText(sym,-58,-92);c.save();c.rotate(Math.PI);c.fillText(sym,-58,-92);c.restore()}
    else{c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.roundRect(-80,-120,160,240,12);c.stroke();c.save();c.globalAlpha=.25;c.strokeStyle='#fff';c.lineWidth=2;for(let i=-10;i<10;i++){c.beginPath();c.moveTo(i*20-120,-130);c.lineTo(i*20+120,130);c.stroke()}c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(-22,-30);c.lineTo(32,0);c.lineTo(-22,30);c.fill()}
    c.restore()};
  card(W*.46,H*.58,-.38,0);card(W*.56,H*.5,-.16,1,'♥','#e11d2e');card(W*.67,H*.47,.06,1,'★','#e8a01a');card(W*.78,H*.5,.28,1,'♥','#e11d2e');card(W*.88,H*.6,.48,0);
  for(const [x,y] of [[W*.62,H*.2],[W*.73,H*.17],[W*.67,H*.88]])glow(c,x,y,80,'rgba(255,220,140,.8)');
  for(let i=0;i<30;i++){const x=W*.5+R()*W*.45,y=R()*H;c.fillStyle='rgba(255,230,180,.9)';c.save();c.translate(x,y);c.rotate(R()*3);c.fillRect(-1,-8,2,16);c.fillRect(-8,-1,16,2);c.restore()}
  finish(c,'rgba(255,60,80,.2)')},

ttt(c){
  c.fillStyle=lg(c,0,0,W,H,[[0,'#07030a'],[.6,'#1a0510'],[1,'#3a0814']]);c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=.25;c.strokeStyle='#5a0b16';c.lineWidth=1;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore();
  const gx=W*.66,gy=H*.5,s=150;
  const neon=(fn,col,w)=>{c.save();c.lineCap='round';c.strokeStyle=col;c.shadowColor=col;for(const [lw,bl,a] of [[w*3,60,.35],[w*1.6,30,.6],[w,12,1]]){c.globalAlpha=a;c.lineWidth=lw;c.shadowBlur=bl;fn();c.stroke()}c.globalAlpha=1;c.shadowBlur=0;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=w*.35;fn();c.stroke();c.restore()};
  neon(()=>{c.beginPath();for(const k of[-.5,.5]){c.moveTo(gx+k*s,gy-1.5*s);c.lineTo(gx+k*s,gy+1.5*s);c.moveTo(gx-1.5*s,gy+k*s);c.lineTo(gx+1.5*s,gy+k*s)}},'#ff2a46',8);
  const X=(cx,cy)=>neon(()=>{const r=s*.3;c.beginPath();c.moveTo(cx-r,cy-r);c.lineTo(cx+r,cy+r);c.moveTo(cx+r,cy-r);c.lineTo(cx-r,cy+r)},'#ff3b50',14);
  const O=(cx,cy)=>neon(()=>{c.beginPath();c.arc(cx,cy,s*.32,0,TAU)},'#ffd0d6',14);
  X(gx-s,gy-s);O(gx,gy-s);X(gx+s,gy-s);O(gx-s,gy);X(gx,gy);O(gx+s,gy+s);X(gx-s,gy+s);
  neon(()=>{c.beginPath();c.moveTo(gx+s*1.35,gy-s*1.35);c.lineTo(gx-s*1.35,gy+s*1.35)},'#ffd166',10);
  glow(c,gx,gy,520,'rgba(255,40,70,.25)');
  // reflections on the floor
  c.save();c.globalAlpha=.18;c.translate(0,H*2-40);c.scale(1,-1);c.drawImage(c.canvas,0,0,W,H*.98,0,0,W,H*.98);c.restore();
  bokeh(c,50,['#ff3b50','#ffd0d6'],0,H,3,14,.35);
  finish(c,'rgba(255,60,80,.2)')},
tanks(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#1a0a14'],[.35,'#6a1a1e'],[.55,'#d8562a'],[.66,'#ffb35c'],[.67,'#5a3a22'],[1,'#1a100a']]);c.fillRect(0,0,W,H);
  glow(c,W*.3,H*.6,420,'rgba(255,170,80,.5)');
  for(const [col,base,amp] of [['#3a1a18',H*.66,40],['#24120e',H*.7,26]]){c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=20)c.lineTo(x,base-Math.abs(Math.sin(x*.006+amp))*amp-R()*8);c.lineTo(W,H);c.fill()}
  // far enemy tanks silhouettes + burning wreck
  const sil=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#160a08';c.beginPath();c.roundRect(-60,-22,120,24,8);c.fill();c.beginPath();c.roundRect(-30,-44,54,24,8);c.fill();c.fillRect(20,-38,70,7);c.restore()};
  sil(W*.12,H*.69,.8);sil(W*.92,H*.7,.7);sil(W*.3,H*.71,.55);
  for(const [x,y] of [[W*.3,H*.64],[W*.88,H*.62]]){for(let i=0;i<14;i++){c.fillStyle=`rgba(30,20,20,${.25+R()*.2})`;c.beginPath();c.arc(x+(R()-.3)*60+i*8,y-i*24,26+i*4,0,TAU);c.fill()}glow(c,x,y+10,80,'rgba(255,120,40,.8)')}
  // ground texture
  c.save();c.globalAlpha=.25;for(let i=0;i<500;i++){c.fillStyle=R()<.5?'#000':'#a8703a';const y=H*.72+R()*H*.28;c.fillRect(R()*W,y,2+R()*5,1+R()*3)}c.restore();
  for(let k=0;k<2;k++){c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=26;c.beginPath();c.moveTo(W*.2+k*60,H);c.quadraticCurveTo(W*.5+k*40,H*.85,W*.62+k*30,H*.78);c.stroke()}
  // hero tank (3/4 view)
  c.save();c.translate(W*.64,H*.8);const s=1.35;c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(0,18,250,34,0,0,TAU);c.fill();
  // tracks
  const tr=(y,h,dk)=>{c.fillStyle=dk;c.beginPath();c.roundRect(-210,y,420,h,h/2);c.fill();c.fillStyle='#4a4a52';for(let i=0;i<7;i++){c.beginPath();c.arc(-170+i*57,y+h/2,h*.32,0,TAU);c.fill()}c.fillStyle='#6a6a72';for(let i=0;i<7;i++){c.beginPath();c.arc(-170+i*57,y+h/2,h*.12,0,TAU);c.fill()}c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;for(let x=-200;x<200;x+=14){c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+5);c.stroke()}};
  tr(-34,56,'#1a1a1e');
  // hull
  c.fillStyle=lg(c,0,-110,0,-30,[[0,'#ff4a5c'],[.5,'#c4162a'],[1,'#5a0812']]);c.beginPath();c.moveTo(-220,-40);c.lineTo(-180,-100);c.lineTo(190,-100);c.lineTo(232,-40);c.closePath();c.fill();
  c.fillStyle=lg(c,0,-40,0,-12,[[0,'#7a0a16'],[1,'#3a0408']]);c.beginPath();c.moveTo(-220,-40);c.lineTo(232,-40);c.lineTo(214,-14);c.lineTo(-206,-14);c.fill();
  c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-180,-100,370,4);c.fillStyle='#2a2a30';for(let i=0;i<5;i++)c.fillRect(-150+i*70,-70,40,6);
  // turret
  c.fillStyle=lg(c,0,-180,0,-96,[[0,'#ff6a7a'],[.45,'#e11d2e'],[1,'#6a0a16']]);c.beginPath();c.moveTo(-110,-100);c.lineTo(-90,-168);c.quadraticCurveTo(0,-190,80,-166);c.lineTo(110,-100);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(-88,-166);c.quadraticCurveTo(0,-186,78,-164);c.lineTo(76,-158);c.quadraticCurveTo(0,-178,-86,-160);c.fill();
  c.fillStyle='#2a2a30';c.beginPath();c.roundRect(-40,-196,60,26,8);c.fill();c.fillStyle='#ffd166';c.beginPath();c.arc(-60,-140,14,0,TAU);c.fill();c.fillStyle='#e11d2e';c.font='bold 20px sans-serif';c.textAlign='center';c.fillText('C',-60,-133);
  // barrel toward left
  c.save();c.translate(-100,-140);c.rotate(-.12);c.fillStyle=lg(c,0,-12,0,12,[[0,'#8a8e9a'],[.4,'#e8ecf4'],[1,'#3a3e4a']]);c.fillRect(-300,-11,300,22);c.fillStyle='#3a3e4a';c.fillRect(-320,-15,34,30);c.fillRect(-160,-14,20,28);
  // muzzle flash
  c.translate(-330,0);glow(c,0,0,200,'rgba(255,200,90,1)');glow(c,0,0,90,'rgba(255,255,230,1)');c.fillStyle='rgba(255,240,180,.95)';for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.22,l=60+R()*110;c.beginPath();c.moveTo(0,-6);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(0,6);c.fill()}c.restore();
  c.restore();
  // shell + sparks + debris
  glow(c,W*.08,H*.38,60,'rgba(255,220,120,1)');c.strokeStyle='rgba(255,220,150,.6)';c.lineWidth=4;c.beginPath();c.moveTo(W*.08,H*.38);c.lineTo(W*.22,H*.5);c.stroke();
  bokeh(c,90,['#ffb35c','#ff6a2a','#ffe0a0'],H*.3,H*.9,2,6,.7);
  for(let i=0;i<40;i++){c.fillStyle=`rgba(${R()<.5?'60,40,30':'120,80,50'},.8)`;c.fillRect(W*.1+R()*W*.5,H*.2+R()*H*.6,3+R()*6,3+R()*5)}
  finish(c,'rgba(255,120,60,.22)')},
knight(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#0c0a24'],[.45,'#3a1a4a'],[.7,'#8a2a4a'],[.71,'#2a3a1a'],[1,'#0e180a']]);c.fillRect(0,0,W,H);stars(c,160,H*.5);
  const mx=W*.62,my=H*.34;glow(c,mx,my,360,'rgba(255,220,220,.4)');c.fillStyle=rg(c,mx-30,my-30,10,150,[[0,'#fffaf0'],[.85,'#ffd8dc'],[1,'#f0a8b8']]);c.beginPath();c.arc(mx,my,150,0,TAU);c.fill();
  c.fillStyle='rgba(190,140,160,.25)';for(const [a,b,r] of [[-40,-20,30],[40,30,22],[20,-60,16],[-60,50,20]]){c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()}
  // castle ruins + hills
  c.fillStyle='#1e1028';c.beginPath();c.moveTo(0,H*.72);for(let x=0;x<=W;x+=20)c.lineTo(x,H*.64-Math.abs(Math.sin(x*.004))*70);c.lineTo(W,H*.72);c.fill();
  c.fillStyle='#140a1c';c.fillRect(W*.12,H*.4,50,H*.3);c.fillRect(W*.1,H*.37,70,20);for(let i=0;i<4;i++)c.fillRect(W*.1+i*20,H*.34,12,14);c.fillRect(W*.16+50,H*.52,120,H*.2);
  // bats in front of the moon
  for(let i=0;i<14;i++){const x=W*.4+R()*W*.55,y=H*.1+R()*H*.4,s=.5+R()*.9;c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#1a0820';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-20,-18,-40,-6);c.quadraticCurveTo(-30,0,-32,8);c.quadraticCurveTo(-16,2,0,6);c.quadraticCurveTo(16,2,32,8);c.quadraticCurveTo(30,0,40,-6);c.quadraticCurveTo(20,-18,0,0);c.fill();c.restore()}
  // meadow grass
  c.fillStyle=lg(c,0,H*.7,0,H,[[0,'#2a4a1a'],[1,'#0a1406']]);c.fillRect(0,H*.7,W,H*.3);
  for(let i=0;i<900;i++){const x=R()*W,y=H*.7+R()*H*.3,h=6+R()*16;c.strokeStyle=R()<.5?'#3a6a24':'#1a3a10';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*6,y-h);c.stroke()}
  // horde of glowing eyes + slimes
  for(let i=0;i<60;i++){const x=R()*W,y=H*.66+R()*H*.12;if(Math.abs(x-W*.62)<120)continue;c.fillStyle='rgba(255,60,40,.9)';c.fillRect(x,y,4,3);c.fillRect(x+9,y,4,3);glow(c,x+6,y,14,'rgba(255,60,40,.5)')}
  const foe=(x,y,s,tun,wp)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,2,34,8,0,0,TAU);c.fill();limb(c,[[-6,-44],[-10,-22],[-12,0]],11,'#1e140c');limb(c,[[6,-44],[12,-22],[14,0]],11,'#1e140c');
    c.fillStyle=lg(c,-16,-92,16,-40,[[0,tun],[1,'#120a06']]);c.beginPath();c.roundRect(-16,-92,32,50,10);c.fill();c.fillStyle='#d8a07a';c.beginPath();c.arc(2,-104,12,0,TAU);c.fill();c.fillStyle='#1a1008';c.beginPath();c.arc(0,-108,12,Math.PI,TAU);c.fill();c.fillStyle='rgba(140,20,20,.9)';c.fillRect(-10,-100,24,6);
    if(wp=='torch'){limb(c,[[8,-80],[24,-100]],8,'#1e140c');c.strokeStyle='#4a2e16';c.lineWidth=6;c.beginPath();c.moveTo(24,-100);c.lineTo(30,-150);c.stroke();glow(c,30,-160,110,'rgba(255,150,60,.9)');c.fillStyle='#ffb04a';c.beginPath();c.moveTo(22,-150);c.quadraticCurveTo(30,-190,38,-150);c.fill()}
    else{limb(c,[[8,-80],[28,-70]],8,'#1e140c');c.fillStyle='#c8ccd8';c.beginPath();c.moveTo(28,-74);c.lineTo(80,-96);c.lineTo(30,-66);c.fill()}c.restore()};
  foe(W*.32,H*.9,1.3,'#7a4a2a','torch');foe(W*.88,H*.92,1.45,'#2f6a3e','sword');foe(W*.42,H*.99,1,'#8a7a3a','sword');foe(W*.99,H*.84,1,'#7a4a2a','torch');
  // gems
  for(let i=0;i<16;i++){const x=W*.3+R()*W*.65,y=H*.78+R()*H*.2;glow(c,x,y,24,'rgba(90,180,255,.8)');c.fillStyle='#7ad0ff';c.beginPath();c.moveTo(x,y-9);c.lineTo(x+6,y);c.lineTo(x,y+9);c.lineTo(x-6,y);c.fill()}
  // knight hero
  c.save();c.translate(W*.62,H*.92);const k=2.6;c.scale(k,k);
  c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(0,0,40,8,0,0,TAU);c.fill();
  c.fillStyle=lg(c,-20,-90,-60,0,[[0,'#ff2a3e'],[1,'#5a0610']]);c.beginPath();c.moveTo(-6,-88);c.quadraticCurveTo(-50,-60,-70,-10);c.quadraticCurveTo(-40,-20,-30,-2);c.quadraticCurveTo(-14,-30,8,-84);c.fill();
  const steel=(x0,y0,x1,y1)=>lg(c,x0,y0,x1,y1,[[0,'#ffffff'],[.4,'#c8ccd8'],[1,'#3a3e4a']]);
  c.fillStyle=steel(-14,-40,14,0);c.beginPath();c.roundRect(-16,-40,13,40,4);c.roundRect(3,-40,13,40,4);c.fill();
  c.fillStyle=steel(-22,-90,22,-36);c.beginPath();c.roundRect(-22,-90,44,54,12);c.fill();c.fillStyle='#c4162a';c.beginPath();c.moveTo(-13,-82);c.lineTo(13,-82);c.lineTo(11,-36);c.lineTo(0,-30);c.lineTo(-11,-36);c.fill();c.fillStyle='#ffd166';c.fillRect(-2,-74,4,24);c.fillRect(-8,-66,16,4);
  c.save();c.translate(-22,-62);c.fillStyle=rg(c,-4,-6,2,24,[[0,'#ff6a7a'],[1,'#6a0610']]);c.beginPath();c.moveTo(-18,-20);c.lineTo(18,-20);c.lineTo(16,6);c.quadraticCurveTo(0,26,-16,6);c.closePath();c.fill();c.strokeStyle='#ffd166';c.lineWidth=3;c.stroke();c.restore();
  c.fillStyle=steel(-14,-126,14,-88);c.beginPath();c.roundRect(-15,-126,30,38,12);c.fill();c.fillStyle='#0a0a10';c.fillRect(-10,-110,22,5);c.fillRect(-1,-110,3,14);glow(c,-4,-108,8,'rgba(120,200,255,.8)');glow(c,6,-108,8,'rgba(120,200,255,.8)');
  c.fillStyle='#e11d2e';c.beginPath();c.moveTo(-2,-126);c.quadraticCurveTo(-24,-150,-46,-130);c.quadraticCurveTo(-26,-134,-6,-118);c.fill();
  // sword raised
  c.save();c.translate(18,-80);c.rotate(-2.3);c.fillStyle='#c8ccd8';c.fillRect(-4,-4,20,9);c.translate(18,0);c.fillStyle='#5a3a18';c.fillRect(0,-4,12,8);c.fillStyle='#ffd166';c.fillRect(10,-14,6,28);c.fillStyle=steel(0,-5,0,5);c.beginPath();c.moveTo(16,-5);c.lineTo(110,0);c.lineTo(16,5);c.fill();c.restore();
  c.restore();
  glow(c,W*.62+18*2.6+Math.cos(-2.3)*100,H*.92-80*2.6+Math.sin(-2.3)*300,90,'rgba(255,255,255,.6)');
  bokeh(c,50,['#ffd8e0','#9ad0ff'],H*.2,H*.9,2,6,.6);
  finish(c,'rgba(180,90,200,.18)')},
blade(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#0a0820'],[.5,'#3a1450'],[.8,'#a8305a'],[1,'#200810']]);c.fillRect(0,0,W,H);stars(c,140,H*.5);
  const mx=W*.68,my=H*.38;glow(c,mx,my,420,'rgba(255,200,220,.45)');c.fillStyle=rg(c,mx-40,my-40,10,200,[[0,'#fffaf4'],[.85,'#ffd0d8'],[1,'#e090a8']]);c.beginPath();c.arc(mx,my,200,0,TAU);c.fill();
  c.fillStyle='#2a1238';c.beginPath();c.moveTo(0,H*.8);for(let x=0;x<=W;x+=20)c.lineTo(x,H*.62-Math.abs(Math.sin(x*.004+1))*120);c.lineTo(W,H*.8);c.fill();
  // pagoda silhouette
  c.fillStyle='#120618';const px=W*.18;for(let k=0;k<5;k++){const y=H*.24+k*48,w=170-k*22;c.fillRect(px-w*.3,y,w*.6,48);c.beginPath();c.moveTo(px-w/2-24,y+6);c.quadraticCurveTo(px,y-22,px+w/2+24,y+6);c.lineTo(px+w/2,y+16);c.lineTo(px-w/2,y+16);c.fill()}c.fillStyle='rgba(255,190,110,.75)';for(let k=0;k<5;k++)c.fillRect(px-8,H*.24+k*48+22,16,12);
  // cherry branch
  c.strokeStyle='#14060c';c.lineCap='round';const br=(x,y,a,l,w,d)=>{if(d>5)return;const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();br(x1,y1,a-.4-R()*.2,l*.72,w*.66,d+1);br(x1,y1,a+.45,l*.7,w*.62,d+1);if(d>=2)for(let i=0;i<6;i++){const bx=x1+(R()-.5)*60,by=y1+(R()-.5)*44,r=12+R()*18;c.fillStyle=rg(c,bx,by,1,r,[[0,'rgba(255,220,235,.95)'],[.6,'rgba(250,140,180,.85)'],[1,'rgba(200,90,140,0)']]);c.beginPath();c.arc(bx,by,r,0,TAU);c.fill()}};
  br(W+20,-20,Math.PI*.8,115,26,0);
  // deck
  c.fillStyle=lg(c,0,H*.8,0,H,[[0,'#4a2a22'],[1,'#120806']]);c.fillRect(0,H*.8,W,H*.2);c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=2;for(let i=-20;i<=20;i++){c.beginPath();c.moveTo(W*.6+i*20,H*.8);c.lineTo(W*.6+i*120,H);c.stroke()}
  // sliced ninjas flying
  const ninja=(x,y,r,s,half)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.beginPath();half?c.rect(-60,-140,120,90):c.rect(-60,-50,120,90);c.clip();c.fillStyle='#120c16';c.beginPath();c.roundRect(-20,-110,40,60,10);c.fill();c.beginPath();c.arc(0,-126,17,0,TAU);c.fill();c.fillStyle='#ffe6a0';c.fillRect(2,-130,12,4);c.fillStyle='#8a0a1a';c.fillRect(-20,-62,40,8);limb(c,[[-6,-52],[-14,-20],[-10,10]],13,'#120c16');limb(c,[[6,-52],[16,-20],[22,10]],13,'#120c16');c.restore()};
  ninja(W*.3,H*.62,-.6,1.5,1);ninja(W*.34,H*.8,.5,1.5,0);ninja(W*.94,H*.55,.7,1.3,1);ninja(W*.9,H*.82,-.3,1.3,0);
  for(let i=0;i<40;i++){c.fillStyle=`rgba(${R()<.5?'150,10,30':'30,10,20'},.9)`;c.beginPath();c.arc(W*.3+R()*80-40,H*.66+R()*60,3+R()*4,0,TAU);c.fill()}
  // samurai mid-slash
  c.save();c.translate(W*.62,H*.86);const s=2.6;c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(0,2,56,9,0,0,TAU);c.fill();
  c.fillStyle=lg(c,-30,-60,30,0,[[0,'#2a3050'],[1,'#0e1020']]);c.beginPath();c.moveTo(-14,-60);c.lineTo(16,-60);c.lineTo(46,-2);c.lineTo(14,0);c.lineTo(2,-30);c.lineTo(-12,0);c.lineTo(-44,-4);c.fill();
  c.translate(0,-60);c.rotate(.25);c.fillStyle=lg(c,-16,-44,16,0,[[0,'#3a3a46'],[1,'#121218']]);c.beginPath();c.moveTo(-15,0);c.lineTo(-14,-38);c.quadraticCurveTo(0,-48,14,-38);c.lineTo(16,0);c.fill();c.fillStyle='#c4162a';c.fillRect(-15,-8,31,9);
  c.fillStyle='#f0ece4';c.beginPath();c.moveTo(-5,-40);c.lineTo(2,-20);c.lineTo(9,-40);c.lineTo(5,-40);c.lineTo(2,-28);c.lineTo(-1,-40);c.fill();
  limb(c,[[4,-34],[26,-34],[48,-40]],9,'#2a2a36');c.save();c.translate(48,-40);c.rotate(-.25);c.fillStyle='#1a1416';c.fillRect(-12,-2.5,16,5);c.fillStyle='#d8a83a';c.beginPath();c.ellipse(5,0,3,7,0,0,TAU);c.fill();c.fillStyle=lg(c,0,-3,0,3,[[0,'#ffffff'],[1,'#8a8e9a']]);c.beginPath();c.moveTo(7,-2);c.lineTo(80,-4);c.quadraticCurveTo(90,-3,92,0);c.lineTo(7,2);c.fill();c.restore();
  c.fillStyle='#e8b896';c.beginPath();c.ellipse(2,-54,9,10,0,0,TAU);c.fill();c.fillStyle='#14100e';c.beginPath();c.moveTo(-8,-56);c.quadraticCurveTo(0,-70,10,-58);c.lineTo(10,-54);c.quadraticCurveTo(0,-61,-8,-52);c.fill();c.fillStyle='#fff';c.fillRect(-8,-61,18,3.5);c.beginPath();c.moveTo(-8,-61);c.quadraticCurveTo(-24,-66,-36,-54);c.lineTo(-34,-52);c.quadraticCurveTo(-22,-60,-8,-57);c.fill();
  c.restore();
  // huge slash arc
  c.save();c.globalCompositeOperation='lighter';c.translate(W*.62,H*.6);c.fillStyle=lg(c,-400,0,400,0,[[0,'rgba(255,255,255,0)'],[.55,'rgba(220,235,255,.85)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.moveTo(-480,140);c.quadraticCurveTo(0,-260,520,-60);c.quadraticCurveTo(40,-180,-480,140);c.fill();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=5;c.beginPath();c.moveTo(-460,130);c.quadraticCurveTo(0,-240,510,-60);c.stroke();c.restore();
  for(let i=0;i<90;i++){const x=R()*W,y=R()*H;c.save();c.translate(x,y);c.rotate(R()*TAU);c.fillStyle='rgba(255,180,205,.85)';c.beginPath();c.ellipse(0,0,6+R()*4,3,0,0,TAU);c.fill();c.restore()}
  finish(c,'rgba(255,90,150,.2)')},
drill(c){
  // surface sky strip
  c.fillStyle=lg(c,0,0,0,H*.22,[[0,'#ff9a6a'],[1,'#a8304a']]);c.fillRect(0,0,W,H*.22);glow(c,W*.85,H*.08,160,'rgba(255,240,200,.8)');c.fillStyle='#5a1a30';c.beginPath();c.moveTo(0,H*.22);for(let x=0;x<=W;x+=20)c.lineTo(x,H*.17-Math.abs(Math.sin(x*.01))*30);c.lineTo(W,H*.22);c.fill();
  // layers
  const L=[['#7a5030','#4a2c16','#9a6a44'],['#a8583a','#6a2a18','#d08050'],['#6a6a76','#3a3a46','#9a9aa8'],['#33306a','#1a1840','#8a7aff'],['#5a2016','#2a0a08','#ff7a3a']];
  const yb=[H*.22,H*.36,H*.5,H*.64,H*.8,H];
  L.forEach(([a,b,sp],i)=>{c.fillStyle=lg(c,0,yb[i],0,yb[i+1],[[0,a],[1,b]]);c.beginPath();c.moveTo(0,yb[i]);for(let x=0;x<=W;x+=20)c.lineTo(x,yb[i]+Math.sin(x*.008+i*2)*10);c.lineTo(W,yb[i+1]+14);c.lineTo(0,yb[i+1]+14);c.fill();
    for(let k=0;k<160;k++){const x=R()*W,y=yb[i]+R()*(yb[i+1]-yb[i]),r=2+R()*7;c.fillStyle=sp;c.globalAlpha=.5;c.beginPath();c.ellipse(x,y,r,r*.6,R()*3,0,TAU);c.fill();c.globalAlpha=1}});
  c.fillStyle='#3a6a20';c.fillRect(0,H*.22-4,W,8);
  // crystals and lava
  for(let i=0;i<14;i++){const x=R()*W,y=yb[3]+20+R()*(yb[4]-yb[3]-30),s=10+R()*18,col=['#8a7aff','#5ad4ff','#ff7ad8'][i%3];glow(c,x,y,s*3,{'#8a7aff':'rgba(140,120,255,.5)','#5ad4ff':'rgba(90,210,255,.5)','#ff7ad8':'rgba(255,120,215,.5)'}[col]);c.fillStyle=col;c.beginPath();c.moveTo(x,y-s*1.8);c.lineTo(x+s*.5,y);c.lineTo(x,y+s*.4);c.lineTo(x-s*.5,y);c.fill()}
  for(const [x,y,w] of [[W*.2,H*.9,260],[W*.9,H*.88,200]]){glow(c,x,y,w,'rgba(255,120,40,.7)');c.fillStyle=lg(c,0,y-30,0,y+30,[[0,'#ffd23a'],[.5,'#ff6a1a'],[1,'#a81a0a']]);c.beginPath();c.ellipse(x,y,w/2,34,0,0,TAU);c.fill()}
  // tunnel from surface
  c.strokeStyle='rgba(10,4,2,.75)';c.lineWidth=110;c.lineCap='round';c.beginPath();c.moveTo(W*.56,H*.2);c.quadraticCurveTo(W*.56,H*.34,W*.63,H*.55);c.stroke();
  // boulders
  for(const [x,y,r] of [[W*.38,H*.7,60],[W*.84,H*.44,50],[W*.28,H*.42,40]]){c.fillStyle=rg(c,x-r*.3,y-r*.3,4,r*1.2,[[0,'#c8c0b4'],[.5,'#6a645c'],[1,'#1a1612']]);c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,rr=r*(.85+R()*.25);i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}
  // darkness vignette w/ headlight
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,H*.22,W,H);
  // drill
  c.save();c.translate(W*.63,H*.55);c.rotate(-.35);const s=2.3;c.scale(s,s);
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=lg(c,0,50,0,300,[[0,'rgba(255,240,200,.55)'],[1,'rgba(255,240,200,0)']]);c.beginPath();c.moveTo(-14,50);c.lineTo(14,50);c.lineTo(110,300);c.lineTo(-110,300);c.fill();c.restore();
  c.fillStyle='#2a2a30';c.beginPath();c.roundRect(-30,-46,12,58,5);c.roundRect(18,-46,12,58,5);c.fill();
  c.fillStyle=lg(c,-20,0,20,0,[[0,'#7a0a16'],[.35,'#ff4a5c'],[.6,'#e11d2e'],[1,'#5a0610']]);c.beginPath();c.roundRect(-21,-58,42,70,12);c.fill();
  c.fillStyle='#2a2a30';c.fillRect(-21,-6,42,7);c.fillStyle='#ffd23a';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-21+i*9,-6);c.lineTo(-16+i*9,-6);c.lineTo(-12+i*9,1);c.lineTo(-17+i*9,1);c.fill()}
  c.fillStyle=rg(c,-4,-40,1,14,[[0,'#e8f8ff'],[.5,'#4a8aba'],[1,'#123a5a']]);c.beginPath();c.arc(0,-36,11,0,TAU);c.fill();c.strokeStyle='#c8ccd8';c.lineWidth=3;c.stroke();
  c.fillStyle='#55555e';c.fillRect(9,-70,8,16);
  c.save();c.translate(0,12);c.fillStyle=lg(c,-20,0,20,0,[[0,'#5a5e6a'],[.4,'#ffffff'],[.7,'#a8adbc'],[1,'#3a3e4a']]);c.beginPath();c.moveTo(-20,0);c.lineTo(20,0);c.lineTo(0,46);c.closePath();c.fill();c.save();c.clip();c.strokeStyle='rgba(30,30,40,.6)';c.lineWidth=3;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-22,i*9);c.lineTo(22,i*9+12);c.stroke()}c.restore();c.restore();
  glow(c,0,58,40,'rgba(255,230,180,.9)');
  c.restore();
  // flying debris & gems
  for(let i=0;i<70;i++){const a=R()*TAU,r=60+R()*140;c.fillStyle=R()<.5?'#d08050':'#9a9aa8';c.fillRect(W*.63+120*Math.sin(.35)+Math.cos(a)*r,H*.55+100+Math.sin(a)*r*.7,3+R()*5,3+R()*5)}
  for(const [x,y,col,g] of [[W*.48,H*.62,'#ffd23a','rgba(255,220,80,.9)'],[W*.76,H*.7,'#ff2a4a','rgba(255,60,90,.9)'],[W*.7,H*.84,'#a8f0ff','rgba(160,240,255,.95)'],[W*.95,H*.62,'#ffd23a','rgba(255,220,80,.9)']]){glow(c,x,y,60,g);c.fillStyle=col;c.beginPath();c.moveTo(x,y-22);c.lineTo(x+20,y-6);c.lineTo(x+12,y+20);c.lineTo(x-12,y+20);c.lineTo(x-20,y-6);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(x,y-22);c.lineTo(x+20,y-6);c.lineTo(x,y-2);c.lineTo(x-20,y-6);c.fill()}
  finish(c,'rgba(255,120,60,.2)')},
chess(c){
  c.fillStyle=rg(c,W*.5,H*.35,40,W*.8,[[0,'#4a0c18'],[1,'#070203']]);c.fillRect(0,0,W,H);bokeh(c,26,['#ff3b50','#ffb0a0'],0,H*.45,10,40);
  // board in perspective
  const vx=W/2,top=H*.42,bot=H*1.05,n=8;
  for(let r=0;r<n;r++)for(let f=0;f<n;f++){const y0=top+(bot-top)*Math.pow(r/n,1.4),y1=top+(bot-top)*Math.pow((r+1)/n,1.4),w0=260+r/n*620,w1=260+(r+1)/n*620;
    c.fillStyle=(r+f)%2?'#7a1424':'#efe0cc';c.beginPath();c.moveTo(vx-w0+f*w0*2/n,y0);c.lineTo(vx-w0+(f+1)*w0*2/n,y0);c.lineTo(vx-w1+(f+1)*w1*2/n,y1);c.lineTo(vx-w1+f*w1*2/n,y1);c.fill()}
  c.fillStyle=lg(c,0,top,0,top+90,[[0,'rgba(7,2,3,.7)'],[1,'rgba(7,2,3,0)']]);c.fillRect(0,top,W,90);
  // big pieces: ivory king and crimson queen
  const piece=(x,y,s,col,kind)=>{c.save();c.translate(x,y);c.scale(s,s);glow(c,0,-120,170,col=='w'?'rgba(255,240,210,.25)':'rgba(255,40,60,.35)');
    const g=col=='w'?lg(c,-60,0,60,0,[[0,'#fffdf6'],[.5,'#efe2c8'],[1,'#8a7458']]):lg(c,-60,0,60,0,[[0,'#ff6a78'],[.45,'#c8142a'],[1,'#3a0208']]);c.fillStyle=g;c.strokeStyle=col=='w'?'#3a2a20':'#16020a';c.lineWidth=3;
    c.beginPath();c.ellipse(0,0,70,16,0,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(-62,-4);c.lineTo(-48,-30);c.lineTo(48,-30);c.lineTo(62,-4);c.fill();c.stroke();
    c.beginPath();c.moveTo(-40,-30);c.quadraticCurveTo(-26,-120,-24,-150);c.lineTo(24,-150);c.quadraticCurveTo(26,-120,40,-30);c.fill();c.stroke();c.beginPath();c.ellipse(0,-152,40,10,0,0,TAU);c.fill();c.stroke();
    if(kind=='k'){c.beginPath();c.moveTo(-34,-158);c.bezierCurveTo(-50,-200,-16,-214,0,-196);c.bezierCurveTo(16,-214,50,-200,34,-158);c.fill();c.stroke();c.fillRect(-7,-250,14,54);c.strokeRect(-7,-250,14,54);c.fillRect(-22,-236,44,13);c.strokeRect(-22,-236,44,13)}
    else{c.beginPath();c.moveTo(-36,-158);c.lineTo(-50,-214);c.lineTo(-24,-184);c.lineTo(-14,-226);c.lineTo(0,-190);c.lineTo(14,-226);c.lineTo(24,-184);c.lineTo(50,-214);c.lineTo(36,-158);c.closePath();c.fill();c.stroke();for(const[px,py]of[[-50,-218],[-14,-230],[14,-230],[50,-218]]){c.beginPath();c.arc(px,py,8,0,TAU);c.fill();c.stroke()}}
    c.fillStyle='#ffcf5a';c.fillRect(-26,-140,52,6);c.restore()};
  const small=(x,y,s,col,kind)=>{c.save();c.translate(x,y);c.scale(s,s);const g=col=='w'?lg(c,-40,0,40,0,[[0,'#fffdf6'],[.5,'#e8d8bc'],[1,'#7a6448']]):lg(c,-40,0,40,0,[[0,'#ff6a78'],[.45,'#b8122a'],[1,'#2a0206']]);c.fillStyle=g;
    c.beginPath();c.ellipse(0,0,40,10,0,0,TAU);c.fill();c.beginPath();c.moveTo(-34,-2);c.lineTo(-26,-18);c.lineTo(26,-18);c.lineTo(34,-2);c.fill();
    if(kind=='p'){c.beginPath();c.moveTo(-18,-18);c.quadraticCurveTo(-10,-50,-8,-60);c.lineTo(8,-60);c.quadraticCurveTo(10,-50,18,-18);c.fill();c.beginPath();c.arc(0,-74,17,0,TAU);c.fill()}
    if(kind=='r'){c.fillRect(-20,-90,40,72);c.fillRect(-26,-108,52,20);c.fillStyle='rgba(0,0,0,.35)';for(const x of[-14,4])c.fillRect(x,-108,10,9)}
    if(kind=='n'){c.beginPath();c.moveTo(-22,-18);c.lineTo(-18,-60);c.quadraticCurveTo(-28,-96,6,-120);c.quadraticCurveTo(34,-108,40,-80);c.lineTo(20,-74);c.lineTo(14,-58);c.lineTo(22,-18);c.closePath();c.fill();c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(8,-96,4,0,TAU);c.fill()}
    c.restore()};
  small(W*.16,H*.66,.9,'r','r');small(W*.84,H*.64,.9,'r','n');small(W*.24,H*.95,1.3,'w','p');small(W*.8,H*.98,1.3,'w','n');small(W*.55,H*.6,.7,'r','p');small(W*.12,H*.86,1.1,'w','r');
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=lg(c,W*.36,0,W*.36,H,[[0,'rgba(255,230,200,.25)'],[1,'rgba(255,230,200,0)']]);c.beginPath();c.moveTo(W*.3,0);c.lineTo(W*.42,0);c.lineTo(W*.52,H);c.lineTo(W*.16,H);c.fill();c.restore();
  piece(W*.36,H*.84,1.25,'w','k');piece(W*.66,H*.72,1.05,'r','q');glow(c,W*.66,H*.5,240,'rgba(255,40,60,.3)');
  // move highlights on board
  for(const[x,y,r]of[[W*.5,H*.7,14],[W*.44,H*.6,11],[W*.56,H*.6,11]]){glow(c,x,y,r*4,'rgba(60,200,255,.6)');c.fillStyle='#3ab4ff';c.beginPath();c.ellipse(x,y,r*1.4,r*.6,0,0,TAU);c.fill()}
  finish(c,'rgba(255,60,90,.15)')},
stick(c){
  c.fillStyle=lg(c,0,0,0,H,[[0,'#07040f'],[.5,'#2a0a2a'],[.78,'#8a1a3a'],[1,'#12060c']]);c.fillRect(0,0,W,H);stars(c,120,H*.4);
  glow(c,W*.78,H*.2,300,'rgba(255,210,225,.35)');c.fillStyle=rg(c,W*.77,H*.19,6,80,[[0,'#fff8fa'],[1,'#f0c0cc']]);c.beginPath();c.arc(W*.78,H*.2,78,0,TAU);c.fill();
  for(let x=0;x<W;){const bw=50+R()*90,bh=140+R()*260;c.fillStyle=lg(c,0,H*.78-bh,0,H*.78,[[0,'#1c0a1e'],[1,'#2a0e24']]);c.fillRect(x,H*.78-bh,bw,bh);for(let y=H*.78-bh+10;y<H*.78-8;y+=14)for(let xx=x+6;xx<x+bw-8;xx+=11)if(R()<.2){c.fillStyle=R()<.5?'rgba(255,190,120,.7)':'rgba(120,220,255,.55)';c.fillRect(xx,y,5,7)}x+=bw+5}
  for(const[x,y,col,t]of[[W*.12,H*.36,'#2ae8ff','ARCADE'],[W*.58,H*.3,'#ff2a6a','CRIMZO']]){c.font='bold 34px Arial';const tw=c.measureText(t).width+26;glow(c,x+tw/2,y+24,170,col=='#2ae8ff'?'rgba(42,232,255,.35)':'rgba(255,42,106,.4)');c.save();c.shadowColor=col;c.shadowBlur=22;c.strokeStyle=col;c.lineWidth=4;c.strokeRect(x,y,tw,48);c.fillStyle=col;c.fillText(t,x+13,y+36);c.restore()}
  c.fillStyle=lg(c,0,H*.78,0,H,[[0,'#1a1020'],[1,'#050206']]);c.fillRect(0,H*.78,W,H);
  for(const[x,col]of[[W*.25,'rgba(42,232,255,.22)'],[W*.68,'rgba(255,42,106,.25)']]){c.fillStyle=lg(c,0,H*.78,0,H,[[0,col],[1,'rgba(0,0,0,0)']]);c.fillRect(x-80,H*.78,160,H*.22)}
  // two fighters mid-exchange: hero high kick vs blue rival
  const fig=(pts,col,head,w)=>{for(const [lw,cl] of [[w+8,'rgba(0,0,0,.6)'],[w,col]])for(const p of pts)limb(c,p,lw,cl);c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(head[0],head[1],w*2.1+4,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(head[0],head[1],w*2.1,0,TAU);c.fill()};
  const hx=W*.36,hy=H*.6;
  fig([[[hx,hy],[hx-30,hy-130]],[[hx,hy],[hx-30,hy+70],[hx-40,hy+150]],[[hx,hy],[hx+90,hy-60],[hx+210,hy-120]],[[hx-24,hy-110],[hx-90,hy-80],[hx-80,hy-140]],[[hx-24,hy-110],[hx+20,hy-70],[hx+8,hy-130]]],'#f4f4f4',[hx-40,hy-160],14);
  c.fillStyle='#e11d2e';c.save();c.translate(hx-40,hy-166);c.rotate(-.35);c.fillRect(-32,-6,64,12);c.restore();limb(c,[[hx-70,hy-170],[hx-130,hy-150],[hx-175,hy-170]],7,'#e11d2e');limb(c,[[hx-70,hy-166],[hx-120,hy-130],[hx-150,hy-136]],6,'#e11d2e');
  const ex=W*.66,ey=H*.6;
  fig([[[ex,ey],[ex+40,ey-120]],[[ex,ey],[ex+30,ey+80],[ex+50,ey+150]],[[ex,ey],[ex-40,ey+70],[ex-30,ey+150]],[[ex+34,ey-100],[ex+90,ey-60],[ex+110,ey-120]],[[ex+34,ey-100],[ex-10,ey-140],[ex-60,ey-130]]],'#3a7ae8',[ex+56,ey-150],14);
  // impact flash at the kick
  const ix=hx+214,iy=hy-124;glow(c,ix,iy,220,'rgba(255,240,200,.9)');c.save();c.strokeStyle='#ffd34a';c.lineWidth=6;c.lineCap='round';for(let i=0;i<12;i++){const a=i/12*TAU;c.beginPath();c.moveTo(ix+Math.cos(a)*30,iy+Math.sin(a)*30);c.lineTo(ix+Math.cos(a)*(70+R()*50),iy+Math.sin(a)*(70+R()*50));c.stroke()}c.restore();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,220,160,.5)';c.lineWidth=18;c.lineCap='round';c.beginPath();c.arc(hx,hy,200,-1.9,-.6);c.stroke();c.restore();
  c.save();c.strokeStyle='rgba(190,200,230,.35)';c.lineWidth=2;for(let i=0;i<160;i++){const x=R()*W,y=R()*H;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+26);c.stroke()}c.restore();
  finish(c,'rgba(255,40,120,.15)')},
moto(c){
  c.fillStyle=lg(c,0,0,0,H*.55,[[0,'#2a3a8a'],[.6,'#ff7a5a'],[1,'#ffd08a']]);c.fillRect(0,0,W,H);
  const hy=H*.46;glow(c,W*.24,hy-20,300,'rgba(255,220,160,.9)');c.fillStyle='#fff3d8';c.beginPath();c.arc(W*.24,hy-20,44,0,TAU);c.fill();
  for(let i=0;i<5;i++)cloud(c,R()*W,H*.1+R()*H*.18,40+R()*50,'rgba(255,220,200,.8)','rgba(200,120,130,.7)',.8);
  c.fillStyle='#6a4a7a';c.beginPath();c.moveTo(0,hy);for(let x=0;x<=W;x+=20)c.lineTo(x,hy-30-34*Math.sin(x*.007)-14*Math.sin(x*.03));c.lineTo(W,hy);c.fill();
  c.fillStyle=lg(c,0,hy,0,H,[[0,'#3a6a2a'],[1,'#1f4a18']]);c.fillRect(0,hy,W,H-hy);
  c.fillStyle='#2a2a32';c.fillRect(W*.62,hy-60,W*.38,60);for(let i=0;i<260;i++){c.fillStyle=['#ff4757','#ffd34a','#fff','#4a8aff'][i%4];c.fillRect(W*.62+R()*W*.38,hy-56+R()*50,3,4)}
  // banked corner
  c.fillStyle='#45454d';c.beginPath();c.moveTo(W*.46,hy);c.bezierCurveTo(W*.7,hy+30,W*1.1,H*.7,W*1.2,H);c.lineTo(-W*.2,H);c.bezierCurveTo(W*.1,H*.75,W*.3,hy+20,W*.42,hy);c.fill();
  for(let i=0;i<26;i++){const k=i/26,x=W*.42+(-W*.2-W*.42)*Math.pow(k,1.2)+Math.sin(k*2.6)*W*.08,y=hy+(H-hy)*Math.pow(k,1.5);c.fillStyle=i%2?'#e11d2e':'#fff';c.beginPath();c.ellipse(x,y,8+k*70,2+k*18,-.25,0,TAU);c.fill()}
  // rider knee-down, front view, leaning hard into a left-hander
  const gx=W*.6,gy=H*.95,sc=1.5,ln=-.8;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(gx-40,gy,190,24,0,0,TAU);c.fill();
  c.save();c.translate(gx,gy);c.rotate(ln);c.scale(sc,sc);
  c.fillStyle=lg(c,-16,0,16,0,[[0,'#050506'],[.5,'#2a2a30'],[1,'#050506']]);c.beginPath();c.roundRect(-15,-74,30,74,12);c.fill();c.fillStyle='#e11d2e';c.fillRect(-15,-40,3,10);c.fillRect(12,-40,3,10);
  c.strokeStyle='#d8b040';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-18,-44);c.lineTo(-24,-116);c.moveTo(18,-44);c.lineTo(24,-116);c.stroke();
  c.fillStyle='#c8142a';c.beginPath();c.moveTo(-22,-74);c.quadraticCurveTo(0,-92,22,-74);c.lineTo(18,-66);c.quadraticCurveTo(0,-80,-18,-66);c.fill();
  c.fillStyle=lg(c,-60,0,60,0,[[0,'#8a0a18'],[.45,'#ff4a5c'],[1,'#7a0814']]);c.beginPath();c.moveTo(-62,-112);c.quadraticCurveTo(-74,-166,-40,-200);c.lineTo(40,-200);c.quadraticCurveTo(74,-166,62,-112);c.quadraticCurveTo(0,-94,-62,-112);c.fill();
  c.fillStyle='#fff';c.beginPath();c.moveTo(-8,-200);c.lineTo(8,-200);c.lineTo(4,-104);c.lineTo(-4,-104);c.fill();
  for(const sd of[-1,1]){c.save();c.translate(sd*30,-138);c.rotate(sd*.35);glow(c,0,0,40,'rgba(200,240,255,.8)');c.fillStyle='#e8fbff';c.beginPath();c.ellipse(0,0,15,6,0,0,TAU);c.fill();c.restore()}
  c.fillStyle='#f4f4f4';c.beginPath();c.arc(0,-168,15,0,TAU);c.fill();c.fillStyle='#14141a';c.font='bold 18px Arial';c.textAlign='center';c.fillText('7',0,-162);
  c.fillStyle='rgba(30,44,60,.85)';c.beginPath();c.moveTo(-36,-200);c.quadraticCurveTo(0,-236,36,-200);c.fill();
  // rider: shoulders, arms to the bars, inside knee out with a slider
  c.fillStyle='#b0101e';c.beginPath();c.ellipse(0,-226,62,26,0,0,TAU);c.fill();
  limb(c,[[-50,-222],[-74,-196],[-56,-186]],16,'#c8142a');limb(c,[[50,-222],[74,-196],[56,-186]],16,'#c8142a');
  limb(c,[[-30,-150],[-118,-104],[-104,-40]],22,'#c8142a');limb(c,[[30,-150],[66,-120],[54,-92]],20,'#a00c1a');
  c.fillStyle='#f4f4f4';c.beginPath();c.ellipse(-120,-100,12,8,-.5,0,TAU);c.fill();limb(c,[[-104,-44],[-96,-30]],14,'#18181c');
  c.fillStyle=rg(c,-10,-270,3,38,[[0,'#fff'],[.35,'#ffd34a'],[1,'#9a7008']]);c.beginPath();c.arc(0,-258,34,0,TAU);c.fill();c.fillStyle='rgba(10,10,14,.92)';c.beginPath();c.ellipse(0,-254,26,12,0,0,TAU);c.fill();c.fillStyle='rgba(120,190,255,.45)';c.beginPath();c.ellipse(-8,-258,10,4,0,0,TAU);c.fill();
  c.fillStyle='#e11d2e';c.fillRect(-4,-292,8,22);
  c.restore();
  // sparks from the knee slider scraping the tarmac
  {const k=[-120*sc,-100*sc],x=gx+k[0]*Math.cos(ln)-k[1]*Math.sin(ln),y=gy+k[0]*Math.sin(ln)+k[1]*Math.cos(ln);glow(c,x,y,90,'rgba(255,200,90,.9)');c.save();c.strokeStyle='#ffd34a';c.lineCap='round';for(let i=0;i<26;i++){const a=Math.PI*.55+R()*.9,l=30+R()*120;c.lineWidth=1+R()*3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l*-1,y+Math.sin(a)*l*.4);c.stroke()}c.restore()}
  speed(c,W*.56,hy,80,'#fff',.3);
  finish(c,'rgba(255,120,80,.15)')},
formula(c){
  c.fillStyle=lg(c,0,0,0,H*.55,[[0,'#1e4a9a'],[.7,'#ff9a5a'],[1,'#ffd08a']]);c.fillRect(0,0,W,H);
  const hy=H*.5;glow(c,W*.7,hy-30,260,'rgba(255,210,150,.9)');c.fillStyle='#fff3d8';c.beginPath();c.arc(W*.7,hy-30,40,0,TAU);c.fill();
  c.fillStyle='#5a4a6a';c.beginPath();c.moveTo(0,hy);for(let x=0;x<=W;x+=20)c.lineTo(x,hy-40-30*Math.sin(x*.01)-20*Math.sin(x*.03));c.lineTo(W,hy);c.fill();
  c.fillStyle=lg(c,0,hy,0,H,[[0,'#3a6a2a'],[1,'#2a5a20']]);c.fillRect(0,hy,W,H-hy);
  // track sweeping into a corner
  c.fillStyle='#4a4a52';c.beginPath();c.moveTo(W*.42,hy);c.bezierCurveTo(W*.6,hy+20,W*.2,H*.75,-200,H);c.lineTo(W+400,H);c.bezierCurveTo(W*.9,H*.7,W*.75,hy+10,W*.5,hy);c.fill();
  for(let i=0;i<22;i++){const k=i/22,x=W*.42+(-200-W*.42)*Math.pow(k,1.3)+Math.sin(k*3)*W*.12,y=hy+(H-hy)*Math.pow(k,1.6);c.fillStyle=i%2?'#e11d2e':'#fff';c.beginPath();c.ellipse(x,y,6+k*60,2+k*16,-.3,0,TAU);c.fill()}
  // grandstand
  c.fillStyle='#2a2a32';c.fillRect(W*.62,hy-70,W*.36,70);for(let i=0;i<300;i++){c.fillStyle=['#ff4757','#ffd34a','#fff','#4a8aff'][i%4];c.fillRect(W*.62+R()*W*.36,hy-64+R()*56,3,4)}c.fillStyle='#e11d2e';c.fillRect(W*.62,hy-80,W*.36,10);
  // formula car, 3/4 front view
  c.save();c.translate(W*.5,H*.8);const s=2.1;c.scale(s,s);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,40,190,26,0,0,TAU);c.fill();
  const tyre=(x,y,w,h)=>{c.fillStyle=lg(c,x-w/2,0,x+w/2,0,[[0,'#08080a'],[.5,'#2a2a30'],[1,'#08080a']]);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,10);c.fill();c.fillStyle='#e11d2e';c.fillRect(x-w/2,y-3,w,4)};
  tyre(-150,6,52,64);tyre(150,6,52,64);
  c.fillStyle=lg(c,0,-40,0,30,[[0,'#ff4a5c'],[1,'#8a0a18']]);c.beginPath();c.moveTo(-120,20);c.lineTo(-90,-26);c.lineTo(90,-26);c.lineTo(120,20);c.closePath();c.fill();
  c.fillStyle='#14141a';c.beginPath();c.moveTo(-34,-26);c.lineTo(-22,-66);c.lineTo(22,-66);c.lineTo(34,-26);c.fill();c.fillStyle='#ffd34a';c.beginPath();c.arc(0,-58,14,Math.PI,TAU);c.fill();c.fillStyle='#111';c.fillRect(-12,-60,24,6);
  c.strokeStyle='#202026';c.lineWidth=6;c.beginPath();c.moveTo(-26,-40);c.quadraticCurveTo(0,-84,26,-40);c.moveTo(0,-74);c.lineTo(0,-40);c.stroke();
  c.fillStyle='#fff';c.fillRect(-100,-112,200,14);c.fillStyle='#e11d2e';c.fillRect(-104,-118,10,60);c.fillRect(94,-118,10,60);c.fillStyle='#fff';c.font='bold 11px Arial';c.textAlign='center';c.fillText('CRIMZO',0,-101);
  c.fillStyle=lg(c,0,0,0,30,[[0,'#ff4a5c'],[1,'#8a0a18']]);c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.lineTo(8,36);c.lineTo(-8,36);c.fill();
  c.fillStyle='#fff';c.fillRect(-170,30,340,10);c.fillStyle='#e11d2e';c.fillRect(-172,22,12,22);c.fillRect(160,22,12,22);
  tyre(-120,30,40,44);tyre(120,30,40,44);c.restore();
  speed(c,W*.5,hy,70,'#fff',.3);
  finish(c,'rgba(255,120,80,.15)')},
};
const cache={};
const IMG={supercar:'img/supercar-cover.webp',knight:'img/knight-cover.webp',plane:'img/plane-cover.webp',formula:'img/formula-cover.webp',moto:'img/moto-cover.webp',stick:'img/stick-cover.webp',chess:'img/chess-cover.webp',match:'img/match-cover.webp',golf:'img/golf-cover.webp',range:'img/range-cover.webp'};
CRIMZO.poster=id=>{if(IMG[id])return IMG[id];if(cache[id])return cache[id];if(!P[id])return null;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');seed=[...id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%2147483646+1;
  try{P[id](c);grade(c)}catch(e){console.error(e);return null}return cache[id]=cv.toDataURL('image/jpeg',.86)};
})();
