function match(api){
  const S=105,G=115,O=15; let peek=0,deck,open,moves,lock,pairs,endT,T=0;
  const sym=(c,i,x,y,r)=>{const sg=c.createLinearGradient(0,y-r,0,y+r);if(i%2){sg.addColorStop(0,'#ffffff');sg.addColorStop(1,'#d9c4c8')}else{sg.addColorStop(0,'#ff7a86');sg.addColorStop(1,'#d01a2c')}c.fillStyle=sg;c.strokeStyle=sg;c.lineWidth=8;c.beginPath();
    if(i==0)c.arc(x,y,r,0,7);if(i==1)c.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);if(i==2){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8)}
    if(i==3){c.moveTo(x,y-r*1.1);c.lineTo(x+r,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r,y)}
    if(i==4)for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rr=k%2?r*.45:r*1.05;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}
    if(i==5){c.arc(x,y,r*.8,0,7);c.closePath();c.stroke();return}
    if(i==6){c.rect(x-r*.3,y-r,r*.6,r*2);c.rect(x-r,y-r*.3,r*2,r*.6)}
    if(i==7){c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.3,x,y-r*.4);c.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.6,y-r*.2,x,y+r)}
    c.fill()};
  const CW=86,CH=106,SC=2;let TX=null;
  const RANKS=[['A','♠'],['K','♥'],['Q','♦'],['J','♣'],['A','♥'],['K','♠'],['Q','♣'],['J','♦']];
  const mkC=(w,h,f)=>{const cv=document.createElement('canvas');cv.width=w*SC;cv.height=h*SC;const x=cv.getContext('2d');x.scale(SC,SC);f(x);return cv};
  const cardBase=(x,fill)=>{x.save();x.beginPath();x.roundRect(2,2,CW,CH,9);x.fillStyle=fill;x.fill();x.restore()};
  const bake=()=>{TX={};
    TX.felt=mkC(480,505,x=>{const g=x.createRadialGradient(240,230,40,240,250,420);g.addColorStop(0,'#6e0a14');g.addColorStop(.6,'#3d050b');g.addColorStop(1,'#120102');x.fillStyle=g;x.fillRect(0,0,480,505);
      for(let i=0;i<9000;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.08)':'rgba(255,120,120,.05)';x.fillRect(Math.random()*480,Math.random()*505,1.2,1.2)}
      x.strokeStyle='rgba(255,210,140,.35)';x.lineWidth=2;x.setLineDash([2,6]);x.beginPath();x.roundRect(6,6,468,474,18);x.stroke();x.setLineDash([]);
      const l=x.createRadialGradient(240,40,0,240,40,300);l.addColorStop(0,'rgba(255,220,170,.18)');l.addColorStop(1,'rgba(255,220,170,0)');x.fillStyle=l;x.fillRect(0,0,480,505)});
    TX.shadow=mkC(CW+28,CH+30,x=>{x.filter='blur(7px)';x.fillStyle='rgba(0,0,0,.75)';x.beginPath();x.roundRect(14,14,CW,CH,10);x.fill()});
    TX.back=mkC(CW+4,CH+4,x=>{cardBase(x,'#f4f1ec');x.save();x.beginPath();x.roundRect(7,7,CW-10,CH-10,6);x.clip();
      const g=x.createLinearGradient(0,0,CW,CH);g.addColorStop(0,'#e3263a');g.addColorStop(1,'#8e0c1b');x.fillStyle=g;x.fillRect(0,0,CW+4,CH+4);
      x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1.2;for(let i=-CH;i<CW+CH;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i+CH,CH+4);x.moveTo(i,CH+4);x.lineTo(i+CH,0);x.stroke()}
      x.fillStyle='#f4f1ec';x.beginPath();x.ellipse(CW/2+2,CH/2+2,22,28,0,0,7);x.fill();x.strokeStyle='#e3263a';x.lineWidth=2;x.stroke();
      x.fillStyle='#c4162a';x.font='bold 30px "Russo One",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('C',CW/2+2,CH/2+4);x.restore();
      const sh=x.createLinearGradient(0,0,0,CH/2);sh.addColorStop(0,'rgba(255,255,255,.25)');sh.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=sh;x.beginPath();x.roundRect(2,2,CW,CH/2,[9,9,0,0]);x.fill()});
    TX.face=RANKS.map(([r,su])=>mkC(CW+4,CH+4,x=>{const red=su=='♥'||su=='♦',col=red?'#d8192c':'#15151a';
      const g=x.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e9e4dc');cardBase(x,g);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;x.beginPath();x.roundRect(2.5,2.5,CW-1,CH-1,9);x.stroke();
      x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.font='bold 17px Georgia,serif';x.fillText(r,13,15);x.font='14px serif';x.fillText(su,13,31);
      x.save();x.translate(CW+4,CH+4);x.rotate(Math.PI);x.font='bold 17px Georgia,serif';x.fillText(r,13,15);x.font='14px serif';x.fillText(su,13,31);x.restore();
      x.font=(r=='A'?'52px':'44px')+' serif';x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=4;x.shadowOffsetY=2;x.fillText(su,CW/2+2,CH/2+4);
      if(r!='A'){x.shadowBlur=0;x.shadowOffsetY=0;x.font='bold 11px Georgia,serif';x.fillText(r=='K'?'KING':r=='Q'?'QUEEN':'JACK',CW/2+2,CH/2+36)}}))};
  return CRIMZO.widen({w:480,h:505,
    reset(){const v=[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7];for(let i=v.length-1;i>0;i--){const j=rnd(i+1);[v[i],v[j]]=[v[j],v[i]]}
      deck=v.map(v=>({v,up:0,done:false,f:0}));open=[];moves=0;lock=0;pairs=0;endT=0;peek=DIFF.p(2.6,0,0);if(peek)deck.forEach(c=>c.up=1)},
    step(dt){if(peek>0){peek-=dt;if(peek<=0)deck.forEach(c=>c.up=0)}if(lock>0){lock-=dt;if(lock<=0){open.forEach(c=>c.up=0);open=[]}}if(endT>0){endT-=dt;if(endT<=0)api.end()}},
    ptr(type,x,y){if(type!='down'||peek>0||lock>0||endT>0)return;const i=Math.floor((x-O)/G),j=Math.floor((y-O)/G);if(i<0||j<0||i>3||j>3)return;
      const c=deck[j*4+i];if(c.up||c.done)return;c.up=1;open.push(c);
      if(open.length==2){moves++;if(open[0].v==open[1].v){open.forEach(c=>{c.done=true;c.pop=1});open=[];pairs++;api.add(100);api.ev?.('pair');if(pairs==8){api.ev?.('clear');api.add(Math.max(0,400-moves*15));endT=.7}}else{lock=DIFF.p(1,.8,.45);open.forEach(c=>c.sh=.5)}}},
    draw(c,dt){T+=dt;if(!TX)bake();c.drawImage(TX.felt,0,0,480,505);
      deck.forEach((d,k)=>{d.f+=((d.up||d.done?1:0)-d.f)*Math.min(1,dt*11);d.pop=Math.max(0,(d.pop||0)-dt*2.2);d.sh=Math.max(0,(d.sh||0)-dt*2.5);
        const x=O+(k%4)*G+S/2+Math.sin(d.sh*40)*d.sh*6,y=O+Math.floor(k/4)*G+S/2,cs=Math.cos(d.f*Math.PI),sx=Math.max(.03,Math.abs(cs)),lift=Math.sin(d.f*Math.PI),sc=1+lift*.08+Math.sin(d.pop*Math.PI)*.1;
        c.save();c.translate(x,y);
        // soft contact shadow, grows when the card lifts
        c.globalAlpha=.55-lift*.15;c.drawImage(TX.shadow,-CW/2*sx*sc-14+lift*8,-CH/2-10+lift*12,CW*sx*sc+28,CH+30);c.globalAlpha=1;
        c.scale(sx*sc,sc);c.transform(1,(d.f<.5?-1:1)*lift*.1,0,1,0,0);
        c.drawImage(d.f<.5?TX.back:TX.face[d.v],-CW/2-2,-CH/2-2,CW+4,CH+4);
        if(d.f>=.5&&d.done){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25+.15*Math.sin(T*3+k);c.strokeStyle='#ffd27a';c.lineWidth=3;c.beginPath();c.roundRect(-CW/2,-CH/2,CW,CH,9);c.stroke();c.restore()}
        // moving glint across the card
        const gx=((T*.35+k*.13)%2.2-.6)*CW;c.save();c.beginPath();c.roundRect(-CW/2,-CH/2,CW,CH,9);c.clip();const gg=c.createLinearGradient(gx-30,-CH/2,gx+30,CH/2);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.5,'rgba(255,255,255,.13)');gg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gg;c.fillRect(-CW/2,-CH/2,CW,CH);c.restore();
        c.restore()});
      c.font='16px "Russo One",sans-serif';c.fillStyle='#ffd9a0';c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=4;c.textAlign='left';c.fillText('Moves '+moves,O+4,496);c.textAlign='right';c.fillText('Pairs '+pairs+' / 8',480-O-4,496);c.textAlign='left';c.shadowBlur=0}
  },860,(c,W,H,OX,w0)=>{const g=c.createRadialGradient(W/2,H*.45,60,W/2,H/2,W*.62);g.addColorStop(0,'#3a0610');g.addColorStop(1,'#0a0102');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.roundRect(OX-6,4,w0+12,H-2,22);c.fill();
    c.globalAlpha=.16;c.fillStyle='#ff4a5c';c.font='110px serif';c.textAlign='center';c.textBaseline='middle';c.fillText('♠',OX/2,H*.32);c.fillText('♥',OX/2,H*.7);c.fillText('♦',W-OX/2,H*.32);c.fillText('♣',W-OX/2,H*.7);c.globalAlpha=1;c.textBaseline='alphabetic';c.textAlign='left'});
}

