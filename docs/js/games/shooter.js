// Zone Strike: a first-person shooter in a 3D maze. Capture zones A, B and C, fight enemy soldiers,
// earn money and press B to buy better guns. Built with three.js (loaded only when this game opens).
function shooter(api){
  const MAP=[
    '#####################',
    '#S.....#.......#..E.#',
    '#.###..#..c....#....#',
    '#...#.....###.....#.#',
    '#.c.#..AAA..#..c..#.#',
    '#...#..AAA..#.....#.#',
    '###.#..AAA......###.#',
    '#.......c...#.......#',
    '#..##.###.###.###..c#',
    '#..#.....#......#...#',
    '#..#..c..#..CCC.#..##',
    '#.....#.....CCC.....#',
    '##.####..#..CCC.#.#.#',
    '#......#.#.....##.#.#',
    '#.c.##.#...c......#.#',
    '#...#..####..BBB..#.#',
    '#.#.#........BBB....#',
    '#.#...c..#...BBB.c..#',
    '#.####...#.######.###',
    '#E.......#........E.#',
    '#####################'];
  const N=MAP.length,CS=4,WH=3.4,EYE=1.62,PR=.38;
  const GUNS={
    pistol:{name:'Pistol',price:0,dmg:30,rate:.2,mag:12,res:60,spread:.012,auto:0,reload:1.1,pellets:1,kick:.035,snd:[900,.09,.5]},
    smg:{name:'SMG',price:1200,dmg:21,rate:.072,mag:30,res:150,spread:.028,auto:1,reload:1.5,pellets:1,kick:.022,snd:[1300,.06,.4]},
    shotgun:{name:'Shotgun',price:1800,dmg:15,rate:.75,mag:6,res:30,spread:.085,auto:0,reload:2.1,pellets:9,kick:.12,snd:[500,.25,.9]},
    rifle:{name:'Assault rifle',price:2700,dmg:32,rate:.1,mag:30,res:120,spread:.014,auto:1,reload:1.9,pellets:1,kick:.03,snd:[700,.12,.7]},
    sniper:{name:'Sniper',price:4000,dmg:120,rate:1.15,mag:5,res:25,spread:.0015,auto:0,reload:2.5,pellets:1,kick:.16,scope:1,snd:[400,.35,1]}};
  const GEAR={armor:{name:'Body armor',price:650,info:'Takes half the damage for you'},med:{name:'Medkit',price:400,info:'Heals 50 health'}};
  let T,ready=false,fresh=true,pending=false,root,wrap,glc,hud,renderer,scene,cam,vmScene,vmCam,flashL,vmFlash,ro,aud,muted=store.get('mute',false);
  let me,enemies=[],zones=[],crates=[],fx=[],keys={},mouseDown=false,scoped=false,buyOpen=false,paused=false,noLock=false,touch=false,spawnT=0,holdT=0,feed=[],msgT=0,vm={},cur,ended=false;
  let joy=null,look=null,touchFire=false;
  const cellAt=(x,z)=>{const i=Math.floor(x/CS),j=Math.floor(z/CS);return (MAP[j]||'')[i]||'#'};
  const wallAt=(x,z)=>cellAt(x,z)=='#';
  const centerOf=(i,j)=>({x:i*CS+CS/2,z:j*CS+CS/2});
  const cellsOf=ch=>{const r=[];MAP.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==ch)r.push([i,j])}));return r};

  // ---------- sound ----------
  const makeAudio=()=>{try{const A=new (window.AudioContext||window.webkitAudioContext)(),M=A.createGain();M.gain.value=muted?0:.8;M.connect(A.destination);
    const nb=A.createBuffer(1,A.sampleRate*.6,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const bang=(freq,dec,vol)=>{const t0=A.currentTime,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(freq*4,t0);f.frequency.exponentialRampToValueAtTime(freq*.5,t0+dec);
      g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dec*1.6);s.connect(f).connect(g).connect(M);s.start(t0);s.stop(t0+dec*2);
      const o=A.createOscillator(),og=A.createGain();o.frequency.setValueAtTime(150,t0);o.frequency.exponentialRampToValueAtTime(40,t0+.12);og.gain.setValueAtTime(vol*.8,t0);og.gain.exponentialRampToValueAtTime(.001,t0+.15);o.connect(og).connect(M);o.start(t0);o.stop(t0+.2)};
    const beep=(f,dur,vol,type='square')=>{const t0=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(M);o.start(t0);o.stop(t0+dur+.02)};
    return{A,M,bang,beep,stop(){A.close().catch(()=>{})}}}catch(e){return null}};
  const setMute=m=>{muted=m;store.set('mute',m);if(aud)aud.M.gain.value=m?0:.8;const b=hud&&hud.querySelector('.zs-mute');if(b)b.textContent=m?'Sound off':'Sound on'};

  // ---------- textures drawn on canvases ----------
  const tex=(w,h,fn,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=4;return t};
  const speckle=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;c.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;c.fillRect(Math.random()*w,Math.random()*h,2,2)}};

  // ---------- build the world ----------
  const build=()=>{
    renderer=new T.WebGLRenderer({canvas:glc,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.autoClear=false;
    scene=new T.Scene();
    scene.background=tex(2,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14050a');g.addColorStop(.55,'#5a1420');g.addColorStop(1,'#ff7a5a');c.fillStyle=g;c.fillRect(0,0,w,h)});
    scene.fog=new T.Fog(0x2a0d12,14,78);
    cam=new T.PerspectiveCamera(72,16/9,.05,200);cam.rotation.order='YXZ';scene.add(cam);
    scene.add(new T.HemisphereLight(0xffe2dc,0x3a2024,1.05));const sun=new T.DirectionalLight(0xffd2b0,.85);sun.position.set(40,60,15);scene.add(sun);
    flashL=new T.PointLight(0xffc070,0,14);scene.add(flashL);
    const floorT=tex(256,256,(c,w,h)=>{c.fillStyle='#231a1c';c.fillRect(0,0,w,h);speckle(c,w,h,3000,.08);c.strokeStyle='#120c0e';c.lineWidth=4;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke()}},N*2);
    const floor=new T.Mesh(new T.PlaneGeometry(N*CS,N*CS),new T.MeshLambertMaterial({map:floorT}));floor.rotation.x=-Math.PI/2;floor.position.set(N*CS/2,0,N*CS/2);scene.add(floor);
    const wallT=tex(256,256,(c,w,h)=>{c.fillStyle='#3a3034';c.fillRect(0,0,w,h);speckle(c,w,h,4000,.1);c.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=64)c.fillRect(0,y,w,3);for(let x=0;x<w;x+=128)c.fillRect(x,0,3,h);
      c.fillStyle='#8e0f1d';c.fillRect(0,h*.78,w,h*.1);c.fillStyle='#e11d2e';c.fillRect(0,h*.78,w,4);c.fillStyle='#1a1416';c.fillRect(0,h*.92,w,h*.08)});
    const walls=cellsOf('#'),wm=new T.InstancedMesh(new T.BoxGeometry(CS,WH,CS),new T.MeshLambertMaterial({map:wallT}),walls.length),m4=new T.Matrix4();
    walls.forEach(([i,j],k)=>{const p=centerOf(i,j);m4.makeTranslation(p.x,WH/2,p.z);wm.setMatrixAt(k,m4)});scene.add(wm);
    const crateT=tex(128,128,(c,w,h)=>{c.fillStyle='#5a4128';c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=16)c.fillRect(0,y,w,2);c.strokeStyle='#3a2816';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);c.lineWidth=10;c.beginPath();c.moveTo(10,10);c.lineTo(w-10,h-10);c.stroke();speckle(c,w,h,600,.15)});
    const crateM=new T.MeshLambertMaterial({map:crateT}),crateG=new T.BoxGeometry(2.6,1.3,2.6);
    crates=cellsOf('c').map(([i,j])=>{const p=centerOf(i,j),m=new T.Mesh(crateG,crateM);m.position.set(p.x,.65,p.z);m.rotation.y=(i*7+j*3)%4*.15;scene.add(m);return{x0:p.x-1.3,x1:p.x+1.3,z0:p.z-1.3,z1:p.z+1.3,h:1.3}});
    // lamps on walls for atmosphere
    walls.forEach(([i,j],k)=>{if(k%9)return;const p=centerOf(i,j);for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){if(cellAt(p.x+dx*CS,p.z+dz*CS)=='#')continue;const l=new T.Mesh(new T.BoxGeometry(.5,.15,.5),new T.MeshBasicMaterial({color:0xff4757}));l.position.set(p.x+dx*(CS/2+.02),WH-.4,p.z+dz*(CS/2+.02));scene.add(l);break}});
    // capture zones
    zones=['A','B','C'].map(L=>{const cs=cellsOf(L),x=cs.reduce((s,c)=>s+c[0],0)/cs.length*CS+CS/2,z=cs.reduce((s,c)=>s+c[1],0)/cs.length*CS+CS/2,r=5.2;
      const ring=new T.Mesh(new T.RingGeometry(r-.25,r,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.03,z);scene.add(ring);
      const disc=new T.Mesh(new T.CircleGeometry(r-.25,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.12,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.set(x,.02,z);scene.add(disc);
      const beam=new T.Mesh(new T.CylinderGeometry(r,r,7,40,1,true),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide}));beam.position.set(x,3.5,z);scene.add(beam);
      const lt=tex(128,128,(c,w,h)=>{c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(64,64,58,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=6;c.stroke();c.fillStyle='#fff';c.font='76px "Russo One",Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(L,64,70)});
      const sp=new T.Sprite(new T.SpriteMaterial({map:lt,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.2,2.2,1);sp.position.set(x,4.8,z);scene.add(sp);
      return{L,x,z,r,prog:0,owner:0,ring,disc,beam,sp}});
    // first-person gun models in their own scene so they never poke through walls
    vmScene=new T.Scene();vmCam=new T.PerspectiveCamera(60,16/9,.01,10);vmScene.add(new T.HemisphereLight(0xffffff,0x553333,1.1));const vd=new T.DirectionalLight(0xffffff,.9);vd.position.set(1,2,1);vmScene.add(vd);
    vmFlash=new T.PointLight(0xffc070,0,3);vmFlash.position.set(.2,-.1,-1);vmScene.add(vmFlash);
    buildGuns();
    ro=new ResizeObserver(()=>{const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=vmCam.aspect=w/h;cam.updateProjectionMatrix();vmCam.updateProjectionMatrix()});ro.observe(wrap);
    ready=true;hud.querySelector('.zs-load').hidden=true};

  const buildGuns=()=>{
    const metal=new T.MeshPhongMaterial({color:0x2a2a2e,shininess:80,specular:0x666666}),poly=new T.MeshPhongMaterial({color:0x151517,shininess:20}),
      wood=new T.MeshPhongMaterial({color:0x6b3e1f,shininess:30}),red=new T.MeshPhongMaterial({color:0xe11d2e,shininess:60}),glass=new T.MeshPhongMaterial({color:0x66aaff,shininess:120,emissive:0x112244});
    const flashT=tex(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,220,1)');g.addColorStop(.3,'rgba(255,200,80,.9)');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?10:31;c.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}c.fill()});
    const mk=(parts,muzzleZ,pos)=>{const g=new T.Group();for(const [geo,mat,x,y,z,rx] of parts){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;g.add(m)}
      const f=new T.Sprite(new T.SpriteMaterial({map:flashT,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));f.position.set(0,0,muzzleZ);f.scale.set(.25,.25,1);f.visible=false;g.add(f);g.userData={flash:f,base:pos};g.visible=false;vmScene.add(g);return g};
    const B=(w,h,d)=>new T.BoxGeometry(w,h,d),C=(r,l,s=12)=>{const g=new T.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g};
    vm.pistol=mk([[B(.05,.065,.3),metal,0,.03,0],[B(.048,.05,.24),poly,0,-.01,.02],[B(.046,.16,.075),poly,0,-.1,.1,-.25],[B(.01,.03,.05),poly,0,-.05,.02],[C(.012,.05),metal,0,.035,-.17],[B(.012,.015,.012),red,0,.07,.12],[B(.012,.015,.012),metal,0,.07,-.13]],-.2,[.2,-.2,-.48]);
    vm.smg=mk([[B(.07,.09,.4),poly,0,0,0],[B(.072,.02,.3),metal,0,.055,-.02],[C(.016,.16),metal,0,.01,-.28],[C(.03,.18),poly,0,.01,-.42],[B(.04,.2,.06),metal,0,-.13,-.08,.12],[B(.045,.13,.06),poly,0,-.1,.12,-.3],[B(.02,.06,.26),metal,0,.0,.3],[B(.04,.08,.03),poly,0,-.01,.44],[B(.02,.03,.03),red,0,.08,.05]],-.52,[.22,-.2,-.55]);
    vm.rifle=mk([[B(.07,.1,.48),metal,0,0,0],[B(.075,.085,.3),wood,0,-.005,-.36],[C(.014,.34),metal,0,.01,-.62],[B(.012,.05,.012),metal,0,.06,-.72],[B(.05,.21,.08),metal,0,-.15,-.06,.3],[B(.05,.12,.08),metal,0,-.27,-.12,.6],[B(.045,.14,.06),wood,0,-.11,.17,-.3],[B(.06,.11,.32),wood,0,-.03,.4],[B(.025,.04,.08),poly,0,.075,.05],[B(.03,.03,.02),red,0,.075,-.1]],-.8,[.22,-.22,-.58]);
    vm.shotgun=mk([[B(.07,.09,.3),metal,0,0,0],[C(.026,.72),metal,0,.03,-.5],[C(.02,.6),metal,0,-.03,-.44],[B(.07,.07,.2),wood,0,-.03,-.42],[B(.05,.14,.07),wood,0,-.1,.14,-.3],[B(.065,.12,.36),wood,0,-.04,.36],[B(.02,.02,.02),red,0,.07,-.84]],-.88,[.22,-.22,-.55]);
    vm.sniper=mk([[B(.07,.09,.5),poly,0,0,0],[C(.017,.8),metal,0,.01,-.62],[C(.04,.38),metal,0,.12,-.02],[C(.046,.04),glass,0,.12,-.22],[C(.046,.04),glass,0,.12,.18],[B(.02,.05,.02),metal,0,.07,-.06],[B(.03,.03,.06),metal,.05,.03,.1],[B(.045,.14,.06),poly,0,-.11,.16,-.3],[B(.06,.13,.36),poly,0,-.03,.42],[B(.04,.1,.07),metal,0,-.1,-.05],[B(.08,.02,.4),red,0,.05,-.02]],-1.04,[.22,-.22,-.6]);
  };

  // ---------- HUD and menus (plain HTML over the 3D view) ----------
  const css=`.zs{position:relative;width:min(100%,calc((100vh - 230px)*16/9));aspect-ratio:16/9;background:#000;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;font-family:Outfit,system-ui,sans-serif;color:#fff;cursor:crosshair}
  .screen:fullscreen .zs{width:min(100vw,calc(100vh*16/9))}
  .zs canvas.zs-gl{width:100%;height:100%;max-height:none;display:block}
  .zs-hud{position:absolute;inset:0;pointer-events:none}
  .zs-ch{position:absolute;left:50%;top:50%;width:0;height:0}.zs-ch i{position:absolute;background:#fff;box-shadow:0 0 2px #000}
  .zs-hit{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px;opacity:0;transition:opacity .12s}.zs-hit:before,.zs-hit:after{content:'';position:absolute;left:10px;top:-2px;width:2px;height:26px;background:#fff;transform:rotate(45deg)}.zs-hit:after{transform:rotate(-45deg)}
  .zs-b{position:absolute;background:rgba(8,3,4,.6);border-radius:10px;padding:6px 12px;font-size:clamp(11px,1.6vw,15px)}
  .zs-big{font:clamp(16px,2.6vw,28px)/1 "Russo One",sans-serif}
  .zs-bar{height:6px;background:rgba(255,255,255,.15);border-radius:3px;margin-top:4px;overflow:hidden}.zs-bar i{display:block;height:100%;background:#2ad48a;border-radius:3px}
  .zs-zones{left:50%;top:8px;transform:translateX(-50%);display:flex;gap:8px;padding:6px 10px}
  .zs-z{width:clamp(26px,4vw,40px);height:clamp(26px,4vw,40px);border-radius:50%;display:grid;place-items:center;font:clamp(12px,1.8vw,18px) "Russo One",sans-serif;background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.15) 0);position:relative}
  .zs-z b{position:absolute;inset:4px;border-radius:50%;background:#140608;display:grid;place-items:center;font-weight:400}
  .zs-feed{left:8px;top:clamp(56px,16%,80px);font-size:12px;display:grid;gap:3px;background:none;padding:0;justify-items:start}.zs-feed div{background:rgba(8,3,4,.6);padding:2px 8px;border-radius:6px}
  .zs-msg{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:clamp(16px,2.6vw,26px) "Russo One",sans-serif;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .3s;white-space:nowrap}
  .zs-vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 50%,rgba(225,0,20,.75));opacity:0;transition:opacity .15s}
  .zs-scope{position:absolute;inset:0;display:none;background:radial-gradient(circle at center,transparent 0 31%,#000 31.4%)}.zs-scope:before,.zs-scope:after{content:'';position:absolute;background:#000}.zs-scope:before{left:0;right:0;top:50%;height:1px}.zs-scope:after{top:0;bottom:0;left:50%;width:1px}
  .zs-map{position:absolute;right:8px;top:8px;width:clamp(80px,15%,140px);aspect-ratio:1;border-radius:10px;border:1px solid #3a1418;background:rgba(8,3,4,.6)}
  .zs-menu{position:absolute;inset:0;background:rgba(8,3,4,.82);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:default;padding:12px}
  .zs-menu[hidden]{display:none}
  .zs-panel{background:#160a0d;border:1px solid #4a1520;border-radius:16px;padding:clamp(10px,2vw,20px);width:min(760px,100%);max-height:100%;overflow:auto}
  .zs-panel h3{margin:0 0 4px;font:clamp(20px,3vw,30px) "Russo One",sans-serif}
  .zs-panel p{margin:0 0 10px;color:#bfa5aa;font-size:14px}
  .zs-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}
  .zs-item{display:grid;gap:2px;text-align:left;background:#1f0d12;border:1px solid #3a1418;border-radius:12px;padding:7px 9px;color:#fff;cursor:pointer;font:inherit;min-height:44px}
  .zs-item:hover:not(:disabled){border-color:#e11d2e;background:#2a0f16}.zs-item:disabled{opacity:.45;cursor:not-allowed}
  .zs-item b{font:15px "Russo One",sans-serif}.zs-item span{font-size:12px;color:#bfa5aa}.zs-item em{font-style:normal;color:#ffc857;font-weight:600}
  .zs-item svg{width:100%;height:24px}
  .zs-stat{display:flex;align-items:center;gap:6px;font-size:11px;color:#bfa5aa}.zs-stat i{flex:1;height:4px;background:#3a1418;border-radius:2px;overflow:hidden}.zs-stat i:after{content:'';display:block;height:100%;width:var(--w);background:#e11d2e}
  .zs-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
  .zs-btn{min-height:44px;padding:0 18px;border-radius:999px;border:0;background:#e11d2e;color:#fff;font:600 15px Outfit,sans-serif;cursor:pointer}.zs-btn.alt{background:#2a0f16;border:1px solid #4a1520}
  .zs-keys{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:13px;color:#bfa5aa;margin-top:8px}.zs-keys b{color:#fff;font-weight:600}
  .zs-load[hidden]{display:none}.zs-load{position:absolute;inset:0;display:grid;place-items:center;font:18px "Russo One",sans-serif;background:#0b0507}
  .zs-t{position:absolute;pointer-events:auto;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);display:grid;place-items:center;font:600 12px Outfit,sans-serif;color:#fff;touch-action:none}
  .zs-t.fire{width:18%;aspect-ratio:1;right:4%;bottom:10%;background:rgba(225,29,46,.45);font-size:14px}
  .zs-t.sm{width:9%;aspect-ratio:1}
  .zs-joy{position:absolute;left:3%;bottom:6%;width:24%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);pointer-events:auto;touch-action:none}
  .zs-joy i{position:absolute;left:50%;top:50%;width:40%;aspect-ratio:1;margin:-20%;border-radius:50%;background:rgba(255,255,255,.35)}
  .zs-look{position:absolute;left:35%;right:0;top:0;bottom:0;pointer-events:auto;touch-action:none}
  .zs.touch{width:min(100%,calc(100svh*16/9))}.screen:fullscreen .zs.touch{width:min(100vw,calc(100vh*16/9))}
  .zs.touch .zs-hpbox{left:29%!important;min-width:0!important}.zs.touch .zs-ammobox{right:auto!important;left:50%}.zs.touch .zs-feed{top:auto;bottom:34%;left:3%}`;
  const icon=id=>({pistol:'<rect x="30" y="8" width="44" height="9" rx="2"/><rect x="32" y="15" width="12" height="18" rx="3" transform="rotate(12 38 24)"/>',
    smg:'<rect x="18" y="8" width="56" height="12" rx="2"/><rect x="74" y="11" width="18" height="5"/><rect x="38" y="20" width="8" height="14"/><rect x="56" y="18" width="7" height="12" transform="rotate(15 60 24)"/><rect x="2" y="10" width="16" height="4"/>',
    shotgun:'<rect x="6" y="12" width="26" height="10" rx="3"/><rect x="30" y="9" width="64" height="5"/><rect x="40" y="15" width="22" height="6" rx="2"/><rect x="30" y="14" width="8" height="14" transform="rotate(15 34 20)"/>',
    rifle:'<rect x="4" y="12" width="24" height="10" rx="3"/><rect x="26" y="9" width="40" height="12"/><rect x="64" y="12" width="30" height="4"/><rect x="44" y="20" width="9" height="16" transform="rotate(14 48 28)"/><rect x="32" y="20" width="7" height="10" transform="rotate(15 35 25)"/>',
    sniper:'<rect x="2" y="13" width="26" height="9" rx="3"/><rect x="26" y="12" width="34" height="9"/><rect x="58" y="14" width="38" height="3"/><rect x="34" y="4" width="22" height="6" rx="3"/><rect x="32" y="20" width="7" height="12" transform="rotate(15 35 26)"/>',
    armor:'<path d="M38 4 L62 4 L70 10 L70 34 L50 38 L30 34 L30 10Z"/>',med:'<rect x="34" y="6" width="32" height="28" rx="5"/><rect x="47" y="11" width="6" height="18" fill="#160a0d"/><rect x="41" y="17" width="18" height="6" fill="#160a0d"/>'})[id];
  const makeHud=()=>{
    if(!document.getElementById('zs-css')){const st=document.createElement('style');st.id='zs-css';st.textContent=css;document.head.appendChild(st)}
    wrap=document.createElement('div');wrap.className='zs';glc=document.createElement('canvas');glc.className='zs-gl';wrap.appendChild(glc);
    hud=document.createElement('div');hud.className='zs-hud';
    hud.innerHTML=`<div class="zs-ch"><i style="left:-1px;width:2px;height:8px"></i><i style="left:-1px;width:2px;height:8px"></i><i style="top:-1px;height:2px;width:8px"></i><i style="top:-1px;height:2px;width:8px"></i></div>
      <div class="zs-hit"></div><div class="zs-scope"></div><div class="zs-vig"></div><div class="zs-msg"></div>
      <div class="zs-b zs-zones"></div><canvas class="zs-map" width="168" height="168"></canvas><div class="zs-b zs-feed"></div>
      <div class="zs-b" style="left:8px;top:8px"><span class="zs-big zs-money" style="color:#6cff9a">$1500</span><div style="font-size:11px;color:#bfa5aa">Press B to buy</div></div>
      <div class="zs-b zs-hpbox" style="left:8px;bottom:8px;min-width:22%"><span class="zs-big zs-hp">100</span> <span style="color:#bfa5aa">health</span> <span class="zs-arm" style="color:#78dcff"></span><div class="zs-bar"><i class="zs-hpb" style="width:100%"></i></div></div>
      <div class="zs-b zs-ammobox" style="right:8px;bottom:8px;text-align:right"><div class="zs-gun" style="color:#bfa5aa;font-size:12px">Pistol</div><span class="zs-big zs-ammo">12 / 60</span><div class="zs-rl" style="color:#ffc857;font-size:12px"></div></div>
      <div class="zs-menu zs-pause" hidden><div class="zs-panel"><h3>Paused</h3><p>Capture zones A, B and C, take out enemy soldiers and buy better guns with the money you earn.</p>
        <div class="zs-keys"><b>W A S D</b><span>Move (Shift to walk slowly)</span><b>Mouse</b><span>Look around and aim</span><b>Left click</b><span>Shoot</span><b>Right click</b><span>Aim down the scope (Sniper)</span><b>R</b><span>Reload</span><b>1 / 2 / Q</b><span>Switch guns</span><b>Space</b><span>Jump</span><b>B</b><span>Buy menu</span><b>M</b><span>Sound on or off</span></div>
        <div class="zs-row"><button class="zs-btn zs-resume">Resume</button><button class="zs-btn alt zs-openbuy">Buy menu</button><button class="zs-btn alt zs-mute">${muted?'Sound off':'Sound on'}</button></div></div></div>
      <div class="zs-menu zs-buy" hidden><div class="zs-panel"><h3>Buy menu</h3><p>You have <b class="zs-cash" style="color:#6cff9a"></b>. Earn money by taking out enemies ($300) and capturing zones ($500).</p><div class="zs-items"></div>
        <div class="zs-row"><button class="zs-btn zs-close">Back to the fight</button></div></div></div>
      <div class="zs-load">Loading 3D…</div>`;
    wrap.appendChild(hud);
    hud.querySelector('.zs-resume').onclick=()=>{paused=false;hud.querySelector('.zs-pause').hidden=true;lock()};
    hud.querySelector('.zs-openbuy').onclick=()=>{hud.querySelector('.zs-pause').hidden=true;openBuy()};
    hud.querySelector('.zs-mute').onclick=()=>setMute(!muted);
    hud.querySelector('.zs-close').onclick=()=>closeBuy();
    touch=matchMedia('(pointer:coarse)').matches;
    if(touch){wrap.classList.add('touch');hud.querySelector('.zs-money').nextElementSibling.textContent='Tap BUY to shop';const t=document.createElement('div');t.innerHTML=`<div class="zs-look"></div><div class="zs-joy"><i></i></div>
        <div class="zs-t fire">FIRE</div><div class="zs-t sm" style="right:24%;bottom:8%" data-k="KeyR">R</div><div class="zs-t sm" style="right:24%;bottom:26%" data-k="KeyQ">SWAP</div>
        <div class="zs-t sm" style="right:5%;bottom:45%" data-k="SCOPE">AIM</div><div class="zs-t sm" style="left:3%;top:24%" data-k="KeyB">BUY</div><div class="zs-t sm" style="right:16%;bottom:45%" data-k="Space">JUMP</div>`;
      while(t.firstChild)hud.appendChild(t.firstChild);bindTouch()}
    bindMouse()};
  const setMsg=(m,col='#fff')=>{const e=hud.querySelector('.zs-msg');e.textContent=m;e.style.color=col;e.style.opacity=1;msgT=2.2};
  const addFeed=m=>{feed.unshift({m,t:4});feed=feed.slice(0,5)};

  // ---------- buy menu ----------
  const statBar=(l,v)=>`<div class="zs-stat">${l}<i style="--w:${Math.round(v*100)}%"></i></div>`;
  const openBuy=()=>{buyOpen=true;unlock();const m=hud.querySelector('.zs-buy');m.hidden=false;renderBuy()};
  const closeBuy=()=>{buyOpen=false;hud.querySelector('.zs-buy').hidden=true;lock()};
  const renderBuy=()=>{hud.querySelector('.zs-cash').textContent='$'+me.money;
    const items=[...Object.entries(GUNS).filter(([id])=>id!='pistol').map(([id,g])=>{const own=me.primary==id;return`<button class="zs-item" data-id="${id}" ${me.money<g.price&&!own?'disabled':''}><svg viewBox="0 0 100 40" fill="#e9dfe1">${icon(id)}</svg><b>${g.name}</b>${statBar('Damage',Math.min(1,g.dmg*g.pellets/120))}${statBar('Fire rate',Math.min(1,.06/g.rate*1.2))}<span>${g.mag} rounds</span><em>${own?'Owned: buy ammo $200':'$'+g.price}</em></button>`}),
      ...Object.entries(GEAR).map(([id,g])=>`<button class="zs-item" data-id="${id}" ${me.money<g.price||(id=='armor'&&me.armor>=100)||(id=='med'&&me.hp>=100)?'disabled':''}><svg viewBox="0 0 100 40" fill="#78dcff">${icon(id)}</svg><b>${g.name}</b><span>${g.info}</span><em>$${g.price}</em></button>`)];
    const box=hud.querySelector('.zs-items');box.innerHTML=items.join('');
    box.querySelectorAll('.zs-item').forEach(b=>b.onclick=()=>buy(b.dataset.id))};
  const buy=id=>{if(GUNS[id]){const g=GUNS[id];if(me.primary==id){if(me.money<200)return;me.money-=200;me.ammo[id].res=g.res}else{if(me.money<g.price)return;me.money-=g.price;me.primary=id;me.ammo[id]={mag:g.mag,res:g.res};equip(id)}}
    else if(id=='armor'&&me.money>=650){me.money-=650;me.armor=100}else if(id=='med'&&me.money>=400){me.money-=400;me.hp=Math.min(100,me.hp+50)}
    aud?.beep(1200,.08,.15,'triangle');renderBuy()};

  // ---------- input ----------
  const lock=()=>{if(touch||noLock||!glc)return;try{const p=glc.requestPointerLock();if(p&&p.catch)p.catch(()=>{noLock=true})}catch(e){noLock=true}};
  const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock()};
  const onMove=e=>{if(!ready||paused||buyOpen||ended)return;if(document.pointerLockElement===glc||noLock){if(Math.abs(e.movementX)>220||Math.abs(e.movementY)>220)return;const s=scoped?.0007:.0022;me.yaw-=e.movementX*s;me.pitch=clamp(me.pitch-e.movementY*s,-1.45,1.45)}};
  const onLock=()=>{if(document.pointerLockElement!==glc&&ready&&!buyOpen&&!ended&&!touch&&!noLock&&me&&me.alive){paused=true;mouseDown=false;hud.querySelector('.zs-pause').hidden=false}if(document.pointerLockElement===glc){paused=false;hud.querySelector('.zs-pause').hidden=true}};
  const onLockErr=()=>{noLock=true;paused=false;hud&&(hud.querySelector('.zs-pause').hidden=true)};
  const bindMouse=()=>{
    glc.addEventListener('mousedown',e=>{if(!ready||ended)return;if(!document.pointerLockElement&&!touch&&!noLock){lock();return}if(e.button==0)mouseDown=true;if(e.button==2)setScope(true)});
    addEventListener('mouseup',onUp);glc.addEventListener('contextmenu',e=>e.preventDefault());
    document.addEventListener('mousemove',onMove);document.addEventListener('pointerlockchange',onLock);document.addEventListener('pointerlockerror',onLockErr)};
  const onUp=e=>{if(e.button==0)mouseDown=false;if(e.button==2)setScope(false)};
  const bindTouch=()=>{const J=hud.querySelector('.zs-joy'),Ji=J.querySelector('i'),Lk=hud.querySelector('.zs-look'),F=hud.querySelector('.fire');
    J.addEventListener('pointerdown',e=>{J.setPointerCapture(e.pointerId);const r=J.getBoundingClientRect();joy={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2,r:r.width/2,x:0,y:0};e.preventDefault()});
    J.addEventListener('pointermove',e=>{if(!joy||e.pointerId!=joy.id)return;let dx=(e.clientX-joy.cx)/joy.r,dy=(e.clientY-joy.cy)/joy.r;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;Ji.style.transform=`translate(${dx*80}%,${dy*80}%)`});
    const jEnd=()=>{joy=null;Ji.style.transform=''};J.addEventListener('pointerup',jEnd);J.addEventListener('pointercancel',jEnd);
    Lk.addEventListener('pointerdown',e=>{Lk.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}});
    Lk.addEventListener('pointermove',e=>{if(!look||e.pointerId!=look.id||!me)return;const s=scoped?.0016:.0055;me.yaw-=(e.clientX-look.x)*s;me.pitch=clamp(me.pitch-(e.clientY-look.y)*s,-1.45,1.45);look.x=e.clientX;look.y=e.clientY});
    const lEnd=()=>look=null;Lk.addEventListener('pointerup',lEnd);Lk.addEventListener('pointercancel',lEnd);
    F.addEventListener('pointerdown',e=>{F.setPointerCapture(e.pointerId);touchFire=true});const fEnd=()=>touchFire=false;F.addEventListener('pointerup',fEnd);F.addEventListener('pointercancel',fEnd);
    hud.querySelectorAll('.zs-t[data-k]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const k=b.dataset.k;if(k=='SCOPE')setScope(!scoped);else{press(k,true);setTimeout(()=>press(k,false),120)}}))};
  const setScope=on=>{scoped=!!on&&cur=='sniper'&&!me.reloadT;hud.querySelector('.zs-scope').style.display=scoped?'block':'none'};
  const press=(k,down)=>{keys[k]=down;if(!down||!ready||ended)return;
    if(k=='KeyB'){buyOpen?closeBuy():openBuy();return}
    if(buyOpen||paused)return;
    if(k=='KeyR')reload();
    if(k=='Digit1'&&me.primary)equip(me.primary);if(k=='Digit2')equip('pistol');
    if(k=='KeyQ'){if(me.primary)equip(cur=='pistol'?me.primary:'pistol')}
    if(k=='KeyM')setMute(!muted);
    if(k=='Space'&&me.y<=0)me.vy=5.2};

  // ---------- player ----------
  const equip=id=>{if(!vm[id])return;if(cur&&vm[cur])vm[cur].visible=false;cur=id;vm[id].visible=true;me.reloadT=0;me.swap=.35;setScope(false);me.fireCD=Math.max(me.fireCD,.25)};
  const reload=()=>{const g=GUNS[cur],a=me.ammo[cur];if(me.reloadT||a.mag>=g.mag||a.res<=0)return;me.reloadT=g.reload;setScope(false);aud?.beep(300,.06,.12)};
  const collide=(x,z)=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const cx=Math.floor(x/CS)+dx,cz=Math.floor(z/CS)+dz;if((MAP[cz]||'')[cx]!=='#')continue;
      const nx=clamp(x,cx*CS,cx*CS+CS),nz=clamp(z,cz*CS,cz*CS+CS),d=Math.hypot(x-nx,z-nz);if(d<PR){const ux=d?(x-nx)/d:1,uz=d?(z-nz)/d:0;x=nx+ux*PR;z=nz+uz*PR}}
    for(const b of crates){const nx=clamp(x,b.x0,b.x1),nz=clamp(z,b.z0,b.z1),d=Math.hypot(x-nx,z-nz);if(d<PR){const ux=d?(x-nx)/d:1,uz=d?(z-nz)/d:0;x=nx+ux*PR;z=nz+uz*PR}}return[x,z]};

  // ray helpers (ox,oy,oz origin; dx,dy,dz unit direction) -> distance or Infinity
  const rayWorld=(ox,oy,oz,dx,dy,dz,max)=>{let best=max;if(dy<0)best=Math.min(best,-oy/dy);
    let i=Math.floor(ox/CS),j=Math.floor(oz/CS);const sx=Math.sign(dx),sz=Math.sign(dz),tdx=dx?Math.abs(CS/dx):1e9,tdz=dz?Math.abs(CS/dz):1e9;
    let tx=dx?((sx>0?(i+1)*CS:i*CS)-ox)/dx:1e9,tz=dz?((sz>0?(j+1)*CS:j*CS)-oz)/dz:1e9,t=0;
    for(let k=0;k<80&&t<best;k++){if(tx<tz){t=tx;tx+=tdx;i+=sx}else{t=tz;tz+=tdz;j+=sz}if((MAP[j]||'')[i]==='#'||(MAP[j]||'')[i]===undefined){const y=oy+dy*t;if(y>=0&&y<=WH){best=Math.min(best,t)}break}}
    for(const b of crates){const r=rayBox(ox,oy,oz,dx,dy,dz,b);if(r<best)best=r}return best};
  const rayBox=(ox,oy,oz,dx,dy,dz,b)=>{let t0=0,t1=1e9;for(const [o,d,lo,hi] of[[ox,dx,b.x0,b.x1],[oy,dy,0,b.h],[oz,dz,b.z0,b.z1]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi)return 1e9;continue}let a=(lo-o)/d,c=(hi-o)/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return 1e9}return t0};
  const rayCyl=(ox,oy,oz,dx,dy,dz,cx,cz,r,y0,y1)=>{const fx=ox-cx,fz=oz-cz,a=dx*dx+dz*dz,b=2*(fx*dx+fz*dz),c=fx*fx+fz*fz-r*r,disc=b*b-4*a*c;if(disc<0||a<1e-9)return 1e9;const t=(-b-Math.sqrt(disc))/(2*a);if(t<0)return 1e9;const y=oy+dy*t;return y>=y0&&y<=y1?t:1e9};
  const raySph=(ox,oy,oz,dx,dy,dz,cx,cy,cz,r)=>{const fx=ox-cx,fy=oy-cy,fz=oz-cz,b=fx*dx+fy*dy+fz*dz,c=fx*fx+fy*fy+fz*fz-r*r,disc=b*b-c;if(disc<0)return 1e9;const t=-b-Math.sqrt(disc);return t>0?t:1e9};
  const los=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.3);for(let k=1;k<n;k++){const f=k/n;if(wallAt(ax+(bx-ax)*f,az+(bz-az)*f))return false}return true};

  const shoot=()=>{const g=GUNS[cur],a=me.ammo[cur];if(a.mag<=0){aud?.beep(200,.05,.1);me.fireCD=.25;if(a.res>0)reload();return}
    a.mag--;me.fireCD=g.rate;me.flash=.05;me.kick+=g.kick;aud?.bang(...g.snd);
    const moving=Math.hypot(me.vx,me.vz)>1,spread=(scoped?g.spread*.2:g.spread*(g.scope?6:1))*(1+me.heat)*(moving?1.6:1)*(me.y>0?2:1);me.heat=Math.min(2.5,me.heat+.35);
    const cp=Math.cos(me.pitch),f=[-Math.sin(me.yaw)*cp,Math.sin(me.pitch),-Math.cos(me.yaw)*cp],r=[Math.cos(me.yaw),0,-Math.sin(me.yaw)],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    const ox=me.x,oy=me.y+EYE,oz=me.z;let hitAny=false,killed=false;
    for(let p=0;p<g.pellets;p++){const a1=Math.random()*Math.PI*2,m=Math.sqrt(Math.random())*spread,sx=Math.cos(a1)*m,sy=Math.sin(a1)*m;let dx=f[0]+r[0]*sx+u[0]*sy,dy=f[1]+r[1]*sx+u[1]*sy,dz=f[2]+r[2]*sx+u[2]*sy;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
      let best=rayWorld(ox,oy,oz,dx,dy,dz,90),who=null,head=false;
      for(const e of enemies){if(e.dead)continue;const tb=rayCyl(ox,oy,oz,dx,dy,dz,e.x,e.z,.4,0,1.45),th=raySph(ox,oy,oz,dx,dy,dz,e.x,1.68,e.z,.24);if(th<best){best=th;who=e;head=true}if(tb<best){best=tb;who=e;head=false}}
      const hx=ox+dx*best,hy=oy+dy*best,hz=oz+dz*best;
      if(who){hitAny=true;const fall=Math.max(.35,1-best/(g.scope?400:60));who.hp-=g.dmg*(head?2.6:1)*fall;who.alertT=5;who.lastX=me.x;who.lastZ=me.z;spawnFx(hx,hy,hz,0xd0102a,6);if(who.hp<=0&&!who.dead){die(who,head);killed=true}}
      else if(best<90)spawnFx(hx,hy,hz,0xffd080,4);
      if(p==0)tracer(hx,hy,hz)}
    if(hitAny){const h=hud.querySelector('.zs-hit');h.style.opacity=1;h.style.filter=killed?'drop-shadow(0 0 4px red)':'';clearTimeout(h._t);h._t=setTimeout(()=>h.style.opacity=0,90);aud?.beep(killed?1600:1000,.05,.12,'triangle')}
    if(g.scope)setScope(false)};

  // ---------- enemies ----------
  const soldierParts=()=>{const uni=new T.MeshLambertMaterial({color:0x3a3a44}),vest=new T.MeshLambertMaterial({color:0x7e0c1e}),skin=new T.MeshLambertMaterial({color:0xb07850}),blk=new T.MeshLambertMaterial({color:0x151517}),glow=new T.MeshBasicMaterial({color:0xff2b3e});
    const g=new T.Group(),B=(w,h,d,m)=>new T.Mesh(new T.BoxGeometry(w,h,d),m);
    const legL=new T.Group(),legR=new T.Group();for(const [lg,x] of[[legL,-.14],[legR,.14]]){const l=B(.2,.75,.22,uni);l.position.y=-.38;const boot=B(.22,.14,.32,blk);boot.position.set(0,-.72,-.04);lg.add(l,boot);lg.position.set(x,.8,0);g.add(lg)}
    const torso=B(.56,.62,.32,uni);torso.position.y=1.12;const v=B(.6,.48,.36,vest);v.position.y=1.16;const belt=B(.58,.08,.34,blk);belt.position.y=.84;
    const head=B(.3,.3,.3,skin);head.position.y=1.66;const helm=B(.36,.16,.38,blk);helm.position.y=1.82;const visor=B(.32,.06,.02,glow);visor.position.set(0,1.7,-.16);
    const armL=new T.Group(),armR=new T.Group();for(const [ag,x] of[[armL,-.36],[armR,.36]]){const a=B(.16,.6,.18,uni);a.position.y=-.28;const hnd=B(.14,.14,.14,skin);hnd.position.y=-.62;ag.add(a,hnd);ag.position.set(x,1.38,0);g.add(ag)}
    const gun=new T.Group();const gb=B(.08,.12,.7,blk);gb.position.z=-.2;const gm=B(.06,.18,.1,blk);gm.position.set(0,-.12,-.15);gun.add(gb,gm);gun.position.set(.18,1.15,-.35);
    const fl=new T.Mesh(new T.SphereGeometry(.12,8,6),new T.MeshBasicMaterial({color:0xffc060}));fl.position.set(.18,1.17,-.95);fl.visible=false;
    g.add(torso,v,belt,head,helm,visor,gun,fl);g.userData={legL,legR,armL,armR,fl};return g};
  const spawnEnemy=()=>{const spots=cellsOf('E').map(([i,j])=>centerOf(i,j)).concat(cellsOf('.').filter((_,k)=>k%7==0).map(([i,j])=>centerOf(i,j)));
    const ok=spots.filter(p=>Math.hypot(p.x-me.x,p.z-me.z)>16&&!los(p.x,p.z,me.x,me.z));if(!ok.length)return;const p=ok[rnd(ok.length)];
    const g=soldierParts();g.position.set(p.x,0,p.z);scene.add(g);
    enemies.push({g,x:p.x,z:p.z,yaw:0,hp:100,path:[],pathT:0,shootCD:1+Math.random(),alertT:0,seeT:0,sees:false,walk:Math.random()*6,dead:false,deadT:0,flashT:0,goal:null})};
  const bfs=(sx,sz,tx,tz)=>{const si=Math.floor(sx/CS),sj=Math.floor(sz/CS),ti=Math.floor(tx/CS),tj=Math.floor(tz/CS);if(si==ti&&sj==tj)return[];
    const prev=new Map(),q=[[si,sj]],key=(i,j)=>j*N+i;prev.set(key(si,sj),null);
    while(q.length){const [i,j]=q.shift();if(i==ti&&j==tj)break;for(const [di,dj] of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+di,nj=j+dj,c=(MAP[nj]||'')[ni];if(!c||c=='#'||c=='c'||prev.has(key(ni,nj)))continue;prev.set(key(ni,nj),[i,j]);q.push([ni,nj])}}
    if(!prev.has(key(ti,tj)))return[];const path=[];let cur2=[ti,tj];while(cur2&&!(cur2[0]==si&&cur2[1]==sj)){path.unshift(centerOf(cur2[0],cur2[1]));cur2=prev.get(key(cur2[0],cur2[1]))}return path};
  const die=(e,head)=>{e.dead=true;e.deadT=0;me.kills++;me.money+=300;api.add(head?15:10);addFeed((head?'Headshot! ':'')+'Enemy down  +$300');aud?.beep(500,.15,.12,'sawtooth')};
  const enemyAI=(e,dt)=>{
    if(e.dead){e.deadT+=dt;e.g.rotation.x=-Math.min(1,e.deadT*3)*Math.PI/2;e.g.position.y=Math.min(1,e.deadT*3)*.25;if(e.deadT>3){scene.remove(e.g);e.g.traverse(o=>{o.geometry?.dispose()});e.gone=true}return}
    e.seeT-=dt;const dpl=Math.hypot(me.x-e.x,me.z-e.z);
    if(e.seeT<=0){e.seeT=.15;e.sees=dpl<34&&los(e.x,e.z,me.x,me.z);if(e.sees){e.alertT=5;e.lastX=me.x;e.lastZ=me.z}}
    e.alertT-=dt;let tx=null,tz=null,speed=3.2;
    if(e.sees){const want=Math.atan2(-(me.x-e.x),-(me.z-e.z));let d=want-e.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));e.yaw+=clamp(d,-dt*5,dt*5);
      if(dpl>11){tx=me.x;tz=me.z}else if(dpl<5){tx=e.x-(me.x-e.x);tz=e.z-(me.z-e.z);speed=2}
      e.shootCD-=dt;if(e.shootCD<=0&&Math.abs(d)<.35){e.shootCD=.5+Math.random()*.6;e.flashT=.06;
        const lvl=Math.min(1,me.kills/25),moving=Math.hypot(me.vx,me.vz)>1,chance=clamp((.62+lvl*.18-dpl*.016)*(moving?.7:1),.12,.85);
        const ex=e.x,ez=e.z,ddx=me.x-ex,ddz=me.z-ez,dd=Math.hypot(ddx,ddz),dy=(me.y+1.1-1.5)/dd,blocked=crates.some(b=>rayBox(ex,1.5,ez,ddx/dd,dy,ddz/dd,b)<dd);
        const vol=clamp(1-dpl/40,.08,.5);aud?.bang(800,.08,vol*.6);
        if(!blocked&&Math.random()<chance)hurt(8+Math.random()*7,e)}}
    else if(e.alertT>0){tx=e.lastX;tz=e.lastZ}
    else{if(!e.goal||Math.hypot(e.goal.x-e.x,e.goal.z-e.z)<2){const pref=zones.filter(z=>z.owner!=2);const z=(pref.length?pref:zones)[rnd(pref.length||3)];e.goal={x:z.x+(Math.random()-.5)*5,z:z.z+(Math.random()-.5)*5}}tx=e.goal.x;tz=e.goal.z;speed=2.6}
    let moving=false;
    if(tx!=null){e.pathT-=dt;if(e.pathT<=0||!e.path.length){e.pathT=.7;e.path=bfs(e.x,e.z,tx,tz);if(!e.path.length&&Math.hypot(tx-e.x,tz-e.z)>.5)e.path=[{x:tx,z:tz}]}
      const nx=e.path[0];if(nx){const dx=nx.x-e.x,dz=nx.z-e.z,l=Math.hypot(dx,dz);if(l<.4)e.path.shift();else{const st=Math.min(l,speed*dt);let x=e.x+dx/l*st,z=e.z+dz/l*st;[x,z]=collide(x,z);e.x=x;e.z=z;moving=true;
        if(!e.sees){const want=Math.atan2(-dx,-dz);let d=want-e.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));e.yaw+=clamp(d,-dt*6,dt*6)}}}}
    for(const o of enemies)if(o!==e&&!o.dead){const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);if(d<.9&&d>0){e.x+=dx/d*(.9-d)*.5;e.z+=dz/d*(.9-d)*.5}}
    e.walk+=moving?dt*9:0;const ud=e.g.userData,sw=moving?Math.sin(e.walk)*.6:0;ud.legL.rotation.x=sw;ud.legR.rotation.x=-sw;
    ud.armL.rotation.x=e.sees?-1.3:-sw*.6;ud.armR.rotation.x=e.sees?-1.4:sw*.6;ud.fl.visible=e.flashT>0;e.flashT-=dt;
    e.g.position.set(e.x,0,e.z);e.g.rotation.y=e.yaw};
  const hurt=(d,e)=>{if(!me.alive||ended)return;if(me.armor>0){const a=Math.min(me.armor,d*.5);me.armor-=a;d-=a}me.hp=Math.max(0,me.hp-d);me.hurtT=.35;
    if(e){me.hitDir=Math.atan2(e.x-me.x,e.z-me.z)}
    if(me.hp<=0){me.alive=false;aud?.beep(120,.6,.3,'sawtooth');setTimeout(()=>{if(!ended)api.end('Eliminated')},700)}};

  // ---------- effects ----------
  let sparkM;
  const spawnFx=(x,y,z,col,n)=>{for(let i=0;i<n;i++){const m=new T.Mesh(new T.BoxGeometry(.06,.06,.06),new T.MeshBasicMaterial({color:col,transparent:true}));m.position.set(x,y,z);scene.add(m);fx.push({m,vx:(Math.random()-.5)*4,vy:Math.random()*3,vz:(Math.random()-.5)*4,t:.4})}};
  const tracer=(x,y,z)=>{const s=new T.Vector3(),e=new T.Vector3(x,y,z);const d=new T.Vector3(.18,-.16,-.6).applyEuler(new T.Euler(me.pitch,me.yaw,0,'YXZ'));s.set(me.x+d.x,me.y+EYE+d.y,me.z+d.z);
    const g=new T.BufferGeometry().setFromPoints([s,e]),l=new T.Line(g,new T.LineBasicMaterial({color:0xffe0a0,transparent:true,opacity:.7}));scene.add(l);fx.push({m:l,t:.05,line:1})};

  // ---------- game flow ----------
  const startGame=()=>{
    for(const e of enemies)scene.remove(e.g);enemies=[];for(const f of fx)scene.remove(f.m);fx=[];
    const s=cellsOf('S')[0],p=centerOf(s[0],s[1]);
    me={x:p.x,z:p.z,y:0,vy:0,vx:0,vz:0,yaw:-Math.PI*.75,pitch:0,hp:100,armor:0,money:1500,kills:0,primary:null,ammo:{pistol:{mag:12,res:60}},reloadT:0,fireCD:0,kick:0,heat:0,flash:0,bob:0,swap:0,hurtT:0,alive:true};
    for(const z of zones){z.prog=0;z.owner=0}
    for(const k in vm)vm[k].visible=false;cur=null;equip('pistol');
    spawnT=1;holdT=0;feed=[];ended=false;paused=false;buyOpen=false;scoped=false;keys={};mouseDown=false;
    hud.querySelector('.zs-buy').hidden=true;hud.querySelector('.zs-pause').hidden=true;hud.querySelector('.zs-scope').style.display='none';
    for(let i=0;i<3;i++)spawnEnemy();
    aud?.stop();aud=makeAudio();
    setMsg(touch?'Capture A, B and C!':'Capture A, B and C!  Press B to buy','#ffc857');
    if(touch){const sc=wrap.parentElement;try{if(!document.fullscreenElement&&sc.requestFullscreen)sc.requestFullscreen().catch(()=>{})}catch(e){}wrap.scrollIntoView({block:'center'})}
    lock()};

  const updateHud=()=>{const g=GUNS[cur],a=me.ammo[cur];
    hud.querySelector('.zs-money').textContent='$'+me.money;hud.querySelector('.zs-hp').textContent=Math.ceil(me.hp);
    const hb=hud.querySelector('.zs-hpb');hb.style.width=me.hp+'%';hb.style.background=me.hp>50?'#2ad48a':me.hp>25?'#ffc857':'#ff4757';
    hud.querySelector('.zs-arm').textContent=me.armor>0?'+ '+Math.ceil(me.armor)+' armor':'';
    hud.querySelector('.zs-gun').textContent=g.name;hud.querySelector('.zs-ammo').textContent=a.mag+' / '+a.res;hud.querySelector('.zs-rl').textContent=me.reloadT?'Reloading…':a.mag==0?'Press R to reload':'';
    hud.querySelector('.zs-zones').innerHTML=zones.map(z=>`<div class="zs-z" style="--p:${Math.abs(z.prog)};--c:${z.prog>=0?'#3ad1ff':'#ff2b3e'}"><b style="color:${z.owner==1?'#3ad1ff':z.owner==2?'#ff2b3e':'#fff'}">${z.L}</b></div>`).join('')+`<div style="align-self:center;margin-left:6px;font-size:13px">Kills <b>${me.kills}</b></div>`;
    hud.querySelector('.zs-feed').innerHTML=feed.map(f=>`<div style="opacity:${Math.min(1,f.t)}">${f.m}</div>`).join('');
    hud.querySelector('.zs-vig').style.opacity=me.hurtT>0?Math.min(1,me.hurtT*2.5):me.hp<30?.35:0;
    const gap=4+me.heat*7+(Math.hypot(me.vx,me.vz)>1?6:0),ch=hud.querySelector('.zs-ch').children;ch[0].style.top=(-gap-8)+'px';ch[1].style.top=gap+'px';ch[2].style.left=(-gap-8)+'px';ch[3].style.left=gap+'px';
    hud.querySelector('.zs-ch').style.display=scoped?'none':'';
    if(msgT<=0)hud.querySelector('.zs-msg').style.opacity=0};
  let mapBg;
  const drawMap=()=>{const c=hud.querySelector('.zs-map').getContext('2d'),S=168/N;
    if(!mapBg){mapBg=document.createElement('canvas');mapBg.width=mapBg.height=168;const m=mapBg.getContext('2d');MAP.forEach((row,j)=>[...row].forEach((ch,i)=>{m.fillStyle=ch=='#'?'#5a2a30':ch=='c'?'#5a4128':'#1a0d10';m.fillRect(i*S,j*S,S+.5,S+.5)}))}
    c.clearRect(0,0,168,168);c.drawImage(mapBg,0,0);
    for(const z of zones){c.fillStyle=z.owner==1?'rgba(58,209,255,.5)':z.owner==2?'rgba(255,43,62,.5)':'rgba(255,255,255,.25)';c.beginPath();c.arc(z.x/CS*S,z.z/CS*S,z.r/CS*S,0,7);c.fill();c.fillStyle='#fff';c.font='bold 12px Outfit';c.textAlign='center';c.fillText(z.L,z.x/CS*S,z.z/CS*S+4)}
    for(const e of enemies)if(!e.dead&&e.sees){c.fillStyle='#ff2b3e';c.beginPath();c.arc(e.x/CS*S,e.z/CS*S,3.5,0,7);c.fill()}
    c.save();c.translate(me.x/CS*S,me.z/CS*S);c.rotate(-me.yaw);c.fillStyle='#6cff9a';c.beginPath();c.moveTo(0,-6);c.lineTo(4.5,5);c.lineTo(-4.5,5);c.fill();c.restore()};

  return {w:640,h:360,
    mount(screen,cv){cv.style.display='none';makeHud();screen.insertBefore(wrap,cv);
      const go=()=>{T=window.THREE;build();if(pending){pending=false;startGame()}};
      if(window.THREE)go();else{let s=document.getElementById('three-js');if(!s){s=document.createElement('script');s.id='three-js';s.src='js/lib/three.min.js';document.head.appendChild(s)}s.addEventListener('load',go);s.addEventListener('error',()=>{hud.querySelector('.zs-load').textContent='Could not load the 3D engine. Check your connection and reload.'})}},
    reset(){if(fresh){fresh=false;return}if(ready)startGame();else pending=true},
    ended(){ended=true;unlock();mouseDown=false;buyOpen=false;hud.querySelector('.zs-buy').hidden=true;hud.querySelector('.zs-pause').hidden=true},
    destroy(){ended=true;unlock();aud?.stop();aud=null;ro?.disconnect();removeEventListener('mouseup',onUp);document.removeEventListener('mousemove',onMove);document.removeEventListener('pointerlockchange',onLock);document.removeEventListener('pointerlockerror',onLockErr);
      try{renderer?.dispose();renderer?.forceContextLoss()}catch(e){}},
    step(dt){if(!ready||!me||paused||buyOpen||ended)return;
      // movement
      const fw=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-(joy?joy.y:0),st=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(joy?joy.x:0);
      const l=Math.hypot(fw,st),sp=(keys.ShiftLeft||keys.ShiftRight?2.6:5.6)*(scoped?.5:1),mx=l>1?fw/l:fw,ms=l>1?st/l:st;
      const tvx=(-Math.sin(me.yaw)*mx+Math.cos(me.yaw)*ms)*sp,tvz=(-Math.cos(me.yaw)*mx-Math.sin(me.yaw)*ms)*sp,k=Math.min(1,dt*12);me.vx+=(tvx-me.vx)*k;me.vz+=(tvz-me.vz)*k;
      [me.x,me.z]=collide(me.x+me.vx*dt,me.z+me.vz*dt);me.vy-=14*dt;me.y=Math.max(0,me.y+me.vy*dt);if(me.y==0)me.vy=Math.max(0,me.vy);
      me.bob+=Math.hypot(me.vx,me.vz)*dt*1.6;
      // shooting
      me.fireCD-=dt;me.swap=Math.max(0,me.swap-dt);me.heat=Math.max(0,me.heat-dt*(GUNS[cur].auto?2.2:3.5));me.kick*=Math.pow(.0001,dt);me.flash-=dt;me.hurtT-=dt;
      if(me.reloadT){me.reloadT-=dt;if(me.reloadT<=0){me.reloadT=0;const g=GUNS[cur],a=me.ammo[cur],n=Math.min(g.mag-a.mag,a.res);a.mag+=n;a.res-=n;aud?.beep(600,.05,.12)}}
      const trig=mouseDown||touchFire;if(trig&&me.fireCD<=0&&!me.reloadT&&!me.swap&&me.alive){shoot();if(!GUNS[cur].auto){mouseDown=false;touchFire=false}}
      // enemies
      for(const e of enemies)enemyAI(e,dt);enemies=enemies.filter(e=>!e.gone);
      const alive=enemies.filter(e=>!e.dead).length,want=Math.min(8,3+Math.floor(me.kills/4));spawnT-=dt;if(alive<want&&spawnT<=0){spawnT=2.5;spawnEnemy()}
      // zones
      for(const z of zones){const pin=Math.hypot(me.x-z.x,me.z-z.z)<z.r,ein=enemies.filter(e=>!e.dead&&Math.hypot(e.x-z.x,e.z-z.z)<z.r).length;
        if(pin&&!ein){z.prog=Math.min(100,z.prog+28*dt);if(z.prog>=100&&z.owner!=1){z.owner=1;api.add(50);me.money+=500;setMsg('Zone '+z.L+' captured!  +$500','#3ad1ff');aud?.beep(880,.25,.15,'triangle')}}
        else if(ein&&!pin){z.prog=Math.max(-100,z.prog-18*ein*dt);if(z.prog<=-100&&z.owner!=2){z.owner=2;setMsg('Zone '+z.L+' was taken by the enemy','#ff4757')}}
        if(z.owner==1&&z.prog<0)z.owner=0;if(z.owner==2&&z.prog>0)z.owner=0}
      holdT+=dt;if(holdT>=1){holdT=0;const held=zones.filter(z=>z.owner==1).length;if(held){api.add(2*held);me.money+=25*held}}
      for(const f of feed)f.t-=dt;feed=feed.filter(f=>f.t>0);msgT-=dt},
    key(k,down){if(!ready)return;if(down&&keys[k])return;press(k,down)},
    draw(c,dt){if(!ready||!me)return;
      for(const f of fx){f.t-=dt;if(f.line){if(f.t<=0)scene.remove(f.m);continue}f.vy-=9*dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.material.opacity=Math.max(0,f.t*2.5);if(f.t<=0)scene.remove(f.m)}
      fx=fx.filter(f=>f.t>0);
      for(const z of zones){const col=z.owner==1?0x3ad1ff:z.owner==2?0xff2b3e:0xffffff;z.ring.material.color.setHex(col);z.disc.material.color.setHex(col);z.beam.material.color.setHex(col);z.beam.material.opacity=.05+Math.abs(Math.sin(performance.now()/600))*.05;z.sp.position.y=4.8+Math.sin(performance.now()/500+z.x)*.2}
      cam.position.set(me.x,me.y+EYE+Math.sin(me.bob*2)*.04,me.z);cam.rotation.set(me.pitch+me.kick*.6,me.yaw,0);
      const fov=scoped?18:72;if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*Math.min(1,dt*18);cam.updateProjectionMatrix()}
      flashL.intensity=me.flash>0?2.2:0;flashL.position.copy(cam.position);vmFlash.intensity=me.flash>0?3:0;
      const g=vm[cur];if(g){const b=g.userData.base,mv=Math.min(1,Math.hypot(me.vx,me.vz)/5),rl=me.reloadT?Math.sin(Math.min(1,(GUNS[cur].reload-me.reloadT)/GUNS[cur].reload)*Math.PI):0;
        g.position.set(b[0]+Math.sin(me.bob)*.012*mv,b[1]+Math.abs(Math.cos(me.bob))*.012*mv-rl*.18-me.swap*.6,b[2]+me.kick*.9);g.rotation.set(me.kick*1.6-rl*.9,0,rl*.4);g.visible=!scoped;g.userData.flash.visible=me.flash>0;g.userData.flash.material.rotation=Math.random()*6}
      renderer.clear();renderer.render(scene,cam);renderer.clearDepth();renderer.render(vmScene,vmCam);
      updateHud();drawMap()}
  };
}

