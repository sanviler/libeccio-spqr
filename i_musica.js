/* ==== MUSICA E SUONI: lira, aulos, tamburo a cornice, sistro e corno. Temi originali nel modo frigio di mi, in 7/8 e in 4/4 ==== */
/* nota: [altezza MIDI, durata in passi]; 0 = pausa. Ogni tema dura otto battute di quattordici passi (7/8) */
const CARME=[[76,4],[77,2],[76,2],[74,2],[72,4], [74,4],[72,2],[71,4],[69,4], [71,4],[72,2],[74,2],[76,2],[77,4], [76,10],[0,4],
 [81,4],[79,2],[77,2],[76,2],[77,4], [79,4],[77,2],[76,4],[74,4], [72,4],[74,2],[72,2],[71,2],[69,4], [71,4],[69,2],[64,8]];
const CARME2=[[64,2],[69,2],[71,2],[72,4],[71,4], [72,2],[74,2],[76,2],[74,8], [77,4],[76,2],[74,4],[72,4], [71,10],[0,4],
 [69,2],[72,2],[76,2],[81,4],[79,4], [77,4],[76,2],[77,4],[74,4], [76,4],[74,2],[72,2],[71,2],[72,4], [69,10],[0,4]];
const indice=L=>{const o={};let p=0;for(const[n,d]of L){if(n)o[p]=[n,d];p+=d;}return o;};
const IC=indice(CARME),IC2=indice(CARME2),GIRO=[[45,[57,60,64]],[43,[55,59,62]],[41,[53,57,60]],[40,[52,56,59]],[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62]],[40,[52,56,59]]];
/* il battito del core e' a semicrome: qui teniamo lo stesso passo, con battute di 14 */
Audio_.beat=function(s,t,d){
  const M=this.mus,m=this.mode,R=Math.random,caso=a=>a[Math.floor(R()*a.length)];
  const lira=(n,g=.09,l=1.1)=>{this.tone(mid(n),t,l,{type:'triangle',g,a:.002,out:M,rev:1,lp:3000});this.tone(mid(n)*2.003,t,l*.4,{type:'sine',g:g*.35,a:.002,out:M});this.hiss(t,.012,{f:2600,g:g*.22,q:2,out:M});};
  const aulos=(n,l,g=.042)=>{for(const x of[-6,7])this.tone(mid(n),t,l,{type:'sawtooth',g:g*.55,a:.045,out:M,rev:1,lp:1500,det:x});this.tone(mid(n),t,l,{type:'square',g:g*.25,a:.06,out:M,lp:1100});};
  const tamb=(g=.4,f=92)=>{this.tone(f,t,.22,{to:f*.5,g,out:M});this.hiss(t,.05,{f:420,type:'lowpass',g:g*.45,out:M});};
  const orlo=(g=.12)=>{this.tone(260,t,.07,{type:'triangle',to:170,g,out:M});this.hiss(t,.04,{f:1500,g:g*.7,q:1.4,out:M});};
  const sistro=g=>{this.hiss(t,.07,{f:6800,g,q:5,out:M});this.hiss(t+.03,.05,{f:8300,g:g*.6,q:5,out:M});};
  const corno=(n,l,g=.05)=>{this.tone(mid(n),t,l,{type:'sawtooth',g,a:.12,out:M,rev:1,lp:620});this.tone(mid(n)*1.003,t,l,{type:'sawtooth',g:g*.7,a:.14,out:M,rev:1,lp:560});};
  const basso=(n,g=.28,l=.5)=>this.tone(mid(n),t,l,{type:'triangle',g,a:.006,out:M,lp:520});
  const bar=Math.floor(s/14),k=s%14,b8=bar%8,str=Math.floor(bar/8)%4,[root,ch]=GIRO[b8],nota=(str%2?IC2:IC)[(b8*14)+k];
  if(m==='menu'||m==='desk'){const D=m==='desk';
    if(k===0){basso(root,D?.2:.3,1);if(!D)tamb(.32);}if(!D&&(k===6||k===10))tamb(k===6?.16:.12,130);if(!D&&bar>=8&&k%2===0)sistro(k===4||k===12?.03:.012);
    const arp=[0,2,1,2,0,1,2];if(k%2===0)lira(ch[arp[k/2]]+(k===8?12:0),D?.034:.046,.9);
    if(D){if(str===1&&nota)lira(nota[0],.075,1.5);else if(str===3&&nota)aulos(nota[0]-12,nota[1]*d*.95,.026);}
    else if(bar>=2&&nota){if(str===0||str===3)aulos(nota[0],nota[1]*d*1.02,.05);else lira(nota[0],.11,1.5);if(str>=2)corno(nota[0]-24,nota[1]*d,.035);}
  }else if(m==='stealth'){if(s%56===0){this.tone(mid(33),t,d*54,{type:'sawtooth',g:.06,a:1.6,out:M,lp:200});this.tone(mid(40),t,d*54,{type:'triangle',g:.04,a:2.2,out:M,rev:1});}
    if(k===0||k===8)tamb(k?.10:.2,70);if(k===6)this.hiss(t,.05,{f:5200,g:.018,q:4,out:M});if(R()<.10)lira(caso([64,65,69,71,72,76,77]),.045,2);if(b8===7&&k===4)aulos(65,d*8,.018);
  }else if(m==='alert'){const q=s%16,B=Math.floor(s/16)%4,r4=[33,34,36,34][B];if(q%4===0)tamb(q?.34:.56,q===8?80:92);if(q===6||q===14)orlo(.14);if(q%2)sistro(.02);if(q%2===0)basso(r4+(q===12?12:0),.26,.13);
    if(q===0||q===3||q===6)for(const n of[[57,60,64],[58,62,65],[60,64,67],[58,62,65]][B])this.tone(mid(n),t,.12,{type:'sawtooth',g:.026,out:M,lp:1700,rev:1});if(B%2){const f=[81,0,82,81,0,79,77,0,76,0,77,79,77,76,74,0][q];if(f)aulos(f,d*1.3,.034);}else if(q===0)corno(45,d*7,.05);
  }else if(m==='drive'){if(k===0)tamb(.5);if(k===4||k===8)tamb(.24,120);if(k===6||k===12)orlo(.15);sistro(k%2?.008:k%4===0?.032:.016);if(k===0||k===6||k===10)basso(root+(k===10?7:0),.3,.2);if(k%2===0)lira(ch[(k/2)%3]+12,.03,.3);
    if(bar>=2&&nota){const l=nota[1]*d*.95;if(str%2)lira(nota[0],.11,.8);else aulos(nota[0],l,.05);if(str>=2&&k===0)corno(root,d*7,.05);}
  }else if(m==='radio'){if(s%42===0)this.tone(mid(33+(bar%2?7:0)),t,d*40,{type:'triangle',g:.10,a:1.6,out:M,lp:260});if(k===4&&R()<.4)lira(caso([69,72,74,76,77,81]),.034,2.6);if(k===0&&R()<.3)this.tone(1300+R()*500,t,.16,{g:.022,to:700,out:M,rev:1});
  }else if(m==='senato'){if(k===0)tamb(.26,76);if(k===8)tamb(.12,110);if(k===0)basso(root,.22,1.2);if(k===4||k===12)lira(ch[k===4?1:2],.03,1);
  }else if(m==='win'){if(k===0){tamb(.42);basso(root,.3,.8);}if(k===6||k===10)orlo(.16);sistro(k%2?.01:.03);if(k%2===0)lira(ch[(k/2)%3]+12,.03,.5);if(nota){aulos(nota[0],nota[1]*d,.05);corno(nota[0]-12,nota[1]*d,.045);}
  }else if(m==='lose'){if(k===0){tamb(.3,64);corno([45,41,43,40][b8%4],d*12,.05);}if(nota&&nota[1]>=4)lira(nota[0]-12,.07,2.4);}
};
const suoniCore=Audio_.play;
Audio_.play=function(n,v=1){const c=this.ctx;if(!c)return;const t=c.currentTime+.001,T=(...a)=>this.tone(...a),N=(...a)=>this.hiss(...a);
  const corda=(m,x,g=.12,l=.9)=>{T(mid(m),t+x,l,{type:'triangle',g,a:.002,rev:1,lp:3200});T(mid(m)*2,t+x,l*.35,{g:g*.3,a:.002});};
  const qua=(x,f=430,g=.16)=>{T(f,t+x,.16,{type:'sawtooth',g:g*v,to:f*.62,lp:1900,a:.012});T(f*2.02,t+x,.12,{type:'square',g:g*.25*v,to:f*1.3,lp:2600,a:.01});};
  switch(n){
    case'ui':N(t,.03,{f:1500,g:.11*v,q:2});T(420,t,.05,{type:'triangle',g:.06*v});return;
    case'good':[64,69,72,76,81].forEach((m,i)=>corda(m,i*.075,.13));T(mid(57),t+.3,.8,{type:'sawtooth',g:.05,a:.08,lp:700,rev:1});return;
    case'bad':T(mid(46),t,.75,{type:'sawtooth',g:.12,a:.05,to:mid(41),lp:600,rev:1});T(mid(45),t+.02,.75,{type:'sawtooth',g:.09,a:.05,to:mid(40),lp:520});return;
    case'take':corda(76,0,.13);corda(81,.08,.13);return;
    case'dart':N(t,.13,{f:900,to:3200,g:.26,q:1.4});return;
    case'shot':N(t,.12,{f:700,to:2600,g:.35*v,q:1.2});T(150,t+.02,.1,{to:70,g:.25*v});return;
    case'door':T(190,t,.2,{type:'sawtooth',g:.03*v,to:260,lp:800,a:.05});N(t,.14,{f:380,to:640,g:.09*v,q:2,a:.04});return;
    case'huh':T(240,t,.15,{type:'sawtooth',g:.06,to:330,lp:900,a:.02});return;
    case'alarm':qua(0,460,.10);qua(.2,420,.08);return;
    case'spot':qua(0,520);qua(.17,470);qua(.36,540);T(mid(45),t+.1,.7,{type:'sawtooth',g:.1,a:.06,lp:700,rev:1});return;
    case'emp':N(t,1.6,{f:360,to:1500,g:.55,q:1.1,a:.3,rev:1});N(t+.35,1.3,{f:1200,to:300,g:.3,q:.8,a:.2});return;
    case'decoy':[0,.1,.19,.26,.32,.36].forEach((x,i)=>T(2500+i%2*420,t+x,.12,{type:'triangle',g:.075*(1-i*.1),rev:1}));return;
    case'crash':N(t,.4,{f:1000,to:160,type:'lowpass',g:.65*v});T(84,t,.26,{to:34,g:.45*v});for(let i=0;i<4;i++)N(t+.05+i*.055,.04,{f:800+i*300,g:.2*v,q:5});return;
    case'horn':T(mid(57),t,.7,{type:'sawtooth',g:.06*v,lp:900,a:.05,rev:1});T(mid(64),t+.12,.7,{type:'sawtooth',g:.05*v,lp:900,a:.05,rev:1});return;
    case'telex':N(t,.12,{f:1500,g:.14,q:.8,a:.03});N(t+.14,.1,{f:2100,g:.10,q:.8,a:.03});corda(72,.26,.09);corda(69,.36,.09);return;
    case'raid':T(88,t,.4,{to:40,g:.6});N(t,.3,{f:600,type:'lowpass',g:.5,rev:1});T(mid(45),t+.12,1,{type:'sawtooth',g:.10,a:.08,lp:700,rev:1});return;
    case'frusta':N(t,.07,{f:900,to:3400,g:.16,q:1.2,a:.04});N(t+.075,.045,{f:4600,g:.55,q:.8});T(1200,t+.075,.04,{type:'square',g:.08,to:300});return;
    case'folla':N(t,.9,{f:760,to:980,g:.17*v,q:.8,a:.18,rev:1});for(let i=0;i<7;i++)N(t+.12+Math.random()*.55,.03,{f:1500+Math.random()*900,g:.10*v,q:1.5});return;
    case'brusio':N(t,.7,{f:380,to:300,g:.20*v,q:1.3,a:.12,rev:1});T(130,t+.05,.5,{type:'sawtooth',g:.035*v,to:104,lp:500,a:.12});return;
    case'cane':[0,.2].forEach(x=>{T(330,t+x,.11,{type:'sawtooth',g:.13,to:150,lp:1300,a:.008});N(t+x,.08,{f:900,g:.12,q:1.2});});return;}
  suoniCore.call(this,n,v);};
