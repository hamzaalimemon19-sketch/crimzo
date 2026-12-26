function ttt(api){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; let b,cpuT,wait,msg,line,res,T=0,la=0,mode=store.get('ttt-mode','cpu'),turn='X',first='X',sc={X:0,O:0,D:0};const OY=74,MB=[{k:'cpu',x:14,y:12,w:136,h:46,t:'🤖 VS CPU'},{k:'2p',x:156,y:12,w:136,h:46,t:'👥 2 PLAYERS'}];const an=Array(9).fill(0);
  const win=b=>{for(const l of L)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[0]]==b[l[2]])return{p:b[l[0]],l};return null};
  const mm=(b,p)=>{const w=win(b);if(w)return{s:w.p=='O'?1:-1};if(b.every(Boolean))return{s:0};let best=null;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const r=mm(b,p=='O'?'X':'O');b[i]=null;if(!best||(p=='O'?r.s>best.s:r.s<best.s))best={s:r.s,i}}return best};
  const fresh=()=>{b=Array(9).fill(null);cpuT=0;wait=0;msg='';line=null;res=null;if(mode=='2p'){turn=first;first=first=='X'?'O':'X'}else turn='X'};
  const check=()=>{const w=win(b);if(w){line=w.l;res=w.p;sc[w.p]++;if(mode=='2p'){msg=w.p+' wins!';api.add(1)}else{msg=w.p=='X'?'You win!':'CPU wins';if(w.p=='X'){api.add(1);api.ev?.('win')}}wait=1.3;return true}
    if(b.every(Boolean)){res='D';sc.D++;msg='Draw';wait=1;return true}return false};
  return CRIMZO.widen({w:420,h:420+OY,
    reset(){sc={X:0,O:0,D:0};first='X';fresh()},
    step(dt){if(cpuT>0){cpuT-=dt;if(cpuT<=0){const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);b[Math.random()<DIFF.p(.65,.28,0)?e[rnd(e.length)]:mm(b,'O').i]='O';check()}}
      if(wait>0){wait-=dt;if(wait<=0){if(res=='O'&&mode=='cpu')api.end();else fresh()}}},
    ptr(type,x,y){if(type!='down')return;for(const m of MB)if(x>m.x&&x<m.x+m.w&&y>m.y&&y<m.y+m.h){if(m.k!=mode){mode=m.k;store.set('ttt-mode',mode);sc={X:0,O:0,D:0};first='X';fresh();SFX.tone(700,.06,.1,'sine')}return}
      y-=OY;if(y<0||cpuT>0||wait>0)return;const i=Math.floor(y/140)*3+Math.floor(x/140);if(i<0||i>8||b[i])return;
      if(mode=='2p'){b[i]=turn;SFX.tone(turn=='X'?660:520,.06,.1,'sine');if(!check())turn=turn=='X'?'O':'X';return}b[i]='X';if(!check())cpuT=.45},
    draw(c,dt){T+=dt;for(let i=0;i<9;i++)an[i]=b[i]?Math.min(1,an[i]+dt*4):0;if(line)la=Math.min(1,la+dt*3);else la=0;
      const bg=c.createRadialGradient(210,190,30,210,210,320);bg.addColorStop(0,'#2a0c14');bg.addColorStop(1,'#0b0406');c.fillStyle=bg;c.fillRect(0,0,420,420+OY);
      // header: mode buttons and score
      for(const m of MB){const on=m.k==mode;c.fillStyle=on?'#e11d2e':'rgba(255,255,255,.06)';c.beginPath();c.roundRect(m.x,m.y,m.w,m.h,12);c.fill();c.strokeStyle=on?'#ff8a95':'rgba(255,90,110,.3)';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.font='700 14px Outfit,sans-serif';c.textAlign='center';c.fillText(m.t,m.x+m.w/2,m.y+29)}
      {const two=mode=='2p';c.textAlign='center';c.font='600 11px Outfit,sans-serif';c.fillStyle='#bfa5aa';c.fillText(two?'X   ·   DRAW   ·   O':'YOU   ·   DRAW   ·   CPU',356,26);c.font='18px "Russo One",sans-serif';c.fillStyle='#ff6a78';c.fillText(sc.X,318,50);c.fillStyle='#bfa5aa';c.fillText(sc.D,356,50);c.fillStyle='#fff';c.fillText(sc.O,394,50);c.textAlign='left'}
      c.save();c.translate(0,OY);
      c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(16,22,392,392,24);c.fill();
      const pg=c.createLinearGradient(0,12,0,404);pg.addColorStop(0,'#2a0e15');pg.addColorStop(1,'#16070b');c.fillStyle=pg;c.beginPath();c.roundRect(12,12,396,392,22);c.fill();c.strokeStyle='rgba(255,90,110,.25)';c.lineWidth=2;c.stroke();
      for(let i=0;i<9;i++){const x=(i%3)*140+70,y=Math.floor(i/3)*140+70,win=line&&line.includes(i);c.fillStyle=win?`rgba(255,71,87,${.12+.08*Math.sin(T*6)})`:'rgba(255,255,255,.025)';c.beginPath();c.roundRect(x-58,y-58,116,116,14);c.fill()}
      c.lineCap='round';c.shadowColor='#e11d2e';c.shadowBlur=16;c.strokeStyle='#e11d2e';c.lineWidth=6;c.beginPath();
      for(const v of[140,280]){c.moveTo(v,28);c.lineTo(v,392);c.moveTo(28,v);c.lineTo(392,v)}c.stroke();c.shadowBlur=0;c.strokeStyle='rgba(255,180,190,.35)';c.lineWidth=1.5;c.beginPath();for(const v of[140,280]){c.moveTo(v-1.5,30);c.lineTo(v-1.5,390);c.moveTo(30,v-1.5);c.lineTo(390,v-1.5)}c.stroke();
      b.forEach((v,i)=>{if(!v)return;const x=(i%3)*140+70,y=Math.floor(i/3)*140+70,t=an[i],e=1-(1-t)**3;
        for(const pass of [0,1]){c.save();if(!pass){c.translate(4,6);c.strokeStyle='rgba(0,0,0,.45)'}else{c.shadowColor=v=='X'?'#ff4757':'#ffffff';c.shadowBlur=12}
          c.lineWidth=15;if(v=='X'){if(pass){const g=c.createLinearGradient(x-34,y-34,x+34,y+34);g.addColorStop(0,'#ff7a86');g.addColorStop(1,'#d01a2c');c.strokeStyle=g}
            const a1=Math.min(1,e*2),a2=Math.max(0,e*2-1);c.beginPath();c.moveTo(x-34,y-34);c.lineTo(x-34+68*a1,y-34+68*a1);if(a2>0){c.moveTo(x+34,y-34);c.lineTo(x+34-68*a2,y-34+68*a2)}c.stroke()}
          else{if(pass){const g=c.createLinearGradient(x,y-36,x,y+36);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9c4c8');c.strokeStyle=g}c.beginPath();c.arc(x,y,36,-Math.PI/2,-Math.PI/2+e*Math.PI*2);c.stroke()}
          c.restore()}});
      if(line){const p=i=>[(i%3)*140+70,Math.floor(i/3)*140+70],[a,z]=[p(line[0]),p(line[2])],dx=z[0]-a[0],dy=z[1]-a[1],l=Math.hypot(dx,dy),ex=dx/l*40,ey=dy/l*40;
        c.save();c.shadowColor='#fff';c.shadowBlur=18;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=8;c.beginPath();c.moveTo(a[0]-ex,a[1]-ey);c.lineTo(a[0]-ex+(dx+ex*2)*la,a[1]-ey+(dy+ey*2)*la);c.stroke();c.restore()}
      if(msg){const k=Math.min(1,(1.3-Math.max(0,wait))*4+.2);c.globalAlpha=k;c.fillStyle='rgba(8,3,4,.8)';c.beginPath();c.roundRect(60,176,300,68,16);c.fill();c.strokeStyle=res=='X'?'#6cff9a':res=='O'?'#ff4757':'#bfa5aa';c.lineWidth=2;c.stroke();
        c.fillStyle='#fff';c.font='30px "Russo One",sans-serif';c.textAlign='center';c.fillText(msg,210,222);c.textAlign='left';c.globalAlpha=1}
      if(cpuT>0){c.fillStyle='#bfa5aa';c.font='13px Outfit,sans-serif';c.textAlign='center';c.fillText('CPU is thinking'+'.'.repeat(1+((T*4)|0)%3),210,412);c.textAlign='left'}
      if(mode=='2p'&&!msg){c.font='15px "Russo One",sans-serif';c.textAlign='center';c.fillStyle=turn=='X'?'#ff6a78':'#fff';c.fillText(turn+"'S TURN",210,413);c.textAlign='left'}c.restore()}
  },820,(c,W,H,OX,w0)=>{const g=c.createRadialGradient(W/2,H*.45,40,W/2,H/2,W*.6);g.addColorStop(0,'#2a0c14');g.addColorStop(1,'#060203');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.lineWidth=14;c.lineCap='round';c.globalAlpha=.09;c.strokeStyle='#ff4757';const x0=OX/2;c.beginPath();c.moveTo(x0-50,H/2-50);c.lineTo(x0+50,H/2+50);c.moveTo(x0+50,H/2-50);c.lineTo(x0-50,H/2+50);c.stroke();
    c.strokeStyle='#fff';c.beginPath();c.arc(W-OX/2,H/2,55,0,7);c.stroke();c.globalAlpha=1});
}

