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
   if(el.dataset.auto)this.au=setInterval(()=>{if(this.vis&&!document.hidden){const n=(this.i+1)%this.ids.length;this.to(n);this.on?.(n)}},+el.dataset.auto)});
 }
 hold(){clearInterval(this.au);this.el.parentNode.style.setProperty('--d','0s')}
 img(i){const im=$('img',this.el);im.removeAttribute('srcset');im.src=this.el.dataset.base+this.ids[i]+'.webp';im.style.objectPosition=this.foc[i].map(v=>v*100+'%').join(' ')}
 load(i){return this.tex[i]??=new Promise(ok=>{const im=new Image();im.onload=()=>{const g=this.g;if(!g)return;const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const [k,v] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);x.s=[im.naturalWidth,im.naturalHeight];ok(this.tex[i].x=x)};im.src=this.el.dataset.base+this.ids[i]+'.webp'})}
 size(){const d=Math.min(devicePixelRatio||1,2),w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!this.g)return;this.c.width=w*d;this.c.height=h*d;this.g.viewport(0,0,w*d,h*d);if(this.ready)this.draw(performance.now())}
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

const UI=JSON.parse($('#ui').textContent),fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const vt=f=>document.startViewTransition&&!calm&&!document.hidden?document.startViewTransition(f):(f(),null);
const seen=(el,f,o={threshold:.35})=>new IntersectionObserver(e=>f(e[0].isIntersecting),o).observe(el);
const pressIn=(l,k)=>l.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));

/* portraits grow into the next page */
$$('.tile,.rel a,.pn a').forEach(a=>a.addEventListener('click',()=>{const im=$('img',a),f=$('.frame');if(f)f.style.viewTransitionName='none';$$('.tile img').forEach(i=>i.style.viewTransitionName='');im.style.viewTransitionName='hero'}));
addEventListener('pageshow',e=>{if(e.persisted){$$('.tile img,.rel img,.pn img').forEach(i=>i.style.viewTransitionName='');const f=$('.frame');if(f)f.style.viewTransitionName=''}});

/* hero and character frame: thumbnails switch the picture through sand */
$$('.hero[data-show],.ch-p[data-show]').forEach(box=>{const s=$('.sand',box)._s,bs=$$('[data-k]',box),now=$('.now',box);if(!s||!bs.length)return;
 const set=k=>{bs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k));const b=bs.find(b=>+b.dataset.k===k);if(b)now.textContent=b.dataset.c};
 s.on=set;bs.forEach(b=>b.onclick=()=>{s.hold();s.to(+b.dataset.k);set(+b.dataset.k)});set(0)});

/* wall: tilt, second look, filter */
$$('.tile').forEach(t=>{let al;
 const look=()=>{if(al||!t.dataset.alt)return;al=new Image();al.className='alt-i';al.alt='';al.style.objectPosition=t.dataset.pos;al.onload=()=>al.classList.add('ok');al.src=t.dataset.alt;$('img',t).after(al)};
 t.addEventListener('focus',look);if(!fine)return;t.addEventListener('pointerenter',look);
 t.addEventListener('pointermove',e=>{if(calm)return;const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;t.style.cssText=`--rx:${(.5-y)*11}deg;--ry:${(x-.5)*13}deg;--mx:${x*100}%;--my:${y*100}%`});t.addEventListener('pointerleave',()=>t.style.cssText='')});
$$('.chips:not(.flt)').forEach(c=>{const bs=$$('button',c),ts=$$('.tile',c.closest('.wrap'));bs.forEach((b,k)=>b.onclick=()=>{ts.forEach(t=>t.style.viewTransitionName='t-'+t.dataset.id);const v=vt(()=>{pressIn(bs,k);ts.forEach(t=>t.classList.toggle('off',!!b.dataset.f&&t.dataset.f!==b.dataset.f))});const done=()=>ts.forEach(t=>t.style.viewTransitionName='');v?v.finished.finally(done):done();window.mapPick?.(b.dataset.f)})});