/* niente motori ne' pioggia: zoccoli che battono piu' fitti con la velocita', e brusio di strada */
Audio_.engine=function(id,speed,vol){const c=this.ctx;if(!c||c.state!=='running')return;const t=c.currentTime;this._zo=this._zo||{};if(speed<14||t<(this._zo[id]||0))return;const p=clamp(.30-speed*.00052,.095,.30);this._zo[id]=t+p;const q=this._zp=(this._zp||0)+1,g=vol*(q%4===0?2.6:1.7);this.tone(q%2?210:176,t,.055,{type:'triangle',to:90,g});this.hiss(t,.03,{f:q%2?1300:980,g:g*.8,q:1.6});};
Audio_.rain=function(v){const L=this.loop('rain',(c,g)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.noise;s.loop=true;f.type='bandpass';f.frequency.value=430;f.Q.value=.7;s.connect(f);f.connect(g);s.start();return{src:[s]};});if(L)L.g.gain.setTargetAtTime(v*.8,this.ctx.currentTime,.4);};
/* terme: sciabordio, e un tocco di lira quando il ritmo e' nell'orecchio */
Audio_.radio=function(q,on){this.rain(S.mission&&S.mission.over?0:on?.05:.02);const c=this.ctx,b=on&&q>.55;if(b&&!this._batt&&c){this.tone(mid(69),c.currentTime,.16,{type:'triangle',g:.16,a:.004,lp:1800});this.hiss(c.currentTime,.05,{f:1400,g:.07});}if(!on&&this._era&&c)this.hiss(c.currentTime,.3,{f:900,to:260,g:.3});this._era=on;this._batt=b;};
