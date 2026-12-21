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
};
const cache={};
CRIMZO.poster=id=>{if(cache[id])return cache[id];if(!P[id])return null;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');seed=[...id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%2147483646+1;
  try{P[id](c)}catch(e){console.error(e);return null}return cache[id]=cv.toDataURL('image/jpeg',.86)};
})();
