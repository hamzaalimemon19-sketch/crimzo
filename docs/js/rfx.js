/* Crimzo graphics effects, shared by the games.
   - Graphics setting: High (all effects) or Fast (no extra effects, lighter drawing) -> RFX.low
   - Car paint: clearcoat shine + tiny metal flakes that sparkle as the light angle changes
   - Real-time reflections: car bodies and glass mirror the sky, horizon and scenery as they move
   - Road surface with depth: cracks you can see into and raised repair patches (parallax, like occlusion mapping)
   - Detailed "scanned-look" trees: bark, branches and thousands of lit leaves, made once and reused */
const RFX=(()=>{
  const TAU=Math.PI*2;
  const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  const low=()=>store.get('gfx','high')=='low';
  const lis=new Set();
  // ---------- metal flake texture ----------
  const FLK=GFX.mk(128,128,c=>{const R=seeded(4242);for(let i=0;i<420;i++){const a=R()**4,x=R()*128,y=R()*128,s=a>.75?1.5:1;c.fillStyle=`rgba(255,${240+R()*15|0},${225+R()*30|0},${.12+.88*a})`;c.fillRect(x,y,s,s)}});
  const patMap=new WeakMap();const pat=c=>{let p=patMap.get(c);if(!p){p=c.createPattern(FLK,'repeat');patMap.set(c,p)}return p};
  // ---------- reflection strip: sky, sun streak, horizon with trees and buildings, ground ----------
  const envCache={};
  const env=(sky0,sky1,hz,ground,night)=>{const k=[sky0,sky1,hz,ground,night].join();if(envCache[k])return envCache[k];
    return envCache[k]=GFX.mk(512,160,c=>{const R=seeded(77);let g=c.createLinearGradient(0,0,0,82);g.addColorStop(0,sky0);g.addColorStop(1,sky1);c.fillStyle=g;c.fillRect(0,0,512,82);
      if(!night){for(let i=0;i<5;i++){const x=R()*512,y=10+R()*40;const rg=c.createRadialGradient(x,y,2,x,y,40+R()*40);rg.addColorStop(0,'rgba(255,255,255,.55)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(x-80,y-80,160,160)}
        c.fillStyle='rgba(255,255,255,.9)';c.fillRect(0,0,512,0);const sx=380;const sg=c.createLinearGradient(sx-40,0,sx+40,0);sg.addColorStop(0,'rgba(255,255,240,0)');sg.addColorStop(.5,'rgba(255,255,240,.85)');sg.addColorStop(1,'rgba(255,255,240,0)');c.fillStyle=sg;c.fillRect(sx-40,0,80,82)}
      else{c.fillStyle='rgba(255,220,150,.9)';for(let i=0;i<40;i++)c.fillRect(R()*512,40+R()*40,2,2)}
      // horizon: tree crowns and buildings (dark against the sky, like a real reflection)
      c.fillStyle=hz;for(let x=0;x<512;){const w=10+R()*36,t=R();if(t<.35){const h=12+R()*26;c.fillRect(x,82-h,w,h)}else{const r=6+R()*12;c.beginPath();c.arc(x+r,82-r*.8,r,0,TAU);c.arc(x+r*1.8,82-r*1.2,r*.8,0,TAU);c.fill()}x+=w}
      g=c.createLinearGradient(0,82,0,160);g.addColorStop(0,hz);g.addColorStop(.25,ground);g.addColorStop(1,'#0c0c10');c.fillStyle=g;c.fillRect(0,82,512,78)})};
  // ---------- paint one car face (call right after the face is filled; its path is still current) ----------
  // f: {n:normal, v:direction to camera, L:light dir, k:'b' paint or 'g' glass, dist, slide, env, rk}
  const paint=(c,cc,pr,f)=>{if(low())return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of cc){if(q[2]<.3)continue;const[x,y]=pr(q);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const bw=x1-x0,bh=y1-y0;if(bw<3||bh<3||bw*bh<60)return;const n=f.n,v=f.v,L=f.L;
    const ndv=Math.max(0,n[0]*v[0]+n[1]*v[1]+n[2]*v[2]),fr=.04+.96*(1-ndv)**5;
    c.save();c.clip();
    // reflections of the world around the car
    const E=f.env;if(E){const glass=f.k=='g',a=glass?.3+fr*.55:(.1+fr*.5)*(f.rk??1);if(a>.03){const sh=f.sh||Math.max(bh*1.5,bw*.35),ew=E.width*sh/E.height,up=n[1];
      const top=(f.hy??(y0+bh*.5))-sh*.5+up*sh*.32;let ox=x0-((f.slide%ew)+ew)%ew;c.globalAlpha=Math.min(.9,a);for(let x=ox;x<x1;x+=ew)c.drawImage(E,x,top,ew,sh)}}
    c.globalAlpha=1;c.globalCompositeOperation='lighter';
    // metallic flakes: sparkle where the light hits, shimmer as the angle changes
    if(f.k=='b'&&f.dist<40){const lit=Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]),k=(.015+.2*lit*lit)*(1-f.dist/40);if(k>.01){const p=pat(c),s=Math.max(.5,Math.min(2.2,9/f.dist));
      if(p.setTransform){p.setTransform(new DOMMatrix([s,0,0,s,(f.slide*1.3)%128,(f.tw*90)%128]));c.globalAlpha=k;c.fillStyle=p;c.fillRect(x0,y0,bw,bh);
        p.setTransform(new DOMMatrix([s*.7,0,0,s*.7,-(f.tw*140)%128,(f.slide*.7)%128]));c.globalAlpha=k*.6;c.fillRect(x0,y0,bw,bh)}}}
    // clearcoat: a sharp glossy highlight on top of the paint
    let hx=L[0]+v[0],hy=L[1]+v[1],hz=L[2]+v[2];const hl=Math.hypot(hx,hy,hz)||1;const sp=Math.max(0,(n[0]*hx+n[1]*hy+n[2]*hz)/hl)**48,sheen=fr*.18;
    if(sp>.015||sheen>.02){const pc=.5+.38*Math.sin(f.tw*2.1+f.slide*.004),g=c.createLinearGradient(x0,y0,x1,y1);const A=Math.min(.95,sp*.9+sheen);
      g.addColorStop(0,`rgba(255,255,255,${sheen*.4})`);g.addColorStop(Math.max(0,pc-.1),`rgba(255,255,255,${sheen*.3})`);g.addColorStop(pc,`rgba(255,255,255,${A})`);g.addColorStop(Math.min(1,pc+.1),`rgba(255,255,255,${sheen*.3})`);g.addColorStop(1,`rgba(255,255,255,${sheen*.4})`);
      c.globalAlpha=1;c.fillStyle=g;c.fillRect(x0,y0,bw,bh)}
    c.restore()};
  // ---------- road surface with depth: cracks and raised patches ----------
  // a,b: segment ends {x,z,nx,nz}; i: segment number; toC(x,y,z) -> camera space; polyC(c,pts) builds a path
  const road=(c,a,b,i,HW,toC,polyC,d)=>{if(low()||d>110)return;const h=k=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
    const Q=(f,o,y)=>toC(a.x+(b.x-a.x)*f+(a.nx+(b.nx-a.nx)*f)*o,y,a.z+(b.z-a.z)*f+(a.nz+(b.nz-a.nz)*f)*o);const fade=Math.max(0,Math.min(1,(110-d)/35));
    // raised repair patch: dark top + lit front lip you can see the thickness of
    if(h(1)<.13){const o0=(h(2)*2-1)*(HW-3),w=1.2+h(3)*2.2,f0=h(4)*.4,f1=f0+.3+h(5)*.3,T=.05;
      c.globalAlpha=fade;if(polyC(c,[Q(f0,o0-w,0),Q(f0,o0+w,0),Q(f0,o0+w,T),Q(f0,o0-w,T)])){c.fillStyle='rgba(150,150,158,.55)';c.fill()}
      for(const sd of[-1,1])if(polyC(c,[Q(f0,o0+sd*w,0),Q(f1,o0+sd*w,0),Q(f1,o0+sd*w,T),Q(f0,o0+sd*w,T)])){c.fillStyle=sd<0?'rgba(120,120,128,.45)':'rgba(10,10,14,.45)';c.fill()}
      if(polyC(c,[Q(f0,o0-w,T),Q(f1,o0-w,T),Q(f1,o0+w,T),Q(f0,o0+w,T)])){c.fillStyle='rgba(24,24,28,.5)';c.fill()}c.globalAlpha=1}
    // crack: the opening at road level, the crack walls, and the dark bottom deeper down (it shifts as you drive past = depth)
    if(h(6)<.45){const pts=[],n=6,o0=(h(7)*2-1)*(HW-1.5),dir=h(8)<.5?-1:1;let o=o0;for(let k=0;k<=n;k++){pts.push([k/n,o]);o+=(h(10+k)-.5)*1.6+dir*.35}
      const w=.16+h(9)*.14,dep=-.35;
      const path=(y,ww)=>{const L=[],Rr=[];for(const[f,oo]of pts){L.push(Q(f,oo-ww,y));Rr.unshift(Q(f,oo+ww,y))}return L.concat(Rr)};
      c.globalAlpha=fade;if(polyC(c,path(0,w))){c.fillStyle='#3a3a40';c.fill();c.save();c.clip();if(polyC(c,path(dep,w))){c.fillStyle='#08080a';c.fill()}c.restore()}
      if(polyC(c,path(.005,w*1.9))){c.fillStyle='rgba(0,0,0,.18)';c.fill()}
      // small branch
      if(h(20)<.5){const k=2+(h(21)*3|0),[f,oo]=pts[k],br=[[f,oo],[f+.12,oo+(h(22)-.5)*2.4],[f+.22,oo+(h(23)-.5)*3.4]],ww=w*.6;const L=[],Rr=[];for(const[ff,o2]of br){L.push(Q(Math.min(1,ff),o2-ww,0));Rr.unshift(Q(Math.min(1,ff),o2+ww,0))}
        if(polyC(c,L.concat(Rr))){c.fillStyle='#141418';c.fill()}}
      c.globalAlpha=1}};
  // ---------- detailed trees, made once ----------
  const grain=(c,w,h,R,n=2600,a=.16)=>{c.globalCompositeOperation='source-atop';for(let i=0;i<n;i++){c.fillStyle=R()<.5?`rgba(255,255,230,${R()*a})`:`rgba(0,10,0,${R()*a*1.4})`;c.fillRect(R()*w,R()*h,1.2,1.2)}c.globalCompositeOperation='source-over'};
  const bark=(c,pts,R)=>{c.save();c.clip();for(let i=0;i<260;i++){const x=pts.x0+R()*pts.w,y=pts.y0+R()*pts.h;c.strokeStyle=R()<.5?`rgba(0,0,0,${.15+R()*.3})`:`rgba(255,240,210,${R()*.18})`;c.lineWidth=.6+R()*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*2,y+4+R()*14);c.stroke()}c.restore()};
  // v: 0 olive (silvery, twisted), 1 oak (deep green, dense), 2 pine. o.snow adds snow on top.
  const tree=(w,h,v,o={})=>GFX.mk(w,h,c=>{const R=seeded(1000+v*131+w),cx=w/2,base=h;
    if(v==2)return pine(c,w,h,R,o);
    const tw=w*(v==0?.12:.09),th=h*(v==0?.5:.42);
    // trunk with a slight twist
    c.beginPath();c.moveTo(cx-tw*.9,base);c.bezierCurveTo(cx-tw*1.1,base-th*.4,cx-tw*.2+(v==0?tw*.8:0),base-th*.7,cx-tw*.45,base-th);c.lineTo(cx+tw*.45,base-th);c.bezierCurveTo(cx+tw*.3+(v==0?tw*.6:0),base-th*.6,cx+tw*1.1,base-th*.35,cx+tw*.9,base);c.closePath();
    let g=c.createLinearGradient(cx-tw,0,cx+tw,0);g.addColorStop(0,v==0?'#8a8478':'#6a4a30');g.addColorStop(.45,v==0?'#5e584e':'#4a321e');g.addColorStop(1,v==0?'#2e2a24':'#24160c');c.fillStyle=g;c.fill();bark(c,{x0:cx-tw,y0:base-th,w:tw*2,h:th},R);
    // branches
    c.lineCap='round';const tips=[];for(let k=0;k<7;k++){const a=-Math.PI/2+(k/6-.5)*2.2+(R()-.5)*.3,l=h*(.22+R()*.16),sx=cx+(R()-.5)*tw*.5,sy=base-th+R()*th*.2,ex=sx+Math.cos(a)*l*1.1,ey=sy+Math.sin(a)*l*.9;
      c.strokeStyle=v==0?'#4e483f':'#3a2616';c.lineWidth=tw*(.5-k*.03);c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+ex)/2+(R()-.5)*20,(sy+ey)/2,ex,ey);c.stroke();tips.push([ex,ey])}
    // foliage: lobes of many small leaves, lit from the upper left, darker inside and underneath
    const cols=v==0?[[96,112,78],[132,148,104],[176,188,140]]:[[34,70,30],[58,108,44],[110,160,70]];
    const lobes=tips.map(([x,y])=>[x,y-h*.03,w*(.16+R()*.08)]).concat([[cx,h*.22,w*.26],[cx-w*.18,h*.3,w*.2],[cx+w*.18,h*.3,w*.2]]);
    for(const[lx,ly,lr]of lobes){const sh=c.createRadialGradient(lx+lr*.2,ly+lr*.3,lr*.2,lx,ly,lr*1.1);sh.addColorStop(0,`rgba(${cols[0]},.9)`);sh.addColorStop(1,`rgba(${cols[0]},0)`);c.fillStyle=sh;c.beginPath();c.arc(lx,ly,lr*1.1,0,TAU);c.fill()}
    const N=v==0?1500:2200;for(let i=0;i<N;i++){const L=lobes[(R()*lobes.length)|0],a=R()*TAU,r=Math.sqrt(R())*L[2],x=L[0]+Math.cos(a)*r,y=L[1]+Math.sin(a)*r*.85;
      const lit=Math.max(0,Math.min(1,.55-(Math.cos(a)*r/L[2])*.35-(Math.sin(a)*r/L[2])*.45+(R()-.5)*.35)),ci=lit>.62?2:lit>.3?1:0,col=cols[ci],j=(R()-.5)*18;
      c.fillStyle=`rgb(${col[0]+j|0},${col[1]+j|0},${col[2]+j*.6|0})`;c.beginPath();c.ellipse(x,y,1.4+R()*(v==0?1.8:2.6),1+R()*1.4,R()*TAU,0,TAU);c.fill()}
    if(o.snow){c.fillStyle='rgba(245,250,255,.95)';for(let i=0;i<700;i++){const L=lobes[(R()*lobes.length)|0],a=-Math.PI/2+(R()-.5)*2,r=L[2]*(.6+R()*.45);c.beginPath();c.ellipse(L[0]+Math.cos(a)*r,L[1]+Math.sin(a)*r,1.5+R()*2.5,1+R(),0,0,TAU);c.fill()}}
    grain(c,w,h,R)});
  const pine=(c,w,h,R,o)=>{const cx=w/2,base=h;c.fillStyle='#3a2414';c.fillRect(cx-w*.035,base-h*.2,w*.07,h*.2);
    const tiers=9;for(let t=0;t<tiers;t++){const y=h*.06+t*(h*.74/tiers),hw=w*(.08+t*.042),hh=h*.12;
      for(let i=0;i<260;i++){const u=R()*2-1,len=hw*(.3+.7*R()),x=cx+u*len,yy=y+hh*(.15+Math.abs(u)*.55+R()*.45);const lit=u<0?.65:.3,j=(R()-.5)*20+lit*40;
        c.strokeStyle=`rgb(${20+j|0},${62+j|0},${38+j*.6|0})`;c.lineWidth=1+R()*1.2;c.beginPath();c.moveTo(cx+u*len*.4,yy-hh*.25);c.lineTo(x,yy);c.stroke()}
      if(o.snow){c.fillStyle='rgba(248,252,255,.95)';for(let i=0;i<40;i++){const u=R()*2-1;c.beginPath();c.ellipse(cx+u*hw*.8,y+hh*(.1+Math.abs(u)*.5),2+R()*3,1.2+R(),0,0,TAU);c.fill()}}}
    grain(c,w,h,R,1800,.14)};
  // detailed boulder
  const rock=(w,h,o={})=>GFX.mk(w,h,c=>{const R=seeded(555+w);c.beginPath();const n=11;for(let k=0;k<n;k++){const a=Math.PI+k/(n-1)*Math.PI,r=.85+R()*.15;c.lineTo(w/2+Math.cos(a)*w*.48*r,h*.95+Math.sin(a)*h*.9*r)}c.closePath();
    const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,o.c0||'#b4b0a8');g.addColorStop(1,o.c1||'#4a4844');c.fillStyle=g;c.fill();c.save();c.clip();
    for(let i=0;i<300;i++){c.fillStyle=R()<.5?`rgba(255,255,255,${R()*.2})`:`rgba(0,0,0,${R()*.25})`;c.beginPath();c.ellipse(R()*w,R()*h,1+R()*5,1+R()*3,R()*3,0,TAU);c.fill()}
    c.strokeStyle='rgba(0,0,0,.35)';for(let i=0;i<6;i++){let x=R()*w,y=h*.3+R()*h*.6;c.lineWidth=.8+R();c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=(R()-.5)*w*.2;y+=R()*h*.1;c.lineTo(x,y)}c.stroke()}c.restore()});
  return{get low(){return low()},set(q){store.set('gfx',q);lis.forEach(f=>f(q))},on(f){lis.add(f)},paint,road,env,tree,rock};
})();
