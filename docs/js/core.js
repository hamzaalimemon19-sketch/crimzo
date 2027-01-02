/* Crimzo core: shared helpers every game can use */

const rnd = n => Math.floor(Math.random()*n);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const store = {
  get(k,d){try{const v=localStorage.getItem('crimzo-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('crimzo-'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- Thumbnail art (SVG) ---------- */
const frame = (id, inner, a='#3d0a13', b='#0d0306') =>
  `<svg viewBox="0 0 320 200" aria-hidden="true"><defs><radialGradient id="bg-${id}" cx="70%" cy="20%" r="95%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><rect width="320" height="200" fill="url(#bg-${id})"/>${inner}</svg>`;

const CRIMZO={games:[],add(g){this.games.push(g)},
  // Every game sound engine is made here, so pause and mute can silence all of them at once.
  _ac:[],hush:false,
  actx(){const A=new (window.AudioContext||window.webkitAudioContext)();this._ac=this._ac.filter(a=>a.state!='closed');this._ac.push(A);return A},
  soundSync(){for(const A of this._ac){if(A.state=='closed')continue;try{(this.hush||store.get('mute',false)?A.suspend():A.resume())?.catch?.(()=>{})}catch(e){}}},
  // Computer = wide (landscape) game screen. Games read this when they start.
  get wide(){return this.dev=='pc'},
  // Put a tall game in the middle of a wide screen on computers, with a matching background on both sides.
  widen(G,W2,bg){if(!this.wide||G.w>=W2)return G;const OX=(W2-G.w)/2,w0=G.w;return Object.assign({},G,{w:W2,
    ptr(t,x,y,...a){return G.ptr?.(t,x-OX,y,...a)},draw(c,dt){bg(c,W2,G.h,OX,w0);c.save();c.translate(OX,0);c.beginPath();c.rect(0,0,w0,G.h);c.clip();G.draw(c,dt);c.restore()}})}};
// Difficulty chosen on each game's cover: 0 easy, 1 normal, 2 hard. DIFF.p(easy,normal,hard) picks a value.
const DIFF={get v(){return clamp(+store.get('diff',1)||0,0,2)},p(a,b,c){return [a,b,c][this.v]}};

/* ---------- Shared sound effects (WebAudio, respects the M mute key) ---------- */
const SFX=(()=>{let A=null,M=null,nz=null;const muted=()=>store.get('mute',false);
  const init=()=>{if(A)return A;try{A=new (window.AudioContext||window.webkitAudioContext)();M=A.createGain();M.gain.value=.5;M.connect(A.destination);
    nz=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){A=null}return A};
  const tone=(f,d=.15,v=.2,type='square',f2)=>{if(muted()||!init())return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(M);o.start(t);o.stop(t+d+.02)};
  const noise=(d=.2,v=.3,freq=1200,q=1,f2)=>{if(muted()||!init())return;const t=A.currentTime,s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=nz;fl.type='lowpass';fl.frequency.setValueAtTime(freq,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(M);s.start(t);s.stop(t+d+.02)};
  return{tone,noise,resume(){init()?.resume?.()},boom(v=.5){noise(.6,v,900,1,60);tone(80,.4,v*.6,'sine',30)},
    toggle(){store.set('mute',!muted())},get muted(){return muted()}}})();

/* ---------- Shared drawing helpers ---------- */
const GFX={
  // Make a picture once and reuse it. If the phone wipes it to save memory (Android does this), it is painted again by itself.
  mk(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),paint=()=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);fn&&fn(x,w,h)};paint();cv.addEventListener('contextrestored',paint);return cv},
  lg(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g},
  rg(c,x,y,r0,r,st){const g=c.createRadialGradient(x,y,r0,x,y,r);st.forEach(([o,k])=>g.addColorStop(o,k));return g},
  glow(col,n=64){return GFX.mk(n,n,(c)=>{c.fillStyle=GFX.rg(c,n/2,n/2,0,n/2,[[0,col],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,n,n)})},
  noise(c,w,h,n,cols,s0=1,s1=3){for(let i=0;i<n;i++){c.fillStyle=cols[(Math.random()*cols.length)|0];const s=s0+Math.random()*(s1-s0);c.fillRect(Math.random()*w,Math.random()*h,s,s)}},
  shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)));return`rgb(${m(r)},${m(g)},${m(b)})`}
};