CRIMZO.add({id:'shooter',name:'Zone Strike',cat:'Shooter',isNew:true,make:shooter,
  blurb:'A first-person shooter in a 3D maze. Capture zones A, B and C, take out enemy soldiers and buy better guns.',
  how:'Click the game to lock your mouse. WASD to move, mouse to aim, click to shoot, R to reload, 1/2/Q to switch guns, Space to jump. Press B to open the buy menu: SMG, shotgun, assault rifle, sniper, armor and medkits. Esc pauses. On phones, use the joystick and buttons.',score:'Score',
  art:()=>frame('shooter',
    `<rect y="120" width="320" height="80" fill="#231a1c"/><path d="M0 0 L90 40 L90 140 L0 200Z" fill="#3a3034"/><path d="M320 0 L230 40 L230 140 L320 200Z" fill="#3a3034"/>
     <path d="M0 160 L90 124 L90 132 L0 172Z M320 160 L230 124 L230 132 L320 172Z" fill="#8e0f1d"/><rect x="90" y="40" width="140" height="100" fill="#5a1420"/><rect x="130" y="40" width="60" height="100" fill="#2a2226"/>
     <ellipse cx="160" cy="138" rx="50" ry="8" fill="none" stroke="#3ad1ff" stroke-width="2"/><circle cx="160" cy="62" r="13" fill="rgba(0,0,0,.5)" stroke="#fff" stroke-width="2"/><text x="160" y="68" text-anchor="middle" font-family="Russo One,Impact,sans-serif" font-size="16" fill="#fff">A</text>
     <g transform="translate(178 96)"><rect x="-7" y="0" width="14" height="22" fill="#3a3a44"/><rect x="-8" y="2" width="16" height="12" fill="#7e0c1e"/><rect x="-5" y="-10" width="10" height="10" fill="#b07850"/><rect x="-6" y="-13" width="12" height="5" fill="#151517"/><rect x="-4" y="-7" width="8" height="2" fill="#ff2b3e"/><rect x="-6" y="22" width="5" height="16" fill="#3a3a44"/><rect x="1" y="22" width="5" height="16" fill="#3a3a44"/></g>
     <path d="M156 100 h8 M160 96 v8" stroke="#fff" stroke-width="1.5"/>
     <g transform="translate(205 200) rotate(-8)"><rect x="-10" y="-62" width="26" height="70" fill="#151517"/><rect x="-6" y="-100" width="12" height="44" fill="#2a2a2e"/><rect x="-3" y="-118" width="6" height="22" fill="#2a2a2e"/><rect x="-12" y="-40" width="30" height="14" fill="#6b3e1f"/><rect x="0" y="-70" width="16" height="10" fill="#e11d2e"/></g>
     <rect x="8" y="8" width="44" height="16" rx="4" fill="rgba(8,3,4,.6)"/><text x="30" y="20" text-anchor="middle" font-family="Outfit,sans-serif" font-size="10" fill="#6cff9a">$2700</text>`, '#2a0a10','#080304')
});
