// Last Knight: a 2D dungeon maze. Run, jump, climb ladders, grab and climb ledges, drop down through platforms.
// Find the key and reach the gate on every level, open chests for power-ups and beat a boss every third level.
function knight(api){
  const W=800,H=480,Z=1.3,VW=W/Z,VH=H/Z,TS=32,TAU=Math.PI*2,{mk,lg,rg}=GFX,GRAV=1500,RW=14,RH=9;
  const TOUCH=matchMedia('(pointer:coarse)').matches;
  let seed=1;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,RI=(a,b)=>a+Math.floor(R()*(b-a+1));
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],rgbK=(a,k)=>`rgb(${Math.min(255,a[0]*k)|0},${Math.min(255,a[1]*k)|0},${Math.min(255,a[2]*k)|0})`;

  // ---------- themes + stone textures ----------
  const THEMES=[
    {n:'Stone Dungeon',st:'#66728c',mor:'#1a1f2c',top:'#9aa6c0',fog:[6,8,18]},
    {n:'Ember Caves',st:'#8a5444',mor:'#200e0a',top:'#c48a66',fog:[20,6,4]},
    {n:'Moss Crypt',st:'#62735a',mor:'#141a10',top:'#9ab07c',fog:[5,12,6]}];
  const bricks=(base,mor,k,bg)=>mk(128,128,c=>{c.fillStyle=mor;c.fillRect(0,0,128,128);const b=hex(base);
    for(let row=0;row<4;row++){const off=(row%2)*24;let acc=0;const ws=[];while(128-acc>64){const w=R()<.5?32:48;ws.push(w);acc+=w}ws.push(128-acc);acc=0;
      for(const w of ws){for(const ox of[0,-128]){const x=off+acc+ox,y=row*32,j=k*(.82+R()*.3);c.fillStyle=rgbK(b,j);c.fillRect(x+1.5,y+1.5,w-3,29);
          c.fillStyle=`rgba(255,255,255,${bg?.04:.13})`;c.fillRect(x+1.5,y+1.5,w-3,3);c.fillRect(x+1.5,y+1.5,2,29);c.fillStyle=`rgba(0,0,0,${bg?.2:.28})`;c.fillRect(x+1.5,y+27.5,w-3,3);c.fillRect(x+w-3.5,y+1.5,2,29);
          for(let i=0;i<w*.7;i++){c.fillStyle=R()<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.07)';c.fillRect(x+2+R()*(w-4),y+3+R()*26,1+R()*2,1+R()*2)}}acc+=w}}
    if(bg){c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.2;for(let i=0;i<3;i++){let x=R()*128,y=R()*128;c.beginPath();c.moveTo(x,y);for(let k2=0;k2<5;k2++){x+=(R()-.5)*14;y+=4+R()*6;c.lineTo(x,y)}c.stroke()}}});
  const TEX=THEMES.map(t=>({fg:bricks(t.st,t.mor,1,false),bg:bricks(t.st,t.mor,.36,true)}));
  let PATC=null,PAT=null;
  const sh=(w,h,dir)=>mk(w,h,c=>{c.fillStyle=dir=='t'?lg(c,0,0,0,h,[[0,'rgba(0,0,0,.5)'],[1,'rgba(0,0,0,0)']]):dir=='l'?lg(c,0,0,w,0,[[0,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']]):lg(c,w,0,0,0,[[0,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,w,h)});
  const SH_T=sh(TS,TS,'t'),SH_L=sh(14,TS,'l'),SH_R=sh(14,TS,'r');
  const LC=document.createElement('canvas');LC.width=W;LC.height=H;const LX=LC.getContext('2d');

  // ---------- level state ----------
  // tiles: 0 air, 1 stone, 2 wooden platform (one-way), 3 ladder, 4 ladder top (one-way), 5 spikes
  let map,MW,MH,GX,GY,rooms,links,lvl,theme,TH,boss,arena,torches,items,foes,shots,parts,gate,hasKey,seen,bossF,bossOn,bossDone,doorTiles;
  let P,pw,state,stT,banner,keys={},jbuf=0,camX=0,camY=0,shake=0,T=0,atkId=0,runSeed=1,msgT=0;
  const tile=(cx,cy)=>cx<0||cy<0||cx>=MW||cy>=MH?1:map[cy*MW+cx];
  const setT=(x,y,v)=>{if(x>=0&&y>=0&&x<MW&&y<MH)map[y*MW+x]=v};
  const isSolid=t=>t==1,isOne=t=>t==2||t==4,isLad=t=>t==3||t==4;

  const buildLevel=n=>{lvl=n;boss=n%3==0;TH=Math.floor((n-1)/3)%3;theme=THEMES[TH];seed=(runSeed+n*7919)%2147483646+1;
    GX=boss?3:Math.min(6,3+Math.floor((n-1)/2));GY=boss?3:Math.min(4,2+Math.floor(n/3));
    const AW=boss?24:0;MW=GX*RW+1+AW;MH=GY*RH+1;map=new Uint8Array(MW*MH).fill(1);
    rooms=[];for(let ry=0;ry<GY;ry++)for(let rx=0;rx<GX;rx++){const r={rx,ry,x0:rx*RW+1,x1:rx*RW+RW-1,y0:ry*RH+1,fy:ry*RH+RH-1,res:new Set(),nb:[]};rooms.push(r);
      for(let x=r.x0;x<=r.x1;x++)for(let y=r.y0;y<=r.fy;y++)setT(x,y,0)}
    const RM=(rx,ry)=>rooms[ry*GX+rx];
    // maze: depth-first search over the room grid, plus a few extra loops
    links=[];const vis=new Set([0]),stack=[RM(0,0)];
    const link=(a,b)=>{links.push([a,b]);a.nb.push(b);b.nb.push(a)};
    while(stack.length){const r=stack[stack.length-1],opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[r.rx+dx,r.ry+dy]).filter(([x,y])=>x>=0&&y>=0&&x<GX&&y<GY&&!vis.has(y*GX+x));
      if(!opts.length){stack.pop();continue}const [x,y]=opts[Math.floor(R()*opts.length)],o=RM(x,y);vis.add(y*GX+x);link(r,o);stack.push(o)}
    for(let k=0;k<Math.floor(GX*GY/6);k++){const r=rooms[Math.floor(R()*rooms.length)];if(r.rx<GX-1&&!r.nb.includes(RM(r.rx+1,r.ry)))link(r,RM(r.rx+1,r.ry))}
    // carve the links: side doors at floor level, ladders through holes in the floor
    for(const [a0,b0] of links){let a=a0,b=b0;if(a.rx>b.rx||a.ry>b.ry)[a,b]=[b,a];
      if(a.ry==b.ry){const wx=b.rx*RW;for(let y=a.fy-2;y<=a.fy;y++)setT(wx,y,0);a.res.add(a.x1).add(a.x1-1);b.res.add(b.x0).add(b.x0+1)}
      else{let hx;for(let tries=0;tries<20;tries++){hx=a.x0+RI(2,RW-5);if(!a.res.has(hx)&&!b.res.has(hx))break}
        const hy=a.fy+1;setT(hx,hy,4);for(let y=hy+1;y<=b.fy;y++)setT(hx,y,3);for(const d of[-1,0,1]){a.res.add(hx+d);b.res.add(hx+d)}}}
    // boss arena: two rooms tall, joined to the bottom-right room
    arena=null;if(boss){const ax0=GX*RW+1,ax1=MW-2,ay0=(GY-2)*RH+1,fy=GY*RH-1;for(let x=ax0;x<=ax1;x++)for(let y=ay0;y<=fy;y++)setT(x,y,0);
      doorTiles=[];for(let y=fy-2;y<=fy;y++){setT(GX*RW,y,0);doorTiles.push([GX*RW,y])}RM(GX-1,GY-1).res.add(RM(GX-1,GY-1).x1).add(RM(GX-1,GY-1).x1-1);
      arena={x0:ax0,x1:ax1,y0:ay0,fy};for(const [px,py,len] of [[ax0+3,fy-4,4],[ax1-6,fy-4,4],[ax0+9,fy-8,5],[ax0+2,fy-11,4],[ax1-5,fy-11,4]])for(let x=px;x<px+len;x++)setT(x,py,2)}
    // fill rooms with blocks, platforms, spikes, coins, torches and enemies
    items=[];foes=[];shots=[];parts=[];torches=[];hasKey=boss;bossF=null;bossOn=false;bossDone=false;seen=new Set();
    const free=(r,x)=>!r.res.has(x)&&x>r.x0&&x<r.x1;
    const k=DIFF.p(.7,1,1.3);
    rooms.forEach((r,i)=>{const start=i==0;
      torches.push({x:(r.x0+3)*TS+16,y:(r.fy-2)*TS+8},{x:(r.x1-3)*TS+16,y:(r.fy-2)*TS+8});
      if(R()<.45){const w=RI(2,4),h=RI(1,2)+(R()<.25&&!start?1:0),bx=r.x0+RI(2,RW-4-w);let ok=true;for(let x=bx-1;x<=bx+w;x++)if(!free(r,x))ok=false;
        if(ok){for(let x=bx;x<bx+w;x++){for(let y=r.fy-h+1;y<=r.fy;y++)setT(x,y,1);r.res.add(x)}items.push({k:'coin',x:(bx+w/2)*TS,y:(r.fy-h+1)*TS-16})}}
      if(R()<.6){const len=RI(3,5),py=r.fy-RI(3,4),px=r.x0+RI(1,RW-2-len);let ok=true;for(let x=px;x<px+len;x++)if(tile(x,py)!=0||r.res.has(x)&&tile(x,r.fy+1)==4)ok=false;
        if(ok){for(let x=px;x<px+len;x++){setT(x,py,2);if(R()<.6)items.push({k:'coin',x:x*TS+16,y:py*TS-16})}}}
      if(!start&&R()<.3+n*.04){const w=RI(1,2),sx=r.x0+RI(3,RW-5);let ok=true;for(let x=sx-1;x<=sx+w;x++)if(!free(r,x)||tile(x,r.fy)!=0)ok=false;if(ok)for(let x=sx;x<sx+w;x++){setT(x,r.fy,5);r.res.add(x)}}
      for(let c2=0;c2<RI(1,3);c2++){const x=r.x0+RI(1,RW-3);if(tile(x,r.fy)==0&&isSolid(tile(x,r.fy+1)))items.push({k:'coin',x:x*TS+16,y:(r.fy+1)*TS-16})}
      if(!start){const nf=Math.round(RI(0,Math.min(3,1+Math.floor(n/2)))*k);for(let f=0;f<nf;f++){const x=(r.x0+RI(2,RW-4))*TS+16,ty=R();
        if(ty<.3)foes.push(mkFoe('bat',x,(r.y0)*TS+14));else if(ty<.55&&n>=2)foes.push(mkFoe('arch',x,(r.fy+1)*TS));else foes.push(mkFoe('skel',x,(r.fy+1)*TS))}}});
    // key, chest and gate: the gate is in the room farthest from the start, the key in a far dead end
    const dist=new Map([[rooms[0],0]]),q=[rooms[0]];while(q.length){const r=q.shift();for(const o of r.nb)if(!dist.has(o)){dist.set(o,dist.get(r)+1);q.push(o)}}
    const byD=rooms.slice(1).sort((a,b)=>dist.get(b)-dist.get(a));
    const spot=r=>{for(let t=0;t<30;t++){const x=r.x0+RI(2,RW-4);if(tile(x,r.fy)==0&&isSolid(tile(x,r.fy+1))&&!r.res.has(x))return x}return r.x0+2};
    if(!boss){const ex=byD[0];const gx=spot(ex);gate={x:gx*TS+16,y:(ex.fy+1)*TS,open:false};ex.res.add(gx);
      const dead=byD.filter(r=>r!=ex&&r.nb.length==1),kr=dead[0]||byD[1]||ex,kx=spot(kr);items.push({k:'key',x:kx*TS+16,y:(kr.fy+1)*TS-22});kr.res.add(kx);
      const cr=dead[1]||byD[2];if(cr&&(n%2==1||n==2)){const cx=spot(cr);items.push({k:'chest',x:cx*TS+16,y:(cr.fy+1)*TS,open:false})}}
    else{gate={x:(arena.x1-1)*TS,y:(arena.fy+1)*TS,open:false};const cr=byD.find(r=>r.nb.length==1)||byD[0];const cx=spot(cr);items.push({k:'chest',x:cx*TS+16,y:(cr.fy+1)*TS,open:false});
      for(const x of[arena.x0+3,arena.x0+11,arena.x1-4])torches.push({x:x*TS+16,y:(arena.fy-2)*TS+8},{x:x*TS+16,y:(arena.fy-9)*TS+8})}
    // remove items stuck inside stone
    items=items.filter(it=>!isSolid(tile(Math.floor(it.x/TS),Math.floor((it.y-2)/TS))));
    const sr=rooms[0];P.x=(sr.x0+1)*TS+16;P.y=(sr.fy+1)*TS;P.vx=P.vy=0;P.st='norm';P.inv=1;
    camX=P.x-VW/2;camY=P.y-VH*.6;banner={t:'LEVEL '+n,s:boss?'A boss is waiting! Find the arena':theme.n+' · find the key 🔑 then the gate',l:3.2};
    PAT=null;SFX.tone(392,.15,.12,'triangle',523)};

  // ---------- enemies ----------
  function mkFoe(k,x,y){const b={k,x,y,vx:0,vy:0,dir:Math.random()<.5?-1:1,t:Math.random()*5,cd:1+Math.random(),sw:0,fl:0,stun:0,ground:false,hitId:-1};
    if(k=='skel')Object.assign(b,{w:22,h:46,hp:2+Math.floor(lvl/4)});
    if(k=='arch')Object.assign(b,{w:22,h:46,hp:2+Math.floor(lvl/5),cd:2});
    if(k=='bat')Object.assign(b,{w:22,h:16,hp:1,awake:false,cool:0,hy:y});
    if(k=='golem')Object.assign(b,{w:64,h:84,hp:16,boss:1,name:'STONE GOLEM',air:false});
    if(k=='wraith')Object.assign(b,{w:46,h:58,hp:15,boss:1,name:'FIRE WRAITH',swoop:0,sw2:6});
    if(k=='dk')Object.assign(b,{w:26,h:72,hp:26,boss:1,name:'THE BLACK KNIGHT',mode:'walk',mt:0});
    if(b.boss){b.hp=Math.round(b.hp*(1+Math.floor((lvl-1)/9)*.6)*DIFF.p(.75,1,1.25));b.max=b.hp}
    return b}

  // ---------- physics helpers (feet at y) ----------
  const hitBox=(x0,y0,x1,y1)=>{for(let cy=Math.floor(y0/TS);cy<=Math.floor((y1-.01)/TS);cy++)for(let cx=Math.floor(x0/TS);cx<=Math.floor((x1-.01)/TS);cx++)if(isSolid(tile(cx,cy)))return{cx,cy};return null};
  const moveX=(e,dx)=>{if(!dx)return false;e.x+=dx;const h=hitBox(e.x-e.w/2,e.y-e.h,e.x+e.w/2,e.y);if(h){e.x=dx>0?h.cx*TS-e.w/2-.01:(h.cx+1)*TS+e.w/2+.01;return true}return false};
  const moveY=(e,dy,one)=>{e.ground=false;if(!dy)return;const py=e.y;e.y+=dy;
    if(dy>0){const x0=e.x-e.w/2,x1=e.x+e.w/2;for(let cy=Math.floor(py/TS);cy<=Math.floor((e.y-.01)/TS);cy++)for(let cx=Math.floor(x0/TS);cx<=Math.floor((x1-.01)/TS);cx++){const t=tile(cx,cy);if(isSolid(t)||(one&&isOne(t)&&py<=cy*TS+.5)){e.y=cy*TS;e.vy=0;e.ground=true;return}}}
    else{const h=hitBox(e.x-e.w/2,e.y-e.h,e.x+e.w/2,e.y-e.h+1);if(h){e.y=(h.cy+1)*TS+e.h;e.vy=0}}};
  const los=(x0,y0,x1,y1)=>{const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/12);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(isSolid(tile(Math.floor(x/TS),Math.floor(y/TS))))return false}return true};
  const ovl=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&a.y-a.h<b.y&&b.y-b.h<a.y;
  const burst=(x,y,col,n,sp=160,g=1)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:.5+Math.random()*.5,m:1,col,s:1.5+Math.random()*2.5,g})}};

  // ---------- player ----------
  const newP=()=>({x:0,y:0,w:16,h:54,vx:0,vy:0,face:1,ground:false,st:'norm',t:0,inv:0,atk:-1,cd:0,bcd:0,drop:0,jumps:0,coy:0,ph:0,hp:DIFF.p(5,4,3),max:DIFF.p(5,4,3)});
  const POW={boots:['DOUBLE JUMP BOOTS','Press jump again in the air'],fire:['FIRE SWORD','Your sword hits twice as hard and reaches further'],bolt:['MAGIC BOLT','Press K (or ✨) to shoot magic'],dash:['SWIFT BOOTS','Run much faster'],shield:['SHIELD','Blocks the next 3 hits'],heart:['EXTRA HEART','+1 max heart and full health']};
  const givePower=(x,y)=>{const pool=['boots','fire','bolt','dash'].filter(p=>!pw[p]);let p=pool.length&&Math.random()<.75?pool[Math.floor(Math.random()*pool.length)]:(Math.random()<.5?'shield':'heart');
    if(p=='shield')pw.shield=3;else if(p=='heart'){P.max=Math.min(8,P.max+1);P.hp=P.max}else pw[p]=1;
    banner={t:POW[p][0]+'!',s:POW[p][1],l:2.6,c:'#ffd34a'};burst(x,y-20,'#ffd34a',30,220);SFX.tone(523,.12,.15,'triangle',784);setTimeout(()=>SFX.tone(784,.2,.15,'triangle',1046),120)};
  const hurt=(d,fx)=>{if(P.inv>0||state!='play')return;if(pw.shield>0){pw.shield--;P.inv=.9;burst(P.x,P.y-24,'#7ad8ff',16);SFX.tone(700,.15,.15,'triangle',400);return}
    P.hp-=d;P.inv=1.3;P.vx=(P.x<fx?-1:1)*230;P.vy=-340;P.st='norm';shake=8;SFX.noise(.25,.3,700,1,200);SFX.tone(220,.2,.15,'square',110);burst(P.x,P.y-24,'#ff3b4e',14);
    if(P.hp<=0){state='dead';stT=0;banner={t:'YOU FELL',s:'Reached level '+lvl,l:9,c:'#ff4757'};SFX.tone(300,.8,.2,'sawtooth',60)}};
  const climbCol=()=>Math.floor(P.x/TS);
  const canClimb=()=>{const cc=climbCol();for(let r=Math.floor((P.y-P.h+6)/TS);r<=Math.floor((P.y-2)/TS);r++)if(isLad(tile(cc,r)))return true;return false};
  const startClimb=()=>{P.st='climb';P.vx=0;P.vy=0;P.x=climbCol()*TS+16;P.jumps=0};
  const jump=()=>{if(P.st=='climb'){P.st='norm';P.vy=-420;P.jumps=1;return true}
    if(P.st=='hang'){P.st='pull';P.t=0;return true}
    if(P.ground||P.coy>0){P.vy=-525;P.jumps=1;P.coy=0;P.ground=false;burst(P.x,P.y,'rgba(200,200,210,.7)',6,60,0);SFX.tone(330,.08,.08,'sine',520);return true}
    if(pw.boots&&P.jumps<2){P.vy=-500;P.jumps=2;burst(P.x,P.y,'#ffd34a',10,90,0);SFX.tone(520,.1,.1,'sine',900);return true}return false};
  const attack=()=>{if(state!='play'||P.cd>0||P.st!='norm')return;P.atk=0;P.cd=.36;atkId++;SFX.noise(.12,.14,2400,1.5,900)};
  const bolt=()=>{if(state!='play'||!pw.bolt||P.bcd>0||P.st=='hang'||P.st=='pull')return;P.bcd=.65;shots.push({k:'bolt',pl:1,x:P.x+P.face*14,y:P.y-28,vx:P.face*520,vy:0,r:7});SFX.tone(880,.12,.12,'triangle',1500)};

  const damage=(f,d,dir)=>{f.hp-=d;f.fl=.15;f.hitId=atkId;burst(f.x,f.y-f.h/2,f.boss?'#ffb35c':'#f2ead8',8,140);SFX.tone(f.boss?180:260,.08,.12,'square',120);
    if(!f.boss){f.vx=dir*170;f.vy=-160;f.stun=.3}else shake=4;
    if(f.hp<=0){f.dead=true;api.add(f.boss?500:25);api.ev?.('kill');burst(f.x,f.y-f.h/2,f.k=='bat'?'#5a3a6a':'#e8e2d0',f.boss?60:18,f.boss?320:200);SFX.noise(.3,.25,900,1,200);
      for(let i=0;i<(f.boss?12:Math.random()<.5?1:0);i++)items.push({k:'coin',x:f.x+(Math.random()-.5)*f.w*2,y:f.y-10-Math.random()*30,fall:1,vy:-200-Math.random()*200});
      if(!f.boss&&Math.random()<.12)items.push({k:'heart',x:f.x,y:f.y-14});
      if(f.boss){bossDone=true;bossOn=false;for(const [x,y] of doorTiles)setT(x,y,0);gate.open=true;items.push({k:'chest',x:f.x,y:(arena.fy+1)*TS,open:false});banner={t:'BOSS DEFEATED!',s:'The gate is open',l:3,c:'#ffd34a'};shake=12;SFX.boom?.(.5)}}};

  // ---------- update ----------
  const stepPlayer=dt=>{const L=keys.ArrowLeft||keys.KeyA,Rt=keys.ArrowRight||keys.KeyD,U=keys.ArrowUp||keys.KeyW,D=keys.ArrowDown||keys.KeyS,jh=keys.Space||U;
    const dir=(Rt?1:0)-(L?1:0);P.inv=Math.max(0,P.inv-dt);P.cd=Math.max(0,P.cd-dt);P.bcd=Math.max(0,P.bcd-dt);P.drop=Math.max(0,P.drop-dt);P.coy=Math.max(0,P.coy-dt);jbuf=Math.max(0,jbuf-dt);
    if(P.atk>=0){P.atk+=dt/.26;if(P.atk>=1)P.atk=-1}
    if(P.st=='hang'){P.vx=P.vy=0;if(jbuf>0||U){jbuf=0;P.st='pull';P.t=0}else if(D){P.st='norm';P.y+=2;P.drop=.15}return}
    if(P.st=='pull'){P.t+=dt/.32;const t=Math.min(1,P.t);if(t<.6){P.y=P.py0+(P.ty-P.py0)*(t/.6)}else{P.y=P.ty;P.x=P.px0+(P.tx-P.px0)*((t-.6)/.4)}if(P.t>=1){P.st='norm';P.ground=true;P.x=P.tx;P.y=P.ty}return}
    if(P.st=='climb'){if(jbuf>0&&!U){jbuf=0;jump();return}jbuf=0;const v=(U?-1:D?1:0)*140;P.ph+=Math.abs(v)*dt*.08;P.x+=(climbCol()*TS+16-P.x)*Math.min(1,dt*14);
      moveY(P,v*dt,false);const cc=climbCol();
      if(v<0&&!isLad(tile(cc,Math.floor((P.y-1)/TS)))){P.y=(Math.floor((P.y-1)/TS)+1)*TS;P.st='norm';P.ground=true;P.vy=0;return}
      if(v>0&&P.ground){P.st='norm';return}
      if(!canClimb()){P.st='norm';return}
      if(dir&&!U&&!D){P.face=dir;P.st='norm';P.vx=dir*90}return}
    // normal
    if(dir)P.face=dir;const spd=(pw.dash?265:200)*(P.atk>=0&&P.ground?.45:1);P.vx+=(dir*spd-P.vx)*Math.min(1,dt*(P.ground?14:6));
    if(U&&canClimb()&&P.vy>=-100){jbuf=0;startClimb();return}
    if(D&&P.ground){const below=tile(climbCol(),Math.floor((P.y+2)/TS));if(below==4){startClimb();P.y+=6;return}
      const x0=Math.floor((P.x-P.w/2)/TS),x1=Math.floor((P.x+P.w/2-.01)/TS),r=Math.floor((P.y+2)/TS);let one=true;for(let x=x0;x<=x1;x++)if(isSolid(tile(x,r)))one=false;if(one&&isOne(tile(climbCol(),r))){P.drop=.22;P.y+=2;P.ground=false}}
    if(jbuf>0&&jump())jbuf=0;
    P.vy=Math.min(900,P.vy+GRAV*dt*(P.vy<0&&!jh?2.2:1));
    const wasG=P.ground;moveX(P,P.vx*dt);moveY(P,P.vy*dt,P.drop<=0);if(wasG&&!P.ground&&P.vy>=0)P.coy=.1;if(P.ground)P.jumps=0;
    if(P.ground&&Math.abs(P.vx)>20)P.ph+=dt*P.vx*.05*P.face;
    // ledge grab
    if(!P.ground&&P.vy>0&&dir==P.face&&!D){const fx=Math.floor((P.x+P.face*(P.w/2+3))/TS),top=P.y-P.h,r=Math.floor((top+8)/TS),ty=r*TS;
      if(isSolid(tile(fx,r))&&!isSolid(tile(fx,r-1))&&!isSolid(tile(fx,r-2))&&ty>=top-4&&ty<=top+16&&!isSolid(tile(Math.floor(P.x/TS),r-1))){
        P.st='hang';P.vx=P.vy=0;P.x=P.face>0?fx*TS-P.w/2-.5:(fx+1)*TS+P.w/2+.5;P.y=ty+P.h-6;P.px0=P.x;P.py0=P.y;P.tx=P.face>0?fx*TS+P.w/2+3:(fx+1)*TS-P.w/2-3;P.ty=ty;SFX.tone(240,.06,.08)}}
    // spikes
    {const r=Math.floor((P.y-4)/TS);for(let x=Math.floor((P.x-P.w/2+3)/TS);x<=Math.floor((P.x+P.w/2-3)/TS);x++)if(tile(x,r)==5&&P.y>r*TS+TS-14){hurt(1,x*TS+16);P.vy=-480}}};

  const stepFoes=dt=>{for(const f of foes){f.t+=dt;f.fl=Math.max(0,f.fl-dt);f.stun=Math.max(0,f.stun-dt);f.cd-=dt;const dx=P.x-f.x,dy=P.y-f.y,ad=Math.abs(dx);
      if(f.k=='skel'||f.k=='arch'){f.vy=Math.min(900,f.vy+GRAV*dt);
        if(f.stun>0){f.vx*=1-dt*4}
        else if(f.k=='skel'){const see=ad<220&&Math.abs(dy)<44&&los(f.x,f.y-30,P.x,P.y-30);if(see&&f.sw<=0)f.dir=Math.sign(dx)||1;let sp=see?95:55;
          if(f.sw>0){sp=0;const prev=f.sw;f.sw-=dt;if(prev>.2&&f.sw<=.2&&Math.abs(P.x-(f.x+f.dir*22))<28&&Math.abs(dy)<40)hurt(1,f.x)}
          else if(see&&ad<42&&f.cd<=0){f.sw=.55;f.cd=1.1}
          const fx=Math.floor((f.x+f.dir*(f.w/2+3))/TS),below=tile(fx,Math.floor((f.y+2)/TS)),here=tile(fx,Math.floor((f.y-4)/TS));
          if(f.ground&&((!isSolid(below)&&!isOne(below))||here==5)){if(see)sp=0;else f.dir*=-1}
          f.vx=f.dir*sp}
        else{f.vx=0;if(ad<420&&Math.abs(dy)<80){f.dir=Math.sign(dx)||1;if(f.cd<=0&&los(f.x,f.y-32,P.x,P.y-26)){f.cd=DIFF.p(2.8,2.2,1.6);f.sw=.4;shots.push({k:'arrow',x:f.x+f.dir*16,y:f.y-32,vx:f.dir*300,vy:(dy+6)*.25,r:4});SFX.tone(600,.06,.08,'triangle',300)}}f.sw=Math.max(0,f.sw-dt)}
        if(moveX(f,f.vx*dt)&&f.k=='skel')f.dir*=-1;moveY(f,f.vy*dt,true)}
      else if(f.k=='bat'){if(!f.awake){if(Math.hypot(dx,dy)<240&&los(f.x,f.y,P.x,P.y-24))f.awake=true;continue}
        f.cool-=dt;const tx=f.cool>0?f.x-Math.sign(dx)*60:P.x,ty=f.cool>0?f.hy+20:P.y-26,ddx=tx-f.x,ddy=ty-f.y,d=Math.hypot(ddx,ddy)||1;
        f.vx+=(ddx/d*115-f.vx)*dt*2.5;f.vy+=(ddy/d*115-f.vy)*dt*2.5+Math.sin(f.t*9)*40*dt;
        const nx=f.x+f.vx*dt,ny=f.y+f.vy*dt;if(!isSolid(tile(Math.floor(nx/TS),Math.floor((f.y-8)/TS))))f.x=nx;else f.vx*=-.5;if(!isSolid(tile(Math.floor(f.x/TS),Math.floor((ny-8)/TS))))f.y=ny;else f.vy*=-.5;
        if(f.cool<=0&&ovl(f,P)){hurt(1,f.x);f.cool=1.2}}
      else stepBoss(f,dt,dx,dy,ad);
      if(f.hp>0&&!f.boss&&f.k!='bat'&&isSolid(tile(Math.floor(f.x/TS),Math.floor((f.y-f.h/2)/TS))))f.dead=true}
    foes=foes.filter(f=>!f.dead)};

  const stepBoss=(f,dt,dx,dy,ad)=>{if(!bossOn)return;const A=arena,ax0=A.x0*TS,ax1=(A.x1+1)*TS,fy=(A.fy+1)*TS;
    if(f.k=='golem'){f.vy=Math.min(900,f.vy+GRAV*dt);f.dir=Math.sign(dx)||1;f.vx=f.air?f.vx:f.dir*(f.hp<f.max/2?75:52);
      if(f.cd<=0&&!f.air){if(Math.random()<.5){f.vy=-460;f.air=true;f.vx=f.dir*60;f.cd=2.4}else{f.cd=2;const tt=.9;shots.push({k:'rock',x:f.x,y:f.y-f.h,vx:dx/tt,vy:-520,g:1,r:13});SFX.tone(140,.2,.15,'square',80)}}
      moveX(f,f.vx*dt);moveY(f,f.vy*dt,false);if(f.air&&f.ground){f.air=false;shake=10;SFX.noise(.4,.35,300,1,60);for(const s of[-1,1])shots.push({k:'wave',x:f.x+s*30,y:f.y,vx:s*300,vy:0,life:1.6,r:10});burst(f.x,f.y,'#9a8a74',20,200)}
      if(ovl(f,P))hurt(1,f.x)}
    else if(f.k=='wraith'){f.sw2-=dt;const mid=(ax0+ax1)/2,hw=(ax1-ax0)/2-80;let tx=mid+Math.sin(f.t*.55)*hw,ty=A.y0*TS+120+Math.sin(f.t*1.7)*24;
      if(f.sw2<=0){f.swoop=2.4;f.sw2=DIFF.p(5,4.2,3.4);f.sx=P.x;f.sy=P.y-30}
      if(f.swoop>0){f.swoop-=dt;if(f.swoop>.7){tx=f.sx;ty=f.sy}}
      f.x+=(tx-f.x)*Math.min(1,dt*(f.swoop>0?3.2:1.4));f.y+=(ty-f.y)*Math.min(1,dt*(f.swoop>0?3.2:1.4));
      if(f.cd<=0&&f.swoop<=0){f.cd=f.hp<f.max/2?1.5:2.2;const a=Math.atan2(P.y-26-(f.y-30),P.x-f.x);for(const o of[-.28,0,.28])shots.push({k:'fire',x:f.x,y:f.y-30,vx:Math.cos(a+o)*230,vy:Math.sin(a+o)*230,r:9});SFX.noise(.25,.2,1200,1,400)}
      if(ovl(f,P))hurt(1,f.x)}
    else if(f.k=='dk'){f.vy=Math.min(900,f.vy+GRAV*dt);f.mt-=dt;
      if(f.mode=='walk'){f.dir=Math.sign(dx)||1;f.vx=f.dir*95;if(f.cd<=0){const r=Math.random();if(ad<70){f.mode='swing';f.mt=.55}else if(r<.55){f.mode='wind';f.mt=.45}else{f.mode='leap';f.vy=-640;f.vx=clamp(dx/.85,-420,420);f.mt=1}f.cd=DIFF.p(2,1.5,1.1)}}
      else if(f.mode=='wind'){f.vx=0;if(f.mt<=0){f.mode='charge';f.mt=.6;SFX.noise(.3,.2,800,1,300)}}
      else if(f.mode=='charge'){f.vx=f.dir*440;if(f.mt<=0)f.mode='walk'}
      else if(f.mode=='swing'){f.vx=0;if(f.mt<.25&&f.mt+dt>=.25&&Math.abs(P.x-(f.x+f.dir*30))<36&&Math.abs(dy)<50)hurt(1,f.x);if(f.mt<=0)f.mode='walk'}
      else if(f.mode=='leap'){if(f.ground&&f.mt<.8){f.mode='walk';shake=8;for(const s of[-1,1])shots.push({k:'wave',x:f.x+s*20,y:f.y,vx:s*260,vy:0,life:1.1,r:10})}}
      moveX(f,f.vx*dt);moveY(f,f.vy*dt,false);if((f.mode=='charge'||f.mode=='leap')&&ovl(f,P))hurt(1,f.x)}
    f.x=clamp(f.x,ax0+f.w/2,ax1-f.w/2)};

  const stepShots=dt=>{for(const s of shots){s.t=(s.t||0)+dt;if(s.g)s.vy+=GRAV*.9*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.k=='wave'){s.life-=dt;if(s.life<=0||isSolid(tile(Math.floor((s.x+Math.sign(s.vx)*10)/TS),Math.floor((s.y-10)/TS))))s.dead=1;if(Math.random()<.5)parts.push({x:s.x,y:s.y-4,vx:(Math.random()-.5)*60,vy:-80-Math.random()*80,l:.4,m:.4,col:'#b0a080',s:2,g:1})}
      else if(isSolid(tile(Math.floor(s.x/TS),Math.floor(s.y/TS)))){s.dead=1;burst(s.x,s.y,s.k=='bolt'?'#8fd0ff':s.k=='fire'?'#ff8a2a':'#a09080',8,120)}
      if(s.dead)continue;
      if(s.pl){for(const f of foes)if(Math.abs(f.x-s.x)<f.w/2+s.r&&s.y>f.y-f.h-s.r&&s.y<f.y+s.r&&(!f.boss||bossOn)){damage(f,f.boss?2:2,Math.sign(s.vx));s.dead=1;break}}
      else if(s.k=='wave'){if(Math.abs(P.x-s.x)<16&&P.y>s.y-26&&P.y<=s.y+2&&P.st!='hang'){hurt(1,s.x);s.dead=1}}
      else if(Math.abs(P.x-s.x)<P.w/2+s.r&&s.y>P.y-P.h-s.r&&s.y<P.y+s.r){hurt(1,s.x);s.dead=1}
      if(s.t>6)s.dead=1}
    shots=shots.filter(s=>!s.dead)};

  const stepAttack=()=>{if(P.atk<.15||P.atk>.7)return;const reach=pw.fire?60:46,bx=P.x+P.face*reach/2,box={x:bx,y:P.y+4,w:reach,h:56};
    for(const f of foes)if(f.hitId!=atkId&&ovl(box,f)&&(!f.boss||bossOn))damage(f,pw.fire?2:1,P.face);
    for(const s of shots)if(!s.pl&&s.k!='wave'&&Math.abs(s.x-bx)<reach/2+s.r&&s.y>P.y-56&&s.y<P.y+4){s.dead=1;burst(s.x,s.y,'#fff',8,140);SFX.tone(1200,.05,.08)}};

  const stepItems=dt=>{for(const it of items){it.t=(it.t||0)+dt;if(it.fall){it.vy+=GRAV*dt;it.y+=it.vy*dt;const r=Math.floor(it.y/TS);if(it.vy>0&&(isSolid(tile(Math.floor(it.x/TS),r))||isOne(tile(Math.floor(it.x/TS),r)))){it.y=r*TS-1;it.fall=0}}
      const dx=it.x-P.x,dy=it.y-(P.y-22);if(it.k=='chest'){if(!it.open&&Math.abs(dx)<26&&Math.abs(it.y-P.y)<30){it.open=true;givePower(it.x,it.y);api.add(50)}continue}
      if(Math.abs(dx)<20&&Math.abs(dy)<30){it.dead=1;if(it.k=='coin'){api.add(10);SFX.tone(1320,.06,.08,'sine',1760);burst(it.x,it.y,'#ffd34a',5,80,0)}
        else if(it.k=='key'){hasKey=true;api.add(100);banner={t:'KEY FOUND!',s:'Now find the gate 🚪',l:2.6,c:'#ffd34a'};SFX.tone(660,.15,.15,'triangle',990);burst(it.x,it.y,'#ffd34a',24,200)}
        else if(it.k=='heart'){P.hp=Math.min(P.max,P.hp+1);SFX.tone(880,.1,.1,'sine',1320)}}}
    items=items.filter(i=>!i.dead)};

  const stepGate=dt=>{msgT-=dt;if(Math.abs(P.x-gate.x)<22&&Math.abs(P.y-gate.y)<8&&P.st=='norm'){
      if(!gate.open&&hasKey&&!boss){gate.open=true;SFX.tone(392,.2,.15,'triangle',784);burst(gate.x,gate.y-40,'#ffd34a',20,160)}
      if(gate.open){state='clear';stT=0;api.add(100*lvl);store.set('knight-best',Math.max(lvl,+store.get('knight-best',0)||0));banner={t:'LEVEL '+lvl+' CLEAR!',s:boss?'You beat the boss!':'Onwards, brave knight',l:2,c:'#6cff9a'};SFX.tone(523,.15,.15,'triangle',784);setTimeout(()=>SFX.tone(784,.3,.15,'triangle',1046),150)}
      else if(msgT<=0){msgT=2;banner={t:'LOCKED',s:boss?'Defeat the boss first':'Find the key 🔑 first',l:1.6,c:'#ff4757'}}}
    if(boss&&!bossOn&&!bossDone&&P.x>(arena.x0+2)*TS){bossOn=true;for(const [x,y] of doorTiles)setT(x,y,1);const k=['golem','wraith','dk'][Math.floor(lvl/3-1)%3];
      bossF=mkFoe(k,(arena.x0+arena.x1)/2*TS+TS*4,k=='wraith'?(arena.y0+4)*TS:(arena.fy+1)*TS);foes.push(bossF);banner={t:bossF.name,s:'Defeat it to open the gate!',l:2.6,c:'#ff4757'};shake=6;SFX.tone(110,.6,.2,'sawtooth',55)}};

  // ---------- drawing ----------
  const steel=(c,y0,y1,K)=>lg(c,0,y0,0,y1,K.dark?[[0,'#5a5e6e'],[.5,'#2a2c36'],[1,'#121218']]:[[0,'#f4f6fa'],[.45,'#a8aebe'],[1,'#4a4f5e']]);
  const KN={tab:'#c4162a',plume:'#e11d2e',cape:['#e11d2e','#6a0812'],belt:'#ffd34a'},DKN={dark:1,tab:'#3a1a4a',plume:'#1a0a20',cape:['#4a1a5a','#14061a'],belt:'#a8a8b0'};
  // a tall, slim armoured knight: two-part legs and arms with knees and elbows, tapered torso, small helmet
  const segP=(p,a,l)=>[p[0]-Math.sin(a)*l,p[1]+Math.cos(a)*l];
  const limbS=(c,p0,p1,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke()};
  const drawKnight=(c,x,y,face,pose,ph,atk,K,sc=1,fire)=>{c.save();c.translate(x,y);c.scale(face*sc,sc);
    const run=pose=='run',hip=[0,-30],dk=K.dark;
    const steelC=dk?['#4a4e5c','#2a2c36','#16161c']:['#e8ecf4','#a8aebe','#5a5f70'];
    let A=[-.06,.1],B=[.08,.08];
    if(run){const sn=Math.sin(ph);A=[sn*.72,-sn*.72];B=[.15+.95*Math.max(0,Math.sin(ph+1.3)),.15+.95*Math.max(0,Math.sin(ph+1.3+Math.PI))]}
    else if(pose=='jump'){A=[-.95,.3];B=[1.3,.55]}else if(pose=='fall'){A=[-.35,.25];B=[.5,.35]}
    else if(pose=='climb'){const sn=Math.sin(ph);A=[-.35+sn*.45,-.35-sn*.45];B=[.9+sn*.3,.9-sn*.3]}else if(pose=='hang'||pose=='pull'){A=[.08,-.06];B=[.18,.12]}
    // cape behind everything
    {const cw=run?Math.sin(ph*2)*3:0,cl=pose=='jump'?-10:pose=='fall'?7:0;c.fillStyle=lg(c,0,-48,0,-10,[[0,K.cape[0]],[1,K.cape[1]]]);c.beginPath();c.moveTo(-5,-47);c.quadraticCurveTo(-13-(run?6:0),-30+cl,-12-(run?11:3)+cw,-12+cl);c.lineTo(-7,-15+cl*.5);c.lineTo(-1,-30);c.closePath();c.fill()}
    const leg=(a,b,back)=>{const kn=segP(hip,a,15.5),an=segP(kn,a+b,14.5),col=back?steelC[2]:steelC[1];
      limbS(c,hip,kn,6.6,col);limbS(c,kn,an,5.4,col);if(!back){limbS(c,[hip[0]+1,hip[1]+2],[kn[0]+1,kn[1]-2],2,steelC[0])}
      c.fillStyle=back?steelC[2]:steelC[0];c.beginPath();c.arc(kn[0],kn[1],2.8,0,TAU);c.fill();
      c.save();c.translate(an[0],an[1]);c.rotate((a+b)*.4);c.fillStyle=dk?'#0c0c10':'#2c2e38';c.beginPath();c.roundRect(-3,-2,10,5,2.5);c.fill();c.restore()};
    // arm angles (same convention: 0 = hanging down, grows going backward-up-forward)
    let aa=-.35,fa=-.9;if(atk>=0){aa=2.6+atk*2.9;fa=aa}else if(pose=='climb'){aa=Math.PI+Math.sin(ph)*.3;fa=aa}else if(pose=='hang'||pose=='pull'){aa=Math.PI-.12;fa=aa}
    else if(run){aa=-.25-Math.sin(ph)*.45;fa=aa-.7}else if(pose=='jump'){aa=-1.1;fa=-1.6}else if(pose=='fall'){aa=-.8;fa=-1.2}
    const sh=[1.5,-46];
    // back arm
    {let ba=run?.2+Math.sin(ph)*.5:.15,bf=ba-.5;if(pose=='climb'){ba=Math.PI-Math.sin(ph)*.3;bf=ba}if(pose=='hang'||pose=='pull'){ba=Math.PI+.12;bf=ba}
      const el=segP([-2,-46],ba,11),hd=segP(el,bf,10);limbS(c,[-2,-46],el,5,steelC[2]);limbS(c,el,hd,4.4,steelC[2]);c.fillStyle=dk?'#0c0c10':'#2c2e38';c.beginPath();c.arc(hd[0],hd[1],2.6,0,TAU);c.fill()}
    leg(A[1],B[1],true);leg(A[0],B[0],false);
    // torso: broad shoulders, slim waist
    c.fillStyle=lg(c,-7,0,7,0,[[0,steelC[2]],[.45,steelC[0]],[1,steelC[1]]]);c.beginPath();c.moveTo(-7,-48);c.lineTo(7,-48);c.quadraticCurveTo(7.5,-40,5,-33);c.lineTo(5.5,-28);c.lineTo(-5.5,-28);c.lineTo(-5,-33);c.quadraticCurveTo(-7.5,-40,-7,-48);c.closePath();c.fill();
    c.fillStyle=K.tab;c.beginPath();c.moveTo(-4.5,-46);c.lineTo(4.5,-46);c.lineTo(4,-31);c.lineTo(4.6,-21);c.lineTo(0,-18.5);c.lineTo(-4.6,-21);c.lineTo(-4,-31);c.closePath();c.fill();
    c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();c.moveTo(0,-44);c.lineTo(0,-33);c.moveTo(-2.5,-39);c.lineTo(2.5,-39);c.stroke();
    c.fillStyle=K.belt;c.fillRect(-5.5,-32,11,2.4);
    // neck + helmet + plume
    c.fillStyle=steelC[2];c.fillRect(-2,-51,4,4);
    c.fillStyle=lg(c,0,-62,0,-50,[[0,steelC[0]],[1,steelC[2]]]);c.beginPath();c.roundRect(-4.5,-62,9.5,12,[5,5,3,3]);c.fill();
    c.fillStyle=dk?'#ff2a3a':'#0a0a10';c.fillRect(.5,-57.5,4.5,1.8);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-3,-61,2,5);
    c.fillStyle=K.plume;c.beginPath();c.moveTo(0,-62);c.quadraticCurveTo(-6,-70,-14,-62);c.quadraticCurveTo(-7,-65,-1,-59);c.fill();
    // front arm with pauldron and sword
    const el=segP(sh,aa,11),hd=segP(el,fa,10);
    if(atk>=0&&atk<.85){c.strokeStyle=fire?'rgba(255,150,60,.75)':'rgba(255,255,255,.55)';c.lineWidth=fire?9:6;c.lineCap='round';c.beginPath();c.arc(sh[0],sh[1],fire?42:36,2.6+Math.PI/2,aa+Math.PI/2);c.stroke()}
    limbS(c,sh,el,5.4,steelC[1]);limbS(c,el,hd,4.6,steelC[1]);c.fillStyle=steelC[0];c.beginPath();c.ellipse(sh[0],sh[1]+1,5,4,0,0,TAU);c.fill();
    c.save();c.translate(hd[0],hd[1]);c.rotate(fa);c.fillStyle=dk?'#0c0c10':'#2c2e38';c.beginPath();c.arc(0,0,2.8,0,TAU);c.fill();
    if(pose!='climb'&&pose!='hang'&&pose!='pull'){const BL=fire?32:27;c.fillStyle='#5a3a18';c.fillRect(-1.3,-3,2.6,6);c.fillStyle=K.belt;c.fillRect(-5,2.5,10,2.5);
      c.fillStyle=fire?lg(c,0,5,0,5+BL,[[0,'#ffd080'],[1,'#ff4a1a']]):dk?'#6a6e7a':lg(c,-2,0,2,0,[[0,'#ffffff'],[1,'#9aa0ae']]);c.beginPath();c.moveTo(-1.8,5);c.lineTo(1.8,5);c.lineTo(1.8,5+BL-4);c.lineTo(0,5+BL);c.lineTo(-1.8,5+BL-4);c.closePath();c.fill();
      if(fire){c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,120,30,.35)';c.beginPath();c.ellipse(0,5+BL/2,5,BL/2+4,0,0,TAU);c.fill();c.globalCompositeOperation='source-over'}}
    c.restore();c.restore()};
  const bone='#ece4cc';
  const drawSkel=(c,f)=>{c.save();c.translate(f.x,f.y);c.scale(f.dir,1);const ph=f.t*(Math.abs(f.vx)>10?9:0),a=Math.sin(ph)*.6;if(f.fl>0)c.globalAlpha=.55;
    c.strokeStyle=bone;c.lineWidth=3;c.lineCap='round';for(const s of[a,-a]){c.beginPath();c.moveTo(0,-20);c.lineTo(Math.sin(s)*9,-10);c.lineTo(Math.sin(s)*9+2,0);c.stroke()}
    c.lineWidth=2.5;c.beginPath();c.moveTo(0,-20);c.lineTo(0,-38);c.stroke();for(let k=0;k<3;k++){c.beginPath();c.moveTo(-6,-34+k*5);c.quadraticCurveTo(0,-31+k*5,6,-34+k*5);c.stroke()}
    if(f.k=='arch'){c.fillStyle='#2a4a2a';c.beginPath();c.moveTo(-9,-36);c.quadraticCurveTo(0,-56,9,-36);c.lineTo(6,-20);c.lineTo(-6,-20);c.fill()}
    c.fillStyle=bone;c.beginPath();c.arc(1,-44,7.5,0,TAU);c.fill();c.fillRect(-3,-40,9,5);c.fillStyle='#1a0808';c.fillRect(2,-46,3.5,3.5);c.fillRect(-2.5,-46,3,3.5);c.fillStyle='#ff3b30';c.fillRect(3,-45,1.5,1.5);
    if(f.k=='arch'){c.strokeStyle='#7a5230';c.lineWidth=2.5;c.beginPath();c.arc(8,-32,12,-1.3,1.3);c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.beginPath();c.moveTo(8+12*Math.cos(-1.3),-32+12*Math.sin(-1.3));c.lineTo(8-(f.sw>0?6:0),-32);c.lineTo(8+12*Math.cos(1.3),-32+12*Math.sin(1.3));c.stroke()}
    else{const sa=f.sw>.2?-2.2+(.55-f.sw)*2:f.sw>0?.6:-.4;c.save();c.translate(2,-34);c.rotate(sa);c.strokeStyle=bone;c.lineWidth=2.5;c.beginPath();c.moveTo(0,0);c.lineTo(10,4);c.stroke();c.translate(10,4);c.fillStyle='#8a7a6a';c.fillRect(0,-1.5,22,3);c.fillStyle='#5a3a18';c.fillRect(-3,-3,3,6);c.restore()}
    c.restore()};
  const drawBat=(c,f)=>{c.save();c.translate(f.x,f.y);const fl=f.awake?Math.sin(f.t*18):0;if(f.fl>0)c.globalAlpha=.55;c.fillStyle='#3a2048';
    if(!f.awake){c.beginPath();c.ellipse(0,-4,6,9,0,0,TAU);c.fill();c.restore();return}
    for(const s of[-1,1]){c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(s*14,-18-fl*8,s*24,-8-fl*10);c.quadraticCurveTo(s*16,-6,s*12,-2);c.quadraticCurveTo(s*6,-6,0,-6);c.fill()}
    c.beginPath();c.ellipse(0,-6,6,7,0,0,TAU);c.fill();c.fillStyle='#ff3b30';c.fillRect(-3,-9,2,2);c.fillRect(1,-9,2,2);c.restore()};
  const drawGolem=(c,f)=>{c.save();c.translate(f.x,f.y);c.scale(f.dir,1);if(f.fl>0)c.globalAlpha=.65;const st=Math.sin(f.t*4)*3,rk=(x,y,w,h,r)=>{c.fillStyle=lg(c,0,y,0,y+h,[[0,'#9a9488'],[1,'#4a4640']]);c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
    rk(-26,-30+st*.3,20,30,6);rk(6,-30-st*.3,20,30,6);rk(-32,-76,64,50,14);rk(-20,-96,40,26,10);rk(-46,-72,18,40,8);rk(28,-72,18,40,8);
    c.fillStyle='#ff8a2a';c.globalCompositeOperation='lighter';c.fillRect(-2,-88,8,4);c.fillRect(10,-88,8,4);c.strokeStyle='rgba(255,140,40,.8)';c.lineWidth=2;c.beginPath();c.moveTo(-14,-66);c.lineTo(-4,-52);c.lineTo(-10,-40);c.moveTo(12,-70);c.lineTo(4,-58);c.stroke();c.globalCompositeOperation='source-over';c.restore()};
  const drawWraith=(c,f)=>{c.save();c.translate(f.x,f.y);if(f.fl>0)c.globalAlpha=.6;const w=Math.sin(f.t*5);
    c.fillStyle=lg(c,0,-60,0,6,[[0,'#2a1020'],[1,'rgba(40,10,20,0)']]);c.beginPath();c.moveTo(-20,-44);c.quadraticCurveTo(-30,-10,-18+w*4,8);c.lineTo(-6,-2);c.lineTo(2,10+w*3);c.lineTo(10,-2);c.lineTo(20-w*4,8);c.quadraticCurveTo(30,-10,20,-44);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.fillStyle=rg(c,0,-50,2,26,[[0,'rgba(255,240,180,1)'],[.4,'rgba(255,140,40,.9)'],[1,'rgba(255,40,0,0)']]);c.beginPath();c.arc(0,-50,26,0,TAU);c.fill();c.globalCompositeOperation='source-over';
    c.fillStyle='#1a0808';c.fillRect(-7,-54,5,4);c.fillRect(3,-54,5,4);for(const s of[-1,1]){c.strokeStyle='#2a1020';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(s*16,-38);c.quadraticCurveTo(s*30,-30+w*6,s*34,-16);c.stroke()}c.restore()};
  const drawFoe=(c,f)=>{if(f.k=='skel'||f.k=='arch')drawSkel(c,f);else if(f.k=='bat')drawBat(c,f);else if(f.k=='golem')drawGolem(c,f);else if(f.k=='wraith')drawWraith(c,f);
    else if(f.k=='dk'){c.save();if(f.fl>0)c.globalAlpha=.6;if(f.mode=='wind'&&Math.floor(T*16)%2){c.shadowColor='#ff2a3a';c.shadowBlur=14}const pose=f.mode=='leap'?(f.vy<0?'jump':'fall'):Math.abs(f.vx)>10?'run':'idle';
      drawKnight(c,f.x,f.y,f.dir,pose,f.t*10,f.mode=='swing'?clamp(1-f.mt/.55,0,1):-1,DKN,1.3);c.restore()}};
  const heart=(c,x,y,s,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.4,y,x-s*.7,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.7,y-s*1.1,x+s*1.4,y,x,y+s*.9);c.fill()};
  const torch=(c,x,y)=>{c.fillStyle='#3a2a1a';c.fillRect(x-2,y,4,14);c.fillStyle='#6a6a72';c.fillRect(x-6,y-2,12,4);const f=Math.sin(T*13+x)*.15+Math.sin(T*7.3+x*.3)*.12;
    c.fillStyle=rg(c,x,y-6,1,14,[[0,'#fff6c0'],[.4,'#ffb030'],[1,'rgba(255,60,0,0)']]);c.beginPath();c.moveTo(x-6,y-2);c.quadraticCurveTo(x-7,y-12,x+f*20,y-24-f*10);c.quadraticCurveTo(x+7,y-12,x+6,y-2);c.closePath();c.fill()};

  const drawWorld=c=>{if(PATC!==c||!PAT){PATC=c;PAT={fg:c.createPattern(TEX[TH].fg,'repeat'),bg:c.createPattern(TEX[TH].bg,'repeat')}}
    const cx0=Math.max(0,Math.floor(camX/TS)),cy0=Math.max(0,Math.floor(camY/TS)),cx1=Math.min(MW-1,Math.floor((camX+VW)/TS)),cy1=Math.min(MH-1,Math.floor((camY+VH)/TS));
    c.fillStyle=PAT.bg;c.fillRect(camX,camY,VW+2,VH+2);
    // gate + torches on the back wall
    {const g=gate,x=g.x,y=g.y;c.fillStyle=PAT.fg;c.beginPath();c.roundRect(x-30,y-90,60,90,[28,28,0,0]);c.fill();c.fillStyle='rgba(255,255,255,.1)';c.fill();
      c.fillStyle=g.open?lg(c,0,y-80,0,y,[[0,'#ffe9a0'],[1,'#ff8a2a']]):'#08080c';c.beginPath();c.roundRect(x-22,y-80,44,80,[22,22,0,0]);c.fill();
      if(!g.open){c.strokeStyle='#4a4e5a';c.lineWidth=3;for(let k=-16;k<=16;k+=8){c.beginPath();c.moveTo(x+k,y-78+Math.abs(k)*.5);c.lineTo(x+k,y);c.stroke()}for(const yy of[y-56,y-28]){c.beginPath();c.moveTo(x-22,yy);c.lineTo(x+22,yy);c.stroke()}
        c.fillStyle=boss?'#e11d2e':'#ffd34a';c.beginPath();c.arc(x,y-40,6,0,TAU);c.fill();c.fillStyle='#111';c.fillRect(x-1.5,y-41,3,6)}
      else{c.globalCompositeOperation='lighter';c.fillStyle=rg(c,x,y-40,4,60,[[0,'rgba(255,220,120,.6)'],[1,'rgba(255,140,40,0)']]);c.fillRect(x-60,y-100,120,110);c.globalCompositeOperation='source-over'}}
    for(const t of torches)if(t.x>camX-30&&t.x<camX+VW+30&&t.y>camY-30&&t.y<camY+VH+30)torch(c,t.x,t.y);
    // stone in runs
    c.fillStyle=PAT.fg;for(let y=cy0;y<=cy1;y++){let run=-1;for(let x=cx0;x<=cx1+1;x++){const s=x<=cx1&&isSolid(tile(x,y));if(s&&run<0)run=x;if(!s&&run>=0){c.fillRect(run*TS,y*TS,(x-run)*TS,TS);run=-1}}}
    for(let y=cy0;y<=cy1;y++)for(let x=cx0;x<=cx1;x++){const t=tile(x,y),px=x*TS,py=y*TS;
      if(isSolid(t)){if(!isSolid(tile(x,y-1))){c.fillStyle=theme.top;c.fillRect(px,py,TS,5);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(px,py+5,TS,2)}if(!isSolid(tile(x,y+1))){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(px,py+TS-5,TS,5)}continue}
      if(isSolid(tile(x,y-1)))c.drawImage(SH_T,px,py);if(isSolid(tile(x-1,y)))c.drawImage(SH_L,px,py);if(isSolid(tile(x+1,y)))c.drawImage(SH_R,px+TS-14,py);
      if(isLad(t)){c.fillStyle='#7a4e28';const top=t==4?py-12:py;c.fillRect(px+6,top,4,py+TS-top);c.fillRect(px+22,top,4,py+TS-top);c.fillStyle='#a8743c';for(let k=0;k<3;k++)c.fillRect(px+6,py+4+k*11,20,3)}
      else if(t==2){c.fillStyle='#8a5a30';c.fillRect(px,py,TS,8);c.fillStyle='#a8743c';c.fillRect(px,py,TS,2);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(px+TS-1,py,1,8);c.fillStyle='#4a4e5a';c.fillRect(px+13,py+8,6,5)}
      else if(t==5){c.fillStyle='#22242c';c.fillRect(px,py+TS-5,TS,5);for(let k=0;k<4;k++){c.fillStyle=lg(c,px+k*8,0,px+k*8+8,0,[[0,'#e8ecf4'],[1,'#6a707c']]);c.beginPath();c.moveTo(px+k*8,py+TS-4);c.lineTo(px+k*8+4,py+TS-20);c.lineTo(px+k*8+8,py+TS-4);c.fill()}}}
    // items
    for(const it of items){const b=Math.sin(T*3+it.x)*3;
      if(it.k=='coin'){const s=Math.abs(Math.cos(T*4+it.x*.1));c.fillStyle='#b8860b';c.beginPath();c.ellipse(it.x,it.y+b,7*Math.max(.2,s),7,0,0,TAU);c.fill();c.fillStyle='#ffd23a';c.beginPath();c.ellipse(it.x,it.y+b,5.5*Math.max(.2,s),5.5,0,0,TAU);c.fill()}
      else if(it.k=='key'){c.globalCompositeOperation='lighter';c.fillStyle=rg(c,it.x,it.y+b,2,34,[[0,'rgba(255,220,90,.7)'],[1,'rgba(255,200,60,0)']]);c.fillRect(it.x-34,it.y-34+b,68,68);c.globalCompositeOperation='source-over';
        c.strokeStyle='#ffd34a';c.lineWidth=3.5;c.beginPath();c.arc(it.x-6,it.y+b,6,0,TAU);c.stroke();c.fillStyle='#ffd34a';c.fillRect(it.x,it.y-1.5+b,14,3.5);c.fillRect(it.x+9,it.y+b,3,6);c.fillRect(it.x+4,it.y+b,3,5)}
      else if(it.k=='heart')heart(c,it.x,it.y+b,7,'#ff3b50');
      else if(it.k=='chest'){const x=it.x,y=it.y;c.fillStyle='#6a3e1a';c.fillRect(x-16,y-20,32,20);c.fillStyle='#ffd34a';c.fillRect(x-16,y-12,32,3);c.fillRect(x-2,y-14,4,7);
        if(it.open){c.fillStyle='#4a2a10';c.fillRect(x-16,y-30,32,8);c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,220,120,.35)';c.beginPath();c.moveTo(x-14,y-20);c.lineTo(x+14,y-20);c.lineTo(x+24,y-60);c.lineTo(x-24,y-60);c.fill();c.globalCompositeOperation='source-over'}
        else{c.fillStyle='#8a5226';c.beginPath();c.roundRect(x-17,y-28,34,10,[8,8,0,0]);c.fill();c.fillStyle='rgba(255,220,120,'+(.3+.2*Math.sin(T*4))+')';c.beginPath();c.arc(x,y-36,4,0,TAU);c.fill()}}}
    for(const f of foes)drawFoe(c,f);
    // player
    if(!(P.inv>0&&Math.floor(T*16)%2)||state!='play'){let pose='idle';if(P.st=='climb')pose='climb';else if(P.st=='hang')pose='hang';else if(P.st=='pull')pose='pull';else if(!P.ground)pose=P.vy<0?'jump':'fall';else if(Math.abs(P.vx)>25)pose='run';
      if(state=='dead'){c.save();c.translate(P.x,P.y);c.rotate(-Math.min(1.5,stT*3)*P.face);drawKnight(c,0,0,P.face,'idle',0,-1,KN,1,pw.fire);c.restore()}
      else drawKnight(c,P.x,P.y,P.face,pose,P.ph,P.atk,KN,1,pw.fire);
      if(pw.shield>0){c.strokeStyle=`rgba(120,220,255,${.4+.2*Math.sin(T*6)})`;c.lineWidth=2;c.beginPath();c.ellipse(P.x,P.y-31,20,37,0,0,TAU);c.stroke()}}
    for(const s of shots){if(s.k=='arrow'){c.strokeStyle='#d8c8a8';c.lineWidth=2;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-Math.sign(s.vx)*16,s.y-s.vy*.05);c.stroke();c.fillStyle='#ccc';c.fillRect(s.x-2,s.y-2,4,4)}
      else if(s.k=='rock'){c.fillStyle=lg(c,0,s.y-13,0,s.y+13,[[0,'#a09a8e'],[1,'#4a4640']]);c.beginPath();c.arc(s.x,s.y,s.r,0,TAU);c.fill()}
      else if(s.k=='wave'){c.fillStyle='rgba(200,180,130,.8)';c.beginPath();c.moveTo(s.x-12,s.y);c.lineTo(s.x-4,s.y-26);c.lineTo(s.x+2,s.y-12);c.lineTo(s.x+8,s.y-22);c.lineTo(s.x+14,s.y);c.fill()}
      else{c.globalCompositeOperation='lighter';const col=s.k=='bolt'?['rgba(200,240,255,1)','rgba(90,180,255,.8)','rgba(40,120,255,0)']:['rgba(255,240,180,1)','rgba(255,140,40,.8)','rgba(255,40,0,0)'];c.fillStyle=rg(c,s.x,s.y,1,s.r*2.4,[[0,col[0]],[.4,col[1]],[1,col[2]]]);c.beginPath();c.arc(s.x,s.y,s.r*2.4,0,TAU);c.fill();c.globalCompositeOperation='source-over'}}
    for(const p of parts){c.globalAlpha=clamp(p.l/p.m,0,1);c.fillStyle=p.col;c.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}c.globalAlpha=1};

  const drawLight=c=>{const f=theme.fog;LX.globalCompositeOperation='source-over';LX.clearRect(0,0,W,H);LX.fillStyle=`rgba(${f[0]},${f[1]},${f[2]},.74)`;LX.fillRect(0,0,W,H);LX.globalCompositeOperation='destination-out';
    const hole=(x,y,r0,a=1)=>{const sx=(x-camX)*Z,sy=(y-camY)*Z,r=r0*Z;if(sx<-r||sx>W+r||sy<-r||sy>H+r)return;const g=LX.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');LX.fillStyle=g;LX.fillRect(sx-r,sy-r,r*2,r*2)};
    hole(P.x,P.y-24,250);for(const t of torches)hole(t.x,t.y-10,170+Math.sin(T*9+t.x)*8,.9);hole(gate.x,gate.y-40,gate.open?200:90,.8);for(const s of shots)if(s.k=='fire'||s.k=='bolt')hole(s.x,s.y,90,.8);
    for(const it of items)if(it.k=='key')hole(it.x,it.y,90,.7);if(bossF&&bossF.k=='wraith'&&bossOn)hole(bossF.x,bossF.y-40,180,.9);
    c.drawImage(LC,0,0);c.globalCompositeOperation='lighter';for(const t of torches){const sx=(t.x-camX)*Z,sy=(t.y-camY)*Z;if(sx<-90||sx>W+90||sy<-90||sy>H+90)continue;c.fillStyle=rg(c,sx,sy-12,2,90,[[0,'rgba(255,170,70,.28)'],[1,'rgba(255,120,40,0)']]);c.fillRect(sx-80,sy-92,160,160)}c.globalCompositeOperation='source-over'};

  const drawMap=c=>{const s=14,mw=GX*s+(boss?s*1.7:0),mh=GY*s*.7,x0=W-mw-14,y0=12;c.fillStyle='rgba(8,4,6,.7)';c.beginPath();c.roundRect(x0-6,y0-6,mw+12,mh+12,8);c.fill();
    const RX=r=>x0+r.rx*s,RY=r=>y0+r.ry*s*.7;
    for(const [a,b] of links){if(!seen.has(a)&&!seen.has(b))continue;c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(RX(a)+s/2,RY(a)+s*.35);c.lineTo(RX(b)+s/2,RY(b)+s*.35);c.stroke()}
    for(const r of rooms){c.fillStyle=seen.has(r)?'rgba(180,170,190,.55)':'rgba(255,255,255,.07)';c.fillRect(RX(r)+2,RY(r)+2,s-4,s*.7-4)}
    if(boss){c.fillStyle=bossDone?'rgba(108,255,154,.5)':'rgba(225,29,46,.6)';c.fillRect(x0+GX*s+2,y0+(GY-2)*s*.7+2,s*1.7-4,s*1.4-4)}
    const pr=pRoom();if(pr)c.fillStyle='#fff',c.beginPath(),c.arc(RX(pr)+s/2,RY(pr)+s*.35,2.5,0,TAU),c.fill();else if(boss){c.fillStyle='#fff';c.beginPath();c.arc(x0+GX*s+s*.85,y0+(GY-1.3)*s*.7,2.5,0,TAU);c.fill()}};
  const pRoom=()=>{const rx=Math.floor(P.x/TS/RW),ry=Math.floor((P.y-1)/TS/RH);return rx>=0&&rx<GX&&ry>=0&&ry<GY?rooms[ry*GX+rx]:null};

  const drawHUD=c=>{c.fillStyle='rgba(8,4,6,.7)';c.beginPath();c.roundRect(10,10,Math.max(200,P.max*24+20),62,10);c.fill();
    for(let i=0;i<P.max;i++)heart(c,26+i*24,30,8,i<P.hp?'#ff3b50':'rgba(255,255,255,.2)');for(let i=0;i<(pw.shield|0);i++){c.strokeStyle='#7ad8ff';c.lineWidth=2;c.beginPath();c.arc(26+(P.max+i)*24,30,7,0,TAU);c.stroke()}
    c.fillStyle='#ff4757';c.font='14px "Russo One",sans-serif';c.textAlign='left';c.fillText('LEVEL '+lvl,20,62);
    c.font='bold 12px Outfit,sans-serif';c.fillStyle=hasKey?'#ffd34a':'rgba(255,255,255,.35)';c.fillText(boss?(bossDone?'GATE OPEN':'BOSS LEVEL'):(hasKey?'🔑 KEY':'🔑 find key'),100,62);
    let px=20;c.font='15px sans-serif';for(const [k,ic] of [['boots','👢'],['fire','🔥'],['bolt','✨'],['dash','⚡']])if(pw[k]){c.fillText(ic,px,92);px+=24}
    drawMap(c);
    if(bossF&&bossOn){const bw=340,x=W/2-bw/2;c.fillStyle='rgba(8,4,6,.75)';c.beginPath();c.roundRect(x-10,12,bw+20,40,10);c.fill();c.fillStyle='#fff';c.font='12px "Russo One",sans-serif';c.textAlign='center';c.fillText(bossF.name,W/2,28);
      c.fillStyle='#2a0a10';c.fillRect(x,34,bw,10);c.fillStyle=lg(c,x,0,x+bw,0,[[0,'#ff2a3e'],[1,'#ff8a2a']]);c.fillRect(x,34,bw*Math.max(0,bossF.hp)/bossF.max,10)}
    if(banner&&banner.l>0){c.globalAlpha=Math.min(1,banner.l*2);c.textAlign='center';c.font='34px "Russo One",sans-serif';c.lineWidth=6;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(banner.t,W/2,H*.36);c.fillStyle=banner.c||'#fff';c.fillText(banner.t,W/2,H*.36);
      if(banner.s){c.font='15px Outfit,sans-serif';c.lineWidth=4;c.strokeText(banner.s,W/2,H*.36+28);c.fillStyle='#fff';c.fillText(banner.s,W/2,H*.36+28)}c.globalAlpha=1}
    if(!TOUCH&&lvl==1&&T<12){c.textAlign='center';c.font='12px Outfit,sans-serif';c.fillStyle='rgba(255,255,255,.75)';c.fillText('← → move · Space / ↑ jump · ↑ ↓ climb ladders · ↓ drop down · J or click: sword · jump at a wall edge to grab and climb it',W/2,H-14)}
    c.textAlign='left'};

  return{w:W,h:H,
    reset(){runSeed=1+Math.floor(Math.random()*2e9);keys={};jbuf=0;T=0;shake=0;atkId=0;pw={};P=newP();state='play';stT=0;buildLevel(1);SFX.resume()},
    step(dt){T+=dt;stT+=dt;if(banner)banner.l-=dt;shake=Math.max(0,shake-dt*30);
      for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=900*dt}parts=parts.filter(p=>p.l>0);
      if(state=='dead'){if(stT>1.6){state='over';api.end('You fell on level '+lvl)}return}
      if(state=='clear'){if(stT>1.8){state='play';buildLevel(lvl+1)}return}
      if(state!='play')return;
      const n=Math.ceil(dt/.017),h=dt/n;for(let i=0;i<n&&state=='play';i++){stepPlayer(h);stepAttack();stepFoes(h);stepShots(h)}
      stepItems(dt);stepGate(dt);const r=pRoom();if(r)seen.add(r);
      const tx=clamp(P.x-VW/2,0,MW*TS-VW),ty=clamp(P.y-VH*.58,0,MH*TS-VH);camX+=(tx-camX)*Math.min(1,dt*7);camY+=(ty-camY)*Math.min(1,dt*6)},
    key(k,down){keys[k]=down;if(!down)return;SFX.resume();
      if(k=='Space'||k=='ArrowUp'||k=='KeyW'){if(k!='Space'&&P.st=='norm'&&canClimb())return;jbuf=.14}
      if(k=='KeyJ'||k=='KeyX'||k=='KeyE'||k=='Enter')attack();if(k=='KeyK'||k=='KeyQ'||k=='KeyC')bolt()},
    ptr(type){if(type=='down'){SFX.resume();if(!TOUCH)attack()}},
    _L:n=>buildLevel(n),_S:()=>({P,state,lvl,hasKey,gate,foes:foes.length,boss,bossOn,bossDone,map,MW,MH,rooms,arena,TS,items:items.length}),
    draw(c){if(!P||!map)return;c.save();if(shake)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);c.save();c.scale(Z,Z);c.translate(-Math.round(camX),-Math.round(camY));const cx=camX,cy=camY;camX=Math.round(cx);camY=Math.round(cy);drawWorld(c);camX=cx;camY=cy;c.restore();drawLight(c);c.restore();drawHUD(c)}};
}
CRIMZO.add({id:'knight',isNew:true,
  ctl:{pc:[['← → / A D','Run'],['Space / ↑','Jump (and climb a wall edge)'],['↑ ↓','Climb ladders'],['↓','Drop down through wooden platforms'],['J / click','Sword'],['K','Magic bolt (once you find it)']],
    touch:[['◀ ▶','Run'],['▲','Jump / climb up'],['▼','Climb down / drop through'],['⚔','Sword'],['✨','Magic bolt (once you find it)']]},
  pad:{l:[['◀','ArrowLeft'],['▶','ArrowRight']],r:[['✨','KeyK'],['▼','ArrowDown'],['⚔','KeyJ'],['▲','ArrowUp']]},
  name:'Last Knight',cat:'Action',make:knight,blurb:'A 2D dungeon maze! Run, jump and climb through stone halls full of skeletons and bats, find the key on every level, open chests for power-ups and fight huge bosses.',
  how:'Each level is a maze of dungeon rooms. Find the gold key, then find the gate to escape. Run with ← → and jump with Space or ↑. Jump at the edge of a wall to grab it, then press ↑ to climb up. Climb ladders with ↑ ↓ and press ↓ on a wooden platform to drop through it. Hit enemies with your sword (J or click). Chests give power-ups: double jump boots, a fire sword, a magic bolt (K), swift boots, shields and extra hearts. Every third level a boss guards the gate: the Stone Golem, the Fire Wraith and the Black Knight. Jump over their shockwaves!',score:'Score',
  art:()=>frame('knight',`<rect width="320" height="200" fill="#1a1f2c"/><g fill="#66728c"><rect x="0" y="150" width="140" height="50"/><rect x="180" y="110" width="140" height="90"/><rect x="200" y="0" width="120" height="40"/></g><rect x="60" y="96" width="10" height="54" fill="#a8743c"/><path d="M110 70v20" stroke="#3a2a1a" stroke-width="4"/><circle cx="110" cy="64" r="7" fill="#ffb030"/><rect x="40" y="104" width="16" height="22" rx="4" fill="#a8aebe"/><rect x="41" y="92" width="14" height="14" rx="4" fill="#d8dce8"/><path d="M44 112h8v12h-8z" fill="#c4162a"/><path d="M56 110l26-14" stroke="#e8ecf4" stroke-width="4"/><circle cx="250" cy="96" r="7" fill="#ece4cc"/><rect x="246" y="104" width="8" height="10" fill="#ece4cc"/>`)});
