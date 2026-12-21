function match(api){
  const S=105,G=115,O=15; let deck,open,moves,lock,pairs,endT;
  const sym=(c,i,x,y,r)=>{c.fillStyle=i%2?'#f7ecee':'#ff4757';c.strokeStyle=c.fillStyle;c.lineWidth=8;c.beginPath();
    if(i==0)c.arc(x,y,r,0,7);if(i==1)c.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);if(i==2){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8)}
    if(i==3){c.moveTo(x,y-r*1.1);c.lineTo(x+r,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r,y)}
    if(i==4)for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rr=k%2?r*.45:r*1.05;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}
    if(i==5){c.arc(x,y,r*.8,0,7);c.closePath();c.stroke();return}
    if(i==6){c.rect(x-r*.3,y-r,r*.6,r*2);c.rect(x-r,y-r*.3,r*2,r*.6)}
    if(i==7){c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.3,x,y-r*.4);c.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.6,y-r*.2,x,y+r)}
    c.fill()};
  return {w:480,h:505,
    reset(){const v=[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7];for(let i=v.length-1;i>0;i--){const j=rnd(i+1);[v[i],v[j]]=[v[j],v[i]]}
      deck=v.map(v=>({v,up:0,done:false,f:0}));open=[];moves=0;lock=0;pairs=0;endT=0},
    step(dt){if(lock>0){lock-=dt;if(lock<=0){open.forEach(c=>c.up=0);open=[]}}if(endT>0){endT-=dt;if(endT<=0)api.end()}},
    ptr(type,x,y){if(type!='down'||lock>0||endT>0)return;const i=Math.floor((x-O)/G),j=Math.floor((y-O)/G);if(i<0||j<0||i>3||j>3)return;
      const c=deck[j*4+i];if(c.up||c.done)return;c.up=1;open.push(c);
      if(open.length==2){moves++;if(open[0].v==open[1].v){open.forEach(c=>c.done=true);open=[];pairs++;api.add(100);if(pairs==8){api.add(Math.max(0,400-moves*15));endT=.7}}else lock=.8}},
    draw(c,dt){c.fillStyle='#12070a';c.fillRect(0,0,480,505);
      deck.forEach((d,k)=>{d.f+=((d.up||d.done?1:0)-d.f)*Math.min(1,dt*14);const x=O+(k%4)*G+S/2,y=O+Math.floor(k/4)*G+S/2,sx=Math.max(.04,Math.abs(Math.cos(d.f*Math.PI)));
        c.save();c.translate(x,y);c.scale(sx,1);
        if(d.f<.5){c.fillStyle='#c4162a';c.beginPath();c.roundRect(-S/2,-S/2,S,S,12);c.fill();c.strokeStyle='rgba(255,138,149,.5)';c.lineWidth=2;c.beginPath();c.roundRect(-S/2+9,-S/2+9,S-18,S-18,8);c.stroke();
          c.fillStyle='rgba(11,5,7,.55)';c.beginPath();c.moveTo(-10,-15);c.lineTo(16,0);c.lineTo(-10,15);c.fill()}
        else{c.fillStyle=d.done?'#1a0b0f':'#22090f';c.beginPath();c.roundRect(-S/2,-S/2,S,S,12);c.fill();c.strokeStyle=d.done?'#5a1c24':'#ff4757';c.lineWidth=3;c.stroke();c.globalAlpha=d.done?.55:1;sym(c,d.v,0,0,24)}
        c.restore()});
      c.font='16px "Russo One",sans-serif';c.fillStyle='#bfa5aa';c.fillText('Moves '+moves,O,494)}
  };
}

CRIMZO.add({id:'match',name:'Card Match',cat:'Puzzle',make:match,blurb:'Flip cards and find all eight pairs in as few moves as possible.',how:'Click or tap two cards. Matching pairs stay up. Fewer moves earns a bigger bonus.',score:'Score',
  art:()=>frame('match',
    `<g transform="rotate(-8 160 100)">${[[50,40,0],[115,40,1],[180,40,0],[245,40,2],[50,110,3],[115,110,0],[180,110,1],[245,110,0]].map(([x,y,f])=>f?`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#1d0a0f" stroke="#ff4757" stroke-width="2"/>${f==1?`<path d="M${x} ${y-14} L${x+14} ${y+12} L${x-14} ${y+12}Z" fill="#ff4757"/>`:f==2?`<circle cx="${x}" cy="${y}" r="14" fill="#f7ecee"/>`:`<rect x="${x-12}" y="${y-12}" width="24" height="24" fill="#ff4757" transform="rotate(45 ${x} ${y})"/>`}`:`<rect x="${x-28}" y="${y-30}" width="56" height="62" rx="9" fill="#c4162a"/><rect x="${x-21}" y="${y-23}" width="42" height="48" rx="6" fill="none" stroke="#ff8a95" stroke-width="1.5" opacity=".6"/><path d="M${x-5} ${y-8} L${x+8} ${y} L${x-5} ${y+8}Z" fill="#0b0507" opacity=".6"/>`).join('')}</g>`)
});
