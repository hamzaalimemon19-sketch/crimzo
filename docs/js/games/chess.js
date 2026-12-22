// Crimzo Chess: full rules (castling, en passant, promotion, check, mate, draws), move highlights,
// a computer opponent with three strengths and a two-player mode. Ivory (you) vs Crimson.
function chess(api){
  const W=900,H=620,SQ=70,BX=30,BY=30,PX=632,TAU=Math.PI*2,{lg,rg}=GFX,mk=(w,h)=>{const cv=GFX.mk(w,h);return[cv,cv.getContext('2d')]};
  const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
  // piece-square tables (white's view, index 0 = a8)
  const PST={
    p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
    n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
  const isW=p=>p<'a';
  const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DI=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]];
  const start=()=>({b:'rnbqkbnrpppppppp'.split('').concat(Array(32).fill(null),'PPPPPPPPRNBQKBNR'.split('')),t:'w',ca:{K:1,Q:1,k:1,q:1},ep:-1,hm:0});
  const attacked=(b,sq,byW)=>{const r=sq>>3,f=sq&7,at=(rr,ff)=>rr>=0&&rr<8&&ff>=0&&ff<8?b[rr*8+ff]:undefined,own=p=>p&&isW(p)==byW;
    const pr=byW?r+1:r-1;for(const df of[-1,1]){const p=at(pr,f+df);if(own(p)&&p.toLowerCase()=='p')return true}
    for(const[a,c]of KN){const p=at(r+a,f+c);if(own(p)&&p.toLowerCase()=='n')return true}
    for(const[a,c]of KG){const p=at(r+a,f+c);if(own(p)&&p.toLowerCase()=='k')return true}
    for(const[dirs,ks]of[[DI,'bq'],[OR,'rq']])for(const[a,c]of dirs){let rr=r+a,ff=f+c;while(rr>=0&&rr<8&&ff>=0&&ff<8){const p=b[rr*8+ff];if(p){if(own(p)&&ks.includes(p.toLowerCase()))return true;break}rr+=a;ff+=c}}
    return false};
  const kingSq=(b,w)=>b.indexOf(w?'K':'k');
  const inCheck=(st,w)=>attacked(st.b,kingSq(st.b,w),!w);
  const gen=(st,capOnly)=>{const b=st.b,w=st.t=='w',M=[];
    for(let i=0;i<64;i++){const p=b[i];if(!p||isW(p)!=w)continue;const t=p.toLowerCase(),r=i>>3,f=i&7;
      const add=(to,x)=>{const c=b[to];if(c&&isW(c)==w)return false;if(capOnly&&!c&&!(x&&x.pr))return !c;M.push({f:i,t:to,p,c,...x});return !c};
      if(t=='p'){const d=w?-1:1,r1=r+d,last=w?0:7;
        if(r1>=0&&r1<8){if(!b[r1*8+f]){const pr=r1==last?(w?'Q':'q'):null;if(!capOnly||pr)M.push({f:i,t:r1*8+f,p,c:null,pr});if(!capOnly&&r==(w?6:1)&&!b[(r1+d)*8+f])M.push({f:i,t:(r1+d)*8+f,p,c:null,dbl:1})}
          for(const df of[-1,1]){const ff=f+df;if(ff<0||ff>7)continue;const to=r1*8+ff,c=b[to];if(c&&isW(c)!=w)M.push({f:i,t:to,p,c,pr:r1==last?(w?'Q':'q'):null});else if(to==st.ep)M.push({f:i,t:to,p,c:w?'p':'P',ep:1})}}
        continue}
      if(t=='n'||t=='k'){for(const[a,c]of t=='n'?KN:KG){const rr=r+a,ff=f+c;if(rr>=0&&rr<8&&ff>=0&&ff<8)add(rr*8+ff)}
        if(t=='k'&&!capOnly){const home=w?60:4;if(i==home&&!attacked(b,i,!w)){
          if(st.ca[w?'K':'k']&&!b[i+1]&&!b[i+2]&&b[i+3]==(w?'R':'r')&&!attacked(b,i+1,!w)&&!attacked(b,i+2,!w))M.push({f:i,t:i+2,p,c:null,ca:1});
          if(st.ca[w?'Q':'q']&&!b[i-1]&&!b[i-2]&&!b[i-3]&&b[i-4]==(w?'R':'r')&&!attacked(b,i-1,!w)&&!attacked(b,i-2,!w))M.push({f:i,t:i-2,p,c:null,ca:-1})}}
        continue}
      const dirs=t=='b'?DI:t=='r'?OR:DI.concat(OR);
      for(const[a,c]of dirs){let rr=r+a,ff=f+c;while(rr>=0&&rr<8&&ff>=0&&ff<8){if(!add(rr*8+ff))break;rr+=a;ff+=c}}}
    return M};
  const make=(st,m)=>{const b=st.b.slice(),w=st.t=='w';b[m.t]=m.pr||b[m.f];b[m.f]=null;
    if(m.ep)b[m.t+(w?8:-8)]=null;if(m.ca){if(m.ca>0){b[m.f+1]=b[m.f+3];b[m.f+3]=null}else{b[m.f-1]=b[m.f-4];b[m.f-4]=null}}
    const ca={...st.ca};if(m.p=='K'){ca.K=ca.Q=0}if(m.p=='k'){ca.k=ca.q=0}
    for(const[s,k]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f==s||m.t==s)ca[k]=0;
    return{b,t:w?'b':'w',ca,ep:m.dbl?(m.f+m.t)/2:-1,hm:(m.c||m.p.toLowerCase()=='p')?0:st.hm+1}};
  const legal=st=>gen(st).filter(m=>!inCheck(make(st,m),st.t=='w'));
  const evalW=b=>{let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=p.toLowerCase();if(isW(p))s+=VAL[t]+PST[t][i];else s-=VAL[t]+PST[t][i^56]}return s};
  const ev=st=>st.t=='w'?evalW(st.b):-evalW(st.b);
  const order=M=>M.sort((a,b)=>((b.c?VAL[b.c.toLowerCase()]*10-VAL[b.p.toLowerCase()]:0)+(b.pr?800:0))-((a.c?VAL[a.c.toLowerCase()]*10-VAL[a.p.toLowerCase()]:0)+(a.pr?800:0)));
  let nodes=0;
  const qs=(st,a,bt,d)=>{nodes++;const sp=ev(st);if(sp>=bt)return bt;if(sp>a)a=sp;if(d==0)return a;
    for(const m of order(gen(st,true))){const ns=make(st,m);if(inCheck(ns,st.t=='w'))continue;const v=-qs(ns,-bt,-a,d-1);if(v>=bt)return bt;if(v>a)a=v}return a};
  const search=(st,d,a,bt,ply)=>{if(d<=0)return qs(st,a,bt,QD);nodes++;let any=false;
    for(const m of order(gen(st))){const ns=make(st,m);if(inCheck(ns,st.t=='w'))continue;any=true;const v=-search(ns,d-1,-bt,-a,ply+1);if(v>a)a=v;if(a>=bt)return a}
    if(!any)return inCheck(st,st.t=='w')?-100000+ply:0;return a};
  let QD=4;
  const think=st=>{const lv=DIFF.v,depth=[1,2,3][lv],noise=[90,18,0][lv];QD=[0,3,5][lv];nodes=0;
    const M=order(legal(st));let best=null,bv=-1e9;
    for(const m of M){const v=-search(make(st,m),depth-1,-1e9,1e9,1)+(Math.random()-.5)*2*noise;if(v>bv){bv=v;best=m}}
    return best};
  // ---- piece art: pre-rendered shaded Staunton-style pieces ----
  const SPR={};
  const shape=(c,t)=>{c.beginPath();
    // base
    c.moveTo(16,92);c.quadraticCurveTo(14,82,24,80);c.lineTo(76,80);c.quadraticCurveTo(86,82,84,92);c.closePath();
    c.moveTo(26,80);c.lineTo(30,72);c.lineTo(70,72);c.lineTo(74,80);c.closePath();
    if(t=='p'){c.moveTo(34,72);c.quadraticCurveTo(40,58,42,50);c.lineTo(58,50);c.quadraticCurveTo(60,58,66,72);c.closePath();c.moveTo(66,50);c.ellipse(50,49,17,5,0,0,TAU);c.moveTo(66,33);c.arc(50,33,16,0,TAU)}
    if(t=='r'){c.moveTo(32,72);c.lineTo(35,38);c.lineTo(65,38);c.lineTo(68,72);c.closePath();c.moveTo(27,38);c.lineTo(27,16);c.lineTo(37,16);c.lineTo(37,24);c.lineTo(45,24);c.lineTo(45,16);c.lineTo(55,16);c.lineTo(55,24);c.lineTo(63,24);c.lineTo(63,16);c.lineTo(73,16);c.lineTo(73,38);c.closePath()}
    if(t=='b'){c.moveTo(34,72);c.quadraticCurveTo(42,56,43,48);c.lineTo(57,48);c.quadraticCurveTo(58,56,66,72);c.closePath();c.moveTo(66,48);c.ellipse(50,47,17,5,0,0,TAU);c.moveTo(50,12);c.bezierCurveTo(70,26,66,40,58,44);c.lineTo(42,44);c.bezierCurveTo(34,40,30,26,50,12);c.moveTo(55,8);c.arc(50,8,5,0,TAU)}
    if(t=='q'){c.moveTo(32,72);c.quadraticCurveTo(40,50,40,40);c.lineTo(60,40);c.quadraticCurveTo(60,50,68,72);c.closePath();c.moveTo(36,42);c.lineTo(26,16);c.lineTo(38,30);c.lineTo(42,10);c.lineTo(50,28);c.lineTo(58,10);c.lineTo(62,30);c.lineTo(74,16);c.lineTo(64,42);c.closePath();
      for(const[x,y]of[[26,14],[42,8],[58,8],[74,14]]){c.moveTo(x+4.5,y);c.arc(x,y,4.5,0,TAU)}c.moveTo(54.5,26);c.arc(50,26,4.5,0,TAU)}
    if(t=='k'){c.moveTo(32,72);c.quadraticCurveTo(40,50,40,40);c.lineTo(60,40);c.quadraticCurveTo(60,50,68,72);c.closePath();c.moveTo(34,42);c.bezierCurveTo(24,24,40,18,50,28);c.bezierCurveTo(60,18,76,24,66,42);c.closePath();
      c.rect(46.5,2,7,24);c.rect(39,8,22,6.5)}
    if(t=='n'){c.moveTo(30,72);c.bezierCurveTo(30,58,40,50,44,44);c.bezierCurveTo(36,46,26,50,22,46);c.bezierCurveTo(16,40,22,32,30,26);c.bezierCurveTo(36,20,40,14,44,10);c.lineTo(48,4);c.lineTo(52,12);
      c.bezierCurveTo(70,14,78,34,74,52);c.bezierCurveTo(72,62,72,68,72,72);c.closePath()}
  };
  const sprite=(p)=>{const t=p.toLowerCase(),w=isW(p),S=2,[cv,c]=mk(100*S,100*S);c.scale(S,S);
    c.save();c.translate(3,4);shape(c,t);c.fillStyle='rgba(0,0,0,.4)';c.filter='blur(2px)';c.fill('nonzero');c.restore();c.filter='none';
    shape(c,t);c.fillStyle=w?lg(c,18,0,82,100,[[0,'#fffdf6'],[.45,'#f1e4cc'],[1,'#a89074']]):lg(c,18,0,82,100,[[0,'#ff6a78'],[.4,'#c8142a'],[1,'#3a0208']]);c.fill('nonzero');
    c.lineWidth=2.6;c.lineJoin='round';c.strokeStyle=w?'#4a3426':'#16020a';c.stroke();
    // rim light + details
    c.save();shape(c,t);c.clip('nonzero');c.fillStyle=lg(c,0,0,100,0,[[0,'rgba(255,255,255,.55)'],[.3,'rgba(255,255,255,0)'],[.75,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.35)']]);c.fillRect(0,0,100,100);c.restore();
    c.strokeStyle=w?'rgba(90,60,40,.55)':'rgba(255,170,180,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(28,80);c.lineTo(72,80);c.moveTo(32,72);c.lineTo(68,72);c.stroke();
    if(t=='n'){c.fillStyle=w?'#3a2a20':'#ffd0d6';c.beginPath();c.arc(46,24,3,0,TAU);c.fill();c.strokeStyle=w?'#6a4a34':'#ff9aa6';c.lineWidth=2;c.beginPath();c.moveTo(52,14);c.bezierCurveTo(64,22,68,40,66,60);c.stroke();c.beginPath();c.arc(27,40,1.8,0,TAU);c.fill()}
    if(t=='b'){c.strokeStyle=w?'#5a4030':'#16020a';c.lineWidth=2.4;c.beginPath();c.moveTo(56,24);c.lineTo(46,34);c.stroke()}
    if(t=='k'||t=='q'){c.fillStyle=w?'#d4a640':'#ffcf5a';c.fillRect(38,40,24,4)}
    return cv};
  for(const p of'PNBRQKpnbrqk')SPR[p]=null;
  const spr=p=>SPR[p]||(SPR[p]=sprite(p));
  // board texture
  const boardTex=(()=>{const[cv,c]=mk(SQ*8,SQ*8);for(let r=0;r<8;r++)for(let f=0;f<8;f++){const L=(r+f)%2==0,x=f*SQ,y=r*SQ;
      c.fillStyle=L?lg(c,x,y,x+SQ,y+SQ,[[0,'#f3e6d6'],[1,'#dcc6ae']]):lg(c,x,y,x+SQ,y+SQ,[[0,'#9a2434'],[1,'#6a0e1c']]);c.fillRect(x,y,SQ,SQ);
      c.globalAlpha=.16;for(let k=0;k<5;k++){c.strokeStyle=L?'#b89a80':'#2a0208';c.lineWidth=.6+Math.random();c.beginPath();const yy=y+Math.random()*SQ;c.moveTo(x,yy);c.bezierCurveTo(x+SQ*.3,yy+(Math.random()-.5)*20,x+SQ*.7,yy+(Math.random()-.5)*20,x+SQ,yy+(Math.random()-.5)*14);c.stroke()}c.globalAlpha=1}
    c.fillStyle=lg(c,0,0,0,SQ*8,[[0,'rgba(255,255,255,.08)'],[1,'rgba(0,0,0,.12)']]);c.fillRect(0,0,SQ*8,SQ*8);return cv})();
  // ---- game state ----
  let st,hist,moves,sel,targets,last,anim,cpuT,over,overT,mode=store.get('chess-mode','cpu'),cur=52,kb=false,hov=-1,caps,flashChk,T=0,confetti,msgT,drag=null,think0=0;
  const youW=()=>true;
  const sq=(x,y)=>{const f=Math.floor((x-BX)/SQ),r=Math.floor((y-BY)/SQ);return f>=0&&f<8&&r>=0&&r<8?r*8+f:-1};
  const name=i=>'abcdefgh'[i&7]+(8-(i>>3));
  const BTN=[{id:'mode',x:PX,y:500,w:122,h:44},{id:'undo',x:PX+132,y:500,w:122,h:44},{id:'new',x:PX,y:552,w:254,h:44}];
  const status=()=>{if(over)return over;const ch=inCheck(st,st.t=='w');if(mode=='cpu')return st.t=='w'?(ch?'Check! Save your king':'Your move'):'Computer is thinking…';return(st.t=='w'?'Ivory':'Crimson')+' to move'+(ch?' · CHECK!':'')};
  const reset=()=>{st=start();hist=[];moves=[];sel=-1;targets=[];last=null;anim=null;cpuT=0;over=null;overT=0;caps={w:[],b:[]};flashChk=0;confetti=[];msgT=0;drag=null};
  const doMove=(m,who)=>{hist.push({st,last,caps:{w:caps.w.slice(),b:caps.b.slice()},mv:moves.length});const prev=st;st=make(st,m);last=m;
    anim={m,t:0,d:.2};if(m.ca)anim.rook={f:m.ca>0?m.f+3:m.f-4,t:m.ca>0?m.f+1:m.f-1,p:m.ca>0?prev.b[m.f+3]:prev.b[m.f-4]};
    if(m.c){(isW(m.p)?caps.w:caps.b).push(m.c);if(mode=='cpu'&&isW(m.p)){api.add(Math.round(VAL[m.c.toLowerCase()]/10));api.ev?.('capture')}}
    moves.push((m.ca?(m.ca>0?'O-O':'O-O-O'):(m.p.toLowerCase()=='p'?'':m.p.toUpperCase())+name(m.f)+(m.c?'x':'–')+name(m.t)+(m.pr?'=Q':'')));
    const L=legal(st),chk=inCheck(st,st.t=='w');if(chk){flashChk=1;moves[moves.length-1]+='+';if(mode=='cpu'&&st.t=='b')api.ev?.('check')}
    if(m.c)SFX.tone(220,.12,.18,'triangle',140),SFX.noise(.06,.2,2400);else SFX.tone(520,.05,.12,'sine',380);if(chk)setTimeout(()=>SFX.tone(880,.15,.12,'square',660),90);
    if(!L.length){if(chk){const youWon=st.t=='b';moves[moves.length-1]=moves[moves.length-1].replace('+','#');over=mode=='cpu'?(youWon?'Checkmate! You win!':'Checkmate! Computer wins'):'Checkmate! '+(youWon?'Ivory':'Crimson')+' wins';
        if(mode=='cpu'&&youWon){api.add(DIFF.p(300,600,1000));api.ev?.('win',DIFF.v)}if(youWon||mode!='cpu')for(let i=0;i<120;i++)confetti.push({x:BX+SQ*4,y:BY+SQ*4,vx:(Math.random()-.5)*700,vy:-200-Math.random()*500,c:['#ff4757','#ffd34a','#fff','#ff8a3a'][i%4],r:Math.random()*6,l:2+Math.random()})}
      else over='Stalemate – it\'s a draw';overT=2.4}
    else if(st.hm>=100){over='Draw by the 50-move rule';overT=2.4}
    else if(!st.b.some(p=>p&&!'Kk'.includes(p))){over='Draw – only kings left';overT=2.4}
    if(over&&!over.includes('Computer wins')&&over.includes('Draw')&&mode=='cpu')api.add(100);
    sel=-1;targets=[];if(mode=='cpu'&&st.t=='b'&&!over){cpuT=DIFF.p(.5,.45,.35);think0=T}};
  const pick=i=>{if(over||anim||(mode=='cpu'&&st.t!='w'))return;const p=st.b[i];
    if(sel>=0){const m=targets.find(m=>m.t==i);if(m){doMove(m);return}}
    if(p&&isW(p)==(st.t=='w')){sel=i;targets=legal(st).filter(m=>m.f==i);SFX.tone(700,.03,.06,'sine',700)}else{sel=-1;targets=[]}};
  const undo=()=>{if(!hist.length||anim)return;let n=mode=='cpu'?(st.t=='w'?2:1):1;while(n--&&hist.length){const h=hist.pop();st=h.st;last=h.last;caps=h.caps;moves.length=h.mv}over=null;overT=0;sel=-1;targets=[];cpuT=0;confetti=[]};
  const press=id=>{SFX.tone(600,.04,.08,'sine',600);if(id=='new')reset();if(id=='undo')undo();if(id=='mode'){mode=mode=='cpu'?'two':'cpu';store.set('chess-mode',mode);reset()}};
  reset();
  // ---- drawing helpers ----
  const pos=i=>[BX+(i&7)*SQ,BY+(i>>3)*SQ];
  const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
  const drawPiece=(c,p,x,y,s=1,a=1)=>{c.globalAlpha=a;const d=SQ*.96*s;c.drawImage(spr(p),x+SQ/2-d/2,y+SQ/2-d/2-2,d,d);c.globalAlpha=1};
  return{w:W,h:H,hover:true,
    reset(){reset();SFX.resume()},
    step(dt){T+=dt;if(anim){anim.t+=dt;if(anim.t>=anim.d)anim=null}flashChk=Math.max(0,flashChk-dt*.6);
      for(const p of confetti){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.99;p.l-=dt;p.r+=dt*8}confetti=confetti.filter(p=>p.l>0);
      if(cpuT>0&&!anim){cpuT-=dt;if(cpuT<=0){const m=think(st);if(m)doMove(m)}}
      if(over&&overT>0&&!anim){overT-=dt;if(overT<=0)api.end(over)}},
    draw(c){
      // room
      c.fillStyle=rg(c,W*.35,H*.4,50,W*.8,[[0,'#2a0c12'],[1,'#070203']]);c.fillRect(0,0,W,H);
      for(let i=0;i<6;i++){c.globalAlpha=.05;c.fillStyle='#ff2a44';c.beginPath();c.arc(W*.35+Math.cos(T*.2+i)*300,H*.5+Math.sin(T*.25+i*2)*200,80+i*20,0,TAU);c.fill()}c.globalAlpha=1;
      // frame
      c.save();c.shadowColor='rgba(225,29,46,.45)';c.shadowBlur=40;rr(c,BX-18,BY-18,SQ*8+36,SQ*8+36,16);c.fillStyle=lg(c,0,BY-18,0,BY+SQ*8+18,[[0,'#3a1a12'],[.5,'#22100a'],[1,'#140806']]);c.fill();c.restore();
      rr(c,BX-18,BY-18,SQ*8+36,SQ*8+36,16);c.strokeStyle='rgba(255,90,110,.55)';c.lineWidth=1.5;c.stroke();
      c.fillStyle='#d8b070';c.font='600 11px Outfit,sans-serif';c.textAlign='center';c.textBaseline='middle';
      for(let k=0;k<8;k++){c.fillText('abcdefgh'[k],BX+k*SQ+SQ/2,BY+SQ*8+9);c.fillText(8-k,BX-9,BY+k*SQ+SQ/2)}
      c.drawImage(boardTex,BX,BY);
      // highlights
      if(last)for(const i of[last.f,last.t]){const[x,y]=pos(i);c.fillStyle='rgba(255,200,60,.32)';c.fillRect(x,y,SQ,SQ)}
      const ck=inCheck(st,st.t=='w')?kingSq(st.b,st.t=='w'):-1;
      if(ck>=0){const[x,y]=pos(ck);c.fillStyle=rg(c,x+SQ/2,y+SQ/2,4,SQ*.7,[[0,`rgba(255,40,60,${.8+.2*Math.sin(T*8)})`],[1,'rgba(255,0,30,0)']]);c.fillRect(x,y,SQ,SQ)}
      if(hov>=0&&!kb&&sel!=hov){const p=st.b[hov];if((p&&isW(p)==(st.t=='w')&&!(mode=='cpu'&&st.t=='b'))||targets.some(m=>m.t==hov)){const[x,y]=pos(hov);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,y,SQ,SQ)}}
      if(sel>=0){const[x,y]=pos(sel);c.fillStyle='rgba(60,200,255,.35)';c.fillRect(x,y,SQ,SQ);c.strokeStyle='#5ad4ff';c.lineWidth=3;c.strokeRect(x+1.5,y+1.5,SQ-3,SQ-3)}
      for(const m of targets){const[x,y]=pos(m.t),pul=1+.08*Math.sin(T*6);
        if(m.c){c.strokeStyle='rgba(90,212,255,.9)';c.lineWidth=5;c.beginPath();c.arc(x+SQ/2,y+SQ/2,SQ*.44,0,TAU);c.stroke();c.fillStyle='rgba(255,60,80,.22)';c.fillRect(x,y,SQ,SQ)}
        else{c.fillStyle='rgba(60,200,255,.18)';c.fillRect(x,y,SQ,SQ);c.fillStyle='rgba(30,170,240,.85)';c.shadowColor='#5ad4ff';c.shadowBlur=12;c.beginPath();c.arc(x+SQ/2,y+SQ/2,9*pul,0,TAU);c.fill();c.shadowBlur=0}}
      if(kb&&cur>=0){const[x,y]=pos(cur);c.strokeStyle='#ffd34a';c.lineWidth=3;c.setLineDash([8,6]);c.lineDashOffset=-T*30;c.strokeRect(x+3,y+3,SQ-6,SQ-6);c.setLineDash([])}
      // pieces
      const k=anim?Math.min(1,anim.t/anim.d):1,e=1-Math.pow(1-k,3);
      for(let i=0;i<64;i++){const p=st.b[i];if(!p)continue;if(anim&&(i==anim.m.t||(anim.rook&&i==anim.rook.t)))continue;if(drag&&drag.i==i&&drag.moved)continue;const[x,y]=pos(i);drawPiece(c,p,x,y,sel==i?1.06:1)}
      if(anim){if(anim.m.c&&!anim.m.ep){const[x,y]=pos(anim.m.t);drawPiece(c,anim.m.c,x,y,1,1-e)}
        for(const[a,b,p]of[[anim.m.f,anim.m.t,anim.m.pr||anim.m.p]].concat(anim.rook?[[anim.rook.f,anim.rook.t,anim.rook.p]]:[])){const[x0,y0]=pos(a),[x1,y1]=pos(b),lift=Math.sin(k*Math.PI)*10;drawPiece(c,p,x0+(x1-x0)*e,y0+(y1-y0)*e-lift,1+lift/100)}}
      if(drag&&drag.moved){drawPiece(c,st.b[drag.i],drag.x-SQ/2,drag.y-SQ/2,1.15,.95)}
      for(const p of confetti){c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.globalAlpha=Math.min(1,p.l);c.fillRect(-5,-3,10,6);c.restore()}c.globalAlpha=1;
      // panel
      c.save();rr(c,PX-12,BY-18,W-PX-6,SQ*8+36,18);c.fillStyle='rgba(20,6,10,.82)';c.fill();c.strokeStyle='rgba(225,29,46,.45)';c.lineWidth=1.5;c.stroke();c.restore();
      c.textAlign='left';c.textBaseline='alphabetic';
      const card=(y,label,w,turn,cap)=>{rr(c,PX,y,254,86,14);c.fillStyle=turn?'rgba(225,29,46,.22)':'rgba(255,255,255,.04)';c.fill();if(turn){c.strokeStyle='#ff4757';c.lineWidth=2;c.stroke()}
        c.drawImage(spr(w?'K':'k'),PX+6,y+6,48,48);c.fillStyle='#fff';c.font='400 18px "Russo One",sans-serif';c.fillText(label,PX+60,y+28);
        c.fillStyle='#bfa5aa';c.font='12px Outfit,sans-serif';c.fillText(w?'Ivory pieces':'Crimson pieces',PX+60,y+46);
        cap.sort((a,b)=>VAL[b.toLowerCase()]-VAL[a.toLowerCase()]).forEach((p,i)=>c.drawImage(spr(p),PX+8+i*15,y+56,26,26));
        const adv=cap.reduce((s,p)=>s+VAL[p.toLowerCase()],0)-(w?caps.b:caps.w).reduce((s,p)=>s+VAL[p.toLowerCase()],0);if(adv>0){c.fillStyle='#6cff9a';c.font='600 13px Outfit,sans-serif';c.textAlign='right';c.fillText('+'+Math.round(adv/100),PX+246,y+28);c.textAlign='left'}};
      card(BY-4,mode=='cpu'?'Computer · '+['Easy','Normal','Hard'][DIFF.v]:'Player 2',false,st.t=='b'&&!over,caps.b);
      card(BY+90,mode=='cpu'?'You':'Player 1',true,st.t=='w'&&!over,caps.w);
      // status
      const s=status();rr(c,PX,BY+188,254,46,12);c.fillStyle=over?'rgba(255,200,60,.18)':ck>=0?'rgba(255,40,60,.3)':'rgba(255,255,255,.05)';c.fill();
      c.fillStyle=over?'#ffd34a':ck>=0?'#ff8a96':'#fff';c.font='600 15px Outfit,sans-serif';c.textAlign='center';c.fillText(s.replace('…','.'.repeat(1+((T*3)|0)%3)),PX+127,BY+217);c.textAlign='left';
      // move list
      c.fillStyle='#8a6a70';c.font='600 11px Outfit,sans-serif';c.fillText('MOVES',PX+4,BY+256);
      const rows=Math.ceil(moves.length/2),from=Math.max(0,rows-8);c.font='13px Outfit,sans-serif';
      for(let r=from;r<rows;r++){const y=BY+276+(r-from)*22;c.fillStyle='#6a5056';c.fillText((r+1)+'.',PX+4,y);c.fillStyle='#f0dfe2';c.fillText(moves[r*2]||'',PX+34,y);c.fillStyle='#ff9aa6';c.fillText(moves[r*2+1]||'',PX+144,y)}
      if(!moves.length){c.fillStyle='#8a6a70';c.fillText(mode=='cpu'?'You play Ivory. Tap a piece to see':'Pass and play on one device.',PX+4,BY+278);c.fillText(mode=='cpu'?'where it can move.':'Ivory moves first.',PX+4,BY+298)}
      for(const b of BTN){const on=hov==-2-BTN.indexOf(b);rr(c,b.x,b.y,b.w,b.h,12);c.fillStyle=b.id=='new'?lg(c,0,b.y,0,b.y+b.h,[[0,'#ff4a5c'],[1,'#b3101f']]):on?'rgba(255,255,255,.14)':'rgba(255,255,255,.07)';c.fill();c.strokeStyle='rgba(255,90,110,.5)';c.lineWidth=1;c.stroke();
        c.fillStyle='#fff';c.font='600 14px Outfit,sans-serif';c.textAlign='center';c.fillText(b.id=='new'?'New game':b.id=='undo'?'↶ Undo':mode=='cpu'?'⚙ vs Computer':'👥 2 Players',b.x+b.w/2,b.y+b.h/2+5);c.textAlign='left'}
    },
    key(code,down){if(!down)return;const mv={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[code];
      if(mv!=null){kb=true;const f=(cur&7)+(mv==-1?-1:mv==1?1:0),r=(cur>>3)+(mv==-8?-1:mv==8?1:0);if(f>=0&&f<8&&r>=0&&r<8)cur=r*8+f;return}
      if(code=='Space'||code=='Enter'){kb=true;pick(cur)}if(code=='KeyU'||code=='Backspace')undo();if(code=='Escape'){sel=-1;targets=[]}},
    ptr(type,x,y){const i=sq(x,y);
      if(type=='move'){kb=false;hov=i>=0?i:-2-BTN.findIndex(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);if(hov==-1)hov=-1;if(drag){drag.x=x;drag.y=y;if(Math.hypot(x-drag.x0,y-drag.y0)>8)drag.moved=true}return}
      if(type=='down'){kb=false;const b=BTN.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);if(b){press(b.id);return}if(i<0)return;cur=i;
        const own=st.b[i]&&isW(st.b[i])==(st.t=='w');const wasSel=sel==i;pick(i);if(own&&sel==i)drag={i,x,y,x0:x,y0:y,moved:false,wasSel};return}
      if(type=='up'&&drag){const d=drag;drag=null;if(d.moved&&i>=0&&i!=d.i){const m=targets.find(m=>m.t==i);if(m)doMove(m)}}},
    _T:{legal,make,start,think,inCheck,nodes:()=>nodes,set:s=>{st=s}}};
}
CRIMZO.add({id:'chess',isNew:true,name:'Crimzo Chess',cat:'Strategy',make:chess,
  blurb:'Classic chess with beautiful pieces. Tap a piece and every square it can reach lights up. Play the computer or a friend.',
  how:'Tap or click one of your pieces: blue dots show where it can go, rings show pieces you can capture. Tap a lit square to move (or drag the piece). Castling, en passant and promotion all work. Pick Easy, Normal or Hard on the cover, or switch to 2 Players to pass and play.',
  score:'Score',
  ctl:{pc:[['Click','Pick a piece, then a lit square'],['Drag','Drag a piece to move it'],['Arrows + Space','Move with the keyboard'],['U','Undo']],touch:[['Tap','Pick a piece'],['Tap lit square','Move there'],['Undo button','Take back a move']]},
  art:()=>frame('chess',`<defs><linearGradient id="chA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#b89a7a"/></linearGradient><linearGradient id="chB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a6a"/><stop offset="1" stop-color="#5a0410"/></linearGradient></defs>
    <g transform="translate(160 150) skewX(-20) scale(1 .5)">${[...Array(16)].map((_,i)=>`<rect x="${(i%4)*40}" y="${(i>>2)*40}" width="40" height="40" fill="${((i%4)+(i>>2))%2?'#7a1424':'#ecdcc8'}"/>`).join('')}</g>
    <path d="M118 110h26l-4-28h-18z M112 118h38v8h-38z M120 78l-4-18h8v6h6v-6h8v6h6v-6h8l-4 18z" fill="url(#chA)" stroke="#3a2a20" stroke-width="2"/>
    <path d="M196 116c0-12 8-18 12-24-8 2-16 4-20 0-4-6 0-12 8-18 6-6 10-14 14-20l4 8c16 2 22 20 18 36-2 8-2 14-2 18z M190 118h44v8h-44z" fill="url(#chB)" stroke="#16020a" stroke-width="2"/>`,'#3a0a14','#0d0406')});
