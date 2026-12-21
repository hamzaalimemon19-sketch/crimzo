function ttt(api){
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; let b,cpuT,wait,msg,line,res;
  const win=b=>{for(const l of L)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[0]]==b[l[2]])return{p:b[l[0]],l};return null};
  const mm=(b,p)=>{const w=win(b);if(w)return{s:w.p=='O'?1:-1};if(b.every(Boolean))return{s:0};let best=null;
    for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const r=mm(b,p=='O'?'X':'O');b[i]=null;if(!best||(p=='O'?r.s>best.s:r.s<best.s))best={s:r.s,i}}return best};
  const fresh=()=>{b=Array(9).fill(null);cpuT=0;wait=0;msg='';line=null;res=null};
  const check=()=>{const w=win(b);if(w){line=w.l;res=w.p;msg=w.p=='X'?'You win!':'CPU wins';if(w.p=='X')api.add(1);wait=1.3;return true}
    if(b.every(Boolean)){res='D';msg='Draw';wait=1;return true}return false};
  return {w:420,h:420,
    reset:fresh,
    step(dt){if(cpuT>0){cpuT-=dt;if(cpuT<=0){const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);b[Math.random()<.28?e[rnd(e.length)]:mm(b,'O').i]='O';check()}}
      if(wait>0){wait-=dt;if(wait<=0){if(res=='O')api.end();else fresh()}}},
    ptr(type,x,y){if(type!='down'||cpuT>0||wait>0)return;const i=Math.floor(y/140)*3+Math.floor(x/140);if(i<0||i>8||b[i])return;b[i]='X';if(!check())cpuT=.45},
    draw(c){c.fillStyle='#12070a';c.fillRect(0,0,420,420);c.shadowColor='#e11d2e';c.shadowBlur=14;c.strokeStyle='#e11d2e';c.lineWidth=6;c.lineCap='round';c.beginPath();
      for(const v of[140,280]){c.moveTo(v,24);c.lineTo(v,396);c.moveTo(24,v);c.lineTo(396,v)}c.stroke();c.shadowBlur=0;
      b.forEach((v,i)=>{const x=(i%3)*140+70,y=Math.floor(i/3)*140+70;c.lineWidth=14;if(v=='X'){c.strokeStyle='#ff4757';c.beginPath();c.moveTo(x-34,y-34);c.lineTo(x+34,y+34);c.moveTo(x+34,y-34);c.lineTo(x-34,y+34);c.stroke()}
        if(v=='O'){c.strokeStyle='#f7ecee';c.beginPath();c.arc(x,y,36,0,7);c.stroke()}});
      if(line){const p=i=>[(i%3)*140+70,Math.floor(i/3)*140+70],[a,z]=[p(line[0]),p(line[2])];c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=8;c.beginPath();c.moveTo(...a);c.lineTo(...z);c.stroke()}
      if(msg){c.fillStyle='rgba(8,3,4,.7)';c.fillRect(0,180,420,60);c.fillStyle='#fff';c.font='30px "Russo One",sans-serif';c.textAlign='center';c.fillText(msg,210,222);c.textAlign='left'}}
  };
}

CRIMZO.add({id:'ttt',name:'Tic Tac Toe',cat:'Strategy',make:ttt,blurb:'Beat the CPU at the classic grid game and build a win streak.',how:'You are X and move first. Wins add to your streak, draws replay, a loss ends the run.',score:'Streak',
  art:()=>frame('ttt',
    `<g stroke="#e11d2e" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M127 30 V170 M193 30 V170 M70 77 H250 M70 123 H250"/></g>
     <g stroke="#ff4757" stroke-width="9" stroke-linecap="round"><path d="M85 40 l28 28 M113 40 l-28 28 M146 86 l28 28 M174 86 l-28 28 M212 132 l28 28 M240 132 l-28 28"/></g>
     <circle cx="226" cy="54" r="16" stroke="#f7ecee" stroke-width="8" fill="none"/><circle cx="99" cy="146" r="16" stroke="#f7ecee" stroke-width="8" fill="none"/>
     <path d="M78 34 L248 166" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`)
});
