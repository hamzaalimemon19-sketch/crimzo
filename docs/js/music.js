// Crimzo background music: a cosy, relaxed original beat made live with the Web Audio API (no music files).
// It starts after the first tap or key press (browsers require that), can be muted with the header button,
// gets quieter while a game is being played, and pauses when the tab is hidden.
(function(){
  const KEY='crimzo-music2';
  let on=(()=>{try{const v=localStorage.getItem(KEY);return v==null?true:JSON.parse(v)}catch(e){return true}})();
  let A=null,master,duckG,bus,rev,revG,dly,fb,noiseB,started=false,timer=null,nextT=0,step=0,ducked=false;
  const VOL=.85;
  // A cosy, relaxed beat at 78 bpm in D major. 4 chords, 2 bars each; the melody plays every other time round.
  const BPM=78,S16=60/BPM/4;
  const CH=[[62,66,69,73],[59,62,66,69],[55,59,62,66],[57,61,64,67]],BASS=[38,35,43,45]; // Dmaj7 Bm7 Gmaj7 A7
  // melody: [16th step in the 8-bar loop, note, length in 16ths]
  const MEL=[[0,78,6],[6,76,2],[8,74,4],[12,76,4],[16,74,6],[22,71,2],[24,69,8],
    [32,71,4],[36,74,4],[40,78,6],[46,76,2],[48,74,8],[56,71,4],[60,73,4],
    [64,74,6],[70,76,2],[72,78,4],[76,81,4],[80,78,6],[86,76,2],[88,74,8],
    [96,73,4],[100,74,4],[104,76,6],[110,73,2],[112,69,12],[124,71,4]];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  function impulse(sec){const n=A.sampleRate*sec,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}return b}
  function init(){
    A=new (window.AudioContext||window.webkitAudioContext)();
    master=A.createGain();master.gain.value=0;duckG=A.createGain();duckG.gain.value=1;
    const comp=A.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.3;
    bus=A.createGain();bus.gain.value=1;const warm=A.createBiquadFilter();warm.type='lowpass';warm.frequency.value=5200;
    rev=A.createConvolver();rev.buffer=impulse(2.6);revG=A.createGain();revG.gain.value=.32;
    dly=A.createDelay(1.5);dly.delayTime.value=S16*6;fb=A.createGain();fb.gain.value=.28;const dw=A.createGain();dw.gain.value=.22;const dlp=A.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2400;
    bus.connect(warm);warm.connect(comp);bus.connect(rev);rev.connect(revG);revG.connect(comp);
    bus.connect(dly);dly.connect(dlp);dlp.connect(fb);fb.connect(dly);dlp.connect(dw);dw.connect(comp);
    comp.connect(duckG);duckG.connect(master);master.connect(A.destination);
    const n=A.sampleRate;noiseB=A.createBuffer(1,n,n);const d=noiseB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  const env=(g,t,a,peak,dec,len)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(0,t+a,dec);return t+len};
  // warm electric piano: sine + a soft bell partial, with gentle tremolo
  function keys(m,t,len,vol){const g=A.createGain(),end=env(g,t,.008,vol,len*.45,len+1.2);
    for(const [mul,v,det] of [[1,1,-3],[1,1,3],[2,.18,0],[4,.04,0]]){const o=A.createOscillator(),og=A.createGain();o.type='sine';o.frequency.value=hz(m)*mul;o.detune.value=det;og.gain.value=v;o.connect(og);og.connect(g);o.start(t);o.stop(end)}
    const tr=A.createOscillator(),tg=A.createGain();tr.frequency.value=4.5;tg.gain.value=vol*.18;tr.connect(tg);tg.connect(g.gain);tr.start(t);tr.stop(end);g.connect(bus)}
  function bass(m,t,len,vol){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sine';o2.type='triangle';o.frequency.value=o2.frequency.value=hz(m);
    f.type='lowpass';f.frequency.value=420;const g2=A.createGain();g2.gain.value=.35;o2.connect(g2);g2.connect(f);o.connect(f);f.connect(g);const end=env(g,t,.02,vol,len*.6,len+.4);g.connect(bus);o.start(t);o2.start(t);o.stop(end);o2.stop(end)}
  function lead(m,t,len,vol){const o=A.createOscillator(),g=A.createGain(),f=A.createBiquadFilter(),vb=A.createOscillator(),vg=A.createGain();o.type='triangle';o.frequency.value=hz(m);
    vb.frequency.value=5;vg.gain.value=hz(m)*.006;vb.connect(vg);vg.connect(o.frequency);f.type='lowpass';f.frequency.value=2600;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.06);g.gain.setTargetAtTime(vol*.6,t+.06,.3);g.gain.setTargetAtTime(0,t+len,.18);
    o.connect(f);f.connect(g);g.connect(bus);o.start(t);vb.start(t);o.stop(t+len+1);vb.stop(t+len+1)}
  function kick(t,vol){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.4)}
  function hiss(t,vol,freq,len,type){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseB;f.type=type;f.frequency.value=freq;f.Q.value=.7;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random()*.5);s.stop(t+len+.05)}
  function schedule(){
    while(nextT<A.currentTime+1.4){
      const i=step%128,bar=Math.floor(i/16),ch=Math.floor(bar/2)%4,p=i%16,loop=Math.floor(step/128),t=nextT+(p%2?S16*.18:0); // gentle swing
      const intro=loop==0;
      // piano chords: on beat 1 and the 'and' of 2, softer on the second bar
      if(p==0||p==6)CH[ch].forEach((m,k)=>keys(m,t+k*.012,p==0?S16*7:S16*9,(bar%2?.05:.065)*(p==6?.8:1)));
      if(p==12&&bar%2)keys(CH[ch][3]+12,t,S16*4,.03);
      // bass
      if(!intro||bar>=2){if(p==0)bass(BASS[ch],t,S16*6,.32);if(p==10)bass(BASS[ch]+(bar%2?7:12),t,S16*3,.2);if(p==14&&bar%2)bass(BASS[(ch+1)%4],t,S16*2,.14)}
      // soft drums (start after the first 2 bars)
      if(!intro||bar>=2){if(p==0||p==10)kick(t,.5);if(p==4||p==12)hiss(t,.16,1800,.18,'bandpass');if(p%2==0)hiss(t,p%4?.035:.05,8000,.05,'highpass')}
      // melody every second loop
      if(loop%2==1){for(const [st,m,l] of MEL)if(st==i)lead(m,t,l*S16,.075)}
      else if(p==8&&bar%2==0&&!intro)keys(CH[ch][(bar/2|0)%4]+24,t,S16*6,.025);
      nextT+=S16;step++}
  }
  function level(){if(!A)return;const t=A.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(on?VOL:0,t,.6);duckG.gain.setTargetAtTime(ducked?.4:1,t,.5)}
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