/* film pictures you can scrub through */
$$('.scrub').forEach(a=>{const fr=$('.fr',a),ids=a.dataset.imgs.split(' '),fo=a.dataset.foc.split(' '),tk=$$('.tk i',a);let k=0,im=$('img',fr),tm,warm=false;tk[0].classList.add('on');
 const src=i=>a.dataset.base+ids[i]+'-s.webp',heat=()=>{if(!warm){warm=true;ids.forEach((_,i)=>{new Image().src=src(i)})}};
 const go=i=>{if(i===k)return;k=i;tk.forEach((t,n)=>t.classList.toggle('on',n===i));const n=new Image();n.alt='';n.className='nxt';n.style.objectPosition=fo[i].split(',').map(v=>v+'%').join(' ');n.onload=()=>{if(k!==i)return;const old=$$('img',fr);old.at(-1).after(n);const rm=()=>old.forEach(o=>o.remove());n.addEventListener('animationend',rm,{once:true});if(calm)rm()};n.src=src(i)};
 const at=e=>{const r=fr.getBoundingClientRect();go(Math.min(ids.length-1,Math.max(0,Math.floor((e.clientX-r.left)/r.width*ids.length))))};
 fr.addEventListener('pointerenter',heat);fr.addEventListener('pointermove',at);
 if(!calm&&!fine)seen(a,v=>{clearInterval(tm);if(v)tm=setInterval(()=>go((k+1)%ids.length),1500)},{threshold:.6});fr.addEventListener('pointerdown',()=>clearInterval(tm))});

/* saga accordion */
const acc=$('.acc');if(acc){acc.children[7].classList.add('on');let v=false;seen(acc,x=>v=x);if(!calm)setInterval(()=>{if(v&&innerWidth>760&&!acc.matches(':hover,:focus-within')){const a=$('.on',acc),b=a.nextElementSibling||acc.firstElementChild;a.classList.remove('on');b.classList.add('on')}},2600)}

/* home card */
const mk=$('#mkt');if(mk){mk.addEventListener('input',()=>$('#mkp').textContent=mk.value);const bs=$$('.mk-b button');bs.forEach((b,k)=>b.onclick=()=>{pressIn(bs,k);$('.mk-f [name=bg]').value=b.dataset.bg;const im=$('.mk-card img');vt(()=>{im.removeAttribute('srcset');im.src=b.dataset.src;im.style.objectPosition=b.dataset.pos;return im.decode?.().catch(()=>{})})})}