CRIMZO.add({id:'ttt',wide:1,ctl:{pc:[['Click','Place your mark'],['Top buttons','VS CPU or 2 PLAYERS']],touch:[['Tap','Place your mark'],['Top buttons','VS CPU or 2 PLAYERS']]},name:'Tic Tac Toe',cat:'Strategy',make:ttt,blurb:'Beat the CPU or play a friend on the same screen in the classic grid game.',how:'Choose VS CPU or 2 PLAYERS at the top. VS CPU: you are X and move first, wins add to your streak, draws replay and a loss ends the run. 2 PLAYERS: pass the phone or share the mouse, X and O take turns, the scoreboard keeps count and the first move swaps every round.',score:'Streak',
  art:()=>frame('ttt',
    `<g stroke="#e11d2e" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M127 30 V170 M193 30 V170 M70 77 H250 M70 123 H250"/></g>
     <g stroke="#ff4757" stroke-width="9" stroke-linecap="round"><path d="M85 40 l28 28 M113 40 l-28 28 M146 86 l28 28 M174 86 l-28 28 M212 132 l28 28 M240 132 l-28 28"/></g>
     <circle cx="226" cy="54" r="16" stroke="#f7ecee" stroke-width="8" fill="none"/><circle cx="99" cy="146" r="16" stroke="#f7ecee" stroke-width="8" fill="none"/>
     <path d="M78 34 L248 166" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`)
});