CRIMZO.add({id:'match',wide:1,ctl:{pc:[['Click','Flip a card']],touch:[['Tap','Flip a card']]},name:'Card Match',cat:'Puzzle',make:match,blurb:'Flip cards and find all eight pairs in as few moves as possible.',how:'Click or tap two cards. Matching pairs stay up. Fewer moves earns a bigger bonus.',score:'Score',
  art:()=>frame('match',
    `<g transform="rotate(-8 160 100)">${[[50,40,0],[115,40,1],[180,40,0],[245,40,2],[50,110,3],[115,110,0],[180,110,1],[245,110,0]].map(([x,y,f])=>f?`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#1d0a0f" stroke="#ff4757" stroke-width="2"/>${f==1?`<path d="M${x} ${y-14} L${x+14} ${y+12} L${x-14} ${y+12}Z" fill="#ff4757"/>`:f==2?`<circle cx="${x}" cy="${y}" r="14" fill="#f7ecee"/>`:`<rect x="${x-12}" y="${y-12}" width="24" height="24" fill="#ff4757" transform="rotate(45 ${x} ${y})"/>`}`:`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#c4162a"/><rect x="${x-21}" y="${y-23}" width="42" height="48" rx="6" fill="none" stroke="#ff8a95" stroke-width="1.5" opacity=".6"/><path d="M${x-5} ${y-8} L${x+8} ${y} L${x-5} ${y+8}Z" fill="#0b0507" opacity=".6"/>`).join('')}</g>`)
});
