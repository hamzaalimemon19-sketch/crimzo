// Crimzo soft background music: a calm, original tune made live with the Web Audio API (no music files).
// It starts after the first tap or key press (browsers require that), can be muted with the header button,
// gets quieter while a game is being played, and pauses when the tab is hidden.
(function(){
  const KEY='crimzo-music2';
  let on=(()=>{try{const v=localStorage.getItem(KEY);return v==null?true:JSON.parse(v)}catch(e){return true}})();
  let A=null,master,duckG,lp,dly,fb,started=false,timer=null,nextT=0,step=0,ducked=false;
  const VOL=.6;
  // A minor, calm: Am - F - C - G (each chord 2 bars of 8 eighth notes)
  const CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],BASS=[45,41,48,43];
  const PENT=[69,72,74,76,79,81,84];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const BEAT=.42; // seconds per eighth note (slow and soft)

  function init(){
    A=new (window.AudioContext||window.webkitAudioContext)();
    master=A.createGain();master.gain.value=0;
    duckG=A.createGain();duckG.gain.value=1;
    lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.3;
    // soft echo for a dreamy feel
    dly=A.createDelay(1);dly.delayTime.value=BEAT*3;fb=A.createGain();fb.gain.value=.32;const wet=A.createGain();wet.gain.value=.35;
    lp.connect(duckG);lp.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(duckG);
    duckG.connect(master);master.connect(A.destination);
  }
  function tone(m,t,len,type,vol,att=.02){
    const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=hz(m);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+len);
    o.connect(g);g.connect(lp);o.start(t);o.stop(t+len+.05)}
  function pad(ch,t,len){for(const m of ch)for(const det of [-4,4]){const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=hz(m);o.detune.value=det;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+1.6);g.gain.setValueAtTime(.035,t+len-1.2);g.gain.linearRampToValueAtTime(0,t+len+.4);
    o.connect(g);g.connect(lp);o.start(t);o.stop(t+len+.5)}}
  function schedule(){
    while(nextT<A.currentTime+1.2){
      const bar=Math.floor(step/16)%4,i=step%16,t=nextT;
      if(i==0){pad(CH[bar],t,16*BEAT);tone(BASS[bar],t,16*BEAT*.9,'sine',.09,.6)}
      if(i==8)tone(BASS[bar]+12,t,8*BEAT*.8,'sine',.035,.4);
      // gentle melody: a soft bell note on some eighth notes, picked from the scale and the chord
      if((i%2==0&&rnd()<.55)||(i%2==1&&rnd()<.12)){const pool=rnd()<.6?CH[bar].map(m=>m+12):PENT;const m=pool[Math.floor(rnd()*pool.length)];tone(m,t,1.8,'sine',.05,.01);tone(m+12,t,.9,'sine',.012,.01)}
      nextT+=BEAT;step++}
  }
  function level(){if(!A)return;const t=A.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(on?VOL:0,t,.6);duckG.gain.setTargetAtTime(ducked?.35:1,t,.5)}
  // iPhone: make sound play even when the silent switch is on
  let unl=null;function iosUnlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    if(unl)return;try{const n=8000,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
      w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
      unl=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));unl.loop=true;unl.setAttribute('playsinline','');unl.play().catch(()=>{unl=null})}catch(e){unl=null}}
  function start(){if(!on)return;try{iosUnlock();if(!A)init();if(A.state!='running')A.resume?.();if(started)return;started=true;nextT=A.currentTime+.1;schedule();timer=setInterval(schedule,250);level()}catch(e){}}
  function set(v){on=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}if(on){if(!started)start();else{iosUnlock();A.resume?.();level()}}else level();render()}
  // keep trying on every tap/click/key until the browser lets the sound run (iPhones need a finished tap)
  const EV=['pointerdown','pointerup','touchend','click','keydown'];
  const first=e=>{if(e&&e.target&&e.target.closest&&e.target.closest('#mbtn')&&!started)return;start();if(A&&A.state=='running'&&started)EV.forEach(k=>removeEventListener(k,first,true))};
  EV.forEach(k=>addEventListener(k,first,true));
  document.addEventListener('visibilitychange',()=>{if(!A)return;if(document.hidden)A.suspend?.();else if(on)A.resume?.()});
  function button(){return `<button class="mbtn" id="mbtn" type="button" aria-pressed="${!on}" title="${on?'Mute music':'Play music'}">${on?'🎵':'🔇'}<span>${on?'Mute music':'Play music'}</span></button>`}
  function render(){const b=document.getElementById('mbtn');if(b)b.outerHTML=button()}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mbtn');if(b){e.preventDefault();if(!started&&on){start();render();return}set(!on)}});
  CRIMZO.music={button,set,isOn:()=>on,_st:()=>({state:A&&A.state,started}),duck(v){ducked=!!v;level()}};
})();
