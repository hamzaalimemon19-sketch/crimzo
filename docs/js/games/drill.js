// Drill Rush: dig ever deeper through layers of earth. Dodge boulders, lava and bedrock, grab gems and fuel.
function drill(api){
  const W=CRIMZO.wide?1080:480,H=720,DY=230,WS=W/480,OX=(W-480)/2,LH=2200,TAU=Math.PI*2,{mk,lg,rg,glow,noise}=GFX;
  const LAY=[{n:'TOPSOIL',a:'#7a5030',b:'#4a2c16',sp:'#9a6a44',dk:'#2e1a0c'},{n:'RED CLAY',a:'#a8583a',b:'#6a2a18',sp:'#d08050',dk:'#401608'},{n:'GRANITE',a:'#6a6a76',b:'#3a3a46',sp:'#9a9aa8',dk:'#22222a'},
    {n:'CRYSTAL CAVES',a:'#33306a',b:'#1a1840',sp:'#8a7aff',dk:'#0e0c24'},{n:'MAGMA DEPTHS',a:'#5a2016',b:'#2a0a08',sp:'#ff7a3a',dk:'#180404'}];
  const TEX=LAY.map((L,li)=>mk(W,480,(c)=>{c.fillStyle=L.b;c.fillRect(0,0,W,480);
    const wrap=(fn)=>{for(const dy of[-480,0,480])for(const dx of[-W,0,W]){c.save();c.translate(dx,dy);fn();c.restore()}};
    for(let i=0;i<18;i++){const x=Math.random()*W,y=Math.random()*480,r=90+Math.random()*90;wrap(()=>{c.fillStyle=rg(c,x,y,0,r,[[0,L.a],[1,L.a+'00']]);c.fillRect(x-r,y-r,r*2,r*2)})}
    for(let i=0;i<30;i++){const x=Math.random()*W,y=Math.random()*480,r=30+Math.random()*80;wrap(()=>{c.fillStyle=rg(c,x,y,0,r,[[0,i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)'],[1,'rgba(0,0,0,0)']]);c.fillRect(x-r,y-r,r*2,r*2)})}
    for(let i=0;i<li*3+6;i++){const y=Math.random()*480;c.strokeStyle=`rgba(0,0,0,${.1+Math.random()*.12})`;c.lineWidth=1+Math.random()*3;wrap(()=>{c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=20)c.lineTo(x,y+Math.sin(x*.02+i)*8);c.stroke()})}
    for(let i=0;i<260;i++){const x=Math.random()*W,y=Math.random()*480,rx=2+Math.random()*7,ry=rx*(.5+Math.random()*.4),a=Math.random()*3;wrap(()=>{c.fillStyle=GFX.shade(L.sp.length==7?L.sp:'#888888',(Math.random()-.6)*.6);c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(x-rx*.3,y-ry*.3,rx*.4,ry*.3,a,0,TAU);c.fill()})}
    if(li==0)for(let i=0;i<40;i++){const x=Math.random()*W,y=Math.random()*480;c.strokeStyle='rgba(200,170,120,.35)';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y+10,x+2,y+20);c.quadraticCurveTo(x-6,y+28,x+4,y+34);c.stroke()}
    if(li==3)for(let i=0;i<26;i++){const x=Math.random()*W,y=Math.random()*480,s=4+Math.random()*10,col=['#8a7aff','#5ad4ff','#ff7ad8'][i%3];wrap(()=>{c.fillStyle=col;c.globalAlpha=.75;c.beginPath();c.moveTo(x,y-s*1.6);c.lineTo(x+s*.5,y);c.lineTo(x,y+s*.4);c.lineTo(x-s*.5,y);c.fill();c.globalAlpha=1})}
    if(li==4)for(let i=0;i<14;i++){let x=Math.random()*W,y=Math.random()*480;c.strokeStyle='rgba(255,120,40,.55)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*40;y+=Math.random()*24;c.lineTo(x,y)}c.stroke()}
    noise(c,W,480,3000,['rgba(0,0,0,.18)','rgba(255,255,255,.06)'],1,2)}));
  const PAT=[];
  const SKY=mk(W,DY+6,(c)=>{c.fillStyle=lg(c,0,0,0,DY,[[0,'#ff9a6a'],[.5,'#e8506a'],[1,'#7a1e3a']]);c.fillRect(0,0,W,DY+6);c.fillStyle=rg(c,360,120,10,90,[[0,'rgba(255,240,200,1)'],[.3,'rgba(255,200,150,.6)'],[1,'rgba(255,200,150,0)']]);c.fillRect(0,0,W,DY);
    c.fillStyle='#5a1a30';c.beginPath();c.moveTo(0,DY);for(let x=0;x<=W;x+=10)c.lineTo(x,DY-60-Math.abs(Math.sin(x*.012))*50);c.lineTo(W,DY);c.fill();c.fillStyle='#3a0e20';c.beginPath();c.moveTo(0,DY);for(let x=0;x<=W;x+=10)c.lineTo(x,DY-30-Math.abs(Math.sin(x*.02+2))*30);c.lineTo(W,DY);c.fill();
    c.fillStyle='#3a6a20';c.fillRect(0,DY-6,W,10);for(let x=0;x<W;x+=3){c.strokeStyle=x%2?'#5a9a30':'#2a5a14';c.beginPath();c.moveTo(x,DY);c.lineTo(x+1,DY-6-Math.random()*8);c.stroke()}});
  const ROCK=[0,1,2].map(v=>mk(100,100,(c)=>{const n=9,pts=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=38+Math.random()*10;pts.push([50+Math.cos(a)*r,50+Math.sin(a)*r])}
    c.fillStyle='rgba(0,0,0,.4)';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+3,y+5):c.moveTo(x+3,y+5));c.fill();
    c.fillStyle=rg(c,36,32,4,56,[[0,'#b8b0a4'],[.5,'#6a645c'],[1,'#2a2622']]);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.strokeStyle='#1a1612';c.lineWidth=2;c.stroke();
    c.strokeStyle='rgba(20,16,12,.7)';c.lineWidth=1.5;for(let k=0;k<4;k++){let x=30+Math.random()*40,y=30+Math.random()*40;c.beginPath();c.moveTo(x,y);for(let j=0;j<3;j++){x+=(Math.random()-.5)*20;y+=(Math.random()-.5)*20;c.lineTo(x,y)}c.stroke()}
    c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(36,30,12,6,-.6,0,TAU);c.fill()}));
  const GEM={coal:{v:10,c:'#3a3a40',g:'rgba(200,200,220,.5)'},iron:{v:20,c:'#d8a878',g:'rgba(255,200,150,.7)'},gold:{v:40,c:'#ffd23a',g:'rgba(255,220,80,.9)'},ruby:{v:80,c:'#ff2a4a',g:'rgba(255,60,90,.9)'},diamond:{v:150,c:'#a8f0ff',g:'rgba(160,240,255,.95)'}};
  const GSP={};for(const k in GEM){const g=GEM[k];GSP[k]=mk(40,40,(c)=>{c.translate(20,20);const s=k=='coal'?11:10;c.fillStyle=g.c;c.beginPath();c.moveTo(0,-s);c.lineTo(s,-s*.3);c.lineTo(s*.6,s);c.lineTo(-s*.6,s);c.lineTo(-s,-s*.3);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.moveTo(0,-s);c.lineTo(s,-s*.3);c.lineTo(0,-s*.1);c.lineTo(-s,-s*.3);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(0,-s*.1);c.lineTo(s*.6,s);c.lineTo(-s*.6,s);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();c.moveTo(0,-s);c.lineTo(s,-s*.3);c.lineTo(s*.6,s);c.lineTo(-s*.6,s);c.lineTo(-s,-s*.3);c.closePath();c.stroke()})}
  const GL={w:glow('rgba(255,240,200,.95)'),o:glow('rgba(255,120,40,.95)'),b:glow('rgba(120,200,255,.95)'),g:glow('rgba(120,255,140,.95)')},GG={};for(const k in GEM)GG[k]=glow(GEM[k].g);
  const DK=mk(W,H),dk=DK.getContext('2d');
  // drill machine body, pre-drawn at 3x (origin: x centre, y=0 is the bit collar)
  const DS=3,BODY=mk(70*DS,96*DS,(c)=>{c.scale(DS,DS);c.translate(35,80);
    // hydraulic arms to the bit
    for(const sx of[-1,1]){c.fillStyle=lg(c,sx*12-2,0,sx*12+2,0,[[0,'#4a4c55'],[.5,'#d8dce6'],[1,'#3a3c44']]);c.fillRect(sx*12-2,2,4,10);c.fillStyle='#2a2a30';c.fillRect(sx*12-3,0,6,3)}
    // main hull
    c.fillStyle=lg(c,-20,0,20,0,[[0,'#5a0610'],[.18,'#b3101f'],[.42,'#ff4a5c'],[.6,'#e11d2e'],[1,'#4a040c']]);c.beginPath();c.moveTo(-14,-56);c.lineTo(14,-56);c.lineTo(20,-48);c.lineTo(20,4);c.lineTo(15,10);c.lineTo(-15,10);c.lineTo(-20,4);c.lineTo(-20,-48);c.closePath();c.fill();
    c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1;c.stroke();
    // side armour plates
    for(const sx of[-1,1]){c.fillStyle=lg(c,0,-46,0,0,[[0,'rgba(255,255,255,.16)'],[1,'rgba(0,0,0,.25)']]);c.beginPath();c.roundRect(sx>0?12:-19,-46,7,40,2);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.6;c.stroke();
      c.fillStyle='rgba(255,255,255,.45)';for(let y=-43;y<-8;y+=8)c.fillRect(sx>0?15:-16,y,1,1)}
    // panel lines + rivets
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.7;c.beginPath();c.moveTo(-12,-18);c.lineTo(12,-18);c.moveTo(-12,-48);c.lineTo(12,-48);c.stroke();
    c.fillStyle='rgba(255,220,220,.5)';for(let x=-10;x<=10;x+=5){c.fillRect(x,-16.5,1,1);c.fillRect(x,-50,1,1)}
    // top highlight
    c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(-13,-55);c.lineTo(13,-55);c.lineTo(15,-52);c.lineTo(-15,-52);c.fill();
    // hazard band
    c.save();c.beginPath();c.rect(-20,-8,40,7);c.clip();c.fillStyle='#ffc21a';c.fillRect(-20,-8,40,7);c.fillStyle='#1d1b17';for(let x=-30;x<30;x+=7){c.beginPath();c.moveTo(x,-8);c.lineTo(x+3.5,-8);c.lineTo(x+10.5,-1);c.lineTo(x+7,-1);c.fill()}c.restore();
    c.fillStyle='rgba(0,0,0,.4)';c.fillRect(-20,-1,40,1.4);
    // cockpit: window frame, pilot, glass
    c.fillStyle='#2a2a30';c.beginPath();c.arc(0,-33,11.5,0,TAU);c.fill();c.fillStyle='#c8ccd8';c.beginPath();c.arc(0,-33,10.5,0,TAU);c.fill();
    c.fillStyle=rg(c,-3,-37,1,10,[[0,'#7ab8e0'],[.6,'#2a5a80'],[1,'#0c2238']]);c.beginPath();c.arc(0,-33,9,0,TAU);c.fill();
    c.save();c.beginPath();c.arc(0,-33,9,0,TAU);c.clip();c.fillStyle='#ffd23a';c.beginPath();c.arc(0,-31,5,Math.PI,0);c.fill();c.fillRect(-5,-31,10,1.5);c.fillStyle='#1a1a20';c.fillRect(-3.4,-30,6.8,2.4);c.fillStyle='#e11d2e';c.beginPath();c.ellipse(0,-23,7,4,0,0,TAU);c.fill();c.restore();
    c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-4,-37,4,1.8,-.6,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(4,-28,2.4,1,-.6,0,TAU);c.fill();
    for(let a=0;a<TAU;a+=TAU/8){c.fillStyle='#55555e';c.beginPath();c.arc(Math.cos(a)*10.5,-33+Math.sin(a)*10.5,.8,0,TAU);c.fill()}
    // exhaust stacks
    for(const sx of[-1,1]){c.fillStyle=lg(c,sx*10-3,0,sx*10+3,0,[[0,'#2a2a30'],[.5,'#8a8a96'],[1,'#22222a']]);c.fillRect(sx*10-3,-66,6,12);c.fillStyle='#111';c.fillRect(sx*10-3.8,-68,7.6,3);c.fillStyle='rgba(255,140,60,.5)';c.fillRect(sx*10-2,-68,4,1.2)}
    // headlamps
    for(const sx of[-1,1]){c.fillStyle='#2a2a30';c.beginPath();c.arc(sx*13,5,3.4,0,TAU);c.fill();c.fillStyle=rg(c,sx*13,5,0,2.8,[[0,'#ffffff'],[1,'#ffd88a']]);c.beginPath();c.arc(sx*13,5,2.6,0,TAU);c.fill()}
    // logo
    c.fillStyle='rgba(255,255,255,.85)';c.font='bold 5px sans-serif';c.textAlign='center';c.fillText('CRIMZO',0,-11)});
  const ROCK2=[0,1,2].map(v=>mk(110,110,(c)=>{const n=11,pts=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=38+Math.random()*12;pts.push([55+Math.cos(a)*r,55+Math.sin(a)*r])}
    const path=(dx=0,dy=0)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.closePath()};
    for(let k=3;k>0;k--){c.fillStyle=`rgba(0,0,0,${.18})`;path(k*1.5,k*2.2);c.fill()}
    path();c.fillStyle=rg(c,40,36,4,60,[[0,'#cfc7b8'],[.35,'#8a8276'],[.75,'#4a443c'],[1,'#24201c']]);c.fill();c.save();c.clip();
    // facets
    for(let i=0;i<7;i++){const a=Math.random()*TAU,r=10+Math.random()*25,x=55+Math.cos(a)*r,y=55+Math.sin(a)*r;c.fillStyle=Math.random()<.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.16)';c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*36,y+(Math.random()-.5)*36);c.lineTo(x+(Math.random()-.5)*36,y+(Math.random()-.5)*36);c.fill()}
    noise(c,110,110,500,['rgba(0,0,0,.2)','rgba(255,255,255,.12)'],1,2.4);
    if(v==1){c.fillStyle='rgba(90,140,60,.55)';for(let i=0;i<5;i++){c.beginPath();c.arc(30+Math.random()*30,25+Math.random()*20,4+Math.random()*6,0,TAU);c.fill()}}
    if(v==2){c.fillStyle='#ffd23a';for(let i=0;i<9;i++){const x=30+Math.random()*50,y=30+Math.random()*50;c.fillRect(x,y,2,2)}}
    c.fillStyle=lg(c,0,90,0,110,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);c.fillRect(0,0,110,110);c.restore();
    path();c.strokeStyle='#14110e';c.lineWidth=2;c.stroke();
    c.strokeStyle='rgba(20,16,12,.75)';c.lineWidth=1.4;for(let k=0;k<4;k++){let x=40+Math.random()*30,y=40+Math.random()*30;c.beginPath();c.moveTo(x,y);for(let j=0;j<3;j++){x+=(Math.random()-.5)*22;y+=(Math.random()-.5)*22;c.lineTo(x,y)}c.stroke()}
    c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(40,32,13,6,-.6,0,TAU);c.fill()}));
  // underground decorations (no collisions): fossils, bones, roots, crystals, pipes, magma vents
  const DECO={
    root:mk(120,90,(c)=>{c.strokeStyle='#5a3a1e';c.lineCap='round';const br=(x,y,a,l,w)=>{if(w<.6)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a+.4)*l*.5,y+Math.sin(a+.4)*l*.5,x2,y2);c.stroke();br(x2,y2,a+(Math.random()-.5)*.9,l*.7,w*.65);if(Math.random()<.6)br(x2,y2,a+(Math.random()-.5)*1.6,l*.55,w*.5)};br(60,0,Math.PI/2,30,5)}),
    ammo:mk(60,60,(c)=>{c.translate(30,30);c.fillStyle='rgba(210,190,150,.55)';c.strokeStyle='rgba(90,70,40,.7)';c.lineWidth=1.4;c.beginPath();for(let a=0;a<TAU*2.6;a+=.15){const r=2+a*2.6;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke();for(let a=.5;a<TAU*2.6;a+=.6){const r=2+a*2.6;c.beginPath();c.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8);c.lineTo(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12);c.stroke()}}),
    fish:mk(90,40,(c)=>{c.strokeStyle='rgba(225,210,180,.6)';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(12,20);c.lineTo(70,20);c.stroke();for(let x=22;x<66;x+=6){c.beginPath();c.moveTo(x,20);c.quadraticCurveTo(x+3,12,x+1,7);c.moveTo(x,20);c.quadraticCurveTo(x+3,28,x+1,33);c.stroke()}
      c.beginPath();c.arc(10,20,7,0,TAU);c.stroke();c.fillStyle='rgba(30,20,10,.7)';c.beginPath();c.arc(8,18,2,0,TAU);c.fill();c.beginPath();c.moveTo(70,20);c.lineTo(84,10);c.lineTo(80,20);c.lineTo(84,30);c.closePath();c.stroke()}),
    bone:mk(70,30,(c)=>{c.fillStyle='rgba(230,220,195,.65)';c.fillRect(14,12,42,6);for(const x of[12,58])for(const y of[10,20]){c.beginPath();c.arc(x,y,5,0,TAU);c.fill()}}),
    pipe:mk(140,40,(c)=>{c.fillStyle=lg(c,0,8,0,30,[[0,'#3a3a40'],[.35,'#9a9aa8'],[1,'#22222a']]);c.fillRect(0,10,140,18);c.fillStyle='rgba(120,60,20,.5)';for(let i=0;i<8;i++)c.fillRect(Math.random()*140,10+Math.random()*16,6,3);for(const x of[30,100]){c.fillStyle='#55555e';c.fillRect(x,6,10,26);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x,6,10,2)}}),
    crys:mk(80,80,(c)=>{c.translate(40,72);const cols=['#8a7aff','#5ad4ff','#ff7ad8'];for(let i=0;i<7;i++){const a=-Math.PI/2+(Math.random()-.5)*1.4,l=18+Math.random()*40,w=4+Math.random()*5,col=cols[i%3];c.save();c.rotate(a+Math.PI/2);
      c.fillStyle=lg(c,-w,0,w,0,[[0,GFX.shade(col,-.4)],[.5,col],[1,GFX.shade(col,.5)]]);c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-l);c.lineTo(0,-l-w*1.6);c.lineTo(w,-l);c.lineTo(w,0);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-w*.3,-l,w*.35,l);c.restore()}
      c.fillStyle='#2a2650';c.beginPath();c.ellipse(0,0,22,6,0,0,TAU);c.fill()}),
    vent:mk(70,50,(c)=>{c.fillStyle='#1a0a06';c.beginPath();c.ellipse(35,30,30,14,0,0,TAU);c.fill();c.fillStyle=rg(c,35,30,2,22,[[0,'#ffe08a'],[.4,'#ff7a1a'],[1,'rgba(200,30,10,0)']]);c.beginPath();c.ellipse(35,30,22,9,0,0,TAU);c.fill()})};
  const DGL={crys:glow('rgba(150,120,255,.8)'),vent:glow('rgba(255,110,30,.9)')};
  const decoFor=L=>{const li=L%LAY.length;return li==0?['root','root','bone','pipe']:li==1?['ammo','fish','bone']:li==2?['ammo','fish','pipe']:li==3?['crys','crys','ammo']:['vent','vent','bone']};
  // ---------- state ----------
  let drg=null,x,vx,d,sp,hearts,fuel,objs,parts,trail,spawnD,keys,tx,inv,shield,magnet,turbo,t,gemsN,lastM,banner,curL,shake,endT,bitA;
  // ---------- coins + upgrade shop ----------
  const UP=[{k:'tank',n:'⛽ BIG FUEL TANK',s:'More fuel to start with',p:[80,200,400]},{k:'eco',n:'⚙ ECO ENGINE',s:'Uses fuel more slowly',p:[80,200,400]},{k:'armor',n:'❤ ARMOUR',s:'+1 heart each level',p:[100,250,500]},{k:'mag',n:'🧲 START MAGNET',s:'Magnet on at the start',p:[60,150,300]}];
  const COINV={coal:1,iron:2,gold:4,ruby:8,diamond:15};
  let dcoins=+store.get('drill-coins',0)||0,lv=store.get('drill-up',{});if(typeof lv!='object'||!lv)lv={};const L_=k=>lv[k]|0;
  let mode='shop',runC=0,shopMsg=null,maxH=3,FMAX=100;const saveD=()=>store.set('drill-coins',dcoins);
  const UB=i=>({x:OX+24+(i%2)*222,y:212+(i>>1)*150,w:210,h:136}),GOB={x:W/2-140,y:536,w:280,h:70};
  const inB=(b,px,py)=>px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h;
  const startRun=()=>{mode='play';maxH=DIFF.p(5,3,2)+L_('armor');hearts=maxH;FMAX=100+[0,30,60,100][L_('tank')];fuel=FMAX;magnet=[0,10,20,30][L_('mag')];runC=0;banner={t:'DIG!',s:'Steer with ← → or the mouse / your finger',l:3};SFX.tone(660,.1,.12,'sine',990)};
  const buy=i=>{const u=UP[i],l=L_(u.k);if(l>=3){shopMsg={s:'Already maxed out!',t:2};return}const pr=u.p[l];if(dcoins<pr){shopMsg={s:'Need '+(pr-dcoins)+' more coins',t:2};SFX.tone(160,.15,.12,'square');return}
    dcoins-=pr;saveD();lv[u.k]=l+1;store.set('drill-up',lv);shopMsg={s:u.n.slice(2)+' level '+(l+1)+'!',t:2};SFX.tone(880,.15,.15,'triangle',1320)};
  const coinI=(c,x,y,r)=>{c.fillStyle='#b8860b';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='#ffd23a';c.beginPath();c.arc(x,y,r*.82,0,TAU);c.fill();c.fillStyle='#fff2a0';c.beginPath();c.arc(x-r*.25,y-r*.25,r*.3,0,TAU);c.fill();c.fillStyle='#b8860b';c.font=`bold ${r}px sans-serif`;c.textAlign='center';c.fillText('C',x,y+r*.36)};
  const drawShop=c=>{c.fillStyle='rgba(8,3,6,.82)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='32px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=18;c.fillText('DRILL WORKSHOP',W/2,74);c.shadowBlur=0;
    c.font='14px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('Every gem you dig up gives coins. Upgrade your drill!',W/2,102);
    c.fillStyle='#ffd34a';c.font='bold 13px Outfit,sans-serif';c.fillText('Coal 1 · Iron 2 · Gold 4 · Ruby 8 · Diamond 15  · +1 per 50 m',W/2,124);
    coinI(c,W/2-50,166,16);c.fillStyle='#ffd34a';c.font='30px "Russo One",sans-serif';c.textAlign='left';c.fillText(dcoins,W/2-26,177);
    UP.forEach((u,i)=>{const b=UB(i),l=L_(u.k),pr=l<3?u.p[l]:0;c.fillStyle='rgba(24,8,12,.94)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,14);c.fill();c.strokeStyle=l<3&&dcoins>=pr?'#ff4757':'rgba(225,29,46,.35)';c.lineWidth=l<3&&dcoins>=pr?2:1.2;c.stroke();
      c.textAlign='center';c.fillStyle='#fff';c.font='16px "Russo One",sans-serif';c.fillText(u.n,b.x+b.w/2,b.y+30);c.font='12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(u.s,b.x+b.w/2,b.y+50);
      for(let k=0;k<3;k++){c.fillStyle=k<l?'#ff3b4e':'rgba(255,255,255,.14)';c.beginPath();c.roundRect(b.x+30+k*52,b.y+66,46,12,6);c.fill()}
      c.font='bold 14px Outfit,sans-serif';c.fillStyle=l>=3?'#6cff9a':dcoins>=pr?'#ffd34a':'#8a6a70';c.fillText(l>=3?'MAXED ✓':'UPGRADE · '+pr+' 🪙',b.x+b.w/2,b.y+112)});
    const g=GOB;c.fillStyle=lg(c,0,g.y,0,g.y+g.h,[[0,'#ff4a5c'],[1,'#b3101f']]);c.beginPath();c.roundRect(g.x,g.y,g.w,g.h,35);c.fill();c.fillStyle='#fff';c.font='28px "Russo One",sans-serif';c.textAlign='center';c.fillText('DIG! ›',W/2,g.y+46);
    c.font='13px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('Tap an upgrade to buy it · Space to start',W/2,632);
    if(shopMsg&&shopMsg.t>0){c.fillStyle='rgba(10,4,6,.95)';c.beginPath();c.roundRect(60,650,W-120,36,18);c.fill();c.fillStyle='#ffd34a';c.font='bold 15px Outfit,sans-serif';c.fillText(shopMsg.s,W/2,674)}c.textAlign='left'};
  const reset=()=>{mode='shop';shopMsg=null;x=W/2;vx=0;d=-40;sp=0;hearts=DIFF.p(5,3,2);fuel=100;objs=[];parts=[];trail=[];spawnD=420;keys={};tx=null;inv=0;shield=0;magnet=0;turbo=0;t=0;gemsN=0;lastM=0;banner={t:'DIG!',s:'Steer with ← → or the mouse / your finger',l:3};curL=0;shake=0;endT=0;bitA=0};
  reset();
  const LOf=(dd)=>Math.max(0,Math.floor(dd/LH))%LAY.length,depthK=()=>Math.min(1,d/16000);
  const pickGem=()=>{const r=Math.random()-depthK()*.5,L=Math.floor(Math.max(0,d)/LH);if(r<-.35&&L>=3)return'diamond';if(r<-.1&&L>=2)return'ruby';if(r<.2&&L>=1)return'gold';if(r<.55)return'iron';return'coal'};
  const genRow=(y)=>{const k=depthK(),L=Math.floor(y/LH);if(Math.random()<.55){const ks=decoFor(Math.max(0,L)),dk_=ks[(Math.random()*ks.length)|0];objs.push({k:'deco',d:dk_,x:20+Math.random()*(W-40),y:y+Math.random()*120,rot:dk_=='root'||dk_=='crys'||dk_=='vent'?0:Math.random()*TAU,s:.7+Math.random()*.6})}
    if(L>=1&&Math.random()<.11+k*.1&&y-(genRow.lastGate||0)>900){genRow.lastGate=y;const gw=150-k*40,gx=40+Math.random()*(W-80-gw);objs.push({k:'bed',x0:0,x1:gx,y,h:44},{k:'bed',x0:gx+gw,x1:W,y,h:44});objs.push({k:'gem',g:pickGem(),x:gx+gw/2,y:y+22});return 240}
    const nr=Math.round((Math.random()<.12+k*.6?2:1)*WS);for(let i=0;i<nr;i++){const r=20+Math.random()*14+k*14;objs.push({k:'rock',x:r+Math.random()*(W-r*2),y:y+Math.random()*60,r,v:(Math.random()*3)|0,rot:Math.random()*TAU})}
    if(L>=1&&Math.random()<(.18+k*.25)*Math.min(1.8,WS)){const w=70+Math.random()*70;objs.push({k:'lava',x:Math.random()*(W-w)+w/2,y:y+120,w,h:34+Math.random()*16,ph:Math.random()*6})}
    const rr=Math.random();if(rr<.28){const cx=60+Math.random()*(W-120),g=pickGem(),n=3+(Math.random()*4|0);for(let j=0;j<n;j++)objs.push({k:'gem',g,x:cx+Math.sin(j*.8)*40,y:y+80+j*32})}
    else if(rr<.36)objs.push({k:'fuel',x:40+Math.random()*(W-80),y:y+90});
    else if(rr<.39)objs.push({k:'pw',p:['magnet','shield','turbo'][(Math.random()*3)|0],x:40+Math.random()*(W-80),y:y+90});
    if(Math.random()<.18)objs.push({k:'fuel',x:40+Math.random()*(W-80),y:y+150});
    return Math.max(110,270-k*170)+Math.random()*60};
  const hit=(why)=>{if(inv>0||endT)return;if(shield){shield=0;inv=1;burst(x,DY+30,'#5ad4ff',20);SFX.tone(600,.2,.2,'triangle',300);return}hearts--;inv=1.6;shake=14;SFX.boom(.4);burst(x,DY+30,'#ff6a3a',24);if(hearts<=0){endT=1.2;banner={t:'DRILL WRECKED',s:'',l:2}}};
  const burst=(px,py,col,n)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=60+Math.random()*240;parts.push({k:'chip',x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6+Math.random()*.4,m:1,col,s:2+Math.random()*4})}for(let i=0;i<n*.6;i++){const a=Math.random()*TAU,v=120+Math.random()*320;parts.push({k:'spark',x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.3+Math.random()*.3,m:.6,s:2})}};
  const scr=(yy)=>yy-d+DY;
  return{w:W,h:H,hover:true,
    reset(){reset();SFX.resume()},
    step(dt){if(shopMsg)shopMsg.t-=dt;if(mode=='shop'){t+=dt;bitA+=dt*6;return}t+=dt;shake=Math.max(0,shake-dt*30);if(banner){banner.l-=dt;if(banner.l<=0)banner=null}
      if(endT){endT-=dt;sp*=1-dt*3;d+=sp*dt;if(endT<=0){endT=-1;const bonus=Math.floor(Math.max(0,d/10)/50);dcoins+=bonus;runC+=bonus;saveD();api.ev?.('depth',Math.floor(d/10));api.end((hearts<=0?'Drill wrecked':'Out of fuel')+' at '+Math.max(0,Math.floor(d/10))+' m · '+gemsN+' gems · +'+runC+' coins')}else for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parts=parts.filter(p=>p.l>0);return}
      const target=Math.min(540,200+Math.max(0,d)/110)*DIFF.p(.8,1,1.2)*(turbo>0?1.75:1);sp+=(target-sp)*Math.min(1,dt*2);d+=sp*dt;bitA+=dt*(8+sp/30);
      // steer
      const kd=(keys.ArrowLeft||keys.KeyA?-1:0)+(keys.ArrowRight||keys.KeyD?1:0);
      if(kd){vx+=kd*1700*dt;vx=clamp(vx,-360,360);tx=null}else if(CRIMZO.tilt!=null&&tx==null){vx+=(CRIMZO.tilt*380-vx)*Math.min(1,dt*8)}else if(tx!=null){vx+=(clamp((tx-x)*6,-400,400)-vx)*Math.min(1,dt*8)}else vx*=1-Math.min(1,dt*6);
      x+=vx*dt;if(x<26){x=26;vx=0}if(x>W-26){x=W-26;vx=0}
      // timers
      inv=Math.max(0,inv-dt);magnet=Math.max(0,magnet-dt);turbo=Math.max(0,turbo-dt);if(d>0)fuel-=dt*(2.8+depthK()*1.4)*[1,.88,.77,.66][L_('eco')];
      if(fuel<=0){fuel=0;endT=1.2;banner={t:'OUT OF FUEL',s:'',l:2};SFX.tone(300,.8,.2,'sawtooth',60)}
      const m=Math.floor(Math.max(0,d)/10);if(m>lastM){api.add(m-lastM);lastM=m}
      const L=LOf(d);if(d>0&&Math.floor(d/LH)!=curL){curL=Math.floor(d/LH);banner={t:LAY[L].n,s:(curL+1)*LH/10+' m to the next layer',l:2.4};SFX.tone(440,.3,.15,'triangle',880)}
      // spawn
      while(spawnD<d+H){spawnD+=genRow(spawnD)}
      // trail
      if(!trail.length||d-trail[trail.length-1].d>6)trail.push({x,d});while(trail.length&&trail[0].d<d-DY-80)trail.shift();
      // debris from bit
      if(d>0)for(let i=0;i<2;i++){const s=Math.random()<.5?-1:1;parts.push({k:'chip',x:x+s*8,y:DY+40,vx:s*(60+Math.random()*160),vy:-60-Math.random()*140,l:.5,m:.5,col:LAY[L].sp,s:2+Math.random()*3})}
      if(Math.random()<dt*14){const sx=Math.random()<.5?-10:10;parts.push({k:'smoke',x:x+sx,y:DY-68,vx:(Math.random()-.5)*20,vy:-40,l:1,m:1,s:4})}
      // collisions (tip at DY+38 in screen)
      const hx=x,hy=d+30;
      for(const o of objs){if(o.dead||o.k=='deco')continue;
        if(o.k=='rock'){if(Math.hypot(o.x-hx,o.y-hy)<o.r+18){if(turbo>0){o.dead=true;burst(o.x,scr(o.y),'#8a847a',22);api.add(20);SFX.noise(.2,.3,800,1,200);shake=5}else{o.dead=true;burst(o.x,scr(o.y),'#8a847a',22);hit('rock')}}}
        else if(o.k=='lava'){if(Math.abs(o.x-hx)<o.w/2+10&&Math.abs(o.y-hy)<o.h/2+10){if(turbo<=0)hit('lava')}}
        else if(o.k=='bed'){if(hx>o.x0-14&&hx<o.x1+14&&hy>o.y-10&&hy<o.y+o.h+6){if(turbo>0){o.dead=true;burst((o.x0+o.x1)/2,scr(o.y),'#3a3440',30);shake=8}else{o.dead=true;burst(hx,scr(o.y),'#3a3440',24);hit('bed')}}}
        else{const dx=hx-o.x,dy=hy-14-o.y,dd=Math.hypot(dx,dy);if(magnet>0&&o.k=='gem'&&dd<190){o.x+=dx/dd*600*dt;o.y+=dy/dd*600*dt+sp*dt}
          if(dd<34){o.dead=true;if(o.k=='gem'){const v=GEM[o.g].v;api.add(v);gemsN++;dcoins+=COINV[o.g];runC+=COINV[o.g];saveD();api.ev?.('gem');parts.push({k:'txt',x:o.x,y:scr(o.y),vx:0,vy:-60,l:.8,m:.8,t:'+'+v,col:GEM[o.g].c});SFX.tone(1200+v*3,.06,.08,'sine',1800)}
            else if(o.k=='fuel'){fuel=Math.min(FMAX,fuel+30);parts.push({k:'txt',x:o.x,y:scr(o.y),vx:0,vy:-60,l:.8,m:.8,t:'+FUEL',col:'#6cff6a'});SFX.tone(500,.15,.12,'triangle',900)}
            else{if(o.p=='magnet')magnet=10;if(o.p=='shield')shield=1;if(o.p=='turbo')turbo=5;banner={t:o.p.toUpperCase()+'!',s:'',l:1.2};SFX.tone(700,.25,.15,'square',1400)}}}}
      objs=objs.filter(o=>!o.dead&&o.y>d-DY-120);
      for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k=='chip')p.vy+=600*dt;if(p.k!='txt')p.y-=sp*dt*(p.k=='smoke'?1:.6)}parts=parts.filter(p=>p.l>0)},
    key(k,down){if(mode=='shop'){if(down&&(k=='Space'||k=='Enter'))startRun();if(down&&/^Digit[1-4]$/.test(k))buy(+k.slice(5)-1);return}keys[k]=down;if(down){SFX.resume();if(k=='KeyM')SFX.toggle()}},
    ptr(type,px,py){if(mode=='shop'){if(type!='down')return;SFX.resume();for(let i=0;i<4;i++)if(inB(UB(i),px,py))return buy(i);if(inB(GOB,px,py))startRun();return}if(type=='down')SFX.resume();const tc=matchMedia('(pointer:coarse)').matches;if(tc){if(type=='down'){drg={f:px,x};tx=x}else if(type=='move'&&drg)tx=clamp(drg.x+(px-drg.f)*1.5,30,W-30);else if(type=='up'){drg=null;tx=null}return}if(type=='up')return;tx=px},
    draw(c){c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
      const T0=d-DY;
      // soil bands
      if(!PAT.length)for(const tx_ of TEX)PAT.push(c.createPattern(tx_,'repeat'));
      const L0=Math.floor(Math.max(0,T0)/LH),L1=Math.floor((T0+H)/LH);
      for(let L=L0;L<=L1;L++){const y0=Math.max(0,L*LH-T0,-T0),y1=Math.min(H,(L+1)*LH-T0);if(y1<=y0)continue;c.save();c.translate(0,-(T0%480));c.fillStyle=PAT[L%LAY.length];c.fillRect(0,y0+(T0%480),W,y1-y0);c.restore();
        if(L>0&&L*LH-T0>=0&&L*LH-T0<H){const by=L*LH-T0;c.fillStyle=lg(c,0,by-14,0,by+14,[[0,'rgba(0,0,0,0)'],[.5,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,by-14,W,28)}}
      if(T0<0)c.drawImage(SKY,0,-T0-DY);
      // decorations behind the tunnel
      for(const o of objs){if(o.k!='deco')continue;const sy=scr(o.y);if(sy<-90||sy>H+90)continue;const im=DECO[o.d];c.save();c.translate(o.x,sy);c.rotate(o.rot);c.scale(o.s,o.s);c.drawImage(im,-im.width/2,-im.height/2);c.restore()}
      // tunnel: crumbled bright rim, dark core, ribbed drill marks
      if(trail.length>1){c.lineCap='round';c.lineJoin='round';const tp=()=>{c.beginPath();trail.forEach((p,i)=>{const sy=scr(p.d)+10;i?c.lineTo(p.x,sy):c.moveTo(p.x,Math.max(scr(0),sy))});c.lineTo(x,DY)};
        for(const [w,col] of [[64,'rgba(255,235,200,.09)'],[58,'rgba(0,0,0,.35)'],[52,'rgba(14,9,6,.7)'],[38,'rgba(4,2,2,.55)']]){c.strokeStyle=col;c.lineWidth=w;tp();c.stroke()}
        c.strokeStyle='rgba(255,220,180,.07)';c.lineWidth=2;for(let i=1;i<trail.length;i+=3){const p=trail[i],sy=scr(p.d)+10;if(((p.d/18)|0)%2)continue;c.beginPath();c.moveTo(p.x-22,sy);c.quadraticCurveTo(p.x,sy+8,p.x+22,sy);c.stroke()}}
      // objects
      for(const o of objs){const sy=scr(o.y);if(o.k=='deco'||sy<-80||sy>H+80)continue;
        if(o.k=='rock'){c.save();c.translate(o.x,sy);c.rotate(o.rot);c.drawImage(ROCK2[o.v],-o.r*1.4,-o.r*1.4,o.r*2.8,o.r*2.8);c.restore()}
        else if(o.k=='bed'){c.fillStyle='#16141a';c.fillRect(o.x0,sy,o.x1-o.x0,o.h);c.save();c.beginPath();c.rect(o.x0,sy,o.x1-o.x0,o.h);c.clip();c.globalAlpha=.6;c.fillStyle=PAT[2];c.fillRect(o.x0,sy,o.x1-o.x0,o.h);c.globalAlpha=1;c.fillStyle='rgba(0,0,0,.45)';c.fillRect(o.x0,sy,o.x1-o.x0,o.h);c.restore();
          c.fillStyle='rgba(255,255,255,.18)';c.fillRect(o.x0,sy,o.x1-o.x0,3);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.x0,sy+o.h-4,o.x1-o.x0,4);c.strokeStyle='#ffcf3a';c.lineWidth=3;c.setLineDash([12,10]);c.beginPath();c.moveTo(o.x0,sy+o.h/2);c.lineTo(o.x1,sy+o.h/2);c.stroke();c.setLineDash([])}
        else if(o.k=='lava'){const ph=t*3+o.ph;c.fillStyle='#1a0804';c.beginPath();c.roundRect(o.x-o.w/2-6,sy-o.h/2-6,o.w+12,o.h+12,18);c.fill();c.fillStyle=lg(c,0,sy-o.h/2,0,sy+o.h/2,[[0,'#ffd23a'],[.4,'#ff7a1a'],[1,'#c81a0a']]);c.beginPath();c.roundRect(o.x-o.w/2,sy-o.h/2,o.w,o.h,14);c.fill();
          c.save();c.beginPath();c.roundRect(o.x-o.w/2,sy-o.h/2,o.w,o.h,14);c.clip();c.fillStyle='rgba(60,14,6,.75)';for(let i=0;i<4;i++){const cx=o.x-o.w/2+((i*o.w*.31+ph*6)%(o.w+30))-15,cy=sy+Math.sin(i*2.1+ph*.3)*o.h*.22,r=7+i%3*4;c.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU,rr=r*(.7+((i*7+k*3)%5)/10);k?c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.6):c.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.6)}c.fill()}c.fillStyle='rgba(255,255,220,.35)';c.fillRect(o.x-o.w/2,sy-o.h/2+3,o.w,2);c.restore();
          c.fillStyle='rgba(255,250,200,.7)';for(let i=0;i<4;i++){const bx=o.x-o.w/2+((i*37+ph*14)%o.w),by=sy+Math.sin(ph+i)*o.h*.25,r=2+((ph*2+i)%3);c.beginPath();c.arc(bx,by,r,0,TAU);c.fill()}}
        else if(o.k=='gem'){const bob=Math.sin(t*4+o.y)*2;c.drawImage(GSP[o.g],o.x-16,sy-16+bob,32,32)}
        else if(o.k=='fuel'){c.save();c.translate(o.x,sy+Math.sin(t*4+o.y)*2);c.fillStyle=lg(c,-11,0,11,0,[[0,'#2a8a2a'],[.5,'#6cff6a'],[1,'#1a5a1a']]);c.beginPath();c.roundRect(-11,-14,22,28,4);c.fill();c.fillStyle='#ffd23a';c.fillRect(-4,-20,8,7);c.fillStyle='#fff';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('F',0,5);c.restore()}
        else{const col={magnet:'#ff4a5c',shield:'#5ad4ff',turbo:'#ffd23a'}[o.p],ic={magnet:'U',shield:'◆',turbo:'»'}[o.p];c.save();c.translate(o.x,sy);c.rotate(Math.sin(t*3)*.2);c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(0,0,17,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();c.fillStyle=col;c.font='bold 18px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ic,0,1);c.textBaseline='alphabetic';c.restore()}}
      // drill
      const tilt=vx/360*.35;c.save();c.translate(x,DY);c.rotate(-tilt);if(inv>0&&Math.floor(t*14)%2)c.globalAlpha=.5;
      // treads
      for(const sx of[-1,1]){const tx0=sx<0?-28:17;c.fillStyle='#17171b';c.beginPath();c.roundRect(tx0,-44,11,58,5);c.fill();
        c.save();c.beginPath();c.roundRect(tx0,-44,11,58,5);c.clip();for(let i=0;i<10;i++){const ty=-46+((i*6.4+bitA*6)%64);c.fillStyle='#4a4a54';c.fillRect(tx0+1,ty,9,3.4);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(tx0+1,ty,9,.9)}c.restore();
        c.fillStyle='#2e2e36';for(const wy of[-36,-15,6]){c.beginPath();c.arc(tx0+5.5,wy,3.4,0,TAU);c.fill();c.fillStyle='#7a7a86';c.beginPath();c.arc(tx0+5.5,wy,1.3,0,TAU);c.fill();c.fillStyle='#2e2e36'}}
      c.drawImage(BODY,-35,-80,70,96);
      // blinking beacon
      if(Math.floor(t*2.5)%2){c.fillStyle='#ff3b30';c.beginPath();c.arc(0,-58,2.2,0,TAU);c.fill()}else{c.fillStyle='#5a1010';c.beginPath();c.arc(0,-58,2.2,0,TAU);c.fill()}
      // auger bit with spiral flutes and a hot tip
      c.save();c.translate(0,13);c.fillStyle=lg(c,-17,0,17,0,[[0,'#2a2c34'],[.2,'#8a8e9c'],[.42,'#f4f6fb'],[.62,'#a0a5b4'],[1,'#2c2e38']]);c.beginPath();c.moveTo(-17,0);c.lineTo(17,0);c.quadraticCurveTo(10,24,0,44);c.quadraticCurveTo(-10,24,-17,0);c.closePath();c.fill();
      c.save();c.clip();for(let i=-2;i<8;i++){const o=((bitA*5)%9)+i*9,w=17*(1-o/46);c.strokeStyle='rgba(20,20,28,.7)';c.lineWidth=3;c.beginPath();c.moveTo(-w,o);c.quadraticCurveTo(0,o+5,w,o+9);c.stroke();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1;c.beginPath();c.moveTo(-w,o-2);c.quadraticCurveTo(0,o+3,w,o+7);c.stroke()}
      const heat=Math.min(1,sp/560)*(turbo>0?1.4:1);c.fillStyle=lg(c,0,18,0,44,[[0,'rgba(255,90,20,0)'],[1,`rgba(255,${150-heat*60|0},40,${.25+heat*.6})`]]);c.fillRect(-18,0,36,46);c.restore();
      c.fillStyle='#3a3c46';c.fillRect(-18,-3,36,5);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-18,-3,36,1.2);c.restore();
      c.restore();
      if(shield){c.globalCompositeOperation='lighter';c.globalAlpha=.6+.2*Math.sin(t*6);c.drawImage(GL.b,x-55,DY-70,110,130);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
      for(const p of parts){const a=p.l/p.m;if(p.k=='chip'){c.fillStyle=p.col;c.globalAlpha=a;c.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);c.globalAlpha=1}else if(p.k=='smoke'){c.fillStyle=`rgba(80,70,70,${a*.35})`;c.beginPath();c.arc(p.x,p.y,p.s+(1-a)*10,0,TAU);c.fill()}}
      // darkness + headlight
      const dark=d<0?0:Math.min(.74,.18+d/11000);if(dark>0){dk.globalCompositeOperation='source-over';dk.clearRect(0,0,W,H);dk.fillStyle=`rgba(4,2,6,${dark})`;dk.fillRect(0,0,W,H);dk.globalCompositeOperation='destination-out';
        dk.fillStyle=rg(dk,x,DY-10,10,130,[[0,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']]);dk.fillRect(0,0,W,H);
        dk.save();dk.translate(x,DY+40);dk.rotate(-tilt*.8);dk.fillStyle=lg(dk,0,0,0,380,[[0,'rgba(0,0,0,.95)'],[1,'rgba(0,0,0,0)']]);dk.beginPath();dk.moveTo(-14,0);dk.lineTo(14,0);dk.lineTo(150,380);dk.lineTo(-150,380);dk.fill();dk.restore();
        for(const o of objs){const sy=scr(o.y);if(sy<-60||sy>H+60)continue;const r=o.k=='lava'?o.w*.9:o.k=='gem'?36:o.k=='deco'?(o.d=='crys'||o.d=='vent'?70*o.s:0):o.k=='rock'||o.k=='bed'?0:42;if(!r)continue;dk.fillStyle=rg(dk,o.x,sy,0,r,[[0,'rgba(0,0,0,.85)'],[1,'rgba(0,0,0,0)']]);dk.fillRect(o.x-r,sy-r,r*2,r*2)}
        c.drawImage(DK,0,0)}
      c.globalCompositeOperation='lighter';
      for(const o of objs){const sy=scr(o.y);if(sy<-60||sy>H+60)continue;if(o.k=='lava'){c.globalAlpha=.55+.15*Math.sin(t*4+o.ph);c.drawImage(GL.o,o.x-o.w,sy-o.h*1.6,o.w*2,o.h*3.2)}else if(o.k=='gem'){c.globalAlpha=.55+.25*Math.sin(t*5+o.y);c.drawImage(GG[o.g],o.x-24,sy-24,48,48)}else if(o.k=='fuel'){c.globalAlpha=.4;c.drawImage(GL.g,o.x-26,sy-26,52,52)}else if(o.k=='deco'&&DGL[o.d]){const r=60*o.s;c.globalAlpha=.4+.15*Math.sin(t*3+o.y);c.drawImage(DGL[o.d],o.x-r,sy-r,r*2,r*2)}}
      for(const p of parts)if(p.k=='spark'){const a=p.l/p.m;c.globalAlpha=a;c.strokeStyle='#ffd08a';c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);c.stroke()}
      if(d>0){c.fillStyle='#fff3d8';for(let i=0;i<26;i++){const u=(i*.618+t*.03*(1+i%3))%1,v=(i*.377)%1,my=DY+60+u*320,spread=14+(my-DY-40)*.36,mx=x+(v-.5)*2*spread;c.globalAlpha=.25*(1-u)*(.6+.4*Math.sin(t*3+i));c.fillRect(mx,my,1.6,1.6)}}
      c.globalAlpha=1;
      c.globalAlpha=turbo>0?.9:.35;c.drawImage(turbo>0?GL.o:GL.w,x-30,DY+20,60,60);c.globalAlpha=1;
      if(turbo>0)for(let i=0;i<6;i++){c.strokeStyle='rgba(255,200,120,.5)';c.lineWidth=2;const lx=(i*83+t*900)%W,ly=((i*157+t*1400)%H);c.beginPath();c.moveTo(lx,ly);c.lineTo(lx,ly-60);c.stroke()}
      c.globalCompositeOperation='source-over';
      for(const p of parts)if(p.k=='txt'){c.globalAlpha=Math.min(1,p.l*2);c.fillStyle=p.col;c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=3;c.font='16px "Russo One",sans-serif';c.textAlign='center';c.strokeText(p.t,p.x,p.y);c.fillText(p.t,p.x,p.y);c.globalAlpha=1}
      c.restore();
      // HUD
      c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.roundRect(10,10,W-20,52,12);c.fill();
      c.fillStyle='#fff';c.font='24px "Russo One",sans-serif';c.textAlign='left';c.fillText(Math.max(0,Math.floor(d/10))+' m',22,44);
      for(let i=0;i<maxH;i++){const hx=W-30-(i%4)*22,hy=30+(i>>2)*24,on=i<hearts;c.fillStyle=on?'#ff3b50':'rgba(255,255,255,.18)';c.beginPath();c.moveTo(hx,hy+9);c.bezierCurveTo(hx-14,hy-1,hx-6,hy-13,hx,hy-4);c.bezierCurveTo(hx+6,hy-13,hx+14,hy-1,hx,hy+9);c.fill()}
      c.fillStyle='rgba(255,255,255,.15)';c.fillRect(130,30,170,12);c.fillStyle=fuel>25?lg(c,130,0,300,0,[[0,'#3aaa3a'],[1,'#8aff6a']]):(Math.floor(t*5)%2?'#ff3b30':'#8a1a10');c.fillRect(130,30,170*Math.min(1,fuel/FMAX),12);c.fillStyle='#fff';c.font='10px "Russo One",sans-serif';c.fillText('FUEL',130,25);
      if(mode=='play'){coinI(c,W-30,maxH>4?84:80,10);c.fillStyle='#ffd34a';c.font='16px "Russo One",sans-serif';c.textAlign='right';c.fillText(dcoins,W-44,maxH>4?90:86);c.textAlign='left'}
      let px_=316;for(const [on,ic,col,v] of [[magnet>0,'U','#ff4a5c',magnet/10],[shield,'◆','#5ad4ff',1],[turbo>0,'»','#ffd23a',turbo/5]]){if(!on)continue;c.fillStyle=col;c.font='bold 16px sans-serif';c.textAlign='center';c.fillText(ic,px_,44);c.fillRect(px_-9,50,18*v,3);px_+=24}
      if(banner){c.globalAlpha=Math.min(1,banner.l*2);c.textAlign='center';c.fillStyle='#fff';c.font='32px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=14;c.fillText(banner.t,W/2,H*.62);c.shadowBlur=0;if(banner.s){c.font='15px Outfit,sans-serif';c.fillStyle='#ffe0e0';c.fillText(banner.s,W/2,H*.62+28)}c.globalAlpha=1}
      if(mode=='shop'){banner=null;drawShop(c)}
    }};
}
CRIMZO.add({tilt:true,wide:1,id:'drill',isNew:true,ctl:{pc:[['← → / A D','Steer'],['Mouse','Or steer by moving the mouse'],['M','Sound on / off']],touch:[['📱 TILT (top)','Tilt your phone to steer'],['Touch & slide','Slide your finger anywhere: the drill moves smoothly the same way']]},
  name:'Drill Rush',cat:'Action',make:drill,blurb:'Dig as deep as you can through topsoil, clay, granite, crystal caves and magma. Dodge boulders and lava, grab gems and keep your fuel up.',
  how:'Your drill digs down by itself and gets faster the deeper you go. Steer with ← / → (or A / D, or move the mouse; on a phone, touch and drag). Boulders, lava and bedrock walls cost a heart, so find the gap! Grab gems for points and green fuel cans so you don\'t run dry. Power-ups: Magnet pulls gems in, Shield blocks one hit, Turbo smashes through everything. Every gem also gives coins: spend them in the Drill Workshop before each dig on a bigger fuel tank, an eco engine, armour and a start magnet.',score:'Score',
  art:()=>frame('drill',`<rect width="320" height="200" fill="#4a2c16"/><rect width="320" height="60" fill="#a8583a" y="80"/><rect width="320" height="60" fill="#3a3a46" y="140"/><path d="M160 0v120" stroke="#1a0c06" stroke-width="40"/>
    <rect x="142" y="70" width="36" height="50" rx="8" fill="#e11d2e"/><circle cx="160" cy="86" r="8" fill="#4a8aba" stroke="#ccc" stroke-width="2"/><path d="M144 120h32l-16 34z" fill="#d8dce8"/><circle cx="90" cy="160" r="22" fill="#6a645c"/><path d="M240 100l8-10 8 10-8 14z" fill="#ff2a4a"/><path d="M60 110l6-8 6 8-6 10z" fill="#ffd23a"/>`,'#7a5030','#2a0a08')});
