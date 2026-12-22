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
  return {w:480,h:505,
    reset(){const v=[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7];for(let i=v.length-1;i>0;i--){const j=rnd(i+1);[v[i],v[j]]=[v[j],v[i]]}
      deck=v.map(v=>({v,up:0,done:false,f:0}));open=[];moves=0;lock=0;pairs=0;endT=0;peek=DIFF.p(2.6,0,0);if(peek)deck.forEach(c=>c.up=1)},
    step(dt){if(peek>0){peek-=dt;if(peek<=0)deck.forEach(c=>c.up=0)}if(lock>0){lock-=dt;if(lock<=0){open.forEach(c=>c.up=0);open=[]}}if(endT>0){endT-=dt;if(endT<=0)api.end()}},
    ptr(type,x,y){if(type!='down'||peek>0||lock>0||endT>0)return;const i=Math.floor((x-O)/G),j=Math.floor((y-O)/G);if(i<0||j<0||i>3||j>3)return;
      const c=deck[j*4+i];if(c.up||c.done)return;c.up=1;open.push(c);
      if(open.length==2){moves++;if(open[0].v==open[1].v){open.forEach(c=>{c.done=true;c.pop=1});open=[];pairs++;api.add(100);api.ev?.('pair');if(pairs==8){api.ev?.('clear');api.add(Math.max(0,400-moves*15));endT=.7}}else{lock=DIFF.p(1,.8,.45);open.forEach(c=>c.sh=.5)}}},
    draw(c,dt){T+=dt;const bg=c.createRadialGradient(240,230,40,240,250,380);bg.addColorStop(0,'#2a0c14');bg.addColorStop(1,'#0c0407');c.fillStyle=bg;c.fillRect(0,0,480,505);
      c.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<480;i+=24)for(let j=(i/24)%2*12;j<505;j+=24){c.beginPath();c.arc(i,j,1.5,0,7);c.fill()}
      deck.forEach((d,k)=>{d.f+=((d.up||d.done?1:0)-d.f)*Math.min(1,dt*11);d.pop=Math.max(0,(d.pop||0)-dt*2.2);d.sh=Math.max(0,(d.sh||0)-dt*2.5);
        const x=O+(k%4)*G+S/2+Math.sin(d.sh*40)*d.sh*6,y=O+Math.floor(k/4)*G+S/2,cs=Math.cos(d.f*Math.PI),sx=Math.max(.03,Math.abs(cs)),lift=Math.sin(d.f*Math.PI),sc=1+lift*.08+Math.sin(d.pop*Math.PI)*.1;
        c.save();c.translate(x,y);c.fillStyle=`rgba(0,0,0,${.35+lift*.2})`;c.beginPath();c.roundRect(-S/2*sx*sc+4+lift*8,-S/2+6+lift*10,S*sx*sc,S,12);c.fill();
        c.scale(sx*sc,sc);c.transform(1,(d.f<.5?-1:1)*lift*.12,0,1,0,0);
        if(d.f<.5){const g=c.createLinearGradient(-S/2,-S/2,S/2,S/2);g.addColorStop(0,'#ff3b4e');g.addColorStop(.5,'#c4162a');g.addColorStop(1,'#7e0c1e');c.fillStyle=g;c.beginPath();c.roundRect(-S/2,-S/2,S,S,12);c.fill();
          c.save();c.clip();c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=6;for(let i=-S;i<S;i+=16){c.beginPath();c.moveTo(i,-S/2);c.lineTo(i+S,S/2);c.stroke()}c.restore();
          c.strokeStyle='rgba(255,200,205,.55)';c.lineWidth=2;c.beginPath();c.roundRect(-S/2+9,-S/2+9,S-18,S-18,8);c.stroke();
          c.fillStyle='rgba(11,5,7,.5)';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.fillStyle='#ffe3e6';c.beginPath();c.moveTo(-6,-10);c.lineTo(11,0);c.lineTo(-6,10);c.fill();
          const sh=c.createLinearGradient(0,-S/2,0,0);sh.addColorStop(0,'rgba(255,255,255,.22)');sh.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sh;c.beginPath();c.roundRect(-S/2,-S/2,S,S/2,[12,12,0,0]);c.fill()}
        else{const g=c.createLinearGradient(0,-S/2,0,S/2);g.addColorStop(0,d.done?'#2a1016':'#341018');g.addColorStop(1,d.done?'#160809':'#1a070b');c.fillStyle=g;c.beginPath();c.roundRect(-S/2,-S/2,S,S,12);c.fill();
          if(d.done){c.shadowColor='#ff4757';c.shadowBlur=10+6*Math.sin(T*3+k)}c.strokeStyle=d.done?'#8a2632':'#ff4757';c.lineWidth=3;c.stroke();c.shadowBlur=0;
          c.globalAlpha=d.done?.75:1;c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=8;c.shadowOffsetY=4;sym(c,d.v,0,0,24);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;c.globalAlpha=1}
        c.restore()});
      c.font='16px "Russo One",sans-serif';c.fillStyle='#bfa5aa';c.textAlign='left';c.fillText('Moves '+moves,O,494);c.textAlign='right';c.fillText('Pairs '+pairs+' / 8',480-O,494);c.textAlign='left'}
  };
}

CRIMZO.add({id:'match',ctl:{pc:[['Click','Flip a card']],touch:[['Tap','Flip a card']]},name:'Card Match',cat:'Puzzle',make:match,blurb:'Flip cards and find all eight pairs in as few moves as possible.',how:'Click or tap two cards. Matching pairs stay up. Fewer moves earns a bigger bonus.',score:'Score',
  art:()=>frame('match',
    `<g transform="rotate(-8 160 100)">${[[50,40,0],[115,40,1],[180,40,0],[245,40,2],[50,110,3],[115,110,0],[180,110,1],[245,110,0]].map(([x,y,f])=>f?`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#1d0a0f" stroke="#ff4757" stroke-width="2"/>${f==1?`<path d="M${x} ${y-14} L${x+14} ${y+12} L${x-14} ${y+12}Z" fill="#ff4757"/>`:f==2?`<circle cx="${x}" cy="${y}" r="14" fill="#f7ecee"/>`:`<rect x="${x-12}" y="${y-12}" width="24" height="24" fill="#ff4757" transform="rotate(45 ${x} ${y})"/>`}`:`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#c4162a"/><rect x="${x-21}" y="${y-23}" width="42" height="48" rx="6" fill="none" stroke="#ff8a95" stroke-width="1.5" opacity=".6"/><path d="M${x-5} ${y-8} L${x+8} ${y} L${x-5} ${y+8}Z" fill="#0b0507" opacity=".6"/>`).join('')}</g>`)
});
