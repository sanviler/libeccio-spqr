/* risorsa: un valore 0-100 con soglie, effetti e crisi a zero. Da Lucidita' (Oiccebil's Mystery) e Morale (Arrrrr!!)
   const morale=risorsa({id:'morale',nome:'Ciurma',inizio:70,
     ora:-.34,                       quanto cambia ogni ora
     minimoCaso:60,                  valore minimo all'inizio di un caso
     eventi:{riposo:10,arresto:6,cattura:-8},   cambi fissi, per nome di evento del core
     soglie:[{sotto:30,h:'La ciurma brontola',x:'...'}],   dalla piu' alta alla piu' bassa; si raccontano una volta, finche' non si risale
     zero:async()=>{...},            crisi; true = il gioco ha preso il controllo. Se non rialza il valore, risale da solo a 40
     missioni:['infil','radio']});   dove mostrare l'indicatore anche in missione
   morale.v()  morale.piu(d)  morale.grado()  0 = sopra ogni soglia, poi 1, 2, 3... */
function risorsa(o){const S0=o.soglie||[],ini=o.inizio??100;
  const R={v:()=>G&&G.ext[o.id]!==undefined?G.ext[o.id]:ini,grado:(v=R.v())=>S0.filter(q=>v<q.sotto).length,piu(d){if(G)G.ext[o.id]=clamp(Math.round((R.v()+d)*100)/100,0,100);}};
  const visto=o.id+'Visto';
  quando('carriera',()=>{G.ext[o.id]=ini;G.ext[visto]=0;});
  quando('migra',()=>{if(G.ext[o.id]===undefined)G.ext[o.id]=ini;});
  if(o.minimoCaso)quando('caso',()=>{G.ext[o.id]=Math.max(o.minimoCaso,R.v());});
  if(o.ora)quando('tempo',({ore})=>R.piu(ore*o.ora));
  for(const k in o.eventi||{})quando(k,()=>R.piu(o.eventi[k]));
  quando('dopo',async()=>{if(R.v()<=0&&o.zero){if(await o.zero(R)===true)return true;if(R.v()<=0)G.ext[o.id]=40;G.ext[visto]=R.grado();return;}
    if(C().over)return;const g=R.grado();if(g>(G.ext[visto]||0)&&S0[g-1].h){G.ext[visto]=g;await modal(`<p class="mute">${esc(o.nome)} ${Math.ceil(R.v())} su 100</p><h2>${esc(S0[g-1].h)}</h2><p>${esc(S0[g-1].x)}</p>`,[{t:tx('comune.avanti'),c:'pri'}],'tel bad');}else G.ext[visto]=g;});
  const tinta=()=>{const g=R.grado();return g>=2||g&&g===S0.length?'red':g?'yel':'';};
  aggiungi('barra',()=>`<span class="st">${esc(o.nome)} <b class="${tinta()}">${Math.ceil(R.v())}</b></span>`);
  if(o.missioni)quando('disegno',({tipo,M,ctx})=>{if(!G||M.over||!o.missioni.includes(tipo))return;const w=COMPACT?200:250,x=W/2-w/2,y=o.y??(COMPACT?H-40:24);ctx.save();ctx.globalAlpha=.88;ctx.fillStyle=PAL.deep;ctx.fillRect(x,y,w,28);ctx.globalAlpha=1;ctx.textAlign='left';ctx.font='500 14px "Barlow"';ctx.fillStyle=PAL.bone;ctx.fillText(o.nome,x+12,y+19);const u=ctx.measureText(o.nome).width+24,b=w-u-12;ctx.fillStyle=PAL.line;ctx.fillRect(x+u,y+9,b,11);ctx.fillStyle={red:PAL.red,yel:PAL.yellow}[tinta()]||PAL.green;ctx.fillRect(x+u,y+9,b*R.v()/100,11);ctx.restore();});
  return R;}
