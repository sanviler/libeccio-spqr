/* ==== AUDIO: tutto sintetizzato in tempo reale, nessun campione ==== */
let Audio_={ctx:null,mode:'off',step:0,next:0,noise:null,loops:{},
  init(){
    if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return;}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    let c;try{c=this.ctx=new AC();}catch(e){return;}
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){} /* iOS: suona anche con l'interruttore su silenzioso */
    c.resume&&c.resume().catch(()=>{});const comp=this.comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(c.destination);
    this.mus=c.createGain();this.sfx=c.createGain();this.mus.connect(comp);this.sfx.connect(comp);
    const len=c.sampleRate*2.6,ir=c.createBuffer(2,len,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8);}
    this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.32;this.rev.connect(rg);rg.connect(this.mus);
    this.srev=c.createConvolver();this.srev.buffer=ir;const sg=c.createGain();sg.gain.value=.22;this.srev.connect(sg);sg.connect(this.sfx);
    const nb=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    this.vol();this.next=c.currentTime+.1;setInterval(()=>this.sched(),60);
  },
  vol(){if(!this.ctx)return;this.mus.gain.setTargetAtTime(Opt.music*.55,this.ctx.currentTime,.05);this.sfx.gain.setTargetAtTime(Opt.sfx*.8,this.ctx.currentTime,.05);},
  music(m){if(this.mode!==m){this.mode=m;this.step=0;if(this.ctx)this.next=Math.max(this.next,this.ctx.currentTime+.08);}},
  /* --- mattoni sonori --- */
  tone(f,t,d,{type='sine',g=.2,a=.005,to=null,out=null,rev=0,lp=0,det=0}={}){
    const c=this.ctx;if(!c)return;const o=c.createOscillator(),e=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;
    if(to)o.frequency.exponentialRampToValueAtTime(Math.max(1,to),t+d);
    e.gain.setValueAtTime(0.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+d);
    let n=o;if(lp){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=lp;o.connect(f2);n=f2;}
    n.connect(e);e.connect(out||this.sfx);if(rev)e.connect(out===this.mus?this.rev:this.srev);o.start(t);o.stop(t+d+.05);
  },
  hiss(t,d,{g=.2,type='bandpass',f=2000,q=1,to=null,out=null,a=.002,rev=0}={}){
    const c=this.ctx;if(!c)return;const s=c.createBufferSource(),fl=c.createBiquadFilter(),e=c.createGain();s.buffer=this.noise;s.loop=true;
    fl.type=type;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);fl.Q.value=q;
    e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(fl);fl.connect(e);e.connect(out||this.sfx);if(rev)e.connect(out===this.mus?this.rev:this.srev);s.start(t,Math.random());s.stop(t+d+.05);
  },
  /* --- effetti --- */
  play(n,v=1){const c=this.ctx;if(!c)return;const t=c.currentTime+.001;const T=(...a)=>this.tone(...a),N=(...a)=>this.hiss(...a);
    switch(n){
      case'ui':T(620,t,.05,{type:'triangle',g:.1*v});break;
      case'page':N(t,.16,{f:1400,to:4200,g:.12,q:.7,a:.04});break;
      case'stamp':T(120,t,.18,{g:.6,to:45});N(t,.08,{f:500,type:'lowpass',g:.5});break;
      case'type':N(t,.025,{f:3200,g:.12*v,q:3});break;
      case'good':[62,69,74,77].forEach((m,i)=>T(mid(m),t+i*.07,.7,{type:'triangle',g:.13,rev:1}));break;
      case'bad':T(155,t,.5,{type:'sawtooth',g:.12,to:98,lp:900});T(147,t+.02,.5,{type:'sawtooth',g:.12,to:92,lp:900});break;
      case'step':N(t,.05,{f:300+Math.random()*200,type:'lowpass',g:.16*v});break;
      case'dart':N(t,.09,{f:3500,to:700,g:.3});T(900,t,.07,{to:200,g:.1});break;
      case'shot':N(t,.2,{f:2600,to:220,type:'lowpass',g:.75*v,rev:1});T(160,t,.12,{to:40,g:.5*v});break;
      case'hit':T(210,t,.14,{to:60,g:.45,type:'triangle'});N(t,.08,{f:900,g:.3});break;
      case'thud':T(95,t,.22,{to:38,g:.5*v});N(t,.1,{f:300,type:'lowpass',g:.3*v});break;
      case'door':N(t,.18,{f:500,to:1100,g:.12*v,q:2,a:.05});break;
      case'lock':T(1900,t,.03,{type:'square',g:.05});T(1300,t+.07,.04,{type:'square',g:.06});break;
      case'switch':T(1500,t,.02,{type:'square',g:.08});N(t,.03,{f:4000,g:.12});break;
      case'take':[74,81].forEach((m,i)=>T(mid(m),t+i*.08,.35,{type:'triangle',g:.14,rev:1}));break;
      case'huh':T(330,t,.13,{type:'triangle',g:.16,to:470});break;
      case'spot':T(740,t,.32,{type:'sawtooth',g:.14,lp:2600});T(784,t,.32,{type:'sawtooth',g:.14,lp:2600});T(110,t,.5,{g:.4,to:55});break;
      case'smoke':N(t,1.1,{f:1200,to:400,g:.35,q:.5});break;
      case'decoy':[0,.16,.32].forEach(d=>T(1250,t+d,.08,{type:'square',g:.05}));break;
      case'emp':T(2400,t,.6,{to:60,type:'sawtooth',g:.15,lp:3000,rev:1});N(t,.4,{f:5000,to:300,g:.2});break;
      case'crash':N(t,.35,{f:1800,to:200,type:'lowpass',g:.7*v});T(90,t,.25,{to:35,g:.5*v});break;
      case'horn':T(392,t,.3,{type:'sawtooth',g:.05*v,lp:1400});T(494,t,.3,{type:'sawtooth',g:.05*v,lp:1400});break;
      case'telex':for(let i=0;i<9;i++)N(t+i*.045+Math.random()*.02,.025,{f:2600,g:.12,q:3});T(1046,t+.45,.5,{g:.1,rev:1});break;
      case'raid':T(70,t,.7,{to:30,g:.7});N(t,.5,{f:1500,to:120,type:'lowpass',g:.7,rev:1});break;
      case'alarm':T(880,t,.22,{type:'square',g:.04,lp:1800});T(660,t+.25,.22,{type:'square',g:.04,lp:1800});break;
    }},
  /* --- suoni continui --- */
  loop(name,make){if(!this.ctx||this.loops[name])return this.loops[name];const g=this.ctx.createGain();g.gain.value=0;g.connect(this.sfx);const L=make(this.ctx,g);L.g=g;this.loops[name]=L;return L;},
  stopLoops(){for(const k in this.loops){const L=this.loops[k];try{L.g.gain.setTargetAtTime(0,this.ctx.currentTime,.08);const s=L.src;setTimeout(()=>s.forEach(x=>{try{x.stop();x.disconnect();}catch(e){}}),500);}catch(e){}delete this.loops[k];}},
  engine(id,speed,vol){const L=this.loop('eng'+id,(c,g)=>{const a=c.createOscillator(),b=c.createOscillator(),f=c.createBiquadFilter();a.type='sawtooth';b.type='square';f.type='lowpass';f.frequency.value=300;a.connect(f);b.connect(f);f.connect(g);a.start();b.start();return{src:[a,b],a,b,f};});if(!L)return;
    const t=this.ctx.currentTime,fr=38+speed*.26%46+speed*.06;L.a.frequency.setTargetAtTime(fr,t,.06);L.b.frequency.setTargetAtTime(fr*.502,t,.06);L.f.frequency.setTargetAtTime(220+speed*2,t,.08);L.g.gain.setTargetAtTime(vol,t,.08);},
  rain(v){const L=this.loop('rain',(c,g)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.noise;s.loop=true;f.type='highpass';f.frequency.value=2600;s.connect(f);f.connect(g);s.start();return{src:[s]};});if(L)L.g.gain.setTargetAtTime(v,this.ctx.currentTime,.3);},
  /* radio: fruscio e "voce" a formanti; la qualita' della sintonia ne regola il rapporto */
  radio(q,on){const A=this.loop('rst',(c,g)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.noise;s.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=.6;s.connect(f);f.connect(g);s.start();return{src:[s]};});
    const V=this.loop('rvo',(c,g)=>{const o=c.createOscillator(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),h=c.createGain();o.type='sawtooth';f.type=f2.type='bandpass';f.Q.value=7;f2.Q.value=9;o.connect(f);o.connect(f2);f.connect(h);f2.connect(h);h.connect(g);o.start();return{src:[o],o,f,f2,h,t:0};});
    if(!A)return;const t=this.ctx.currentTime;A.g.gain.setTargetAtTime(on?.2*(1-q*.85):0,t,.04);V.g.gain.setTargetAtTime(on?.55*q:0,t,.04);
    if(t>V.t){V.t=t+.07+Math.random()*.1;V.o.frequency.setTargetAtTime(95+Math.random()*50,t,.03);V.f.frequency.setTargetAtTime(280+Math.random()*560,t,.025);V.f2.frequency.setTargetAtTime(900+Math.random()*1500,t,.025);V.h.gain.setTargetAtTime(Math.random()<.2?0:1,t,.015);}},
  /* ==== MUSICA generativa: noir mediterraneo in re minore, tema originale ==== */
  sched(){const c=this.ctx;if(!c||c.state!=='running')return;if(this.next<c.currentTime-.3)this.next=c.currentTime+.05;
    while(this.next<c.currentTime+.22){const bpm={menu:76,desk:84,stealth:70,alert:138,drive:122,radio:60,win:92,lose:58}[this.mode]||80;
      if(this.mode!=='off')this.beat(this.step,this.next,60/bpm/4);this.next+=60/bpm/4;this.step++;}},
  beat(s,t,d){
    const M=this.mus,m=this.mode,bar=Math.floor(s/16),k=s%16,R=Math.random;
    const CH=[[38,[53,57,60,64]],[43,[53,58,62,65]],[40,[55,58,62,64]],[45,[55,58,61,65]],[34,[53,57,60,62]],[41,[52,57,60,67]],[40,[50,55,58,64]],[45,[49,55,58,64]]];
    const [root,ch]=CH[bar%8];
    const bass=(n,g=.42,l=.42)=>{this.tone(mid(n),t,l,{type:'triangle',g,out:M,lp:700});this.tone(mid(n)*2,t,.08,{g:g*.18,out:M});};
    const keys=(n,g=.07,l=1.6)=>{this.tone(mid(n),t,l,{g,out:M,rev:1});this.tone(mid(n)*2.004,t,l*.4,{g:g*.35,out:M});this.tone(mid(n)*7,t,.06,{g:g*.12,out:M});};
    const brush=(g,l=.09)=>this.hiss(t,l,{f:6500,g,q:.6,out:M});
    const reed=(n,l,g=.075)=>{this.tone(mid(n),t,l,{type:'sawtooth',g,a:.05,out:M,rev:1,lp:1300});this.tone(mid(n),t,l,{type:'triangle',g:g*.8,a:.04,out:M,rev:1,det:7});};
    const TH={0:[0,74,5],1:[6,72,2],2:[8,69,8],3:[0,70,5],4:[6,67,8],5:[0,65,3],6:[4,67,3],7:[8,69,7]};
    const walk=()=>{if(k%4===0){const n=[root,root+7,root+(bar%2?10:12),CH[(bar+1)%8][0]+1][k/4];bass(n>50?n-12:n);}};
    if(m==='menu'||m==='desk'){
      if(m==='desk'||bar>=4)walk();else if(k===0)bass(root,.4,1.4);
      if(k===2||k===10&&R()<.6)ch.forEach((n,i)=>keys(n,.05-i*.004,2.1));
      if(k%4===0)brush(.035);if(k%8===6)brush(.05,.05);if(k===4||k===12)brush(.07,.16);
      const sec=Math.floor(bar/8)%3;
      if(m==='menu'?sec>=0&&bar>=2:sec===1){for(const q in TH){const x=TH[q];if(+q===bar%8&&k===x[0])reed(x[1],x[2]*d*1.6);}if(bar%2&&k===12&&R()<.7)reed(ch[1]+12,d*3,.045);}
      else if(k%2===0&&R()<.2)keys(ch[Math.floor(R()*4)]+12,.05,1.1);
    }else if(m==='stealth'){
      if(k===0&&bar%2===0){this.tone(mid(root),t,d*30,{type:'sawtooth',g:.09,a:1.4,out:M,lp:260});this.tone(mid(root+7),t,d*30,{type:'triangle',g:.05,a:2,out:M,rev:1});}
      if(k===0||k===7)bass(root,.3,.3);if(k===3||k===11)brush(.018,.04);
      if(R()<.07)keys(ch[Math.floor(R()*4)]+12,.045,2.2);if(k===14&&bar%4===3)keys(root+37,.04,3);
    }else if(m==='alert'){
      if(k%2===0)bass(k%8===6?root+1:root,.36,.13);if(k%4===0)this.tone(130,t,.13,{to:42,g:.55,out:M});if(k===4||k===12)this.hiss(t,.12,{f:1900,g:.2,q:.7,out:M});brush(k%2?.02:.045,.03);
      if(k===0||k===3||k===6)ch.slice(1).forEach(n=>this.tone(mid(n),t,.12,{type:'sawtooth',g:.035,out:M,lp:1800,rev:1}));
    }else if(m==='drive'){
      if([0,3,6,8,11,14].includes(k))bass(k===11?root+12:k===14?root+10:root,.38,.18);if(k===0||k===8||k===10)this.tone(110,t,.14,{to:42,g:.5,out:M});if(k===4||k===12)this.hiss(t,.13,{f:1700,g:.17,q:.6,out:M});brush(k%2?.022:.04,.035);
      if(k===2||k===9)ch.forEach(n=>keys(n,.03,.5));if(Math.floor(bar/4)%2){const x=TH[bar%8];if(k===x[0])reed(x[1],x[2]*d*1.4,.055);}
    }else if(m==='radio'){
      if(k===0&&bar%2===0)this.tone(mid(root-0),t,d*30,{type:'triangle',g:.12,a:2,out:M,lp:300});if(k%8===4&&R()<.5)keys(ch[Math.floor(R()*4)]+12,.03,2.4);
    }else if(m==='win'){
      walk();if(k===0||k===6)[50,54,57,61].map((n,i)=>keys(n+(bar%2?5:0),.055));if(k%4===2)brush(.05);const f=[74,78,81,83,81,78,76,73];if(k%8===0)reed(f[(s/8|0)%8],d*6,.07);
    }else if(m==='lose'){if(k===0){bass(root-0,.35,2);ch.forEach(n=>keys(n,.04,4));}if(k===8&&bar%2)reed(TH[bar%8][1]-12,d*6,.06);}
  }};
let mid=n=>440*Math.pow(2,(n-69)/12);
let sfx=(n,v)=>Audio_.play(n,v);
