/* ==== CORSA: gara su un ovale visto tutto insieme dall'alto ====
   Si spinge nella direzione in cui si vuole andare: in avanti si accelera, all'indietro si frena, di lato si cambia corsia.
   All'interno la strada e' piu' corta, ma in curva a tutta velocita' si scivola verso il muro. La frusta (o il turbo) consuma fiato.
   const Circo=corsa({squadre:[{n,col,tun}...], nome:'Frusta', fondale(c,M), mezzo(c,q,col,t,M), testi:{...}, giri:5, abbandono})
   L'anello attorno al proprio mezzo diventa rosso quando si va troppo forte per la curva in arrivo.
   Opzioni di begin: {seed,lvl}. Esito: {ok (primo), posto, tempo} */
function corsa(o){const X=o.testi;return{leva:true,tasti:[['Space',o.nome,'a1']],abbandono:o.abbandono||'ritiro',
  start(opt,cb){const r=this.r=new RNG(opt.seed),lv=opt.lvl||0;Object.assign(this,{opt,cb,t:0,over:0,end:null,via:3.2,giri:o.giri||5,msg:TOUCH?X.inizioDito:X.inizio,mt:6,polvere:[],scossa:0,arrivo:[],lv});
    const S=r.shuffle(o.squadre.slice(1)).slice(0,3),red=G.sk.volante;this.base=1/12.4;this.q=[o.squadre[0],...S].map((s,i)=>({s,io:!i,u:-.012-(i%2)*.012,d:[.62,.2,.42,.84][i],v:0,hp:100,fi:100,fr:0,ko:0,tot:0,pref:r.range(.12,.5),forza:i?.885+lv*.016+r.range(-.02,.03)+(i===1?.03:0):1,ten:i?1:1+red*.022}));this.io=this.q[0];Audio_.music('off');sfx('horn');},
  geo(){const k=H/720,re=H*.355,ri=H*.150,A=Math.min(W/2-re-(TOUCH?Math.max(H*.075,Math.min(130*H/480,W*.13)):H*.075),H*.95);return{k,re,ri,rc:(re+ri)/2,A,cx:W/2,cy:H*.555,L:4*A+TAU*(re+ri)/2};},
  /* punto della pista: u in giri, d da 0 (spina) a 1 (muro) */
  at(u,d){const g=this.geo(),l=((u%1)+1)%1*g.L,R=lerp(g.ri,g.re,d),c=Math.PI*g.rc;let x,y,a,curva=0;
    if(l<g.A){x=g.cx+l;y=g.cy+R;a=0;}else if(l<g.A+c){const q=(l-g.A)/g.rc;x=g.cx+g.A+Math.sin(q)*R;y=g.cy+Math.cos(q)*R;a=-q;curva=1;}else if(l<3*g.A+c){x=g.cx+g.A-(l-g.A-c);y=g.cy-R;a=Math.PI;}else if(l<3*g.A+2*c){const q=(l-3*g.A-c)/g.rc;x=g.cx-g.A-Math.sin(q)*R;y=g.cy-Math.cos(q)*R;a=Math.PI-q;curva=1;}else{x=g.cx-g.A+(l-3*g.A-2*c);y=g.cy+R;a=0;}
    return{x,y,a,curva,R};},
  tiene(q,p){return p.curva?this.base*(.76+.13*q.d)*q.ten:9;},
  posto(){const T=this.q.slice().sort((a,b)=>(a.fine||1e9)-(b.fine||1e9)||b.u-a.u);return T.indexOf(this.io)+1;},
  colpo(q,d,v){q.v*=v;q.hp-=d;const p=this.at(q.u,q.d);for(let i=0;i<8;i++)this.polvere.push({x:p.x,y:p.y,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,t:.7,r:5});if(q.io){this.scossa=.3;sfx('crash',.6);}if(q.hp<=0){q.ko=2.6;q.hp=70;q.v=0;if(q.io){this.msg=X.naufragio;this.mt=2.6;sfx('crash');}else if(this.mt<=0){this.msg=q.s.n+X.altri;this.mt=2;}}},
  finish(e){if(this.over)return;this.over=.001;this.end=e;this.p1=this.posto();sfx(this.p1===1&&e!=='ritiro'?'good':'bad');Audio_.music('off');Audio_.stopLoops();},
  update(dt){const I=Input;this.t+=dt;this.mt-=dt;this.scossa=Math.max(0,this.scossa-dt);for(const p of this.polvere){p.t-=dt;p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;}this.polvere=this.polvere.filter(p=>p.t>0);
    if(this.over){this.over+=dt;if(this.over>2.2&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();cb({ok:this.end!=='ritiro'&&this.p1===1,end:this.end,posto:this.end==='ritiro'?4:this.p1,tempo:this.t});}}
    if(this.via>0){const o1=Math.ceil(this.via);this.via-=dt;if(Math.ceil(this.via)!==o1)sfx(this.via<=0?'horn':'stamp');if(this.via<=0)Audio_.music('drive');return;}
    const g=this.geo();
    for(const q of this.q){if(q.ko>0){q.ko-=dt;if(q.ko<=0)q.d=clamp(q.d,.3,.7);continue;}const p=this.at(q.u,q.d),lim=this.tiene(q,p);let want,st=0;
      if(q.io&&!this.over){let ix=(I.k('KeyD','ArrowRight')?1:0)-(I.k('KeyA','ArrowLeft')?1:0),iy=(I.k('KeyS','ArrowDown')?1:0)-(I.k('KeyW','ArrowUp')?1:0);if(TOUCH&&I.am>.16){ix=I.ax;iy=I.ay;}const n=Math.hypot(ix,iy);if(n>1){ix/=n;iy/=n;}
        const gas=ix*Math.cos(p.a)+iy*Math.sin(p.a);st=-ix*Math.sin(p.a)+iy*Math.cos(p.a);if(Math.abs(st)<.22)st=0;want=this.base*(gas>.35?1.06:gas<-.35?.5:.88);
        if(I.hit('Space')){if(q.fi>=24&&q.fr<=.2){q.fr=1.15;q.fi-=24;sfx('frusta');}else if(q.fi<24){this.msg=X.stanchi;this.mt=1;}}}
      else{const av=clamp((this.io.u-q.u)*.55,-.055,.055+this.lv*.008);want=this.base*(q.forza*1.06+av);const pr=this.at(q.u+.035,q.d),l2=pr.curva?this.tiene(q,pr)*1.015:9;if(want>l2)want=l2;let mira=p.curva||pr.curva?q.pref:q.pref*.7;const da=this.q.find(z=>z!==q&&z.u-q.u>0&&z.u-q.u<.055&&Math.abs(z.d-q.d)<.2);if(da)mira=da.d>.5?da.d-.3:da.d+.3;st=clamp((mira-q.d)*3.4,-.75,.75);if(!p.curva&&!pr.curva&&q.fi>60&&q.fr<=0&&this.r.next()<dt*(.16+this.lv*.05)){q.fr=1;q.fi-=30;}}
      if(q.fr>0){q.fr-=dt;want*=1.3;}q.fi=Math.min(100,q.fi+dt*(q.io?6.4+G.sk.volante*.5:6));q.v+=clamp(want-q.v,-this.base*.95*dt,this.base*(q.fr>0?.95:.52)*dt);
      if(q.v>lim){q.d+=(q.v/lim-1)*(q.io?5:1.2)*dt;q.v-=q.v*.12*dt;if(Math.random()<dt*30)this.polvere.push({x:p.x,y:p.y,t:.6,r:4});}
      q.d+=st*(q.v>lim?.26:.78)*dt*(q.v/this.base);if(q.d>1){q.d=.95;this.colpo(q,q.v>lim?42:9,q.v>lim?.22:.6);}if(q.d<0){q.d=.06;this.colpo(q,p.curva?26:12,.5);}
      q.u+=q.v*dt*(p.curva?g.rc/p.R*.8+.2:1);if(Math.random()<dt*22)this.polvere.push({x:p.x-Math.cos(p.a)*20*g.k,y:p.y-Math.sin(p.a)*20*g.k,t:.55,r:3});
      if(!q.fine&&q.u>=this.giri){q.fine=this.t;if(q.io)this.finish('fine');}
      if(q.io&&Math.floor(q.u)>(this.gi||0)&&q.u<this.giri){this.gi=Math.floor(q.u);sfx('take');this.msg=this.giri-this.gi===1?X.ultimo:X.giro(this.gi+1,this.giri);this.mt=1.6;}}
    /* contatti: chi sta dietro frena, i mozzi si allontanano */
    const lu=.042;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=this.q[i],b=this.q[j];if(a.ko>0||b.ko>0)continue;const du=a.u-b.u,m=((du+.5)%1+1)%1-.5;if(Math.abs(m)<lu&&Math.abs(a.d-b.d)<.20){const s=a.d>=b.d?1:-1;a.d+=s*dt*.55;b.d-=s*dt*.55;const di=m>0?b:a,av=m>0?a:b;if(Math.abs(m)>lu*.45&&di.v>av.v*.97)di.v=av.v*.97;if((a.io||b.io)&&!(this.tc>this.t)){this.tc=this.t+.8;sfx('hit',.6);this.scossa=.12;(a.io?a:b).hp-=3;const z=a.io?b:a;if(z.fr<=0&&(a.io?a:b).fr>0){z.v*=.85;z.hp-=14;}}}}
    Audio_.engine('p',this.io.v/this.base*230,.09);},
  draw(ctx){const g=this.geo(),k=g.k,t=this.t;ctx.save();if(this.scossa>0&&Opt.shake)ctx.translate((Math.random()-.5)*12*this.scossa*3,(Math.random()-.5)*10*this.scossa*3);o.fondale(ctx,this,g);
    for(const p of this.polvere){ctx.fillStyle=`rgba(244,226,190,${clamp(p.t,0,1)*.55})`;ctx.beginPath();ctx.arc(p.x,p.y,(p.r+(.8-p.t)*12)*k,0,TAU);ctx.fill();}
    for(const q of this.q.slice().sort((a,b)=>a.io-b.io)){const p=this.at(q.u,q.d);if(q.io&&!this.over){const pr=this.at(q.u+.035,q.d),svelto=q.v>Math.min(this.tiene(q,p),this.tiene(q,pr))*1.01;ctx.strokeStyle=svelto?'#d3301c':'#fff';ctx.lineWidth=(svelto?6:3)*k;ctx.setLineDash([8*k,7*k]);ctx.beginPath();ctx.arc(p.x,p.y,42*k,t*2,t*2+TAU);ctx.stroke();ctx.setLineDash([]);}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a+(q.ko>0?q.ko*4:0));ctx.scale(k*1.25,k*1.25);if(q.ko>0)ctx.globalAlpha=.55+.4*Math.sin(t*14);o.mezzo(ctx,q,q.s,t,this);ctx.restore();}
    ctx.restore();vignette(ctx,.3);
    /* indicatori */
    const io=this.io,x0=TOUCH?64:22,pannello=(x,y,w,h)=>{ctx.fillStyle='rgba(38,14,14,.90)';ctx.fillRect(x,y,w,h);};pannello(x0,14,206,62);ctx.textAlign='left';ctx.fillStyle=PAL.yellow;ctx.font='600 30px "Bodoni Moda"';ctx.fillText(['I','II','III','IV'][this.posto()-1],x0+12,55);ctx.font='500 16px "Barlow"';ctx.fillStyle=PAL.bone;ctx.fillText(X.giro(clamp(Math.floor(io.u)+1,1,this.giri),this.giri),x0+66,38);ctx.fillStyle=io.s.col;ctx.fillRect(x0+66,48,14,14);ctx.fillStyle=PAL.bone;ctx.fillText(io.s.n,x0+88,61);
    const x1=W-230;pannello(x1,14,208,62);const b=(y,l,v,c)=>{ctx.fillStyle=PAL.bone;ctx.font='500 14px "Barlow"';ctx.fillText(l,x1+10,y+10);ctx.fillStyle='#5c2a22';ctx.fillRect(x1+78,y,120,11);ctx.fillStyle=c;ctx.fillRect(x1+78,y,120*clamp(v/100,0,1),11);};b(24,X.fiato,io.fi,io.fi<24?PAL.red:PAL.yellow);b(50,X.carro,io.hp,io.hp<35?PAL.red:PAL.green);
    ctx.textAlign='center';if(this.via>0){ctx.fillStyle='rgba(28,10,10,.35)';ctx.fillRect(0,0,W,H);ctx.fillStyle=PAL.yellow;ctx.font=`600 ${120*k}px "Bodoni Moda"`;ctx.fillText(['','I','II','III','III'][Math.ceil(this.via)],W/2,H*.60);}
    if(this.mt>0&&!this.over){ctx.font=`500 ${TOUCH?16:18}px "Barlow"`;const w=ctx.measureText(this.msg).width+30,y=H-(TOUCH?20:24);pannello(W/2-w/2,y-20,w,30);ctx.fillStyle=PAL.yellow;ctx.fillText(this.msg,W/2,y);}
    if(this.over){ctx.fillStyle=`rgba(28,10,10,${clamp(this.over-.4,0,1)*.82})`;ctx.fillRect(0,0,W,H);if(this.over>.5){ctx.fillStyle=this.p1===1&&this.end!=='ritiro'?PAL.yellow:PAL.red;ctx.font=`600 ${Math.min(58,W/16)}px "Bodoni Moda"`;ctx.fillText(this.end==='ritiro'?X.ritiro:X.posti[this.p1-1],W/2,H/2);}}}
};}
