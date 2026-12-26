(()=>{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],R=document.documentElement,B=document.body;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- images that form from, and blow away as, sand ---- */
const FS=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 res,sa,sb,fa,fb,m;uniform float t,p,ia;uniform vec3 sand;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb4(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.03+7.1;a*=.5;}return s;}
vec2 cov(vec2 u,vec2 s,vec2 f){float r=res.x/res.y,i=s.x/s.y;vec2 k=r>i?vec2(1.,i/r):vec2(r/i,1.);k*=.965;return u*k+(1.-k)*vec2(f.x,1.-f.y);}
void main(){vec2 u=v+m*.008;float ar=res.x/res.y;vec2 q=vec2(u.x*ar,u.y);
 float d=fb4(q*3.2)*.55+h(floor(gl_FragCoord.xy/1.7))*.17+(1.-u.x)*.0+u.x*.34;
 float e=p*1.32-.12;float k=smoothstep(e-.13,e+.05,d); /* 1 = still old image */
 float zone=4.*k*(1.-k);
 vec2 w=vec2(zone*.09+(1.-k)*.0,zone*(fb4(q*5.+t*.6)-.5)*.12);
 vec3 a=texture2D(A,cov(u-w,sa,fa)).rgb;if(ia<.5)a=sand;
 vec3 b=texture2D(B,cov(u+w*.5,sb,fb)).rgb;
 vec3 c=mix(b,a,k);
 float g=h(gl_FragCoord.xy+floor(t*24.));
 c=mix(c,sand*(.65+.7*g),zone*.75*step(.32,g+zone*.25));
 float band=smoothstep(.62,.0,v.y);
 float st=fb4(vec2(q.x*1.6-t*.42,q.y*7.+sin(q.x*1.5+t*.2)*.35));float hz=smoothstep(.5,.86,st)*band;
 c=mix(c,mix(c,sand,.55),hz*.42);
 vec2 gq=vec2(q.x*130.-t*30.,q.y*130.+sin(t*.7+q.x*4.)*2.);vec2 gi=floor(gq);float gh=h(gi);
 float gr=step(.988-hz*.02-zone*.03,gh)*smoothstep(.34,.0,length((fract(gq)-.5-(vec2(h(gi+3.),h(gi+9.))-.5)*.4)*vec2(.55,1.4)));c+=gr*sand*.55*(smoothstep(.75,.1,v.y)+zone*.6);
 c+=(g-.5)*.035;gl_FragColor=vec4(c,1.);}`;
class Sand{
 constructor(el){this.el=el;this.ids=el.dataset.imgs.split(' ');this.foc=el.dataset.foc.split(' ').map(s=>s.split(',').map(v=>v/100));this.i=0;this.tex={};this.p=1;this.q=null;this.m=[0,0];this.mt=[0,0];
  const c=this.c=document.createElement('canvas');c.setAttribute('aria-hidden','true');
  const g=this.g=c.getContext('webgl',{antialias:false,powerPreference:'low-power'});
  if(!g||calm){this.g=null;this.fallback=true;return}
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
  this.u={};for(const k of ['A','B','res','sa','sb','fa','fb','m','t','p','ia','sand'])this.u[k]=g.getUniformLocation(P,k);
  g.uniform1i(this.u.A,0);g.uniform1i(this.u.B,1);
  this.blank=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.blank);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([0,0,0]));
  c.addEventListener('webglcontextlost',()=>{this.c.remove();this.g=null;this.fallback=true;this.img(this.i)});
  this.sand=[.83,.63,.41];
  new ResizeObserver(()=>this.size()).observe(el);
  new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;this.kick()}).observe(el);
  document.addEventListener('visibilitychange',()=>this.kick());
  addEventListener('pointermove',e=>{this.mt=[e.clientX/innerWidth-.5,.5-e.clientY/innerHeight]},{passive:true});
  const intro='in' in el.dataset;
  this.load(0).then(()=>{this.a=intro?null:0;this.b=0;this.p=intro?.2:1;this.dur=2.4;el.append(c);this.size();this.ready=true;this.kick();
   if(this.q!=null&&this.q!==0){const z=this.q;this.q=null;this.to(z)}
   if(el.dataset.auto)setInterval(()=>{if(this.vis&&!document.hidden)this.to((this.i+1)%this.ids.length)},+el.dataset.auto)});
 }
 img(i){const im=$('img',this.el);im.removeAttribute('srcset');im.src=this.el.dataset.base+this.ids[i]+'.webp';im.style.objectPosition=this.foc[i].map(v=>v*100+'%').join(' ')}
 load(i){return this.tex[i]??=new Promise(ok=>{const im=new Image();im.onload=()=>{const g=this.g;if(!g)return;const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);x.s=[im.naturalWidth,im.naturalHeight];ok(this.tex[i].x=x)};im.src=this.el.dataset.base+this.ids[i]+'.webp'})}
 size(){const d=Math.min(devicePixelRatio||1,1.5),w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!this.g)return;this.c.width=w*d;this.c.height=h*d;this.g.viewport(0,0,w*d,h*d);if(this.ready)this.draw(performance.now())}
 to(i){if(i===this.i&&this.q==null)return;if(this.fallback){this.i=i;return this.img(i)}
  if(!this.ready||this.p<1){this.q=i;return}
  this.q=null;this.i=i;this.want=i;this.load(i).then(()=>{if(this.want!==i)return;this.a=this.b;this.b=i;this.p=0;this.dur=this.el.dataset.auto?2.4:1.25;this.kick()});}
 kick(){if(!this.run&&this.vis&&!document.hidden&&this.g&&this.ready){this.run=true;this.l=performance.now();requestAnimationFrame(t=>this.tick(t))}}
 tick(t){if(!this.vis||document.hidden||!this.g){this.run=false;return}
  const dt=Math.min(.1,(t-this.l)/1000);this.l=t;if(this.p<1){this.p=Math.min(1,this.p+dt/this.dur);if(this.p>=1&&this.q!=null){const z=this.q;this.q=null;if(z!==this.i)this.to(z)}}
  for(const k of [0,1])this.m[k]+=(this.mt[k]-this.m[k])*.04;this.draw(t);requestAnimationFrame(t=>this.tick(t))}
 draw(t){const g=this.g,u=this.u,B=this.tex[this.b].x,A=this.a==null?this.blank:this.tex[this.a].x;if(!B)return;
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,B);
  g.uniform2f(u.res,this.c.width,this.c.height);g.uniform2fv(u.sa,A.s||[1,1]);g.uniform2fv(u.sb,B.s);g.uniform2fv(u.fa,this.foc[this.a??0]);g.uniform2fv(u.fb,this.foc[this.b]);
  g.uniform2fv(u.m,this.m);g.uniform1f(u.t,(t/1000)%600);g.uniform1f(u.p,this.p<1?this.p*this.p*(3-2*this.p):1);g.uniform1f(u.ia,this.a==null?0:1);g.uniform3fv(u.sand,this.sand);g.drawArrays(g.TRIANGLES,0,3)}
}
const sands=$$('.sand').map(e=>{try{return e._s=new Sand(e)}catch(x){console.warn(x);return null}});
const pick=$('.sand[data-pick]')?._s;

/* ---- header ---- */
const top=$('.top');let ly=scrollY;
const menu=$('.menu');const setMenu=o=>{R.classList.toggle('nav-open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>setMenu(!R.classList.contains('nav-open'));addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});$$('#nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
const spt=$('.spt'),lab=()=>spt.textContent=R.classList.contains('spoil')?spt.dataset.off:spt.dataset.on;lab();
spt.onclick=()=>{const o=R.classList.toggle('spoil');try{localStorage.spoil=o?'1':'0'}catch(e){}if(!o)$$('.sp.open').forEach(s=>s.classList.remove('open'));lab();setMenu(false);onScroll()};
$$('.sp-btn').forEach(b=>b.onclick=()=>{b.parentNode.classList.add('open')});
/* language switch keeps the place */
$('.lang').addEventListener('click',e=>{e.currentTarget.hash=location.hash;if(B.classList.contains('p-share')&&window.cardQuery)e.currentTarget.search=window.cardQuery()});

/* ---- scroll scenes ---- */
const tri=$('.tri'),tl=$$('.tri-l'),ring=$('.ring'),yr=$('.yr'),sg=$('.sg'),ctr=$('.ctr b'),eras=$$('.era'),pts=$$('.pt a'),idx=$$('.idx a');
const fmt=n=>(n<0?'−':n>0?'+':'')+Math.abs(Math.round(n)).toLocaleString('en-US');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),es=x=>x*x*(3-2*x);
let cur=-1,shown=-10400,goal=-10400,glab='',raf;
function count(){raf=0;const d=goal-shown;shown=Math.abs(d)<1||calm?goal:shown+d*.12;ctr.textContent=(shown===goal&&glab)||fmt(shown);if(shown!==goal)raf=requestAnimationFrame(count)}
function onScroll(){const y=scrollY,H=innerHeight;
 if(Math.abs(y-ly)>6){top.classList.toggle('hide',y>ly&&y>120);ly=y}
 if(tri){const r=tri.getBoundingClientRect();if(r.top<H&&r.bottom>0){const s=cl(-r.top/(r.height-H))*2.35;const M=Math.hypot(innerWidth/2,H*.6);let rr=0,ro=0;
  tl.forEach((l,i)=>{const g=i?es(cl((s-(i-1)*1.05-.3)/.75)):1,out=i<2?cl((s-i*1.05-.3)/.45):0,inn=i?cl((s-(i-1)*1.05-.8)/.25):1;
   l.style.setProperty('--r',i?g*M*1.02+'px':'200%');l.style.setProperty('--o',Math.min(inn,1-out));l.style.setProperty('--z',1.14-.1*cl(s-(i-1)*1.05-.2));l.style.pointerEvents=i&&g<.5?'none':'';l.style.visibility=i&&g<=0?'hidden':'';
   if(i&&g>0&&g<1){rr=g*M*1.02;ro=1-Math.max(0,g-.8)*5}});
  ring.style.width=ring.style.height=rr*2+'px';ring.style.opacity=ro}}
 if(yr){const r=sg.getBoundingClientRect();const k=es(cl((H*.55-r.top)/(H*.9)));yr.textContent=fmt(+yr.dataset.from+(yr.dataset.to-yr.dataset.from)*k)}
 if(eras.length){let b=0;eras.forEach((e,i)=>{if(e.getBoundingClientRect().top<H*.55)b=i});if(b!==cur){cur=b;pick?.to(b);B.classList.toggle('rt',b%2==1&&scrollY>H*.4);goal=+eras[b].dataset.y;glab=eras[b].dataset.lab||'';if(!raf)raf=requestAnimationFrame(count);let part='before';eras.forEach((e,i)=>{if(i<=b&&e.id)part=e.id});pts.forEach(a=>a.classList.toggle('on',a.hash==='#'+part))}}
 if(idx.length&&!(matchMedia('(hover:hover)').matches&&hov)){let b=0,bd=1e9;idx.forEach((a,i)=>{const r=a.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-H*.42);if(d<bd){bd=d;b=i}});act(b)}
}
let hov=false,on=-1;function act(i){if(on===i)return;on=i;idx.forEach((a,k)=>a.classList.toggle('on',k===i));pick?.to(+idx[i].dataset.k)}
idx.forEach((a,i)=>{a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hov=true;act(i)}});a.addEventListener('focus',()=>{act(i)})});
$('.idx')?.addEventListener('pointerleave',()=>hov=false);
let q;addEventListener('scroll',()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;onScroll()})}},{passive:true});addEventListener('resize',onScroll);onScroll();
const slv=$('.slv');if(slv){slv.children[0].classList.add('on');if(!calm)setInterval(()=>{if(innerWidth>800&&!slv.matches(':hover,:focus-within')){const a=$('.on',slv),b=a.nextElementSibling||slv.firstElementChild;a.classList.remove('on');b.classList.add('on')}},2800)}

/* ---- home card ---- */
const mk=$('#mkt');mk?.addEventListener('input',()=>$('#mkp').textContent=mk.value);

/* ---- wind, off until asked ---- */
let ac,gn;$('.wind').onclick=e=>{const b=e.currentTarget,o=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',o);
 if(!ac){ac=new (window.AudioContext||webkitAudioContext)();const n=ac.sampleRate*6,buf=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[n-4000+i]*(1-i/4000)}
  const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopEnd=(n-4000)/ac.sampleRate;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.09;lg.gain.value=230;lf.connect(lg).connect(f.frequency);gn=ac.createGain();gn.gain.value=0;s.connect(f).connect(gn).connect(ac.destination);s.start();lf.start()}
 ac.resume();gn.gain.setTargetAtTime(o?.55:0,ac.currentTime,.8)};
})();
