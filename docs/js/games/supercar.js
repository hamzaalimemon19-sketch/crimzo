// Crimzo GT: a 3D supercar racer. Five smooth circuits, a luxury leather-and-chrome cockpit, five rival supercars, three laps,
// start lights, a garage (paint, wheels, tyres, wing, gearing) and nine camera angles.
function supercar(api){
  const W=960,H=540,TAU=Math.PI*2,{lg,rg}=GFX,HW=10,LAPS=3,NC=10;let F=620,FT=620;
  const mk=(w,h,fn)=>GFX.mk(w,h,fn);
  // ---------- circuits ----------
  const TR=[
    {name:'Lakeside Loop',sub:'Sunny lake road · fast sweepers',lvl:'EASY',sky:['#2a78d8','#cfe8ff'],grass:['#5aa040','#4a8a34'],hz:'#a8c8d8',sun:1,
      pts:[[0,0],[0,115],[0,231],[0,346],[-118,395],[-164,516],[-266,622],[-393,527],[-487,469],[-644,484],[-688,356],[-636,225],[-744,114],[-763,-36],[-569,-50],[-473,-82],[-412,-261],[-273,-267],[-189,-126],[-101,-66]]},
    {name:'Golden Hills',sub:'Sunset hills · flowing bends',lvl:'EASY',sky:['#3a2a78','#ffb070'],grass:['#7a9a3a','#66842e'],hz:'#e8b080',sunset:1,
      pts:[[0,0],[0,131],[0,263],[0,394],[-100,481],[-230,487],[-333,452],[-451,548],[-579,515],[-665,413],[-858,320],[-833,141],[-638,53],[-592,-68],[-468,-105],[-348,2],[-241,-92],[-77,-125]]},
    {name:'Midnight Harbour',sub:'Night city by the sea',lvl:'MEDIUM',sky:['#02040c','#1a1a4a'],grass:['#1c2a24','#16221c'],hz:'#1a1a4a',night:1,city:1,
      pts:[[0,0],[0,127],[0,254],[0,381],[-139,425],[-166,539],[-258,605],[-371,571],[-498,638],[-666,653],[-729,508],[-787,382],[-855,245],[-729,128],[-591,83],[-564,-31],[-471,-96],[-358,-63],[-231,-130],[-63,-144]]},
    {name:'Canyon Run',sub:'Red rock canyon · tight turns',lvl:'HARD',sky:['#3a7ad0','#f6d6a8'],grass:['#c89a62','#b88a52'],hz:'#e2b888',sun:1,desert:1,
      pts:[[0,0],[0,117],[0,233],[0,350],[-59,468],[-188,505],[-326,410],[-406,395],[-520,477],[-625,438],[-659,326],[-758,258],[-877,150],[-845,13],[-758,-92],[-698,-210],[-570,-247],[-431,-152],[-352,-137],[-237,-219],[-133,-181],[-98,-69]]},
    {name:'Alpine Pass',sub:'Snowy mountains · slippery',lvl:'EXPERT',sky:['#8e98a8','#e2e7ee'],grass:['#e8edf3','#dce3eb'],hz:'#d4dbe4',snow:1,
      pts:[[0,0],[0,84],[0,167],[0,251],[-87,291],[-96,385],[-145,472],[-241,471],[-327,466],[-427,500],[-523,467],[-553,360],[-579,277],[-649,209],[-653,117],[-570,50],[-538,-18],[-554,-151],[-491,-252],[-369,-217],[-279,-151],[-200,-143],[-123,-116],[-77,-48]]}];
  const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)};
  const build=T=>{const P=T.pts,n=P.length,raw=[];for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<40;k++){const t=k/40;raw.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
    // resample every 5 m
    const S=[];let acc=0;S.push(raw[0]);for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];let L=Math.hypot(b[0]-a[0],b[1]-a[1]),px=a[0],pz=a[1];while(acc+L>=5){const k=(5-acc)/L;px+=(b[0]-px)*k;pz+=(b[1]-pz)*k;S.push([px,pz]);L-=5-acc;L=Math.hypot(b[0]-px,b[1]-pz);acc=0}acc+=L}
    if(Math.hypot(S[S.length-1][0]-S[0][0],S[S.length-1][1]-S[0][1])<2.5)S.pop();
    const N=S.length,seg=S.map((p,i)=>{const q=S[(i+1)%N],o=S[(i-1+N)%N],dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz);return{x:p[0],z:p[1],tx:dx/l,tz:dz/l,nx:dz/l,nz:-dx/l}});
    for(let i=0;i<N;i++){const a=seg[(i-2+N)%N],b=seg[(i+2)%N];let d=Math.atan2(b.tx,b.tz)-Math.atan2(a.tx,a.tz);while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;seg[i].k=d/20}
    for(let i=0;i<N;i++){let m=0;for(let j=-3;j<=3;j++)m+=Math.abs(seg[(i+j+N)%N].k);seg[i].kerb=m/7>.012;
      // racing line: drift to the inside of the curve ahead
      let s=0;for(let j=0;j<10;j++)s+=seg[(i+j)%N].k;seg[i].line=clamp(-s*40,-1,1)*HW*.4}
    for(let r=0;r<3;r++)for(let i=0;i<N;i++)seg[i].line=(seg[(i-1+N)%N].line+seg[i].line*2+seg[(i+1)%N].line)/4;
    // scenery
    const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(T.name.length*999+7),obj=[];
    const far=(x,z,m)=>{for(let i=0;i<N;i+=2){if(Math.hypot(seg[i].x-x,seg[i].z-z)<m)return false}return true};
    for(let k=0;k<(T.city?200:360);k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+20+R()*110,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+18))obj.push({k:'tree',x,z,v:(R()*3)|0,s:(T.desert?.6:.8)+R()*.6})}
    for(let k=0;k<(T.city?150:280);k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+15+R()*16,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+14))obj.push({k:'bush',x,z,v:(R()*3)|0,s:.7+R()*.7})}
    if(T.desert)for(let k=0;k<40;k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+60+R()*120,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+50))obj.push({k:'bld',x,z,w:20+R()*30,h:14+R()*26,d:20+R()*30,a:R()*TAU,c:['#b8683a','#c87a48','#a85a32'][(R()*3)|0],rock:1})}
    // town buildings beside every (non-desert) track: a near row of houses and shops, and taller blocks further out
    if(!T.desert){const PAL=T.city?['#d8b49a','#c88a6a','#9aa6b8','#e0d0b8','#b8c4d0','#a86a5a']:['#e8dcc8','#d8b49a','#c8907a','#b8c0c8','#e0c8a8','#a8b8a0'];
      for(let k=0;k<(T.city?40:34);k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+34+R()*40,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+28))obj.push({k:'bld',x,z,w:10+R()*10,h:9+R()*(T.city?26:9),d:10+R()*8,a:Math.atan2(s.tx,s.tz),c:PAL[(R()*PAL.length)|0]})}
      for(let k=0;k<(T.city?60:40);k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+110+R()*150,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+90))obj.push({k:'bld',x,z,w:16+R()*22,h:(T.city?30:16)+R()*(T.city?70:40),d:16+R()*18,a:R()*TAU,c:PAL[(R()*PAL.length)|0]})}}
    if(T.city)for(let k=0;k<60;k++){const i=(R()*N)|0,s=seg[i],side=R()<.5?-1:1,d=HW+40+R()*70,x=s.x+s.nx*d*side,z=s.z+s.nz*d*side;if(far(x,z,HW+30))obj.push({k:'bld',x,z,w:14+R()*16,h:18+R()*50,d:14+R()*16,a:R()*TAU,c:['#d8b49a','#c88a6a','#9aa6b8','#e0d0b8'][(R()*4)|0]})}
    for(let i=4;i<N;i+=(T.night?9:24)){const s=seg[i];if(T.night)obj.push({k:'lamp',x:s.x+s.nx*(HW+9),z:s.z+s.nz*(HW+9)});else if(i<N-10&&R()<.85)obj.push({k:'board',x:s.x-s.nx*(HW+11),z:s.z-s.nz*(HW+11),a:Math.atan2(s.tx,s.tz),ad:(i*7)%8})}
    {const L2=46,step=Math.max(4,Math.round(L2/5));for(let i=2;i<N;i+=step){const s=seg[i];for(const sd of[-1,1]){const px=s.x-s.nx*sd*(HW+24),pz=s.z-s.nz*sd*(HW+24),tl=Math.hypot(s.tx,s.tz)||1,ux=s.tx/tl,uz=s.tz/tl;
        if(far(px,pz,HW+18)&&far(px+ux*21,pz+uz*21,HW+9)&&far(px-ux*21,pz-uz*21,HW+9)){const ax=(px-s.x)/(HW+24),az=(pz-s.z)/(HW+24);obj.push({k:'stand',x:px,z:pz,a:Math.atan2(az,-ax)});break}}}
      // clear trees and small things out of the way of the grandstands
      const ST=obj.filter(o=>o.k=='stand');for(let i=obj.length-1;i>=0;i--){const o=obj[i];if(o.k=='stand'||o.k=='board'||o.k=='gantry'||o.pit||o.x==null)continue;if(ST.some(t=>Math.hypot(t.x-o.x,t.z-o.z)<30))obj.splice(i,1)}}
    obj.push({k:'gantry',i:2});{const s=seg[18];obj.push({k:'bld',x:s.x+s.nx*(HW+24),z:s.z+s.nz*(HW+24),w:12,h:7,d:70,a:Math.atan2(s.tx,s.tz),c:'#e8e8ee',pit:1})}
    const tv=[];for(let i=0;i<N;i+=26){const s=seg[i],side=s.k>0?-1:1;tv.push({x:s.x+s.nx*side*(HW+20),y:7,z:s.z+s.nz*side*(HW+20)})}
    let len=N*5;return{...T,seg,N,obj,tv,len}};
  for(const t of TR)t.lvl=t.lvl||(t.night?'MEDIUM':'EASY');TR[1].lvl='MEDIUM';
  for(const t of TR)t.grassL=GFX.shade(t.grass[1],.07).replace(/rgb\((\d+),(\d+),(\d+)\)/,(m,r,g,b)=>'#'+[r,g,b].map(v=>(+v).toString(16).padStart(2,'0')).join(''));
  const TRK=TR.map(build);
  // ---------- sprites ----------
  const TREE=[0,1,2].map(v=>RFX.tree(160,240,v));
  const CACT=[0,1,2].map(v=>mk(160,240,c=>{if(v<2){c.fillStyle=lg(c,60,0,100,0,[[0,'#4a8a3a'],[.5,'#6aaa4a'],[1,'#3a7030']]);c.beginPath();c.roundRect(66,40,28,200,14);c.fill();c.beginPath();c.roundRect(30,100,22,70,11);c.fill();c.fillRect(30,150,40,16);c.beginPath();c.roundRect(110,70,22,80,11);c.fill();c.fillRect(90,130,40,16)}
    else{c.fillStyle=rg(c,70,170,10,80,[[0,'#d8a070'],[1,'#8a5a36']]);c.beginPath();c.ellipse(80,200,70,40,0,0,TAU);c.fill();c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(90,215,60,20,0,0,TAU);c.fill()}}));
  const BUSH=[0,1,2].map(v=>mk(140,80,c=>{const cols=[['#2a6a2a','#3e8a34','#6ab84a'],['#1f5a2c','#2e7a3a','#58a050'],['#3a6a1a','#5a8a2a','#8ab84a']][v];for(let k=0;k<11;k++){const x=22+k*9+Math.sin(k*2.1)*6,y=48+Math.cos(k*1.7)*10,r=18+(k*7%9);c.fillStyle=rg(c,x-6,y-8,2,r,[[0,cols[2]],[.6,cols[1]],[1,cols[0]]]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
    if(v==1){c.fillStyle='#ff5a7a';for(let k=0;k<12;k++){c.beginPath();c.arc(24+k*8,38+Math.sin(k*3)*10,2.6,0,TAU);c.fill()}}}));
  const BUSHD=BUSH.map(t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(170,120,60,.62)';c.fillRect(0,0,t.width,t.height)}));
  const SNOWIFY=t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(235,242,250,.35)';c.fillRect(0,0,t.width,t.height);c.fillStyle='#f6f9fc';for(let k=0;k<60;k++){const x=(k*37)%t.width,y=(k*53)%(t.height*.7);c.beginPath();c.ellipse(x,y,9,4,0,0,TAU);c.fill()}});
  const TREES=TREE.map(SNOWIFY),BUSHS=BUSH.map(SNOWIFY);
  const BUSHN=BUSH.map(t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(4,8,20,.66)';c.fillRect(0,0,t.width,t.height)}));
  const TREEN=TREE.map(t=>mk(t.width,t.height,c=>{c.drawImage(t,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(4,8,20,.66)';c.fillRect(0,0,t.width,t.height)}));
  const DCLOUD=mk(400,110,c=>{for(let i=0;i<12;i++){const x=30+i*31,y=66-Math.sin(i/11*Math.PI)*24,r=24+Math.sin(i/11*Math.PI)*22;c.fillStyle=rg(c,x,y-r*.5,2,r,[[0,'rgba(150,158,170,.95)'],[1,'rgba(90,98,110,.9)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}});
  const CLOUD=mk(260,80,c=>{for(let i=0;i<9;i++){const x=30+i*25,y=48-Math.sin(i/8*Math.PI)*20,r=18+Math.sin(i/8*Math.PI)*16;c.fillStyle=rg(c,x-r*.3,y-r*.4,2,r,[[0,'rgba(255,255,255,.95)'],[1,'rgba(230,236,248,.85)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}});
  const GLOW=GFX.glow('rgba(255,236,190,.9)',64),NGLOW=GFX.glow('rgba(70,150,255,.95)',48),RGLOW=GFX.glow('rgba(255,40,50,.95)',48),SMK=GFX.glow('rgba(220,220,220,.7)',64);
  // crowd: rows of little people (head, hair, shirt, arms, some flags and caps); pose 1 = cheering
  const CRW=(()=>{let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;const SK=['#f1c7a3','#e0ac84','#c68a62','#8d5a3b','#5e3a24','#f6d7bd'],HR=['#1a1410','#3a2416','#6b4423','#c99a4a','#2a2a2a','#8a3a1a'],SH=['#e11d2e','#ffffff','#1a5ad8','#ffd34a','#14141a','#2ac46a','#ff8a1a','#e11d2e','#9b5cff','#e8e8ee'];
    const out=[];for(let vr=0;vr<4;vr++){const ppl=[];for(let i=0;i<12;i++)ppl.push({x:i*16+8+(rn()-.5)*3,h:rn()*4,sk:SK[rn()*SK.length|0],hr:HR[rn()*HR.length|0],sh:SH[rn()*SH.length|0],cap:rn()<.2,flag:rn()<.14,up:rn()<.65,one:rn()<.3,fc:SH[rn()*SH.length|0]});
      const pose=[];for(let ps=0;ps<2;ps++)pose.push(mk(192,56,c=>{for(const p of ppl){const x=p.x,top=14+p.h,ch=ps&&p.up;
        c.fillStyle='#24262e';c.fillRect(x-4,top+26,3.5,16);c.fillRect(x+.5,top+26,3.5,16);
        c.fillStyle=p.sh;c.beginPath();c.roundRect(x-5.5,top+9,11,18,3.5);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x+2,top+10,3,16);
        c.strokeStyle=p.sh;c.lineWidth=3;c.lineCap='round';
        if(ch){c.beginPath();c.moveTo(x-4.5,top+11);c.lineTo(x-7,top+2);if(!p.one){c.moveTo(x+4.5,top+11);c.lineTo(x+7,top+2)}else{c.moveTo(x+4.5,top+11);c.lineTo(x+6,top+22)}c.stroke();c.fillStyle=p.sk;c.beginPath();c.arc(x-7,top+1,1.8,0,TAU);if(!p.one)c.arc(x+7,top+1,1.8,0,TAU);c.fill();
          if(p.flag){c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(x-7,top+2);c.lineTo(x-8,top-12);c.stroke();c.fillStyle=p.fc;c.beginPath();c.moveTo(x-8,top-12);c.quadraticCurveTo(x-1,top-14,x+5,top-11);c.lineTo(x+5,top-5);c.quadraticCurveTo(x-1,top-8,x-8,top-6);c.fill()}}
        else{c.beginPath();c.moveTo(x-5,top+11);c.lineTo(x-6,top+23);c.moveTo(x+5,top+11);c.lineTo(x+6,top+23);c.stroke();c.fillStyle=p.sk;c.beginPath();c.arc(x-6,top+24,1.6,0,TAU);c.arc(x+6,top+24,1.6,0,TAU);c.fill()}
        c.fillStyle=p.sk;c.fillRect(x-1.5,top+6,3,4);c.beginPath();c.arc(x,top+3.5,4,0,TAU);c.fill();
        c.fillStyle=p.cap?p.fc:p.hr;c.beginPath();c.arc(x,top+2.6,4.2,Math.PI*1.05,Math.PI*1.95);c.fill();if(p.cap){c.fillRect(x-1,top-.2,6.5,1.6)}
        c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-2,top+3,1,1.2);c.fillRect(x+1,top+3,1,1.2)}}));
      pose.push(...pose.map(im=>mk(192,56,c=>{c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(0,0,20,.55)';c.fillRect(0,0,192,56)})));out.push(pose)}return out})();
  const CROWD=CRW[0][0],CROWD2=CRW[0][1];
  const ADS=[['#e11d2e','#fff','CRIMZO'],['#14141a','#ffd34a','TURBO FUEL'],['#1a5ad8','#fff','BLUE WAVE'],['#ffd34a','#14141a','SUNNY COLA'],['#1aa86a','#fff','GREEN GRIP TYRES'],['#fff','#e11d2e','RACE DAY!'],['#7a2ad8','#fff','VOLT ENERGY'],['#ff8a1a','#14141a','ROCKET OIL']].map(([b,f,t])=>mk(256,48,c=>{c.fillStyle=b;c.fillRect(0,0,256,48);c.fillStyle=f;c.fillRect(0,0,256,4);c.fillRect(0,44,256,4);c.font='900 '+(t.length>11?22:30)+'px Arial';c.textAlign='center';c.fillText(t,128,35)}));
  // ---------- 3D ----------
  let cam={x:0,y:5,z:-10,yaw:0,p:.1},cy,sy,cp,sp;
  const setCam=()=>{cy=Math.cos(cam.yaw);sy=Math.sin(cam.yaw);cp=Math.cos(cam.p);sp=Math.sin(cam.p)};
  const toC=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,xr=dx*cy-dz*sy,zr=dx*sy+dz*cy;return[xr,dy*cp+zr*sp,zr*cp-dy*sp]};
  const pr=q=>[W/2+q[0]/q[2]*F,H/2-q[1]/q[2]*F];
  const clipNear=pts=>{const out=[],N=.3;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a[2]>=N,ib=b[2]>=N;if(ia)out.push(a);if(ia!=ib){const k=(N-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,N])}}return out};
  const polyC=(c,cp_)=>{const p=clipNear(cp_);if(p.length<3)return false;c.beginPath();for(let i=0;i<p.length;i++){const[x,y]=pr(p[i]);i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();return true};
  const shade=(hex,f)=>GFX.shade(hex,f);
  // ---------- car model: lofted monocoque, sidepods, airbox, wings, halo, suspension ----------
  const LIGHT=(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})([.45,.8,-.35]);
  const MESH=[];
  let GT='body';
  const addPart=(faces,cen)=>{for(const f of faces){const pts=f.pts;let nx=0,ny=0,nz=0;for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
      const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const c=[0,1,2].map(q=>pts.reduce((s,p)=>s+p[q],0)/pts.length);
      if(nx*(c[0]-cen[0])+ny*(c[1]-cen[1])+nz*(c[2]-cen[2])<0){nx=-nx;ny=-ny;nz=-nz}MESH.push({pts,n:[nx,ny,nz],c,k:f.k,small:f.small,g:GT})}};
  const sec=(z,hw,yb,yt,tw=.55,bw=.85)=>({z,p:[[-bw*hw,yb],[-hw,yb+(yt-yb)*.35],[-hw*.9,yb+(yt-yb)*.78],[-tw*hw,yt],[tw*hw,yt],[hw*.9,yb+(yt-yb)*.78],[hw,yb+(yt-yb)*.35],[bw*hw,yb]]});
  const loft=(S,key,cap=[1,1],ox=0)=>{const f=[];let cen=[0,0,0],n=0;for(const q of S)for(const p of q.p){cen[0]+=p[0]+ox;cen[1]+=p[1];cen[2]+=q.z;n++}cen=cen.map(v=>v/n);
    for(let a=0;a<S.length-1;a++)for(let j=0;j<8;j++){const A=S[a],B=S[a+1],j2=(j+1)%8;f.push({pts:[[A.p[j][0]+ox,A.p[j][1],A.z],[A.p[j2][0]+ox,A.p[j2][1],A.z],[B.p[j2][0]+ox,B.p[j2][1],B.z],[B.p[j][0]+ox,B.p[j][1],B.z]],k:key(a,j)})}
    if(cap[0])f.push({pts:S[0].p.map(p=>[p[0]+ox,p[1],S[0].z]),k:key(-1,0)});if(cap[1])f.push({pts:S[S.length-1].p.map(p=>[p[0]+ox,p[1],S[S.length-1].z]),k:key(99,0)});addPart(f,cen)};
  const box=(x0,x1,y0,y1,z0,z1,k,small)=>{const v=(x,y,z)=>[x,y,z];addPart([[v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1)],[v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1)],[v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)],[v(x0,y0,z0),v(x1,y0,z0),v(x1,y1,z0),v(x0,y1,z0)],
      [v(x1,y0,z0),v(x1,y0,z1),v(x1,y1,z1),v(x1,y1,z0)],[v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0)]].map(pts=>({pts,k,small})),[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2])};
  // supercar body: low wide wedge, glass cabin, flared arches, side intakes, splitter, diffuser, rear wing, lights, quad exhausts
  loft([sec(2.36,.72,.2,.4,.7,.9),sec(2.05,.88,.16,.54,.72,.92),sec(1.45,.9,.15,.66,.72,.93),sec(.9,.9,.15,.73,.7,.93),sec(0,.88,.15,.76,.7,.93),sec(-.8,.93,.15,.8,.7,.93),sec(-1.55,.95,.16,.84,.72,.93),sec(-2.1,.92,.2,.84,.75,.93),sec(-2.36,.84,.28,.78,.75,.93)],
    (a,j)=>a<0?'c':a==99?'b':j==7?'c':j==0||j==6?'k':'b');
  GT='cabin';
  loft([sec(1.05,.66,.72,.77,.8,.95),sec(.38,.62,.75,1.12,.62,.97),sec(-.45,.58,.79,1.14,.6,.97),sec(-1.35,.52,.82,.95,.62,.97),sec(-1.95,.46,.84,.87,.7,.97)],
    (a,j)=>a<0?'g':a==99?'g':j==7?'c':a==0?(j==0||j==6?'b':'g'):a==1?(j==3?'w':j==0||j==6?'b':'g'):a==2?(j==3?'b':j==0||j==6?'b':'g'):'k');
  GT='body';
  for(const sd of[-1,1]){const x0=sd*.84,x1=sd*1.1,lo=Math.min(x0,x1),hi=Math.max(x0,x1);
    for(const z of[1.45,-1.42]){box(lo,hi,.62,.74,z-.5,z+.5,'b');box(lo,hi,.5,.62,z+.42,z+.5,'b',1);box(lo,hi,.5,.62,z-.5,z-.42,'b',1)}
    box(Math.min(sd*.9,sd*.96),Math.max(sd*.9,sd*.96),.34,.6,-1.05,-.45,'d',1);
    box(Math.min(sd*.45,sd*.84),Math.max(sd*.45,sd*.84),.4,.47,2.14,2.34,'l',1);
    
    box(Math.min(sd*.94,sd*1.06),Math.max(sd*.94,sd*1.06),.84,.92,.62,.78,'b',1);
    box(Math.min(sd*.12,sd*.2),Math.max(sd*.12,sd*.2),.84,1.0,-1.95,-1.85,'k',1);}
  box(-.92,.92,.08,.16,2.2,2.5,'k');box(-.82,.82,.1,.3,-2.5,-2.25,'k',1);box(-.9,.9,1.0,1.05,-2.25,-1.8,'k');box(-.92,-.88,.92,1.08,-2.25,-1.8,'k',1);box(.88,.92,.92,1.08,-2.25,-1.8,'k',1);
  box(-.5,.5,.2,.38,2.3,2.38,'d',1);
  // ---- rear end detail ----
  const M=(a,b)=>[Math.min(a,b),Math.max(a,b)],BX=(xa,xb,y0,y1,z0,z1,k,sm=1)=>{const[a,b]=M(xa,xb);box(a,b,y0,y1,z0,z1,k,sm)};
  for(const sd of[-1,1]){
    BX(sd*.42,sd*.82,.6,.73,-2.41,-2.34,'t');BX(sd*.5,sd*.76,.63,.7,-2.42,-2.4,'u');          // tail-light clusters + bright inner
    BX(sd*.78,sd*.84,.4,.73,-2.41,-2.34,'t');                                                  // wrap-around light edge
    BX(sd*.46,sd*.8,.33,.52,-2.4,-2.35,'k');for(let q=0;q<3;q++)BX(sd*.48,sd*.78,.35+q*.06,.38+q*.06,-2.41,-2.39,'d'); // rear vents with slats
    BX(sd*.24,sd*.36,.3,.41,-2.47,-2.35,'e');BX(sd*.08,sd*.2,.3,.41,-2.47,-2.35,'e');             // quad chrome exhausts
    BX(sd*.26,sd*.34,.32,.39,-2.48,-2.47,'d');BX(sd*.1,sd*.18,.32,.39,-2.48,-2.47,'d');
    BX(sd*.88,sd*.97,.12,.2,-1.0,.95,'k');                                                     // side skirts
    BX(sd*.9,sd*.96,.42,.56,-2.0,-1.9,'d');                                                    // rear arch vent
    BX(sd*.86,sd*.92,.9,1.16,-2.28,-1.74,'k');BX(sd*.87,sd*.91,1.0,1.14,-2.26,-2.2,'t')}           // tall wing endplates with red tips
  BX(-.86,.86,.58,.76,-2.385,-2.35,'k');BX(-.42,.42,.645,.685,-2.42,-2.35,'t');                                                       // full-width light bar
  BX(-.22,.22,.44,.56,-2.39,-2.35,'p');                                                         // number plate (blank)
  for(let q=0;q<6;q++){const x=-.6+q*.24;BX(x-.015,x+.015,.08,.3,-2.56,-2.3,'c')}                // diffuser fins
  for(let q=0;q<4;q++){const z=-1.98-q*.07;BX(-.42,.42,.84,.87,z-.02,z,'k')}                     // engine-cover louvres
  BX(-.9,.9,1.05,1.075,-1.84,-1.8,'w');BX(-.08,.08,1.06,1.09,-2.2,-2.12,'t');                     // wing gurney stripe + third brake light
  // ---------- car models: same chassis, different bodies (scaled, open-top, big wing, hood scoop) ----------
  const grab=fn=>{const k=MESH.length;fn();return MESH.splice(k)};
  const isWing=f=>f.c[1]>.88&&f.c[2]<-1.7&&f.g!='cabin';
  const ROAD=grab(()=>{addPart([{pts:[[-.66,.74,1.02],[.66,.74,1.02],[.58,1.04,.5],[-.58,1.04,.5]],k:'g'}],[0,.9,.8]);box(-.6,.6,1.03,1.07,.46,.56,'k');
    box(-.62,.62,.62,.7,-1.3,.95,'q');for(const sd of[-1,1]){const a=sd*.12,b=sd*.54;box(Math.min(a,b),Math.max(a,b),.66,.82,-.75,-.25,'r');box(Math.min(a,b),Math.max(a,b),.8,1.12,-.92,-.72,'r');box(Math.min(sd*.22,sd*.44),Math.max(sd*.22,sd*.44),1.12,1.24,-.9,-.76,'r',1);
      box(Math.min(sd*.18,sd*.48),Math.max(sd*.18,sd*.48),.78,1.18,-1.2,-1.0,'b')}box(-.6,.6,.74,.84,-1.95,-1.2,'b');box(-.66,.66,.7,.8,.9,1.05,'k')});
  const BIGW=grab(()=>{box(-1.0,1.0,1.18,1.25,-2.4,-1.85,'k');box(-1.0,1.0,1.25,1.27,-2.4,-2.3,'w');for(const sd of[-1,1]){box(Math.min(sd*.96,sd*1.02),Math.max(sd*.96,sd*1.02),.95,1.34,-2.45,-1.8,'k',1);box(Math.min(sd*.3,sd*.38),Math.max(sd*.3,sd*.38),.84,1.18,-2.2,-2.05,'k',1)}
    for(const sd of[-1,1])box(Math.min(sd*.2,sd*.26),Math.max(sd*.2,sd*.26),.84,1.0,-1.7,-.9,'k',1)});
  const SCOOP=grab(()=>{box(-.3,.3,.73,.86,.6,1.3,'k');box(-.24,.24,.74,.84,1.3,1.32,'d',1);for(const sd of[-1,1])box(Math.min(sd*.5,sd*.62),Math.max(sd*.5,sd*.62),.74,.78,1.2,2.0,'w',1)});
  const BASE=MESH.slice();
  const MODELS=[
    {name:'Crimzo GT',price:0,S:[1,1,1],top:1,acc:1,grip:1,mesh:BASE,blurb:'Balanced coupe'},
    {name:'Vento Roadster',price:4000,S:[.98,.95,.95],top:.99,acc:1.05,grip:1.05,mesh:BASE.filter(f=>f.g!='cabin').concat(ROAD),blurb:'Open-top · black cabin',open:1},
    {name:'Brute V8',price:9000,S:[1.05,1.08,1.04],top:1.05,acc:1.1,grip:.98,mesh:BASE.filter(f=>!isWing(f)).concat(SCOOP),blurb:'Huge power, heavy'},
    {name:'Falco Hyper',price:16000,S:[1.03,.92,1.08],top:1.09,acc:1.08,grip:1.07,mesh:BASE.filter(f=>!isWing(f)).concat(BIGW),blurb:'Low, big wing'},
    {name:'Crimzo Apex',price:28000,S:[1.06,.88,1.12],top:1.14,acc:1.13,grip:1.11,mesh:BASE.filter(f=>!isWing(f)).concat(BIGW,SCOOP.slice(-4)),blurb:'The ultimate hypercar'}];
  const LINES=[];
  const WHEELS=[[-1,.34,1.45,.26,.34],[1,.34,1.45,.26,.34],[-1,.36,-1.42,.3,.36],[1,.36,-1.42,.3,.36]]; // side, centre y, z, width, radius
  const COMP=['#3a3a42','#3a3a42','#3a3a42','#2a6ac8'];
  const SHP=[[-1.0,2.45],[1.0,2.45],[1.12,2.0],[1.12,-2.0],[.96,-2.48],[-.96,-2.48],[-1.12,-2.0],[-1.12,2.0]];
  const ENVR=()=>{const t=tk,sk=wet&&!t.night?WSKY:t.sky,gr=Array.isArray(t.grass)?t.grass[1]:t.grass;return RFX.env(sk[0],sk[1],shade(t.hz,-.35),shade(gr,-.3),!!t.night)};
  const carFaces=(car,out)=>{const ch=Math.cos(car.h),sh=Math.sin(car.h),MD=MODELS[car.m|0]||MODELS[0],[KX,KY,KZ]=MD.S,W2=(lx,ly,lz)=>[car.x+lx*ch+lz*sh,ly,car.z-lx*sh+lz*ch],WM=(lx,ly,lz)=>W2(lx*KX,ly*KY,lz*KZ);
    const dist=Math.hypot(car.x-cam.x,car.z-cam.z),lod=dist>90;
    const col={b:car.col,w:car.col2,c:'#1c1c22',d:'#08080a',y:car.helm,g:'#1c2a3a',k:'#17171c',r:'#b8142a',q:'#efe6d2',l:'#f2f6ff',t:car.bk>.1?'#ff2034':'#b80e1c',u:car.bk>.1?'#ffd0d4':'#ff4a58',e:'#c8ccd6',p:'#e6e8ee'};
    const camDot=(wc,wn)=>(cam.x-wc[0])*wn[0]+(cam.y-wc[1])*wn[1]+(cam.z-wc[2])*wn[2];
    const fxOn=!RFX.low&&dist<(car==me?60:28),EV=fxOn?ENVR():null,CQ=fxOn?toC(car.x,.7,car.z):null,CH=CQ&&CQ[2]>.3?pr(CQ)[1]:null,CS=CQ&&CQ[2]>.3?F*2.4/CQ[2]:null,FX=(wn,wc,k)=>{const vx=cam.x-wc[0],vy=cam.y-wc[1],vz=cam.z-wc[2],l=Math.hypot(vx,vy,vz)||1;return{n:wn,v:[vx/l,vy/l,vz/l],L:LIGHT,k:k=='g'?'g':'b',dist,slide:(car.x*sh+car.z*ch)*14+cam.yaw*260,tw:car.h*3+cam.yaw*2,env:EV,hy:CH,sh:CS,rk:k=='w'?.8:1}};
    const push=(wp,wn,fill,amb=.42,fk,wc)=>{const cc=wp.map(p=>toC(p[0],p[1],p[2]));let d=0,nf=0;for(const p of cc){d+=p[2];if(p[2]>.3)nf++}if(!nf)return;d/=cc.length;
      const l=wn[0]*LIGHT[0]+wn[1]*LIGHT[1]+wn[2]*LIGHT[2];const sp=Math.max(0,l)**8*.45+Math.max(0,wn[1])**3*.1;const em=fill==col.t||fill==col.u||fill=='#f2f6ff';out.push({d,cc,fx:fxOn&&(fk=='b'||fk=='w'||fk=='g')?FX(wn,wc,fk):null,fill:em?fill:shade(fill,clamp(l*amb-.12+sp+(fill=='#1c2a3a'?Math.max(0,wn[1])*.35+.08:0),-.8,.6))})};
    for(const f of MD.mesh){if(lod&&f.small)continue;const wn=[f.n[0]*ch+f.n[2]*sh,f.n[1],-f.n[0]*sh+f.n[2]*ch],wc=WM(...f.c);if(camDot(wc,wn)<=0)continue;push(f.pts.map(p=>WM(...p)),wn,col[f.k],undefined,f.k,wc)}
    if(!lod)for(const[pts,w,cl]of LINES){const cc=pts.map(p=>toC(...W2(...p)));if(cc.some(q=>q[2]<.3))continue;out.push({d:cc.reduce((s,q)=>s+q[2],0)/cc.length-.05,ln:cc,w,cl})}
    if(car.bk>.1||tk.night||wet||state=='grid')for(const sx of[-.62,.62]){const q=toC(...WM(sx,.66,-2.46));if(q[2]>.5){out.push({d:q[2]-.08,fn:c=>{const[x,y]=pr(q),r=F*(car.bk>.1?.55:.32)/q[2];c.globalCompositeOperation='lighter';c.drawImage(RGLOW,x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over'}})}}
    // wheels: 16-sided tyres with sidewall stripe, spinning rim and hub
    const NS=lod?8:16;
    for(const[sx,y,z,w,r]of WHEELS){const st=z>0?car.steer*.42:0,cs=Math.cos(st),ss=Math.sin(st),xi=sx*.82,xo=sx*(.82+w);
      const P=(ax,dy,dz)=>{const dx=ax-sx*(.82+w/2);return W2(KX*sx*(.82+w/2)+dx*cs+dz*ss,y+dy,KZ*z-dx*ss+dz*cs)};
      const ring=[];for(let k=0;k<NS;k++){const a=k/NS*TAU+car.spin;ring.push([Math.cos(a),Math.sin(a)])}
      for(let k=0;k<NS;k++){const a=ring[k],b=ring[(k+1)%NS],am=(k+.5)/NS*TAU+car.spin,ca=Math.cos(am),sa=Math.sin(am);const wn=[sa*ss,ca,sa*cs],wc=P((xi+xo)/2,ca*r,sa*r);if(camDot(wc,wn)<=0)continue;
        push([P(xi,a[0]*r,a[1]*r),P(xo,a[0]*r,a[1]*r),P(xo,b[0]*r,b[1]*r),P(xi,b[0]*r,b[1]*r)],wn,k%2?'#202024':'#26262b',.5)}
      for(const ax of[xo,xi]){const sg=ax==xo?1:-1,wn=[sx*sg*cs,0,-sx*sg*ss],wc=P(ax,0,0);if(camDot(wc,wn)<=0)continue;
        const RG=(f,dx=0)=>ring.map(p=>toC(...P(ax+sx*sg*dx,p[0]*r*f,p[1]*r*f)));const out0=RG(1);if(out0.some(q=>q[2]<.3))continue;const d=out0.reduce((s,q)=>s+q[2],0)/NS-.03;
        if(ax==xi){out.push({d,cc:out0,fill:'#141417'});continue}
        out.push({d,fn:c=>{const poly=(pts,fill)=>{c.beginPath();pts.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();if(fill){c.fillStyle=fill;c.fill()}};
          poly(out0,'#17171b');poly(RG(.86,.005));c.strokeStyle=COMP[car.comp];c.lineWidth=Math.max(1,F*.025/out0[0][2]);c.stroke();
          const rim=RG(.72,.01);poly(rim,car.helm);poly(RG(.62,.012),shade(car.helm,-.55));const cal=RG(.5,.008).slice(0,NS/3);c.fillStyle=car.col2=='#ffffff'||car.col2=='#f4f4f4'?'#e11d2e':car.col2;c.beginPath();cal.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();
          if(!lod){const hub=toC(...P(ax+sx*.02,0,0));const[hx,hy]=pr(hub);c.strokeStyle=shade(car.helm,.25);c.lineWidth=Math.max(1,F*.045/hub[2]);c.beginPath();for(let k=0;k<NS;k+=NS/8){const[x,y]=pr(rim[k]);c.moveTo(hx,hy);c.lineTo(hx+(x-hx)*.9,hy+(y-hy)*.9)}c.stroke();
            c.fillStyle='#d8dce6';c.beginPath();c.arc(hx,hy,Math.max(1.5,F*.05/hub[2]),0,TAU);c.fill()}}})}}};
  // ---------- race state ----------
  let state,T,tk,sel=clamp(store.get('gt-track',0)|0,0,4),cars,me,lights,lightT,camMode=(store.get('gt-cam',0)|0)%9,keys,gasUsed,raceT,smoke,flash,shake,msg,finishT,results,tvCam,aud,lapT,bestLap,lastLap;
  const CAMS=['CHASE','FAR CHASE','ROOF','COCKPIT','BONNET','TV CAMERA','HELICOPTER','SIDE','FRONT'];
  const LIV=[['#e11d2e','#ffffff','#c8ccd6','CRIMZO'],['#1a5ad8','#f4f4f4','#22232a','AZURE'],['#ff8a1a','#1a1a1e','#22232a','FLAME'],['#1aa86a','#f4f4f4','#d4aa4a','JADE'],['#f2f2f2','#1a1a1e','#22232a','IVORY'],['#7a2ad8','#1ad8d8','#c8ccd6','VIOLET'],['#ffd34a','#14141a','#c8ccd6','GOLD'],['#1ad8d8','#14141a','#fff','TEAL'],['#ff5ab4','#ffffff','#14141a','ROSE'],['#3a3a44','#ff8a1a','#ffd34a','STORM']];
  const SKILL=()=>DIFF.p(.9,1.0,1.08);
  const PLIV=[['#e11d2e','#ffffff','CRIMZO RED'],['#14141a','#e11d2e','BLACK STEALTH'],['#1a5ad8','#ffd34a','ROYAL BLUE'],['#ff8a1a','#1a8ad8','PAPAYA'],['#1aa86a','#f4f4f4','RACING GREEN'],
    ['#f2f2f2','#1a1a1e','ARCTIC WHITE'],['#7a2ad8','#ff4ad8','NEON VIOLET'],['#ffd34a','#14141a','GOLD RUSH'],['#00b8c8','#ff2a6a','MIAMI'],['#5a0e1e','#f2ead8','ROSSO ROADSTER']];
  const HELM=['#c8ccd6','#22232a','#d4aa4a','#e11d2e','#f4f4f4','#5a6472']; // wheel rim colours
  const TYRES=[['SOFT','#ff2a3a',1.06,1.0,.68],['MEDIUM','#ffd34a',1,1.0,.7],['HARD','#f4f4f4',.95,1.02,.66],['WET','#2a8aff',.88,.98,.94]]; // name, stripe, dry grip, top speed, rain grip
  let setup=Object.assign({car:0,liv:0,helm:0,tyre:1,wing:2,gear:2},store.get('gt-setup',{}));const saveSetup=()=>store.set('gt-setup',setup);
  let wh={on:false,x0:0,y0:0,v:0};let rainSel=!!store.get('gt-rain',false),snowSel=!!store.get('gt-snow',false),wet=false,snowy=false,bolt=0,boltT=8;
  const isSnow=()=>!!(TRK[sel].snow||(snowSel&&!TRK[sel].rain)),isWet=()=>!isSnow()&&!!(TRK[sel].rain||rainSel);
  const SNG=['#e8edf3','#dce3eb'];
  const dress=t=>{if(!t.g0)t.g0=[t.grass,t.grassL,t.hz,t.sky];if(snowy&&!t.snow){t.grass=SNG;t.grassL='#e2e8ef';t.hz='#d4dbe4';if(!t.night)t.sky=['#8e98a8','#e2e7ee']}else[t.grass,t.grassL,t.hz,t.sky]=t.g0};
  const perf=()=>{const ty=TYRES[setup.tyre],MD=MODELS[setup.car]||MODELS[0];return{top:MD.top*114*[.94,.97,1,1.03,1.06][setup.gear]*(1-.015*(setup.wing-2))*ty[3],acc:MD.acc*18*[1.15,1.07,1,.94,.88][setup.gear],grip:MD.grip*(1+.05*(setup.wing-2))*(snowy?(setup.tyre==3?.86:.74):wet?ty[4]:ty[2])}};
  const along=back=>{const s=tk.seg,N=tk.N,k=back/5,i0=Math.floor(k),f=k-i0,a=s[(N-i0)%N],b=s[(N-i0-1+N)%N];return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,tx:a.tx,tz:a.tz,nx:a.nx,nz:a.nz,idx:(N-i0-1+N)%N}};
  const EVENTS=[['Rookie Cup',0,'',.9,1500],['Sunset Sprint',1,'',.93,1800],['Night Lights',2,'',.95,2200],['Lakeside Showers',0,'rain',.97,2600],['Canyon Clash',3,'',.99,3000],
    ['Harbour Storm',2,'rain',1.0,3600],['Golden Snow',1,'snow',1.01,4200],['Alpine Challenge',4,'snow',1.03,5000],['Desert Masters',3,'',1.06,6500],['Grand Final',2,'',1.1,12000]].map(([name,t,w,sk,p])=>({name,t,w,sk,p}));
  const PRIZE=[1,.65,.45,.3,.2,.12];
  let career=-1,cash=+store.get('gt-cash',0)||0,owned=store.get('gt-owned',[0]),cBest=store.get('gt-cbest',[]),cSel=0,cMsg=null;
  if(!Array.isArray(owned))owned=[0];if(!Array.isArray(cBest))cBest=[];
  const evOpen=i=>i==0||(cBest[i-1]&&cBest[i-1]<=3);
  const money=n=>'$'+Math.round(n).toLocaleString('en-US');
  const startEvent=i=>{if(!evOpen(i)){SFX.tone(160,.15,.15,'square');cMsg={s:'Finish top 3 in the event before to unlock',t:2};return}career=i;const ev=EVENTS[i];sel=ev.t;rainSel=ev.w=='rain';snowSel=ev.w=='snow';store.set('gt-mode','career');tk=TRK[sel];newRace();msg={s:ev.name.toUpperCase(),sub:'Career event '+(i+1)+' of 10 · win '+money(ev.p),t:3,c:'#ffd34a'}};
  const quick=()=>{career=-1;rainSel=!!store.get('gt-rain',false);snowSel=!!store.get('gt-snow',false);sel=+store.get('gt-track',0)||0;store.set('gt-mode','quick')};
  const newRace=()=>{tk=TRK[sel];snowy=isSnow();wet=isWet();dress(tk);cars=[];const mySlot=DIFF.p(0,4,9),order0=[...Array(NC).keys()].filter(i=>i!=mySlot);order0.splice(0,0);tk.slots=[];
    for(let slot=0;slot<NC;slot++){const g=along(9+slot*8),side=slot%2?3.2:-3.2;tk.slots.push({g,side});const i=slot==mySlot?0:1+order0.indexOf(slot),[c1,c2,hl,nm]=LIV[i];
      cars.push({x:g.x+g.nx*side,z:g.z+g.nz*side,h:Math.atan2(g.tx,g.tz),v:0,idx:g.idx,lap:-1,prog:0,steer:0,spin:0,vx:0,vz:0,yr:0,col:c1,col2:c2,helm:hl,name:i==0?'YOU':nm,ai:i!=0,m:i==0?setup.car:(career>=0?Math.min(4,(i+Math.floor(career/2))%5):(i*2+sel)%5),skill:(career>=0?EVENTS[career].sk:SKILL())*(1-i*.006)+(Math.random()-.5)*.015,off:0,slip:0,done:false,ft:0,best:1e9,lt:0,comp:i%3,react:.08+Math.random()*.25+slot*.03,me:i==0})}
    cars.sort((a,b)=>b.me-a.me);{const pl=PLIV[setup.liv]||PLIV[0];cars[0].col=pl[0];cars[0].col2=pl[1];cars[0].helm=HELM[setup.helm]||HELM[0];cars[0].comp=setup.tyre;for(const c of cars.slice(1))c.comp=wet||snowy?3:c.comp}
    wet=isWet();bolt=0;boltT=5+Math.random()*6;
    me=cars[0];me.name='YOU';if(store.get('gt-auto',false))me.ai=true;state='grid';lights=0;lightT=0;raceT=0;smoke=[];sparks=[];nitro=1;nitroT=0;flash=0;shake=0;msg=null;finishT=0;results=null;tvCam=null;lapT=0;bestLap=0;lastLap=0;keys={};gasUsed=false};
  const reset=()=>{if(store.get('gt-mode','quick')=='career'&&career>=0){state='career';T=0;keys={};quick();tk=TRK[sel];newRace();state='career';flyT=0;return}career=-1;state='menu';T=0;keys={};tk=TRK[sel];newRace();state='menu';flyT=0};
  let flyT=0;
  const nearest=(car)=>{const s=tk.seg,N=tk.N;let bi=car.idx,bd=1e9;for(let j=-6;j<=12;j++){const i=(car.idx+j+N)%N,d=(s[i].x-car.x)**2+(s[i].z-car.z)**2;if(d<bd){bd=d;bi=i}}
    if(bd>900){for(let i=0;i<N;i++){const d=(s[i].x-car.x)**2+(s[i].z-car.z)**2;if(d<bd){bd=d;bi=i}}}
    const prev=car.idx;car.idx=bi;if(prev>N*.8&&bi<N*.2){car.lap++;return 1}if(prev<N*.2&&bi>N*.8){car.lap--}return 0};
  const lat=car=>{const g=tk.seg[car.idx];return(car.x-g.x)*g.nx+(car.z-g.z)*g.nz};
  const order=()=>cars.slice().sort((a,b)=>b.done-a.done||(a.done&&b.done?a.ft-b.ft:(b.lap*tk.N+b.idx)-(a.lap*tk.N+a.idx)));
  // engine sound
  const mkAud=()=>{try{if(store.get('mute',false))return null;const A=new (window.AudioContext||window.webkitAudioContext)(),g=A.createGain(),f=A.createBiquadFilter(),o=A.createOscillator(),o2=A.createOscillator();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=900;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(A.destination);o.start();o2.start();return{A,g,o,o2,f}}catch(e){return null}};
  const sound=()=>{if(!aud)return;const t=aud.A.currentTime,rpm=me.v/98,gear=Math.min(7,1+Math.floor(rpm*7)),inG=rpm*7-(gear-1),f=(90+Math.min(1,inG)*230+gear*14)*.72;aud.o.frequency.setTargetAtTime(f,t,.03);aud.o2.frequency.setTargetAtTime(f*.5,t,.03);aud.g.gain.setTargetAtTime(state=='menu'||state=='garage'?0:(state=='done'?.02:.045),t,.1)};
  // ---------- physics ----------
  const drive=(car,dt,thr,brk,st)=>{const g=tk.seg[car.idx],L=lat(car),off=Math.abs(L)>HW+.4,P=car.ai?null:perf(),top=(car.ai?112*car.skill:P.top*(car.nb?1.2:1))*(off?.55:1);
    car.bk=brk;car.steer+=(st-car.steer)*Math.min(1,dt*(car.ai?6:(st?5.5:9)));
    const acc=(car.nb?1:thr)*((P?P.acc*(car.nb?2:1):18)*(1-car.v/top))-brk*30-(off?9:0)*Math.sign(car.v)-car.v*.004*car.v/10;car.v=Math.max(0,car.v+acc*dt);
    const grip=car.ai?(off?14:38)*car.skill*(wet?.8:snowy?.76:1):(off?17:47)*P.grip,wantW=car.steer*Math.min(1,car.v/10)*(1.35/(1+car.v/45));let w=wantW;car.slip=0;
    if(Math.abs(w*car.v)>grip){w=Math.sign(w)*grip/Math.max(1,car.v);car.slip=Math.min(1,(Math.abs(wantW*car.v)-grip)/20);car.v*=1-dt*(car.ai?.6:.3)*car.slip}
    if(!car.ai&&state=='race'){const as=0;if(as){const g2=tk.seg[car.idx],th=Math.atan2(g2.tx,g2.tz);let e=th-car.h;while(e>Math.PI)e-=TAU;while(e<-Math.PI)e+=TAU;const L3=lat(car),pull=Math.abs(L3)>HW-1.6?-Math.sign(L3)*.12:0;car.h+=clamp(e+pull,-.6,.6)*as*dt*1.6}}
    car.h+=(w+car.yr)*dt;{const dm=Math.exp(-dt*4);car.x+=Math.sin(car.h)*car.v*dt+car.vx*dt;car.z+=Math.cos(car.h)*car.v*dt+car.vz*dt;car.vx*=dm;car.vz*=dm;car.yr*=Math.exp(-dt*2.4);if(Math.abs(car.yr)>.7||Math.hypot(car.vx,car.vz)>3.5)car.slip=Math.max(car.slip,.7)}car.spin+=car.v*dt/.36;
    // barriers
    const L2=lat(car);if(Math.abs(L2)>HW+12.6){const sg=Math.sign(L2);car.x-=g.nx*sg*(Math.abs(L2)-HW-12.6);car.z-=g.nz*sg*(Math.abs(L2)-HW-12.6);const out=(Math.sin(car.h)*g.nx+Math.cos(car.h)*g.nz)*sg;
      if(out>0){const th=Math.atan2(g.tx,g.tz)+(-sg)*.12;let d=th-car.h;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;car.h+=d*.7;const hit=car.v*out;if(hit>3){const px=car.x+g.nx*sg*1.1+Math.sin(car.h)*1.4,pz=car.z+g.nz*sg*1.1+Math.cos(car.h)*1.4;sparkAt(px,.45,pz,hit,car.col);car.vx-=g.nx*sg*hit*.32;car.vz-=g.nz*sg*hit*.32;car.yr+=(Math.random()-.5)*hit*.02;if(car==me){shake=Math.min(14,hit*.8);flash=Math.min(.3,hit*.025);crunch(hit)}}car.v*=1-Math.min(.45,out*.7)}}
    if((wet||snowy)&&car.v>14&&Math.random()<dt*18*car.v/88)smoke.push({x:car.x-Math.sin(car.h)*2.6+(Math.random()-.5),z:car.z-Math.cos(car.h)*2.6+(Math.random()-.5),y:.35,l:1,s:1.2+Math.random()*.8,spray:1});
    if(car.slip>.25||(off&&car.v>20))if(Math.random()<.5)smoke.push({x:car.x-Math.sin(car.h)*1.6,z:car.z-Math.cos(car.h)*1.6,y:.4,l:1,s:1+Math.random(),dirt:off})};
  const safeV=(idx,sk)=>{const s=tk.seg,N=tk.N;let v=200;for(let j=1;j<40;j++){const k=Math.max(.0004,Math.abs(s[(idx+j)%N].k)),vc=Math.sqrt(27*sk/k),d=j*5;v=Math.min(v,Math.sqrt(vc*vc+2*24*d))}return v};
  const aiDrive=(car,dt)=>{const s=tk.seg,N=tk.N,look=Math.round(4+car.v/9),tg=s[(car.idx+look)%N],tx=tg.x+tg.nx*tg.line,tz=tg.z+tg.nz*tg.line;
    let a=Math.atan2(tx-car.x,tz-car.z)-car.h;while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;
    // avoid cars just ahead
    for(const o of cars){if(o==car)continue;const dx=o.x-car.x,dz=o.z-car.z,fw=dx*Math.sin(car.h)+dz*Math.cos(car.h),sd=dx*Math.cos(car.h)-dz*Math.sin(car.h);if(fw>0&&fw<14&&Math.abs(sd)<2.6&&o.v<car.v+2)a+=(sd>0?-1:1)*.25}
    const vmax=safeV(car.idx,car.skill*(wet?.75:snowy?.72:1));
    const brk=car.v>vmax+2?1:0,thr=raceT<car.react?0:car.v<vmax?1:0;const L=lat(car),ln=s[car.idx].line;drive(car,dt,thr,brk,clamp(a*2.6-(L-ln)*.04,-1,1))};
  // ---------- crashes: each car is three overlapping circles (nose, middle, tail); real impulse, shove, spin, sparks, debris ----------
  let sparks=[];
  const sparkAt=(x,y,z,pw,col)=>{const n=Math.min(46,4+pw*2.6|0);for(let k=0;k<n;k++){const a=Math.random()*TAU,s=pw*(.25+Math.random()*.55);sparks.push({x,y,z,vx:Math.cos(a)*s,vy:1.5+Math.random()*pw*.35,vz:Math.sin(a)*s,l:.35+Math.random()*.45})}
    if(pw>7)for(let k=0;k<Math.min(10,pw*.5|0);k++){const a=Math.random()*TAU,s=2+Math.random()*pw*.4;sparks.push({x,y:y+.3,z,vx:Math.cos(a)*s,vy:1+Math.random()*2,vz:Math.sin(a)*s,l:1.6+Math.random(),deb:1,c:k%3?col:'#17171c',r:Math.random()*6,sz:.12+Math.random()*.2})}
    if(pw>6)for(let k=0;k<4;k++)smoke.push({x:x+(Math.random()-.5)*2,z:z+(Math.random()-.5)*2,y:.6,l:1,s:1.6+Math.random()})};
  const crunch=pw=>{SFX.noise(.35,Math.min(.6,.12+pw*.035),900,.8,140);SFX.tone(85,.28,Math.min(.45,pw*.03),'square',38);if(pw>8)SFX.noise(.6,.18,3200,2,1200)};
  const CC=[-1.55,0,1.55],CR=1.03;
  const collide=()=>{for(let i=0;i<NC;i++)for(let j=i+1;j<NC;j++){const a=cars[i],b=cars[j];if(Math.abs(b.x-a.x)>6.5||Math.abs(b.z-a.z)>6.5)continue;
    const fa=[Math.sin(a.h),Math.cos(a.h)],fb=[Math.sin(b.h),Math.cos(b.h)];let pen=0,nx=0,nz=0,px=0,pz=0;
    for(const ka of CC)for(const kb of CC){const ax=a.x+fa[0]*ka,az=a.z+fa[1]*ka,bx=b.x+fb[0]*kb,bz=b.z+fb[1]*kb,dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),q=2*CR-d;if(q>pen&&d>1e-4){pen=q;nx=dx/d;nz=dz/d;px=(ax+bx)/2;pz=(az+bz)/2}}
    if(pen<=0)continue;a.x-=nx*pen/2;a.z-=nz*pen/2;b.x+=nx*pen/2;b.z+=nz*pen/2;if(raceT<5)continue;
    const vax=fa[0]*a.v+a.vx,vaz=fa[1]*a.v+a.vz,vbx=fb[0]*b.v+b.vx,vbz=fb[1]*b.v+b.vz,rel=(vbx-vax)*nx+(vbz-vaz)*nz;if(rel>=0)continue;
    const J=-(.45)*rel/2,put=(car,f,Vx,Vz,Fx,Fz)=>{const fw=Math.max(0,Vx*f[0]+Vz*f[1]);car.v=fw;car.vx=Vx-f[0]*fw;car.vz=Vz-f[1]*fw;{const sp=Math.hypot(car.vx,car.vz);if(sp>5){car.vx*=5/sp;car.vz*=5/sp}}const rx=px-car.x,rz=pz-car.z;car.yr=clamp(car.yr+(rz*Fx-rx*Fz)*.03,-.9,.9)};
    put(a,fa,vax-J*nx,vaz-J*nz,-J*nx,-J*nz);put(b,fb,vbx+J*nx,vbz+J*nz,J*nx,J*nz);
    if(J>1.2){sparkAt(px,.5,pz,J*.9,(a==me?b:a).col);if(a==me||b==me){shake=Math.min(6,1+J*.5);flash=Math.min(.12,J*.015);crunch(J*.9)}}}};
  // ---------- camera ----------
  const look=(tx,ty,tz)=>{const dx=tx-cam.x,dy=ty-cam.y,dz=tz-cam.z;cam.yaw=Math.atan2(dx,dz);cam.p=Math.atan2(-dy,Math.hypot(dx,dz))};
  const updCam=(dt)=>{const c=me,fx=Math.sin(c.h),fz=Math.cos(c.h),rx=fz,rz=-fx,m=camMode;
    if(state=='menu'){F=FT=620;flyT+=dt*.05;const s=tk.seg[Math.floor(flyT*tk.N)%tk.N];cam.x=s.x+s.nx*40;cam.z=s.z+s.nz*40;cam.y=26;look(s.x+s.tx*40,0,s.z+s.tz*40);setCam();return}
    const sm=(k)=>Math.min(1,dt*k);
    if(!cam.ch)cam.ch={h:c.h,w:0};let dh=c.h-cam.ch.h;while(dh>Math.PI)dh-=TAU;while(dh<-Math.PI)dh+=TAU;cam.ch.h+=dh*sm(m==1?3.5:5);cam.ch.w+=(dh-cam.ch.w)*sm(3);
    const hx=Math.sin(cam.ch.h),hz=Math.cos(cam.ch.h),spd=Math.min(1,c.v/85);
    if(m==0||m==1){const back=m?15:7.6+spd*.8,up=m?5.2:2.3,lat=-cam.ch.w*(m?10:6);cam.x=c.x-hx*back+hz*lat;cam.z=c.z-hz*back-hx*lat;cam.y=up;look(c.x+hx*8,.9+(m?0:.1),c.z+hz*8);FT=(m?600:600)-spd*110}
    else if(m==2){cam.x=c.x-fx*3.2;cam.z=c.z-fz*3.2;cam.y=1.85;cam.yaw=c.h;cam.p=.1;FT=560}
    else if(m==3){cam.x=c.x-fx*.2;cam.z=c.z-fz*.2;cam.y=1.02;cam.yaw=c.h+c.steer*.05;cam.p=.02;FT=500}
    else if(m==4){cam.x=c.x+fx*.55;cam.z=c.z+fz*.55;cam.y=1.1;cam.yaw=c.h;cam.p=.07;FT=520}
    else if(m==5){if(!tvCam||Math.hypot(tvCam.x-c.x,tvCam.z-c.z)>170){let b=null,bd=1e9;for(const t of tk.tv){const dx=t.x-c.x,dz=t.z-c.z,ahead=dx*fx+dz*fz,d=Math.hypot(dx,dz);if(ahead>0&&d<bd){bd=d;b=t}}tvCam=b||tk.tv[0]}
      cam.x=tvCam.x;cam.y=tvCam.y;cam.z=tvCam.z;look(c.x+fx*2,.6,c.z+fz*2);FT=clamp(Math.hypot(tvCam.x-c.x,tvCam.z-c.z)*32,650,2600)}
    else if(m==6){const a=c.h+Math.PI*.8+Math.sin(T*.12)*.9,tx=c.x+Math.sin(a)*32,tz=c.z+Math.cos(a)*32;cam.x+=(tx-cam.x)*sm(1.5);cam.z+=(tz-cam.z)*sm(1.5);cam.y=30;look(c.x+fx*6,0,c.z+fz*6);FT=760}
    else if(m==7){cam.x+=(c.x+rx*6.5-fx*.5-cam.x)*sm(6);cam.z+=(c.z+rz*6.5-fz*.5-cam.z)*sm(6);cam.y=1.0;look(c.x+fx*1.2,.5,c.z+fz*1.2);FT=560}
    else{cam.x=c.x+hx*10;cam.z=c.z+hz*10;cam.y=1.4;look(c.x,.6,c.z);FT=560}
    F+=(FT-F)*Math.min(1,dt*(m==5?3:6));if(Math.abs(FT-F)>600)F=FT;
    if(shake>0){cam.x+=(Math.random()-.5)*shake*.03;cam.y+=(Math.random()-.5)*shake*.02}setCam()};
  // ---------- drawing ----------
  const WSKY=['#3e4652','#9aa2ae'];
  let sunP=null;
  // distant city skyline on the horizon (two clusters), windows light up at night
  const SKL=[...Array(70)].map((_,i)=>{const f=k=>{const r=Math.sin(i*91.7+k*17.3)*43758.5453;return r-Math.floor(r)};const cl=i<46;return{a:(cl?2.3:-.9)+((cl?i/46:(i-46)/24)-.5)*(cl?1.4:.7)+f(1)*.012,w:.012+f(2)*.026,h:(cl?18:12)+f(3)*(cl?78:46),v:(f(4)*3)|0,sp:f(5)<.18,s:(f(6)*1e4)|0}});
  const skyline=(c,hy,t)=>{const k=F/620,nt=t.night,base=nt?['#0d1226','#111830','#0a0f20']:[shade(t.hz,-.24),shade(t.hz,-.3),shade(t.hz,-.36)];
    for(const b of SKL){const rel=((b.a-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(rel)>1.3)continue;const x=W/2+rel*F,w=Math.max(2,b.w*F),top=hy-b.h*k;c.fillStyle=base[b.v];c.fillRect(x-w/2,top,w,hy-top+3);
      if(b.sp){c.fillRect(x-1,top-b.h*k*.3,2,b.h*k*.3);if(nt||T%1<.5){c.fillStyle='#ff3348';c.fillRect(x-1.5,top-b.h*k*.3-2,3,3)}}
      if(nt&&w>5){c.fillStyle='rgba(255,214,140,.75)';for(let yy=top+3;yy<hy-3;yy+=5)for(let xx=x-w/2+2;xx<x+w/2-2;xx+=4)if(((b.s+(xx*7|0)+(yy*13|0))%11)<3)c.fillRect(xx,yy,1.6,2)}
      else if(!nt&&w>6){c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x-w/2,top,w*.35,hy-top)}}};
  const drawSky=c=>{sunP=null;const hy=H/2-F*Math.tan(cam.p),t=tk,sk=wet&&!t.night?WSKY:t.sky;c.fillStyle=lg(c,0,Math.min(hy-260,0),0,hy,[[0,sk[0]],[1,sk[1]]]);c.fillRect(0,0,W,Math.max(0,hy)+2);
    if(t.night){c.fillStyle='#fff';for(let i=0;i<90;i++){const a=((i*137.5)%360)/360*TAU,x=((a-cam.yaw)/TAU*W*3%(W*3)+W*3)%(W*3)-W,y=hy-30-((i*53)%300);if(x>-2&&x<W)c.fillRect(x,y,1.5,1.5)}}
    const sa=t.sunset?.6:t.night?2.2:1.1,sx=W/2+Math.tan(((sa-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI)*F;
    if(!wet&&!snowy&&Math.abs(((sa-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI)<1.2){const syy=hy-(t.sunset?30:t.night?180:200);if(!t.night)sunP=[sx,syy];c.drawImage(GLOW,sx-160,syy-160,320,320);c.fillStyle=t.night?'#f0f0ff':t.sunset?'#ffd8a0':'#fffbe8';c.beginPath();c.arc(sx,syy,t.night?18:t.sunset?34:22,0,TAU);c.fill()}
    if((wet||snowy)&&!t.night)for(let i=0;i<16;i++){const a=i*.45,rel=((a-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(rel)>1.2)continue;const x=W/2+Math.tan(rel)*F*.6,y=hy-60-(i*29%110);c.globalAlpha=snowy?.3:.7;c.filter='none';c.drawImage(DCLOUD,x-200,y-55,400,110);c.globalAlpha=1}
    else if(!t.night)for(let i=0;i<9;i++){const a=i*.7+1.3,rel=((a-cam.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(rel)>1.1)continue;const x=W/2+Math.tan(rel)*F*.6,y=hy-90-(i*37%70)-F*.0;c.globalAlpha=t.sunset?.55:.85;c.drawImage(CLOUD,x-130,y-40,260,80);c.globalAlpha=1}
    // distant hills / skyline (parallax)
    for(const[layer,col,amp]of[[0,shade(t.hz,-.15),60],[1,shade(t.grass[1],-.35),30]]){if(layer==1&&!t.desert)skyline(c,hy,t);c.fillStyle=t.night?['#0a1028','#060c08'][layer]:col;c.beginPath();c.moveTo(0,hy+2);
      for(let x=0;x<=W;x+=12){const a=cam.yaw+(x-W/2)/F*(1-layer*.0)+layer*9,hh=t.city&&layer==0?(Math.floor(a*30)%5+2)*14*(.5+.5*Math.sin(Math.floor(a*30)*7)):amp*(.5+.3*Math.sin(a*3)+.2*Math.sin(a*7.3+layer));c.lineTo(x,hy-hh)}c.lineTo(W,hy+2);c.fill()}
    c.fillStyle=lg(c,0,hy,0,H,[[0,t.night?'#0a160a':shade(t.grass[0],-.15)],[1,t.grass[0]]]);c.fillRect(0,hy,W,H-hy+2);
    c.fillStyle=lg(c,0,hy-40,0,hy+6,[[0,'rgba(0,0,0,0)'],[1,t.night?'rgba(20,30,70,.5)':'rgba(255,255,255,.35)']]);c.fillRect(0,hy-40,W,46);return hy};
  const RGB={},hx2=h=>RGB[h]||(RGB[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  const mix=(h,f)=>{if(wet)f=Math.min(.6,f*1.15+.03);if(f<=0)return h;const a=hx2(h),b=hx2(wet?'#8a929e':snowy?'#dfe5ec':tk.hz);return`rgb(${a[0]+(b[0]-a[0])*f|0},${a[1]+(b[1]-a[1])*f|0},${a[2]+(b[2]-a[2])*f|0})`};
  const GRADE=[['rgba(255,200,140,.10)','rgba(40,60,120,.10)'],['rgba(255,140,80,.16)','rgba(90,30,90,.14)'],['rgba(60,90,200,.12)','rgba(0,0,30,.2)'],['rgba(255,190,110,.16)','rgba(120,60,20,.10)'],['rgba(220,235,255,.10)','rgba(60,80,120,.14)']];
  const fog=(c,hy)=>{if(cam.y>20)return;const[r,g,b]=hx2(wet?'#8a929e':snowy?'#e4e9ef':tk.hz),a=snowy?.42:wet?.36:tk.night?.22:.28,C=k=>`rgba(${r},${g},${b},${k})`;
    c.fillStyle=lg(c,0,hy-90,0,hy+110,[[0,C(0)],[.42,C(a)],[.55,C(a*.8)],[1,C(0)]]);c.fillRect(0,hy-90,W,200);c.fillStyle=C(snowy?.05:.025);c.fillRect(0,0,W,H)};
  const post=c=>{const ti=TR.indexOf(tk),gr=GRADE[ti]||GRADE[0];
    if(sunP&&!wet&&!snowy&&camMode!=6){let[sx,sy]=sunP;const rl=cam.roll||0;if(rl){const dx=sx-W/2,dy=sy-H/2,cr=Math.cos(-rl),sr=Math.sin(-rl);sx=W/2+dx*cr-dy*sr;sy=H/2+dx*sr+dy*cr}
      if(sx>0&&sx<W&&sy>-40){const vis=clamp(1-Math.abs(sx-W/2)/(W*.6),0,1)*clamp((sx<W/2?sx:W-sx)/120,0,1);c.save();c.globalCompositeOperation='lighter';
        // light shafts
        for(let i=0;i<9;i++){const a=Math.PI*.5+(i-4)*.2+Math.sin(T*.2+i)*.03,len=H*1.4;c.globalAlpha=.022*vis*(tk.sunset?1.6:1);c.fillStyle=tk.sunset?'#ffb070':'#fff2d0';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(a-.05)*len,sy+Math.sin(a-.05)*len);c.lineTo(sx+Math.cos(a+.05)*len,sy+Math.sin(a+.05)*len);c.fill()}
        // bloom + lens flare ghosts along the line through the centre
        c.globalAlpha=.55*vis;c.drawImage(GLOW,sx-260,sy-260,520,520);
        const fx=W/2-sx,fy=H/2-sy;for(const[k,r,col]of[[.5,26,'rgba(255,200,120,.22)'],[.9,14,'rgba(120,200,255,.25)'],[1.3,60,'rgba(255,120,80,.10)'],[1.7,22,'rgba(140,255,180,.18)'],[2.1,40,'rgba(255,220,160,.12)']]){c.globalAlpha=vis;c.fillStyle=col;c.beginPath();for(let j=0;j<6;j++){const a=j/6*TAU;c.lineTo(sx+fx*k+Math.cos(a)*r,sy+fy*k+Math.sin(a)*r)}c.fill()}
        c.restore()}}
    // speed: darker, blurred-looking edges and streaks
    if(state=='race'&&camMode<5){const k=clamp((me.v-35)/50,0,1);if(k>0){c.fillStyle=rg(c,W/2,H*.55,H*.35,W*.7,[[0,'rgba(0,0,0,0)'],[1,`rgba(0,0,0,${.32*k})`]]);c.fillRect(0,0,W,H);
      c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,255,255,${.06*k})`;c.lineWidth=3;c.beginPath();for(let i=0;i<22;i++){const a=(i*1.37+T*3)%TAU,r0=W*.42+((T*1400+i*97)%(W*.3));c.moveTo(W/2+Math.cos(a)*r0,H*.55+Math.sin(a)*r0*.55);c.lineTo(W/2+Math.cos(a)*(r0+90*k),H*.55+Math.sin(a)*(r0+90*k)*.55)}c.stroke();c.restore()}}
    // colour grade: warm highlights from the top, cool shadows at the bottom
    c.save();c.globalCompositeOperation='soft-light';c.fillStyle=lg(c,0,0,0,H,[[0,gr[0]],[1,gr[1]]]);c.fillRect(0,0,W,H);c.restore()};
  // ground textures, mapped onto each nearby road / grass strip with an affine transform
  const TXA=GFX.mk(256,256,(c,w,h)=>{for(let i=0;i<5200;i++){const l=Math.random()<.5;c.fillStyle=l?`rgba(255,255,255,${.05+Math.random()*.16})`:`rgba(0,0,0,${.08+Math.random()*.2})`;const r=Math.random()*1.6+.4;c.fillRect(Math.random()*w,Math.random()*h,r,r)}
    for(let i=0;i<26;i++){const x=Math.random()*w;c.strokeStyle=`rgba(0,0,0,${.03+Math.random()*.05})`;c.lineWidth=2+Math.random()*8;c.beginPath();c.moveTo(x,0);c.lineTo(x+(Math.random()-.5)*6,h);c.stroke()}
    c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1.2;for(let i=0;i<4;i++){let x=Math.random()*w,y=Math.random()*h;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*26;y+=Math.random()*18;c.lineTo(x,y)}c.stroke()}});
  const TXG=GFX.mk(256,256,(c,w,h)=>{for(let i=0;i<7000;i++){const l=Math.random()<.45;c.strokeStyle=l?`rgba(220,255,160,${.05+Math.random()*.12})`:`rgba(0,30,0,${.08+Math.random()*.16})`;c.lineWidth=1;const x=Math.random()*w,y=Math.random()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*3,y-2-Math.random()*4);c.stroke()}
    for(let i=0;i<30;i++){c.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,10+Math.random()*30,6+Math.random()*16,0,0,TAU);c.fill()}});
  let patC=null,PA,PG,texOn=typeof DOMMatrix!='undefined',lastN=0,fa=16,qT=0;
  const perfWatch=()=>{const now=performance.now();if(lastN){const d=Math.min(100,now-lastN);fa+=(d-fa)*.06;if(fa>22)qT+=d;else qT=Math.max(0,qT-d*.3);if(qT>1500)texOn=false}lastN=now};
  const texQuad=(c,pat,a,b,o0,o1,mu,mv,alpha)=>{const A=toC(a.x+a.nx*o0,0,a.z+a.nz*o0),B=toC(b.x+b.nx*o0,0,b.z+b.nz*o0),C=toC(a.x+a.nx*o1,0,a.z+a.nz*o1);if(A[2]<.6||B[2]<.6||C[2]<.6)return;
    const pa=pr(A),pb=pr(B),pc=pr(C),len=Math.hypot(b.x-a.x,b.z-a.z)||5,su=256/mu,sv=256/len,wu=(o1-o0)*su,wv=len*sv,ofs=0;
    pat.setTransform(new DOMMatrix([(pc[0]-pa[0])/wu,(pc[1]-pa[1])/wu,(pb[0]-pa[0])/wv,(pb[1]-pa[1])/wv,pa[0],pa[1]]).translate(o0*su,ofs));
    if(polyC(c,[A,B,toC(b.x+b.nx*o1,0,b.z+b.nz*o1),C])){c.globalAlpha=alpha;c.fillStyle=pat;c.fill();c.globalAlpha=1}};
  const drawTrack=c=>{const s=tk.seg,N=tk.N,cx=cam.x,cz=cam.z,R=cam.y>20?900:440,items=[];
    if(patC!==c){patC=c;PA=c.createPattern(TXA,'repeat');PG=c.createPattern(TXG,'repeat')}const TXD=cam.y>20||!texOn?0:120;
    const P=(g,o,y=0)=>toC(g.x+g.nx*o,y,g.z+g.nz*o);
    for(let i=0;i<N;i++){const a=s[i],b=s[(i+1)%N],d=Math.hypot(a.x-cx,a.z-cz);if(d>R)continue;const q=toC(a.x,0,a.z);if(q[2]<-30)continue;items.push({i,a,b,d:q[2],f:clamp((d-40)/(R-40),0,1)*(snowy?.5:.42)})}
    items.sort((p,q)=>q.d-p.d);
    for(const it of items){const{a,b,i}=it;
      const gr=tk.night?(Math.floor(i/3)%2?'#1c2a1c':'#182418'):Math.floor(i/3)%2?tk.grassL:tk.grass[1];c.fillStyle=mix(gr,it.f);if(polyC(c,[P(a,-HW-13),P(b,-HW-13),P(b,HW+13),P(a,HW+13)]))c.fill();if(it.d<TXD&&PG.setTransform){if(it.d<TXD*.6)texQuad(c,PG,a,b,-HW-13,HW+13,9,9,tk.night?.5:.9*(1-it.d/TXD/.6))}}
    for(const it of items){const{a,b,i}=it;
      if(a.kerb){c.fillStyle=mix(tk.night?'#3a3428':(i%2?'#d8c8a0':'#d2c098'),it.f);for(const sd of[-1,1]){if(polyC(c,[P(a,sd*(HW+1.4)),P(b,sd*(HW+1.4)),P(b,sd*(HW+11)),P(a,sd*(HW+11))]))c.fill()}
        c.fillStyle=mix(tk.night?'#3a3a44':'#7a7a84',it.f);for(const sd of[-1,1]){if(polyC(c,[P(a,sd*(HW+1.4)),P(b,sd*(HW+1.4)),P(b,sd*(HW+3.4)),P(a,sd*(HW+3.4))]))c.fill()}}}
    for(const it of items){const{a,b,i}=it;
      const hsh=((i*2654435761)>>>0)%5,ash=(wet?['#34363c','#323439','#36383f','#303237','#35373c']:['#4a4a52','#47474f','#4c4c55','#45454d','#4a4a50'])[hsh];c.fillStyle=mix(tk.night?['#2c2c36','#2a2a33','#2e2e38','#28282f','#2b2b34'][hsh]:ash,it.f);if(polyC(c,[P(a,-HW),P(b,-HW),P(b,HW),P(a,HW)]))c.fill();if(it.d<TXD&&PA.setTransform)texQuad(c,PA,a,b,-HW,HW,6,6,(wet?.6:.9)*(1-it.d/TXD));RFX.road(c,a,b,i,HW,toC,polyC,it.d);
      if(wet&&it.d<300&&hsh==2&&i%3==0){c.fillStyle='rgba(180,195,215,.2)';const o=(i*7%9-4)*.9;if(polyC(c,[P(a,o-1.6),P(b,o-2),P(b,o+2.2),P(a,o+1.4)]))c.fill()}
      if(it.d<260){c.fillStyle=wet?'rgba(140,150,170,.08)':'rgba(0,0,0,.13)';if(polyC(c,[P(a,a.line-1.3),P(b,b.line-1.3),P(b,b.line+1.3),P(a,a.line+1.3)]))c.fill();if(a.kerb&&i%2){c.fillStyle='rgba(10,10,12,.22)';const o=a.line+(a.k>0?-1:1)*.6;if(polyC(c,[P(a,o-.25),P(b,o-.15),P(b,o+.15),P(a,o+.25)]))c.fill()}}}
    for(const it of items){const{a,b,i}=it;
      if(a.kerb){c.fillStyle=Math.floor(i/1)%2?'#e11d2e':'#f4f4f4';for(const sd of[-1,1])if(polyC(c,[P(a,sd*HW),P(b,sd*HW),P(b,sd*(HW+1.4)),P(a,sd*(HW+1.4))]))c.fill()}
      else{c.fillStyle='#e8e8e8';for(const sd of[-1,1])if(polyC(c,[P(a,sd*(HW-.5)),P(b,sd*(HW-.5)),P(b,sd*(HW-.2)),P(a,sd*(HW-.2))]))c.fill()}
      if(i==0&&tk.slots)for(const sl of tk.slots){const g=sl.g;if(Math.hypot(g.x-cam.x,g.z-cam.z)>220)continue;const Q=(l,f)=>toC(g.x+g.nx*(sl.side+l)+g.tx*f,0,g.z+g.nz*(sl.side+l)+g.tz*f);c.fillStyle='rgba(255,255,255,.85)';
        for(const qd of[[Q(-1.4,3.5),Q(1.4,3.5),Q(1.4,3.2),Q(-1.4,3.2)],[Q(-1.4,3.5),Q(-1.2,3.5),Q(-1.2,1.8),Q(-1.4,1.8)],[Q(1.2,3.5),Q(1.4,3.5),Q(1.4,1.8),Q(1.2,1.8)]])if(polyC(c,qd))c.fill()}
      if(i<2){for(let k=-6;k<6;k++){c.fillStyle=(k+i)%2?'#111':'#fff';const o0=k*HW/6,o1=(k+1)*HW/6;if(polyC(c,[P(a,o0),P(b,o0),P(b,o1),P(a,o1)]))c.fill()}}
      if(tk.night&&i%9==4){/* lamp pool */const g=s[i];const q=toC(g.x+g.nx*(HW-1),0,g.z+g.nz*(HW-1));if(q[2]>1){const[x,y]=pr(q),r=F*14/q[2];c.globalAlpha=.25;c.drawImage(GLOW,x-r,y-r*.35,r*2,r*.7);c.globalAlpha=1}}}};
  // facade: ground-floor shop glass + door, floor ledges, windows that stay put on the wall (lit at random at night)
  const facade=(c,o,A,B,v,sh,dist)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),P=(u,y)=>v(A[0]+(B[0]-A[0])*u,y,A[1]+(B[1]-A[1])*u),Q=(u0,u1,y0,y1,col)=>{if(polyC(c,[P(u0,y0),P(u1,y0),P(u1,y1),P(u0,y1)])){c.fillStyle=col;c.fill()}};
    const nt=tk.night,fl=3.6,nf=Math.max(1,Math.floor((o.h-4.6)/fl)),nc=Math.max(2,Math.round(L/3.3)),sd=Math.abs((o.x*7.3+o.z*13.1)|0),st=sd%3,hsh=k=>((sd+k*2654435761)>>>0)%100;
    const GL=nt?['#141a26','#1a2230','#10161f']:['#2e4560','#3b5878','#27405a'],LIT=['#ffd890','#ffe6b0','#fff2d0'];
    Q(.03,.97,.25,3.5,nt?'#2a2418':'#1e2a38');if(nt&&hsh(1)<70)Q(.06,.94,.4,3.3,'rgba(255,210,140,.55)');Q(.43,.57,0,2.9,'#121418');Q(.38,.62,3.0,3.35,'#e11d2e');
    Q(0,1,3.6,4.1,shade(o.c,sh-.3-(nt?.5:0)));Q(0,1,o.h-.7,o.h,shade(o.c,sh+.12-(nt?.5:0)));
    const near=dist<200;
    for(let k=0;k<nf;k++){const y=4.6+k*fl;if(y+fl>o.h-.6)break;
      if(st==1&&!near){Q(.02,.98,y+.2,y+fl-.2,GL[k%3]);continue}
      if(!near||st==1){Q(.04,.96,y+.6,y+fl-.6,GL[(k+st)%3]);if(st!=1)Q(0,1,y+fl-.18,y+fl,shade(o.c,sh-.22-(nt?.5:0)));if(!near)continue}
      for(let i=0;i<nc;i++){const h=hsh(k*61+i*7);let col=GL[h%3];if(nt&&h<30)col=LIT[h%3];else if(!nt&&h>90)col='#6a86a8';
        if(st==0)Q((i+.2)/nc,(i+.8)/nc,y+.7,y+fl-.6,col);else if(st==1){if(nt&&h<30)Q((i+.06)/nc,(i+.94)/nc,y+.25,y+fl-.25,col)}else Q((i+.3)/nc,(i+.7)/nc,y+.4,y+fl-.3,col)}
      if(st==1)Q(0,1,y+fl-.12,y+fl+.12,shade(o.c,sh-.1-(nt?.5:0)))}};
  const drawScene=c=>{const out=[],R=cam.y>20?700:420;
    // world objects
    for(const o of tk.obj){if(o.k=='gantry'){const g=tk.seg[o.i];const q=toC(g.x,6,g.z);if(q[2]>0)out.push({d:q[2],o,g})}else{const dx=o.x-cam.x,dz=o.z-cam.z;if(dx*dx+dz*dz>R*R||(o.k=='stand'&&dx*dx+dz*dz>(TCH?190:280)**2))continue;const q=toC(o.x,2,o.z);if(q[2]<-20)continue;out.push({d:q[2],o})}}
    // barrier walls
    const s=tk.seg,N=tk.N;for(let i=0;i<N;i++){const a=s[i],dx=a.x-cam.x,dz=a.z-cam.z;if(dx*dx+dz*dz>200*200)continue;const b=s[(i+1)%N];for(const sd of[-1,1]){const p=[[a.x+a.nx*sd*(HW+13),a.z+a.nz*sd*(HW+13)],[b.x+b.nx*sd*(HW+13),b.z+b.nz*sd*(HW+13)]];const q=toC((p[0][0]+p[1][0])/2,.5,(p[0][1]+p[1][1])/2);if(q[2]<.3)continue;out.push({d:q[2],wall:p,i,sd})}}
    const faces=[];for(const car of cars){const dx=car.x-cam.x,dz=car.z-cam.z;if(dx*dx+dz*dz>R*R)continue;if(camMode==3&&car==me)continue;const q=toC(car.x,0,car.z);if(q[2]<-6)continue;
      out.push({d:q[2]+.01,shadow:car});carFaces(car,faces);if(car.nb){const sx=Math.sin(car.h),cx=Math.cos(car.h);for(const o of [-.24,.24]){const q=toC(car.x-sx*2.55+cx*o,.4,car.z-cx*2.55-sx*o);if(q[2]>.5)out.push({d:q[2]-.06,fn:c=>{const[x,y]=pr(q),r=F*(.55+.25*Math.sin(T*47+o*9))/q[2];c.globalCompositeOperation='lighter';c.drawImage(NGLOW,x-r,y-r,r*2,r*2);c.drawImage(NGLOW,x-r*.4,y-r*.4,r*.8,r*.8);c.globalCompositeOperation='source-over'}})}}}
    for(const f of faces)out.push(f);
    for(const p of smoke){const q=toC(p.x,p.y,p.z);if(q[2]>.5)out.push({d:q[2],sm:p,q})}
    for(const p of sparks){const q=toC(p.x,p.y,p.z);if(q[2]>.5)out.push({d:q[2]-.02,spk:p,q})}
    out.sort((a,b)=>b.d-a.d);
    for(const it of out){
      if(it.cc){if(polyC(c,it.cc)){c.fillStyle=it.fill;c.fill();if(it.fx)RFX.paint(c,it.cc,pr,it.fx)}continue}
      if(it.fn){it.fn(c);continue}
      if(it.ln){c.strokeStyle=it.cl;c.lineWidth=Math.max(1,F*it.w/it.ln[0][2]);c.lineCap='round';c.lineJoin='round';c.beginPath();it.ln.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();continue}
      if(it.shadow){const car=it.shadow,ch=Math.cos(car.h),sh=Math.sin(car.h),K=(MODELS[car.m|0]||MODELS[0]).S,v=(x,z,k=1)=>toC(car.x+x*K[0]*k*ch+z*K[2]*k*sh+.25,.02,car.z-x*K[0]*k*sh+z*K[2]*k*ch-.18);for(const[k,a]of[[1.12,.16],[1,.32]]){if(polyC(c,SHP.map(([x,z])=>v(x,z,k)))){c.fillStyle=`rgba(0,0,0,${a})`;c.fill()}}
        if(wet){const q0=toC(car.x,0,car.z),q1=toC(car.x,1,car.z);if(q0[2]>1){const[x0,y0]=pr(q0),[,y1]=pr(q1),hh=(y0-y1)*1.1,ww=F*2.2/q0[2];c.fillStyle=lg(c,0,y0,0,y0+hh,[[0,car.col+'55'],[1,car.col+'00']]);c.fillRect(x0-ww/2,y0,ww,hh)}}
        continue}
      if(it.spk){const p=it.spk,[x,y]=pr(it.q);if(p.deb){const r=Math.max(1.2,F*p.sz/it.q[2]);c.save();c.translate(x,y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-r,-r*.6,r*2,r*1.2);c.restore()}
        else{const q2=toC(p.x-p.vx*.035,p.y-p.vy*.035,p.z-p.vz*.035);if(q2[2]>.5){const[x2,y2]=pr(q2);c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,${190+(p.l*120|0)%60},90,${Math.min(1,p.l*2.2)})`;c.lineWidth=Math.max(1,F*.05/it.q[2]);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();c.globalCompositeOperation='source-over'}}continue}
      if(it.sm){const p=it.sm,[x,y]=pr(it.q),r=F*p.s*(2.2-p.l)/it.q[2];c.globalAlpha=p.l*(p.spray?.32:.5);if(p.dirt){c.globalAlpha=p.l*.3;c.fillStyle='rgb(150,120,80)';c.beginPath();c.arc(x,y,r*.28,0,TAU);c.fill()}else c.drawImage(SMK,x-r,y-r,r*2,r*2);c.globalAlpha=1;continue}
      if(it.wall){const[p0,p1]=it.wall,hh=it.sd>0?1:1.1;if(polyC(c,[toC(p0[0],0,p0[1]),toC(p1[0],0,p1[1]),toC(p1[0],hh,p1[1]),toC(p0[0],hh,p0[1])])){c.fillStyle=tk.seg[it.i].kerb?(it.i%2?'#1a1a1e':'#26262b'):tk.night?'#3a3a4a':(it.i%4<2?'#d8dce4':'#e11d2e');c.fill();if(tk.seg[it.i].kerb){const qa=toC(p0[0],hh*.85,p0[1]),qb=toC(p1[0],hh*.85,p1[1]);if(qa[2]<.8||qb[2]<.8)continue;const a=pr(qa),b=pr(qb);c.strokeStyle=it.i%4<2?'#e11d2e':'#f4f4f4';c.lineWidth=Math.max(1,F*.12/Math.max(1,toC(p0[0],0,p0[1])[2]));c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}}continue}
      const o=it.o;
      if(o.k=='tree'){const q=toC(o.x,0,o.z);if(q[2]<1)continue;const[x,y]=pr(q),h=F*14*o.s/q[2],w=h*.66;c.fillStyle=tk.night?'rgba(0,0,0,.25)':'rgba(10,30,10,.28)';c.beginPath();c.ellipse(x+w*.12,y,w*.42,w*.1,0,0,TAU);c.fill();c.drawImage((tk.desert?CACT:tk.night?TREEN:(typeof snowy!='undefined'&&snowy)?TREES:TREE)[o.v],x-w/2,y-h,w,h)}
      else if(o.k=='bush'){const q=toC(o.x,0,o.z);if(q[2]<1)continue;const[x,y]=pr(q),h=F*1.9*o.s/q[2],w=h*1.75;c.drawImage((tk.desert?BUSHD:tk.night?BUSHN:(typeof snowy!='undefined'&&snowy)?BUSHS:BUSH)[o.v],x-w/2,y-h*.92,w,h)}
      else if(o.k=='lamp'){const q=toC(o.x,0,o.z),q2=toC(o.x,12,o.z);if(q[2]<1)continue;const[x,y]=pr(q),[x2,y2]=pr(q2);c.strokeStyle='#5a5a66';c.lineWidth=Math.max(1,F*.25/q[2]);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();const r=F*5/q[2];c.drawImage(GLOW,x2-r,y2-r,r*2,r*2)}
      else if(o.k=='board'||o.k=='stand'){const ca=Math.cos(o.a),sa=Math.sin(o.a),len=o.k=='stand'?22:9,ht=o.k=='stand'?9:2.2,v=(l,y,dd=0)=>toC(o.x+sa*l+ca*dd,y,o.z+ca*l-sa*dd);
        if(o.k=='stand'){const nt=tk.night,P=(pts,col)=>{const p=clipNear(pts);if(p.length<3)return null;c.beginPath();p.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();if(col){c.fillStyle=col;c.fill()}return p};
          const dk=(h)=>nt?h.replace(/[0-9a-f]{2}/gi,m=>Math.round(parseInt(m,16)*.45).toString(16).padStart(2,'0')):h;
          // back wall, side walls
          P([v(-len,0,-10),v(len,0,-10),v(len,9.5,-10),v(-len,9.5,-10)],dk('#4a4c56'));
          // stepped rows of fans, back to front
          for(let t=4;t>=0;t--){const d0=-t*2,y0=.9+t*1.5;
            {const nC=6,cw=len*2/nC;for(let k=0;k<nC;k++){const l0=-len+k*cw,l1=l0+cw,dd=d0-1.1,qa=v(l0,y0,dd),qb=v(l1,y0,dd),qd=v(l0,y0+1.75,dd);if(qa[2]<.5||qb[2]<.5||qd[2]<.5)continue;
              const[Ax,Ay]=pr(qa),[Bx,By]=pr(qb),[Dx,Dy]=pr(qd);if(Math.abs(Bx-Ax)<1.5&&Math.abs(By-Ay)<1.5)continue;const vr=CRW[((k*7+t*3+Math.round(o.x))%4+4)%4],img=vr[((Math.floor(T*1.6+k*.55+t*.35+o.z*.05))&1)+(nt?2:0)];
              c.save();c.transform((Bx-Ax)/192,(By-Ay)/192,(Ax-Dx)/56,(Ay-Dy)/56,Dx,Dy);c.drawImage(img,0,0);c.restore()}}
            P([v(-len,t?y0-1.5:0,d0),v(len,t?y0-1.5:0,d0),v(len,y0,d0),v(-len,y0,d0)],dk(t%2?'#b9bcc6':'#a6a9b4'));
            P([v(-len,y0,d0),v(len,y0,d0),v(len,y0,d0-2),v(-len,y0,d0-2)],dk('#8e919c'))}
          P([v(-len,0,.2),v(len,0,.2),v(len,.95,.2),v(-len,.95,.2)],dk('#e11d2e'));
          for(const sl of[-1,1])P([v(sl*len,0,.2),v(sl*len,0,-10),v(sl*len,9.5,-10),v(sl*len,1,.2)],dk('#5a5c66'));
          // roof on pillars
          for(const pl of[-len,-len/3,len/3,len]){P([v(pl-.35,0,.4),v(pl+.35,0,.4),v(pl+.35,11,.4),v(pl-.35,11,.4)],dk('#d8dae2'))}
          P([v(-len-1,11,1.4),v(len+1,11,1.4),v(len+1,11.6,-10.5),v(-len-1,11.6,-10.5)],dk('#2a2b33'));P([v(-len-1,11,1.4),v(len+1,11,1.4),v(len+1,12.2,1.4),v(-len-1,12.2,1.4)],dk('#e11d2e'))}
        else{const a=[v(-len,.4),v(len,.4),v(len,ht),v(-len,ht)];const p=clipNear(a);if(p.length>=3){c.beginPath();p.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.save();c.clip();const xs=p.map(q=>pr(q)[0]),ys=p.map(q=>pr(q)[1]);c.drawImage(ADS[o.ad||0],Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs)+1,Math.max(...ys)-Math.min(...ys)+1);c.restore()}}}
      else if(o.k=='bld'){const ca=Math.cos(o.a),sa=Math.sin(o.a),v=(x,y,z)=>toC(o.x+x*ca+z*sa,y,o.z-x*sa+z*ca),w=o.w/2,d=o.d/2,dist=Math.hypot(o.x-cam.x,o.z-cam.z);
        for(const[A,B,n]of[[[-w,d],[w,d],[sa,0,ca]],[[w,-d],[-w,-d],[-sa,0,-ca]],[[w,d],[w,-d],[ca,0,-sa]],[[-w,-d],[-w,d],[-ca,0,sa]]]){if((cam.x-o.x)*n[0]+(cam.z-o.z)*n[2]<=0)continue;
          const pts=[v(A[0],0,A[1]),v(B[0],0,B[1]),v(B[0],o.h,B[1]),v(A[0],o.h,A[1])];if(!polyC(c,pts))continue;const sh=(n[0]*.4-n[2]*.3)*.5-.1;c.fillStyle=shade(o.c,sh-(tk.night?.55:0));c.fill();
          if(o.rock){c.strokeStyle='rgba(60,20,10,.25)';c.lineWidth=1;c.stroke();continue}
          if(o.pit){if(Math.abs(n[0]*ca-n[2]*sa)>.7){c.save();c.clip();const ys=pts.map(q=>q[2]>.3?pr(q)[1]:H);c.fillStyle='#e11d2e';const yy=Math.min(...ys);c.fillRect(0,yy,W,Math.max(2,(Math.max(...ys)-yy)*.18));c.restore()}continue}
          facade(c,o,A,B,v,sh,dist)}
        if(cam.y>o.h){const pts=[v(-w,o.h,d),v(w,o.h,d),v(w,o.h,-d),v(-w,o.h,-d)];if(polyC(c,pts)){c.fillStyle=shade(o.c,-.28-(tk.night?.5:0));c.fill()}}}
      else if(o.k=='gantry'){const g=it.g,v=(l,y)=>toC(g.x+g.nx*l,y,g.z+g.nz*l);for(const sd of[-1,1]){const a=[v(sd*(HW+1),0),v(sd*(HW+1.6),0),v(sd*(HW+1.6),7),v(sd*(HW+1),7)];if(polyC(c,a)){c.fillStyle='#2a2a32';c.fill()}}
        if(polyC(c,[v(-HW-1.6,5.5),v(HW+1.6,5.5),v(HW+1.6,7.5),v(-HW-1.6,7.5)])){c.fillStyle='#1a1a20';c.fill()}
        for(let k=0;k<5;k++)for(let row=0;row<3;row++){const q=v(-3+k*1.5,7.1-row*.55);if(q[2]<.5)continue;const[x,y]=pr(q),r=F*.22/q[2],cl=lampCol(k,row),on=cl.length&&!/^#[0-3]/.test(cl);c.fillStyle=cl;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();if(on){c.globalAlpha=.8;c.drawImage(row==0?RGLOW:GLOW,x-r*3,y-r*3,r*6,r*6);c.globalAlpha=1}}}}};
const lampCol=(k,row)=>{const L=lights;if(row==0)return state=='grid'&&L>k&&L<=5?'#ff2a3a':'#3a0a10';if(row==1)return state=='grid'&&L==6?'#ffc81a':'#3a2a08';return(state=='race'&&raceT<1.6)?'#6cff8a':'#0a2a14'};
  // ---------- luxury cockpit: cream + red leather, chrome round gauges and vents, carbon fibre, exposed chrome gear linkage ----------
  let CARB=null,STITCH=null;
  const leather=(c,x0,y0,x1,y1,a,b)=>lg(c,x0,y0,x1,y1,[[0,a],[1,b]]);
  const stitch=(c,pts,col='rgba(255,240,220,.75)',w=1.4)=>{c.save();c.setLineDash([5,4]);c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()};
  const chromeRing=(c,x,y,r,w)=>{c.lineWidth=w;c.strokeStyle=lg(c,x,y-r,x,y+r,[[0,'#ffffff'],[.3,'#9aa0ac'],[.55,'#f4f6fa'],[.8,'#6a707c'],[1,'#d8dce4']]);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()};
  const gauge=(c,x,y,r,val,max,label,red)=>{c.fillStyle=rg(c,x,y-r*.3,r*.1,r,[[0,'#2a2a30'],[1,'#0a0a0e']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    c.fillStyle='#f2ead8';c.beginPath();c.arc(x,y,r*.82,0,TAU);c.fill();c.fillStyle=rg(c,x,y,r*.2,r*.82,[[0,'#ffffff'],[1,'#e2d8c2']]);c.beginPath();c.arc(x,y,r*.8,0,TAU);c.fill();
    const a0=Math.PI*.75,a1=Math.PI*2.25;c.strokeStyle='#1a1a1e';for(let k=0;k<=10;k++){const a=a0+(a1-a0)*k/10;c.lineWidth=k%2?1:2;c.beginPath();c.moveTo(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62);c.lineTo(x+Math.cos(a)*r*.76,y+Math.sin(a)*r*.76);c.stroke()}
    if(red){c.strokeStyle='#e11d2e';c.lineWidth=r*.1;c.beginPath();c.arc(x,y,r*.7,a0+(a1-a0)*.8,a1);c.stroke()}
    c.fillStyle='#5a4a40';c.font=`600 ${Math.max(7,r*.18)}px Outfit,sans-serif`;c.textAlign='center';c.fillText(label,x,y+r*.42);
    const a=a0+(a1-a0)*clamp(val/max,0,1);c.strokeStyle='#e11d2e';c.lineWidth=Math.max(1.5,r*.06);c.lineCap='round';c.beginPath();c.moveTo(x-Math.cos(a)*r*.12,y-Math.sin(a)*r*.12);c.lineTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);c.stroke();
    c.fillStyle='#c8ccd6';c.beginPath();c.arc(x,y,r*.1,0,TAU);c.fill();chromeRing(c,x,y,r,Math.max(2,r*.13));
    c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(x-r*.25,y-r*.4,r*.45,r*.18,-.4,0,TAU);c.fill()};
  const vent=(c,x,y,r)=>{c.fillStyle='#0c0c10';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle=lg(c,x-r,y,x+r,y,[[0,'#6a707c'],[.4,'#f4f6fa'],[1,'#5a606c']]);c.beginPath();c.arc(x,y,r*.84,0,TAU);c.fill();
    c.fillStyle='#16161a';c.beginPath();c.arc(x,y,r*.62,0,TAU);c.fill();c.strokeStyle='#b8bcc6';c.lineWidth=1.6;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(x-r*.58,y+k*r*.2);c.lineTo(x+r*.58,y+k*r*.2);c.stroke()}
    c.fillStyle=lg(c,0,y-r*.3,0,y+r*.3,[[0,'#ffffff'],[1,'#8a909c']]);c.beginPath();c.arc(x,y,r*.18,0,TAU);c.fill();chromeRing(c,x,y,r,r*.14)};
  // ---------- second car (Vento Roadster): orange suede + fine carbon cockpit with a floating digital screen ----------
  let SUE=null,CF2=null;
  const cockpit2=c=>{if(!SUE){const t=mk(96,96,k=>{k.fillStyle='#1b1c20';k.fillRect(0,0,96,96);for(let i=0;i<2600;i++){const v=Math.random();k.fillStyle=v<.5?`rgba(0,0,0,${Math.random()*.3})`:`rgba(255,255,255,${Math.random()*.06})`;k.fillRect(Math.random()*96,Math.random()*96,1+Math.random()*2,1)}});SUE=c.createPattern(t,'repeat');
      const u=mk(10,10,k=>{k.fillStyle='#161618';k.fillRect(0,0,10,10);for(let y=0;y<10;y+=5)for(let x=0;x<10;x+=5){const o=((x+y)/5)%2;k.fillStyle=o?'#2a2a2e':'#1e1e22';k.fillRect(x,y,5,5);k.fillStyle='rgba(255,255,255,.07)';k.fillRect(x,y,o?5:1,o?1:5)}});CF2=c.createPattern(u,'repeat')}
    const st=me.steer,kmh=me.v*3.6,rpm=me.v/98*7,gear=me.v<1?0:Math.min(7,1+Math.floor(rpm)),inG=me.v<1?.1:rpm-(gear-1),pos=order().indexOf(me)+1;
    // fill a path with suede, then shade it with a gradient
    const sue=(path,x0,y0,x1,y1,lt=.18,dk=.45)=>{c.beginPath();path();c.fillStyle=SUE;c.fill();c.fillStyle=lg(c,x0,y0,x1,y1,[[0,`rgba(255,255,255,${lt*.35})`],[.45,'rgba(0,0,0,0)'],[1,`rgba(0,0,0,${dk})`]]);c.fill()};
    const seam=(pts,col='rgba(120,120,130,.4)',w=1.6)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
    const cf=path=>{c.beginPath();path();c.fillStyle=CF2;c.fill()};
    // open roadster: thin carbon windscreen frame on top, mirror hanging in the middle
    cf(()=>{c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,22);c.quadraticCurveTo(W/2,-6,0,22);c.closePath()});c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,22);c.quadraticCurveTo(W/2,-6,W,22);c.stroke();
    c.fillStyle='#1a1a1e';c.fillRect(W*.5-3,6,6,22);c.fillStyle='#0e0e10';c.beginPath();c.roundRect(W*.5-96,24,192,42,14);c.fill();c.fillStyle=lg(c,0,28,0,62,[[0,(wet&&!tk.night?WSKY:tk.sky)[1]],[.55,tk.hz||'#aab'],[.56,'#55555e'],[1,'#3a3a42']]);c.beginPath();c.roundRect(W*.5-90,28,180,34,11);c.fill();
    {const beh=order()[pos];if(beh){const d=Math.hypot(beh.x-me.x,beh.z-me.z);if(d<70){const s2=clamp(30/d,.15,1.4);c.fillStyle=beh.col;c.beginPath();c.roundRect(W*.5-22*s2,52-10*s2,44*s2,12*s2,4*s2);c.fill()}}}
    c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.ellipse(W*.5-40,33,40,4,-.05,0,TAU);c.fill();
    // slim carbon A-pillars with an orange inner strip
    for(const sd of[-1,1]){const X=x=>sd<0?x:W-x;cf(()=>{c.moveTo(X(0),34);c.lineTo(X(50),14);c.lineTo(X(206),352);c.lineTo(X(172),364);c.lineTo(X(0),110);c.closePath()});
      sue(()=>{c.moveTo(X(0),110);c.lineTo(X(172),364);c.lineTo(X(162),376);c.lineTo(X(0),150);c.closePath()},0,110,0,376);
      c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=2;c.beginPath();c.moveTo(X(48),18);c.lineTo(X(200),350);c.stroke()}
    // everything below sits lower so more of the track shows
    c.save();c.translate(0,62);
    // carbon upper dash + wide black suede dash roll
    const dy=300;cf(()=>{c.moveTo(0,dy-50);c.quadraticCurveTo(W/2,dy-86,W,dy-50);c.lineTo(W,dy-20);c.quadraticCurveTo(W/2,dy-52,0,dy-20);c.closePath()});
    sue(()=>{c.moveTo(0,dy-22);c.quadraticCurveTo(W/2,dy-54,W,dy-22);c.lineTo(W,dy+36);c.quadraticCurveTo(W/2,dy+8,0,dy+36);c.closePath()},0,dy-50,0,dy+36,.3,.35);
    seam([[0,dy-14],[W*.25,dy-30],[W*.5,dy-36],[W*.75,dy-30],[W,dy-14]],'rgba(140,40,40,.45)',1.2);
    // dot speaker grilles on the dash top
    for(const gx of[W*.24,W*.79]){for(let k=0;k<90;k++){const a=k*2.4,r=Math.sqrt(k)*2.1;c.fillStyle='rgba(70,50,25,.55)';c.beginPath();c.arc(gx+Math.cos(a)*r*1.9,dy-24+Math.sin(a)*r*.55,1.1,0,TAU);c.fill()}}
    // lower carbon fascia
    cf(()=>{c.moveTo(0,dy+34);c.quadraticCurveTo(W/2,dy+6,W,dy+34);c.lineTo(W,H);c.lineTo(0,H);c.closePath()});
    // slim horizontal slatted vents
    const slat=(x,y,w,h)=>{c.fillStyle='#0a0a0c';c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill();c.strokeStyle='#3a3a40';c.lineWidth=1.5;for(let k=1;k<4;k++){c.beginPath();c.moveTo(x+6,y+k*h/4);c.lineTo(x+w-6,y+k*h/4);c.stroke()}c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.beginPath();c.roundRect(x,y,w,h,h/2);c.stroke()};
    slat(W*.205,dy+38,120,22);slat(W*.66,dy+30,130,20);slat(W*.82,dy+38,120,20);
    // left door: big sculpted orange panel with a black pocket
    sue(()=>{c.moveTo(0,250);c.lineTo(150,322);c.quadraticCurveTo(205,350,190,400);c.lineTo(140,H);c.lineTo(0,H);c.closePath()},0,250,190,H,.22,.5);
    c.fillStyle='#0a0a0c';c.beginPath();c.moveTo(12,340);c.quadraticCurveTo(110,350,120,420);c.quadraticCurveTo(110,500,60,H);c.lineTo(10,H);c.closePath();c.fill();
    seam([[150,324],[184,360],[176,410],[132,H]]);
    // right side: passenger dash wing + door panel
    sue(()=>{c.moveTo(W,240);c.lineTo(W-190,312);c.quadraticCurveTo(W-240,350,W-210,400);c.lineTo(W-150,H);c.lineTo(W,H);c.closePath()},W,240,W-210,H,.22,.5);
    c.fillStyle='#0a0a0c';c.beginPath();c.moveTo(W-14,330);c.quadraticCurveTo(W-130,348,W-150,412);c.quadraticCurveTo(W-130,490,W-80,H);c.lineTo(W-12,H);c.closePath();c.fill();
    seam([[W-190,314],[W-226,360],[W-206,412],[W-160,H]]);
    // centre tunnel in orange suede with a carbon slot
    sue(()=>{c.moveTo(W*.6,H);c.lineTo(W*.64,430);c.quadraticCurveTo(W*.7,404,W*.76,430);c.lineTo(W*.8,H);c.closePath()},W*.6,0,W*.8,0,.25,.45);
    c.fillStyle='#0a0a0c';c.beginPath();c.roundRect(W*.672,452,W*.056,70,14);c.fill();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;c.stroke();
    // portrait centre touchscreen on a slim stalk
    {const sx=W*.7-46,sy=dy+44,sw=92,sh=124;c.fillStyle='#2a2a2e';c.fillRect(W*.7-6,sy+sh,12,34);c.fillStyle=lg(c,sx,0,sx+sw,0,[[0,'#5a5e66'],[.5,'#b8bcc4'],[1,'#4a4e56']]);c.beginPath();c.roundRect(sx-4,sy-4,sw+8,sh+8,12);c.fill();
      c.fillStyle='#07080a';c.beginPath();c.roundRect(sx,sy,sw,sh,9);c.fill();
      c.fillStyle='#ff8a1e';c.font='700 9px Outfit,sans-serif';c.textAlign='left';c.fillText('P'+pos+'  ·  LAP '+clamp(me.lap+1,1,LAPS)+'/'+LAPS,sx+8,sy+16);
      let mx0=1e9,mx1=-1e9,mz0=1e9,mz1=-1e9;for(const q of tk.seg){mx0=Math.min(mx0,q.x);mx1=Math.max(mx1,q.x);mz0=Math.min(mz0,q.z);mz1=Math.max(mz1,q.z)}const ms=Math.min(76/(mx1-mx0),56/(mz1-mz0)),M=(x,z)=>[sx+sw/2+(x-(mx0+mx1)/2)*ms,sy+54-(z-(mz0+mz1)/2)*ms];
      c.strokeStyle='rgba(255,150,60,.85)';c.lineWidth=1.5;c.beginPath();tk.seg.forEach((q,k)=>{if(k%3)return;const[x,y]=M(q.x,q.z);k?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();for(const car of cars){const[x,y]=M(car.x,car.z);c.fillStyle=car==me?'#fff':car.col;c.beginPath();c.arc(x,y,car==me?3:2,0,TAU);c.fill()}
      // music card
      c.fillStyle='#16181c';c.beginPath();c.roundRect(sx+6,sy+88,sw-12,30,6);c.fill();c.fillStyle=lg(c,sx+10,0,sx+32,0,[[0,'#ff8a1e'],[1,'#e11d2e']]);c.fillRect(sx+10,sy+92,22,22);c.fillStyle='#ddd';c.font='600 7px Outfit,sans-serif';c.fillText('Night Drive',sx+36,sy+101);c.fillStyle='#888';c.fillText('Crimzo FM',sx+36,sy+111);
      c.fillStyle='#ff8a1e';c.fillRect(sx+36,sy+114,(sw-50)*((T*.02)%1),2);
      c.fillStyle='#1a1a1e';c.beginPath();c.arc(W*.7,sy+sh+22,9,0,TAU);c.fill();c.strokeStyle='#8a8e96';c.lineWidth=2;c.stroke()}
    // floating digital driver display
    {const cx=W*.5,cy=dy+6;c.fillStyle='#0c0c0e';c.beginPath();c.roundRect(cx-160,cy-40,320,92,14);c.fill();c.strokeStyle='#3a3a40';c.lineWidth=2;c.stroke();
      c.fillStyle=lg(c,0,cy-36,0,cy+48,[[0,'#16120e'],[1,'#060608']]);c.beginPath();c.roundRect(cx-154,cy-34,308,80,10);c.fill();
      const a0=Math.PI*.8,a1=Math.PI*2.2,R0=34;c.lineWidth=5;c.strokeStyle='#2a2420';c.beginPath();c.arc(cx,cy+14,R0,a0,a1);c.stroke();c.strokeStyle=inG>.85?'#ff3b30':'#ff8a1e';c.beginPath();c.arc(cx,cy+14,R0,a0,a0+(a1-a0)*clamp(inG,0,1));c.stroke();
      c.fillStyle='#ff8a1e';c.font='400 30px "Russo One",sans-serif';c.textAlign='center';c.fillText(gear||'N',cx,cy+24);
      c.fillStyle='#fff';c.font='400 22px "Russo One",sans-serif';c.textAlign='right';c.fillText(Math.round(kmh),cx-56,cy+20);c.fillStyle='#999';c.font='600 9px Outfit,sans-serif';c.fillText('KM/H',cx-56,cy+34);
      c.textAlign='left';c.fillStyle='#ddd';c.font='600 10px Outfit,sans-serif';c.fillText('P'+pos+' / '+NC,cx+56,cy+4);c.fillText('LAP '+clamp(me.lap+1,1,LAPS)+'/'+LAPS,cx+56,cy+18);c.fillStyle=nitroT>0?'#8fd0ff':'#ff8a1e';c.fillText(nitroT>0?'BOOST':'SPORT',cx+56,cy+32);
      c.fillStyle='#ff8a1e';c.fillRect(cx-146,cy-26,6,6);c.fillStyle='#777';c.font='600 8px Outfit,sans-serif';c.textAlign='left';c.fillText('TRACK MODE',cx-136,cy-20);
      for(let k=0;k<10;k++){const on=inG>k/10;c.fillStyle=on?(k<6?'#ff8a1e':'#ff3b30'):'#221c18';c.fillRect(cx-60+k*12,cy-30,9,4)}}
    // seat bolsters + belt at the bottom corners
    sue(()=>{c.moveTo(150,H);c.quadraticCurveTo(190,470,240,456);c.lineTo(262,H);c.closePath()},150,456,262,H,.25,.5);
    sue(()=>{c.moveTo(W-150,H);c.quadraticCurveTo(W-190,470,W-240,456);c.lineTo(W-262,H);c.closePath()},W-150,456,W-262,H,.25,.5);
    c.fillStyle='#141416';c.beginPath();c.moveTo(W-250,H);c.lineTo(W-200,452);c.lineTo(W-184,458);c.lineTo(W-228,H);c.fill();c.fillStyle='#9aa0a8';c.beginPath();c.roundRect(W-214,470,22,12,3);c.fill();
    // steering wheel: orange suede rim, carbon spokes and paddles, orange centre
    c.save();c.translate(W*.5,H-62+18);c.rotate(st*1.1);const RX=150,RY=116,RR=72;
    c.fillStyle=CF2;for(const sd of[-1,1]){c.beginPath();c.roundRect(sd*74-(sd<0?40:0),-100,40,48,10);c.fill()}
    const rim=()=>{c.beginPath();c.roundRect(-RX,-RY,RX*2,RY*2,RR)};
    c.lineWidth=31;c.strokeStyle='#6a5232';rim();c.stroke();c.lineWidth=27;c.strokeStyle=SUE;rim();c.stroke();
    c.lineWidth=27;c.strokeStyle=lg(c,0,-RY-16,0,RY,[[0,'rgba(255,250,235,.35)'],[.25,'rgba(0,0,0,0)'],[1,'rgba(50,32,10,.4)']]);rim();c.stroke();
    c.save();c.setLineDash([4,4]);c.lineWidth=1.2;c.strokeStyle='rgba(150,40,40,.7)';c.beginPath();c.roundRect(-RX+12,-RY+12,RX*2-24,RY*2-24,RR-12);c.stroke();c.restore();
    c.fillStyle='#16161a';c.fillRect(-18,-RY-16,36,10);c.fillStyle='#ffffff';c.fillRect(-3,-RY-16,6,10);
    for(const a of[Math.PI,0,Math.PI*.5]){c.save();c.rotate(a);c.fillStyle=CF2;c.beginPath();c.moveTo(38,-17);c.lineTo((a==Math.PI*.5?RY:RX)-12,-14);c.lineTo((a==Math.PI*.5?RY:RX)-12,14);c.lineTo(38,17);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1.5;c.stroke();
      if(a!=Math.PI*.5){c.fillStyle='#0a0a0c';for(let k=0;k<2;k++){c.beginPath();c.arc(64+k*28,0,6,0,TAU);c.fill();c.strokeStyle='#ff8a1e';c.lineWidth=1.5;c.stroke()}}c.restore()}
    c.fillStyle='#16161a';c.beginPath();c.arc(0,0,48,0,TAU);c.fill();c.beginPath();c.arc(0,0,40,0,TAU);c.fillStyle=SUE;c.fill();c.fillStyle=rg(c,-10,-14,3,44,[[0,'rgba(255,250,235,.35)'],[1,'rgba(50,32,10,.4)']]);c.fill();
    c.strokeStyle='#16161a';c.lineWidth=3;c.beginPath();c.arc(0,0,18,0,TAU);c.stroke();
    for(let k=0;k<9;k++){const on=inG>k/9*.95;c.fillStyle=on?(k<4?'#ff8a1e':k<7?'#ff3b30':'#5ad4ff'):'#2a2a30';c.beginPath();c.arc((k-4)*12,-RY+26,3.5,0,TAU);c.fill()}
    for(const sd of[-1,1]){const hx=sd*RX,hy=-20;c.fillStyle=lg(c,hx-30,hy-30,hx+30,hy+30,[[0,'#3a3a42'],[1,'#121216']]);c.beginPath();c.ellipse(hx,hy,26,36,0,0,TAU);c.fill();c.strokeStyle='rgba(255,138,30,.9)';c.lineWidth=3;c.beginPath();c.ellipse(hx,hy,19,27,0,sd<0?-.6:Math.PI-.6,sd<0?.8:Math.PI+.8);c.stroke()}
    c.restore();
    c.fillStyle=lg(c,0,dy-40,0,dy+40,[[0,'rgba(255,255,255,.1)'],[1,'rgba(255,255,255,0)']]);c.fillRect(0,dy-40,W,80);c.restore()};
  const cockpit=c=>{if((me.m|0)==1)return cockpit2(c);if(!CARB){const t=mk(16,16,k=>{k.fillStyle='#141418';k.fillRect(0,0,16,16);for(let y=0;y<16;y+=4)for(let x=0;x<16;x+=4){const o=((x+y)/4)%2;k.fillStyle=o?'#24242a':'#1c1c22';k.fillRect(x,y,4,4);k.fillStyle='rgba(255,255,255,.06)';k.fillRect(x,y,o?4:1,o?1:4)}});CARB=c.createPattern(t,'repeat')}
    const st=me.steer,kmh=me.v*3.6,rpm=me.v/98*7,gear=me.v<1?0:Math.min(7,1+Math.floor(rpm)),inG=me.v<1?.1:rpm-(gear-1);
    // windscreen header (carbon) with red leather lining
    c.fillStyle=CARB;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,70);c.quadraticCurveTo(W/2,24,0,70);c.closePath();c.fill();
    c.fillStyle=leather(c,0,30,0,62,'#c4182a','#7a0a16');c.beginPath();c.moveTo(0,70);c.quadraticCurveTo(W/2,24,W,70);c.lineTo(W,84);c.quadraticCurveTo(W/2,40,0,84);c.closePath();c.fill();stitch(c,[[0,78],[W*.25,56],[W*.5,49],[W*.75,56],[W,78]]);
    // rear-view mirror
    c.fillStyle='#2a2a30';c.fillRect(W*.5-4,38,8,22);c.fillStyle='#16161a';c.beginPath();c.roundRect(W*.5-92,54,184,44,20);c.fill();c.fillStyle=lg(c,0,58,0,96,[[0,(wet&&!tk.night?WSKY:tk.sky)[1]],[.55,tk.hz||'#aab'],[.56,'#55555e'],[1,'#3a3a42']]);c.beginPath();c.roundRect(W*.5-86,58,172,36,16);c.fill();
    {const bh=order().indexOf(me);const beh=order()[bh+1];if(beh){const d=Math.hypot(beh.x-me.x,beh.z-me.z);if(d<70){const s2=clamp(30/d,.15,1.4);c.fillStyle=beh.col;c.beginPath();c.roundRect(W*.5-22*s2,82-10*s2,44*s2,12*s2,4*s2);c.fill();c.fillStyle='#fff';c.fillRect(W*.5-18*s2,80-6*s2,8*s2,3*s2);c.fillRect(W*.5+10*s2,80-6*s2,8*s2,3*s2)}}}
    c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(W*.5-40,64,40,5,-.05,0,TAU);c.fill();
    // A-pillars wrapped in red leather
    for(const sd of[-1,1]){const X=x=>sd<0?x:W-x;c.fillStyle=leather(c,X(0),0,X(190),0,'#8a0c1a','#d01c30');c.beginPath();c.moveTo(X(0),80);c.lineTo(X(118),64);c.lineTo(X(250),340);c.lineTo(X(170),370);c.lineTo(X(0),430);c.closePath();c.fill();
      c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=2;c.beginPath();c.moveTo(X(118),64);c.lineTo(X(250),340);c.stroke();stitch(c,[[X(104),74],[X(228),336]]);
      c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(X(100),70);c.lineTo(X(112),68);c.lineTo(X(236),338);c.lineTo(X(224),342);c.fill()}
    // dashboard: red leather top roll, cream leather fascia
    const dy=345;c.fillStyle=leather(c,0,dy-40,0,dy+20,'#d82034','#8a0c1a');c.beginPath();c.moveTo(0,dy-30);c.quadraticCurveTo(W*.25,dy-14,W*.5,dy-10);c.quadraticCurveTo(W*.75,dy-14,W,dy-30);c.lineTo(W,dy+16);c.quadraticCurveTo(W/2,dy+6,0,dy+16);c.closePath();c.fill();
    stitch(c,[[0,dy-18],[W*.25,dy-4],[W*.5,dy],[W*.75,dy-4],[W,dy-18]]);
    c.fillStyle=leather(c,0,dy,0,H,'#f6efdf','#cfc3a8');c.beginPath();c.moveTo(0,dy+16);c.quadraticCurveTo(W/2,dy+6,W,dy+16);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,dy+14,W,6);
    // two-tone: cream upper dash, red leather lower half, split by a chrome strip with stitching
    c.fillStyle=leather(c,0,dy+104,0,H,'#cc1a2e','#7a0a16');c.beginPath();c.moveTo(0,dy+122);c.quadraticCurveTo(W/2,dy+98,W,dy+122);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
    c.strokeStyle=lg(c,0,dy+96,0,dy+124,[[0,'#ffffff'],[.5,'#9aa0ac'],[1,'#e8ebf0']]);c.lineWidth=5;c.beginPath();c.moveTo(0,dy+122);c.quadraticCurveTo(W/2,dy+98,W,dy+122);c.stroke();
    c.save();c.setLineDash([5,4]);c.strokeStyle='rgba(255,240,220,.7)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,dy+132);c.quadraticCurveTo(W/2,dy+108,W,dy+132);c.stroke();c.restore();
    c.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<9;k++){c.beginPath();c.moveTo(k*W/8,dy+150);c.lineTo(k*W/8+20,H);c.lineTo(k*W/8+22,H);c.lineTo(k*W/8+2,dy+150);c.fill()}
    // passenger side: carbon strip, cream glovebox panel, chrome vent, nameplate
    c.fillStyle=CARB;c.beginPath();c.roundRect(W*.79,dy+50,W*.24,110,18);c.fill();c.fillStyle=leather(c,0,dy+60,0,dy+150,'#fbf6ea','#d8ccb2');c.beginPath();c.roundRect(W*.81,dy+62,W*.2,82,22);c.fill();stitch(c,[[W*.82,dy+70],[W,dy+70]],'rgba(160,40,40,.5)');
    vent(c,W-30,dy+40,30);
    // driver side: chrome vent, clock, small vent, carbon door panel with red leather armrest, chrome handle, window switches
    vent(c,46,dy+46,30);vent(c,W*.272,dy+34,18);
    gauge(c,128,dy+40,21,((Date.now()/6e4)%60)/60,1,'CLOCK');
    c.fillStyle=CARB;c.beginPath();c.roundRect(-20,dy+92,250,140,22);c.fill();c.strokeStyle=lg(c,0,dy+92,0,dy+232,[[0,'#f4f6fa'],[1,'#6a707c']]);c.lineWidth=3;c.stroke();
    c.fillStyle=leather(c,0,dy+104,0,dy+146,'#d82034','#8a0c1a');c.beginPath();c.roundRect(-10,dy+104,220,40,16);c.fill();stitch(c,[[0,dy+112],[200,dy+112]]);stitch(c,[[0,dy+137],[200,dy+137]]);
    c.fillStyle=leather(c,0,dy+150,0,dy+200,'#fbf6ea','#d2c6aa');c.beginPath();c.roundRect(-6,dy+152,124,44,12);c.fill();stitch(c,[[4,dy+160],[110,dy+160]],'rgba(160,40,40,.55)');
    c.fillStyle=lg(c,140,0,215,0,[[0,'#6a707c'],[.5,'#ffffff'],[1,'#7a808c']]);c.beginPath();c.roundRect(140,dy+158,72,14,7);c.fill();c.fillStyle='#16161a';c.beginPath();c.roundRect(146,dy+174,60,6,3);c.fill();
    for(let k=0;k<2;k++){const bx=18+k*46,by=dy+206;c.fillStyle='#0e0e12';c.beginPath();c.roundRect(bx,by,36,18,5);c.fill();c.fillStyle=lg(c,0,by+2,0,by+16,[[0,'#ffffff'],[1,'#8a909c']]);c.beginPath();c.roundRect(bx+4,by+3,28,12,4);c.fill();c.fillStyle='#2a2a30';c.beginPath();c.moveTo(bx+18,by+5);c.lineTo(bx+23,by+12);c.lineTo(bx+13,by+12);c.fill()}
    c.fillStyle='#e11d2e';c.beginPath();c.arc(214,dy+86,5,0,TAU);c.fill();c.strokeStyle='#d8dce4';c.lineWidth=2;c.stroke();
    stitch(c,[[0,dy+84],[W*.24,dy+76]],'rgba(160,40,40,.45)');
    // centre stack: red leather frame, chrome bezel, screen, toggles, start button
    {const x0=W*.665,y0=dy+30;c.fillStyle=leather(c,x0,0,x0+150,0,'#a8101e','#e0283c');c.beginPath();c.moveTo(x0+10,y0);c.lineTo(x0+150,y0);c.quadraticCurveTo(x0+172,y0+90,x0+150,H);c.lineTo(x0-6,H);c.quadraticCurveTo(x0-20,y0+90,x0+10,y0);c.fill();stitch(c,[[x0+14,y0+8],[x0-6,y0+90],[x0+2,H]]);
      c.fillStyle=lg(c,0,y0+14,0,H,[[0,'#f4f6fa'],[.5,'#9aa0ac'],[1,'#d8dce4']]);c.beginPath();c.roundRect(x0+14,y0+14,122,H-y0,14);c.fill();
      c.fillStyle='#0a1018';c.beginPath();c.roundRect(x0+26,y0+38,98,62,6);c.fill();c.fillStyle=lg(c,0,y0+38,0,y0+100,[[0,'#13263a'],[1,'#081018']]);c.beginPath();c.roundRect(x0+29,y0+41,92,56,5);c.fill();
      // mini map on the screen
      let mx0=1e9,mx1=-1e9,mz0=1e9,mz1=-1e9;for(const q of tk.seg){mx0=Math.min(mx0,q.x);mx1=Math.max(mx1,q.x);mz0=Math.min(mz0,q.z);mz1=Math.max(mz1,q.z)}const ms=Math.min(80/(mx1-mx0),46/(mz1-mz0)),M=(x,z)=>[x0+75+(x-(mx0+mx1)/2)*ms,y0+69-(z-(mz0+mz1)/2)*ms];
      c.strokeStyle='rgba(120,200,255,.8)';c.lineWidth=1.5;c.beginPath();tk.seg.forEach((q,k)=>{if(k%3)return;const[x,y]=M(q.x,q.z);k?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();for(const car of cars){const[x,y]=M(car.x,car.z);c.fillStyle=car==me?'#fff':car.col;c.beginPath();c.arc(x,y,car==me?3:2,0,TAU);c.fill()}
      c.fillStyle='#8fd0ff';c.font='600 9px Outfit,sans-serif';c.textAlign='left';c.fillText('P'+(order().indexOf(me)+1)+'  LAP '+clamp(me.lap+1,1,LAPS)+'/'+LAPS,x0+32,y0+51);
      for(let k=0;k<6;k++){const tx=x0+32+k*16,ty=y0+124;c.fillStyle='#2a2a30';c.beginPath();c.roundRect(tx-5,ty-4,10,18,3);c.fill();c.fillStyle=lg(c,tx-3,0,tx+3,0,[[0,'#7a808c'],[.5,'#ffffff'],[1,'#6a707c']]);c.save();c.translate(tx,ty+5);c.rotate(k%2?.35:-.35);c.fillRect(-2,-12,4,13);c.beginPath();c.arc(0,-12,3,0,TAU);c.fill();c.restore()}
      c.fillStyle='#e11d2e';c.beginPath();c.arc(x0+75,y0+164,10,0,TAU);c.fill();c.strokeStyle='#d8dce4';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='700 6px Outfit,sans-serif';c.textAlign='center';c.fillText('START',x0+75,y0+166)}
    // twin chrome vents on the dash top
    vent(c,W*.69,dy+2,24);vent(c,W*.755,dy+2,24);
    // instrument cluster behind the wheel: chrome-ringed gauges
    c.fillStyle=CARB;c.beginPath();c.ellipse(W*.5,dy+50,190,72,0,Math.PI,TAU);c.fill();
    gauge(c,W*.5-108,dy+30,38,inG*9000,9000,'RPM x1000',1);gauge(c,W*.5,dy+20,50,kmh,400,'KM/H');gauge(c,W*.5+108,dy+30,38,gear,7,'GEAR');
    gauge(c,W*.5-170,dy+52,20,.75,1,'FUEL');gauge(c,W*.5+170,dy+52,20,.55,1,'TEMP');
    c.fillStyle='#111';c.font='400 18px "Russo One",sans-serif';c.textAlign='center';c.fillText(Math.round(kmh),W*.5,dy+50);c.fillText(gear||'N',W*.5+108,dy+40);
    // chrome gear shifter with exposed linkage (bottom right)
    {const gx=W*.6,gy=H-28;c.fillStyle=CARB;c.beginPath();c.roundRect(gx-46,gy-14,92,44,10);c.fill();c.strokeStyle=lg(c,gx-40,0,gx+40,0,[[0,'#6a707c'],[.5,'#ffffff'],[1,'#6a707c']]);c.lineWidth=4;c.beginPath();c.moveTo(gx-34,gy+6);c.lineTo(gx+34,gy+6);c.moveTo(gx-20,gy-6);c.lineTo(gx-6,gy+14);c.moveTo(gx+20,gy-6);c.lineTo(gx+6,gy+14);c.stroke();
      c.fillStyle=lg(c,gx-6,0,gx+6,0,[[0,'#7a808c'],[.5,'#ffffff'],[1,'#6a707c']]);c.fillRect(gx-4,gy-40,8,44);c.beginPath();c.roundRect(gx-11,gy-58,22,24,8);c.fill();c.fillStyle='#e11d2e';c.beginPath();c.arc(gx,gy-50,3,0,TAU);c.fill()}
    // steering wheel: carbon rim, cream leather grips, chrome spokes, cream centre pad
    c.save();c.translate(W*.5,H+38);c.rotate(st*1.1);const RW=196;
    c.lineWidth=30;c.strokeStyle='#121216';c.beginPath();c.arc(0,0,RW,0,TAU);c.stroke();c.lineWidth=26;c.strokeStyle=CARB;c.beginPath();c.arc(0,0,RW,0,TAU);c.stroke();
    for(const a of[Math.PI*1.08,Math.PI*1.92]){c.lineWidth=30;c.strokeStyle=leather(c,-RW,-RW,RW,RW,'#fbf6ea','#cbbd9e');c.beginPath();c.arc(0,0,RW,a-.36,a+.36);c.stroke();c.save();c.setLineDash([4,4]);c.lineWidth=1.2;c.strokeStyle='rgba(150,40,40,.7)';c.beginPath();c.arc(0,0,RW,a-.34,a+.34);c.stroke();c.restore()}
    c.lineWidth=6;c.strokeStyle='#e11d2e';c.beginPath();c.arc(0,0,RW,Math.PI*1.5-.03,Math.PI*1.5+.03);c.stroke();
    c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(0,0,RW-12,Math.PI*1.15,Math.PI*1.85);c.stroke();
    for(const a of[Math.PI,0,Math.PI*1.5]){c.save();c.rotate(a);c.fillStyle=lg(c,0,-14,0,14,[[0,'#ffffff'],[.4,'#9aa0ac'],[.6,'#e8ebf0'],[1,'#5a606c']]);c.beginPath();c.moveTo(48,-16);c.lineTo(RW-10,-9);c.lineTo(RW-10,9);c.lineTo(48,16);c.closePath();c.fill();c.fillStyle='#1a1a1e';for(let k=0;k<3;k++){c.beginPath();c.arc(78+k*30,0,5,0,TAU);c.fill()}c.restore()}
    c.fillStyle=lg(c,0,-70,0,70,[[0,'#ffffff'],[.4,'#9aa0ac'],[1,'#6a707c']]);c.beginPath();c.arc(0,0,66,0,TAU);c.fill();c.fillStyle=leather(c,0,-58,0,58,'#fbf6ea','#d2c6aa');c.beginPath();c.arc(0,0,56,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-14,-26,26,10,-.3,0,TAU);c.fill();
    // shift lights on top of the wheel
    for(let k=0;k<9;k++){const on=inG>k/9*.95,a=Math.PI*1.5+(k-4)*.07;c.fillStyle=on?(k<3?'#2ac46a':k<6?'#ff3b50':'#5ad4ff'):'#2a2a30';c.beginPath();c.arc(Math.cos(a)*(RW-26),Math.sin(a)*(RW-26),4,0,TAU);c.fill()}
    // gloved hands on the grips
    for(const sd of[-1,1]){const a=sd<0?Math.PI*1.1:Math.PI*1.9,hx=Math.cos(a)*RW,hy=Math.sin(a)*RW;c.fillStyle=lg(c,hx-30,hy-30,hx+30,hy+30,[[0,'#3a3a42'],[1,'#121216']]);c.beginPath();c.ellipse(hx,hy,30,40,a+Math.PI/2,0,TAU);c.fill();c.strokeStyle='rgba(225,29,46,.9)';c.lineWidth=3;c.beginPath();c.ellipse(hx,hy,22,30,a+Math.PI/2,.3,1.6);c.stroke()}
    c.restore();
    // soft shadow + sun gleam on the dash
    c.fillStyle=lg(c,0,dy-10,0,dy+60,[[0,'rgba(255,255,255,.12)'],[1,'rgba(255,255,255,0)']]);c.fillRect(0,dy-10,W,70)};
  const fmt=t=>{const m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
  const BTN={cam:{x:W-70,y:12,w:58,h:46}};
  let nitro=1,nitroT=0;const NB={x:W-190,y:H-96,w:178,h:34};
  const fireNitro=()=>{if(state!='race'||nitroT>0||nitro<.3)return;nitroT=nitro*2.6;SFX.noise(.9,.35,700,.6,2400);SFX.tone(160,.5,.18,'sawtooth',420);msg={s:'NITRO!',t:.8,c:'#5ab4ff'}};
  const drawNitro=c=>{const b=NB,on=nitroT>0,rd=nitro>=.3;c.fillStyle='rgba(8,10,20,.82)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,10);c.fill();c.strokeStyle=on?'#8fd0ff':rd?'rgba(90,180,255,.8)':'rgba(90,180,255,.3)';c.lineWidth=on?3:1.5;c.stroke();
    c.fillStyle=lg(c,b.x,0,b.x+b.w,0,[[0,'#1a5ad8'],[1,'#8fe0ff']]);c.beginPath();c.roundRect(b.x+40,b.y+9,(b.w-50)*nitro,b.h-18,6);c.fill();
    c.fillStyle=rd||on?'#fff':'#6a7890';c.font='800 12px Outfit,sans-serif';c.textAlign='left';c.fillText('🔥',b.x+10,b.y+22);c.textAlign='center';c.font='800 11px Outfit,sans-serif';c.fillText(on?'BOOST!':rd?'NITRO · N / TAP':'CHARGING…',b.x+40+(b.w-50)/2,b.y+21);c.textAlign='left'};
  const SWC={x:118,y:H-112,r:84},TCH=matchMedia('(pointer:coarse)').matches;
  // phone steering wheel: grab it and turn it with your finger
  const drawWheelUI=c=>{const a=wh.on&&wh.wheel?wh.a:(wh.a=(wh.a||0)*.8);const{x,y,r}=SWC;c.save();c.globalAlpha=.88;c.translate(x,y);c.rotate(a);
    c.lineWidth=17;c.strokeStyle='#1a1b20';c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.lineWidth=11;const rg=c.createLinearGradient(0,-r,0,r);rg.addColorStop(0,'#4a4d55');rg.addColorStop(1,'#1e1f24');c.strokeStyle=rg;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    c.strokeStyle='#e11d2e';c.lineWidth=11;c.beginPath();c.arc(0,0,r,-Math.PI/2-.12,-Math.PI/2+.12);c.stroke();
    c.fillStyle='#24262c';for(const ang of [Math.PI,0,Math.PI/2]){c.save();c.rotate(ang);c.fillRect(0,-8,r-6,16);c.restore()}
    c.fillStyle='#2e3038';c.beginPath();c.arc(0,0,26,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=2;c.stroke();c.fillStyle='#e11d2e';c.font='900 11px Arial';c.textAlign='center';c.fillText('CRIMZO',0,4);c.restore();
    c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.75)';c.font='700 11px Outfit,sans-serif';c.textAlign='center';c.fillText(wh.on&&wh.wheel?'':'TURN THE WHEEL',x,y+r+22);c.textAlign='left'};
  const drawHUD=c=>{if(TCH&&state!='menu'&&state!='garage'&&state!='career'&&camMode!=3)drawWheelUI(c);if(state=='race'||state=='done')drawNitro(c);const o=order(),pos=o.indexOf(me)+1;c.textBaseline='alphabetic';
    const box=(x,y,w,h)=>{c.fillStyle='rgba(8,4,6,.72)';c.beginPath();c.roundRect(x,y,w,h,12);c.fill();c.strokeStyle='rgba(225,29,46,.5)';c.lineWidth=1;c.stroke()};
    box(12,12,150,78);c.fillStyle='#ff4757';c.font='400 34px "Russo One",sans-serif';c.textAlign='left';c.fillText('P'+pos,24,52);c.fillStyle='#bfa5aa';c.font='600 14px Outfit,sans-serif';c.fillText('/ '+NC,24+c.measureText('P'+pos).width*2.3+4,52);
    c.fillStyle='#fff';c.font='600 14px Outfit,sans-serif';c.fillText('LAP '+clamp(me.lap+1,1,LAPS)+' / '+LAPS,24,76);
    box(172,12,180,78);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('LAP TIME',184,32);c.fillStyle='#fff';c.font='400 22px "Russo One",sans-serif';c.fillText(fmt(lapT),184,58);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(bestLap?'BEST '+fmt(bestLap):'BEST –',184,78);
    if(camMode!=3){const X=W-12,Y0=H-170;c.save();c.translate(0,Y0-(H-82));box(X-178,H-82,166,70);c.textAlign='right';c.fillStyle='#fff';c.font='400 36px "Russo One",sans-serif';c.fillText(Math.round(me.v*3.6),X-62,H-34);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('KM/H',X-24,H-34);
      const gear=me.v<1?'N':Math.min(7,1+Math.floor(me.v/98*7));c.fillStyle='#ffd34a';c.font='400 20px "Russo One",sans-serif';c.textAlign='left';c.fillText(gear,X-166,H-34);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(X-166,H-26,142,6);c.fillStyle=lg(c,X-166,0,X-24,0,[[0,'#2ac46a'],[.6,'#ffd34a'],[1,'#ff3b50']]);c.fillRect(X-166,H-26,142*Math.min(1,me.v/88),6);c.restore()}
    // minimap
    const mm={x:W-178,y:68,w:166,h:120};box(mm.x,mm.y,mm.w,mm.h);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const s of tk.seg){x0=Math.min(x0,s.x);x1=Math.max(x1,s.x);z0=Math.min(z0,s.z);z1=Math.max(z1,s.z)}
    const sc=Math.min((mm.w-20)/(x1-x0),(mm.h-20)/(z1-z0)),M=(x,z)=>[mm.x+mm.w/2+(x-(x0+x1)/2)*sc,mm.y+mm.h/2-(z-(z0+z1)/2)*sc];c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();tk.seg.forEach((s,i)=>{const[x,y]=M(s.x,s.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();
    for(const car of cars.slice().reverse()){const[x,y]=M(car.x,car.z);c.fillStyle=car.col;c.beginPath();c.arc(x,y,car==me?5:3.5,0,TAU);c.fill();if(car==me){c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke()}}
    // standings
    box(12,100,150,22+NC*20);c.font='600 12px Outfit,sans-serif';o.forEach((car,i)=>{const y=120+i*20;c.fillStyle=car==me?'#ffd34a':'#fff';c.textAlign='left';c.fillText((i+1)+'. '+car.name,24,y);c.fillStyle=car.col;c.fillRect(140,y-10,10,10)});
    // camera button
    const b=BTN.cam;box(b.x,b.y,b.w,b.h);c.fillStyle='#fff';c.beginPath();c.roundRect(b.x+13,b.y+14,24,18,4);c.fill();c.beginPath();c.moveTo(b.x+37,b.y+23);c.lineTo(b.x+47,b.y+16);c.lineTo(b.x+47,b.y+30);c.fill();
    c.textAlign='center';c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(CAMS[camMode]+'  ·  C / 🎥 to change',W/2,26);
    if(msg&&msg.t>0){c.globalAlpha=Math.min(1,msg.t*2);c.font='400 42px "Russo One",sans-serif';c.fillStyle=msg.c||'#fff';c.shadowColor='rgba(225,29,46,.8)';c.shadowBlur=20;c.fillText(msg.s,W/2,H*.32);c.shadowBlur=0;if(msg.sub){c.font='600 18px Outfit,sans-serif';c.fillStyle='#fff';c.fillText(msg.sub,W/2,H*.32+32)}c.globalAlpha=1}
    if(state=='grid'||(state=='race'&&raceT<1.6)){c.fillStyle='rgba(8,4,6,.85)';c.beginPath();c.roundRect(W/2-150,36,300,132,16);c.fill();c.strokeStyle='rgba(225,29,46,.5)';c.stroke();for(let k=0;k<5;k++)for(let row=0;row<3;row++){const cl=lampCol(k,row),on=!/^#[0-3]/.test(cl);c.fillStyle=cl;c.shadowColor=cl;c.shadowBlur=on?24:0;c.beginPath();c.arc(W/2-112+k*56,64+row*38,15,0,TAU);c.fill()}c.shadowBlur=0}
    c.textAlign='left'};
  const pill=(c,b,on,txt,col='#ff4757',dis)=>{c.fillStyle=on?lg(c,0,b.y,0,b.y+b.h,[[0,'#ff4a5c'],[1,'#b3101f']]):'rgba(20,8,12,.9)';c.globalAlpha=dis?.4:1;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,Math.min(18,b.h/2));c.fill();c.strokeStyle=on?'#fff':'rgba(225,29,46,.55)';c.lineWidth=on?2:1.2;c.stroke();
    c.fillStyle='#fff';c.font=`600 ${Math.min(16,b.h*.42)}px Outfit,sans-serif`;c.textAlign='center';c.fillText(txt,b.x+b.w/2,b.y+b.h/2+5);c.globalAlpha=1};
  const MB={card:i=>({x:W/2-445+i*180,y:104,w:170,h:236}),car:{x:34,y:20,w:180,h:44},dry:{x:40,y:362,w:92,h:50},rain:{x:138,y:362,w:96,h:50},snow:{x:240,y:362,w:94,h:50},gar:{x:340,y:362,w:250,h:50},go:{x:620,y:356,w:300,h:62}};
  const inB=(b,x,y)=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h;
  const LVC={EASY:'#2ac46a',MEDIUM:'#ffd34a',HARD:'#ff8a1a',EXPERT:'#ff3b50'};
  let mC=null,mKey=null,mF=0;
  const drawMenu=c=>{c.fillStyle='rgba(5,2,3,.6)';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#fff';c.font='400 34px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=24;c.fillText('CHOOSE A CIRCUIT',W/2,58);c.shadowBlur=0;
    c.font='600 14px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('3 laps · 6 cars · '+['Easy','Normal','Hard'][DIFF.v]+' rivals',W/2,84);
    TRK.forEach((t,i)=>{const{x,y,w,h}=MB.card(i),on=i==sel;c.fillStyle=on?'rgba(60,10,18,.94)':'rgba(16,6,9,.88)';c.beginPath();c.roundRect(x,y,w,h,16);c.fill();c.strokeStyle=on?'#ff4757':'rgba(225,29,46,.4)';c.lineWidth=on?3:1.5;c.stroke();
      const sk=t.rain?WSKY:(t.g0||[0,0,0,t.sky])[3];c.fillStyle=lg(c,0,y+10,0,y+120,[[0,sk[0]],[1,sk[1]]]);c.beginPath();c.roundRect(x+10,y+10,w-20,112,12);c.fill();
      if(t.snow){c.fillStyle='#fff';for(let k=0;k<30;k++){c.beginPath();c.arc(x+16+(k*37)%(w-32),y+16+(k*53)%96,1.6,0,TAU);c.fill()}}
      if(t.rain){c.strokeStyle='rgba(220,230,240,.5)';c.lineWidth=1;c.beginPath();for(let k=0;k<24;k++){const rx=x+16+(k*37)%(w-32),ry=y+16+(k*53)%96;c.moveTo(rx,ry);c.lineTo(rx-3,ry+8)}c.stroke()}
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of t.seg){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)}const sc=Math.min((w-44)/(x1-x0),92/(z1-z0));
      const path=()=>{c.beginPath();t.seg.forEach((q,k)=>{const px=x+w/2+(q.x-(x0+x1)/2)*sc,py=y+66-(q.z-(z0+z1)/2)*sc;k?c.lineTo(px,py):c.moveTo(px,py)});c.closePath()};c.strokeStyle='#14141a';c.lineWidth=7;c.lineJoin='round';path();c.stroke();c.strokeStyle=on?'#ff4757':'#fff';c.lineWidth=2.5;path();c.stroke();
      c.fillStyle='#fff';c.font='400 16px "Russo One",sans-serif';c.fillText(t.name,x+w/2,y+146);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(t.sub,x+w/2,y+165);
      c.fillStyle=LVC[t.lvl];c.beginPath();c.roundRect(x+w/2-38,y+176,76,20,10);c.fill();c.fillStyle='#14080a';c.font='800 11px Outfit,sans-serif';c.fillText(t.lvl,x+w/2,y+190);
      c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText((t.len/1000).toFixed(2)+' km',x+w/2,y+212);const b=store.get('gt-best2-'+i,0);if(b){c.fillStyle='#ffd34a';c.fillText('Best '+fmt(b),x+w/2,y+228)}});
    {const b=MB.car;c.fillStyle=lg(c,0,b.y,0,b.y+b.h,[[0,'#ffd34a'],[1,'#c88a1a']]);c.shadowColor='rgba(255,200,60,.6)';c.shadowBlur=12+5*Math.sin(T*3);c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,22);c.fill();c.shadowBlur=0;c.fillStyle='#1a0a0e';c.font='400 17px "Russo One",sans-serif';c.textAlign='center';c.fillText('🏆 CAREER',b.x+b.w/2,b.y+29)}
    const lock=!!(TRK[sel].rain||TRK[sel].snow),sn=isSnow(),rn=isWet()&&!sn;c.textAlign='left';c.font='700 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('WEATHER',MB.dry.x+4,MB.dry.y-8);c.fillText('YOUR CAR',MB.gar.x+4,MB.gar.y-8);
    pill(c,MB.dry,!sn&&!rn,'☀ DRY',0,lock);pill(c,MB.rain,rn,'🌧 RAIN',0,lock&&!rn);pill(c,MB.snow,sn,'❄ SNOW',0,lock&&!sn);
    const g=MB.gar;pill(c,g,false,'');const pl=PLIV[setup.liv];c.fillStyle=pl[0];c.beginPath();c.roundRect(g.x+12,g.y+12,34,26,6);c.fill();c.fillStyle=pl[1];c.fillRect(g.x+12,g.y+22,34,6);c.textAlign='left';c.fillStyle='#fff';c.font='700 15px Outfit,sans-serif';c.fillText('GARAGE',g.x+58,g.y+22);c.font='600 11px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText(pl[2]+' · '+TYRES[setup.tyre][0]+' tyres',g.x+58,g.y+39);c.fillStyle='#fff';c.font='400 18px "Russo One",sans-serif';c.fillText('›',g.x+g.w-22,g.y+32);
    const b=MB.go;c.fillStyle=lg(c,0,b.y,0,b.y+b.h,[[0,'#ff4a5c'],[1,'#b3101f']]);c.shadowColor='rgba(255,40,60,.7)';c.shadowBlur=18+6*Math.sin(T*4);c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,31);c.fill();c.shadowBlur=0;c.fillStyle='#fff';c.font='400 24px "Russo One",sans-serif';c.textAlign='center';c.fillText('START RACE',b.x+b.w/2,b.y+40);
    if(rn||sn){c.font='600 13px Outfit,sans-serif';c.fillStyle=setup.tyre==3?'#6cff9a':'#ffd34a';c.fillText(setup.tyre==3?'✓ Wet tyres fitted: more grip in the '+(sn?'snow':'rain'):'Tip: '+(sn?'snow is slippery, brake early! ':'')+'fit WET tyres in the Garage for more grip',W/2,448)}
    c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('Tap a circuit · ← → or 1-5 · R rain · S snow · G garage · K career · Enter to start',W/2,H-12);c.textAlign='left'};
  // ---------- career screen ----------
  const CB={ev:i=>({x:W/2-445+(i%5)*180,y:92+Math.floor(i/5)*122,w:170,h:112}),car:i=>({x:W/2-445+i*180,y:352,w:170,h:118}),back:{x:30,y:484,w:150,h:44},go:{x:W-250,y:484,w:220,h:44}};
  const carSide=(c,x,y,s,m,col)=>{const M=MODELS[m],sy=M.S[1],sz=M.S[2];c.save();c.translate(x,y);c.scale(s*sz,s);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,20,64,5,0,0,TAU);c.fill();
    c.fillStyle=col;c.beginPath();c.moveTo(-62,12);c.lineTo(-62,-4*sy);c.lineTo(-44,-12*sy);if(M.open){c.lineTo(-10,-12*sy);c.lineTo(8,-13*sy)}else{c.lineTo(-30,-14*sy);c.lineTo(-12,-28*sy);c.lineTo(14,-27*sy);c.lineTo(34,-12*sy)}c.lineTo(58,-7*sy);c.lineTo(64,4);c.lineTo(62,12);c.closePath();c.fill();
    if(!M.open){c.fillStyle='#1c2a3a';c.beginPath();c.moveTo(-26,-15*sy);c.lineTo(-11,-25*sy);c.lineTo(12,-24*sy);c.lineTo(29,-13*sy);c.closePath();c.fill()}else{c.fillStyle='#b8142a';c.fillRect(-26,-22*sy,8,10*sy);c.fillStyle='#1c2a3a';c.beginPath();c.moveTo(4,-13*sy);c.lineTo(10,-22*sy);c.lineTo(13,-13*sy);c.fill()}
    if(m>=3){c.fillStyle='#17171c';c.fillRect(-66,-24*sy,22,4);c.fillRect(-60,-22*sy,4,12*sy)}else if(m==0){c.fillStyle='#17171c';c.fillRect(-62,-18*sy,16,3);c.fillRect(-56,-16*sy,3,6*sy)}
    if(m==2||m==4){c.fillStyle='#17171c';c.fillRect(22,-14*sy,14,3)}
    c.fillStyle='#d0101e';c.fillRect(-63,-3*sy,4,4);c.fillStyle='#f2f6ff';c.fillRect(58,-4*sy,5,3);
    for(const wx of[-38,38]){c.fillStyle='#141417';c.beginPath();c.arc(wx,10,11,0,TAU);c.fill();c.fillStyle='#c8ccd6';c.beginPath();c.arc(wx,10,6,0,TAU);c.fill()}c.restore()};
  const drawCareer=c=>{c.fillStyle=lg(c,0,0,0,H,[[0,'#1a0a0e'],[.6,'#0c0507'],[1,'#050203']]);c.fillRect(0,0,W,H);
    for(let k=0;k<9;k++){c.fillStyle=`rgba(255,40,60,${.025+.01*(k%2)})`;c.beginPath();c.moveTo(k*120,0);c.lineTo(k*120+60,0);c.lineTo(k*120-80,H);c.lineTo(k*120-140,H);c.fill()}
    c.textAlign='left';c.fillStyle='#fff';c.font='400 30px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=18;c.fillText('🏆 CAREER',30,52);c.shadowBlur=0;
    c.font='600 13px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText('Finish top 3 to unlock the next event · win money · buy faster cars',32,76);
    c.textAlign='right';c.fillStyle='#ffd34a';c.font='400 28px "Russo One",sans-serif';c.fillText(money(cash),W-30,52);c.font='600 12px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText('CAREER MONEY',W-30,72);
    EVENTS.forEach((ev,i)=>{const b=CB.ev(i),op=evOpen(i),on=i==cSel,bst=cBest[i];c.globalAlpha=op?1:.5;c.fillStyle=on?'rgba(60,10,18,.95)':'rgba(16,6,9,.9)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,14);c.fill();c.strokeStyle=on?'#ff4757':'rgba(225,29,46,.4)';c.lineWidth=on?3:1.5;c.stroke();
      const t=TRK[ev.t],sk=ev.w=='rain'?WSKY:ev.w=='snow'?['#8e98a8','#e2e7ee']:(t.g0||[0,0,0,t.sky])[3];c.fillStyle=lg(c,0,b.y+8,0,b.y+48,[[0,sk[0]],[1,sk[1]]]);c.beginPath();c.roundRect(b.x+8,b.y+8,b.w-16,40,8);c.fill();
      c.textAlign='left';c.fillStyle='#fff';c.font='400 20px "Russo One",sans-serif';c.fillText(i+1,b.x+16,b.y+36);c.textAlign='right';c.font='600 16px Outfit,sans-serif';c.fillText(ev.w=='rain'?'🌧':ev.w=='snow'?'❄':t.night?'🌙':'☀',b.x+b.w-16,b.y+34);
      c.textAlign='center';c.font='400 14px "Russo One",sans-serif';c.fillStyle='#fff';c.fillText(ev.name,b.x+b.w/2,b.y+68);c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(t.name,b.x+b.w/2,b.y+84);
      c.fillStyle=op?'#ffd34a':'#bfa5aa';c.font='700 12px Outfit,sans-serif';c.fillText(op?'1st '+money(ev.p):'🔒 LOCKED',b.x+b.w/2,b.y+102);
      if(bst){const mc=bst==1?'#ffd34a':bst==2?'#d8dce4':bst==3?'#d08a4a':'#5a4a50';c.fillStyle=mc;c.beginPath();c.arc(b.x+b.w-22,b.y+64,11,0,TAU);c.fill();c.fillStyle='#14080a';c.font='800 11px Outfit,sans-serif';c.fillText('P'+bst,b.x+b.w-22,b.y+68)}c.globalAlpha=1});
    c.textAlign='left';c.font='700 12px Outfit,sans-serif';c.fillStyle='#ff4757';c.fillText('▸ YOUR CARS  ·  tap to buy or choose',W/2-445,344);
    MODELS.forEach((M,i)=>{const b=CB.car(i),own=owned.includes(i),on=setup.car==i;c.fillStyle=on?'rgba(60,10,18,.95)':'rgba(16,6,9,.9)';c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,14);c.fill();c.strokeStyle=on?'#fff':own?'rgba(225,29,46,.7)':'rgba(225,29,46,.3)';c.lineWidth=on?3:1.5;c.stroke();
      carSide(c,b.x+b.w/2,b.y+40,.95,i,own?(PLIV[setup.liv]||PLIV[0])[0]:'#4a4048');c.textAlign='center';c.fillStyle='#fff';c.font='400 13px "Russo One",sans-serif';c.fillText(M.name,b.x+b.w/2,b.y+76);
      c.font='600 10px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(Math.round(M.top*100*1.0*3.6)+' km/h · '+M.blurb,b.x+b.w/2,b.y+91);
      c.font='800 12px Outfit,sans-serif';c.fillStyle=on?'#6cff9a':own?'#fff':cash>=M.price?'#ffd34a':'#8a6a70';c.fillText(on?'✓ DRIVING':own?'OWNED · TAP TO DRIVE':'BUY '+money(M.price),b.x+b.w/2,b.y+108)});
    pill(c,CB.back,false,'‹  QUICK RACE');const g=CB.go;c.fillStyle=lg(c,0,g.y,0,g.y+g.h,[[0,'#ff4a5c'],[1,'#b3101f']]);c.beginPath();c.roundRect(g.x,g.y,g.w,g.h,22);c.fill();c.fillStyle='#fff';c.font='400 18px "Russo One",sans-serif';c.textAlign='center';c.fillText('RACE EVENT '+(cSel+1)+'  ›',g.x+g.w/2,g.y+29);
    if(cMsg&&cMsg.t>0){c.fillStyle='rgba(10,4,6,.92)';c.beginPath();c.roundRect(W/2-230,488,460,36,18);c.fill();c.fillStyle='#ffd34a';c.font='700 13px Outfit,sans-serif';c.fillText(cMsg.s,W/2,511)}c.textAlign='left'};
  const carTap=i=>{const M=MODELS[i];if(owned.includes(i)){setup.car=i;saveSetup();SFX.tone(700,.06,.1,'sine');cMsg={s:M.name+' selected',t:1.6};return}
    if(cash>=M.price){cash-=M.price;owned.push(i);store.set('gt-cash',cash);store.set('gt-owned',owned);setup.car=i;saveSetup();SFX.tone(880,.15,.15,'triangle',1320);cMsg={s:'You bought the '+M.name+'!',t:2.2}}
    else{SFX.tone(160,.15,.15,'square');cMsg={s:'You need '+money(M.price-cash)+' more · win career races',t:2}}};
  // ---------- garage ----------
  const GB={liv:k=>({x:566+(k%5)*74,y:56+Math.floor(k/5)*46,w:64,h:38}),helm:k=>({x:566+k*50,y:190,w:40,h:40}),tyre:k=>({x:566+k*92,y:250,w:84,h:36}),wing:k=>({x:566+k*73,y:344,w:65,h:24}),gear:k=>({x:566+k*73,y:404,w:65,h:24}),back:{x:566,y:484,w:160,h:44},race:{x:740,y:484,w:192,h:44}};
  let gRow=0;
  const drawGarage=c=>{c.fillStyle=lg(c,0,0,0,H,[[0,'#1a0a0e'],[.6,'#0c0507'],[1,'#050203']]);c.fillRect(0,0,W,H);
    c.fillStyle=rg(c,280,300,10,330,[[0,'rgba(255,60,80,.22)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,560,H);
    for(let k=0;k<7;k++){c.fillStyle=`rgba(255,255,255,${.03+.01*(k%2)})`;c.beginPath();c.moveTo(40+k*80,0);c.lineTo(90+k*80,0);c.lineTo(260+k*12,330);c.lineTo(250+k*12,330);c.fill()}
    const sc=cam,sF=F;cam={x:0,y:0,z:0,yaw:0,p:0};const a=T*.45,dist=7.2;cam.x=Math.sin(a)*dist;cam.z=Math.cos(a)*dist;cam.y=2.3;look(0,.45,0);setCam();F=560;
    c.save();c.translate(280-W/2,50);
    const ring=(r,y)=>[...Array(40)].map((_,k)=>toC(Math.cos(k/40*TAU)*r,y,Math.sin(k/40*TAU)*r));
    if(polyC(c,ring(4.2,-.05))){c.fillStyle='#22161a';c.fill()}if(polyC(c,ring(4.0,0))){c.fillStyle=lg(c,0,H/2,0,H/2+120,[[0,'#3a2228'],[1,'#1a0e12']]);c.fill();c.strokeStyle='rgba(255,71,87,.7)';c.lineWidth=2;c.stroke()}
    const pl=PLIV[setup.liv],dummy={m:setup.car,x:0,z:0,h:0,steer:Math.sin(T*.8)*.5,spin:T*2,col:pl[0],col2:pl[1],helm:HELM[setup.helm],comp:setup.tyre};
    if(polyC(c,SHP.map(([x,z])=>toC(x*1.05,.01,z*1.05)))){c.fillStyle='rgba(0,0,0,.45)';c.fill()}
    const items=[];carFaces(dummy,items);items.sort((p,q)=>q.d-p.d);
    for(const it of items){if(it.cc){if(polyC(c,it.cc)){c.fillStyle=it.fill;c.fill();if(it.fx)RFX.paint(c,it.cc,pr,it.fx)}}else if(it.fn)it.fn(c);else if(it.ln){c.strokeStyle=it.cl;c.lineWidth=Math.max(1,F*it.w/it.ln[0][2]);c.lineCap='round';c.beginPath();it.ln.forEach((q,i)=>{const[x,y]=pr(q);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}}
    c.restore();cam=sc;F=sF;setCam();
    c.textAlign='left';c.fillStyle='#fff';c.font='400 30px "Russo One",sans-serif';c.shadowColor='rgba(225,29,46,.9)';c.shadowBlur=18;c.fillText('GARAGE',30,50);c.shadowBlur=0;c.font='600 14px Outfit,sans-serif';c.fillStyle='#e0c4c9';c.fillText(pl[2]+' livery',30,74);
    // stats
    const P=perf(),wasW=wet,st=[['TOP SPEED',P.top*3.6,330,385],['ACCELERATION',P.acc,13,21],['GRIP · '+(isSnow()?'SNOW':isWet()?'RAIN':'DRY'),0,0,0]];const wasS=snowy;wet=isWet();snowy=isSnow();const g2=perf().grip;wet=wasW;snowy=wasS;
    st.forEach(([n,v,lo,hi],k)=>{const y=420+k*34,f=k==2?clamp((g2-.5)/.65,0,1):clamp((v-lo)/(hi-lo),0,1);c.font='700 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(n,30,y);c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.roundRect(30,y+6,300,10,5);c.fill();
      c.fillStyle=lg(c,30,0,330,0,[[0,'#ff4757'],[1,'#ffd34a']]);c.beginPath();c.roundRect(30,y+6,Math.max(10,300*f),10,5);c.fill();c.fillStyle='#fff';c.textAlign='right';c.fillText(k==0?Math.round(v)+' km/h':k==1?Math.round(f*100)+'%':Math.round(f*100)+'%',330,y);c.textAlign='left'});
    // right panel
    c.fillStyle='rgba(16,6,9,.92)';c.beginPath();c.roundRect(552,14,396,516,18);c.fill();c.strokeStyle='rgba(225,29,46,.45)';c.lineWidth=1.5;c.stroke();
    const lab=(t,y,row)=>{c.font='800 12px Outfit,sans-serif';c.fillStyle=gRow==row?'#ff4757':'#bfa5aa';c.textAlign='left';c.fillText((gRow==row?'▸ ':'')+t,566,y)};
    lab('LIVERY',44,0);PLIV.forEach((l,k)=>{const b=GB.liv(k),on=k==setup.liv;c.fillStyle=l[0];c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,8);c.fill();c.fillStyle=l[1];c.fillRect(b.x+4,b.y+b.h/2-4,b.w-8,8);c.strokeStyle=on?'#fff':'rgba(255,255,255,.2)';c.lineWidth=on?3:1;c.beginPath();c.roundRect(b.x,b.y,b.w,b.h,8);c.stroke()});
    c.font='600 12px Outfit,sans-serif';c.fillStyle='#fff';c.fillText(pl[2],566,164);
    lab('WHEELS',182,1);HELM.forEach((h,k)=>{const b=GB.helm(k),on=k==setup.helm;c.fillStyle='#141417';c.beginPath();c.arc(b.x+20,b.y+20,18,0,TAU);c.fill();c.fillStyle=rg(c,b.x+15,b.y+15,2,14,[[0,'#fff'],[.4,h],[1,shade(h,-.5)]]);c.beginPath();c.arc(b.x+20,b.y+20,13,0,TAU);c.fill();c.strokeStyle=shade(h,-.6);c.lineWidth=2;c.beginPath();for(let q=0;q<5;q++){const a=q/5*TAU;c.moveTo(b.x+20,b.y+20);c.lineTo(b.x+20+Math.cos(a)*12,b.y+20+Math.sin(a)*12)}c.stroke();if(on){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(b.x+20,b.y+20,20,0,TAU);c.stroke()}});
    lab('TYRES',242,2);TYRES.forEach((t,k)=>{const b=GB.tyre(k),on=k==setup.tyre;pill(c,b,on,t[0]);c.fillStyle=t[1];c.beginPath();c.arc(b.x+12,b.y+b.h/2,5,0,TAU);c.fill()});
    c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.textAlign='left';c.fillText(['Most grip in the dry','Balanced all-rounder','Less grip, a little faster','Best in the rain, slow in the dry'][setup.tyre],566,304);
    lab('REAR WING  ·  more = grip, less = speed',336,3);for(let k=0;k<5;k++)pill(c,GB.wing(k),k<=setup.wing,''+(k+1));
    lab('GEARING  ·  short = launch, long = top speed',396,4);for(let k=0;k<5;k++)pill(c,GB.gear(k),k==setup.gear,['SHORT','','MID','','LONG'][k]||'·');
    c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.textAlign='left';c.fillText('↑ ↓ choose · ← → change · Enter race · Esc back',566,456);
    pill(c,GB.back,false,'‹  BACK');pill(c,GB.race,true,'RACE  ›');c.textAlign='left'};
  const gSet=(row,v)=>{const lim=[PLIV.length,HELM.length,TYRES.length,5,5][row];v=(v+lim)%lim;setup[['liv','helm','tyre','wing','gear'][row]]=v;saveSetup();SFX.tone(520+row*60,.05,.08,'sine')};
  const selTrack=i=>{sel=(i+TRK.length)%TRK.length;store.set('gt-track',sel);tk=TRK[sel];newRace();state='menu';SFX.tone(600,.05,.1,'sine')};
  const finish=()=>{const o=order(),pos=o.indexOf(me)+1;const pts=[500,350,250,180,120,80][pos-1]*DIFF.p(.7,1,1.5);api.add(Math.round(pts));
    if(bestLap){const k='gt-best2-'+sel,b=store.get(k,0);if(!b||bestLap<b)store.set(k,bestLap)}
    let extra='';if(career>=0){const ev=EVENTS[career],pz=Math.round(ev.p*PRIZE[pos-1]/10)*10,first=!cBest[career];cash+=pz;store.set('gt-cash',cash);const was=evOpen(career+1);if(!cBest[career]||pos<cBest[career])cBest[career]=pos;store.set('gt-cbest',cBest);
      extra=' · +'+money(pz)+(career<9&&!was&&evOpen(career+1)?' · NEXT EVENT UNLOCKED!':career==9&&pos==1?' · CHAMPION!':pos>3?' · top 3 needed to unlock the next event':'');api.ev?.('career',pos)}
    api.ev?.('finish',pos);api.end((pos==1?'🏆 WINNER! ':'')+'P'+pos+' at '+(career>=0?EVENTS[career].name:tk.name)+' · '+fmt(raceT)+extra)};
  return{w:W,h:H,hover:true,leave:true,
    reset(){wh={on:false,v:0};reset();SFX.resume();if(!aud)aud=mkAud();aud?.A.resume?.()},
    ended(){if(aud)aud.g.gain.value=0},destroy(){try{aud?.o.stop();aud?.o2.stop();aud?.A.close()}catch(e){}aud=null},
    step(dt){T+=dt;shake=Math.max(0,shake-dt*20);flash=Math.max(0,flash-dt);if(msg)msg.t-=dt;
      for(const p of smoke){p.l-=dt*1.1;p.y+=dt*.8}for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=(p.deb?14:9)*dt;if(p.y<.05){p.y=.05;p.vy*=-.3;p.vx*=.55;p.vz*=.55}if(p.deb)p.r+=p.vx*dt;p.l-=dt*(p.deb?.45:1.6)}sparks=sparks.filter(p=>p.l>0);if(sparks.length>360)sparks.splice(0,sparks.length-360);smoke=smoke.filter(p=>p.l>0);if(smoke.length>220)smoke.splice(0,smoke.length-220);
      if(tk.storm&&state!='menu'){boltT-=dt;bolt=Math.max(0,bolt-dt*2.5);if(boltT<0){boltT=6+Math.random()*9;bolt=.55;setTimeout(()=>SFX.noise(1.2,.3,300,1,60),500+Math.random()*900)}}
      if(cMsg)cMsg.t-=dt;
      if(state=='menu'||state=='garage'||state=='career'){if(state=='menu')updCam(dt);sound();return}
      if(state=='grid'){lightT+=dt;const n=Math.min(5,Math.floor(lightT/.8)+ (lightT>.4?1:0));if(lightT<4.6&&n>lights){lights=n;SFX.tone(440,.18,.2,'square')}
        if(lightT>=4.6&&lights<6){lights=6;SFX.tone(620,.25,.2,'square');msg={s:'GET READY',t:.8,c:'#ffd34a'}}
        if(lightT>5.5){state='race';lights=7;msg={s:'GO! GO! GO!',t:1.4,c:'#6cff9a'};SFX.tone(880,.4,.25,'square')}
        updCam(dt);sound();return}
      raceT+=dt;lapT+=dt;
      const L=keys.ArrowLeft||keys.KeyA,R=keys.ArrowRight||keys.KeyD,up=keys.ArrowUp||keys.KeyW,dn=keys.ArrowDown||keys.KeyS||keys.Space;if(up)gasUsed=true;
      let st=(R?1:0)-(L?1:0);if(wh.on&&!L&&!R)st=wh.v;else if(TCH&&CRIMZO.tilt!=null&&!L&&!R)st=CRIMZO.tilt;const thr=state=='done'?.6:up?(raceT<1.5?.75+raceT/6:1):0;let brk=dn?1:0;
      // easy assist: brake for corners and keep the car pointed along the road
      
      if(me.ai){}else if(state=='done'){aiDrive(me,dt)}else drive(me,dt,brk?0:thr,brk,st);
      for(const car of cars){if(car.ai)aiDrive(car,dt);const crossed=nearest(car);
        if(crossed&&car.lap>=1&&!car.done){const lt=raceT-car.lt;car.lt=raceT;if(car==me){lastLap=lapT;if(!bestLap||lapT<bestLap)bestLap=lapT;msg={s:car.lap>=LAPS?'CHEQUERED FLAG!':car.lap==LAPS-1?'FINAL LAP':'LAP '+(car.lap+1),sub:'Lap time '+fmt(lapT),t:2};lapT=0;SFX.tone(660,.2,.2,'triangle',990)}
          if(car.lap>=LAPS){car.done=true;car.ft=raceT;if(car==me){state='done';finishT=4}}}
        else if(crossed&&car.lap==0&&car==me){lapT=0}}
      if(state=='race'){if(nitroT>0){nitroT-=dt;nitro=Math.max(0,nitro-dt/2.6);me.nb=1;shake=Math.max(shake,1.2);if(Math.random()<.5)smoke.push({x:me.x-Math.sin(me.h)*2.4,z:me.z-Math.cos(me.h)*2.4,y:.4,l:.6,s:.8})}else{me.nb=0;nitro=Math.min(1,nitro+dt/14)}}else me.nb=0;
      collide();if(state=='done'){finishT-=dt;if(finishT<=0){finishT=1e9;finish()}}
      updCam(dt);sound()},
    draw(c){if(state=='garage'){c.save();drawGarage(c);c.restore();return}if(state=='career'){c.save();drawCareer(c);c.restore();return}
      // the track menu: draw the scene once, then reuse that picture (smooth, no flicker)
      const cvM=c.canvas,mk=state=='menu'?sel+'|'+rainSel+snowSel+'|'+cvM.width+'x'+cvM.height:null;if(mk){if(mk!=mKey){mKey=mk;mF=0}else if(mC&&mF>=4){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(mC,0,0);c.restore();return}}else mKey=null;
      perfWatch();c.save();const HY=drawSky(c);drawTrack(c);drawScene(c);fog(c,HY);
      if(state!='menu'&&camMode==3)cockpit(c);post(c);
      // speed rush
      if(state!='menu'&&me.v>55&&camMode<5){c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;for(let i=0;i<14;i++){const a=(i*2.4+T*7)%TAU,r0=200+((T*900+i*80)%300);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0*.6);c.lineTo(W/2+Math.cos(a)*(r0+60),H/2+Math.sin(a)*(r0+60)*.6);c.stroke()}}
      if(wet&&state!='garage'){const sl=state=='menu'?.15:clamp(-me.steer*.25+.12,-.4,.5),sp=state=='menu'?0:me.v/88,len=14+sp*22;c.strokeStyle='rgba(210,220,235,.38)';c.lineWidth=1.2;c.beginPath();
        for(let i=0;i<190;i++){const y=((i*131.7)%H+T*(820+(i%5)*110+sp*500))%(H+40)-20,x=(((i*211.3)%W+y*sl)%W+W)%W;c.moveTo(x,y);c.lineTo(x-sl*len,y+len)}c.stroke();
        c.fillStyle='rgba(150,160,175,.05)';c.fillRect(0,0,W,H);
        if(state!='menu'&&(camMode==3||camMode==4))for(let i=0;i<26;i++){const k=Math.floor(T*.7+i*.37),x=(k*263+i*97)%W,y=(k*151+i*61)%(H*.75),r=3+(i%4)*2,a=1-((T*.7+i*.37)%1);c.globalAlpha=a*.6;c.fillStyle=rg(c,x-r*.3,y-r*.3,0,r,[[0,'rgba(255,255,255,.9)'],[.6,'rgba(200,215,235,.35)'],[1,'rgba(120,130,150,.1)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.globalAlpha=1}
      if(snowy){const sp=state=='menu'?0:me.v/88,sl=state=='menu'?.1:clamp(-me.steer*.3+.1,-.5,.6);c.fillStyle='rgba(255,255,255,.9)';
        for(let i=0;i<170;i++){const z=1+(i%4),y=((i*97.3)%H+T*(40+z*22+sp*260))%(H+20)-10,x=((((i*211.7)%W+Math.sin(T*1.3+i)*14*z+y*sl)%W)+W)%W;c.globalAlpha=.45+z*.12;c.beginPath();c.arc(x,y,.8+z*.7,0,TAU);c.fill()}c.globalAlpha=1;
        if(state!='menu'&&camMode==3){c.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<40;i++){const x=(i*137)%W,y=60+(i*71)%270;c.beginPath();c.arc(x,y,1.5+(i%3),0,TAU);c.fill()}}}
      if(bolt>0){c.fillStyle=`rgba(235,240,255,${bolt})`;c.fillRect(0,0,W,H)}
      if(tk.night){c.fillStyle=rg(c,W/2,H/2,H*.3,W*.75,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,10,.45)']]);c.fillRect(0,0,W,H)}
      if(flash>0){c.fillStyle=`rgba(255,40,60,${flash})`;c.fillRect(0,0,W,H)}
      if(state=='menu')drawMenu(c);else drawHUD(c);c.restore();
      if(mk&&++mF>=4){if(!mC)mC=document.createElement('canvas');mC.width=cvM.width;mC.height=cvM.height;const x=mC.getContext('2d');x.clearRect(0,0,mC.width,mC.height);x.drawImage(cvM,0,0)}},
    key(code,down){keys[code]=down;if(!down)return;
      if(state=='garage'){const keysR={liv:0};if(code=='ArrowUp'||code=='KeyW')gRow=(gRow+4)%5;else if(code=='ArrowDown'||code=='KeyS')gRow=(gRow+1)%5;
        else if(code=='ArrowLeft'||code=='ArrowRight'||code=='KeyA'||code=='KeyD'){const d=(code=='ArrowLeft'||code=='KeyA')?-1:1,k=['liv','helm','tyre','wing','gear'][gRow];gSet(gRow,setup[k]+d)}
        else if(code=='Escape'||code=='Backspace'||code=='KeyG'){state='menu';newRace();state='menu'}else if(code=='Enter'||code=='Space')newRace();return}
      if(state=='menu'){if(/^Digit[1-5]$/.test(code))selTrack(+code.slice(5)-1);
        if(code=='ArrowLeft'||code=='ArrowRight')selTrack(sel+(code=='ArrowLeft'?-1:1));
        if(code=='KeyR'&&!TRK[sel].rain&&!TRK[sel].snow){rainSel=!rainSel;snowSel=false;store.set('gt-rain',rainSel);store.set('gt-snow',false);newRace();state='menu'}
        if(code=='KeyS'&&!TRK[sel].rain&&!TRK[sel].snow){snowSel=!snowSel;rainSel=false;store.set('gt-snow',snowSel);store.set('gt-rain',false);newRace();state='menu'}
        if(code=='KeyG'){state='garage';gRow=0}if(code=='KeyK'){state='career'}
        if(code=='Enter'||code=='Space'){quick();tk=TRK[sel];newRace()}return}
      if(state=='career'){if(code=='ArrowLeft'||code=='ArrowRight')cSel=(cSel+(code=='ArrowLeft'?9:1))%10;if(code=='ArrowUp'||code=='ArrowDown')cSel=(cSel+5)%10;if(/^Digit[0-9]$/.test(code))cSel=(+code.slice(5)+9)%10;
        if(code=='Enter'||code=='Space')startEvent(cSel);if(code=='Escape'||code=='Backspace'){quick();tk=TRK[sel];newRace();state='menu'}return}
      if(code=='KeyN'||code=='ShiftLeft'||code=='ShiftRight'||code=='KeyX'){fireNitro();return}
      if(code=='KeyC'){camMode=(camMode+1)%CAMS.length;store.set('gt-cam',camMode);tvCam=null;cam.ch=null;F=FT=620;msg={s:CAMS[camMode],t:.9}}},
    ptr(type,x,y){const tc=matchMedia('(pointer:coarse)').matches;
      // mouse: the wheel follows the mouse, no button needed (like Redline Rush). Touch: slide your finger to steer.
      if(!tc&&type=='leave'){wh.on=false;wh.v=0;wh.mx=null;return}
      //(mouse steering removed: steer with the arrow keys or A/D)
      if(type=='move'){if(tc&&wh.on){if(wh.wheel){let a=Math.atan2(y-SWC.y,x-SWC.x)-wh.a0;a=Math.atan2(Math.sin(a),Math.cos(a));wh.a=clamp(a,-1.8,1.8);wh.v=clamp(wh.a/1.4,-1,1)}else wh.v=clamp((x-wh.x0)/120,-1,1)}return}if(type=='up'){if(tc){wh.on=false;wh.v=0}return}if(type!='down')return;
      if(state=='garage'){for(let k=0;k<PLIV.length;k++)if(inB(GB.liv(k),x,y)){gRow=0;gSet(0,k);return}for(let k=0;k<HELM.length;k++)if(inB(GB.helm(k),x,y)){gRow=1;gSet(1,k);return}
        for(let k=0;k<4;k++)if(inB(GB.tyre(k),x,y)){gRow=2;gSet(2,k);return}for(let k=0;k<5;k++){if(inB(GB.wing(k),x,y)){gRow=3;gSet(3,k);return}if(inB(GB.gear(k),x,y)){gRow=4;gSet(4,k);return}}
        if(inB(GB.back,x,y)){state='menu';newRace();state='menu';return}if(inB(GB.race,x,y)){if(career<0)quick();newRace()}return}
      if(state=='menu'){for(let i=0;i<TRK.length;i++)if(inB(MB.card(i),x,y)){if(sel!=i)selTrack(i);else newRace();return}
        const lk=TRK[sel].rain||TRK[sel].snow,setW=(r,n)=>{rainSel=r;snowSel=n;store.set('gt-rain',r);store.set('gt-snow',n);newRace();state='menu'};
        if(inB(MB.dry,x,y)&&!lk){setW(false,false);return}if(inB(MB.snow,x,y)&&!lk){setW(false,true);return}
        if(inB(MB.rain,x,y)&&!lk){setW(true,false);return}
        if(inB(MB.gar,x,y)){state='garage';gRow=0;SFX.tone(600,.05,.1,'sine');return}
        if(inB(MB.car,x,y)){state='career';SFX.tone(700,.06,.1,'sine');return}
        if(inB(MB.go,x,y)){quick();tk=TRK[sel];newRace()}return}
      if(state=='career'){for(let i=0;i<10;i++)if(inB(CB.ev(i),x,y)){if(cSel==i)startEvent(i);else{cSel=i;SFX.tone(600,.05,.1,'sine')}return}
        for(let i=0;i<MODELS.length;i++)if(inB(CB.car(i),x,y)){carTap(i);return}
        if(inB(CB.back,x,y)){quick();tk=TRK[sel];newRace();state='menu';return}if(inB(CB.go,x,y))startEvent(cSel);return}
      if(inB(NB,x,y)){fireNitro();return}
      const b=BTN.cam;if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h){this.key('KeyC',true);keys.KeyC=false;return}
      if(tc&&(state=='race'||state=='grid'||state=='done')){const dx=x-SWC.x,dy=y-SWC.y;if(Math.hypot(dx,dy)<SWC.r*1.35){wh={on:true,wheel:true,a0:Math.atan2(dy,dx)-(wh.a||0),a:wh.a||0,v:wh.v||0}}else wh={on:true,x0:x,y0:y,v:0}}},
    _S:()=>({state,lap:me.lap,idx:me.idx,v:me.v|0,pos:order().indexOf(me)+1,raceT:raceT|0,lat:+lat(me).toFixed(1),N:tk.N}),_C:()=>cars,_K:k=>{keys=k},_TK:()=>tk};
}
CRIMZO.add({tilt:true,id:'supercar',isNew:true,pad:{l:matchMedia('(pointer:coarse)').matches?[]:[['◀','ArrowLeft'],['▶','ArrowRight']],r:[['🔥','KeyN'],['▼','ArrowDown'],['▲','ArrowUp']]},name:'Crimzo GT',cat:'Racing',make:supercar,
  blurb:'Race a supercar with a luxury leather and chrome cockpit. Five smooth circuits, nine rival supercars, nine camera views and a garage to paint your car.',
  how:'Tap CAREER to race 10 events, win money and buy 5 different supercars. Or pick a circuit for a quick race, then open the GARAGE to choose your paint, wheels, tyres, rear wing and gearing. Wait for the lights, then race nine rivals over three laps. Hold ↑ / W (or the ▲ button on a phone) for gas, steer, and tap brake before tight corners. Press C or tap the camera button to switch between 9 views, including the cockpit view with the leather and chrome interior.',
  score:'Points',
  ctl:{pc:[['← →','Steer'],['Move the mouse','Turn the steering wheel (no clicking needed)'],['↓ / Space','Brake'],['↑ / W','Gas (hold it to go)'],['N / Shift','Nitro boost'],['C','Change camera'],['G','Garage (menu)']],touch:[['📱 TILT (top)','Tilt your phone to steer'],['▲','Gas (hold it to go)'],['🎡 Steering wheel (bottom left)','Grab it and turn it'],['Drag the screen','Turn the steering wheel left / right'],['▼','Brake for corners'],['🔥','Nitro boost (when the blue bar is full)'],['🎥 top right','Change camera']]},
  art:()=>frame('supercar',`<rect width="320" height="200" fill="#ffb070"/><rect y="120" width="320" height="80" fill="#4a4a52"/><path d="M60 150q10-30 60-36l40-14h60q30 4 50 24q28 6 30 26v10H60z" fill="#e11d2e"/><path d="M130 112l34-12h48q20 4 34 22z" fill="#1c2a3a"/><circle cx="110" cy="162" r="18" fill="#141417"/><circle cx="110" cy="162" r="11" fill="#c8ccd6"/><circle cx="240" cy="162" r="18" fill="#141417"/><circle cx="240" cy="162" r="11" fill="#c8ccd6"/>`,'#3a1a1e','#0d0406')});
