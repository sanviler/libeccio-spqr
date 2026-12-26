/* ==== INTERCETTAZIONE: cascata spettrale. Riconosci l'impronta, seguila, taci durante lo spazzamento ==== */
let Radio={
  /* riquadro della cascata: fisso su PC, quasi a tutto schermo a dito */
  geo(){return TOUCH&&COMPACT?{x0:70,y0:84,w:W-140,h:H-232}:{x0:210,y0:150,w:860,h:370};},
  start(opt,cb){const r=this.r=new RNG(opt.seed);Object.assign(this,{cb,opt,t:0,over:0,end:null,q:0,exp:0,left:95,on:true,x:W/2,rows:[],msg:tx('radio.start.1'),mt:6,acc:0});
    /* impronte: ritmi diversi di pulsazione della traccia */
    const pats=r.shuffle([[1,1,0,0],[1,0,1,1,1,0],[1,1,1,1,1,0],[1,0],[1,1,0,1,0,0]]).slice(0,4);this.ch=pats.map((p,i)=>({p,f:.14+i*.24+r.range(-.05,.05),b:.14+i*.24,s:r.range(0,99),sp:r.range(.16,.3),am:r.range(.07,.12),real:false}));this.real=r.int(0,3);this.ch[this.real].real=true;
    this.sweeps=[];this.nextS=6;this.wf=document.createElement('canvas');this.wf.width=430;this.wf.height=250;const c=this.wf.getContext('2d');c.fillStyle='#07171d';c.fillRect(0,0,430,250);this.words=plainUp(tx('radio.start.2')).split(' ');Audio_.music('radio');for(let i=0;i<260;i++)this.row(i/60-4.4);},
  fx(c,t){return clamp(c.b+Math.sin(t*c.sp+c.s)*c.am+Math.sin(t*c.sp*2.3+c.s*2)*c.am*.4,.04,.96);},
  pulse(c,t){return c.p[Math.floor(t*5)%c.p.length+(t<0?0:0)]??c.p[0];},
  row(t){const c=this.wf.getContext('2d');c.drawImage(this.wf,0,1);const im=c.createImageData(430,1),d=im.data;const T=t+60;for(let x=0;x<430;x++){let v=Math.random()*.17;const u=x/430;for(const h of this.ch){const k=Math.abs(u-this.fx(h,T))/.013;if(k<3)v+=Math.exp(-k*k)*(h.p[Math.floor(T*5)%h.p.length]?1:.16);}for(const s of this.sweeps){const k=Math.abs(u-s.x)/.012;if(k<2)v=Math.max(v,2);}const i=x*4;if(v>=2){d[i]=220;d[i+1]=74;d[i+2]=51;}else{d[i]=12+v*235;d[i+1]=30+v*170;d[i+2]=38+v*42;}d[i+3]=255;}c.putImageData(im,0,0);},
  finish(e){if(this.over)return;this.over=.001;this.end=e;Audio_.radio(0,false);sfx(e==='ok'?'good':'bad');},
  update(dt){const I=Input,{x0,w:ww}=this.geo();this.t+=dt;if(this.over){this.over+=dt;if(this.over>1.5&&this.cb){const cb=this.cb;this.cb=null;Audio_.stopLoops();cb({ok:this.end==='ok',end:this.end,clean:this.exp<.34});}return;}
    this.left-=dt;this.mt-=dt;const kx=(I.k('KeyD','ArrowRight')?1:0)-(I.k('KeyA','ArrowLeft')?1:0);if(kx)this.x=clamp(this.x+kx*330*dt,x0,x0+ww);else if(this.lm!==I.mx&&(!TOUCH||I.down))this.x=clamp(I.mx,x0,x0+ww);this.lm=I.mx;this.on=!(I.k('Space')||!TOUCH&&I.down);
    this.acc+=dt*42;while(this.acc>1){this.acc--;this.row(this.t);}
    const u=(this.x-x0)/ww,w=.028*D().sig*(1+G.sk.segnali*.13);let best=0,who=null;for(const c of this.ch){const k=Math.abs(u-this.fx(c,this.t+60))/w,q=k<1?1:k<2.2?1-(k-1)/1.2:0;if(q>best){best=q;who=c;}}this.tune=best;this.who=who;this.w=w;
    const pu=who?who.p[Math.floor((this.t+60)*5)%who.p.length]:0;Audio_.radio(best*(pu?1:.35),this.on);if(this.on&&who&&best>.35){if(who.real)this.q+=best*dt/29;else{this.q=Math.max(0,this.q-dt/40);if(best>.8&&this.mt<=0){this.msg=tx('radio.update.1');this.mt=1.6;}}}
    /* spazzamento */
    this.nextS-=dt;if(this.nextS<=0){const l=this.r.chance(.5);this.sweeps.push({x:l?0:1,v:(l?1:-1)*this.r.range(.26,.38)/D().sig*(1-G.sk.segnali*.05)});this.nextS=this.r.range(4.5,8)*D().sig;sfx('huh');}
    for(const s of this.sweeps){s.x+=s.v*dt;if(this.on&&Math.abs(s.x-u)<.024){this.exp+=dt*2.6*D().dmg;if(this.mt<=0){this.msg=tx('radio.update.4',TOUCH?tx('radio.update.2'):tx('radio.update.3'));this.mt=1;sfx('alarm');}}}this.sweeps=this.sweeps.filter(s=>s.x>-.1&&s.x<1.1);
    if(this.q>=1){this.q=1;this.finish('ok');}else if(this.exp>=1)this.finish('scoperto');else if(this.left<=0)this.finish('tempo');},
  draw(ctx){const t=this.t;drawDesk(ctx,t);const{x0,y0,w,h}=this.geo(),R=x0+w,B=y0+h,px=x0-60,py=y0-80,pw=w+120,ph=h+200;
    ctx.fillStyle='#1b2529';ctx.beginPath();ctx.roundRect(px,py,pw,ph,18);ctx.fill();const g=ctx.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#0a1216';ctx.lineWidth=3;ctx.stroke();for(const[x,y]of[[px+22,py+22],[px+pw-22,py+22],[px+22,py+ph-22],[px+pw-22,py+ph-22]]){ctx.fillStyle='#53646a';ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();ctx.strokeStyle='#1b2529';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-4,y-3);ctx.lineTo(x+4,y+3);ctx.stroke();}
    ctx.imageSmoothingEnabled=true;ctx.drawImage(this.wf,x0,y0,w,h);ctx.strokeStyle='#0a1216';ctx.lineWidth=6;ctx.strokeRect(x0-3,y0-3,w+6,h+6);
    ctx.fillStyle='rgba(6,16,20,.0)';ctx.font='500 13px "Barlow"';ctx.textAlign='center';for(let i=0;i<=10;i++){ctx.fillStyle=PAL.mute;ctx.fillRect(x0+i*w/10-.5,y0-12,1,9);ctx.fillText((4.2+i*.35).toFixed(2),x0+i*w/10,y0-16);}
    for(const s of this.sweeps){const x=x0+s.x*w,gg=ctx.createLinearGradient(x-40,0,x+40,0);gg.addColorStop(0,'rgba(220,74,51,0)');gg.addColorStop(.5,'rgba(220,74,51,.6)');gg.addColorStop(1,'rgba(220,74,51,0)');ctx.fillStyle=gg;ctx.fillRect(Math.max(x0,x-40),y0,Math.min(80,x0+w-x+40),h);}
    const bw=this.w?this.w*w:24,col=!this.on?'#7a8a8d':this.tune>.6?(this.who.real?PAL.green:PAL.red):PAL.yellow;ctx.strokeStyle=col;ctx.lineWidth=3;ctx.strokeRect(this.x-bw,y0+2,bw*2,h-4);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(this.x,y0-2);ctx.lineTo(this.x-9,y0-15);ctx.lineTo(this.x+9,y0-15);ctx.fill();
    /* impronta cercata */
    ctx.textAlign='left';ctx.fillStyle=PAL.bone;ctx.font='500 17px "Barlow"';ctx.fillText(tx('radio.draw.1'),x0,y0-40);const p=this.ch[this.real].p;for(let i=0;i<30;i++){ctx.fillStyle=p[(Math.floor(t*5)+i)%p.length]?PAL.yellow:'#2b3a40';ctx.fillRect(x0+160+i*11,y0-53,9,16);}
    ctx.textAlign='right';ctx.fillStyle=this.left<15?PAL.red:PAL.bone;ctx.fillText(tx('radio.draw.2',Math.ceil(this.left)),R,y0-40);ctx.textAlign='left';
    const bl=(w-40-(TOUCH&&COMPACT?100:0))/2,bar=(x,l,v,c)=>{ctx.fillStyle=PAL.bone;ctx.font='500 16px "Barlow"';ctx.fillText(l,x,B+32);ctx.fillStyle='#0d181c';ctx.fillRect(x,B+42,bl,14);ctx.fillStyle=c;ctx.fillRect(x,B+42,bl*clamp(v,0,1),14);};bar(x0,tx('radio.draw.3',Math.floor(this.q*100)),this.q,PAL.green);bar(x0+bl+40,tx('radio.draw.4'),this.exp,PAL.red);
    ctx.font='500 17px "Barlow Condensed"';ctx.fillStyle='#bfe3d5';const n=Math.floor(this.q*this.words.length);ctx.fillText(this.words.slice(Math.max(0,n-13),n).join(' ')||'...',x0,B+84);
    ctx.textAlign='center';if(this.mt>0){ctx.fillStyle=PAL.yellow;ctx.font='500 18px "Barlow"';ctx.fillText(this.msg,W/2,B+112);}if(!TOUCH){ctx.font='500 15px "Barlow"';ctx.fillStyle='rgba(236,227,207,.85)';ctx.fillText(tx('radio.draw.5'),W/2,680);}
    if(this.over){ctx.fillStyle=`rgba(6,13,17,${clamp(this.over,0,1)*.85})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=this.end==='ok'?PAL.yellow:PAL.red;ctx.font='italic 700 60px "Bodoni Moda"';ctx.fillText({ok:tx('radio.draw.6'),scoperto:tx('radio.draw.7'),tempo:tx('radio.draw.8')}[this.end],W/2,H/2);}}
};