/* trailers load only when asked */
const play=(a,v=a.dataset.v,st=a.dataset.st,en=a.dataset.en)=>{const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0&playsinline=1&hl=${a.dataset.hl}${+st?'&start='+st:''}${en?'&end='+en:''}`;f.title=a.dataset.t;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';$('iframe',a)?.remove();a.append(f);a.removeAttribute('href')};
$$('.yt').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();if(!$('iframe',a))play(a)}));
$$('.tr').forEach(t=>{const bs=$$('.tr-b button',t),a=$('.yt',t);bs.forEach((b,k)=>b.onclick=()=>{pressIn(bs,k);play(a,b.dataset.v,0,'')})});

/* film tabs on a character page */
const tabs=$('.tabs');if(tabs){const ts=$$('button',tabs),ps=$$('.pan');const sel=n=>{ts.forEach(t=>{const o=t.dataset.n===n;t.setAttribute('aria-selected',o);t.tabIndex=o?0:-1});ps.forEach(p=>{p.hidden=p.dataset.n!==n;if(p.hidden)$$('iframe',p).forEach(f=>f.remove())})};
 ts.forEach((t,i)=>{t.onclick=()=>sel(t.dataset.n);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const z=ts[(i+d+3)%3];z.focus();sel(z.dataset.n)}}});sel(tabs.dataset.first)}

/* scene explorer */
$$('.stage').forEach(st=>{const s=$('.sand',st)._s,bs=$$('.strip button',st),cs=$$('.caps li',st),pp=$('.pp',st),scr=$('.scr',st),n=bs.length;let k=0,on=!calm,vis=false,hov=false,tm;
 const arm=()=>{clearTimeout(tm);const go=on&&vis&&!hov;st.classList.toggle('playing',go);if(go)tm=setTimeout(()=>show((k+1)%n),5500)};
 const show=i=>{k=(i+n)%n;s?.to(k);pressIn(bs,k);cs.forEach((c,j)=>c.classList.toggle('on',j===k));const sp=$('.strip',st),b=bs[k];sp.scrollTo({left:b.offsetLeft-sp.offsetLeft-sp.clientWidth/2+b.clientWidth/2,behavior:'smooth'});st.classList.remove('playing');void st.offsetWidth;arm()};
 const stop=()=>{on=false;pp.textContent=pp.dataset.b;arm()};
 bs.forEach((b,i)=>b.addEventListener('click',()=>{stop();show(i)}));$('.pr',st).onclick=()=>{stop();show(k-1)};$('.nx',st).onclick=()=>{stop();show(k+1)};
 pp.onclick=()=>{on=!on;pp.textContent=on?pp.dataset.a:pp.dataset.b;on?show(k+1):arm()};if(!on)pp.textContent=pp.dataset.b;
 $('.sg-m',st).addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hov=true;arm()}});$('.sg-m',st).addEventListener('pointerleave',()=>{hov=false;arm()});
 let x0=null,moved=false;scr.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});scr.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>40){moved=true;stop();show(k+(e.clientX<x0?1:-1))}x0=null});
 $('.big-b',st).onclick=()=>{if(!moved){stop();view(bs,k,show)}};
 st.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){stop();show(k+d)}});
 pressIn(bs,0);seen(st,v=>{vis=v;arm()})});

/* viewer */
let lb,L=[],li=0,lcb;
const lshow=i=>{li=(i+L.length)%L.length;const b=L[li],d=b.dataset,im=$('img',lb);im.classList.remove('z');void im.offsetWidth;im.classList.add('z');im.src=d.src;im.alt=d.c;const inf=$('.inf',lb);inf.replaceChildren();const add=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;inf.append(e);return e};
 add('p',d.c);if(d.w){const w=add('div','','who');d.w.split(' ').forEach(k=>{const a=document.createElement('a');a.href=UI.h+'characters/'+k+'/';a.textContent=UI.names[k];w.append(a)})}
 if(UI.cards.includes(d.s))add('a',UI.card).href=UI.h+'share/?bg='+d.s;add('span',`${d.cr}  ${li+1}/${L.length}`,'cr');$$('.p,.n',lb).forEach(b=>b.hidden=L.length<2);lcb?.(li)};
function view(list,i,cb){if(!lb){lb=document.createElement('dialog');lb.className='lb';lb.innerHTML='<figure><img alt=""></figure><div class="inf"></div><button class="x"></button><button class="p">←</button><button class="n">→</button>';B.append(lb);const x=$('.x',lb);x.textContent=UI.close;x.onclick=()=>lb.close();const p=$('.p',lb),n=$('.n',lb);p.ariaLabel=UI.prev;n.ariaLabel=UI.next;p.onclick=()=>lshow(li-1);n.onclick=()=>lshow(li+1);
  lb.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.stopPropagation();lshow(li+d)}});const f=$('figure',lb);let x0;f.addEventListener('pointerdown',e=>{x0=e.clientX});f.addEventListener('dragstart',e=>e.preventDefault());f.addEventListener('pointerup',e=>{const d=e.clientX-x0;if(Math.abs(d)>40)lshow(li+(d<0?1:-1));else if(e.target===f)lb.close()})}
 L=list;lcb=cb;lb.showModal();lshow(i)}
$$('[data-g]:not(.strip)').forEach(g=>{const l=$$('.ph',g);l.forEach((b,i)=>b.addEventListener('click',()=>{if(!g.moved)view(l,i)}))});
/* rails can be dragged with the mouse */
$$('.rail').forEach(r=>{let x0=null,s0;r.addEventListener('pointerdown',e=>{r.moved=false;if(e.pointerType==='mouse'){x0=e.clientX;s0=r.scrollLeft}});addEventListener('pointermove',e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>5){r.moved=true;r.classList.add('drag')}r.scrollLeft=s0-d});addEventListener('pointerup',()=>{x0=null;r.classList.remove('drag')});r.addEventListener('dragstart',e=>e.preventDefault())});

/* relationship map: a small spring model */
const map=$('.map');if(map){const D=JSON.parse($('#ties').textContent),svg=$('svg',map),inf=$('.mapi');
 const P={leto:[20,31],jessica:[33,18],paul:[45,43],duncan:[31,53],gurney:[17,60],yueh:[8,40],chani:[46,74],stilgar:[29,78],kynes:[14,84],twins:[60,84],baron:[86,44],feyd:[72,51],rabban:[91,69],shaddam:[86,17],irulan:[69,24],mohiam:[52,13],alia:[59,62],scytale:[77,77]};
 const N=$$('.nd',map).map(el=>({el,id:el.dataset.id,x:0,y:0,vx:0,vy:0})),by=Object.fromEntries(N.map(n=>[n.id,n]));
 const E=Object.entries(D.ties).map(([k,t])=>{const [a,b]=k.split(' ');const l=document.createElementNS('http://www.w3.org/2000/svg','line');svg.append(l);return{a:by[a],b:by[b],t,l}});
 let W,H,cur='',drag=null,run=false,vis=false;
 const home=()=>{W=map.clientWidth;H=map.clientHeight;const m=W<620;N.forEach(n=>{const p=P[n.id];n.hx=(m?12+(p[1]-13)/71*76:p[0])/100*W;n.hy=(m?6+(p[0]-8)/83*85:p[1])/100*H;if(!n.set){n.set=1;n.x=W/2+(n.hx-W/2)*.2;n.y=H/2+(n.hy-H/2)*.2}});kick()};
 const step=()=>{let e=0;for(const n of N){if(n===drag)continue;n.fx=(n.hx-n.x)*.035;n.fy=(n.hy-n.y)*.035}
  for(const {a,b} of E){const dx=(b.x-a.x)-(b.hx-a.hx),dy=(b.y-a.y)-(b.hy-a.hy);if(a!==drag){a.fx+=dx*.012;a.fy+=dy*.012}if(b!==drag){b.fx-=dx*.012;b.fy-=dy*.012}}
  for(const n of N){if(n!==drag){n.vx=(n.vx+n.fx)*.84;n.vy=(n.vy+n.fy)*.84;n.x=Math.min(W-32,Math.max(32,n.x+n.vx));n.y=Math.min(H-44,Math.max(30,n.y+n.vy));e+=Math.abs(n.vx)+Math.abs(n.vy)}n.el.style.transform=`translate(${n.x}px,${n.y}px)`}
  for(const {a,b,l} of E){l.setAttribute('x1',a.x);l.setAttribute('y1',a.y);l.setAttribute('x2',b.x);l.setAttribute('y2',b.y)}return e};
 const loop=()=>{if(step()<.05&&!drag||!vis){run=false;return}requestAnimationFrame(loop)};
 const kick=()=>{if(calm){N.forEach(n=>{if(n!==drag){n.x=n.hx;n.y=n.hy}});step();return}if(!run&&vis){run=true;requestAnimationFrame(loop)}};
 const pickN=id=>{if(cur===id)return;cur=id;const near=new Set([id]);const list=[];E.forEach(e=>{const o=e.a.id===id?e.b:e.b.id===id?e.a:null;e.l.classList.toggle('on',!!o);if(o){near.add(o.id);list.push([o.id,e.t])}});N.forEach(n=>{n.el.classList.toggle('far',!near.has(n.id));n.el.setAttribute('aria-pressed',n.id===id)});
  const c=D.c[id],h=document.createElement('h3'),p=document.createElement('p'),u=document.createElement('ul'),a=document.createElement('a');h.textContent=c.n;p.textContent=c.l;a.textContent=D.more;a.href=c.u;a.className='btn';list.forEach(([o,t])=>{const li=document.createElement('li'),b=document.createElement('button'),s=document.createElement('span');b.type='button';b.append(D.c[o].n,s);s.textContent=t;b.onclick=()=>pickN(o);li.append(b);u.append(li)});inf.replaceChildren(h,p,u,a)};
 N.forEach(n=>{n.el.addEventListener('pointerdown',e=>{drag=n;n.el.setPointerCapture(e.pointerId);const r=map.getBoundingClientRect();n.ox=n.x-(e.clientX-r.left);n.oy=n.y-(e.clientY-r.top);pickN(n.id);kick()});
  n.el.addEventListener('pointermove',e=>{if(drag!==n)return;const r=map.getBoundingClientRect();n.x=Math.min(W-26,Math.max(26,e.clientX-r.left+n.ox));n.y=Math.min(H-40,Math.max(26,e.clientY-r.top+n.oy));n.vx=n.vy=0;if(calm)step()});
  const up=()=>{if(drag===n){drag=null;kick()}};n.el.addEventListener('pointerup',up);n.el.addEventListener('pointercancel',up);n.el.addEventListener('click',()=>pickN(n.id))});
 new ResizeObserver(home).observe(map);seen(map,v=>{vis=v;kick()},{threshold:.1});home();pickN('paul')}

/* ---- scroll ---- */
const ctr=$('.ctr b'),eras=$$('.era'),pts=$$('.tl-p a'),rng=$('.tl input'),fs=$$('.film'),sub=$$('.sub a');
const fmt=n=>(n<0?'−':n>0?'+':'')+Math.abs(Math.round(n)).toLocaleString('en-US');
let cur=-1,shown=-10400,goal=-10400,glab='',raf,sliding=0;
function count(){raf=0;const d=goal-shown;shown=Math.abs(d)<1||calm?goal:shown+d*.12;ctr.textContent=(shown===goal&&glab)||fmt(shown);if(shown!==goal)raf=requestAnimationFrame(count)}
const era=b=>{if(b===cur)return;cur=b;pick?.to(b);eras.forEach((e,i)=>e.classList.toggle('on',i===b));goal=+eras[b].dataset.y;glab=eras[b].dataset.lab||'';if(!raf)raf=requestAnimationFrame(count);rng.value=b;rng.style.setProperty('--p',b/(eras.length-1)*100+'%');rng.setAttribute('aria-valuetext',eras[b].dataset.n);pts.forEach(a=>a.classList.toggle('on',a.dataset.part===eras[b].dataset.part))};
function onScroll(){const y=scrollY,H=innerHeight;B.classList.toggle('at-top',y<40);
 if(Math.abs(y-ly)>6){top.classList.toggle('hide',y>ly&&y>120&&!B.classList.contains('p-saga')&&!B.classList.contains('p-share'));ly=y}R.classList.toggle('shown',!top.classList.contains('hide'));
 if(eras.length&&performance.now()>sliding){let b=0;const line=innerWidth>760?H*.5:H*.68;eras.forEach((e,i)=>{if(e.getBoundingClientRect().top<line)b=i});era(b)}
 if(sub.length){let b=0;fs.forEach((f,i)=>{if(f.getBoundingClientRect().top<H*.4)b=i});sub.forEach((a,i)=>a.classList.toggle('on',i===b))}
}
const toEra=i=>{const r=eras[i].getBoundingClientRect(),m=innerWidth<=760,sv=$('.sv').offsetHeight;scrollTo({top:scrollY+r.top-(m?sv+8:Math.max(80,(innerHeight-r.height)/2)),behavior:'instant'})};
if(rng){rng.addEventListener('input',()=>{const i=+rng.value;sliding=performance.now()+250;era(i);toEra(i)});pts.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();toEra(+a.hash.slice(2))}));const g=()=>{const m=/^#e(\d+)$/.exec(location.hash);if(m&&eras[+m[1]])toEra(+m[1])};addEventListener('load',()=>setTimeout(g,60));addEventListener('hashchange',g)}
let q;addEventListener('scroll',()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;onScroll()})}},{passive:true});addEventListener('resize',onScroll);onScroll();

/* sections rise as they arrive */
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.sec>.hd,.scrubs,.acc,.mapw,.mk>*,.story>*,.book .wrap,.rel>div,.f-in>*,.facts,.more').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rv');io.observe(e)}})}

/* ---- wind, off until asked ---- */
let ac,gn;$('.wind').onclick=e=>{const b=e.currentTarget,o=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',o);
 if(!ac){ac=new (window.AudioContext||webkitAudioContext)();const n=ac.sampleRate*6,buf=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.2}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[n-4000+i]*(1-i/4000)}
  const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopEnd=(n-4000)/ac.sampleRate;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;const lf=ac.createOscillator(),lg=ac.createGain();lf.frequency.value=.09;lg.gain.value=230;lf.connect(lg).connect(f.frequency);gn=ac.createGain();gn.gain.value=0;s.connect(f).connect(gn).connect(ac.destination);s.start();lf.start()}
 ac.resume();gn.gain.setTargetAtTime(o?.55:0,ac.currentTime,.8)};
})();
