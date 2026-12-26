/* LIBECCIO - utilita' di base */
let $=(s,r=document)=>r.querySelector(s);
let TAU=Math.PI*2;
let clamp=(v,a,b)=>v<a?a:v>b?b:v;
let lerp=(a,b,t)=>a+(b-a)*t;
let dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
let angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
let smooth=t=>t*t*(3-2*t);
/* generatore deterministico: ogni caso e ogni edificio sono riproducibili dal seme */
class RNG{
  constructor(seed){this.s=(seed>>>0)||1;}
  next(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
  int(a,b){return a+Math.floor(this.next()*(b-a+1));}
  range(a,b){return a+this.next()*(b-a);}
  pick(a){return a[Math.floor(this.next()*a.length)];}
  chance(p){return this.next()<p;}
  shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(this.next()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
}
let hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
let newSeed=()=>(Math.random()*4294967295)>>>0;
let esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let W=1280,H=720; /* risoluzione logica del disegno; nelle missioni su telefono segue le proporzioni dello schermo */
/* TOUCH: comandi a dito. COMPACT: schermo piccolo, interfaccia fluida invece che scalata */
let TOUCH=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches),COMPACT=false;
/* Safari prima della 16 non ha roundRect */
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};

/* ---- input ---- */
let Input={keys:{},pressed:{},mx:W/2,my:H/2,down:false,clicked:false,ax:0,ay:0,am:0,
  k(...c){return c.some(x=>this.keys[x]);},
  hit(...c){return c.some(x=>this.pressed[x]);},
  flush(){this.pressed={};this.clicked=false;},
  reset(){this.ax=this.ay=this.am=0;this.keys={};this.pressed={};this.down=this.clicked=false;}};

/* ---- salvataggi: localStorage quando c'e', altrimenti memoria ---- */
let Store={mem:{},ok:true,
  get(k){try{const v=localStorage.getItem(GIOCO.salvataggi+k);return v?JSON.parse(v):(this.mem[k]||null);}catch(e){this.ok=false;return this.mem[k]?JSON.parse(JSON.stringify(this.mem[k])):null;}},
  set(k,v){this.mem[k]=JSON.parse(JSON.stringify(v));try{localStorage.setItem(GIOCO.salvataggi+k,JSON.stringify(v));}catch(e){this.ok=false;}},
  del(k){delete this.mem[k];try{localStorage.removeItem(GIOCO.salvataggi+k);}catch(e){this.ok=false;}}};
let Opt=Object.assign({music:.6,sfx:.8,shake:true,fx:true},Store.get('opt')||{});
let saveOpt=()=>Store.set('opt',Opt);
