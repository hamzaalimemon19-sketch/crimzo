// Plane Pilot: an airliner landing simulator with four camera views
// (cockpit, passenger window, chase and runway camera), a shaded 3D jet and a detailed airport world.
function plane(api){
  const W=800,H=450,CY=160,PY=318,G=9.81,AIM=320,WD=45,KT=1.944,FT=3.281,GS=3*Math.PI/180,OY=3.7,THR=5;
  const VS=[72,66,61,56];  // stall speed (m/s) for flaps 0..3
  const CALLS=[500,100,50,40,30,20,10];
  const CAMS=['COCKPIT','PASSENGER WINDOW','CHASE CAMERA','RUNWAY CAMERA','UNDER THE PLANE','SIDE VIEW','TOP VIEW'];
  const LV=[
    {name:'Sunny day',sky:[[40,120,215],[190,226,255]],haze:[196,222,240],light:1,wind:2.2,turb:.14,x:0,h:0,L:2800,fog:[2500,17000],sun:[.5,.42,.6]},
    {name:'Golden sunset',sky:[[52,54,128],[255,170,100]],haze:[250,190,150],light:.82,wind:2.5,turb:.15,x:110,h:-.03,L:2600,fog:[2000,15000],sun:[.55,.08,1],sunCol:'#ffb35c'},
    {name:'Night landing',night:1,sky:[[2,5,14],[22,32,60]],haze:[18,24,44],light:.3,wind:-3.5,turb:.25,x:-170,h:.04,L:2600,fog:[2400,12000],moon:[-.4,.35,1]},
    {name:'Rain and fog',rain:1,sky:[[104,112,124],[170,178,186]],haze:[168,176,184],light:.8,wind:5,turb:.45,x:220,h:-.05,L:2400,fog:[700,5200]},
    {name:'Thunderstorm',night:1,rain:2,storm:1,sky:[[6,8,14],[30,34,46]],haze:[30,34,46],light:.28,wind:-7,turb:.7,x:-260,h:.06,L:2200,fog:[1200,7500]}];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],rgb=a=>`rgb(${Math.min(255,a[0])|0},${Math.min(255,a[1])|0},${Math.min(255,a[2])|0})`,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
  let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const mk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);return cv};

  // ---------- textures ----------
  const winTex=(frame,glass,night)=>mk(256,512,(c)=>{c.fillStyle=frame;c.fillRect(0,0,256,512);c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<512;y+=16)c.fillRect(0,y+14,256,2);
    for(let y=0;y<512;y+=16)for(let x=0;x<256;x+=16){const r=Math.random();c.fillStyle=night?(r<.38?`hsl(${38+r*40},85%,${52+r*30}%)`:'#0b0e15'):`rgb(${glass[0]+r*30},${glass[1]+r*30},${glass[2]+r*35})`;c.fillRect(x+3,y+3,10,9);
      if(!night){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x+3,y+3,10,2)}}});
  const TEX=[winTex('#b9b6b0',[70,95,125]),winTex('#8d8f96',[50,70,95]),winTex('#c9a98a',[60,75,90])],TEXN=winTex('#151820',null,1);
  const TERM=mk(256,128,(c)=>{c.fillStyle='#d5d8dd';c.fillRect(0,0,256,128);for(let x=0;x<256;x+=8){const g=c.createLinearGradient(0,10,0,100);g.addColorStop(0,'#8fb3d6');g.addColorStop(1,'#3d5f84');c.fillStyle=g;c.fillRect(x+1,14,6,86)}c.fillStyle='#e11d2e';c.fillRect(0,104,256,6)});
  const GLOW={},CORE={white:'#fff9e8',green:'#7dffa0',red:'#ff4a3d',amber:'#ffc35a'};
  for(const k in CORE)GLOW[k]=mk(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,CORE[k]);g.addColorStop(.25,CORE[k]+'99');g.addColorStop(1,CORE[k]+'00');c.fillStyle=g;c.fillRect(0,0,64,64)});
  const CLS=[0,1,2].map(v=>mk(256,112,(c)=>{const n=11+v*4;for(let i=0;i<n;i++){const x=40+R()*176,y=48+R()*34-(Math.abs(x-128)<60?16:0),r=15+R()*25,g=c.createRadialGradient(x-r*.2,y-r*.35,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.96)');g.addColorStop(.6,'rgba(246,248,252,.62)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    c.globalCompositeOperation='source-atop';const sh=c.createLinearGradient(0,34,0,108);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(118,130,156,.6)');c.fillStyle=sh;c.fillRect(0,0,256,112)}));
  const CLOUD=mk(128,64,(c)=>{for(let i=0;i<16;i++){const x=24+R()*80,y=24+R()*18,r=12+R()*16,g=c.createRadialGradient(x,y-3,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.7,'rgba(240,244,250,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});

  // ---------- the airliner model (local metres: x right, y up, z forward) ----------
  const WIN_=[40,50,68],GLS_=[22,32,50];
  const MODEL=(()=>{const F=[];
    const add=(p,c,dir,part,extra)=>{let n=[0,0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}n=norm(n);
      if(dir&&n[0]*dir[0]+n[1]*dir[1]+n[2]*dir[2]<0)n=n.map(v=>-v);F.push({p,n,c,part:part||'b',...extra})};
    const WH=[244,244,247],BEL=[188,192,200],LIV=[205,25,40],WIN=WIN_,GLS=GLS_,GRY=[205,208,214],DK=[38,38,44];
    const RING=[[19.35,.08,.1],[19.05,.11,.5],[18.55,.15,.88],[17.85,.21,1.27],[17.0,.27,1.58],[16.0,.31,1.82],[14.8,.32,1.96],[13,.3,2.0],[8,.3,2.0],[3,.3,2.0],[-2,.3,2.0],[-6,.3,2.0],[-8.5,.33,1.97],[-10.5,.42,1.86],[-12.3,.58,1.64],[-14,.8,1.36],[-15.5,1.03,1.05],[-16.8,1.27,.72],[-17.8,1.43,.42],[-18.6,1.55,.16]],N=24;
    for(let j=0;j<RING.length-1;j++){const [z0,y0,r0]=RING[j],[z1,y1,r1]=RING[j+1];
      for(let k=0;k<N;k++){const a0=k*2*Math.PI/N,a1=(k+1)*2*Math.PI/N,am=(a0+a1)/2,s=Math.sin(am),zm=(z0+z1)/2;
        const th=zm>17?-2:-.08-.72*Math.max(0,Math.min(1,(zm+12)/27));let c=WH,liv=0;if(s<th){c=LIV;liv=1}else if(s<th+.16&&zm<16.5){c=[96,160,240]}else if(zm>16.2&&zm<17.5&&s>.2&&s<.72&&Math.abs(Math.cos(am))>.25)c=GLS;
        add([[r0*Math.cos(a0),y0+r0*Math.sin(a0),z0],[r1*Math.cos(a0),y1+r1*Math.sin(a0),z1],[r1*Math.cos(a1),y1+r1*Math.sin(a1),z1],[r0*Math.cos(a1),y0+r0*Math.sin(a1),z0]],c,[Math.cos(am),Math.sin(am),0],'b',{liv})}}
    const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    for(const s of [-1,1]){
      const rLE=[s*1.6,-.55,4.2],rTE=[s*1.6,-.55,-3.2],tLE=[s*17,.7,-5.6],tTE=[s*17,.7,-7.6];
      const pt=(u,v,top)=>{const p=lerp(lerp(rLE,tLE,u),lerp(rTE,tTE,u),v),th=(.34-.26*u)*(v<.72?Math.sin(Math.min(1,v/.3+.15)*Math.PI/2):(1-v)/.28*.8);return[p[0],p[1]+(top?th:-th*.6),p[2]]};
      const US=[0,.55,1],VV=[0,.12,.72,1];
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){const flap=i==0&&j==2;for(const top of [1,0]){const q=[pt(US[i],VV[j],top),pt(US[i+1],VV[j],top),pt(US[i+1],VV[j+1],top),pt(US[i],VV[j+1],top)];
        add(q,top?(flap?[192,195,202]:GRY):[170,174,182],[0,top?1:-1,0],flap?'f':'w',flap?{h:[null,null,q[1],q[0]].map((h,k)=>k>1?(k==2?q[1]:q[0]):null),side:s}:{side:s})}}
      for(let i=0;i<2;i++)add([pt(US[i],0,1),pt(US[i+1],0,1),pt(US[i+1],0,0),pt(US[i],0,0)],[220,222,228],[0,0,1],'w',{side:s});
      add([pt(1,0,1),pt(1,1,1),pt(1,1,0),pt(1,0,0)],GRY,[s,0,0],'w',{side:s});
      add([pt(1,0,1),[s*17.1,2.2,-8.3],[s*17.1,2.2,-9.2],pt(1,.85,1)],LIV,[s,0,0],'w',{side:s,liv:1});add([pt(1,0,1),[s*17.1,2.2,-8.3],[s*17.1,2.2,-9.2],pt(1,.85,1)],LIV,[-s,0,0],'w',{side:s,liv:1});
      const ex=s*6.2,ey=-1.55,er=1.15;for(let k=0;k<14;k++){const a0=k*2*Math.PI/14,a1=(k+1)*2*Math.PI/14,am=(a0+a1)/2;
        add([[ex+er*Math.cos(a0),ey+er*Math.sin(a0),5.8],[ex+er*.9*Math.cos(a0),ey+er*.9*Math.sin(a0),1.2],[ex+er*.9*Math.cos(a1),ey+er*.9*Math.sin(a1),1.2],[ex+er*Math.cos(a1),ey+er*Math.sin(a1),5.8]],[232,234,240],[Math.cos(am),Math.sin(am),0],'e',{side:s});
        add([[ex+er*.9*Math.cos(a0),ey+er*.9*Math.sin(a0),1.2],[ex,ey,.2],[ex+er*.9*Math.cos(a1),ey+er*.9*Math.sin(a1),1.2]],[110,110,116],[Math.cos(am),Math.sin(am),-.6],'e',{side:s})}
      add([...Array(14)].map((_,k)=>[ex+er*.96*Math.cos(k*2*Math.PI/14),ey+er*.96*Math.sin(k*2*Math.PI/14),5.81]),DK,[0,0,1],'e',{side:s});
      add([[ex,ey+.9,1.8],[ex,ey+.9,5.2],[ex,-.6,3.8],[ex,-.6,1.2]],GRY,[s,0,0],'e',{side:s});add([[ex,ey+.9,1.8],[ex,ey+.9,5.2],[ex,-.6,3.8],[ex,-.6,1.2]],GRY,[-s,0,0],'e',{side:s});
      const hs=[[s*.9,1.05,-14.4],[s*6.6,1.5,-17.1],[s*6.6,1.5,-18.4],[s*.9,1.05,-17.3]];add(hs.map(p=>[p[0],p[1]+.12,p[2]]),GRY,[0,1,0]);add(hs.map(p=>[p[0],p[1]-.08,p[2]]),[175,178,186],[0,-1,0]);
      const fin=[[s*.24,1.8,-11.8],[s*.24,8.6,-17.0],[s*.2,8.6,-19.3],[s*.24,1.8,-17.6]];add(fin,LIV,[s,0,0],'b',{liv:1});
      add([[s*.26,4.2,-15.0],[s*.26,6.4,-16.6],[s*.26,6.4,-18.3],[s*.26,4.2,-17.4]],WH,[s,0,0]);
      for(const gx of [s*3]){const gp=(x0,x1,y0,y1,z0,z1,c)=>{add([[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[x1,y0,z1]],c,[0,0,1],'g');add([[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],c,[0,0,-1],'g');add([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],c,[-1,0,0],'g');add([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],c,[1,0,0],'g');add([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],c,[0,-1,0],'g')};
        const wheel=(x,y,z,r,w)=>{const M=10;for(let k=0;k<M;k++){const a0=k*2*Math.PI/M,a1=(k+1)*2*Math.PI/M,am=(a0+a1)/2,P0=[y+r*Math.sin(a0),z+r*Math.cos(a0)],P1=[y+r*Math.sin(a1),z+r*Math.cos(a1)];
          add([[x-w,P0[0],P0[1]],[x+w,P0[0],P0[1]],[x+w,P1[0],P1[1]],[x-w,P1[0],P1[1]]],k%2?[30,30,33]:[40,40,44],[0,Math.sin(am),Math.cos(am)],'g')}
          for(const sx of [-1,1]){add([...Array(M)].map((_,k)=>[x+sx*w,y+r*Math.sin(k*2*Math.PI/M),z+r*Math.cos(k*2*Math.PI/M)]),[34,34,38],[sx,0,0],'g');add([...Array(6)].map((_,k)=>[x+sx*(w+.01),y+r*.55*Math.sin(k*Math.PI/3),z+r*.55*Math.cos(k*Math.PI/3)]),[170,172,178],[sx,0,0],'g',{bias:.2})}};
        gp(gx-.13,gx+.13,-3.1,-1.3,-.85,-.55,[170,170,176]);gp(gx-.6,gx+.6,-3.0,-2.86,-1.2,-.2,[120,122,128]);
        for(const wz of [-1.2,-.2])for(const wx of [-.42,.42])wheel(gx+wx,-3.22,wz,.48,.17);
        if(s>0){gp(-.1,.1,-3.2,-1.6,14.35,14.55,[170,170,176]);for(const wx of [-.2,.2])wheel(wx,-3.36,14.45,.34,.11)}}}
    add([[-.24,1.8,-11.8],[.24,1.8,-11.8],[.2,8.6,-17],[-.2,8.6,-17]],[24,90,205],[0,.5,1],'b',{liv:1});
    // decals drawn on top of the skin: cabin windows, doors, cockpit frame, engine spinners
    const dec=(s,a,z,hw,hh,c,r=2.03,y0=.3)=>{const ca=Math.cos(a)*s,sa=Math.sin(a),cx=ca*r,cy=y0+sa*r,tx=-sa*s,ty=Math.cos(a);
      add([[cx-tx*hh,cy-ty*hh,z-hw],[cx+tx*hh,cy+ty*hh,z-hw],[cx+tx*hh,cy+ty*hh,z+hw],[cx-tx*hh,cy-ty*hh,z+hw]],c,[ca,sa,0],'b',{bias:.6})};
    for(const sd of [-1,1]){for(let z=12.4;z>-10.2;z-=.82){if(Math.abs(z-11.2)<.9||Math.abs(z+1.6)<.5||Math.abs(z+9.1)<.9)continue;dec(sd,.43,z,.17,.24,WIN)}
      for(const dz of [11.2,-9.1]){dec(sd,.12,dz,.5,.95,[214,216,222]);dec(sd,.12,dz,.42,.85,WH,2.04)}
      dec(sd,.12,-1.6,.32,.55,[214,216,222]);
      const ex=sd*6.2,ey=-1.55;for(let k=0;k<8;k++){const a0=k*Math.PI/4,a1=(k+1)*Math.PI/4;add([[ex+.38*Math.cos(a0),ey+.38*Math.sin(a0),5.3],[ex,ey,5.75],[ex+.38*Math.cos(a1),ey+.38*Math.sin(a1),5.3]],k%2?[200,204,210]:[150,154,162],[Math.cos(a0),Math.sin(a0),1.2],'e',{side:sd,bias:.8})}}
    // extra detail: cheatline stripe, belly fairing, flap-track pods, antennas, tail cone, landing lights
    for(const sd of [-1,1]){for(let z=13.2;z>-11;z-=1.1)dec(sd,.3,z,.56,.045,LIV,2.035);for(let z=13.2;z>-11;z-=1.1)dec(sd,.25,z,.56,.02,[24,90,205],2.035);
      for(const u of [.22,.42,.62]){const x=sd*(1.6+15.4*u),y=-.55+1.25*u-.32,z0=-3.2-4.4*u,zl=4.2-9.8*u;
        add([[x,y,zl-1.2],[x,y-.45,z0-.2],[x,y,z0-1.3]],[178,182,190],[sd,0,0],'w',{side:sd});add([[x,y,zl-1.2],[x,y-.45,z0-.2],[x,y,z0-1.3]],[150,154,162],[-sd,0,0],'w',{side:sd})}
      add([[sd*1.62,-.62,4.0],[sd*1.62,-.62,3.4],[sd*1.62,-.9,3.6]],[255,250,220],[sd,-.3,.6],'w',{side:sd})}
    const bf=[[-1.3,-1.85,5.2],[1.3,-1.85,5.2],[1.4,-1.95,-4.6],[-1.4,-1.95,-4.6]];add(bf,[196,200,208],[0,-1,0]);
    for(const sd of [-1,1])add([[sd*1.3,-1.85,5.2],[sd*1.4,-1.95,-4.6],[sd*1.75,-1.2,-4.2],[sd*1.7,-1.1,4.8]],[206,210,218],[sd,-.5,0]);
    add([[-.05,2.3,6.0],[.05,2.3,6.0],[.03,2.85,5.6],[-.03,2.85,5.6]],[60,60,66],[0,0,1]);add([[-.05,-1.75,8.0],[.05,-1.75,8.0],[.03,-2.2,7.7],[-.03,-2.2,7.7]],[60,60,66],[0,0,1]);
    return F})();
  const LIVS=[[24,90,205],[205,25,40],[30,80,200],[20,140,90],[240,150,20]];

  // ---------- static scenery ----------
  const FC=[[92,138,60],[112,150,68],[136,148,78],[168,158,92],[118,108,70],[80,118,56],[148,168,88],[100,128,64]];
  const FCX=[...FC,[62,98,48],[70,106,52],[178,164,94]];
  const hs=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  const fcol=(i,j)=>mul(FCX[(hs(i,j)*FCX.length)|0],.9+.2*hs(i+13,j+29));
  const river=[];for(let x=-8000;x<=8000;x+=320)river.push([x,-1800+220*Math.sin(x/900)+90*Math.sin(x/310)]);
  const lake=[...Array(18)].map((_,i)=>{const a=i/18*Math.PI*2;return[-1700+Math.cos(a)*(520+60*Math.sin(a*3)),.05,700+Math.sin(a)*(300+40*Math.cos(a*2))]});
  const MESH=[];
  const fc=(p,n,c,o={})=>{const f={p,n,c,...o};f.cx=p.reduce((s,q)=>s+q[0],0)/p.length;f.cy=p.reduce((s,q)=>s+q[1],0)/p.length;f.cz=p.reduce((s,q)=>s+q[2],0)/p.length;return f};
  const boxF=(x0,x1,z0,z1,y0,y1,c,o={})=>{const w=(a,b)=>({w:a,h:y1-y0,tex:o.tex}),f=[
    fc([[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0]],[-1,0,0],c,o.tex?w(z1-z0):{}),fc([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[1,0,0],c,o.tex?w(z1-z0):{}),
    fc([[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],[0,0,-1],c,o.tex?w(x1-x0):{}),fc([[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1]],[0,0,1],c,o.tex?w(x1-x0):{})];
    if(!o.noTop)f.push(fc([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],o.top||mul(c,.85)));return f};
  let APF=0;const addMesh=(f,o={})=>{const xs=f.flatMap(q=>q.p.map(p=>p[0])),zs=f.flatMap(q=>q.p.map(p=>p[2])),ys=f.flatMap(q=>q.p.map(p=>p[1]));
    MESH.push({f,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),h:Math.max(...ys),shadow:o.shadow!==false,night:o.night,ap:APF})};
  const REDL=[];const redL=(x,z,w,d,h)=>{const ph=R()*6;for(const [a,b] of [[0,0],[w,0],[0,d],[w,d]])REDL.push([x+a,h+1,z+b,ph]);if(h>60)for(const [a,b] of [[0,0],[w,d]])REDL.push([x+a,h*.55,z+b,ph+1.5]);REDL.push([x+w/2,h+(h>60?14:3),z+d/2,ph])};
  const house=(x,z,w,d,h,c,roof)=>{const f=boxF(x,x+w,z,z+d,0,h,c,{noTop:1}),r=h+Math.min(w,d)*.38,zm=z+d/2;
    f.push(fc([[x-.4,h-.2,z-.4],[x+w+.4,h-.2,z-.4],[x+w+.4,r,zm],[x-.4,r,zm]],norm([0,d/2,-(r-h)]),roof),fc([[x+w+.4,h-.2,z+d+.4],[x-.4,h-.2,z+d+.4],[x-.4,r,zm],[x+w+.4,r,zm]],norm([0,d/2,r-h]),roof),
      fc([[x,h,z],[x,r,zm],[x,h,z+d]],[-1,0,0],c),fc([[x+w,h,z+d],[x+w,r,zm],[x+w,h,z]],[1,0,0],c));addMesh(f,{night:1})};
  for(let i=0;i<110;i++){const x=(R()<.5?-1:1)*(380+R()*2600),z=-4200+R()*4000,w=8+R()*8,d=7+R()*7;house(x,z,w,d,3+R()*3.5,[[226,218,200],[205,196,180],[236,232,222],[196,176,160],[215,205,190]][(R()*5)|0],[[150,60,45],[120,70,55],[80,82,90],[160,90,60]][(R()*4)|0])}
  for(let i=0;i<80;i++){const x=(R()-.5)*7000,z=3700+R()*3200,w=30+R()*45,d=30+R()*40,h=20+R()*120;if(Math.abs(x)<220)continue;const ti=(R()*3)|0,c=[[185,182,176],[141,143,150],[201,169,138]][ti];
    const f=boxF(x,x+w,z,z+d,0,h,c,{tex:TEX[ti],top:[120,122,128]});if(R()<.6)f.push(...boxF(x+w*.3,x+w*.6,z+d*.3,z+d*.6,h,h+3+R()*4,[150,150,155]));addMesh(f);redL(x,z,w,d,h)}
  // a big city all around the airport
  for(let i=0;i<170;i++){const sd=R()<.5?-1:1,x=sd*(650+R()*5200),z=-5200+R()*14000;if(Math.abs(x)<1500&&z>-1500&&z<3800)continue;if(x>1300&&x<1520)continue;
    const big=R()<.35,w=24+R()*40,d=24+R()*36,h=big?70+R()*170:24+R()*60,ti=(R()*3)|0,c=[[185,182,176],[141,143,150],[201,169,138]][ti];
    const f=boxF(x,x+w,z,z+d,0,h,c,{tex:TEX[ti],top:[120,122,128]});if(big&&R()<.7)f.push(...boxF(x+w*.35,x+w*.65,z+d*.35,z+d*.65,h,h+8+R()*16,[150,150,155]));addMesh(f);redL(x,z,w,d,h)}
  // airport buildings
  APF=1;
  addMesh(boxF(250,292,840,1260,0,16,[213,216,221],{tex:TERM,top:[170,172,178]}));
  addMesh(boxF(255,287,1040,1060,16,22,[200,203,208]));
  addMesh([...boxF(178,186,700,708,0,36,[228,228,228]),...boxF(174,190,696,712,36,42,[70,100,125],{top:[60,62,68]})]);
  for(const z of [560,700])addMesh([...boxF(-300,-212,z,z+100,0,13,[176,170,162],{noTop:1}),fc([[-300,13,z],[-256,19,z],[-256,19,z+100],[-300,13,z+100]],norm([-6,44,0]),[150,152,158]),fc([[-256,19,z],[-212,13,z],[-212,13,z+100],[-256,19,z+100]],norm([6,44,0]),[150,152,158]),
    fc([[-300,13,z],[-256,19,z],[-212,13,z]],[0,0,-1],[176,170,162]),fc([[-212,13,z+100],[-256,19,z+100],[-300,13,z+100]],[0,0,1],[176,170,162]),fc([[-211.8,0,z+10],[-211.8,11,z+10],[-211.8,11,z+90],[-211.8,0,z+90]],[1,0,0],[96,100,110])]);
  for(const [tx,tz] of [[-360,420],[-360,470],[-320,445]]){const f=[];for(let k=0;k<12;k++){const a0=k*Math.PI/6,a1=(k+1)*Math.PI/6,am=(a0+a1)/2;f.push(fc([[tx+9*Math.cos(a0),0,tz+9*Math.sin(a0)],[tx+9*Math.cos(a0),10,tz+9*Math.sin(a0)],[tx+9*Math.cos(a1),10,tz+9*Math.sin(a1)],[tx+9*Math.cos(a1),0,tz+9*Math.sin(a1)]],[Math.cos(am),0,Math.sin(am)],[226,226,222]))}
    f.push(fc([...Array(12)].map((_,k)=>[tx+9*Math.cos(k*Math.PI/6),10,tz+9*Math.sin(k*Math.PI/6)]),[0,1,0],[200,200,196]));addMesh(f)}
  const PARK=[];[930,1010,1090,1170].forEach((z,i)=>{PARK.push({x:212,y:0,z,hdg:Math.PI/2,pitch:0,bank:0,fa:0,gearT:1,liv:LIVS[(i+1)%4]});addMesh(boxF(231,250,z+2.2,z+5,3.4,6.2,[175,178,184]),{shadow:false})});
  addMesh([...boxF(-60.1,-59.9,200,200.2,0,7,[200,200,200],{noTop:1})],{shadow:false});
  const trees=[];const tree=(x,z)=>{if(Math.abs(x)<300&&z>-600&&z<3400)return;if(x>120&&x<360&&z>500&&z<1400)return;trees.push({x,z,h:9+R()*11,c:[34+R()*22,66+R()*34,30+R()*16]})};
  for(let k=0;k<16;k++){const cx=(R()<.5?-1:1)*(500+R()*2500),cz=-3500+R()*7000;for(let i=0;i<28;i++)tree(cx+(R()-.5)*260,cz+(R()-.5)*260)}
  for(let i=0;i<180;i++)tree((R()-.5)*5200,-2900+R()*7800);
  const TOBJ=[...MESH.filter(m=>!m.ap).map(m=>({m,x:(m.x0+m.x1)/2,z:(m.z0+m.z1)/2})),...trees.map(t=>({t,x:t.x,z:t.z}))];
  const AOBJ=[0,1].map(f=>[...MESH.filter(m=>m.ap).map(m=>({m,fr:f,x:(m.x0+m.x1)/2,z:(m.z0+m.z1)/2})),...PARK.map(pk=>({pk,fr:f,x:pk.x,z:pk.z}))]);
  const CARS=[...Array(26)].map((_,i)=>({road:i%2,off:R()*16000,spd:(14+R()*14)*(R()<.5?-1:1),c:[[200,30,40],[230,230,235],[40,60,140],[30,30,34],[150,150,155],[220,180,40]][(R()*6)|0]}));
  const MTN=[...Array(96)].map((_,i)=>{const a=i/96*Math.PI*2;return[a,.012+.02*Math.abs(Math.sin(a*3.1))+.012*Math.abs(Math.sin(a*7.3+1))]});
  const stars=[...Array(150)].map(()=>{const a=R()*Math.PI*2,e=.04+R()*1.2;return[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e),.4+R()*1.1]});
  const CT=36000,TW=30000,clouds=[...Array(100)].map((_,i)=>({x:(R()-.5)*CT,y:i%5?750+R()*800:2300+R()*900,z:(R()-.5)*CT,s:i%5?320+R()*520:520+R()*700,v:i%3})),CL2=clouds.filter((_,i)=>i%2);
  const drops=[...Array(110)].map(()=>({a:R()*Math.PI*2,r:R()*420,l:4+R()*10,s:.5+R()}));

  // cockpit frame and panel, drawn once
  const panelArt=(k)=>{
    // main instrument panel (leans back), centre strip split by two lines, pedestal running down between the seats
    let g=k.createLinearGradient(0,PY+2,0,406);g.addColorStop(0,'#555a63');g.addColorStop(1,'#3a3e46');k.fillStyle=g;k.beginPath();k.moveTo(0,PY+2);k.lineTo(W,PY+2);k.lineTo(W,406);k.lineTo(0,406);k.fill();
    k.fillStyle='#16181c';k.fillRect(0,406,W,H-406);
    g=k.createLinearGradient(0,404,0,H);g.addColorStop(0,'#3f434b');g.addColorStop(1,'#2a2d33');k.fillStyle=g;k.beginPath();k.moveTo(332,404);k.lineTo(468,404);k.lineTo(512,H);k.lineTo(288,H);k.closePath();k.fill();k.strokeStyle='rgba(255,255,255,.14)';k.lineWidth=1;k.stroke();
    k.fillStyle='rgba(0,0,0,.35)';k.beginPath();k.moveTo(468,404);k.lineTo(512,H);k.lineTo(518,H);k.lineTo(472,404);k.fill();
    // the lines: centre strip boundaries + screen bezels
    k.strokeStyle='#8d939c';k.lineWidth=2;for(const x of [333,467]){k.beginPath();k.moveTo(x,PY+4);k.lineTo(x,404);k.stroke()}k.fillStyle='#2c3036';k.fillRect(334,PY+4,132,100);
    k.strokeStyle='rgba(255,255,255,.08)';k.lineWidth=1;k.beginPath();k.moveTo(0,405);k.lineTo(W,405);k.stroke();
    for(const [x,w] of [[36,138],[172,160],[468,160],[626,138]]){k.fillStyle='#1d2025';k.beginPath();k.roundRect(x,PY+6,w,82,5);k.fill();k.fillStyle='#000';k.fillRect(x+4,PY+8,w-8,78);
      for(const sx of [x+3,x+w-3])for(const sy of [PY+9,PY+85]){k.fillStyle='#6a6f78';k.beginPath();k.arc(sx,sy,1.2,0,7);k.fill()}
      for(let b=0;b<5;b++){k.fillStyle='#2a2d33';k.fillRect(x+10+b*(w-20)/5,PY+90,(w-20)/5-4,6);k.fillStyle='#7a8088';k.fillRect(x+12+b*(w-20)/5,PY+92,4,1)}
      k.fillStyle='#2e3238';k.beginPath();k.arc(x+w-8,PY+99,3.5,0,7);k.fill()}
    // centre strip details: standby instrument, clock, autobrake knob
    k.fillStyle='#000';k.beginPath();k.roundRect(340,PY+8,44,40,4);k.fill();k.fillStyle='#000';k.beginPath();k.arc(362,PY+70,13,0,7);k.fill();k.strokeStyle='#777';k.lineWidth=1;k.stroke();
    k.fillStyle='#9aa0a8';k.font='bold 5px Arial';k.textAlign='center';k.fillText('STBY',362,PY+54);k.fillText('A/BRK',394,PY+94);k.fillText('CLOCK',362,PY+90);
    k.fillStyle='#24272c';k.beginPath();k.arc(394,PY+80,8,0,7);k.fill();k.fillStyle='#ccc';k.fillRect(393,PY+72,2,7);
    for(const [t,yy] of [['LO',PY+74],['MED',PY+82],['MAX',PY+90]]){k.fillStyle='#8a9099';k.textAlign='left';k.fillText(t,404,yy)}
    // side consoles: cup holder with coffee, oxygen box, map pocket
    for(const sd of [0,1]){const x=sd?W-60:0;k.fillStyle='#2f3238';k.fillRect(x,406,60,H-406);k.fillStyle='#1a1c20';k.beginPath();k.ellipse(x+30,424,11,5,0,0,7);k.fill();k.fillStyle='#f2f2f0';k.beginPath();k.ellipse(x+30,422,8,3.5,0,0,7);k.fill();k.fillStyle='#5a3a22';k.beginPath();k.ellipse(x+30,422,6,2.5,0,0,7);k.fill();
      k.fillStyle='#4a4e56';k.fillRect(x+8,436,44,10);k.fillStyle='#ffb43a';k.fillRect(x+10,439,8,4);k.fillStyle='#9aa0a8';k.font='bold 5px Arial';k.textAlign='left';k.fillText('OXY',x+22,443)}
    // pedestal keypads + handset (little details)
    for(const kx of [296,452])for(let r=0;r<3;r++)for(let q=0;q<5;q++){k.fillStyle='#1b1d21';k.fillRect(kx+q*9+r*2,436+r*4.3,7,3)}
    k.fillStyle='#2b2e34';k.beginPath();k.roundRect(380,438,40,10,4);k.fill();k.strokeStyle='#1a1b1f';k.lineWidth=1.5;k.beginPath();for(let q=0;q<9;q++)k.arc(426+q*3,444,2,0,Math.PI*2);k.stroke();
    k.fillStyle='#8a9099';k.font='bold 5px Arial';k.textAlign='center';k.fillText('CAPT',104,PY+104);k.fillText('F/O',696,PY+104)};
  // modern airliner flight deck: light grey frames, overhead switch panel, glareshield with autopilot panel, side sticks
  const COCKF=nt=>mk(W*2,H*2,(k)=>{k.scale(2,2);const FR=nt?['#3a3f4c','#262a34']:['#9aa0a8','#6f747c'],SH=nt?'#1c2029':'#585d66';
    const fr=k.createLinearGradient(0,0,0,PY);fr.addColorStop(0,FR[0]);fr.addColorStop(1,FR[1]);k.fillStyle=fr;
    // roof band + side posts
    k.beginPath();k.moveTo(0,0);k.lineTo(W,0);k.lineTo(W,34);k.quadraticCurveTo(W/2,14,0,34);k.fill();
    k.beginPath();k.moveTo(0,0);k.lineTo(96,0);k.lineTo(44,PY);k.lineTo(0,PY);k.fill();k.beginPath();k.moveTo(W,0);k.lineTo(W-96,0);k.lineTo(W-44,PY);k.lineTo(W,PY);k.fill();
    k.fillStyle=SH;k.beginPath();k.moveTo(96,0);k.lineTo(112,0);k.lineTo(58,PY);k.lineTo(44,PY);k.fill();k.beginPath();k.moveTo(W-96,0);k.lineTo(W-112,0);k.lineTo(W-58,PY);k.lineTo(W-44,PY);k.fill();
    // side window posts with a little side window
    k.fillStyle=nt?'rgba(30,60,140,.35)':'rgba(255,255,255,.08)';k.beginPath();k.moveTo(8,60);k.lineTo(60,40);k.lineTo(34,250);k.lineTo(8,262);k.fill();k.beginPath();k.moveTo(W-8,60);k.lineTo(W-60,40);k.lineTo(W-34,250);k.lineTo(W-8,262);k.fill();
    // centre post
    k.fillStyle=FR[1];k.beginPath();k.moveTo(W/2-7,22);k.lineTo(W/2+7,22);k.lineTo(W/2+4,150);k.lineTo(W/2-4,150);k.fill();
    // overhead panel hanging from the roof
    const op=k.createLinearGradient(0,0,0,52);op.addColorStop(0,nt?'#1e222c':'#3b4049');op.addColorStop(1,nt?'#161a22':'#2a2e36');k.fillStyle=op;k.beginPath();k.moveTo(200,0);k.lineTo(600,0);k.lineTo(566,90);k.lineTo(234,90);k.closePath();k.fill();k.strokeStyle='rgba(255,255,255,.12)';k.lineWidth=1;k.stroke();
    for(const x of [300,400,500]){k.strokeStyle='rgba(0,0,0,.5)';k.beginPath();k.moveTo(x,0);k.lineTo(x+(x-400)*-.1,62);k.stroke()}
    for(let r=0;r<5;r++)for(let q=0;q<28;q++){const x=214+q*13.2+r*3.2,y=5+r*11.5;if(x>580-r*6.5||x<210+r*6)continue;if((q*3+r*5)%9==0){k.fillStyle='#0d0e11';k.beginPath();k.arc(x+4.5,y+4,4.2,0,7);k.fill();k.strokeStyle='#c8ccd2';k.lineWidth=1.2;k.beginPath();k.moveTo(x+4.5,y+4);k.lineTo(x+4.5+Math.cos(q)*3.4,y+4+Math.sin(q)*3.4);k.stroke();continue}
      k.fillStyle='#14161b';k.fillRect(x,y,9,8);k.fillStyle=(q*7+r*3)%11==0?'#ffb43a':(q*5+r)%13==0?'#4cff8a':(q+r*2)%17==0?'#ff4a3d':'#8a9099';k.fillRect(x+2,y+(q+r)%2*3+1,5,2.4)}
    k.fillStyle='#9aa0a8';k.font='bold 4px Arial';k.textAlign='center';[['ELEC',250],['FUEL',300],['HYD',350],['AIR',400],['ANTI-ICE',450],['LIGHTS',500],['APU',550]].forEach(([t,x])=>k.fillText(t,x,62));
    k.fillStyle='#ff3b3b';k.beginPath();k.roundRect(380,64,40,6,2);k.fill();k.fillStyle='#fff';k.font='bold 4px Arial';k.fillText('ENG FIRE',400,68.5)
    // glareshield
    const gs=k.createLinearGradient(0,PY-60,0,PY);gs.addColorStop(0,nt?'#2b303b':'#5a5f68');gs.addColorStop(1,nt?'#11141a':'#2e3138');k.fillStyle=gs;k.beginPath();k.moveTo(0,PY-18);k.lineTo(60,PY-44);k.quadraticCurveTo(W/2,PY-70,W-60,PY-44);k.lineTo(W,PY-18);k.lineTo(W,H);k.lineTo(0,H);k.fill();
    k.strokeStyle=nt?'rgba(80,130,255,.55)':'rgba(255,255,255,.18)';k.lineWidth=2;k.beginPath();k.moveTo(60,PY-44);k.quadraticCurveTo(W/2,PY-70,W-60,PY-44);k.stroke();
    // autopilot / flight control panel (screens are drawn live)
    k.fillStyle='#1b1e24';k.beginPath();k.roundRect(214,PY-54,372,40,6);k.fill();k.strokeStyle='rgba(255,255,255,.1)';k.stroke();
    for(const [bx,lbs] of [[156,['AP1','AP2','A/THR']],[592,['LOC','APPR','EXPED']]])lbs.forEach((t,q)=>{k.fillStyle='#1b1e24';k.beginPath();k.roundRect(bx+q*18,PY-50,16,14,2);k.fill();k.fillStyle=q==0?'#4cff8a':'#3a3e46';k.fillRect(bx+q*18+4,PY-48,8,2);k.fillStyle='#c8ccd2';k.font='bold 4px Arial';k.textAlign='center';k.fillText(t,bx+q*18+8,PY-39)});
    for(const mx of [40,W-56]){k.fillStyle='#3a0d10';k.beginPath();k.roundRect(mx,PY-52,16,12,2);k.fill();k.fillStyle='#ff4a3d';k.font='bold 4px Arial';k.textAlign='center';k.fillText('MASTER',mx+8,PY-46);k.fillText('WARN',mx+8,PY-42);k.fillStyle='#3a2a08';k.beginPath();k.roundRect(mx,PY-38,16,12,2);k.fill();k.fillStyle='#ffb43a';k.fillText('MASTER',mx+8,PY-32);k.fillText('CAUT',mx+8,PY-28)}
    for(const kx of [262,340,418,496,560]){k.fillStyle='#2e323a';k.beginPath();k.arc(kx+30,PY-24,6,0,7);k.fill();k.fillStyle='#0c0d10';k.beginPath();k.arc(kx+30,PY-24,3,0,7);k.fill()}
    for(const sx of [74,W-152]){k.fillStyle='#1b1e24';k.beginPath();k.roundRect(sx,PY-40,78,26,5);k.fill();for(let b=0;b<5;b++){k.fillStyle='#0c0d10';k.fillRect(sx+6+b*14,PY-33,10,12);k.fillStyle=b==1?'#4cff8a':'#7a8088';k.fillRect(sx+8+b*14,PY-31,6,2)}}
    // blue ambient light at night (like a real night cockpit)
    if(nt){const bl=k.createLinearGradient(0,0,0,PY);bl.addColorStop(0,'rgba(60,110,255,.35)');bl.addColorStop(1,'rgba(60,110,255,0)');k.fillStyle=bl;k.fillRect(0,0,W,70);for(const sx of [0,W]){const g=k.createRadialGradient(sx,PY*.5,10,sx,PY*.5,180);g.addColorStop(0,'rgba(60,110,255,.35)');g.addColorStop(1,'rgba(60,110,255,0)');k.fillStyle=g;k.fillRect(sx-180,0,360,PY)}}
    panelArt(k)});
  const COCK=COCKF(0),COCKN=COCKF(1);
  const fcp=c=>{const kt=Math.round(P.v*KT),hd=((Math.round(P.hdg*180/Math.PI)%360)+360)%360,al=Math.round(P.y*3.281/10)*10,vs=Math.round(P.vy*196.85/50)*50;
    c.font='bold 11px "Courier New",monospace';c.textAlign='center';const box=(x,lab,v,col)=>{c.fillStyle='#050607';c.fillRect(x,PY-50,58,17);c.fillStyle=col;c.fillText(v,x+29,PY-37.5);c.fillStyle='#9aa0a8';c.font='bold 7px Arial';c.fillText(lab,x+29,PY-27);c.font='bold 11px "Courier New",monospace'};
    box(232,'SPD',kt,'#4cff8a');box(310,'HDG',String(hd).padStart(3,'0'),'#4cff8a');box(388,'ALT',al,'#ffb43a');box(466,'V/S',(vs>0?'+':'')+vs,'#4cff8a');
    c.fillStyle=phase=='trun'||P.y<5?'#3a3f47':'#4cff8a';c.fillRect(540,PY-48,30,6);c.fillStyle='#9aa0a8';c.font='bold 7px Arial';c.fillText('A/P',555,PY-27);c.textAlign='left'};
  const stickS=(c,cx,sd)=>{const ix=(P.inX||0),iy=(P.inY||0);c.save();c.translate(cx,PY+2);c.fillStyle='#17191e';c.beginPath();c.ellipse(0,0,22,8,0,0,7);c.fill();c.rotate(ix*.35);c.translate(0,iy*6);
    const g=c.createLinearGradient(-8,0,8,0);g.addColorStop(0,'#16181c');g.addColorStop(.5,'#3c4048');g.addColorStop(1,'#16181c');c.fillStyle=g;c.beginPath();c.roundRect(-5,-46,10,46,4);c.fill();
    c.beginPath();c.moveTo(-9*sd,-44);c.quadraticCurveTo(-12*sd,-74,2*sd,-80);c.quadraticCurveTo(14*sd,-76,10*sd,-46);c.closePath();c.fill();c.fillStyle='#e11d2e';c.beginPath();c.arc(sd*4,-76,3,0,7);c.fill();c.fillStyle='#8a9099';c.fillRect(-sd*10,-62,4*-sd,8);c.restore()};
  const PANEL=mk(W*2,(H-PY+6)*2,(k)=>{k.scale(2,2);k.translate(0,-(PY-6));k.fillStyle='#16181d';k.fillRect(0,PY-6,W,H);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(0,PY-6,W,1);panelArt(k)});

  // ---------- state ----------
  const touch=matchMedia('(pointer:coarse)').matches;
  let LOW=touch,pfA=0,pfN=0;
  // tilt (motion sensor) steering for phones and tablets
  const tilt={on:false,u:null,cal:null,sg:0};
  const buzz=p=>{if(touch&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
  const onMotion=e=>{const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const ang=(((screen.orientation&&screen.orientation.angle)??window.orientation)||0)*Math.PI/180,c=Math.cos(ang),sn=Math.sin(ang);
    let sx=a.x*c-a.y*sn,sy=a.x*sn+a.y*c,sz=a.z;const n=Math.hypot(sx,sy,sz)||1;sx/=n;sy/=n;sz/=n;
    if(!tilt.sg)tilt.sg=sy<-.25?-1:sy>.25?1:(sz<0?-1:1);sx*=tilt.sg;sy*=tilt.sg;sz*=tilt.sg;
    tilt.u=tilt.u?[tilt.u[0]+(sx-tilt.u[0])*.3,tilt.u[1]+(sy-tilt.u[1])*.3,tilt.u[2]+(sz-tilt.u[2])*.3]:[sx,sy,sz];if(!tilt.cal)tilt.cal=tiltAng()};
  const tiltAng=()=>{const u=tilt.u;return[Math.asin(Math.max(-1,Math.min(1,-u[0]))),Math.atan2(u[2],u[1])]};
  const tiltOn=quiet=>{const go=()=>{removeEventListener('devicemotion',onMotion);addEventListener('devicemotion',onMotion);tilt.on=true;tilt.cal=null;tilt.sg=0;tilt.u=null;store.set('plane-tilt',true);if(!quiet){say('TILT CONTROLS ON','#6cff9a',3,'Tip the phone like a steering wheel to turn · tilt the top toward you to pull up');buzz(30)}};
    const D=window.DeviceMotionEvent;if(!D){if(!quiet)say('NO TILT SENSOR','#ff6b5b',2,'This device has no motion sensor');return}
    if(typeof D.requestPermission=='function'){if(quiet)return;D.requestPermission().then(r=>r=='granted'?go():say('TILT NOT ALLOWED','#ff6b5b',2.6,'Allow "Motion & Orientation" access to use tilt')).catch(()=>say('TILT NOT ALLOWED','#ff6b5b',2,''))}else go()};
  const tiltOff=()=>{removeEventListener('devicemotion',onMotion);tilt.on=false;tilt.u=null;store.set('plane-tilt',false);say('TILT CONTROLS OFF','#fff',1.6,'Drag on the screen to steer')};
  let showCk=store.get('plane-ck',true),mode=store.get('plane-mode','land'),msel=mode=='takeoff'?1:mode=='full'?2:0,mstep=0,dsel=(store.get('plane-dist',1)|0)%3,FL=null,warp=1,lo=null,stalled0=false,lvl=0,lv=LV[0],P=null,phase='fly',t=0,T=0,keys={},stick={x:0,y:0,on:false,ox:0,oy:0},btn=null,td,report,crashMsg,msg=null,callNext=0,shake=0,flash=0,boltT=5,aud=null,muted=store.get('mute',false),lastStep=0,ended=false,stallT=0;
  let camMode=(store.get('plane-cam',0)|0)%7,chase=null,SUN=[.5,.6,.5],bShadows=[];
  const NAMES=['Redfield','Crimson Bay','Northgate','Lakeview','Pine Ridge','Stonehaven','Silver Coast','Eastmoor','Kingsport','Maple Valley'];
  const DISTS=[{t:'CLOSE',km:15,alt:3000,min:5,bonus:60},{t:'MEDIUM',km:40,alt:5000,min:8,bonus:140},{t:'FAR',km:80,alt:8000,min:13,bonus:260}];
  const toB=(x,z)=>{const dx=x-FL.bx,dz=z-FL.bz,c=Math.cos(FL.th),s=Math.sin(FL.th);return[dx*c-dz*s,dx*s+dz*c]};
  const toA=(x,z)=>{const c=Math.cos(FL.th),s=Math.sin(FL.th);return[FL.bx+x*c+z*s,FL.bz-x*s+z*c]};
  const nearB=(x,z)=>{const q=toB(x,z);return Math.abs(q[0])<800&&q[1]>-1500&&q[1]<lv.L+1800};
  const commas=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const thrust=()=>{const e=mode=='land'?1:(P.eng?P.n1:0);return 3.3*Math.max(.3,1-.0028*P.v)*Math.max(.03,P.sp||0)*e};
  const windV=()=>{const w=lv.wind*(1+.3*Math.sin(T*.7)*(lv.storm?1.6:1));if(!FL||FL.fr==0)return[w,0];return[w*Math.cos(FL.th),w*Math.sin(FL.th)]};
  const bFrame=()=>{const b=FL.fr==1?[P.x,P.z]:toB(P.x,P.z),bh=FL.fr==1?P.hdg:P.hdg-FL.th;return{x:b[0],z:b[1],ha:Math.atan2(Math.sin(bh),Math.cos(bh))}};
  const mTarget=()=>{const ck=P.ck||{},near=!!ck.near,lp=near?[0,0,AIM]:[0,457,-9000];let p=lp;if(FL.fr==0){const q=toA(lp[0],lp[2]);p=[q[0],lp[1],q[1]]}
    const d=Math.hypot(p[0]-P.x,p[2]-P.z),b=Math.atan2(p[0]-P.x,p[2]-P.z)-P.hdg;return{p,d,brg:Math.atan2(Math.sin(b),Math.cos(b)),label:near?FL.to.toUpperCase()+' AIRPORT':'APPROACH POINT · 1,500 ft',ground:near}};
  const swapF=f=>{const tr=f==1?toB:toA,q=tr(P.x,P.z);P.x=q[0];P.z=q[1];P.hdg+=f==1?-FL.th:FL.th;if(chase){const r=tr(chase[0],chase[2]);chase=[r[0],chase[1],r[1]]}FL.fr=f;callNext=0};
  const level=n=>{const q=DIFF.p(.75,1.4,1.95),f=o=>({...o,wind:o.wind*q,turb:o.turb*q});if(n<LV.length)return f(LV[n]);const k=n-LV.length,b=LV[3+(k%2)];return f({...b,wind:b.wind*(1+.25*(k+1)),turb:Math.min(1.2,b.turb+.1*(k+1)),x:b.x*(k%2?-1:1)})};
  const hull=pts=>{pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
    for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of pts.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))};
  const spawn=()=>{lv=level(lvl);const D=3300+(lvl>1?300:0),v=88,a=10*(VS[0]/v)**2*Math.PI/180;
    P={x:lv.x,y:(D+AIM)*Math.tan(GS),z:-D,v,hdg:lv.h,pitch:a-GS,bank:0,pr:0,gam:-GS,vy:0,thr:.27,sp:.27,flap:0,fa:0,gear:false,manT:-99,manF:0,afT:0,gearT:0,tbP:0,tbR:0,inX:0,inY:0};
    if(tilt.on)tilt.cal=null;phase='fly';t=0;callNext=0;td=null;report=null;chase=null;lo=null;stalled0=false;
    FL=null;warp=1;if(mode=='full'){const d=DISTS[dsel],L=lv.L,be=(Math.random()-.5)*1.2,th=be+(Math.random()-.5)*1.0,D=d.km*1000,cx=Math.sin(be)*D,cz=L/2+Math.cos(be)*D,i=(Math.random()*NAMES.length)|0;
      FL={D,th,bx:cx-Math.sin(th)*L/2,bz:cz-Math.cos(th)*L/2,fr:0,alt:d.alt,km:d.km,bonus:d.bonus,from:NAMES[i],to:NAMES[(i+1+((Math.random()*(NAMES.length-1))|0))%NAMES.length]}}
    if(mode!='land'){Object.assign(P,{x:200,y:0,z:1250,v:0,hdg:-Math.PI/2,pitch:0,bank:0,gam:0,vy:0,thr:0,sp:0,flap:0,fa:0,gear:true,gearT:1,manF:1,eng:0,n1:0,onRW:0,grassT:0});phase='trun'}
    const s=lv.sun||lv.moon||[.3,.6,.4];SUN=norm(s);const SS=norm([s[0],Math.max(.38,norm(s)[1]),s[2]]);
    bShadows=lv.night?[]:MESH.filter(m=>m.shadow).map(m=>{const k=m.h/SS[1],pts=[[m.x0,m.z0],[m.x1,m.z0],[m.x1,m.z1],[m.x0,m.z1]];return{ap:m.ap,x:(m.x0+m.x1)/2,z:(m.z0+m.z1)/2,p:hull([...pts,...pts.map(p=>[p[0]-SS[0]*k,p[1]-SS[2]*k])]).map(p=>[p[0],.06,p[1]])}});
    msg=mode=='full'?{text:FL.from.toUpperCase()+'  →  '+FL.to.toUpperCase(),sub:(touch?'Parked at the gate · tap START ENGINE':'Parked at the gate · press E to start the engine')+' · '+FL.km+' km flight',t:5,col:'#fff'}:mode=='takeoff'?{text:'TAKE-OFF '+(lvl+1)+'  ·  '+lv.name.toUpperCase(),sub:touch?'Parked at the gate · tap START ENGINE':'Parked at the gate · press E to start the engine',t:4,col:'#fff'}:{text:'LANDING '+(lvl+1)+'  ·  '+lv.name.toUpperCase(),sub:lvl==0?'Flaps and gear are automatic. YOU set the THRUST (↑ ↓ or the slider) - steer to the runway!':lv.wind?'Crosswind '+Math.abs(Math.round(lv.wind*KT))+' kt from the '+(lv.wind>0?'left':'right'):'',t:4.5,col:'#fff'}};
  const say=(text,col='#fff',dur=1.6,sub='')=>{msg={text,sub,t:dur,col}};
  const crash=m=>{if(phase=='crash')return;phase='crash';t=0;crashMsg=m;shake=1.2;aud?.boom();buzz([220,80,320])};
  const cycleCam=()=>{camMode=(camMode+1)%CAMS.length;store.set('plane-cam',camMode);chase=null;say(CAMS[camMode],'#fff',1.2,'press C to change the view');aud?.beep(700,.05,.08)};

  // ---------- sound ----------
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.6;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ef=A.createBiquadFilter(),eg=A.createGain();ef.type='lowpass';ef.frequency.value=400;eg.gain.value=0;ef.connect(eg).connect(M);
    const o1=A.createOscillator(),o2=A.createOscillator();o1.type=o2.type='sawtooth';o1.frequency.value=70;o2.frequency.value=105;o1.connect(ef);o2.connect(ef);o1.start();o2.start();
    const wo=A.createOscillator(),wg=A.createGain();wo.frequency.value=1800;wg.gain.value=0;wo.connect(wg).connect(M);wo.start();
    const ns=A.createBufferSource(),nf=A.createBiquadFilter(),ng=A.createGain();ns.buffer=nb;ns.loop=true;nf.type='bandpass';nf.Q.value=.5;ng.gain.value=0;ns.connect(nf).connect(ng).connect(M);ns.start();
    const burst=(f,q,dur,vol,type='bandpass')=>{const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t0=A.currentTime;s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(M);s.start(t0);s.stop(t0+dur+.05)};
    const beep=(f,dur,vol,type='sine')=>{const o=A.createOscillator(),g=A.createGain(),t0=A.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(t0);o.stop(t0+dur+.02)};
    return{A,M,beep,
      update(thr,v,rain,on,inside){const t0=A.currentTime,e=on?1:0,f=55+thr*45,muf=inside?1:.75;eg.gain.setTargetAtTime(e*(.05+thr*.12)*muf,t0,.15);ef.frequency.setTargetAtTime((250+thr*900)*(inside?1:1.4),t0,.2);o1.frequency.setTargetAtTime(f,t0,.3);o2.frequency.setTargetAtTime(f*1.505,t0,.3);
        wo.frequency.setTargetAtTime(1400+thr*1700,t0,.3);wg.gain.setTargetAtTime(e*(.004+thr*.01)*(inside?1:1.8),t0,.3);ng.gain.setTargetAtTime(e*(Math.min(.2,v/90*.14)+rain*.08),t0,.3);nf.frequency.setTargetAtTime(350+v*6+rain*900,t0,.3)},
      screech:()=>{burst(2600,2,.5,.35);burst(900,1,.25,.3)},boom:()=>{burst(120,.7,2.2,1.2,'lowpass');burst(500,.6,1.2,.6)},clunk:()=>{burst(180,2,.15,.5);beep(90,.12,.3,'square')},
      thunder:()=>{setTimeout(()=>{try{burst(80,.5,3,1.3,'lowpass')}catch(e){}},600+Math.random()*900)},stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  const setMute=m=>{muted=m;store.set('mute',m);if(aud)aud.M.gain.value=m?0:.6};

  // ---------- 3D helpers ----------
  let F=540,ex,ey,ez,ch,sh,cp,sp,fog0,fog1,haze,night,C;
  const cam=(x,y,z)=>{const dx=x-ex,dy=y-ey,dz=z-ez,X=dx*ch-dz*sh,Z1=dx*sh+dz*ch;return[X,dy*cp-Z1*sp,dy*sp+Z1*cp]};
  const fogT=d=>Math.min(1,Math.max(0,(d-fog0)/(fog1-fog0)));
  const col=(c0,d,lit=1)=>rgb(mix(mul(c0,lv.light*lit),haze,fogT(d)));
  const clip=q=>{const o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ai=a[2]>1,bi=b[2]>1;if(ai)o.push(a);if(ai!=bi){const k=(1-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,1])}}return o.length>2?o:null};
  const path=cl=>{C.beginPath();cl.forEach((r,i)=>{const sx=F*r[0]/r[2],sy=-F*r[1]/r[2];i?C.lineTo(sx,sy):C.moveTo(sx,sy)});C.closePath()};
  const polyQ=(q,fill,edge)=>{if(q.every(r=>r[2]<=1))return;const cl=clip(q);if(!cl)return;path(cl);C.fillStyle=fill;C.fill();if(edge){C.strokeStyle=fill;C.lineWidth=.7;C.stroke()}};
  const poly=(pts,fill,edge)=>polyQ(pts.map(p=>cam(p[0],p[1],p[2])),fill,edge);
  const quad=(x0,z0,x1,z1,c0,lit,y=0)=>{const d=Math.hypot((x0+x1)/2-ex,(z0+z1)/2-ez)-Math.max(x1-x0,z1-z0)/2;if(d>fog1+400)return;poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col(c0,Math.max(0,d),lit))};
  const light=(x,y,z,k,sz,glow)=>{const r=cam(x,y,z),d=r[2];if(d<2)return;const lim=fog1*1.8;if(d>lim)return;const sx=F*r[0]/d,sy=-F*r[1]/d;if(sx<-700||sx>700||sy<-500||sy>500)return;
    const fa=(1-Math.min(1,Math.max(0,(d-fog0*1.6)/(lim-fog0*1.6))))*(night&&k!='red'&&d>700?Math.max(.06,(700/d)**1.5):1),rad=Math.max(.6,sz*F/d);
    if(glow){const Rg=Math.min(22,rad*(night?3.2:2.5)+(night?2:1));C.globalAlpha=fa*(night?.6:.45)*Math.min(1,glow)*Math.min(1,.25+sz*F/d*1.2);C.drawImage(GLOW[k],sx-Rg,sy-Rg,Rg*2,Rg*2)}
    C.globalAlpha=fa;C.fillStyle=CORE[k];C.beginPath();C.arc(sx,sy,rad,0,7);C.fill();C.globalAlpha=1};
  const shadeK=n=>night?.85:.6+.55*Math.max(0,n[0]*SUN[0]+n[1]*SUN[1]+n[2]*SUN[2]);
  const texFace=(f,lit,d)=>{const q=f.p.map(p=>cam(p[0],p[1],p[2]));if(q.some(r=>r[2]<4))return polyQ(q,col(f.c,d,lit));
    const s=q.map(r=>[F*r[0]/r[2],-F*r[1]/r[2]]);if(Math.hypot(s[2][0]-s[1][0],s[2][1]-s[1][1])<7)return polyQ(q,night?'#0d1017':col(mul(f.c,.8),d,lit));
    C.save();C.beginPath();s.forEach((p,i)=>i?C.lineTo(p[0],p[1]):C.moveTo(p[0],p[1]));C.closePath();C.clip();
    C.transform(s[2][0]-s[1][0],s[2][1]-s[1][1],s[0][0]-s[1][0],s[0][1]-s[1][1],s[1][0],s[1][1]);
    const tx=night&&f.tex!=TERM?TEXN:f.tex,big=f.tex==TERM;C.drawImage(tx,0,0,big?256:Math.min(256,f.w*4),big?128:Math.min(512,f.h*4),0,0,1,1);C.restore();
    C.beginPath();s.forEach((p,i)=>i?C.lineTo(p[0],p[1]):C.moveTo(p[0],p[1]));C.closePath();
    const k=night?(f.tex==TERM?.3:1):lv.light*lit;if(k<.99){C.fillStyle=`rgba(0,0,0,${1-k})`;C.fill()}const fg=fogT(d);if(fg>.01){C.fillStyle=`rgba(${haze[0]|0},${haze[1]|0},${haze[2]|0},${fg})`;C.fill()}};
  const drawMesh=m=>{for(const f of m.f){if(f.n[0]*(f.cx-ex)+f.n[1]*(f.cy-ey)+f.n[2]*(f.cz-ez)>=0)continue;const d=Math.hypot(f.cx-ex,f.cz-ez),lit=shadeK(f.n);if(f.tex&&d<(LOW?900:2800))texFace(f,lit,d);else poly(f.p,col(f.c,d,lit),1)}
    if(night&&m.night&&(((m.x0*7)|0)%3)){const d=Math.hypot((m.x0+m.x1)/2-ex,m.z0-ez);if(d<4000)light((m.x0+m.x1)/2,2,ez<m.z0?m.z0-.3:m.z1+.3,'amber',.5,.3)}};
  const drawTree=tr=>{const r=cam(tr.x,0,tr.z),d=r[2];if(d<4||d>(LOW?Math.min(fog1,1300):fog1))return;const sx=F*r[0]/d,sy=-F*r[1]/d;if(sx<-650||sx>650)return;const top=cam(tr.x,tr.h,tr.z),ty=-F*top[1]/top[2],w=tr.h*.34*F/d,hh=sy-ty;
    C.fillStyle=col([70,50,35],d);C.fillRect(sx-w*.1,sy-hh*.35,w*.2,hh*.35);const cy=ty+hh*.42,rh=Math.max(.5,Math.abs(hh)*.46);C.fillStyle=col(tr.c,d,.85);C.beginPath();C.ellipse(sx,cy,w,rh,0,0,7);C.fill();
    if(w>1.5&&!night&&!LOW){C.fillStyle=col(tr.c,d,1.25);C.beginPath();C.ellipse(sx-w*.3*Math.sign(SUN[0]||1),cy-rh*.3,w*.55,rh*.5,0,0,7);C.fill()}};
  // the 3D jet
  const rotP=(pose,p)=>{const cb=Math.cos(pose.bank),sb=Math.sin(pose.bank),cpp=Math.cos(pose.pitch),spp=Math.sin(pose.pitch),chh=Math.cos(pose.hdg),shh=Math.sin(pose.hdg);
    const x1=p[0]*cb+p[1]*sb,y1=-p[0]*sb+p[1]*cb,z1=p[2],y2=y1*cpp+z1*spp,z2=-y1*spp+z1*cpp;return[x1*chh+z2*shh,y2,-x1*shh+z2*chh]};
  const toW=(pose,p)=>{const r=rotP(pose,p);return[pose.x+r[0],pose.y+OY+r[1],pose.z+r[2]]};
  const flapPt=(p,hgt,a)=>{const dy=p[1]-hgt[1],dz=p[2]-hgt[2],c=Math.cos(a),s=Math.sin(a);return[p[0],hgt[1]+dy*c+dz*s,hgt[2]+dz*c-dy*s]};
  const facePts=(pose,f)=>{let p=f.p;if(f.part=='g'){if(pose.gearT<.06)return null;const dy=(1-pose.gearT)*2.1;p=p.map(q=>[q[0],q[1]+dy,q[2]])}else if(f.part=='f')p=p.map((q,i)=>f.h[i]?flapPt(q,f.h[i],pose.fa):q);return p.map(q=>toW(pose,q))};
  const drawJet=(pose,filter)=>{const list=[],liv=pose.liv||LIVS[0];
    for(const f of MODEL){if(filter&&!filter(f))continue;const w=facePts(pose,f);if(!w)continue;const n=rotP({...pose,x:0,y:0,z:0},f.n);
      const cx=(w[0][0]+w[2][0])/2,cy=(w[0][1]+w[2][1])/2,cz=(w[0][2]+w[2][2])/2;if(n[0]*(cx-ex)+n[1]*(cy-ey)+n[2]*(cz-ez)>0)continue;
      const q=w.map(p=>cam(p[0],p[1],p[2]));let z=0;for(const r of q)z+=r[2];z/=q.length;if(z<1.2)continue;
      const dl=Math.max(0,n[0]*SUN[0]+n[1]*SUN[1]+n[2]*SUN[2]),vx=ex-cx,vy=ey-cy,vz=ez-cz,vl=Math.hypot(vx,vy,vz)||1,hx=SUN[0]+vx/vl,hy=SUN[1]+vy/vl,hz=SUN[2]+vz/vl,hl=Math.hypot(hx,hy,hz)||1,sp=Math.max(0,(n[0]*hx+n[1]*hy+n[2]*hz)/hl)**28,rim=1-Math.abs((n[0]*vx+n[1]*vy+n[2]*vz)/vl);
      let cc=f.liv?liv:f.c;if(!night)cc=mix(cc,lv.sky?lv.sky[1]:[200,210,230],.1*Math.max(0,n[1])+.08*rim*rim);const lit=night?.55+.25*dl:.5+.55*dl+sp*(f.c==GLS_||f.c==WIN_?1.6:.75)+.08*rim;list.push({q,z:z-(f.bias||0),c:cc,lit,d:Math.hypot(cx-ex,cz-ez)})}
    list.sort((a,b)=>b.z-a.z);for(const o of list)polyQ(o.q,col(o.c,o.d,night?o.lit*2.6:o.lit),1)};
  let shC=null;
  const jetShadow=pose=>{if(night||pose.y>400)return;const a=.34*(1-pose.y/400)*lv.light;if(a<.02)return;if(LOW){const S=norm([SUN[0],Math.max(.38,SUN[1]),SUN[2]]);C.fillStyle=`rgba(0,0,0,${a*.8})`;C.beginPath();for(const f of MODEL){if(f.part=='g'||f.n[1]<.5||f.bias)continue;const w=facePts(pose,f);if(!w)continue;const q=w.map(p=>{const k=p[1]/S[1];return cam(p[0]-S[0]*k,.05,p[2]-S[2]*k)});if(q.some(r=>r[2]<=1))continue;q.forEach((r,i)=>{const x=F*r[0]/r[2],y=-F*r[1]/r[2];i?C.lineTo(x,y):C.moveTo(x,y)});C.closePath()}C.fill('nonzero');return}const cv=C.canvas,hw=Math.ceil(cv.width/2),hh=Math.ceil(cv.height/2);if(!shC||shC.width!=hw||shC.height!=hh){shC=document.createElement('canvas');shC.width=hw;shC.height=hh}
    const sc=shC.getContext('2d');sc.setTransform(1,0,0,1,0,0);sc.clearRect(0,0,hw,hh);const m=C.getTransform();sc.setTransform(m.a/2,m.b/2,m.c/2,m.d/2,m.e/2,m.f/2);const S=norm([SUN[0],Math.max(.38,SUN[1]),SUN[2]]),keep=C;C=sc;C.fillStyle='#000';
    for(const f of MODEL){if(f.part=='g'||f.n[1]<.2)continue;const w=facePts(pose,f);if(!w)continue;const q=w.map(p=>{const k=p[1]/S[1];return cam(p[0]-S[0]*k,.05,p[2]-S[2]*k)});if(q.every(r=>r[2]<=1))continue;const cl=clip(q);if(!cl)continue;path(cl);C.fill()}
    C=keep;C.save();C.setTransform(1,0,0,1,0,0);C.globalAlpha=a;C.drawImage(shC,0,0,cv.width,cv.height);C.restore()};
  const jetLights=(pose)=>{const blink=(T*1.1)%1,strobe=(T*1.3)%1<.06||((T*1.3)%1>.14&&(T*1.3)%1<.2);const L=(p,k,s,g)=>{const w=toW(pose,p);light(w[0],w[1],w[2],k,s,g)};
    L([-17.2,.75,-6.6],'red',.25,1.2);L([17.2,.75,-6.6],'green',.25,1.2);L([0,1.6,-18.8],'white',.2,1);if(blink<.12){L([0,2.4,-2],'red',.3,1.6);L([0,-2.15,-2],'red',.3,1.6)}
    if(strobe){L([-17.2,.8,-6.9],'white',.35,2);L([17.2,.8,-6.9],'white',.35,2)}if(pose.gearT>.5){L([-3.2,-.6,4.3],'white',.35,2);L([3.2,-.6,4.3],'white',.35,2)}};

  // ---------- touchdown / scoring ----------
  const touchdown=()=>{const sink=-P.vy;P.y=0;if(FL&&!(Math.abs(P.x)<300&&P.z>-1500&&P.z<lv.L+300))return crash('You flew into the ground!');
    if(P.gearT<1)return crash('Belly landing! The landing gear was up');
    if(!(Math.abs(P.x)<WD/2+6&&P.z>-60&&P.z<lv.L)){if(Math.abs(P.x)<WD/2+40&&P.z>-260&&P.z<lv.L&&sink<3.5){P.y=.6;P.vy=0;P.gam=Math.max(P.gam,.02);say('TOO EARLY - KEEP FLYING','#ffc857',1.6,'Aim for the white runway');return}return crash(P.z<0?'You landed short of the runway':'You missed the runway')}
    if(sink>DIFF.p(5.4,4.4,3.5))return crash('Too hard! You hit the runway too fast');
    if(Math.abs(P.bank)>DIFF.p(.36,.28,.22))return crash('A wing hit the ground');
    if(P.pitch<-.2)return crash('The nose wheel hit first');P.bank*=.3;
    td={sink,x:P.x,z:P.z};phase='roll';t=0;shake=.15+sink*.07;aud?.screech();buzz(sink>3.3?[90,40,90]:sink>2.2?60:30);
    say(sink<1.2?'BUTTER!':sink<2.2?'NICE TOUCHDOWN':sink<3.3?'FIRM TOUCHDOWN':sink<4.6?'HARD TOUCHDOWN':'HARD TOUCHDOWN',sink<2.2?'#6cff9a':sink<3.3?'#ffc857':'#ff6b5b',2.5,'Power goes to idle. The brakes come on by themselves')};
  const finish=()=>{api.ev?.('land',td.sink);const s=td.sink,r=s<1.2?['Butter landing',120]:s<2.2?['Smooth landing',70]:s<3.3?['Firm landing',30]:s<4.6?['Hard landing',0]:['Very hard landing',-30],
      cl=Math.max(0,Math.round(60-Math.abs(td.x)*6)),tz=td.z>=150&&td.z<=900?50:0,lb=25*lvl,tot=100+r[1]+cl+tz+lb;
    if(FL){const at=FL.fr==1,lb2=25*lvl,t2=(at?150:20)+r[1]+cl+tz+(at?FL.bonus:0)+lb2;api.ev?.('full');
      report={title:at?'ARRIVED!':'LANDED',lines:[[at?'Flew '+FL.km+' km to '+FL.to:'Landed back at '+FL.from,at?150:20],[r[0]+' ('+Math.round(s*196.85)+' ft/min)',r[1]],['On the centre line ('+Math.abs(td.x).toFixed(1)+' m off)',cl],[tz?'Landed in the touchdown zone':(td.z<150?'Touched down too early':'Touched down too late'),tz],[at?'Distance bonus':'No distance bonus',at?FL.bonus:0],['Level bonus',lb2]],tot:t2};api.add(t2);phase='report';t=0;msg=null;aud?.beep(660,.15,.15);setTimeout(()=>aud?.beep(990,.25,.15),150);return}
    report={lines:[['Safe landing',100],[r[0]+' ('+Math.round(s*196.85)+' ft/min)',r[1]],['On the centre line ('+Math.abs(td.x).toFixed(1)+' m off)',cl],[tz?'Landed in the touchdown zone':(td.z<150?'Touched down too early':'Touched down too late'),tz],['Level bonus',lb]],tot};
    api.add(tot);phase='report';t=0;msg=null;aud?.beep(660,.15,.15);setTimeout(()=>aud?.beep(990,.25,.15),150)};
  const next=()=>{lvl++;spawn()};
  const VR=VS[1]*1.12,TGT=1500/FT;
  const PAVE=()=>[[-WD/2-3,-30,WD/2+3,lv.L+30],[108,50,134,lv.L-50],[20,58,134,84],[20,518,134,542],[20,lv.L-122,134,lv.L-98],[130,818,254,1322]];
  const isPaved=(x,z)=>PAVE().some(([x0,z0,x1,z1])=>x>=x0-4&&x<=x1+4&&z>=z0-4&&z<=z1+4);
  const toDone=()=>{api.ev?.('takeoff');const cl=Math.max(0,Math.round(60-Math.abs(lo.x)*6)),rem=Math.max(0,Math.round(Math.min(80,(lv.L-lo.z)/12))),ns=stalled0?0:50,lb=25*lvl,tot=100+cl+rem+ns+lb+(P.gear?0:40);
    const gb=P.gear?0:40;report={title:'AIRBORNE!',lines:[['Taxied to the runway and took off',100],[P.gear?'Landing gear left down':'Landing gear raised',gb],['On the centre line at lift-off ('+Math.abs(lo.x).toFixed(1)+' m off)',cl],['Runway left at lift-off ('+Math.max(0,Math.round(lv.L-lo.z))+' m)',rem],[stalled0?'Stall warning during the climb':'Smooth climb, no stall',ns],['Level bonus',lb]],tot};
    api.add(tot);phase='report';t=0;msg=null;aud?.beep(660,.15,.15);setTimeout(()=>aud?.beep(990,.25,.15),150)};

  // ---------- instruments ----------
  const togEng=()=>{if(P.v>3)return;P.eng=!P.eng;aud?.beep(P.eng?440:300,.15,.12,'triangle');say(P.eng?'ENGINE STARTING':'ENGINE OFF','#6cff9a',1.6,P.eng?(touch?'Wait for it to spin up, then tap + for a little power':'Wait for it to spin up, then press ↑ for a little power'):'')};
  const BTN=[{id:'up',x:-999,y:-999,w:0,h:0},{id:'down',x:-999,y:-999,w:0,h:0},{id:'gear',x:410,y:PY+4,w:56,h:80},{id:'flaps',x:430,y:404,w:58,h:46},{id:'brake',x:310,y:404,w:62,h:46},{id:'cam',x:682,y:12,w:106,h:34},{id:'eng',x:682,y:52,w:106,h:34},{id:'tilt',x:570,y:12,w:106,h:34}];
  const pfd=(c,x0=40,y0=PY+8,w=130,h=78)=>{c.save();c.beginPath();c.roundRect(x0,y0,w,h,6);c.clip();
    const k=3.2,cx=x0+w/2,cy=y0+h/2;c.save();c.translate(cx,cy);c.rotate(-P.bank);const off=P.pitch*180/Math.PI*k;
    let g=c.createLinearGradient(0,off-120,0,off);g.addColorStop(0,'#1d5cb8');g.addColorStop(1,'#4a92ea');c.fillStyle=g;c.fillRect(-200,off-300,400,300);g=c.createLinearGradient(0,off,0,off+120);g.addColorStop(0,'#9a6633');g.addColorStop(1,'#5e3c1c');c.fillStyle=g;c.fillRect(-200,off,400,300);c.fillStyle='#fff';c.fillRect(-200,off-1,400,2);
    c.font='9px Outfit,sans-serif';c.textAlign='center';for(let dg=-20;dg<=20;dg+=5){if(!dg)continue;const y=off-dg*k,l=dg%10?10:22;c.fillRect(-l,y-.5,l*2,1);if(!(dg%10)){c.fillText(Math.abs(dg),-l-9,y+3);c.fillText(Math.abs(dg),l+9,y+3)}}
    c.restore();c.strokeStyle='#ffd21f';c.lineWidth=3;c.beginPath();c.moveTo(cx-44,cy);c.lineTo(cx-16,cy);c.lineTo(cx-16,cy+6);c.moveTo(cx+44,cy);c.lineTo(cx+16,cy);c.lineTo(cx+16,cy+6);c.stroke();c.fillStyle='#ffd21f';c.fillRect(cx-2,cy-2,4,4);
    const kt=P.v*KT,vs=VS[P.flap]*KT,lo=vs*1.2,hi=vs*1.45,low=kt<vs*1.05;
    c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x0,y0,40,h);c.fillRect(x0+w-46,y0,46,h);
    const sy=v=>cy-(v-kt)*1.4;c.fillStyle='#ff3b30';c.fillRect(x0+36,sy(vs),4,h);c.fillStyle='#2ad48a';c.fillRect(x0+36,sy(hi),4,sy(lo)-sy(hi));
    c.font='11px Outfit,sans-serif';c.fillStyle='#ddd';c.textAlign='right';for(let v=Math.floor((kt-40)/10)*10;v<kt+40;v+=10){const y=sy(v);if(y>y0+8&&y<y0+h)c.fillText(v,x0+32,y+4)}
    c.fillStyle='#000';c.fillRect(x0,cy-10,40,20);c.strokeStyle=low?'#ff3b30':'#fff';c.lineWidth=1.5;c.strokeRect(x0+.5,cy-10,39,20);c.fillStyle=low?'#ff3b30':'#fff';c.font='bold 13px Outfit,sans-serif';c.fillText(Math.round(kt),x0+36,cy+5);
    const ft=P.y*FT,ay=a=>cy-(a-ft)*.25;c.font='10px Outfit,sans-serif';c.fillStyle='#ddd';for(let a=Math.floor((ft-250)/100)*100;a<ft+250;a+=100){const y=ay(a);if(a>=0&&y>y0+8&&y<y0+h)c.fillText(a,x0+w-4,y+4)}
    c.fillStyle='#000';c.fillRect(x0+w-46,cy-10,46,20);c.strokeStyle='#fff';c.strokeRect(x0+w-45.5,cy-10,45,20);c.fillStyle='#fff';c.font='bold 13px Outfit,sans-serif';c.fillText(Math.round(ft),x0+w-4,cy+5);
    const vsi=Math.round(P.vy*196.85/10)*10;c.font='10px Outfit,sans-serif';c.fillStyle=vsi<-1000?'#ff6b5b':'#6cff9a';c.textAlign='center';c.fillText('VS '+vsi,cx,y0+h-6);c.restore()};
  const nd=(c)=>{const x0=176,y0=PY+8,w=152,h=78;c.save();c.beginPath();c.roundRect(x0,y0,w,h,6);c.clip();c.fillStyle='#03060b';c.fillRect(x0,y0,w,h);
    const cx=x0+w/2,cy=y0+h-16,dist=Math.max(0,AIM-P.z),rng=clamp(Math.hypot(P.x,dist)+lv.L*.7,1800,16000),sc=(h-26)/rng,sh=Math.sin(P.hdg),ch=Math.cos(P.hdg),M=(wx,wz)=>{const dx=wx-P.x,dz=wz-P.z;return[cx+(dx*ch-dz*sh)*sc,cy-(dx*sh+dz*ch)*sc]};
    // range arcs + compass rose
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;for(const r of [.5,1]){c.beginPath();c.arc(cx,cy,(h-26)*r,Math.PI*1.05,Math.PI*1.95);c.stroke()}
    c.fillStyle='#fff';c.font='8px Arial';c.textAlign='center';const hd=P.hdg*180/Math.PI;for(let a=-60;a<=60;a+=5){const dg=Math.round(hd/5)*5+a,ang=(dg-hd)*Math.PI/180;if(Math.abs(ang)>.95)continue;const R1=h-26,x=cx+Math.sin(ang)*R1,y=cy-Math.cos(ang)*R1,l=dg%10?3:6;c.beginPath();c.moveTo(x,y);c.lineTo(cx+Math.sin(ang)*(R1-l),cy-Math.cos(ang)*(R1-l));c.stroke();if(!(dg%30)){const n=((dg%360)+360)%360/10;c.fillText(n,cx+Math.sin(ang)*(R1-12),cy-Math.cos(ang)*(R1-12)+3)}}
    c.fillStyle='#ffd21f';c.fillRect(cx-1,y0+4,2,7);if(hdgBug!=null){const ang=(hdgBug-hd)*Math.PI/180;if(Math.abs(ang)<.95){const R1=h-26;c.fillStyle='#5ad4ff';c.save();c.translate(cx+Math.sin(ang)*R1,cy-Math.cos(ang)*R1);c.rotate(ang);c.fillRect(-4,-2,8,4);c.restore()}}
    // city blocks + runway + extended centre line
    c.fillStyle='rgba(90,140,255,.22)';for(let qi=0;qi<REDL.length;qi+=6){const q=REDL[qi],[x,y]=M(q[0],q[2]);if(x>x0&&x<x0+w&&y>y0&&y<y0+h)c.fillRect(x-1,y-1,2,2)}
    c.strokeStyle='#ff5ef0';c.setLineDash([4,3]);c.beginPath();let p=M(0,-9000);c.moveTo(p[0],p[1]);p=M(0,0);c.lineTo(p[0],p[1]);c.stroke();c.setLineDash([]);
    {const a=M(0,0),b=M(0,lv.L);c.lineCap='butt';c.strokeStyle='#2ad48a';c.lineWidth=Math.max(5,WD*sc)+2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.strokeStyle='#e8e8ee';c.lineWidth=Math.max(4,WD*sc);c.stroke();c.fillStyle='#2ad48a';c.font='bold 7px Arial';c.textAlign='center';c.fillText('RWY',b[0],b[1]-5)}
    {const q=M(0,AIM);c.fillStyle='#2ad48a';c.beginPath();c.arc(q[0],q[1],2.5,0,7);c.fill()}
    if(FL&&phase!='trun'){const tg=mTarget();c.save();c.translate(cx,cy);c.rotate(tg.brg);c.strokeStyle='#ff5ef0';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-(h-30));c.stroke();c.restore()}
    // our plane
    c.fillStyle='#ffd21f';c.beginPath();c.moveTo(cx,cy-8);c.lineTo(cx+7,cy+3);c.lineTo(cx+1.5,cy+1);c.lineTo(cx+1.5,cy+6);c.lineTo(cx-1.5,cy+6);c.lineTo(cx-1.5,cy+1);c.lineTo(cx-7,cy+3);c.closePath();c.fill();
    // localiser + glide slope diamonds
    const loc=Math.atan2(P.x,lv.L+300-P.z)*180/Math.PI,gsd=P.z<AIM?Math.atan2(P.y+3,AIM-P.z)*180/Math.PI-3:0;
    if(!FL||(P.ck||{}).near||FL.fr==1){const gx=x0+w-7,gy=y0+h/2,gh=56;c.strokeStyle='#aaa';c.lineWidth=1;c.beginPath();c.moveTo(gx,gy-gh/2);c.lineTo(gx,gy+gh/2);c.stroke();c.fillStyle='#ff5ef0';const gp=gy+clamp(gsd/.7,-1,1)*gh/2;c.beginPath();c.moveTo(gx,gp-5);c.lineTo(gx+4,gp);c.lineTo(gx,gp+5);c.lineTo(gx-4,gp);c.fill();
      const lx=cx,ly=y0+h-4,lw=70;c.beginPath();c.moveTo(lx-lw/2,ly);c.lineTo(lx+lw/2,ly);c.stroke();const dp=lx+clamp(-loc/2.5,-1,1)*lw/2;c.beginPath();c.moveTo(dp,ly-4);c.lineTo(dp+4,ly);c.lineTo(dp,ly+4);c.lineTo(dp-4,ly);c.fill()}
    // data
    c.textAlign='left';c.font='bold 8px Arial';c.fillStyle='#2ad48a';c.fillText('GS '+Math.round(P.v*KT),x0+4,y0+10);const wk=Math.round(Math.abs(lv.wind)*KT);c.fillStyle='#ddd';c.fillText(wk?wk+'kt '+(lv.wind>0?'→':'←'):'CALM',x0+4,y0+20);
    c.textAlign='right';c.fillStyle='#ff5ef0';c.fillText(FL&&phase!='trun'?FL.to.toUpperCase().slice(0,8):'RWY',x0+w-4,y0+10);c.fillStyle='#fff';c.fillText(FL&&phase!='trun'?(mTarget().d/1000).toFixed(1)+' km':phase=='trun'?(P.onRW?'ON RWY':'TAXI'):(dist/1000).toFixed(1)+' km',x0+w-4,y0+20);
    c.fillStyle='#7fb2ff';c.textAlign='left';c.fillText((rng/1000).toFixed(0)+' km',x0+4,y0+h-4);c.restore()};
  // ---------- real flight-deck controls ----------
  const SW=[{id:'land',t:'LAND LT',x:268,on:1},{id:'dome',t:'DOME',x:318,on:0},{id:'belt',t:'BELTS',x:368,on:1},{id:'wiper',t:'WIPER',x:418,on:0},{id:'strobe',t:'STROBE',x:468,on:1}];let hdgBug=null,wipT=0,drag=null;
  const swAt=(x,y)=>camMode==0&&y>=72&&y<=90?SW.find(w=>x>=w.x&&x<=w.x+44):null;
  const pedestal=c=>{const brk=btn=='brake'||keys.KeyB||keys.Space;c.textAlign='center';
    // EICAS (engine screen)
    {const x0=472,y0=PY+8,w=152,h=78;c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();c.fillStyle='#03060b';c.fillRect(x0,y0,w,h);c.font='bold 7px Arial';
      for(const ex of [x0+22,x0+62]){const n1=P.eng!==false?(22+76*P.thr)*(P.n1??1):0,a0=Math.PI*.75,a1=a0+Math.PI*1.25*n1/100;c.strokeStyle='#3a3a3a';c.lineWidth=3;c.beginPath();c.arc(ex,y0+24,14,a0,a0+Math.PI*1.25);c.stroke();c.strokeStyle=n1>95?'#ffb43a':'#2ad48a';c.beginPath();c.arc(ex,y0+24,14,a0,a1);c.stroke();
        c.fillStyle='#fff';c.fillText(n1.toFixed(1),ex,y0+27);c.fillStyle='#7fb2ff';c.fillText('N1',ex,y0+46);const egt=n1*6.5;c.fillStyle='#222';c.fillRect(ex-12,y0+52,24,4);c.fillStyle=egt>600?'#ffb43a':'#2ad48a';c.fillRect(ex-12,y0+52,24*egt/700,4);c.fillStyle='#888';c.fillText('EGT',ex,y0+64)}
      c.textAlign='left';c.fillStyle='#ddd';c.fillText('GEAR',x0+88,y0+11);for(let k=0;k<3;k++){const ok=P.gear&&P.gearT>=1,tr=P.gearT>0&&P.gearT<1;c.fillStyle=ok?'#1d5c32':tr?'#6a1d22':'#222';c.fillRect(x0+88+k*20,y0+15,17,10);c.fillStyle=ok?'#6cff9a':tr?'#ff6b7a':'#666';c.textAlign='center';c.fillText(ok?'DN':tr?'··':'UP',x0+96.5+k*20,y0+23)}
      c.textAlign='left';c.fillStyle='#ddd';c.fillText('FLAPS '+P.flap,x0+88,y0+38);c.fillStyle='#222';c.fillRect(x0+88,y0+41,56,5);c.fillStyle='#2ad48a';c.fillRect(x0+88,y0+41,56*P.flap/3,5);
      c.fillStyle='#ddd';c.fillText('BRAKE',x0+88,y0+57);c.fillStyle=brk?'#ffb43a':'#666';c.fillText(brk?'ON':'OFF',x0+120,y0+57);c.fillStyle='#2ad48a';c.fillText('FUEL 8.2t',x0+88,y0+70);c.restore()}
    pfd(c,630,PY+8,130,78);
    // standby instrument + clock (centre strip)
    {const cx=362,cy=PY+28;c.save();c.beginPath();c.rect(342,PY+10,40,36);c.clip();c.translate(cx,cy);c.rotate(-P.bank);const o=P.pitch*60;c.fillStyle='#3b7fd8';c.fillRect(-40,o-60,80,60);c.fillStyle='#7a4f28';c.fillRect(-40,o,80,60);c.fillStyle='#fff';c.fillRect(-40,o-.5,80,1);c.restore();c.fillStyle='#ffd21f';c.fillRect(cx-9,cy-1,6,2);c.fillRect(cx+3,cy-1,6,2);
      const tm=new Date(),ha=(tm.getHours()%12+tm.getMinutes()/60)/12*Math.PI*2,ma=tm.getMinutes()/60*Math.PI*2;c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(362,PY+70);c.lineTo(362+Math.sin(ha)*6,PY+70-Math.cos(ha)*6);c.moveTo(362,PY+70);c.lineTo(362+Math.sin(ma)*10,PY+70-Math.cos(ma)*10);c.stroke()}
    // landing gear lever (wheel knob) in the centre strip, with 3 lights
    {const x=438,up=!P.gear,pr=btn=='gear',top=PY+16,bot=PY+84,ky=up?top:bot;c.fillStyle='#202328';c.beginPath();c.roundRect(424,PY+8,28,92,5);c.fill();c.fillStyle='#000';c.fillRect(x-2,top,4,bot-top);
      c.fillStyle='#9aa0a8';c.font='bold 5px Arial';c.fillText('UP',x+10,top+2);c.fillText('DN',x+10,bot+2);c.fillText('GEAR',x,PY+101);
      for(let k=0;k<3;k++){const ok=P.gear&&P.gearT>=1,tr=P.gearT>0&&P.gearT<1;c.fillStyle=ok?'#3cff7a':tr?'#ff3b3b':'#2a2d33';c.beginPath();c.arc(398+k*7,PY+16,2.4,0,7);c.fill()}
      c.fillStyle='#c8ccd2';c.fillRect(x-1.5,Math.min(ky,PY+50),3,Math.abs(ky-(PY+50)));const kg=c.createRadialGradient(x-3,ky-3,1,x,ky,9);kg.addColorStop(0,'#fff');kg.addColorStop(1,pr?'#ff6b78':'#b9bdc4');c.fillStyle=kg;c.beginPath();c.arc(x,ky,8,0,7);c.fill();c.fillStyle='#5a5e66';for(let k=0;k<6;k++){c.beginPath();c.arc(x+Math.cos(k)*4.5,ky+Math.sin(k)*4.5,1.2,0,7);c.fill()}c.beginPath();c.arc(x,ky,2.5,0,7);c.fill()}
    // pedestal: brake handle, thrust levers (set by the player), flap lever
    {const y0=406;c.fillStyle='#0b0c0f';c.fillRect(384,y0+3,6,30);c.fillRect(410,y0+3,6,30);const ty=y0+30-26*clamp(P.thr,0,1);
      for(const lx of [387,413]){c.fillStyle='#1b1d22';c.fillRect(lx-2,ty,4,y0+34-ty);const tg=c.createLinearGradient(lx-10,0,lx+10,0);tg.addColorStop(0,'#e4e6ea');tg.addColorStop(1,'#8a8f98');c.fillStyle=tg;c.beginPath();c.roundRect(lx-10,ty-6,20,11,3);c.fill();c.fillStyle='#3a3e46';c.fillRect(lx-7,ty-2,14,2)}
      c.fillStyle='#9aa0a8';c.font='bold 5px Arial';c.fillText('TOGA',372,y0+6);c.fillText('CL',374,y0+14);c.fillText('IDLE',372,y0+32);c.fillText('THRUST',400,y0+40);
      c.fillStyle='#0b0c0f';c.fillRect(456,y0+3,5,30);for(let k=0;k<4;k++){c.fillStyle='#9aa0a8';c.fillRect(463,y0+4+k*9,4,1);c.fillText(k,471,y0+6+k*9)}
      {const fy=y0+4+P.flap*9,pr=btn=='flaps'||drag=='flaps';c.fillStyle=pr?'#ff6b78':'#f0f0f2';c.beginPath();c.roundRect(446,fy-4,24,9,3);c.fill();c.fillStyle='#5a5e66';c.fillRect(450,fy-.5,16,1);c.fillStyle='#9aa0a8';c.fillText('FLAPS (drag)',458,y0+40)}
      {const pull=brk?7:0;c.fillStyle='#0b0c0f';c.fillRect(338,y0+4,6,22);c.fillStyle='#c8ccd2';c.fillRect(339.5,y0+4,3,10+pull);c.fillStyle=brk?'#ff3b4e':'#c42234';c.beginPath();c.roundRect(322,y0+12+pull,38,12,4);c.fill();c.fillStyle='#fff';c.font='bold 6px Arial';c.fillText('BRAKE',341,y0+20+pull);c.fillStyle=brk?'#ffb43a':'#3a3d44';c.beginPath();c.arc(356,y0+6,2.5,0,7);c.fill()}}
    c.textAlign='left'};
  // overhead switches you can flip, heading knob you can turn
  const cockpitLive=c=>{c.font='bold 6px Arial';c.textAlign='center';for(const w of SW){c.fillStyle='#14161b';c.beginPath();c.roundRect(w.x,72,44,18,3);c.fill();c.fillStyle=w.on?'#ffe08a':'#3a3d44';c.fillRect(w.x+4,74,36,6);c.fillStyle=w.on?'#14161b':'#9aa0a8';c.fillText(w.on?'ON':'OFF',w.x+22,79.5);c.fillStyle='#fff';c.font='bold 7px Arial';c.fillText(w.t,w.x+22,88);c.font='bold 6px Arial'}
    tag(c,370,PY-7,'HDG KNOB · drag','#5ad4ff');
    {const a=((hdgBug??0)*Math.PI/180);c.strokeStyle='#5ad4ff';c.lineWidth=2;c.beginPath();c.moveTo(370,PY-24);c.lineTo(370+Math.sin(a)*5,PY-24-Math.cos(a)*5);c.stroke()}
    if(hdgBug!=null){c.fillStyle='#5ad4ff';c.font='bold 7px Arial';c.fillText('BUG '+String(Math.round(hdgBug)).padStart(3,'0'),340,PY-56)}
    if(SW[3].on){wipT+=1/60;for(const sx of [W*.3,W*.7]){const a=Math.sin(wipT*4)*.9;c.strokeStyle='#15171b';c.lineWidth=3;c.beginPath();c.moveTo(sx,PY-60);c.lineTo(sx+Math.sin(a)*150,PY-60-Math.cos(a)*150);c.stroke()}}
    if(SW[1].on){c.fillStyle=night?'rgba(255,220,160,.12)':'rgba(255,240,200,.05)';c.fillRect(0,0,W,H)}
    if(SW[2].on){c.fillStyle='#ffe08a';c.font='bold 7px Arial';c.fillText('🔔 SEAT BELTS',W/2,100)}c.textAlign='left'};
  // big clear labels on the controls you use
  const tag=(c,x,y,t,col)=>{c.font='800 8px Outfit,sans-serif';const w=c.measureText(t).width+10;c.fillStyle='rgba(0,0,0,.75)';c.beginPath();c.roundRect(x-w/2,y-6,w,12,6);c.fill();c.strokeStyle=col;c.lineWidth=1.2;c.stroke();c.fillStyle='#fff';c.textAlign='center';c.fillText(t,x,y+3)};

  // ---------- clean cockpit: see outside, only the controls you need ----------
  const CB={thr:{x:30,y:H-80,w:54,h:72},flp:{x:442,y:H-80,w:62,h:72},gear:{x:512,y:H-80,w:66,h:72},brk:{x:586,y:H-80,w:80,h:72}};
  const TAU=Math.PI*2,inR=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
  const TS={x:W-54,y:100,w:44,h:200};
  const thrSlider=c=>{const r=TS,ty=r.y+r.h-16-(r.h-32)*P.thr;c.fillStyle='rgba(8,8,12,.62)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle=drag=='thr'?'#ffb347':'rgba(255,255,255,.3)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#0a0b0e';c.beginPath();c.roundRect(r.x+r.w/2-4,r.y+16,8,r.h-32,4);c.fill();c.fillStyle=P.thr>.9?'#ffb347':'#2ad48a';c.beginPath();c.roundRect(r.x+r.w/2-4,ty,8,r.y+r.h-16-ty,4);c.fill();
    c.fillStyle='#e8e8ee';c.beginPath();c.roundRect(r.x+5,ty-7,r.w-10,14,5);c.fill();c.fillStyle='#333';c.fillRect(r.x+9,ty-1,r.w-18,2);
    c.textAlign='center';c.fillStyle='#fff';c.font='bold 9px "Russo One",sans-serif';c.fillText('THRUST',r.x+r.w/2,r.y+11);c.font='bold 12px "Russo One",sans-serif';c.fillStyle=P.thr>.9?'#ffb347':'#6cff9a';c.fillText(Math.round(P.thr*100)+'%',r.x+r.w/2,r.y+r.h+14);c.textAlign='left'};
  const cleanCock=c=>{const nt=night;
    // window frame: thin pillars and top bar
    c.fillStyle=nt?'#0c0e13':'#2a2e36';c.beginPath();c.moveTo(0,0);c.lineTo(70,0);c.lineTo(0,150);c.fill();c.beginPath();c.moveTo(W,0);c.lineTo(W-70,0);c.lineTo(W,150);c.fill();c.fillRect(0,0,W,10);
    c.fillStyle=nt?'#14171e':'#3a3f49';c.beginPath();c.moveTo(W/2-6,0);c.lineTo(W/2+6,0);c.lineTo(W/2+3,40);c.lineTo(W/2-3,40);c.fill();
    // slim glareshield strip
    const g=c.createLinearGradient(0,H-92,0,H);g.addColorStop(0,nt?'#16181e':'#2c3038');g.addColorStop(1,nt?'#08090c':'#16181d');c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.lineTo(0,H-84);c.quadraticCurveTo(W/2,H-104,W,H-84);c.lineTo(W,H);c.fill();
    c.fillStyle='rgba(225,29,46,.8)';c.fillRect(0,H-88,W,2);
    c.textAlign='center';
    // THRUST lever
    {const r=CB.thr,ty=r.y+r.h-14-(r.h-24)*P.thr;c.fillStyle='#0a0b0e';c.beginPath();c.roundRect(r.x+r.w/2-5,r.y+8,10,r.h-16,5);c.fill();
      for(let k=0;k<=4;k++){c.fillStyle='#555';c.fillRect(r.x+r.w/2-14,r.y+10+k*(r.h-24)/4,6,2)}
      c.fillStyle=drag=='thr'?'#ffb347':'#e8e8ee';c.beginPath();c.roundRect(r.x+4,ty-6,r.w-8,14,5);c.fill();c.fillStyle='#222';c.fillRect(r.x+8,ty,r.w-16,2);
      c.fillStyle='#fff';c.font='bold 11px "Russo One",sans-serif';c.fillText('THRUST',r.x+r.w/2+60,r.y+20);c.font='bold 20px "Russo One",sans-serif';c.fillStyle=P.thr>.9?'#ffb347':'#6cff9a';c.fillText(Math.round(P.thr*100)+'%',r.x+r.w/2+60,r.y+44);
      c.font='9px Outfit,sans-serif';c.fillStyle='#aab';c.fillText(touch?'drag lever':'↑ / ↓',r.x+r.w/2+60,r.y+60)}
    // speed / height / climb
    {const kt=Math.round(P.v*KT),ft=Math.round(P.y*FT),vs=Math.round(P.vy*196.85/50)*50;const box=(x,l,v,col)=>{c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(x,H-74,92,56,10);c.fill();c.fillStyle='#9aa3b5';c.font='bold 10px Outfit,sans-serif';c.fillText(l,x+46,H-58);c.fillStyle=col;c.font='bold 19px "Russo One",sans-serif';c.fillText(v,x+46,H-32)};
      box(146,'SPEED kt',kt,'#6cff9a');box(244,'HEIGHT ft',ft.toLocaleString(),'#fff');}
    {const vs=Math.round(P.vy*196.85/50)*50;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(342,H-74,92,56,10);c.fill();c.fillStyle='#9aa3b5';c.font='bold 10px Outfit,sans-serif';c.fillText('CLIMB ft/min',388,H-58);c.fillStyle=vs<-900?'#ff6b5b':vs<0?'#ffd34a':'#5ad4ff';c.font='bold 19px "Russo One",sans-serif';c.fillText((vs>0?'+':'')+vs,388,H-32)}
    // FLAPS lever
    {const r=CB.flp;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,10);c.fill();c.fillStyle='#0a0b0e';c.fillRect(r.x+14,r.y+12,6,r.h-24);
      for(let k=0;k<4;k++){const yy=r.y+14+k*(r.h-38)/3;c.fillStyle=k==P.flap?'#ffd34a':'#666';c.font='bold 9px Outfit,sans-serif';c.fillText(k,r.x+34,yy+3)}
      const fy=r.y+14+P.flap*(r.h-38)/3;c.fillStyle='#e8e8ee';c.fillRect(r.x+6,fy-5,22,10);c.fillStyle='#fff';c.font='bold 10px "Russo One",sans-serif';c.fillText('FLAPS',r.x+r.w/2+10,r.y+r.h-4);c.textAlign='center'}
    // GEAR lever
    {const r=CB.gear,dn=P.gear!==false&&P.gear;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,10);c.fill();
      const ky=dn?r.y+r.h-26:r.y+16;c.strokeStyle='#bbb';c.lineWidth=4;c.beginPath();c.moveTo(r.x+20,r.y+r.h/2);c.lineTo(r.x+20,ky);c.stroke();c.fillStyle='#ddd';c.beginPath();c.arc(r.x+20,ky,8,0,TAU);c.fill();c.fillStyle='#888';c.beginPath();c.arc(r.x+20,ky,3,0,TAU);c.fill();
      for(let k=0;k<3;k++){c.fillStyle=dn?'#2ad46a':(T*2%1<.5&&P.gearT>0?'#ff5a3a':'#333');c.fillRect(r.x+38,r.y+12+k*14,18,9)}
      c.fillStyle='#fff';c.font='bold 10px "Russo One",sans-serif';c.fillText(dn?'GEAR DN':'GEAR UP',r.x+r.w/2,r.y+r.h-4)}
    // BRAKE
    {const r=CB.brk,on=btn=='brake'||keys.KeyB||keys.Space;c.fillStyle=on?'#e11d2e':'rgba(120,20,28,.75)';c.beginPath();c.roundRect(r.x,r.y,r.w,r.h,12);c.fill();c.strokeStyle='#ff6b7a';c.lineWidth=1.5;c.stroke();
      c.fillStyle='#fff';c.font='bold 15px "Russo One",sans-serif';c.fillText('BRAKE',r.x+r.w/2,r.y+34);c.font='9px Outfit,sans-serif';c.fillText(touch?'hold':'hold B',r.x+r.w/2,r.y+52)}
    // heading
    {c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(674,H-74,112,56,10);c.fill();c.fillStyle='#9aa3b5';c.font='bold 10px Outfit,sans-serif';c.fillText('HEADING',730,H-58);c.fillStyle='#fff';c.font='bold 19px "Russo One",sans-serif';c.fillText(String(Math.round(((P.hdg*180/Math.PI)%360+360)%360)).padStart(3,'0')+'°',729,H-32)}
    c.textAlign='left'};
  const labels=c=>{const air=phase=='fly'||phase=='climb'||phase=='cruise';
    tag(c,404,PY+40,'GEAR',P.gear?'#3cff7a':'#ffb43a');c.font='bold 6px Arial';c.fillStyle='#ffe08a';c.textAlign='center';c.fillText(touch?'tap':'G key',404,PY+52);if(!air){c.fillStyle='#9aa0a8';c.fillText('(in the air)',404,PY+60)}
    tag(c,505,422,'FLAPS '+P.flap,'#5ad4ff');c.font='bold 6px Arial';c.fillStyle='#ffe08a';c.fillText(touch?'drag':'drag / F',505,434);
    tag(c,296,422,'BRAKE','#ff4a3d');c.font='bold 6px Arial';c.fillStyle='#ffe08a';c.fillText(touch?'hold':'hold / B',296,434);
    c.textAlign='left'};
  // two pilot seats seen from behind (cockpit view only)
  const seats=c=>{for(const [cx,sd] of [[160,1],[W-160,-1]]){c.save();c.translate(cx,H+12);c.scale(sd,1.28);
    const g=c.createLinearGradient(-90,0,90,0);g.addColorStop(0,'#868b92');g.addColorStop(.55,'#cdd1d6');g.addColorStop(1,'#979ca3');c.fillStyle=g;c.beginPath();c.moveTo(-96,0);c.lineTo(-92,-30);c.quadraticCurveTo(-86,-42,-60,-44);c.lineTo(60,-44);c.quadraticCurveTo(86,-42,90,-30);c.lineTo(94,0);c.fill();
    const hg=c.createLinearGradient(0,-70,0,-40);hg.addColorStop(0,'#dcdfe3');hg.addColorStop(1,'#a8acb2');c.fillStyle=hg;c.beginPath();c.roundRect(-42,-68,84,30,12);c.fill();c.fillStyle='#7c8087';c.fillRect(-24,-40,6,4);c.fillRect(18,-40,6,4);
    c.fillStyle='#74777e';c.beginPath();c.moveTo(-70,0);c.lineTo(-66,-30);c.quadraticCurveTo(0,-40,66,-30);c.lineTo(70,0);c.fill();c.fillStyle='rgba(255,255,255,.2)';for(let k=0;k<90;k++)c.fillRect(((k*37)%136)-68,-30+((k*13)%30),2,1.5);
    c.fillStyle='#55585f';c.fillRect(84,-26,12,26);c.fillStyle='#ffb43a';c.fillRect(86,-14,3,3);
    if(night){c.fillStyle='rgba(60,110,255,.22)';c.fillRect(-96,-70,192,70)}c.restore()}};
  const button=(c,b,label,sub,on)=>{const pr=btn==b.id;const g=c.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,pr?'#ff3b4e':on?'#5a2129':'#34373f');g.addColorStop(1,pr?'#b3101f':on?'#3a141a':'#24262c');c.fillStyle=g;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,8);c.fill();c.strokeStyle=on?'#e11d2e':'rgba(255,255,255,.15)';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#fff';c.textAlign='center';const big=label.length<2;c.font=(big?'28px':'15px')+' "Russo One",sans-serif';c.fillText(label,b.x+b.w/2,b.y+b.h/2+(sub?2:big?10:6));if(sub){c.font='10px Outfit,sans-serif';c.fillStyle='#bbb';c.fillText(sub,b.x+b.w/2,b.y+b.h/2+16)}};
  const yoke=(c,cx)=>{const r=(P.inX||0)*.45,dy=-(P.inY||0)*8;c.save();c.translate(cx,318+dy);c.fillStyle='#1b1d22';c.fillRect(-7,0,14,14);c.rotate(r);
    const g=c.createLinearGradient(0,-30,0,6);g.addColorStop(0,'#454951');g.addColorStop(1,'#16171b');c.fillStyle=g;
    c.beginPath();c.moveTo(-64,-30);c.quadraticCurveTo(-70,4,-40,5);c.lineTo(40,5);c.quadraticCurveTo(70,4,64,-30);c.lineTo(51,-31);c.quadraticCurveTo(54,-8,36,-8);c.lineTo(-36,-8);c.quadraticCurveTo(-54,-8,-51,-31);c.closePath();c.fill();
    c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.stroke();c.fillStyle='#e11d2e';c.beginPath();c.arc(0,-2,6,0,7);c.fill();c.fillStyle='#777';c.fillRect(-61,-27,7,3);c.fillRect(54,-27,7,3);c.restore()};
  const winShape=(c,x,y)=>{c.roundRect(x-112,y-128,224,256,96)};
  const WINS=[[430,150],[60,150],[800,150]];

  // ---------- render ----------
  const drawMarker=c=>{const tg=mTarget(),r=cam(tg.p[0],tg.p[1],tg.p[2]),km=tg.d/1000,pulse=.6+.4*Math.sin(T*4);let on=false,sx=0,sy=0;
    if(r[2]>5){sx=F*r[0]/r[2];sy=-F*r[1]/r[2];on=Math.abs(sx)<370&&sy>-140&&sy<PY-CY-30}
    c.save();const t2=(km<10?km.toFixed(1):Math.round(km))+' km';c.font='bold 12px Outfit,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.75)';
    if(on){if(tg.ground){const r0=cam(tg.p[0],0,tg.p[2]);if(r0[2]>5){c.strokeStyle=`rgba(255,60,80,${.5+.3*pulse})`;c.lineWidth=2.5;c.beginPath();c.moveTo(F*r0[0]/r0[2],-F*r0[1]/r0[2]);c.lineTo(sx,sy-24);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.75)'}}
      c.translate(sx,tg.ground?sy-36:sy);c.fillStyle=`rgba(255,40,60,${.75+.25*pulse})`;c.beginPath();c.moveTo(0,-11);c.lineTo(9,0);c.lineTo(0,11);c.lineTo(-9,0);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
      c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(tg.label,0,-18);c.fillStyle='#fff';c.fillText(tg.label,0,-18);c.strokeText(t2,0,26);c.fillStyle='#ffc857';c.fillText(t2,0,26)}
    else{const a=Math.atan2(-r[1]||1e-6,r[0]||1e-6),ax=Math.cos(a)*330,ay=Math.max(-135,Math.min(PY-CY-40,Math.sin(a)*120));c.translate(ax,ay);
      c.save();c.rotate(a);c.fillStyle=`rgba(255,40,60,${.75+.25*pulse})`;c.beginPath();c.moveTo(16,0);c.lineTo(-6,-11);c.lineTo(-6,11);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.restore();
      c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(t2,0,28);c.fillStyle='#ffc857';c.fillText(t2,0,28)}
    c.restore()};
  const render=(c,dt)=>{C=c;night=!!lv.night;haze=lv.haze;[fog0,fog1]=lv.fog;const L=lv.L;
    shake=Math.max(0,shake-dt*1.5);const sk=shake*shake,jx=(Math.random()-.5)*sk*14,jy=(Math.random()-.5)*sk*14;
    const pose={x:P.x,y:P.y,z:P.z,hdg:P.hdg,pitch:P.pitch,bank:P.bank,fa:P.fa,gearT:P.gearT};
    const pilot=toW(pose,[0,1.3,16.2]);
    // camera for each view
    let yaw=P.hdg,pit=P.pitch,roll=P.bank,vcx=W/2,vcy=CY;F=540;
    if(camMode==0){[ex,ey,ez]=pilot}
    else if(camMode==1){[ex,ey,ez]=toW(pose,[-1.4,1.75,-9.5]);const o=1.0;yaw=P.hdg-o;pit=P.pitch*Math.cos(o)+P.bank*Math.sin(o)-.07;roll=P.bank*Math.cos(o)-P.pitch*Math.sin(o);F=400;vcx=WINS[0][0];vcy=WINS[0][1]}
    else if(camMode==2){const s=Math.sin(P.hdg),cc=Math.cos(P.hdg),tgt=[P.x-s*62,Math.max(2.5,P.y+OY+13),P.z-cc*62];if(!chase)chase=tgt;const k=Math.min(1,dt*3.5);chase=chase.map((v,i)=>v+(tgt[i]-v)*k);[ex,ey,ez]=chase;
      const lx=P.x+s*10-ex,ly=P.y+OY+2-ey,lz=P.z+cc*10-ez;yaw=Math.atan2(lx,lz);pit=Math.atan2(ly,Math.hypot(lx,lz));roll=P.bank*.15}
    else if(camMode==4){[ex,ey,ez]=toW(pose,[0,-2.25,-5.5]);ey=Math.max(ey,.3);yaw=P.hdg;pit=P.pitch-.02;roll=P.bank;F=380}
    else if(camMode>=5){const s=Math.sin(P.hdg),cc=Math.cos(P.hdg);let tgt;
      if(camMode==5)tgt=[P.x+cc*48-s*8,Math.max(2,P.y+OY+3),P.z-s*48-cc*8];else tgt=[P.x-s*26,P.y+OY+46,P.z-cc*26];
      if(!chase)chase=tgt;const k=Math.min(1,dt*4);chase=chase.map((v,i)=>v+(tgt[i]-v)*k);[ex,ey,ez]=chase;const lx=P.x+s*(camMode==6?14:4)-ex,ly=P.y+OY+(camMode==4?1.5:0)-ey,lz=P.z+cc*(camMode==6?14:4)-ez;yaw=Math.atan2(lx,lz);pit=Math.atan2(ly,Math.hypot(lx,lz));roll=camMode==4?-P.bank*.2:0;F=camMode==6?480:560}
    else{ex=-95;ey=9;ez=Math.min(L-200,Math.max(380,P.z+260));const lx=P.x-ex,ly=P.y+OY-ey,lz=P.z-ez,dd=Math.hypot(lx,ly,lz);yaw=Math.atan2(lx,lz);pit=Math.atan2(ly,Math.hypot(lx,lz));roll=0;F=Math.max(520,Math.min(14000,dd*4.2))}
    pit+=(Math.random()-.5)*sk*.02;ch=Math.cos(yaw);sh=Math.sin(yaw);cp=Math.cos(pit);sp=Math.sin(pit);
    c.save();c.beginPath();if(camMode==1)WINS.forEach(w=>winShape(c,w[0],w[1]));else c.rect(0,0,W,camMode==0?H:PY+10);c.clip();c.translate(vcx+jx,vcy+jy);c.rotate(-roll);
    const yh=F*Math.tan(pit),cur=FL?FL.fr:0,B0x=ex,B0z=ez,B0y=yaw,APS=FL?[0,1]:[0];
    const setF=f=>{let x=B0x,z=B0z,y=B0y;if(FL&&f!=cur){if(cur==0){[x,z]=toB(x,z);y-=FL.th}else{[x,z]=toA(x,z);y+=FL.th}}ex=x;ez=z;ch=Math.cos(y);sh=Math.sin(y)};
    const inF=(f,p)=>{if(!FL||f==cur)return p;const q=cur==0?toB(p[0],p[2]):toA(p[0],p[2]);return[q[0],p[1],q[1]]};
    const shPoly=s=>{const q=s.p.map(p=>cam(p[0],p[1],p[2]));if(q.every(r=>r[2]<=1))return;const cl=clip(q);if(cl){path(cl);c.fill()}};
    setF(0);
    let g=c.createLinearGradient(0,yh-420*F/540,0,yh);g.addColorStop(0,rgb(lv.sky[0]));g.addColorStop(.7,rgb(lv.sky[1]));g.addColorStop(1,rgb(mix(lv.sky[1],[255,248,236],night?.05:.3)));c.fillStyle=g;c.fillRect(-1200,yh-4000,2400,4000);
    const dirPt=v=>{const r=cam(ex+v[0]*1e5,ey+v[1]*1e5,ez+v[2]*1e5);return r[2]>0?[F*r[0]/r[2],-F*r[1]/r[2]]:null};
    if(night){c.fillStyle='#fff';for(const s of stars){const p=dirPt(s);if(p&&p[1]<yh-2&&Math.abs(p[0])<900){c.globalAlpha=.4+.6*Math.abs(Math.sin(T*.7+s[3]*9));c.fillRect(p[0],p[1],s[3],s[3])}}c.globalAlpha=1}
    let sunP=null;if(lv.sun){const p=dirPt(lv.sun);if(p&&Math.abs(p[0])<1500){sunP=p;const sc=lv.sunCol||'#fff4c8',R1=260,sg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],R1);sg.addColorStop(0,'#fffef6');sg.addColorStop(.035,'#fffbe8');sg.addColorStop(.09,sc+'cc');sg.addColorStop(.3,sc+'40');sg.addColorStop(1,sc+'00');c.fillStyle=sg;c.fillRect(p[0]-R1,p[1]-R1,R1*2,R1*2)}}
    if(lv.moon){const p=dirPt(lv.moon);if(p){c.fillStyle='#f2efe2';c.beginPath();c.arc(p[0],p[1],9,0,7);c.fill();c.fillStyle=rgb(lv.sky[0]);c.beginPath();c.arc(p[0]+4,p[1]-2,8,0,7);c.fill()}}
    // distant mountains
    for(const [layer,kc] of [[1,.55],[.55,.32]]){c.fillStyle=rgb(mix(haze,mul(lv.sky[0],.9),kc*(night?.3:.5)));
      for(let i=0;i<MTN.length;i++){const a=MTN[i],b=MTN[(i+1)%MTN.length],e0=a[1]*layer,e1=b[1]*layer,d0=[Math.sin(a[0]),0,Math.cos(a[0])],d1=[Math.sin(b[0]),0,Math.cos(b[0])];
        const p0=dirPt(d0),p1=dirPt(d1),t0=dirPt([d0[0],Math.tan(e0),d0[2]]),t1=dirPt([d1[0],Math.tan(e1),d1[2]]);if(!p0||!p1||!t0||!t1||Math.abs(p0[0]-p1[0])>600)continue;
        c.beginPath();c.moveTo(p0[0],p0[1]+2);c.lineTo(t0[0],t0[1]);c.lineTo(t1[0],t1[1]);c.lineTo(p1[0],p1[1]+2);c.fill()}}
    const CLV=[];for(const cl of LOW?CL2:clouds){const x=cl.x+Math.round((ex-cl.x)/CT)*CT,z=cl.z+Math.round((ez-cl.z)/CT)*CT,r=cam(x,cl.y,z);if(r[2]<30||r[2]>fog1)continue;CLV.push({cl,r})}CLV.sort((a,b)=>b.r[2]-a.r[2]);
    const drawCl=up=>{for(const {cl,r} of CLV){if((cl.y>ey)!=up)continue;const s=cl.s*F/r[2],sx=F*r[0]/r[2],sy=-F*r[1]/r[2];if(sx<-900-s*1.4||sx>900+s*1.4||sy<-800-s||sy>800+s)continue;
      c.globalAlpha=(night?.16:lv.rain?.62:.95)*(1-fogT(r[2]))*Math.min(1,(r[2]-30)/260);c.drawImage(CLS[cl.v],sx-s*1.4,sy-s*.6,s*2.8,s*1.2)}c.globalAlpha=1};
    drawCl(true);
    g=c.createLinearGradient(0,yh,0,yh+F*ey/Math.max(400,fog0)*2+40);g.addColorStop(0,rgb(haze));g.addColorStop(1,rgb(mix(mul([84,120,60],lv.light),haze,.35)));c.fillStyle=g;c.fillRect(-1200,yh,2400,4000);
    {const RN=LOW?2300:5200,RF=Math.min(fog1+1500,LOW?9000:20000);
      if(RF>RN){const m=Math.ceil(RF/2000),fx=Math.floor(ex/2000),fz=Math.floor(ez/2000);for(let i=fx-m;i<=fx+m;i++)for(let j=fz-m;j<=fz+m;j++){const x0=i*2000,z0=j*2000,mx=x0+1000-ex,mz=z0+1000-ez,dd=Math.hypot(mx,mz);if(dd>RF+1500||dd+1415<RN)continue;if(mx*sh+mz*ch<-1500-ey*1.2)continue;quad(x0,z0,x0+2004,z0+2004,fcol(i*4+7,j*4+3),1)}}
      const n=Math.ceil(RN/500),cx=Math.floor(ex/500),cz=Math.floor(ez/500);for(let i=cx-n;i<=cx+n;i++)for(let j=cz-n;j<=cz+n;j++){const x0=i*500,z0=j*500,mx=x0+250-ex,mz=z0+250-ez;if(mx*mx+mz*mz>RN*RN)continue;if(mx*sh+mz*ch<-500-ey*1.2)continue;
        const h2=hs(j+31,i-17),c0=fcol(i,j);if(h2<.45)quad(x0,z0,x0+502,z0+502,c0,1);else{const cut=150+hs(i*3+1,j*5+2)*200,c1=fcol(i+101,j-57);if(h2<.72){quad(x0,z0,x0+cut+2,z0+502,c0,1);quad(x0+cut,z0,x0+502,z0+502,c1,1)}else{quad(x0,z0,x0+502,z0+cut+2,c0,1);quad(x0,z0+cut,x0+502,z0+502,c1,1)}}}}
    const water=mix(mul([60,100,140],lv.light),lv.sky[1],.35);
    {const d=Math.hypot(-1700-ex,700-ez);if(d<fog1+600)poly(lake,rgb(mix(water,haze,fogT(d))))}
    for(let i=0;i<river.length-1;i++){const [x0,z0]=river[i],[x1,z1]=river[i+1],d=Math.hypot((x0+x1)/2-ex,(z0+z1)/2-ez);if(d>fog1+400)continue;poly([[x0,.04,z0-38],[x1,.04,z1-38],[x1,.04,z1+38],[x0,.04,z0+38]],rgb(mix(water,haze,fogT(d))))}
    quad(-8000,-2606,8000,-2588,[90,90,96],1,.06);quad(1398,-8000,1416,6500,[90,90,96],1,.06);
    for(const f of APS){setF(f);quad(-260,-500,260,L+400,[88,134,62],1,.05);
    quad(110,60,132,L-60,[80,82,88],1,.07);quad(22,L-120,132,L-100,[80,82,88],1,.07);quad(22,520,132,540,[80,82,88],1,.07);quad(22,60,132,82,[80,82,88],1,.07);
    if(mode!='land'&&f==0){const yl=night?[420,330,60]:[235,190,40];quad(119.6,71,122.4,1250,yl,1,.09);quad(122.4,1248.6,200,1251.4,yl,1,.09);quad(-1.4,69.6,122.4,72.4,yl,1,.09);quad(-1.4,70,1.4,140,yl,1,.09);
      for(let z=84;z<100;z+=4)quad(108,z,134,z+1.4,yl,1,.095)}
    quad(132,820,252,1320,[158,158,162],1,.07);quad(250,1260,400,1500,[110,112,118],1,.07);
    const rw=night?[58,60,70]:[68,70,75],mkc=night?[230,230,236]:[232,232,232];
    quad(-WD/2,0,WD/2,L,rw,night?.9:1,.08);if(!night)for(let z=30,i=0;z<L-60;z+=190,i++)quad(-WD/2+1.5,z,WD/2-1.5,z+120,mul(rw,.88+.16*hs(i,f+3)),1,.085);
    if(Math.hypot(ex,ez-L/2)<fog1+L){const Y=.1;
      for(let i=0;i<8;i++){const xs=4.5+i*2.4;quad(xs,6,xs+1.6,40,mkc,1,Y);quad(-xs-1.6,6,-xs,40,mkc,1,Y)}
      for(let z=120;z<L-120;z+=60)quad(-.5,z,.5,z+32,mkc,1,Y);
      quad(-WD/2+1,0,-WD/2+1.9,L,mkc,1,Y);quad(WD/2-1.9,0,WD/2-1,L,mkc,1,Y);
      quad(-11,AIM,-6.5,AIM+45,mkc,1,Y);quad(6.5,AIM,11,AIM+45,mkc,1,Y);
      for(const z of [150,450,600])for(const s of [-1,1]){quad(s>0?6:-7.2,z,s>0?7.2:-6,z+22,mkc,1,Y);quad(s>0?8.4:-9.6,z,s>0?9.6:-8.4,z+22,mkc,1,Y)}
      for(let i=0;i<14;i++){const z=240+i*28,x=(i%3-1)*2.2;quad(x-.35,z,x+.35,z+60+i%4*15,night?[60,60,64]:[30,30,32],1,Y)}
      for(let z=900;z<1300;z+=30)quad(140,z,142,z+15,[230,200,60],1,.09);
      const nr=cam(-6,0,92),n1=cam(6,0,92),n2=cam(-6,0,55);if(nr[2]>20&&n1[2]>20&&n2[2]>20&&nr[2]<fog1){const p=v=>[F*v[0]/v[2],-F*v[1]/v[2]],a=p(nr),b=p(n1),d=p(n2);
        c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);c.scale(.01,.01);c.fillStyle=col(mkc,nr[2]);c.font='bold 95px "Russo One",sans-serif';c.textAlign='center';c.fillText(f?'27':'09',50,92);c.restore()}}
      if(!night){c.fillStyle=`rgba(0,0,0,${.26*lv.light})`;for(const s of bShadows)if(s.ap&&Math.hypot(s.x-ex,s.z-ez)<Math.min(fog1,6000))shPoly(s)}}
    setF(0);
    if(!night){c.fillStyle=`rgba(0,0,0,${.26*lv.light})`;const sx0=ex,sz0=ez;for(const s of bShadows){if(s.ap)continue;const ox=Math.round((sx0-s.x)/TW)*TW,oz=Math.round((sz0-s.z)/TW)*TW;if(Math.hypot(s.x+ox-sx0,s.z+oz-sz0)>Math.min(fog1,6000))continue;if(FL&&nearB(s.x+ox,s.z+oz))continue;ex=sx0-ox;ez=sz0-oz;shPoly(s)}ex=sx0;ez=sz0}
    setF(cur);if(camMode>=2)jetShadow(pose);
    setF(0);
    // cars on the roads
    for(const car of CARS){const u=((car.off+T*car.spd)%16000+16000)%16000-8000,x=car.road?1407+(car.spd>0?3:-3):u,z=car.road?u:-2597+(car.spd>0?-3:3),d=Math.hypot(x-ex,z-ez);if(d>Math.min(fog1,5000))continue;
      if(night){light(x,1,z,car.spd>0?'white':'red',.5,.6)}else if(d<3500){const a=car.road?[1,2.3]:[2.3,1];poly([[x-a[0],1.4,z-a[1]],[x+a[0],1.4,z-a[1]],[x+a[0],1.4,z+a[1]],[x-a[0],1.4,z+a[1]]],col(car.c,d,1.1))}}
    // buildings, trees, parked jets and our jet (far to near)
    const ox0=ex,oz0=ez,list=[];
    for(const o of TOBJ){const ox=Math.round((ox0-o.x)/TW)*TW,oz=Math.round((oz0-o.z)/TW)*TW,x=o.x+ox,z=o.z+oz;if(FL&&nearB(x,z))continue;o.ox=ox;o.oz=oz;o.dd=(x-ox0)**2+(z-oz0)**2;list.push(o)}
    for(const f of APS){setF(f);for(const o of AOBJ[f]){o.dd=(o.x-ex)**2+(o.z-ez)**2;list.push(o)}}
    setF(cur);if(camMode>=2)list.push({me:1,fr:cur,dd:(P.x-ex)**2+(P.z-ez)**2});
    list.sort((a,b)=>b.dd-a.dd);const lim2=(fog1+700)**2;
    for(const o of list){if(o.dd>lim2)continue;setF(o.fr||0);if(o.ox||o.oz){ex-=o.ox;ez-=o.oz}if(o.me)drawJet(pose);else if(o.t)drawTree(o.t);else if(o.m)drawMesh(o.m);else if(o.pk&&o.dd<3500*3500)drawJet(o.pk)}
    setF(0);drawCl(false);
    if(night)c.globalCompositeOperation='lighter';
    const strobe=(T*1.6)%1;
    for(const f of APS){setF(f);
        for(let z=-900;z<0;z+=30){const bar=z==-300,n=bar?7:2;for(let i=-n;i<=n;i++)light(i*(bar?2.6:2.2),.5,z,'white',.35,.7);if(Math.abs(-z/900-(1-strobe))<.02)light(0,.8,z,'white',1.3,2)}
    if(night)for(let z=30;z<L;z+=30)light(0,.25,z,z>L-900&&(z/30)%2?'red':'white',.16,.35);
    for(let z=0;z<=L;z+=60){const k=z>L-600?'amber':'white';light(-WD/2-1,.4,z,k,.3,.6);light(WD/2+1,.4,z,k,.3,.6)}
    for(let x=-WD/2;x<=WD/2;x+=3){light(x,.3,-2,'green',.3,.8);light(x,.3,L+2,'red',.3,.6)}
    const pl=inF(f,pilot),pang=Math.atan2(pl[1],AIM-pl[2])*180/Math.PI;[3.5,3.17,2.83,2.5].forEach((th,i)=>light(-WD/2-12-i*9,.8,AIM,pl[2]<AIM&&pang>th?'white':'red',.9,1.6));
    if(night){for(let z=860;z<1300;z+=60)light(300,10,z,'amber',.6,.8);light(182,44,704,'red',.6,1.5)}
    light(-60,7.2,200,'red',.25,.8);
    }
    setF(cur);
    if(night){setF(0);const lim=Math.min(fog1*1.6,9000);for(let qi=0;qi<REDL.length;qi+=LOW?2:1){const q=REDL[qi],ox=Math.round((ex-q[0])/TW)*TW,oz=Math.round((ez-q[2])/TW)*TW,x=q[0]+ox,z=q[2]+oz;if(Math.abs(x-ex)>lim||Math.abs(z-ez)>lim)continue;const b=Math.sin(T*2.4+q[3]);if(b>-.35)light(x,q[1],z,'red',.7,1.2*Math.min(1,b+.6))}setF(cur)}
    if(camMode>=1)jetLights(pose);
    if(night&&P.y<350&&P.gearT>0&&SW[0].on){const D=Math.max(60,Math.min(380,P.y*7+60)),hs=Math.sin(P.hdg),hc=Math.cos(P.hdg),r=cam(P.x+hs*D,0,P.z+hc*D);if(r[2]>5){const sx=F*r[0]/r[2],sy=-F*r[1]/r[2],rr=Math.max(50,12000*F/540/r[2]);
      c.save();c.translate(sx,sy);c.scale(1,.4);const lg=c.createRadialGradient(0,0,0,0,0,rr);lg.addColorStop(0,'rgba(255,245,220,.3)');lg.addColorStop(1,'rgba(255,245,220,0)');c.fillStyle=lg;c.beginPath();c.arc(0,0,rr,0,7);c.fill();c.restore()}}
    c.globalCompositeOperation='source-over';
    if(camMode==1)drawJet(pose,f=>f.side==-1||(f.part=='g'&&f.p[0][0]<0));
    
    if(FL&&(phase=='climb'||phase=='cruise'))drawMarker(c);
    setF(0);{let fk=0;for(const cl of LOW?CL2:clouds){const x=cl.x+Math.round((ex-cl.x)/CT)*CT,z=cl.z+Math.round((ez-cl.z)/CT)*CT,k=1-Math.hypot((x-ex)/(cl.s*.95),(z-ez)/(cl.s*.95),(cl.y-ey)/(cl.s*.3));if(k>fk)fk=k}
      if(fk>0){c.fillStyle=night?`rgba(40,44,58,${Math.min(.9,fk*2)})`:`rgba(232,236,244,${Math.min(.92,fk*2)})`;c.fillRect(-1200,-1200,2400,2400)}}
    if(sunP&&!night&&camMode!=1&&Math.abs(sunP[0])<460&&Math.abs(sunP[1])<260){c.globalCompositeOperation='lighter';for(const [k,r,a,col] of [[.55,26,.1,'255,220,170'],[.9,10,.16,'255,240,200'],[1.35,48,.07,'170,210,255'],[1.8,18,.12,'255,190,140']]){const x=sunP[0]*(1-k),y=sunP[1]*(1-k),gg=c.createRadialGradient(x,y,0,x,y,r);gg.addColorStop(0,`rgba(${col},${a})`);gg.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gg;c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalCompositeOperation='source-over'}
    setF(cur);
    c.restore();
    // weather on the glass / in the air
    if(lv.rain){c.save();c.beginPath();if(camMode==1)WINS.forEach(w=>winShape(c,w[0],w[1]));else c.rect(0,0,W,camMode==0?H:PY);c.clip();c.strokeStyle='rgba(210,225,255,.35)';c.lineWidth=1.2;
      if(camMode==0){const sp2=(1+P.v/40)*lv.rain;
        for(const d of drops){d.r+=dt*d.s*90*sp2;if(d.r>440){d.r=Math.random()*60;d.a=Math.random()*Math.PI*2}const x=W/2+Math.cos(d.a)*d.r*1.4,y=CY+Math.sin(d.a)*d.r*.8,l=d.l*(.5+d.r/300);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(d.a)*l*1.4,y+Math.sin(d.a)*l*.8);c.stroke()}}
      else if(camMode==1){for(const d of drops){const x=W-((d.a*137+T*420*d.s)%(W+60)),y=(d.r*.9+T*40*d.s)%PY;c.beginPath();c.moveTo(x,y);c.lineTo(x+d.l*2.2,y-1.5);c.stroke()}}
      else{for(const d of drops){const x=(d.a*137+T*60*d.s)%W,y=(d.r*1.7+T*700*d.s)%PY;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+14);c.stroke()}}
      if(lv.storm&&flash>0){c.fillStyle=`rgba(230,235,255,${flash*.55})`;c.fillRect(0,0,W,PY)}c.restore()}
    // interiors
    if(camMode==0){cleanCock(c)}
    else{if(camMode==1){const dim=night?.3:1;c.save();c.beginPath();c.rect(0,0,W,PY+8);WINS.forEach(w=>winShape(c,w[0],w[1]));
        g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,rgb(mul([200,196,186],dim)));g.addColorStop(.5,rgb(mul([232,228,218],dim)));g.addColorStop(1,rgb(mul([196,192,182],dim)));c.fillStyle=g;c.fill('evenodd');
        for(const [x,y] of WINS){c.save();c.beginPath();winShape(c,x,y);c.lineWidth=18;c.strokeStyle=rgb(mul([214,210,200],dim));c.stroke();c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.25)';c.stroke();c.clip();
          const sg=c.createLinearGradient(0,y-128,0,y-80);sg.addColorStop(0,rgb(mul([226,222,212],dim)));sg.addColorStop(1,rgb(mul([200,196,186],dim)));c.fillStyle=sg;c.fillRect(x-120,y-140,240,58);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-120,y-83,240,3);c.restore()}
        g=c.createLinearGradient(0,0,0,36);g.addColorStop(0,rgb(mul([170,168,162],dim)));g.addColorStop(1,rgb(mul([205,202,195],dim)));c.fillStyle=g;c.fillRect(0,0,W,30);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,30,W,4);
        g=c.createLinearGradient(640,0,800,0);g.addColorStop(0,'#1c2a4a');g.addColorStop(1,'#0e1730');c.fillStyle=g;c.beginPath();c.roundRect(650,150,190,200,40);c.fill();c.fillStyle='#e9e6df';c.beginPath();c.roundRect(668,150,170,34,14);c.fill();c.fillStyle='#e11d2e';c.fillRect(668,178,170,4);c.restore()}
      else{g=c.createRadialGradient(W/2,CY,200,W/2,CY,520);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,W,PY)}
      c.drawImage(PANEL,0,PY-6,W,H-PY+6)}
    // panel
    if(camMode!=0)pedestal(c);/*c.fillStyle='#111';c.fillRect(16,352,98,16);c.fillStyle=P.thr>.9?'#ff9f43':'#2ad48a';c.fillRect(17,353,96*P.thr,14);c.fillStyle='#fff';c.font='bold 11px Outfit,sans-serif';c.textAlign='center';c.fillText(Math.round(P.thr*100)+'%',65,364);
    button(c,BTN[2],P.gear?'GEAR DOWN':'GEAR UP','press G',P.gear);button(c,BTN[3],'FLAPS '+P.flap,'press F',P.flap>0);*/
    {const b=BTN[5];c.fillStyle=btn=='cam'?'#e11d2e':'rgba(10,10,14,.6)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,9);c.fill();c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.stroke();c.fillStyle='#fff';c.font='12px "Russo One",sans-serif';c.textAlign='center';c.fillText('CAMERA',b.x+b.w/2,b.y+16);c.font='9px Outfit,sans-serif';c.fillStyle='#ccc';c.fillText((camMode+1)+'/'+CAMS.length+' · press C',b.x+b.w/2,b.y+28)}
    if(mode!='land'&&(phase=='trun'||phase=='climb'||phase=='cruise')){const b=BTN[6],on=P.eng;c.fillStyle=on?'rgba(20,90,50,.75)':'rgba(140,20,30,.8)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,9);c.fill();c.strokeStyle=on?'#6cff9a':'#ff6b7a';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.font='12px "Russo One",sans-serif';c.textAlign='center';c.fillText(on?(P.n1<1?'STARTING '+Math.round(P.n1*100)+'%':'ENGINE ON'):'START ENGINE',b.x+b.w/2,b.y+16);c.font='9px Outfit,sans-serif';c.fillStyle='#ddd';c.fillText('press E',b.x+b.w/2,b.y+28)}
    if(touch){const b=BTN[7],on=tilt.on;c.fillStyle=on?'rgba(20,90,50,.75)':`rgba(10,10,14,${.55+.1*Math.sin(T*3)})`;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,9);c.fill();c.strokeStyle=on?'#6cff9a':'rgba(255,255,255,.35)';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.font='12px "Russo One",sans-serif';c.textAlign='center';c.fillText(on?'📱 TILT ON':'📱 TILT',b.x+b.w/2,b.y+16);c.font='9px Outfit,sans-serif';c.fillStyle='#ccc';c.fillText(on?'tap to turn off':'tap to fly by tilting',b.x+b.w/2,b.y+28)}
    if(camMode!=0){pfd(c);nd(c);labels(c);if(phase!='menu'&&phase!='report'&&phase!='crash')thrSlider(c)}
    const ckOn=mode!='land'&&!touch&&showCk&&(phase=='trun'||phase=='climb'||phase=='cruise'||(mode=='full'&&phase=='roll')),HX=ckOn?477:W/2;
    if(warp>1){c.textAlign='right';c.font='14px "Russo One",sans-serif';c.fillStyle='#ffc857';c.fillText('TIME ×'+warp,672,34)}
    c.textAlign='center';
    if(msg&&msg.t>0){c.globalAlpha=Math.min(1,msg.t*2);c.font='24px "Russo One",sans-serif';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(msg.text,HX,72);c.fillStyle=msg.col;c.fillText(msg.text,HX,72);
      if(msg.sub){c.font='15px Outfit,sans-serif';c.lineWidth=4;c.strokeText(msg.sub,HX,96);c.fillStyle='#fff';c.fillText(msg.sub,HX,96)}c.globalAlpha=1}
    else if(phase=='fly'){const kt=P.v*KT,vs=VS[P.flap]*KT;let h=null,hc='#ffc857';
      if(P.v<VS[P.flap]){h='STALL! Nose down (W) and more power (↑)';hc='#ff4a3d'}
      else if(!P.gear&&P.y<90){h='Landing gear is UP! Press G';hc='#ff4a3d'}
      else if(kt<vs*1.12)h='Too slow: more THRUST (↑)';else if(kt>vs*1.6&&P.z>-2200)h='Too fast: less THRUST (↓)';
      else if(P.y<9&&P.z>-60){h='Gently raise the nose (S) to touch down softly';hc='#6cff9a'}
      else if(lvl==0&&camMode==0&&P.z<-2500){h='Set the THRUST yourself (↑ ↓ or the slider) and steer';hc='#fff'}
      else if(lvl==0&&camMode==0){h='Line up with the runway · lights: 2 white + 2 red';hc='#fff'}
      if(h){c.font='15px Outfit,sans-serif';const w=c.measureText(h).width+24;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(HX-w/2,54,w,28,8);c.fill();c.fillStyle=hc;c.fillText(h,HX,73)}}
    if(stick.on){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(stick.ox,stick.oy,40,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(stick.ox+stick.x*40,stick.oy-stick.y*40,13,0,7);c.fill()}
    if(phase=='report'&&report){c.fillStyle='rgba(8,3,4,.85)';c.beginPath();c.roundRect(W/2-210,50,420,232,16);c.fill();c.strokeStyle='#e11d2e';c.lineWidth=2;c.stroke();
      c.fillStyle='#6cff9a';c.font='24px "Russo One",sans-serif';c.fillText(report.title||'LANDED!',W/2,88);c.font='14px Outfit,sans-serif';
      report.lines.forEach(([l,v],i)=>{c.textAlign='left';c.fillStyle='#ddd';const ly=118+i*(report.lines.length>5?20:24);c.fillText(l,W/2-185,ly);c.textAlign='right';c.fillStyle=v?'#ffc857':'#777';c.fillText('+'+v,W/2+185,ly)});
      c.textAlign='center';c.fillStyle='#fff';c.font='20px "Russo One",sans-serif';c.fillText('+'+report.tot+' points',W/2,246);c.font='13px Outfit,sans-serif';c.fillStyle='#bbb';c.fillText((mode=='full'?'Next flight in ':mode=='takeoff'?'Next take-off in ':'Next landing in ')+Math.max(1,Math.ceil(5-t))+'…  (click to go now)',W/2,270)}
    else if(phase=='cruise'&&FL){let h=null,hc='#ffc857',sub='';const kt=P.v*KT,ft=P.y*FT,ck=P.ck||{},tg=mTarget(),turn=Math.abs(tg.brg)>.12?(tg.brg>0?'turn RIGHT (D)':'turn LEFT (A)'):'';
      if(P.v<VS[P.flap]*1.05){h='TOO SLOW! Nose down (W) and more power (↑)';hc='#ff4a3d'}
      else if(kt>330){h='TOO FAST! Less power (↓) or raise the nose (S)';hc='#ff4a3d'}
      else if(P.gear&&!ck.near&&ft>800){h=touch?'Raise the landing gear: tap GEAR':'Raise the landing gear: press G'}
      else if(P.flap>0&&!ck.near&&ft>1500){h=touch?'Raise the flaps: tap FLAPS until 0':'Raise the flaps: press R'}
      else if(!ck.alt){h='Climb to '+commas(FL.alt)+' ft · now '+commas(Math.round(ft))+' ft';hc='#6cff9a'}
      else if(!ck.near){if(tg.d<16000&&ft>2200){h='Start going down to 1,500 ft: less power (↓), nose down (W)';hc='#ffc857'}else if(turn){h='Red marker: '+turn;hc='#fff'}else{h='Fly straight to the red marker · '+(tg.d/1000).toFixed(tg.d<10000?1:0)+' km';hc='#6cff9a';if(!touch&&warp==1&&tg.d>8000)sub='Tip: press T to speed up time'}}
      else{const b=bFrame();if(!P.gear){h=touch?'Landing gear DOWN: tap GEAR':'Landing gear DOWN: press G';hc='#ff4a3d'}else if(P.flap<2){h=touch?'Flaps down for landing: tap FLAPS':'Flaps down for landing: press F'}else if(kt>VS[P.flap]*KT*1.45){h='Too fast to land: less power (↓)'}
        else if(Math.abs(b.x)>40||Math.abs(b.ha)>.08){const want=Math.atan2(-b.x,Math.max(800,-b.z)*.5)-b.ha;h='Line up with the runway: '+(want>0?'turn RIGHT (D)':'turn LEFT (A)')}
        else if(P.y<9){h='Gently raise the nose (S) to touch down softly';hc='#6cff9a'}else{h='Follow the lights beside the runway: 2 white + 2 red';hc='#fff'}}
      if(h&&!(msg&&msg.t>0)){c.textAlign='center';c.font='15px Outfit,sans-serif';const w=c.measureText(h).width+24;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(HX-w/2,54,w,28,8);c.fill();c.fillStyle=hc;c.fillText(h,HX,73);
        if(sub){c.font='12px Outfit,sans-serif';c.fillStyle='rgba(255,255,255,.75)';c.fillText(sub,HX,98)}}}
    else if(phase=='trun'||phase=='climb'){let h=null,hc='#ffc857';const kt=P.v*KT;
      if(phase=='trun'){const vr=VS[P.flap]*1.1,head=Math.abs(((P.hdg+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);
        if(!P.eng){h=touch?'Tap START ENGINE (top right)':'Press E (or START ENGINE) to start the engine';hc='#fff'}else if(P.n1<.97){h='Engine starting… '+Math.round(P.n1*100)+'%';hc='#fff'}
        else if(!isPaved(P.x,P.z)){h='On the grass! Steer back onto the grey road quickly';hc='#ff4a3d'}
        else if(!P.onRW){{h=touch?'Follow the yellow line · drag left / right to steer':'Follow the yellow line to the runway · steer with A / D';hc='#ffc857'}}
        else if(head>.12&&P.v<20){h='Turn onto the runway and line up on the white centre line';hc='#ffc857'}
        else if(P.flap==0&&P.v<20){h=touch?'Set take-off flaps: tap FLAPS (1 or 2)':'Set take-off flaps: press F (flaps 1 or 2)';hc='#ffc857'}
        else if(P.thr<.9&&P.v<vr){h='Ready! Push THRUST to full (↑ or drag the lever)';hc='#6cff9a'}
        else if(P.v<vr){h='Speed '+Math.round(kt)+' kt · pull up at '+Math.round(vr*KT)+' kt';hc='#fff'}else{h=touch?'ROTATE! Drag up':'ROTATE! Hold S';hc='#6cff9a'}}
      else{const ft=P.y*FT;if(P.v<VS[P.flap]*1.05){h=touch?'TOO SLOW! Lower the nose':'TOO SLOW! Lower the nose (W)';hc='#ff4a3d'}else if(P.gear&&ft>60){h=touch?'Raise the landing gear: tap GEAR':'Raise the landing gear: press G';hc='#ffc857'}else if(P.flap>0&&ft>500){h=touch?'Raise the flaps: tap FLAPS until 0':'Raise the flaps: press R';hc='#ffc857'}else if(P.pitch>.3){h='Not too steep!';hc='#ffc857'}else{h='Climb to 1,000 ft · '+Math.round(ft)+' ft';hc='#6cff9a'}}
      if(h&&!(msg&&msg.t>0)){c.textAlign='center';c.font='15px Outfit,sans-serif';const w=c.measureText(h).width+24;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(HX-w/2,54,w,28,8);c.fill();c.fillStyle=hc;c.fillText(h,HX,73)}}
    if(ckOn){const ck=P.ck||{},vr=Math.round(VS[Math.max(1,P.flap)]*1.1*KT),ft=Math.round(P.y*FT);
      const L=[['eng','Start the engine','E'],['rw','Drive to the runway (yellow line)','A D'],['line','Line up on the centre line','A D'],['flap','Set flaps 1 or 2','F'],['pwr','Full THRUST (push it up)','↑'],['rot','Lift the nose at '+vr+' kt','hold S'],['gear','Raise the landing gear','G'],['fup','Raise the flaps','R']];
      if(mode=='takeoff')L.push(['alt','Climb to 1,000 ft ('+Math.max(0,ft)+')','W S']);else{const km=phase=='trun'?FL.km:mTarget().d/1000;L.push(['alt','Climb to '+commas(FL.alt)+' ft ('+commas(Math.max(0,ft))+')','S'],['near','Fly to the red marker'+(ck.near?'':' ('+km.toFixed(km<10?1:0)+' km)'),'A D'],['app','Line up with the runway','A D'],['gdn','Landing gear down','G'],['fdn','Flaps 2 or 3','F'],['land','Touch down gently','S'],['stop','Stop on the runway','B'])}
      const RH=L.length>10?18:19,cur=L.findIndex(l=>!ck[l[0]]),x0=10,y0=12,w=262,h=26+L.length*RH;c.save();c.fillStyle='rgba(8,4,6,.72)';c.beginPath();c.roundRect(x0,y0,w,h,10);c.fill();c.strokeStyle='rgba(225,29,46,.6)';c.lineWidth=1.5;c.stroke();
      c.textAlign='left';c.fillStyle='#ff4757';c.font='12px "Russo One",sans-serif';c.fillText(mode=='full'?'FLIGHT CHECKLIST':'TAKE-OFF CHECKLIST',x0+10,y0+17);c.fillStyle='#888';c.font='9px Outfit,sans-serif';c.textAlign='right';c.fillText('H hides',x0+w-10,y0+17);
      L.forEach(([k,txt,key],i)=>{const y=y0+36+i*RH,done=!!ck[k],now=i==cur;if(now){c.fillStyle=`rgba(225,29,46,${.28+.12*Math.sin(T*5)})`;c.beginPath();c.roundRect(x0+5,y-13,w-10,18,5);c.fill()}
        c.textAlign='left';c.font='12px Outfit,sans-serif';c.fillStyle=done?'#6cff9a':now?'#fff':'#9a8a8e';c.fillText((done?'✓ ':(i+1)+'. ')+txt,x0+12,y);
        c.textAlign='right';c.font='bold 10px Outfit,sans-serif';c.fillStyle=done?'#3d8a5a':now?'#ffc857':'#6a5a5e';c.fillText(key,x0+w-10,y)});c.restore()}
    if(phase=='menu')drawMenu(c);
    if(phase=='crash'){c.fillStyle=`rgba(${t<.3?'255,200,120':'120,0,10'},${Math.min(.65,.3+t*.3)})`;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='40px "Russo One",sans-serif';c.fillText('CRASH',W/2,150);c.font='17px Outfit,sans-serif';c.fillText(crashMsg,W/2,184)}
    c.textAlign='left'};

  const MB=[{k:'land',ic:'🛬',t:'LANDING',d:['Fly down to the runway','and touch down gently']},{k:'takeoff',ic:'🛫',t:'TAKE OFF',d:['Start at the gate, taxi,','take off and climb']},{k:'full',ic:'🌍',t:'FULL FLIGHT',d:['Gate to gate: take off and','land at another airport']}].map((m,i)=>({...m,x:W/2-378+i*256,y:112,w:244,h:206}));
  const DB=DISTS.map((d,i)=>({...d,x:W/2-378+i*256,y:112,w:244,h:190})),BACKB={x:W/2-70,y:318,w:140,h:32};
  const hit=(m,x,y)=>x>=m.x&&x<=m.x+m.w&&y>=m.y&&y<=m.y+m.h;
  const pickMode=i=>{msel=i;if(touch&&!tilt.on&&store.get('plane-tilt',true)!==false)tiltOn();aud?.beep(660,.08,.1);if(MB[i].k=='full'){mstep=1;return}mode=MB[i].k;store.set('plane-mode',mode);spawn()};
  const pickDist=i=>{dsel=i;store.set('plane-dist',i);mode='full';store.set('plane-mode',mode);mstep=0;spawn();aud?.beep(660,.08,.1)};
  const card=(c,m,on)=>{c.save();if(on){c.shadowColor='#e11d2e';c.shadowBlur=30}const g=c.createLinearGradient(0,m.y,0,m.y+m.h);g.addColorStop(0,on?'#3a0d16':'#1a1014');g.addColorStop(1,on?'#1a0509':'#0c0709');c.fillStyle=g;c.beginPath();c.roundRect(m.x,m.y,m.w,m.h,20);c.fill();c.restore();
    c.strokeStyle=on?'#ff4757':'rgba(255,255,255,.2)';c.lineWidth=on?3:1.5;c.beginPath();c.roundRect(m.x,m.y,m.w,m.h,20);c.stroke()};
  const drawMenu=c=>{c.fillStyle='rgba(6,2,4,.62)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='30px "Russo One",sans-serif';c.fillText(mstep?'HOW FAR DO YOU WANT TO FLY?':'CHOOSE YOUR FLIGHT',W/2,84);
    if(!mstep)MB.forEach((m,i)=>{card(c,m,msel==i);c.fillStyle='#fff';c.font='52px system-ui,sans-serif';c.fillText(m.ic,m.x+m.w/2,m.y+78);c.font='23px "Russo One",sans-serif';c.fillText(m.t,m.x+m.w/2,m.y+124);c.font='14px Outfit,sans-serif';c.fillStyle='#e0c4c9';m.d.forEach((l,j)=>c.fillText(l,m.x+m.w/2,m.y+152+j*20))});
    else{DB.forEach((m,i)=>{card(c,m,dsel==i);c.fillStyle='#fff';c.font='22px "Russo One",sans-serif';c.fillText(m.t,m.x+m.w/2,m.y+46);c.font='42px "Russo One",sans-serif';c.fillStyle='#ff4757';c.fillText(m.km+' km',m.x+m.w/2,m.y+100);
        c.font='14px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('About '+m.min+' minutes',m.x+m.w/2,m.y+134);c.fillText('Cruise at '+commas(m.alt)+' ft',m.x+m.w/2,m.y+156)});
      const b=BACKB;c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,10);c.fill();c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.stroke();c.fillStyle='#fff';c.font='14px "Russo One",sans-serif';c.fillText('← BACK',b.x+b.w/2,b.y+21)}
    c.font='14px Outfit,sans-serif';c.fillStyle='#bbb';c.fillText(touch?'Tap one to start':'Click one, or use ← → and Enter'+(mstep?' · Backspace = back':''),W/2,mstep?374:362);c.textAlign='left'};
  return{w:W,h:H,
    reset(){if(touch&&store.get('plane-tilt',false)&&!tilt.on)tiltOn(true);lvl=0;T=0;mstep=0;warp=1;keys={};stick={x:0,y:0,on:false,ox:0,oy:0};btn=null;ended=false;shake=0;flash=0;spawn();phase='menu';msg=null;if(!aud)aud=makeAudio();aud?.A.resume?.()},
    ended(){ended=true;aud?.update(0,0,0,false,true)},
    destroy(){aud?.stop();aud=null;removeEventListener('devicemotion',onMotion)},
    step(dt){const n=warp>1&&phase=='cruise'&&P.y*FT>1500&&!(P.ck||{}).near?warp:1;if(n==1)warp=1;for(let i=0;i<n;i++)this._sim(dt)},
    _sim(dt){T+=dt;t+=dt;lastStep=performance.now();if(msg)msg.t-=dt;
      if(phase=='crash'){if(t>1.9&&!ended){ended=true;api.end(crashMsg)}return}
      if(phase=='report'){if(t>5)next();return}
      if(phase=='menu'){return}
      if(tilt.on&&tilt.u&&tilt.cal&&!stick.on){const [r,q]=tiltAng(),dz=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);let dq=q-tilt.cal[1];dq=Math.atan2(Math.sin(dq),Math.cos(dq));stick.x=Math.max(-1,Math.min(1,dz(r-tilt.cal[0],.035)/.42));stick.y=Math.max(-1,Math.min(1,dz(dq,.045)/.36))}
      const px=Math.max(-1,Math.min(1,stick.x+(keys['KeyD']?1:0)-(keys['KeyA']?1:0))),py=Math.max(-1,Math.min(1,stick.y+(keys['KeyS']?1:0)-(keys['KeyW']?1:0)));
      P.inX+=(px-P.inX)*Math.min(1,dt*10);P.inY+=(py-P.inY)*Math.min(1,dt*10);P.fa+=(P.flap*.2-P.fa)*Math.min(1,dt*1.5);P.sp=P.sp??P.thr;
      // thrust is all yours: ↑ / Shift = more, ↓ / Ctrl = less, or drag the THRUST lever
      {const tu=keys.ArrowUp||keys.ShiftLeft||keys.ShiftRight||btn=='up',td=keys.ArrowDown||keys.ControlLeft||keys.ControlRight||btn=='down';if(tu||td){P.thr=clamp(P.thr+(tu?.45:-.45)*dt,0,1);P.manT=T}if(!P.eng&&mode!='land')P.thr=Math.min(P.thr,1)}
      P.sp+=Math.max(-dt*.5,Math.min(dt*.3,P.thr-P.sp));
      if(mode!='land'){if(P.eng)P.n1=Math.min(1,P.n1+dt/4);else P.n1=Math.max(0,P.n1-dt/3);
        const ck=P.ck||(P.ck={});if(P.eng&&P.n1>=.97)ck.eng=1;const air=phase=='climb'||phase=='cruise'||phase=='roll';if(P.onRW||air)ck.rw=1;const hd=Math.abs(Math.atan2(Math.sin(P.hdg),Math.cos(P.hdg)));if((P.onRW&&hd<.12&&Math.abs(P.x)<8)||air)ck.line=1;if(ck.line&&P.flap>0)ck.flap=1;if(ck.line&&P.thr>.9)ck.pwr=1;if(air){ck.rot=1;if(!P.gear)ck.gear=1;if(ck.gear&&P.flap==0)ck.fup=1}
        if(mode=='full'&&FL&&air){const b=bFrame(),ha=Math.abs(b.ha),L=lv.L;if(phase=='cruise'&&P.y*FT>=FL.alt-300)ck.alt=1;
          if(phase=='cruise'&&(Math.hypot(b.x,b.z+9000)<2500||(b.z>-9500&&b.z<L&&Math.abs(b.x)<1500&&ha<.6))){ck.near=1;ck.alt=1}
          if(ck.near&&b.z<L&&b.z>-12000&&Math.abs(b.x)<350&&ha<.3)ck.app=1;if(ck.near&&P.gear&&P.gearT>=1)ck.gdn=1;if(ck.near&&P.flap>=2)ck.fdn=1;if(phase=='roll')ck.land=1}}

      if(phase=='fly'&&!P.manF){const ft=P.y*FT,want=ft<1300||P.z>-3500?3:ft<2600||P.z>-7000?2:1;P.afT-=dt;if(P.flap<want&&P.afT<=0){P.flap++;P.afT=1.5;aud?.beep(500,.08,.1,'triangle')}}
      const gt0=P.gearT;P.gearT=Math.max(0,Math.min(1,P.gearT+(P.gear?1:-1)*dt/3));if(gt0<1&&P.gearT==1){aud?.clunk();buzz(20)}
      if(lv.storm){boltT-=dt;flash=Math.max(0,flash-dt*2.5);if(boltT<0){boltT=4+Math.random()*7;flash=1;aud?.thunder()}}
      const vs=VS[P.flap];
      if(phase=='climb'){const ft=P.y*FT;if(P.gear&&ft>60&&!P.gearHint){P.gearHint=1;say('POSITIVE CLIMB','#6cff9a',2,touch?'Raise the landing gear: tap GEAR':'Raise the landing gear: press G')}
        if(P.v<VS[P.flap])stalled0=true;if(ft>=1000){if(mode=='full'){phase='cruise';say('CLIMB TO '+commas(FL.alt)+' FT','#6cff9a',3,'Then follow the red marker to '+FL.to);return}return toDone()}
        if(P.y<=0){if(Math.abs(P.x)<WD/2+6&&P.z<lv.L&&-P.vy<2.5){phase='trun';P.y=0;P.vy=0;P.gam=0;say('TOO EARLY - KEEP ROLLING','#ffc857',1.4,'Wait for more speed, then pull up');}else return crash('The plane sank back to the ground')}}
      if(phase=='fly'||phase=='climb'||phase=='cruise'){const tb=lv.turb;P.tbP+=((Math.random()-.5)*tb*.5-P.tbP)*Math.min(1,dt*2);P.tbR+=((Math.random()-.5)*tb*1.2-P.tbR)*Math.min(1,dt*2);
        // controls work less well when slow (less air over the wings)
        const au=Math.min(1.3,Math.max(.35,(P.v/VS[0])**2)),AS=.1745,AC=AS*1.08,al=P.pitch-P.gam,stalled=al>AC||P.v<vs*.9;
        P.pr+=(py*.2*au-P.pr)*Math.min(1,dt*4);if(stalled)P.pr=Math.min(P.pr,-.07);
        P.pitch=Math.max(-.3,Math.min(.35,P.pitch+(P.pr+P.tbP*.3)*dt));
        const rr=.6*Math.min(1.2,Math.max(.4,P.v/80));if(Math.abs(px)>.05)P.bank+=px*rr*dt;else P.bank-=P.bank*Math.min(1,dt*.9);
        if(stalled)P.bank+=(P.wd||(P.wd=Math.random()<.5?-1:1))*.18*dt;else P.wd=0;P.bank=Math.max(-.6,Math.min(.6,P.bank+P.tbR*dt*.4));
        P.hdg+=G*Math.tan(P.bank)/Math.max(30,P.v)*dt;
        // lift from speed and angle of attack; past the critical angle the wing stalls
        let cl=al/AS;if(al>AC)cl=AC/AS*Math.max(.3,1-(al-AC)*5);let n=(P.v/vs)**2*cl;if(P.y<15)n+=(15-P.y)/15*.06;n=Math.max(-1,Math.min(2.5,n));
        P.gam+=G/Math.max(25,P.v)*(n-Math.cos(P.gam))*dt;P.gam=Math.max(-.6,Math.min(.5,P.gam));
        // drag: body/flaps/gear + drag from making lift (more when slow or turning); engines spool up and down
        const nt=n/Math.max(.8,Math.cos(P.bank)),Dp=P.v*P.v*.0000578*(1+2.75*P.fa+.9*P.gearT),Di=.97*nt*nt*(VS[0]/Math.max(30,P.v))**2;
        P.v=Math.max(22,P.v+(thrust()-Dp-Di-G*Math.sin(P.gam))*dt);
        const [wx,wz]=windV();
        P.x+=(Math.sin(P.hdg)*P.v*Math.cos(P.gam)+wx)*dt;P.z+=(Math.cos(P.hdg)*P.v*Math.cos(P.gam)+wz)*dt;P.vy=P.v*Math.sin(P.gam);P.y+=P.vy*dt;
        if(stalled){stallT-=dt;if(stallT<0){stallT=.3;aud?.beep(520,.18,.12,'square');buzz(25)}}
        const ft=P.y*FT;if(phase=='fly'&&!P.gear&&ft<900&&P.vy<0&&P.z>-4500){P.gear=true;say('GEAR DOWN','#6cff9a',1.4,'The landing gear came down by itself');aud?.beep(300,.1,.1,'triangle')}if(callNext<CALLS.length&&ft<=CALLS[callNext]&&(phase!='cruise'||(Math.abs(P.x)<2000&&P.z>-8000&&P.z<lv.L))){if(P.vy<0&&!(msg&&msg.t>0&&msg.sub)){say(String(CALLS[callNext]),'#6cff9a',.7);aud?.beep(880,.08,.08)}callNext++}
        if(phase=='climb'){}else if(P.y<=0)touchdown();else if(phase=='fly'&&P.z>lv.L-200&&P.y>25){say('GO AROUND','#ffc857',2.4,'You were too high - try this landing again');const keepMsg=msg;spawn();msg=keepMsg}
        if(FL&&(phase=='climb'||phase=='cruise')){const L=lv.L,a=FL.fr==0?[P.x,P.z]:toA(P.x,P.z),b=FL.fr==1?[P.x,P.z]:toB(P.x,P.z),dA=Math.hypot(a[0],a[1]-L/2),dB=Math.hypot(b[0],b[1]-L/2);if(FL.fr==0&&dB<dA-400)swapF(1);else if(FL.fr==1&&dA<dB-400)swapF(0)}}
      else if(phase=='trun'){P.y=0;P.vy=0;P.bank+=(0-P.bank)*Math.min(1,dt*3);
        const kt=P.v*KT,onRW=Math.abs(P.x)<WD/2&&P.z>-10&&P.z<lv.L,paved=isPaved(P.x,P.z);P.onRW=onRW;
        P.hdg+=px*(P.v<25?.5:.14)*dt*Math.min(1,P.v/3);
        const brake=(keys.Space||keys.KeyB||btn=='brake')?3.4:0,grass=paved?0:(2.5+P.v*.08),th0=thrust();
        const drag=P.v*P.v*.0000578*(1+2.75*P.fa+.9)+.2+.25*Math.max(0,1-P.v/15)+grass+brake;P.v=Math.max(0,P.v+(th0-drag)*dt);if(P.v<.05&&th0<drag)P.v=0;P.x+=Math.sin(P.hdg)*P.v*dt;P.z+=Math.cos(P.hdg)*P.v*dt;
        if(!paved){P.grassT+=dt;if(P.grassT>2.5&&P.v>4)return crash('You drove too far onto the grass')}else P.grassT=0;
        for(const pk of PARK)if(Math.hypot(pk.x-P.x,pk.z-P.z)<26)return crash('You hit a parked plane');
        if(P.x>238&&P.z>835&&P.z<1265)return crash('You hit the terminal');
        const vr=VS[P.flap]*1.1,can=onRW&&P.v>vr*.92;P.pitch=clamp(P.pitch+(can&&py>0?py*.16:-.12)*dt,0,.3);
        if(onRW&&P.v>=vr&&P.v-dt*4<vr)say('ROTATE!','#6cff9a',2,touch?'Drag up to lift the nose':'Hold S to lift the nose');
        if(P.pitch>.21)return crash('Tail strike! You pulled up too hard');
        if(onRW&&P.v>=VS[P.flap]*1.04&&P.pitch>10*(VS[P.flap]/P.v)**2*Math.PI/180+.012){phase='climb';t=0;lo={x:P.x,z:P.z};P.y=.4;P.gam=.03;P.vy=1;P.gearHint=0;say('LIFT OFF!','#6cff9a',1.6,'Climb to 1,000 ft');aud?.beep(880,.1,.1)}
        if(P.z>lv.L+40&&Math.abs(P.x)<WD)crash('You ran out of runway! Pull up when it says ROTATE')}
      else if(phase=='roll'){P.y=0;P.vy=0;P.pitch+=(0-P.pitch)*Math.min(1,dt*1.5);P.bank+=(0-P.bank)*Math.min(1,dt*3);P.hdg+=px*.14*dt*Math.min(1,P.v/30);
        const brake=(keys.Space||keys.KeyB||btn=='brake')?5.5:P.thr<.15?3.6:P.z>lv.L-500?3:0,drag=P.v*P.v*.0006*(1+P.flap*.22)+.3;
        P.v=Math.max(0,P.v+(thrust()-drag-brake)*dt);P.x+=Math.sin(P.hdg)*P.v*dt;P.z+=Math.cos(P.hdg)*P.v*dt;
        if(Math.abs(P.x)>WD/2+14)crash('You ran off the side of the runway');else if(P.z>lv.L+40)crash('You ran off the end of the runway');else if(P.v<1.5)finish()}},
    key(k,down){keys[k]=down;if(!down)return;aud?.A.resume?.();if(k=='KeyM')setMute(!muted);if(k=='KeyC')cycleCam();
      if(phase=='menu'){const sel=mstep?dsel:msel,set=v=>{if(mstep)dsel=v;else msel=v};if(k=='ArrowLeft'||k=='ArrowUp')set((sel+2)%3);if(k=='ArrowRight'||k=='ArrowDown')set((sel+1)%3);const dg=k=='Digit1'?0:k=='Digit2'?1:k=='Digit3'?2:-1;if(dg>=0)set(dg);
        if((k=='Backspace'||k=='Escape')&&mstep){mstep=0;return}if(k=='Enter'||k=='Space'||dg>=0){if(mstep)pickDist(dsel);else pickMode(msel)}return}
      if(phase=='report'){if((k=='Space'||k=='Enter')&&t>.8)next();return}if(phase!='fly'&&phase!='roll'&&phase!='trun'&&phase!='climb'&&phase!='cruise')return;
      if(k=='KeyT'&&mode=='full'){if(phase=='cruise'&&P.y*FT>1500&&!(P.ck||{}).near){warp=warp>=4?1:warp*2;say(warp>1?'TIME ×'+warp:'NORMAL TIME','#fff',1.2,warp>1?'Press T again to change':'')}else say('TIME SPEED-UP','#ffc857',1.6,'Works when cruising above 1,500 ft, before the red marker')}
      if(k=='KeyE'&&mode!='land'&&phase=='trun')togEng();if(k=='KeyH'){showCk=!showCk;store.set('plane-ck',showCk)}if(k=='KeyG'&&(phase=='fly'||phase=='climb'||phase=='cruise')){P.gear=!P.gear;aud?.beep(300,.1,.1,'triangle')}if(k=='KeyF'){P.manF=1;P.flap=(P.flap+1)%4;aud?.beep(500,.08,.1,'triangle')}if(k=='KeyR'&&P.flap>0)P.flap--},
    ptr(type,x,y){aud?.A.resume?.();
      if(phase=='menu'){if(type!='down'&&type!='move')return;const L=mstep?DB:MB;for(const [i,m] of L.entries())if(hit(m,x,y)){if(type=='down'){if(mstep)pickDist(i);else pickMode(i)}else if(mstep)dsel=i;else msel=i;return}if(type=='down'&&mstep&&hit(BACKB,x,y))mstep=0;return}
      if(camMode!=0&&phase!='report'&&phase!='menu'){const tY=y=>clamp((TS.y+TS.h-16-y)/(TS.h-32),0,1);
        if(type=='down'&&inR(TS,x,y)){drag='thr';P.thr=tY(y);P.manT=T;return}if(type=='move'&&drag=='thr'){P.thr=tY(y);P.manT=T;return}}
      if(camMode==0&&phase!='report'){
        if(type=='down'){if(inR(CB.thr,x,y)){drag='thr';P.thr=clamp((CB.thr.y+CB.thr.h-14-y)/(CB.thr.h-24),0,1);P.manT=T;return}
          if(inR(CB.flp,x,y)&&phase!='crash'){P.manF=1;const nf=clamp(Math.round((y-CB.flp.y-14)/((CB.flp.h-38)/3)),0,3);P.flap=nf==P.flap?(P.flap+1)%4:nf;drag='flp2';aud?.beep(500,.08,.1,'triangle');return}
          if(inR(CB.gear,x,y)){if(phase=='fly'||phase=='climb'||phase=='cruise'){P.gear=!P.gear;aud?.beep(300,.1,.1,'triangle')}else say('GEAR STAYS DOWN','#ffd34a',1.4,'You can only raise the gear in the air');return}
          if(inR(CB.brk,x,y)){btn='brake';return}}
        if(type=='move'&&drag=='thr'){P.thr=clamp((CB.thr.y+CB.thr.h-14-y)/(CB.thr.h-24),0,1);P.manT=T;return}
        if(type=='move'&&drag=='flp2'){const nf=clamp(Math.round((y-CB.flp.y-14)/((CB.flp.h-38)/3)),0,3);if(nf!=P.flap){P.flap=nf;P.manF=1;aud?.beep(520,.05,.08,'triangle')}return}}
      if(type=='down'){const sw=camMode==0?null:swAt(x,y);if(sw&&phase!='report'){sw.on=sw.on?0:1;aud?.beep(sw.on?900:600,.04,.08,'square');if(sw.id=='belt'&&sw.on)aud?.beep(1200,.25,.1,'sine');return}
        if(false&&Math.abs(x-(340+30))<10&&Math.abs(y-(PY-24))<10){hdgBug=hdgBug==null?((P.hdg*180/Math.PI)%360+360)%360:hdgBug;drag={k:'hdg',x0:x,b0:hdgBug};return}
        const b=BTN.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(b&&b.id=='cam'){btn='cam';cycleCam();return}if(b&&b.id=='tilt'&&touch){if(tilt.on)tiltOff();else tiltOn();return}
        if(phase=='report'){if(t>.8)next();return}
        if(b){btn=b.id;if(b.id=='flaps'&&phase!='report'&&phase!='crash'){P.manF=1;const nf=clamp(Math.round((y-410)/9),0,3);P.flap=nf==P.flap?(P.flap+1)%4:nf;drag='flaps';aud?.beep(500,.08,.1,'triangle');return}if(phase!='fly'&&phase!='roll'&&phase!='trun'&&phase!='climb'&&phase!='cruise')return;if(b.id=='eng'&&mode!='land'&&phase=='trun')togEng();if(b.id=='gear'&&(phase=='fly'||phase=='climb'||phase=='cruise')){P.gear=!P.gear;aud?.beep(300,.1,.1,'triangle')}if(b.id=='flaps'){P.manF=1;const nf=clamp(Math.round((y-410)/9),0,3);P.flap=nf==P.flap?(P.flap+1)%4:nf;drag='flaps';aud?.beep(500,.08,.1,'triangle')}if(b.id=='up'){P.thr=Math.min(1,P.thr+.05);P.manT=T}if(b.id=='down'){P.thr=Math.max(0,P.thr-.05);P.manT=T}return}
        if(y<(camMode==0?H-92:PY))stick={on:true,ox:x,oy:y,x:0,y:0};return}
      if(type=='move'&&drag&&drag.k=='hdg'){hdgBug=((drag.b0+(x-drag.x0)*1.5)%360+360)%360;return}
      if(type=='move'&&drag=='flaps'){const nf=clamp(Math.round((y-410)/9),0,3);if(nf!=P.flap){P.flap=nf;P.manF=1;aud?.beep(520,.05,.08,'triangle')}return}
      if(type=='move'&&stick.on){stick.x=Math.max(-1,Math.min(1,(x-stick.ox)/70));stick.y=Math.max(-1,Math.min(1,-(y-stick.oy)/70));return}
      if(type=='up'){btn=null;drag=null;stick={on:false,ox:0,oy:0,x:0,y:0}}},
    _S:()=>({sx:stick.x,sy:stick.y,tilt:tilt.on,vs:P.vy,bank:P.bank,gam:P.gam,brg:FL&&P.ck&&P.ck.rot?mTarget().brg:0,...(FL?(b=>({bx:b.x|0,bz:b.z|0,bha:b.ha}))(bFrame()):{}),fr:FL?FL.fr:-1,ck:P.ck,warp,dist:FL&&P.ck?Math.round(mTarget().d):0,sp:+(P.sp||0).toFixed(2),hdg:P.hdg,thr:P.thr,flap:P.flap,gear:P.gear,eng:P.eng,n1:P.n1,phase,mode,v:P.v*KT|0,ft:P.y*FT|0,pitch:+P.pitch.toFixed(3),z:P.z|0,x:+P.x.toFixed(1)}),
    draw(c,dt){if(!P)return;if(!LOW&&dt>0&&dt<.5){pfA+=dt;pfN++;if(pfN>=90){if(pfA/pfN>.027)LOW=true;pfA=0;pfN=0}}if(aud){const e=mode=='land'?1:(P.eng?P.n1:0);aud.update(Math.max(.03,P.sp??P.thr)*e,P.v,lv.rain||0,performance.now()-lastStep<250&&!ended&&phase!='report'&&phase!='crash'&&!(mode!='land'&&e<.05),camMode<2)};render(c,dt)}};
}

CRIMZO.add({id:'plane',ctl:{pc:[['Choose','🛬 Landing · 🛫 Take off · 🌍 Full flight'],['W / S','Nose down / nose up'],['A / D','Turn the plane'],['↑ / ↓ (or Shift / Ctrl)','More / less THRUST, it is all up to you'],['E','Start the engine (take-off, full flight)'],['T','Speed up time (full flight)'],['F · R · G · C','Flaps down · flaps up · gear · camera']],touch:[['Choose','🛬 Landing · 🛫 Take off · 🌍 Full flight'],['📱 TILT','Tip the phone to fly (or drag the sky)'],['START ENGINE','Take-off: start the engine'],['Drag the sky','Steer the plane'],['THRUST lever','Drag it up for more power, down for less'],['FLAPS · GEAR · BRAKE','Tap them at the bottom'],['CAMERA','Change view']]},name:'Plane Pilot',cat:'Flying',make:plane,
  blurb:'A real flight simulator: take off, land, or fly gate to gate between two airports. Fly a jet from the cockpit, a passenger window or a chase camera, and touch down gently on the runway.',
  how:'First choose LANDING, TAKE OFF or FULL FLIGHT. You control the THRUST yourself (↑ / ↓ or drag the lever), plus steering, pitch, flaps, gear and brakes. FULL FLIGHT: choose CLOSE (15 km), MEDIUM (40 km) or FAR (80 km). Start at the gate, take off, climb to the cruise height, then follow the red marker to the approach point, line up with the runway and land at the other airport. Press T while cruising to speed up time. Tilt the nose with W / S (S pulls the nose up, like a real plane), turn with A / D, and change THRUST is all yours: push it up to go faster, pull it down to slow down. On a phone or iPad, drag on the screen like a joystick. In LANDING mode, you set the THRUST yourself (↑ ↓), and use F (flaps), G (gear) and B (brake). TAKE OFF: you start parked at the gate with the engine off and nothing is done for you. Press E to start the engine, add a little power with ↑, and follow the yellow line to the runway (taxi under 30 kt, B to brake, stay off the grass). Line up on the white centre line, set the flaps with F, then hold ↑ for full power. When it says ROTATE hold S to lift the nose (not too hard, or the tail hits the runway). Raise the gear with G, the flaps with R, and climb to 1,000 ft. LANDING: keep the green circle on the runway and the 4 lights beside it at 2 white + 2 red, then gently raise the nose just before you touch down. Press C or CAMERA to switch between 7 views: cockpit, passenger window, chase, runway, under the plane, side and top. Every landing gets harder: sunset, night, fog, rain and then a thunderstorm.',score:'Score',
  art:()=>frame('plane',
    `<rect width="320" height="120" fill="#ff9e64" opacity=".35"/><circle cx="250" cy="100" r="22" fill="#ffd28a" opacity=".8"/>
     <path d="M0 112 L40 96 L80 108 L120 92 L170 110 L220 96 L270 108 L320 98 V112Z" fill="#7d6a8a" opacity=".6"/>
     <rect y="112" width="320" height="88" fill="#3e5a30"/><path d="M150 112 L170 112 L250 200 L70 200Z" fill="#45474c"/>
     <path d="M159.4 114 L160.6 114 L161 124 L159 124Z M158.6 130 L161.4 130 L162.4 146 L157.6 146Z M157.4 154 L162.6 154 L164.6 180 L155.4 180Z" fill="#eee"/>
     <rect x="230" y="96" width="14" height="16" fill="#b9b6b0"/><rect x="248" y="88" width="10" height="24" fill="#8d8f96"/><rect x="70" y="100" width="16" height="12" fill="#c9a98a"/>
     <g transform="translate(160 70)"><path d="M-6 0 Q0 -5 6 0 L6 4 Q0 7 -6 4Z" fill="#f4f4f7"/><path d="M-6 2 L-62 14 L-62 17 L-6 7Z M6 2 L62 14 L62 17 L6 7Z" fill="#cdd0d6"/><rect x="-26" y="9" width="7" height="6" rx="2" fill="#dedfe4"/><rect x="19" y="9" width="7" height="6" rx="2" fill="#dedfe4"/><path d="M-1 -2 L1 -2 L2 -22 L-2 -22Z" fill="#cd1928"/><path d="M-6 3 H6" stroke="#cd1928" stroke-width="1.5"/></g>`,'#2a1a2a','#0b0507')
});
