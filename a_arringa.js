/* ==== ARRINGA: convincere un'assemblea a colpi di ritmo ====
   Tre settori di pubblico, ognuno col suo gusto. Per ogni frase il settore a cui parli mostra che tono vuole: premi quel tono
   quando il segno passa sull'accento. Ogni tanto qualcuno interrompe: zittiscilo. Alla fine si vota.
   const Senato=arringa({registri:[{nome,tasto,classe,icona(c,x,y,s)} x3], frasi:[[...],[...],[...]], disturbi:[...], bene:[...], male:[...], silenzio:{nome,ok:[...],no:[...]},
     esito:{ok,no}, inizio, inizioDito, fondale(c,M), seggio(c,x,y,s,op,M,i), oratore(c,x,y,s,M), musica, abbandono})
   MISSIONI.senato=Senato. Opzioni di begin: {seed,lvl,amici:0,frasi:12,sottotitolo}. Esito: {ok,pro,tot,perfette} */
function arringa(o){return{tasti:[...o.registri.map(r=>[r.tasto,r.nome,r.classe]),['Space',o.silenzio.nome,'a1']],abbandono:o.abbandono||'no',cfg:o,
  start(opt,cb){const r=this.r=new RNG(opt.seed),lv=this.lv=opt.lvl||0,ret=G.sk.segnali;Object.assign(this,{opt,cb,t:0,over:0,end:null,n:0,tot:opt.frasi||12,serie:0,perfette:0,stato:'attesa',st:2.6,msg:TOUCH?o.inizioDito:o.inizio,mt:4.5,frase:'',ft:0,fc:'#fff',onde:[],scossa:0,luce:0});
    this.bene=.088+ret*.007-lv*.006;this.perf=.030+ret*.004-lv*.002;
    /* seggi: tre file ad arco, tre settori */
    this.posti=[];for(const[f,n]of[[0,13],[1,15],[2,17]])for(let i=0;i<n;i++){const u=i/(n-1);this.posti.push({f,u,b:u<.333?0:u<.667?1:2,op:r.range(-.84-lv*.06,.30-lv*.03),ph:r.range(0,6),v:r.int(1,1e6),su:0});}
    r.shuffle(this.posti).slice(0,opt.amici||0).forEach(p=>{p.op=.9;p.amico=1;});this.ultimo=-1;Audio_.music(o.musica||'radio');},
  pro(){return this.posti.filter(p=>p.op>0).length;},
  serve(){return Math.floor(this.posti.length/2)+1;},
  muovi(b,d,altri){for(const p of this.posti){const k=p.b===b?d*(.6+.8*((p.v%97)/97)):altri;p.op=clamp(p.op+k*(p.amico&&k<0?.25:1),-1,1);if(p.b===b)p.su=.5;}},
  dice(x,c=PAL.bone,d=2){this.frase=x;this.ft=d;this.fc=c;},
  nuova(){if(this.n>=this.tot){this.stato='voto';this.st=3.4;this.conta=0;this.frase='';sfx('stamp');return;}
    if(this.n>1&&this.stato!=='disturbo'&&this.ultimoD!==this.n&&this.r.chance(.24+this.lv*.045)){this.ultimoD=this.n;this.stato='disturbo';this.dur=this.st=Math.max(.95,1.65-this.lv*.1)*(1+.05*G.sk.segnali);this.chi=this.r.int(0,this.posti.length-1);this.dist=this.r.pick(o.disturbi);sfx('huh');return;}
    this.n++;this.stato='frase';let b;do b=this.r.int(0,2);while(b===this.ultimo);this.ultimo=b;this.b=b;this.reg=this.r.int(0,2);this.cambia=this.lv>=2.4&&this.r.chance(.22);this.dur=Math.max(1.75,2.75-this.lv*.15);this.p=0;this.acc=this.r.range(.58,.84);},
  colpo(k){const e=Math.abs(this.p-this.acc),giusto=k===this.reg,F=o.frasi[k],x=F[(this.n*3+this.opt.seed)%F.length];let q=e<=this.perf?2:e<=this.bene?1:0;
    if(giusto&&q){this.serie++;if(q===2)this.perfette++;const m=1+Math.min(4,this.serie-1)*.11;this.muovi(this.b,(q===2?.32:.175)*m,(q===2?.032:.012)*m);this.onde.push({b:this.b,t:0,ok:1});this.dice('«'+x+'»',q===2?PAL.yellow:PAL.bone);this.msg=this.r.pick(q===2?o.bene:o.discreto||o.bene);sfx(q===2?'take':'type');sfx('folla',q===2?1:.6);this.luce=q===2?.5:.2;}
    else{this.serie=0;this.muovi(this.b,q?-.16:giusto?0:-.24,-.02);this.onde.push({b:this.b,t:0,ok:0});this.dice('«'+x+'»',q||!giusto?PAL.red:PAL.mute);this.msg=giusto?o.fuoriTempo:this.r.pick(o.male);sfx('brusio');this.scossa=.2;}
    this.mt=1.6;this.stato='pausa';this.st=1.25;},
  finish(e){if(this.over)return;this.over=.001;this.end=e;sfx(e==='ok'?'good':'bad');Audio_.music('off');},
  update(dt){const I=Input;this.t+=dt;this.luce=Math.max(0,this.luce-dt);this.scossa=Math.max(0,this.scossa-dt);for(const p of this.posti)p.su=Math.max(0,p.su-dt);for(const q of this.onde)q.t+=dt;this.onde=this.onde.filter(q=>q.t<.9);
    if(this.over){this.over+=dt;if(this.over>1.6&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();cb({ok:this.end==='ok',end:this.end,pro:this.pro(),tot:this.posti.length,perfette:this.perfette});}return;}
    this.mt-=dt;this.ft-=dt;const k=o.registri.findIndex(r=>I.hit(r.tasto)),zitto=I.hit('Space');
    if(this.stato==='frase'){this.p+=dt/this.dur;if(this.cambia&&this.p>.3){this.cambia=false;this.reg=(this.reg+this.r.int(1,2))%3;sfx('huh');}if(k>=0)this.colpo(k);else if(this.p>=1){this.serie=0;this.muovi(this.b,-.18,-.015);this.msg=o.muto;this.mt=1.5;sfx('brusio');this.stato='pausa';this.st=.9;}return;}
    this.st-=dt;
    if(this.stato==='disturbo'){if(zitto){this.muovi(this.posti[this.chi].b,.09,.02);this.msg=this.r.pick(o.silenzio.ok);this.mt=1.5;sfx('stamp');this.stato='pausa';this.st=.8;}else if(this.st<=0){this.serie=0;this.muovi(this.posti[this.chi].b,-.18,-.05);this.msg=this.r.pick(o.silenzio.no);this.mt=1.6;sfx('brusio');this.stato='pausa';this.st=.9;}return;}
    if(this.stato==='voto'){const v=this.posti.length*clamp(1-(this.st-.7)/2.7,0,1);if(Math.floor(v)>Math.floor(this.conta))sfx('type',.7);this.conta=v;if(this.st<=0)this.finish(this.pro()>=this.serve()?'ok':'no');return;}
    if(this.st<=0)this.nuova();},
  /* posizione di un seggio e centro di un settore */
  at(p){const s=H/720,a=Math.PI*(1.085+.83*p.u),R=1+p.f*.20;return[W/2+Math.cos(a)*Math.min(W*.36,560*s)*R,H*.80+Math.sin(a)*H*.40*R,s*(.80-p.f*.055)];},
  centro(b){const[x,y]=this.at({u:[.12,.5,.88][b],f:2});return[clamp(x,W*.16,W*.84),Math.max(y-H*.155,H*.155)];},
  draw(ctx){const s=H/720,t=this.t;ctx.save();if(this.scossa>0&&Opt.shake)ctx.translate((Math.random()-.5)*9*s,(Math.random()-.5)*6*s);o.fondale(ctx,this);
    const parla=this.stato==='frase'?this.b:-1;
    for(const q of this.onde){const[x,y]=this.centro(q.b);ctx.strokeStyle=q.ok?`rgba(238,191,82,${.8*(1-q.t/.9)})`:`rgba(226,80,58,${.7*(1-q.t/.9)})`;ctx.lineWidth=5*s;ctx.beginPath();ctx.ellipse(x,y+H*.16,(60+q.t*210)*s,(28+q.t*90)*s,0,0,TAU);ctx.stroke();}
    const L=this.posti.map((p,i)=>[p,i]).sort((a,b)=>b[0].f-a[0].f);for(const[p,i]of L){const[x,y,z]=this.at(p),su=p.su>0?Math.abs(Math.sin(p.su*12))*6*s:0;ctx.save();if(parla>=0&&p.b!==parla)ctx.globalAlpha=.62;o.seggio(ctx,x,y-su,z,p.op,this,i,this.stato==='disturbo'&&i===this.chi,this.stato==='voto'&&i<this.conta);ctx.restore();}
    o.oratore(ctx,W/2,H*.985,1.25*s,this);ctx.restore();
    /* desiderio del settore */
    if(parla>=0){const[x,y]=this.centro(this.b),R=(TOUCH?46:42)*Math.max(s,.72)*(1+.05*Math.sin(t*9));ctx.fillStyle='rgba(38,14,14,.93)';ctx.strokeStyle=PAL.yellow;ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(x,y,R,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle=PAL.yellow;ctx.beginPath();ctx.moveTo(x-9,y+R-1);ctx.lineTo(x+9,y+R-1);ctx.lineTo(x,y+R+13);ctx.fill();o.registri[this.reg].icona(ctx,x,y,R*.62);}
    if(this.stato==='disturbo'){const[x,y,z]=this.at(this.posti[this.chi]),u=this.st/this.dur;ctx.font=`600 ${Math.round(19*Math.max(s,.82))}px "Barlow"`;const w=ctx.measureText(this.dist).width+30,X=clamp(x,w/2+14,W-w/2-14),Y=Math.max(y-122*z,H*.19);ctx.fillStyle='#f7eedd';ctx.beginPath();ctx.roundRect(X-w/2,Y-20,w,34,6);ctx.fill();ctx.beginPath();ctx.moveTo(x-8,Y+12);ctx.lineTo(x+8,Y+12);ctx.lineTo(x,Y+28);ctx.fill();ctx.fillStyle='#8c2a1e';ctx.textAlign='center';ctx.fillText(this.dist,X,Y+4);ctx.fillStyle=PAL.red;ctx.fillRect(X-w/2,Y+14,w*u,5);}
    vignette(ctx,.35);if(this.luce>0){ctx.fillStyle=`rgba(255,214,120,${this.luce*.3})`;ctx.fillRect(0,0,W,H);}
    /* bilancia dei voti */
    const pro=this.pro(),n=this.posti.length,bw=Math.min(W*.44,460),bx=W/2-bw/2,by=16;ctx.fillStyle='rgba(38,14,14,.92)';ctx.fillRect(bx-12,by-6,bw+24,46);ctx.fillStyle='#7a2a20';ctx.fillRect(bx,by+20,bw,13);ctx.fillStyle=PAL.green;ctx.fillRect(bx,by+20,bw*pro/n,13);ctx.fillStyle='#fff';ctx.fillRect(bx+bw*(this.serve()-.5)/n-1.5,by+15,3,23);ctx.font='500 15px "Barlow"';ctx.textAlign='left';ctx.fillStyle=PAL.bone;ctx.fillText(tx('spqr.voti',pro,this.serve()),bx,by+12);ctx.textAlign='right';ctx.fillText(tx('spqr.frase',Math.min(this.n,this.tot),this.tot),bx+bw,by+12);
    if(this.serie>1){ctx.textAlign='left';ctx.fillStyle=PAL.yellow;ctx.font='600 20px "Bodoni Moda"';ctx.fillText('× '+this.serie,bx+bw+22,by+26);}
    /* barra dell'accento */
    const aw=Math.min(W*.5,560),ax=W/2-aw/2,ay=H*.665,ah=26*Math.max(s,.8);if(this.stato==='frase'){ctx.fillStyle='rgba(38,14,14,.94)';ctx.beginPath();ctx.roundRect(ax-8,ay-8,aw+16,ah+16,5);ctx.fill();ctx.fillStyle='#5c2a22';ctx.fillRect(ax,ay,aw,ah);ctx.fillStyle='#a5795a';ctx.fillRect(ax+aw*(this.acc-this.bene),ay,aw*this.bene*2,ah);ctx.fillStyle=PAL.yellow;ctx.fillRect(ax+aw*(this.acc-this.perf),ay,aw*this.perf*2,ah);const x=ax+aw*clamp(this.p,0,1);ctx.fillStyle='#fff';ctx.fillRect(x-2.5,ay-9,5,ah+18);ctx.beginPath();ctx.moveTo(x-9,ay-15);ctx.lineTo(x+9,ay-15);ctx.lineTo(x,ay-4);ctx.fill();
      if(!TOUCH){ctx.font='500 15px "Barlow"';ctx.textAlign='center';o.registri.forEach((r,i)=>{const X=W/2+(i-1)*150;ctx.fillStyle='rgba(38,14,14,.92)';ctx.fillRect(X-66,ay+ah+12,132,27);ctx.fillStyle=i===this.reg?PAL.yellow:PAL.bone;ctx.fillText(`${i+1}  ${r.nome}`,X,ay+ah+30);});}}
    ctx.textAlign='center';const yf=TOUCH?H*.64:H*.70+30,riga=(x,y,z,c)=>{ctx.font=z;const w=ctx.measureText(x).width+28;ctx.fillStyle='rgba(38,14,14,.92)';ctx.fillRect(W/2-w/2,y-20,w,30);ctx.fillStyle=c;ctx.fillText(x,W/2,y+1);};if(this.ft>0&&this.stato!=='frase')riga(this.frase,yf-36,`600 ${W<1000?16:19}px "Barlow"`,this.fc);if(this.mt>0&&this.stato!=='frase')riga(this.msg,yf,'500 16px "Barlow"',PAL.yellow);
    if(!TOUCH&&this.stato==='disturbo')riga(`Spazio: ${o.silenzio.nome}`,H*.70-6,'600 19px "Barlow"',PAL.yellow);
    if(this.over){ctx.fillStyle=`rgba(28,10,10,${clamp(this.over,0,1)*.85})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=this.end==='ok'?PAL.yellow:PAL.red;ctx.font=`600 ${Math.min(56,W/17)}px "Bodoni Moda"`;ctx.fillText(this.end==='ok'?o.esito.ok:o.esito.no,W/2,H/2);ctx.font='500 22px "Barlow"';ctx.fillStyle=PAL.bone;ctx.fillText(tx('spqr.conta',pro,n-pro),W/2,H/2+42);}}
};}
