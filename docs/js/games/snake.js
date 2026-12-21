function snake(api){
  const N=20,C=20; let s,d,nd,food,t,spd,touch,pulse=0;
  const place=()=>{do{food={x:rnd(N),y:rnd(N)}}while(s.some(p=>p.x==food.x&&p.y==food.y))};
  const turn=(x,y)=>{if(x==-d.x&&y==-d.y)return; nd={x,y}};
  return {w:400,h:400,
    reset(){s=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];d={x:1,y:0};nd=d;t=0;spd=.12;place()},
    step(dt){t+=dt;while(t>=spd){t-=spd;d=nd;const h={x:s[0].x+d.x,y:s[0].y+d.y};
      if(h.x<0||h.y<0||h.x>=N||h.y>=N||s.slice(0,-1).some(p=>p.x==h.x&&p.y==h.y))return api.end();
      s.unshift(h);if(h.x==food.x&&h.y==food.y){api.add(1);spd=Math.max(.06,spd-.003);place()}else s.pop()}},
    key(k,down){if(!down)return;const m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[k];if(m)turn(...m)},
    ptr(type,x,y){if(type=='down')touch={x,y};else if(type=='move'&&touch){const dx=x-touch.x,dy=y-touch.y;if(Math.hypot(dx,dy)>22){Math.abs(dx)>Math.abs(dy)?turn(Math.sign(dx),0):turn(0,Math.sign(dy));touch={x,y}}}else if(type=='up')touch=null},
    draw(c,dt){pulse+=dt*4;c.fillStyle='#12070a';c.fillRect(0,0,400,400);c.fillStyle='#180a0e';
      for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2)c.fillRect(i*C,j*C,C,C);
      const fx=food.x*C+10,fy=food.y*C+10,g=c.createRadialGradient(fx,fy,1,fx,fy,22);g.addColorStop(0,'rgba(255,177,74,.7)');g.addColorStop(1,'rgba(255,71,87,0)');
      c.fillStyle=g;c.fillRect(fx-24,fy-24,48,48);c.fillStyle='#ffb14a';c.beginPath();c.arc(fx,fy,6+Math.sin(pulse),0,7);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.arc(fx,fy,3,0,7);c.fill();
      s.forEach((p,i)=>{const k=i/Math.max(1,s.length-1);c.fillStyle=`rgb(${255-k*100|0},${59-k*43|0},${78-k*44|0})`;c.beginPath();c.roundRect(p.x*C+1.5,p.y*C+1.5,C-3,C-3,i?5:7);c.fill()});
      const h=s[0];c.fillStyle='#fff';const ex=d.y?[5,15]:[d.x>0?13:7,d.x>0?13:7],ey=d.x?[5,15]:[d.y>0?13:7,d.y>0?13:7];
      for(let i=0;i<2;i++){c.beginPath();c.arc(h.x*C+ex[i],h.y*C+ey[i],3.2,0,7);c.fill()}
      c.fillStyle='#111';for(let i=0;i<2;i++){c.beginPath();c.arc(h.x*C+ex[i]+d.x,h.y*C+ey[i]+d.y,1.6,0,7);c.fill()}}
  };
}

CRIMZO.add({id:'snake',name:'Ember Snake',cat:'Arcade',make:snake,blurb:'Eat glowing embers to grow. Don\'t hit the walls or your own tail.',how:'Arrow keys or WASD on desktop, swipe on phones.',score:'Embers',
  art:()=>frame('snake',
    `${Array.from({length:8},(_,i)=>Array.from({length:13},(_,j)=>(i+j)%2?`<rect x="${j*25}" y="${i*25}" width="25" height="25" fill="#fff" opacity=".025"/>`:'').join('')).join('')}
     <circle cx="250" cy="60" r="26" fill="#ff4757" opacity=".25"/><circle cx="250" cy="60" r="11" fill="#ffb14a"/><circle cx="250" cy="60" r="6" fill="#fff3c4"/>
     <path d="M30 160 C 80 160 80 110 130 110 S 180 150 220 120 S 230 70 205 70" fill="none" stroke="#9e1022" stroke-width="26" stroke-linecap="round"/>
     <path d="M30 160 C 80 160 80 110 130 110 S 180 150 220 120 S 230 70 205 70" fill="none" stroke="#ff3b4e" stroke-width="18" stroke-linecap="round" stroke-dasharray="2 22"/>
     <circle cx="205" cy="70" r="17" fill="#ff3b4e"/><circle cx="210" cy="63" r="5" fill="#fff"/><circle cx="211" cy="63" r="2.5" fill="#111"/><circle cx="198" cy="63" r="5" fill="#fff"/><circle cx="199" cy="63" r="2.5" fill="#111"/>`)
});
