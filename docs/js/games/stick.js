// Stick Brawl: a 2D stickman fighting game. Punch, kick, dodge and jump through a ladder of rivals
// on three stages (neon rooftop in the rain, sunset dojo, lava temple). Smooth pose-blended animation,
// combos (punch-punch-uppercut, punch-kick-high kick), perfect dodges with slow motion, and an AI that adapts to difficulty.
function stick(api){
  const W=960,H=540,GY=448,AW=1500,TAU=Math.PI*2,{lg,rg}=GFX,shade=GFX.shade;
  const S=1.22,TOR=44*S,NECK=7*S,HR=13*S,UA=27*S,FA=25*S,THI=33*S,SHI=33*S;
  const mk=(w,h,fn)=>GFX.mk(w,h,fn);
  // ---------- poses (angles from straight down, + = toward the way the fighter faces) ----------
  const GUARD={t:.12,uF:.75,fF:2.55,uB:.35,fB:2.75,tF:.45,sF:.05,tB:-.3,sB:-.15};
  const P=o=>Object.assign({},GUARD,o);
  const POSE={guard:GUARD,
    dodge:P({t:.85,uF:1.1,fF:2.8,uB:.7,fB:2.9,tF:1.0,sF:-.25,tB:-.1,sB:-.9}),
    hit:P({t:-.45,uF:-.6,fF:.2,uB:-.9,fB:-.3,tF:.35,sF:.2,tB:-.3,sB:-.1}),
    jump:P({t:.1,uF:1.2,fF:2.5,uB:.8,fB:2.7,tF:1.2,sF:-.3,tB:.5,sB:-.9}),
    ko:{t:-1.55,uF:-1.7,fF:-1.9,uB:-1.4,fB:-1.6,tF:1.45,sF:1.5,tB:1.35,sB:1.6},
    win:P({t:0,uF:2.9,fF:3.1,uB:.3,fB:2.7,tF:.2,sF:.05,tB:-.2,sB:-.1}),
    block:P({t:-.06,uF:1.25,fF:2.75,uB:1.05,fB:2.9,tF:.42,sF:-.1,tB:-.42,sB:-.28})};
  const ATK={
    jab:{w:P({t:.15,uF:.5,fF:2.2}),s:P({t:.22,uF:1.6,fF:1.62,uB:.4,fB:2.8,tF:.55,tB:-.45,sB:-.2}),st:.07,ac:.08,rc:.13,dmg:6,kb:150,ls:0,stun:.3,limb:'hF',snd:[900,.06]},
    cross:{w:P({t:.05,uB:.2,fB:2.4}),s:P({t:.32,uF:.7,fF:2.6,uB:1.6,fB:1.6,tF:.6,sF:.1,tB:-.55,sB:-.3}),st:.08,ac:.08,rc:.16,dmg:8,kb:180,ls:0,stun:.32,limb:'hB',snd:[800,.07]},
    upper:{w:P({t:.4,uF:.3,fF:.9,tF:.9,sF:-.3,tB:-.2,sB:-.6}),s:P({t:-.05,uF:2.7,fF:3.0,uB:.5,fB:2.6,tF:.35,sF:.1}),st:.13,ac:.09,rc:.3,dmg:13,kb:230,ls:560,stun:.55,limb:'hF',snd:[600,.1]},
    kick:{w:P({t:-.15,tF:1.2,sF:-.4,uF:1.2,fF:2.2,uB:-.6,fB:.3}),s:P({t:-.4,tF:1.65,sF:1.6,uF:1.0,fF:1.9,uB:-1.0,fB:-.5,tB:-.1,sB:-.1}),st:.12,ac:.09,rc:.24,dmg:11,kb:320,ls:0,stun:.4,limb:'fF',snd:[500,.1]},
    high:{w:P({t:-.3,tF:1.6,sF:.2}),s:P({t:-.6,tF:2.25,sF:2.25,uB:-1.3,fB:-.9,uF:1.3,fF:2.0,tB:-.15,sB:-.1}),st:.15,ac:.1,rc:.32,dmg:16,kb:440,ls:320,stun:.6,limb:'fF',snd:[420,.14]},
    super:{w:P({t:.5,tF:1.9,sF:-1.6,tB:.9,sB:-1.9,uF:.6,fF:1.6,uB:.3,fB:1.4}),s:P({t:-.7,tF:2.4,sF:2.4,tB:-.4,sB:-1.1,uF:-1.1,fF:-.6,uB:1.6,fB:2.2}),st:.2,ac:.3,rc:.34,dmg:24,kb:720,ls:540,stun:1,limb:'fF',snd:[300,.22]},
    dash:{w:P({t:.35,uF:.8,fF:1.9,uB:.3,fB:2.6}),s:P({t:.6,uF:1.62,fF:1.6,uB:.1,fB:2.4,tF:.9,sF:.25,tB:-.75,sB:-.45}),st:.05,ac:.14,rc:.24,dmg:14,kb:380,ls:220,stun:.5,limb:'hF',snd:[700,.1]},
    spin:{w:P({t:.25,tF:-.3,sF:-.6,uF:1.4,fF:2.4}),s:P({t:-.55,tF:1.85,sF:1.9,uF:-1.3,fF:-.9,uB:1.3,fB:1.7,tB:-.15,sB:-.3}),st:.1,ac:.12,rc:.3,dmg:13,kb:300,ls:470,stun:.75,limb:'fF',snd:[450,.12]},
    blast:{w:P({t:-.12,uF:.3,fF:.9,uB:.2,fB:.8,tF:.5,tB:-.35}),s:P({t:.25,uF:1.62,fF:1.62,uB:1.5,fB:1.55,tF:.55,sF:.05,tB:-.5,sB:-.25}),st:.14,ac:.1,rc:.24,dmg:0,kb:0,ls:0,stun:0,limb:'hF',snd:[300,.1],proj:1},
    air:{w:P({t:-.1,tF:1.2,sF:-.3,tB:.5,sB:-.9}),s:P({t:-.2,tF:1.4,sF:1.4,tB:.5,sB:-.6,uF:1.4,fF:2.3,uB:-.5,fB:.5}),st:.06,ac:.22,rc:.12,dmg:12,kb:320,ls:0,stun:.42,limb:'fF',snd:[520,.1]}};
  const KEYS=['t','uF','fF','uB','fB','tF','sF','tB','sB'];
  // ---------- rivals and stages ----------
  const RIV=[{name:'SHADE',col:'#5a5a72',acc:'hood'},{name:'RONIN',col:'#3a7ae8',acc:'hat'},{name:'VIPER',col:'#2ac46a',acc:'band'},{name:'BLAZE',col:'#ff8a1a',acc:'spikes'},{name:'KAGE',col:'#9a4ae8',acc:'hood'},{name:'TITAN',col:'#e8c84a',acc:'spikes'}];
  const STG=[{name:'NEON ROOFTOP',fx:'rain'},{name:'SUNSET DOJO',fx:'petal'},{name:'LAVA TEMPLE',fx:'ember'}];
  // ---------- pre-rendered backgrounds (drawn at 2x for sharp screens) ----------
  const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
  const BG=[0,1,2].map(k=>{const far=mk(2800,1080,c=>{c.scale(2,2);const w=1400,h=540;
      if(k==0){c.fillStyle=lg(c,0,0,0,h,[[0,'#07040f'],[.55,'#2a0a2a'],[1,'#8a1a3a']]);c.fillRect(0,0,w,h);for(let i=0;i<140;i++){c.fillStyle=`rgba(255,240,250,${R()*.7})`;c.fillRect(R()*w,R()*h*.5,1.4,1.4)}
        c.fillStyle=rg(c,1000,110,10,160,[[0,'rgba(255,220,230,.35)'],[1,'rgba(255,220,230,0)']]);c.fillRect(800,-60,400,340);c.fillStyle=rg(c,990,100,4,44,[[0,'#fff8fa'],[1,'#f0c8d0']]);c.beginPath();c.arc(1000,110,42,0,TAU);c.fill();
        for(let x=0;x<w;){const bw=40+R()*70,bh=120+R()*230;c.fillStyle=lg(c,0,h-bh,0,h,[[0,'#2a0e2e'],[1,'#3a1030']]);c.fillRect(x,h-bh,bw,bh);for(let y=h-bh+8;y<h-6;y+=12)for(let xx=x+5;xx<x+bw-6;xx+=9)if(R()<.18){c.fillStyle=R()<.5?'rgba(255,190,120,.55)':'rgba(120,220,255,.45)';c.fillRect(xx,y,4,6)}x+=bw+4}}
      if(k==1){c.fillStyle=lg(c,0,0,0,h,[[0,'#4a2a7a'],[.45,'#e8705a'],[.8,'#ffc27a'],[1,'#ffe0a0']]);c.fillRect(0,0,w,h);c.fillStyle=rg(c,700,350,10,260,[[0,'rgba(255,250,210,.9)'],[.25,'rgba(255,210,140,.5)'],[1,'rgba(255,160,100,0)']]);c.fillRect(300,60,800,500);c.fillStyle='#fff6d8';c.beginPath();c.arc(700,350,70,0,TAU);c.fill();
        for(const[col,base,amp,f]of[['#8a4a7a',330,110,.006],['#6a3060',380,80,.009],['#4a2048',430,50,.013]]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,base-amp*(.5+.5*Math.sin(x*f+base))*(.6+.4*Math.sin(x*f*2.7)));c.lineTo(w,h);c.fill()}
        c.fillStyle='#2a1030';const pg=(x,y,s)=>{for(let i=0;i<4;i++){const ww=(70-i*14)*s,yy=y-i*28*s;c.fillRect(x-ww*.35,yy-20*s,ww*.7,20*s);c.beginPath();c.moveTo(x-ww*.7,yy-18*s);c.quadraticCurveTo(x,yy-34*s,x+ww*.7,yy-18*s);c.lineTo(x+ww*.5,yy-26*s);c.lineTo(x-ww*.5,yy-26*s);c.fill()}c.fillRect(x-2*s,y-150*s,4*s,40*s)};pg(260,450,1.1);pg(1160,470,.8);
        c.strokeStyle='rgba(60,20,40,.7)';c.lineWidth=1.6;for(let i=0;i<7;i++){const x=500+i*40+R()*30,y=120+R()*80;c.beginPath();c.moveTo(x-7,y);c.quadraticCurveTo(x-3,y-5,x,y);c.quadraticCurveTo(x+3,y-5,x+7,y);c.stroke()}}
      if(k==2){c.fillStyle=lg(c,0,0,0,h,[[0,'#0c0204'],[.5,'#3a0808'],[1,'#a02008']]);c.fillRect(0,0,w,h);
        c.fillStyle='#1a0606';c.beginPath();c.moveTo(380,h);c.lineTo(640,170);c.lineTo(760,170);c.lineTo(1020,h);c.fill();c.fillStyle=rg(c,700,170,4,120,[[0,'rgba(255,200,80,.95)'],[.3,'rgba(255,90,20,.6)'],[1,'rgba(255,40,0,0)']]);c.fillRect(560,40,280,260);
        c.strokeStyle='rgba(255,110,30,.8)';c.lineWidth=5;c.beginPath();c.moveTo(690,175);c.quadraticCurveTo(660,260,620,330);c.moveTo(715,175);c.quadraticCurveTo(740,280,800,360);c.stroke();
        for(let i=0;i<10;i++){c.fillStyle=`rgba(40,20,20,${.25+R()*.3})`;c.beginPath();c.arc(640+R()*120-i*14,140-i*24,30+i*8,0,TAU);c.fill()}
        c.fillStyle='#120404';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=14)c.lineTo(x,400-50*Math.abs(Math.sin(x*.004))-30*R());c.lineTo(w,h);c.fill()}});
    const mid=mk(3600,1080,c=>{c.scale(2,2);const w=1800,h=540;
      if(k==0){for(let x=-20;x<w;){const bw=90+R()*120,bh=150+R()*170;c.fillStyle=lg(c,0,h-bh,0,h,[[0,'#140814'],[1,'#1c0a18']]);c.fillRect(x,h-bh,bw,bh);for(let y=h-bh+12;y<h-30;y+=18)for(let xx=x+8;xx<x+bw-12;xx+=14)if(R()<.3){c.fillStyle=R()<.6?'rgba(255,200,130,.75)':'rgba(140,230,255,.6)';c.fillRect(xx,y,7,9)}
          if(R()<.45){const nx=x+10+R()*(bw-70),ny=h-bh+20+R()*60,col=['#ff2a6a','#2ae8ff','#ff4757','#c84aff'][(R()*4)|0],txt=['CRIMZO','24H','NOODLES','ARCADE','HOTEL'][(R()*5)|0];c.font='bold 17px Arial';const tw=c.measureText(txt).width+14;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(nx,ny,tw,26);c.shadowColor=col;c.shadowBlur=14;c.strokeStyle=col;c.lineWidth=2;c.strokeRect(nx,ny,tw,26);c.fillStyle=col;c.fillText(txt,nx+7,ny+19);c.shadowBlur=0}x+=bw+10}
        c.fillStyle='#0a040a';c.fillRect(260,180,70,80);c.fillRect(270,260,6,100);c.fillRect(314,260,6,100);c.beginPath();c.moveTo(255,180);c.lineTo(295,150);c.lineTo(335,180);c.fill();
        c.fillStyle='#0d060c';c.fillRect(0,h-90,w,90);c.strokeStyle='#2a1424';c.lineWidth=3;c.beginPath();c.moveTo(0,h-92);c.lineTo(w,h-92);for(let x=0;x<w;x+=28){c.moveTo(x,h-92);c.lineTo(x,h-60)}c.moveTo(0,h-66);c.lineTo(w,h-66);c.stroke()}
      if(k==1){c.fillStyle='#3a1a1a';for(const x of[120,820,1540]){c.fillRect(x-14,h-260,28,260);c.fillStyle='#2a1012';c.beginPath();c.moveTo(x,h-250);c.quadraticCurveTo(x-60,h-320,x-110,h-300);c.quadraticCurveTo(x-40,h-290,x,h-240);c.fill();c.fillStyle='#3a1a1a'}
          for(const x of[120,820,1540])for(let i=0;i<46;i++){const a=R()*TAU,r=R()*120,px=x-30+Math.cos(a)*r*1.2,py=h-330+Math.sin(a)*r*.55;c.fillStyle=['#ffb0c8','#ff8ab0','#ffd0e0','#e86a98'][(R()*4)|0];c.globalAlpha=.85;c.beginPath();c.arc(px,py,16+R()*20,0,TAU);c.fill()}c.globalAlpha=1;
        c.fillStyle='#6a2018';c.fillRect(600,h-300,22,300);c.fillRect(1000,h-300,22,300);c.fillStyle='#8a2a1e';c.fillRect(560,h-320,500,26);c.fillStyle='#2a0a0a';c.fillRect(540,h-336,540,16);c.fillStyle='#7a2418';c.fillRect(590,h-262,440,14);
        c.fillStyle='#4a2418';c.fillRect(0,h-70,w,70);c.fillStyle='#5a2c1c';for(let x=0;x<w;x+=40)c.fillRect(x,h-74,6,30)}
      if(k==2){for(const x of[100,420,780,1180,1560]){const hh=260+R()*80;c.fillStyle=lg(c,x-30,0,x+30,0,[[0,'#1a0a08'],[.5,'#3a1a12'],[1,'#140806']]);c.fillRect(x-30,h-hh,60,hh);c.fillStyle='#2a120c';c.fillRect(x-42,h-hh-18,84,20);c.fillRect(x-38,h-40,76,40);
          c.strokeStyle='rgba(255,90,20,.4)';c.lineWidth=2;c.beginPath();c.moveTo(x-10,h-hh+40);c.lineTo(x+4,h-hh+90);c.lineTo(x-6,h-hh+140);c.stroke()}
        c.fillStyle='#1a0a08';c.beginPath();c.moveTo(560,h);c.lineTo(560,h-200);c.lineTo(700,h-300);c.lineTo(840,h-200);c.lineTo(840,h);c.fill();c.fillStyle='rgba(255,120,30,.5)';c.fillRect(670,h-170,60,100)}});
    return{far,mid}});
  const GLW=GFX.glow('rgba(255,190,120,.8)',64),PINK=GFX.glow('rgba(255,60,140,.7)',64),CYAN=GFX.glow('rgba(60,220,255,.6)',64),FIRE=GFX.glow('rgba(255,140,40,.9)',64),SPARK=GFX.glow('rgba(255,255,230,1)',64);
  // ---------- state ----------
  let shots=[],T,me,foe,lvl,phase,phT,camX,camZ,shake,hitstop,slow,fx,pops,msg,timer,parts,keys,buf,combo,comboT,score;
  const mkF=(x,f,o)=>({x,y:0,vx:0,vy:0,f,hp:100,lag:100,col:o.col,acc:o.acc,name:o.name,pose:Object.assign({},GUARD),act:null,stun:0,inv:0,dcd:0,dodgeT:0,dDir:0,chain:'',chainT:0,ko:false,ai:!!o.ai,think:0,gd:100,blk:false,aiBlk:0,bcd:0,ghosts:[],trail:[],boost:0,walk:0,rib:[],dmgK:o.dmgK||1,won:false,sp:0});
  const startFight=()=>{const r=RIV[lvl%RIV.length];shots=[];foe=mkF(AW/2+180,-1,{...r,ai:true,dmgK:DIFF.p(.72,1.02,1.32)*(1+lvl*.1)});foe.hp=foe.lag=100+lvl*14;foe.max=foe.hp;me.gd=100;me.sp=Math.min(me.sp,60);
    me.x=AW/2-180;me.y=0;me.vx=me.vy=0;me.f=1;me.act=null;me.stun=0;me.ko=false;me.won=false;me.pose=Object.assign({},GUARD);
    phase='intro';phT=0;timer=60;fx=[];pops=[];msg={s:'ROUND '+(lvl+1),sub:r.name+' · '+STG[lvl%3].name,t:1.3};combo=0;comboT=0;camX=AW/2;camZ=1};
  const reset=()=>{T=0;lvl=0;score=0;shake=0;hitstop=0;slow=0;parts=[];keys={};buf=null;me=mkF(0,1,{col:'#f4f4f4',acc:'scarf',name:'YOU'});me.max=100;startFight()};
  // ---------- skeleton ----------
  const seg=(a,L,f)=>[Math.sin(a)*L*f,Math.cos(a)*L];
  const fk=(fi,pose=fi.pose)=>{const f=fi.f,p=pose,J={};
    const kF=seg(p.tF,THI,f),ftF=[kF[0]+seg(p.sF,SHI,f)[0],kF[1]+seg(p.sF,SHI,f)[1]],kB=seg(p.tB,THI,f),ftB=[kB[0]+seg(p.sB,SHI,f)[0],kB[1]+seg(p.sB,SHI,f)[1]];
    const nk=[Math.sin(p.t)*TOR*f,-Math.cos(p.t)*TOR],hd=[nk[0]+Math.sin(p.t)*(NECK+HR)*f,nk[1]-Math.cos(p.t)*(NECK+HR)],sh=[nk[0]*.92,nk[1]*.92];
    const eF=[sh[0]+seg(p.uF,UA,f)[0],sh[1]+seg(p.uF,UA,f)[1]],hF=[eF[0]+seg(p.fF,FA,f)[0],eF[1]+seg(p.fF,FA,f)[1]],eB=[sh[0]+seg(p.uB,UA,f)[0],sh[1]+seg(p.uB,UA,f)[1]],hB=[eB[0]+seg(p.fB,FA,f)[0],eB[1]+seg(p.fB,FA,f)[1]];
    const low=Math.max(ftF[1],ftB[1],hd[1]+HR,nk[1]+5,kF[1],kB[1]),hy=GY-fi.y-low,hx=fi.x,A=v=>[hx+v[0],hy+v[1]];
    Object.assign(J,{hip:[hx,hy],kF:A(kF),fF:A(ftF),kB:A(kB),fB:A(ftB),nk:A(nk),hd:A(hd),sh:A(sh),eF:A(eF),hF:A(hF),eB:A(eB),hB:A(hB)});return J};
  const dSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l,0,1);return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
  const hurt=(fi,p)=>{const J=fk(fi);return Math.hypot(p[0]-J.hd[0],p[1]-J.hd[1])<HR+8||dSeg(p,J.hip,J.nk)<18||dSeg(p,J.hip,J.kF)<14||dSeg(p,J.hip,J.kB)<14};
  // ---------- actions ----------
  const free=fi=>!fi.act&&fi.stun<=0&&!fi.ko&&fi.dodgeT<=0&&phase=='fight';
  const attack=(fi,kind)=>{const air=fi.y>2;let k;if(kind=='p')k=air?'jab':fi.chain=='jab'?'cross':fi.chain=='cross'?'upper':'jab';else k=air?'air':(fi.chain&&fi.chain!='high')?'high':'kick';
    if(kind=='p'&&fi.chain=='upper')k='jab';fi.act={k,d:ATK[k],t:0,hit:false};fi.chain=k;fi.chainT=0;SFX.noise(.08,.12,2600,1,900)};
  const dodge=fi=>{if(fi.dcd>0||fi.ko||fi.stun>0||phase!='fight')return false;const held=fi==me?((keys.R?1:0)-(keys.L?1:0)):0;fi.dDir=held||-fi.f;fi.act=null;fi.dodgeT=.32;fi.inv=.27;fi.dcd=.55;fi.chain='';SFX.noise(.18,.12,4000,1,700);dust(fi.x,6);return true};
  const jump=fi=>{if(fi.y>0||fi.ko||fi.stun>0||fi.act||phase!='fight')return;fi.vy=760;dust(fi.x,5);SFX.tone(300,.08,.06,'sine',500)};
  const touch=matchMedia('(pointer:coarse)').matches;
  const buzz=ms=>{try{navigator.vibrate?.(ms)}catch(e){}};
  const superAtk=fi=>{if(fi.sp<100||!free(fi))return false;fi.sp=0;fi.act={k:'super',d:ATK.super,t:0,hit:false};fi.chain='';msg={s:fi==me?'⚡ SUPER':'⚡ '+fi.name+' SUPER',t:.6,c:'#ffd34a',small:1};SFX.tone(220,.35,.18,'sawtooth',880);if(fi==me)buzz(30);return true};
  const doMove=(fi,k)=>{fi.act={k,d:ATK[k],t:0,hit:false};fi.chain='';SFX.noise(.1,.14,2200,1,700)};
  const blast=fi=>{if(!free(fi)||fi.sp<30||fi.bcd>0||fi.y>2)return false;fi.sp-=30;fi.bcd=1.1;doMove(fi,'blast');return true};
  const koChk=(a,d)=>{if(d.hp<=0&&!d.ko){d.ko=true;d.stun=9;d.vy=Math.max(d.vy,380);d.vx=a.f*380;slow=1.3;hitstop=.16;shake=22;msg={s:'K.O.!',t:2,c:'#ff4757'};SFX.boom(.5);phase='ko';phT=0;a.won=true;if(a==me)api.ev?.('ko',lvl+1);
      if(a==me){const b=250*(lvl+1)+Math.round(me.hp*2);api.add(b);score+=b}}};
  const guardHit=(d,amt,p)=>{d.gd-=amt;d.stun=.14;fx.push({x:p[0],y:p[1],t:0,big:false,col:'#6cf0ff'});SFX.tone(1500,.05,.1,'square',900);
    if(d.gd<=0){d.gd=0;d.blk=false;d.aiBlk=0;d.stun=1;d.gbT=1.2;msg={s:'GUARD BREAK!',t:.9,c:'#6cf0ff',small:1};SFX.noise(.3,.3,1800,1,300);shake=12}};
  const ballHit=(b,d)=>{const a=b.o,p=[b.x,b.y];if(d.inv>0||d.ko)return false;
    if(d.blk&&d.f==-Math.sign(b.vx)){d.hp=Math.max(0,d.hp-2);guardHit(d,30,p);d.vx=Math.sign(b.vx)*80;koChk(a,d);return true}
    const dmg=10*(a==foe?a.dmgK:1);d.hp=Math.max(0,d.hp-dmg);d.stun=.4;d.act=null;d.dodgeT=0;d.vx=Math.sign(b.vx)*280;d.chain='';a.sp=Math.min(100,a.sp+6);
    hitstop=.06;shake=10;SFX.noise(.25,.35,1400,1,200);SFX.tone(140,.15,.2,'square',60);fx.push({x:p[0],y:p[1],t:0,big:true,col:a==me?'#6cf0ff':'#ff8a3a'});pops.push({x:p[0],y:p[1]-20,t:0,s:''+Math.round(dmg),c:a==me?'#ffd34a':'#ff6a7a'});
    for(let i=0;i<14;i++)parts.push({x:p[0],y:p[1],vx:(Math.random()-.5)*600,vy:(Math.random()-.5)*500,l:.45,k:'spk'});
    if(a==me){comboT=1.1;combo++;const pts=Math.round(dmg*(1+combo*.15));api.add(pts);score+=pts}else{combo=0;buzz(50)}koChk(a,d);return true};
  const dust=(x,n)=>{for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*30,y:GY-4,vx:(Math.random()-.5)*160,vy:-30-Math.random()*90,l:.5,k:'dust'})};
  const doHit=(a,d,J)=>{const p=J[a.act.d.limb];a.act.hit=true;
    if(d.inv>0){// perfect dodge: slow motion, and the dodger's next hit is boosted
      if(!d.perf){d.perf=1;slow=.5;d.boost=1.6;msg={s:'PERFECT DODGE!',t:1,c:'#6cf0ff'};SFX.tone(1200,.25,.12,'sine',2400);d.sp=Math.min(100,d.sp+22);if(d==me){api.add(50);score+=50;api.ev?.('perfect')}}return}
    if(d.blk&&d.f==-a.f){const ch=a.act.d.dmg*(a.act.k=='super'?.35:.15)*(a==foe?a.dmgK:1);d.hp=Math.max(0,d.hp-ch);guardHit(d,a.act.d.dmg*(a.act.k=='super'?5:3.2),p);d.vx=a.f*a.act.d.kb*.3;a.sp=Math.min(100,a.sp+4);hitstop=.04;shake=4;if(d==me)buzz(15);koChk(a,d);return}
    let dmg=a.act.d.dmg*(a.boost>0?1.6:1)*(a==foe?a.dmgK:1);a.boost=0;d.hp=Math.max(0,d.hp-dmg);d.stun=a.act.d.stun;d.act=null;d.dodgeT=0;d.vx=a.f*a.act.d.kb;if(a.act.d.ls)d.vy=a.act.d.ls;d.chain='';a.sp=Math.min(100,a.sp+(a.act.k=='super'?0:11));d.sp=Math.min(100,d.sp+7);
    if(a.act.k=='super'){if(a==me)api.ev?.('super');shake=28;slow=.6;msg={s:'SUPER!',t:1,c:'#ffd34a'};SFX.boom(.35);for(let i=0;i<26;i++)parts.push({x:p[0],y:p[1],vx:(Math.random()-.5)*900,vy:(Math.random()-.5)*700,l:.6,k:'spk'})}
    if(d==me)buzz(a.act.d.dmg>12?70:35);else buzz(a.act.k=='super'?90:18);
    hitstop=a.act.d.dmg>12?.1:.06;shake=Math.min(16,4+a.act.d.dmg*.6);SFX.noise(.12+a.act.d.dmg*.008,.35,a.act.d.snd[0]*2,1,120);SFX.tone(a.act.d.snd[0]*.2,a.act.d.snd[1],.22,'square',50);
    fx.push({x:p[0],y:p[1],t:0,big:a.act.d.dmg>12,col:a==me?'#ffd34a':'#ff4757'});pops.push({x:p[0],y:p[1]-20,t:0,s:''+Math.round(dmg),c:a==me?'#ffd34a':'#ff6a7a'});
    if(a==me){comboT=1.1;combo++;api.ev?.('combo',combo);if(combo>1)msg={s:combo+' HIT COMBO',t:.7,c:'#ffd34a',small:1};const pts=Math.round(dmg*(1+combo*.15));api.add(pts);score+=pts}else combo=0;
    koChk(a,d)};
  // ---------- AI ----------
  const aiThink=(a,dt)=>{const o=me,dx=o.x-a.x,dist=Math.abs(dx),dir=Math.sign(dx)||1;a.think-=dt;
    const dodgeP=DIFF.p(.16,.34,.54)+lvl*.05,agg=DIFF.p(.42,.64,.86)+lvl*.04,blkP=DIFF.p(.15,.3,.45)+lvl*.04;
    for(const b of shots)if(b.o==me&&!a.seen?.has(b)&&Math.abs(b.x-a.x)<260&&Math.sign(a.x-b.x)==Math.sign(b.vx)){(a.seen||(a.seen=new Set)).add(b);const r=Math.random();if(r<dodgeP*.8&&free(a)){if(Math.random()<.5)jump(a);else dodge(a);return}else if(r<dodgeP+blkP*.6&&free(a)){a.aiBlk=.6}}
    if(o.act&&o.act.t>o.act.d.st+o.act.d.ac&&!o.act.hit&&dist<150&&free(a)&&!a.pun&&Math.random()<agg*.7){a.pun=1;attack(a,'p');a.combo=1;return}if(!o.act)a.pun=0;
    if(dist>320&&a.sp>=30&&a.bcd<=0&&Math.random()<dt*DIFF.p(.35,.7,1.15)&&blast(a))return;
    if(a.sp>=100&&dist<300&&dist>90&&!o.ko&&Math.random()<dt*DIFF.p(.6,1.2,2.2)&&superAtk(a))return;
    if(o.act&&o.act.t<o.act.d.st&&dist<170&&free(a)&&!a.tried){a.tried=1;const r=Math.random();if(r<dodgeP){dodge(a);return}if(r<dodgeP+blkP){a.aiBlk=.42;return}}if(!o.act)a.tried=0;
    if(a.think>0)return;a.think=DIFF.p(.3,.2,.12)*(.7+Math.random()*.6);
    a.mv=0;if(!free(a))return;
    if(a.hp<a.max*.3&&Math.random()<.25){a.mv=-dir;return}
    if(dist>150){a.mv=dir;if(Math.random()<.08&&dist<320){jump(a);a.wantAir=1}}
    else if(dist>95){const r=Math.random();if(r<agg*.25&&dist>130)doMove(a,'dash');else if(r<agg*.5)doMove(a,'spin');else if(r<agg*.85)attack(a,'k');else a.mv=dir}
    else{if(Math.random()<agg){attack(a,Math.random()<.65?'p':'k');a.combo=Math.random()<agg?2:0}else if(Math.random()<.3)a.mv=-dir}};
  // ---------- physics per fighter ----------
  const stepF=(fi,o,dt)=>{fi.aiBlk=Math.max(0,fi.aiBlk-dt);fi.bcd=Math.max(0,fi.bcd-dt);fi.gbT=Math.max(0,(fi.gbT||0)-dt);
    fi.blk=(fi==me?!!keys.B:fi.aiBlk>0)&&!fi.act&&fi.stun<=0&&!fi.ko&&fi.dodgeT<=0&&fi.y<=0&&fi.gbT<=0&&phase=='fight';fi.gd=Math.min(100,fi.gd+dt*(fi.blk?5:30));
    fi.dcd=Math.max(0,fi.dcd-dt);fi.inv=Math.max(0,fi.inv-dt);fi.stun=Math.max(0,fi.stun-dt);fi.chainT+=dt;if(fi.chainT>.5&&!fi.act)fi.chain='';
    if(fi.inv<=0)fi.perf=0;
    let target=GUARD,rate=12,mv=0;
    if(fi.ko){target=POSE.ko;rate=7}
    else if(fi.won&&phase!='fight'){target=POSE.win;rate=5}
    else if(fi.stun>0){target=POSE.hit;rate=18}
    else if(fi.dodgeT>0){fi.dodgeT-=dt;target=POSE.dodge;rate=26;fi.vx=fi.dDir*560*(.4+fi.dodgeT/.32*.6);if(((T*60)|0)%2==0)fi.ghosts.push({J:fk(fi),t:0})}
    else if(fi.blk){target=POSE.block;rate=26;fi.vx*=1-Math.min(1,dt*12)}
    else if(fi.act){const a=fi.act,d=a.d;a.t+=dt;const ph=a.t<d.st?0:a.t<d.st+d.ac?1:2;target=ph==0?d.w:ph==1?d.s:d.s;rate=ph==0?22:ph==1?30:10;
      if(ph==1&&!a.lunge){a.lunge=1;if(a.k=='blast'){const J=fk(fi);shots.push({x:J.hF[0]+fi.f*16,y:J.hF[1],vx:fi.f*640,o:fi,t:0});SFX.tone(240,.3,.16,'sawtooth',700);shake=Math.max(shake,4)}else if(a.k=='dash'){fi.vx=fi.f*920;dust(fi.x,8)}else if(a.k=='spin'){fi.vx=fi.f*260}else if(a.k=='super'){fi.vx=fi.f*980;fi.vy=330;dust(fi.x,12);shake=Math.max(shake,8)}else if(fi.y<=0)fi.vx=fi.f*(a.k=='upper'?120:170)}
      if(ph==1&&!d.proj){const J=fk(fi),p=J[d.limb];fi.trail.push([p[0],p[1],0]);if(!a.hit&&!o.ko&&hurt(o,p))doHit(fi,o,J)}
      if(ph==2&&a.t>d.st+d.ac+d.rc*.45&&fi==me&&buf){const b=buf;buf=null;fi.act=null;if(b=='p'||b=='k')attack(fi,b);else if(b=='d')dodge(fi);else if(b=='s')superAtk(fi);else if(b=='b')blast(fi);else if(b=='dp')doMove(fi,'dash');else if(b=='dk')doMove(fi,'spin')}
      else if(a.t>d.st+d.ac+d.rc){fi.act=null;fi.chainT=0;if(fi.ai&&fi.combo>0&&!o.ko){fi.combo--;attack(fi,Math.random()<.6?'p':'k')}}}
    else{if(fi==me)mv=(keys.R?1:0)-(keys.L?1:0);else mv=fi.mv||0;if(phase!='fight')mv=0;
      if(fi.y>0)target=POSE.jump;else if(mv){fi.walk+=dt*11*mv*fi.f;const s=Math.sin(fi.walk);target=P({tF:.1+.48*s,sF:.1+.48*s-.35-.3*Math.max(0,-Math.cos(fi.walk)),tB:.1-.48*s,sB:.1-.48*s-.35-.3*Math.max(0,Math.cos(fi.walk)),t:.16})}
      else{const b=Math.sin(T*3.2+(fi.ai?1:0))*.04;target=P({t:.12+b,fF:2.55+b*2,fB:2.75-b*2})}
      if(fi.y<=0){const want=mv*260;fi.vx+=(want-fi.vx)*Math.min(1,dt*14)}else fi.vx+=(mv*230-fi.vx)*Math.min(1,dt*3)}
    if(!fi.act&&!fi.ko&&fi.dodgeT<=0&&fi.stun<=0)fi.f=Math.sign(o.x-fi.x)||fi.f;
    for(const k of KEYS)fi.pose[k]+=(target[k]-fi.pose[k])*Math.min(1,dt*rate);
    // motion
    fi.vy-=2300*dt;fi.y+=fi.vy*dt;if(fi.y<=0){if(fi.vy<-400)dust(fi.x,6);fi.y=0;fi.vy=0}
    if(fi.y<=0&&!fi.act&&fi.dodgeT<=0&&fi.stun<=0&&!(fi==me?(keys.L||keys.R):fi.mv))fi.vx*=1-Math.min(1,dt*10);else if(fi.stun>0||fi.ko||fi.act)fi.vx*=1-Math.min(1,dt*(fi.y>0?.5:5));
    fi.x=clamp(fi.x+fi.vx*dt,70,AW-70);
    for(const g of fi.ghosts)g.t+=dt;fi.ghosts=fi.ghosts.filter(g=>g.t<.25);for(const t of fi.trail)t[2]+=dt;fi.trail=fi.trail.filter(t=>t[2]<(fi.act&&fi.act.k=='super'?.4:.16));if(fi.act&&fi.act.k=='super'&&((T*60)|0)%2==0)fi.ghosts.push({J:fk(fi),t:0})};
  // ---------- drawing ----------
  const limbPath=(c,pts)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])};
  const drawFighter=(c,fi,J,alpha=1,ghost)=>{const col=fi.col,dark=shade(col,-.38),lw=8.5;c.lineCap='round';c.lineJoin='round';c.globalAlpha=alpha;
    const strokeL=(pts,cl,w=lw)=>{if(!ghost){c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=w+4;limbPath(c,pts);c.stroke()}c.strokeStyle=cl;c.lineWidth=w;limbPath(c,pts);c.stroke()};
    strokeL([J.sh,J.eB,J.hB],ghost||dark);strokeL([J.hip,J.kB,J.fB],ghost||dark);
    strokeL([J.hip,J.nk],ghost||col,lw+2);
    // head
    c.fillStyle='rgba(0,0,0,.55)';if(!ghost){c.beginPath();c.arc(J.hd[0],J.hd[1],HR+2.5,0,TAU);c.fill()}c.fillStyle=ghost||col;c.beginPath();c.arc(J.hd[0],J.hd[1],HR,0,TAU);c.fill();
    if(!ghost){c.fillStyle=rg(c,J.hd[0]-HR*.35,J.hd[1]-HR*.4,1,HR,[[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.arc(J.hd[0],J.hd[1],HR,0,TAU);c.fill();
      // eye (faces forward)
      const ex=J.hd[0]+fi.f*HR*.45,ey=J.hd[1]-HR*.1;c.fillStyle=fi.ko?'#222':'#14080a';if(fi.ko){c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(ex-3,ey-3);c.lineTo(ex+3,ey+3);c.moveTo(ex+3,ey-3);c.lineTo(ex-3,ey+3);c.stroke()}else{c.beginPath();c.ellipse(ex,ey,2.6,3.6,0,0,TAU);c.fill()}
      accessory(c,fi,J)}
    strokeL([J.hip,J.kF,J.fF],ghost||col);strokeL([J.sh,J.eF,J.hF],ghost||col);
    if(!ghost){for(const h of[J.hF,J.hB]){c.fillStyle=h==J.hB?dark:col;c.beginPath();c.arc(h[0],h[1],5.5,0,TAU);c.fill()}}
    c.globalAlpha=1};
  const accessory=(c,fi,J)=>{const[hx,hy]=J.hd,f=fi.f,a=Math.atan2(J.hd[0]-J.nk[0],-(J.hd[1]-J.nk[1]));c.save();c.translate(hx,hy);c.rotate(a);
    if(fi.acc=='scarf'){c.fillStyle='#e11d2e';c.fillRect(-HR-1,-5,HR*2+2,6)}
    if(fi.acc=='band'){c.fillStyle='#14080a';c.fillRect(-HR-1,-6,HR*2+2,6)}
    if(fi.acc=='hood'){c.fillStyle=shade(fi.col,-.55);c.beginPath();c.arc(0,0,HR+3,Math.PI*1.02,Math.PI*1.98+(f>0?0:0));c.lineTo(-f*(HR+10),HR*.3);c.closePath();c.fill()}
    if(fi.acc=='hat'){c.fillStyle='#d8b060';c.beginPath();c.moveTo(-HR*2.2,-HR*.35);c.lineTo(0,-HR*1.6);c.lineTo(HR*2.2,-HR*.35);c.closePath();c.fill();c.strokeStyle='#8a6a30';c.lineWidth=1.5;c.stroke()}
    if(fi.acc=='spikes'){c.fillStyle=shade(fi.col,-.5);c.beginPath();for(let i=0;i<5;i++){const x=-HR+i*HR*.5;c.moveTo(x-4,-HR*.7);c.lineTo(x-f*4,-HR*1.7);c.lineTo(x+4,-HR*.8)}c.fill()}
    c.restore();
    if(fi.acc=='scarf'||fi.acc=='band'){// ribbon tails trail behind with a little physics
      const base=[hx-f*HR*.8,hy-HR*.3];if(!fi.rib.length)for(let i=0;i<6;i++)fi.rib.push([base[0],base[1]]);fi.rib[0]=base;
      for(let i=1;i<fi.rib.length;i++){const p=fi.rib[i],q=fi.rib[i-1];p[0]+=(-fi.vx*.004-f*.8)+Math.sin(T*9+i)*.6;p[1]+=.9;const dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy)||1;p[0]=q[0]+dx/l*7;p[1]=q[1]+dy/l*7}
      c.strokeStyle=fi.acc=='scarf'?'#e11d2e':'#14080a';c.lineWidth=4;c.beginPath();c.moveTo(...fi.rib[0]);for(const p of fi.rib)c.lineTo(...p);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(...fi.rib[0]);for(const p of fi.rib.slice(0,4))c.lineTo(p[0],p[1]+5);c.stroke()}};
  const drawStageLights=(c,k)=>{// live lights in world space (parallax 0.6)
    if(k==0){for(let i=0;i<4;i++){const x=180+i*380,fl=.7+.3*Math.sin(T*(3+i)+i*2)*(Math.sin(T*17+i)>.95?0:1);c.globalAlpha=fl*.5;c.drawImage(i%2?PINK:CYAN,x-140,GY-320,280,220);c.globalAlpha=1}
      const bl=Math.sin(T*2.4)>.3;if(bl){c.drawImage(PINK,300-14,170-14,28,28)}}
    if(k==1){for(let i=0;i<5;i++){const x=160+i*300,sw=Math.sin(T*1.4+i)*.12,ly=GY-300;c.save();c.translate(x,ly-60);c.rotate(sw);c.strokeStyle='#2a1010';c.lineWidth=2;c.beginPath();c.moveTo(0,-40);c.lineTo(0,0);c.stroke();
      c.globalAlpha=.8+.2*Math.sin(T*5+i);c.drawImage(GLW,-60,-30,120,120);c.globalAlpha=1;c.fillStyle=lg(c,-16,0,16,0,[[0,'#c81a1a'],[.5,'#ff5a3a'],[1,'#a01010']]);c.beginPath();c.ellipse(0,30,17,24,0,0,TAU);c.fill();c.fillStyle='#2a0a0a';c.fillRect(-9,4,18,5);c.fillRect(-9,52,18,5);c.restore()}}
    if(k==2){for(let i=0;i<5;i++){const x=110+i*320,y=GY-190,fl=1+.15*Math.sin(T*19+i*3)+.1*Math.sin(T*31+i);c.fillStyle='#2a1a14';c.fillRect(x-5,y,10,80);c.fillRect(x-12,y-6,24,8);
      c.globalCompositeOperation='lighter';c.drawImage(FIRE,x-70*fl,y-110*fl,140*fl,150*fl);c.fillStyle='rgba(255,220,120,.9)';c.beginPath();c.moveTo(x-9,y-4);c.quadraticCurveTo(x-6*fl,y-30*fl,x+Math.sin(T*9+i)*4,y-44*fl);c.quadraticCurveTo(x+8,y-24,x+9,y-4);c.fill();c.globalCompositeOperation='source-over'}}};
  const drawFloor=(c,k)=>{const x0=-200,x1=AW+200;
    if(k==0){c.fillStyle=lg(c,0,GY,0,H+60,[[0,'#1a1020'],[1,'#07040a']]);c.fillRect(x0,GY,x1-x0,200);c.strokeStyle='rgba(255,255,255,.04)';c.lineWidth=2;for(let x=0;x<AW;x+=90){c.beginPath();c.moveTo(x,GY);c.lineTo(x+(x-camX)*.6,H+80);c.stroke()}
      for(const[x,col]of[[260,'rgba(255,60,140,.18)'],[700,'rgba(60,220,255,.14)'],[1150,'rgba(255,60,140,.15)']]){c.fillStyle=lg(c,0,GY,0,GY+100,[[0,col],[1,'rgba(0,0,0,0)']]);c.fillRect(x-60,GY,120,100)}}
    if(k==1){c.fillStyle=lg(c,0,GY,0,H+60,[[0,'#9a5a30'],[1,'#4a2410']]);c.fillRect(x0,GY,x1-x0,200);c.strokeStyle='rgba(40,16,6,.45)';c.lineWidth=2;for(let y=GY+12,i=0;y<H+60;y+=14+i*4,i++){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}
      for(let x=-100;x<AW+100;x+=120){c.beginPath();c.moveTo(x,GY);c.lineTo(x+(x-camX)*.7,H+80);c.stroke()}c.fillStyle='rgba(255,220,160,.12)';c.fillRect(x0,GY,x1-x0,4)}
    if(k==2){c.fillStyle=lg(c,0,GY,0,H+60,[[0,'#3a2018'],[1,'#120806']]);c.fillRect(x0,GY,x1-x0,200);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=2;for(let x=-100;x<AW+100;x+=110){c.beginPath();c.moveTo(x,GY);c.lineTo(x+(x-camX)*.7,H+80);c.stroke()}
      c.strokeStyle=`rgba(255,${100+40*Math.sin(T*2)|0},20,.7)`;c.lineWidth=2.5;c.shadowColor='#ff5a1a';c.shadowBlur=10;c.beginPath();for(const[a,b]of[[150,40],[520,60],[880,30],[1300,50]]){c.moveTo(a,GY+20);c.lineTo(a+b,GY+40);c.lineTo(a+b-20,GY+70);c.lineTo(a+b+30,GY+100)}c.stroke();c.shadowBlur=0}
    c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x0,GY,x1-x0,2)};
  const bar=(c,x,y,w,fi,right)=>{const f=fi.hp/fi.max,l=fi.lag/fi.max;c.fillStyle='rgba(8,4,6,.8)';c.beginPath();c.roundRect(x-4,y-4,w+8,30,12);c.fill();c.strokeStyle='rgba(225,29,46,.6)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(x,y,w,22,9);c.fill();const bx=(k)=>right?x+w*(1-k):x;
    c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.roundRect(bx(l),y,Math.max(0,w*l),22,9);c.fill();
    c.fillStyle=lg(c,x,0,x+w,0,f>.3?[[0,'#ff3b50'],[1,'#ffb03a']]:[[0,'#ff1a2a'],[1,'#ff4a3a']]);c.beginPath();c.roundRect(bx(f),y,Math.max(0,w*f),22,9);c.fill();
    c.fillStyle='rgba(255,255,255,.25)';c.fillRect(bx(f)+4,y+3,Math.max(0,w*f-8),5)};
  const meter=(c,x,y,w,fi,right)=>{const f=fi.sp/100,full=f>=1;c.fillStyle='rgba(8,4,6,.8)';c.beginPath();c.roundRect(x,y,w,10,5);c.fill();
    c.fillStyle=full?`hsl(${45+Math.sin(T*10)*8},100%,${58+Math.sin(T*10)*10}%)`:'#c99a1e';c.beginPath();c.roundRect(right?x+w*(1-f):x,y,Math.max(4,w*f),10,5);c.fill();
    if(full){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.4+.3*Math.sin(T*10);c.drawImage(SPARK,right?x-20:x+w-40,y-30,60,70);c.restore()}};
  const drawHUD=c=>{bar(c,28,22,340,me,false);bar(c,W-368,22,340,foe,true);meter(c,150,60,218,me,false);meter(c,W-368,60,200,foe,true);
    if(me.sp>=100){c.font='700 13px Outfit,sans-serif';c.fillStyle='#ffd34a';c.textAlign='left';c.fillText(touch?'⚡ SUPER READY: tap ⚡':'⚡ SUPER READY: press I or E',150,90)}c.font='400 16px "Russo One",sans-serif';c.fillStyle='#fff';c.textAlign='left';c.fillText('YOU',30,70);c.textAlign='right';c.fillText(foe.name,W-30,70);
    c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.textAlign='left';c.fillText(me.boost>0?'⚡ POWER HIT READY':'',30,108);c.textAlign='right';c.fillText('LV '+(lvl+1),W-30-c.measureText(foe.name).width*1.5-14,70);
    c.textAlign='center';c.fillStyle='rgba(8,4,6,.85)';c.beginPath();c.roundRect(W/2-40,12,80,54,14);c.fill();c.strokeStyle='rgba(225,29,46,.7)';c.stroke();c.fillStyle=timer<10?'#ff4757':'#fff';c.font='400 30px "Russo One",sans-serif';c.fillText(Math.ceil(timer),W/2,50);
    c.font='600 12px Outfit,sans-serif';c.fillStyle='#ffd34a';c.fillText(score+' pts',W/2,84);
    if(msg&&msg.t>0){const k=Math.min(1,msg.t*3),sc=msg.small?1:1+Math.max(0,(msg.t0||msg.t)-msg.t)*0;c.globalAlpha=k;c.font=msg.small?'400 26px "Russo One",sans-serif':'400 64px "Russo One",sans-serif';c.fillStyle=msg.c||'#fff';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=26;
      c.fillText(msg.s,W/2,msg.small?150:H*.38);c.shadowBlur=0;if(msg.sub){c.font='600 18px Outfit,sans-serif';c.fillStyle='#fff';c.fillText(msg.sub,W/2,H*.38+36)}c.globalAlpha=1}
    c.textAlign='left'};
  // ---------- main ----------
  return{w:W,h:H,
    reset(){reset();SFX.resume()},
    step(dt){T+=dt;if(hitstop>0){hitstop-=dt;return}if(slow>0){slow-=dt;dt*=.35}
      shake=Math.max(0,shake-dt*40);if(msg)msg.t-=dt;comboT-=dt;if(comboT<=0)combo=0;
      for(const fi of[me,foe])fi.lag+=(fi.hp-fi.lag)*Math.min(1,dt*(fi.lag>fi.hp?2:20));me.boost=Math.max(0,me.boost-dt*.4);foe.boost=Math.max(0,foe.boost-dt*.4);
      if(phase=='intro'){phT+=dt;if(phT>1.3&&!msg.go){msg={s:'FIGHT!',t:.8,c:'#ffd34a',go:1};SFX.tone(660,.3,.15,'square',990)}if(phT>1.7)phase='fight'}
      if(phase=='fight'){timer-=dt;if(timer<=0){timer=0;const meF=me.hp/me.max,foF=foe.hp/foe.max;phase='ko';phT=0;if(meF>=foF){me.won=true;foe.stun=1;msg={s:'TIME! YOU WIN',t:2,c:'#ffd34a'};const b=150*(lvl+1);api.add(b);score+=b}else{foe.won=true;msg={s:'TIME UP',t:2,c:'#ff4757'};me.lost=1}}}
      if(phase=='fight'&&foe.ai)aiThink(foe,dt);
      stepF(me,foe,dt);stepF(foe,me,dt);
      if(buf&&free(me)){const b=buf;buf=null;if(b=='dp')doMove(me,'dash');else if(b=='dk')doMove(me,'spin');else if(b=='b')blast(me);else if(b=='p'||b=='k')attack(me,b)}
      for(const b of shots){b.t+=dt;b.x+=b.vx*dt;const o=b.o==me?foe:me;const top=GY-o.y-150,bot=GY-o.y;if(!b.dead&&Math.abs(b.x-o.x)<30&&b.y>top&&b.y<bot&&ballHit(b,o))b.dead=1;
        if(Math.random()<.6)parts.push({x:b.x-Math.sign(b.vx)*10,y:b.y+(Math.random()-.5)*14,vx:-b.vx*.2,vy:(Math.random()-.5)*60,l:.25,k:b.o==me?'bl':'fl'})}
      for(const a of shots)for(const b of shots)if(a!=b&&a.o!=b.o&&!a.dead&&!b.dead&&Math.abs(a.x-b.x)<26){a.dead=b.dead=1;fx.push({x:(a.x+b.x)/2,y:a.y,t:0,big:true,col:'#fff'});SFX.noise(.2,.3,2000,1,400)}
      shots=shots.filter(b=>!b.dead&&b.t<2.2&&b.x>-100&&b.x<AW+100);
      // keep fighters from overlapping
      if(me.y<30&&foe.y<30&&!me.ko&&!foe.ko){const d=foe.x-me.x,m=46;if(Math.abs(d)<m){const s=Math.sign(d)||1,p=(m-Math.abs(d))/2;me.x=clamp(me.x-s*p,70,AW-70);foe.x=clamp(foe.x+s*p,70,AW-70)}}
      if(phase=='ko'){phT+=dt;if(phT>2.6){if(me.ko||me.lost){api.end((me.ko?'K.O. by '+foe.name:'Time up')+' · reached level '+(lvl+1));phase='over'}else{lvl++;me.hp=Math.min(100,me.hp+35);me.lag=me.hp;startFight()}}}
      // camera
      const mid=(me.x+foe.x)/2,sp=Math.abs(me.x-foe.x),z=clamp(1.28-sp/1400,1,1.22);camZ+=(z-camZ)*Math.min(1,dt*3);const half=W/2/camZ;camX+=(clamp(mid,half-200,AW-half+200)-camX)*Math.min(1,dt*5);
      // particles
      for(const fx_ of fx)fx_.t+=dt;fx=fx.filter(f=>f.t<.35);for(const p of pops){p.t+=dt;p.y-=dt*60}pops=pops.filter(p=>p.t<.8);
      for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.k=='dust')p.vy+=200*dt}parts=parts.filter(p=>p.l>0);
      const st=lvl%3;const fxk=STG[st].fx;if(fxk=='petal'&&Math.random()<dt*14)parts.push({x:camX-600+Math.random()*1300,y:-20,vx:-40-Math.random()*40,vy:50+Math.random()*40,l:9,k:'petal',r:Math.random()*TAU});
      if(fxk=='ember'&&Math.random()<dt*22)parts.push({x:camX-600+Math.random()*1200,y:H+10,vx:(Math.random()-.5)*30,vy:-60-Math.random()*80,l:6,k:'ember'})},
    draw(c){const st=lvl%3,bg=BG[st];c.save();if(shake>0)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake*.6);
      // parallax background
      const off=camX-AW/2;c.drawImage(bg.far,W/2-700-off*.08,0,1400,540);c.drawImage(bg.mid,W/2-900-off*.3,GY-540+40,1800,540);
      // world
      c.save();c.translate(W/2,GY);c.scale(camZ,camZ);c.translate(-camX,-GY);
      drawStageLights(c,st);drawFloor(c,st);
      const Jm=fk(me),Jf=fk(foe);
      // floor reflections
      c.save();c.beginPath();c.rect(camX-W,GY,W*2,200);c.clip();c.translate(0,GY*2);c.scale(1,-1);for(const[fi,J]of[[foe,Jf],[me,Jm]])drawFighter(c,fi,J,st==2?.12:.2);c.restore();
      for(const fi of[me,foe]){const s=clamp(1-fi.y/300,.3,1);c.fillStyle=`rgba(0,0,0,${.45*s})`;c.beginPath();c.ellipse(fi.x,GY+2,42*s,8*s,0,0,TAU);c.fill()}
      for(const fi of[foe,me])for(const g of fi.ghosts)drawFighter(c,fi,g.J,.35*(1-g.t/.25),fi==me?'rgba(108,240,255,.8)':'rgba(255,120,140,.8)');
      // strike trails
      c.globalCompositeOperation='lighter';for(const fi of[me,foe]){if(fi.trail.length<2)continue;c.strokeStyle=fi==me?'rgba(255,230,160,.6)':'rgba(255,90,110,.55)';c.lineCap='round';for(let i=1;i<fi.trail.length;i++){const a=fi.trail[i-1],b=fi.trail[i];c.lineWidth=14*(1-b[2]/.16);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}c.globalCompositeOperation='source-over';
      // boost aura
      for(const fi of[me,foe])if(fi.boost>0){c.globalAlpha=.4+.2*Math.sin(T*12);c.drawImage(SPARK,fi.x-60,(fk(fi).hip[1])-110,120,170);c.globalAlpha=1}
      const order=me.act?[foe,me]:[me,foe];for(const fi of order)drawFighter(c,fi,fi==me?Jm:Jf);
      for(const[fi,J]of[[me,Jm],[foe,Jf]]){if(fi.blk){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.55+.2*Math.sin(T*14);c.strokeStyle='#6cf0ff';c.lineWidth=6;c.beginPath();const cx=J.sh[0]+fi.f*24,cy=J.sh[1]+6;if(fi.f>0)c.arc(cx,cy,48,-1.3,1.3);else c.arc(cx,cy,48,Math.PI-1.3,Math.PI+1.3);c.stroke();c.restore()}
        if(fi.gd<100&&!fi.ko){const bx=J.hd[0]-26,by=J.hd[1]-HR-18;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx-1,by-1,54,7);c.fillStyle=fi.gd<30?'#ff4757':'#6cf0ff';c.fillRect(bx,by,52*fi.gd/100,5)}}
      c.globalCompositeOperation='lighter';for(const b of shots){const me_=b.o==me,r=22+Math.sin(T*30)*3;c.drawImage(me_?CYAN:FIRE,b.x-r*2.4,b.y-r*2.4,r*4.8,r*4.8);c.fillStyle=me_?'#e8ffff':'#fff0c0';c.beginPath();c.arc(b.x,b.y,r*.45,0,TAU);c.fill();
        c.strokeStyle=me_?'rgba(108,240,255,.8)':'rgba(255,150,60,.8)';c.lineWidth=3;c.beginPath();c.arc(b.x,b.y,r*.75,T*20,T*20+4);c.stroke()}
      for(const p of parts)if(p.k=='bl'||p.k=='fl'){c.globalAlpha=Math.min(1,p.l*3);c.fillStyle=p.k=='bl'?'#6cf0ff':'#ff9a3a';c.beginPath();c.arc(p.x,p.y,3+p.l*10,0,TAU);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      // hit sparks
      c.globalCompositeOperation='lighter';for(const f of fx){const k=f.t/.35,r=(f.big?70:46)*(.4+k);c.globalAlpha=1-k;c.drawImage(SPARK,f.x-r,f.y-r,r*2,r*2);c.strokeStyle=f.col;c.lineWidth=3;c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU+f.x;c.moveTo(f.x+Math.cos(a)*r*.3,f.y+Math.sin(a)*r*.3);c.lineTo(f.x+Math.cos(a)*r*.9,f.y+Math.sin(a)*r*.9)}c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
      for(const p of parts){if(p.k=='dust'){c.globalAlpha=p.l*1.2;c.fillStyle=st==1?'#c89a70':'#8a7a80';c.beginPath();c.arc(p.x,p.y,4+(.5-p.l)*14,0,TAU);c.fill()}}c.globalAlpha=1;
      c.font='400 22px "Russo One",sans-serif';c.textAlign='center';for(const p of pops){c.globalAlpha=1-p.t/.8;c.fillStyle='#14080a';c.fillText(p.s,p.x+2,p.y+2);c.fillStyle=p.c;c.fillText(p.s,p.x,p.y)}c.globalAlpha=1;c.textAlign='left';
      c.restore();
      // screen-space weather
      if(STG[st].fx=='rain'){c.strokeStyle='rgba(190,200,230,.35)';c.lineWidth=1.2;c.beginPath();for(let i=0;i<140;i++){const y=((i*131.7)%H+T*900)%(H+40)-20,x=((i*211.3)%W+y*.18)%W;c.moveTo(x,y);c.lineTo(x-4,y+18)}c.stroke();
        c.fillStyle='rgba(200,210,240,.35)';for(let i=0;i<14;i++){const k=(T*3+i*.37)%1,x=((i*97+Math.floor(T*3+i*.37)*131)%W);c.globalAlpha=1-k;c.beginPath();c.ellipse(x,GY+10+(i%5)*14,3+k*10,1+k*2,0,0,TAU);c.fill()}c.globalAlpha=1}
      for(const p of parts){if(p.k=='petal'){c.save();c.translate(p.x-camX+W/2,p.y);c.rotate(p.r+T*2);c.fillStyle='#ffb0c8';c.beginPath();c.ellipse(0,0,5,3,0,0,TAU);c.fill();c.restore()}
        if(p.k=='spk'){c.globalAlpha=Math.min(1,p.l*2);c.fillStyle='#ffe27a';c.beginPath();c.arc(p.x-camX+W/2,p.y,3+p.l*6,0,TAU);c.fill();c.globalAlpha=1}
        if(p.k=='ember'){c.globalAlpha=Math.min(1,p.l/2);c.fillStyle='#ffb040';c.fillRect(p.x-camX+W/2,p.y,2.5,2.5);c.globalAlpha=1}}
      if(slow>0){c.fillStyle=`rgba(108,240,255,${Math.min(.12,slow*.2)})`;c.fillRect(0,0,W,H)}
      c.restore();drawHUD(c)},
    key(code,down){
      if(code=='ArrowLeft'||code=='KeyA')keys.L=down;if(code=='ArrowRight'||code=='KeyD')keys.R=down;if(code=='KeyO'||code=='KeyB'||code=='KeyQ')keys.B=down;
      if(!down)return;
      let a=null;if(code=='KeyJ'||code=='KeyZ'||code=='KeyF')a='p';else if(code=='KeyK'||code=='KeyX'||code=='KeyG')a='k';else if(code=='KeyL'||code=='KeyC'||code=='ShiftLeft'||code=='ShiftRight'||code=='KeyS'||code=='ArrowDown')a='d';
      else if(code=='ArrowUp'||code=='KeyW'||code=='Space'){jump(me);return}
      else if(code=='KeyH'||code=='KeyR'){if(!blast(me)&&me.sp>=30)buf='b';return}
      else if(code=='KeyI'||code=='KeyE'||code=='KeyV'||code=='KeyU'){if(!superAtk(me)&&me.sp>=100)buf='s';return}
      if(!a)return;
      if(a=='d'){if(!dodge(me))buf='d';return}
      if(me.dodgeT>0){buf=a=='p'?'dp':'dk';return}
      if(free(me))attack(me,a);else buf=a},
    ptr(){},padHot:()=>me&&phase=='fight'?[...(me.sp>=100?['KeyI']:[]),...(me.sp>=30&&me.bcd<=0?['KeyH']:[])]:[],
    _S:()=>({shots:shots.length,blk:me.blk,fblk:foe.blk,gd:me.gd|0,sp:me.sp|0,act:me.act?.k,fact:foe.act?.k,phase,lvl,me:me.hp|0,foe:foe.hp|0,x:me.x|0,fx:foe.x|0,timer:timer|0}),_F:()=>[me,foe],_K:k=>{keys=k}};
}
CRIMZO.add({id:'stick',isNew:true,name:'Stick Brawl',cat:'Action',make:stick,
  pad:{l:[['◀','ArrowLeft'],['▶','ArrowRight'],['▲','ArrowUp']],r:[['🔥','KeyH'],['🛡','KeyO'],['⚡','KeyI'],['💨','KeyL'],['🦶','KeyK'],['👊','KeyJ']]},
  blurb:'A stickman street fight. Punch, kick, dodge and combo your way up a ladder of rivals on a neon rooftop, a sunset dojo and a lava temple.',
  how:'Move with ← → (or A D), jump with ↑. Punch with J, kick with K, dodge with L. Press punch 3 times for a jab, cross and uppercut; punch then kick for a high kick. Dodge right before a hit for a PERFECT DODGE: time slows down and your next hit is a power hit. Landing hits fills your gold SUPER bar: when it glows, press ⚡ (I or E) for a flying super kick. NEW MOVES: hold 🛡 BLOCK (O) to take much less damage (watch the blue guard bar, it can break), throw a 🔥 ENERGY BLAST (H) for a third of the gold bar, dodge then punch for a DASH PUNCH, dodge then kick for a SPIN KICK. Rivals now block, throw fireballs and punish missed attacks.',
  score:'Points',
  ctl:{pc:[['← → / A D','Move'],['↑ / W','Jump'],['J','Punch 👊'],['K','Kick 🦶'],['L / Shift','Dodge 💨'],['I / E','Super ⚡'],['O (hold)','Block 🛡'],['H','Energy blast 🔥'],['Dodge + J / K','Dash punch / Spin kick']],touch:[['◀ ▶','Move'],['▲','Jump'],['👊','Punch'],['🦶','Kick'],['💨','Dodge'],['⚡','Super (when gold bar is full)'],['🛡 (hold)','Block'],['🔥','Energy blast'],['💨 then 👊 / 🦶','Dash punch / Spin kick']]},
  art:()=>frame('stick',`<rect width="320" height="200" fill="#1a0a20"/><circle cx="240" cy="50" r="22" fill="#ffd8e0"/><rect y="150" width="320" height="50" fill="#120812"/>
    <g stroke="#f4f4f4" stroke-width="7" stroke-linecap="round" fill="none"><circle cx="110" cy="70" r="11" fill="#f4f4f4"/><path d="M110 82 L104 120 M108 92 L138 98 L162 92 M108 92 L92 108 L98 84 M104 120 L120 140 L126 158 M104 120 L88 140 L80 158"/></g>
    <g stroke="#3a7ae8" stroke-width="7" stroke-linecap="round" fill="none"><circle cx="210" cy="76" r="11" fill="#3a7ae8"/><path d="M212 88 L222 124 M214 98 L196 110 L182 100 M214 98 L232 112 L226 90 M222 124 L200 128 L172 118 M222 124 L236 142 L240 158"/></g>
    <circle cx="168" cy="96" r="10" fill="#ffd34a" opacity=".8"/>`,'#2a0a2a','#0a0408')});
