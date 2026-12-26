(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const stu=$('.stu'),ko=stu.dataset.lang==='ko',cv=$('#cv'),x=cv.getContext('2d'),tx=$('#tx'),by=$('#by'),msg=$('.msg'),LINES=JSON.parse($('#lines').textContent);
const T=ko?{saved:'이미지를 저장했습니다.',copied:'이미지를 복사했습니다. 붙여넣기 하세요.',link:'링크를 복사했습니다.',no:'이 브라우저에서는 이미지 공유가 안 되어 저장했습니다.',nocopy:'이 브라우저에서는 이미지 복사가 안 됩니다. 저장을 써 주세요.',title:'사막은 기억한다',manual:'주소창의 주소를 복사해 주세요.'}:{saved:'Image saved.',copied:'Image copied. Paste it anywhere.',link:'Link copied.',no:'This browser cannot share images, so the image was saved instead.',nocopy:'This browser cannot copy images. Please save it instead.',title:'The Sand Remembers',manual:'Please copy the address from the address bar.'};
const Q=new URLSearchParams(location.search),bgs=$$('.bgs button'),ids=bgs.map(b=>b.dataset.bg);
const one=(v,l,d)=>l.includes(v)?v:d;
const S={bg:one(Q.get('bg'),ids,ids[0]),t:(Q.get('t')??LINES[0]).slice(0,140),by:(Q.get('by')||'').slice(0,24),ra:one(Q.get('ra'),['1','9','16'],'1'),st:one(Q.get('st'),['s','g','v'],'s'),ps:one(Q.get('ps'),['t','c','b'],'b')};
if(Q.has('ra')||Q.has('by'))$('.got').hidden=false;
tx.value=S.t;by.value=S.by;
const im={};const load=id=>im[id]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=stu.dataset.base+id+'.webp'});
const DIM={1:[1080,1080],9:[1080,1920],16:[1920,1080]};
function wrap(t,max){const out=[];for(const para of t.split('\n')){let l='';for(const w of para.split(/(\s+)/)){if(x.measureText(l+w).width<=max){l+=w;continue}if(l.trim())out.push(l.trim());l='';if(x.measureText(w).width<=max){l=w.trimStart();continue}for(const ch of w){if(x.measureText(l+ch).width>max){out.push(l);l=''}l+=ch}}out.push(l.trim())}return out}
let job=0;
async function draw(){const j=++job;const fam=S.st==='g'?'"IBM Plex Sans KR"':'Hahmlet',wt=S.st==='v'?700:S.st==='g'?600:500;
 let i;try{[i]=await Promise.all([load(S.bg),document.fonts.load(`${wt} 60px ${fam}`,S.t||'가A'),document.fonts.load('500 30px "IBM Plex Sans KR"',S.by+T.title)])}catch(e){return}
 if(j!==job)return;const [W,H]=DIM[S.ra];if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const f=ids.indexOf(S.bg),[fx,fy]=bgs[f].dataset.foc.split(',').map(v=>v/100),k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;
 x.globalCompositeOperation='source-over';x.drawImage(i,(W-w)*fx,(H-h)*fy,w,h);
 const g=x.createLinearGradient(0,0,0,H);if(S.ps==='b'){g.addColorStop(0,'#0000');g.addColorStop(.35,'#0c080511');g.addColorStop(1,'#0c0805d9')}else if(S.ps==='t'){g.addColorStop(0,'#0c0805d9');g.addColorStop(.65,'#0c080511');g.addColorStop(1,'#0c080566')}else{g.addColorStop(0,'#0c080540');g.addColorStop(.5,'#0c0805a6');g.addColorStop(1,'#0c080566')}
 x.fillStyle=g;x.fillRect(0,0,W,H);
 const pad=W*.075,max=W-pad*2,cen=S.ps==='c';let fs=S.st==='v'?W*(S.ra==='16'?.085:.125):W*(S.ra==='16'?.048:.068),ls,lh;
 for(;;){x.font=`${wt} ${fs}px ${fam}, sans-serif`;try{x.letterSpacing=-fs*.025+'px'}catch(e){}ls=wrap(S.t.trim(),max);lh=fs*(S.st==='v'?1.16:1.38);if(ls.length*lh<H*.6||fs<24)break;fs*=.93}
 const bh=ls.length*lh,nm=S.by.trim(),ns=W*(S.ra==='16'?.02:.03),foot=H-pad*.72;
 let y=S.ps==='t'?pad+(S.ra==='9'?H*.07:0):cen?(H-bh)/2-(nm?ns:0):foot-ns*2.4-bh-(nm?ns*2.1:0)-(S.ra==='9'?H*.06:0);
 x.textAlign=cen?'center':'left';x.textBaseline='alphabetic';x.fillStyle='#fff8ea';x.shadowColor='#000a';x.shadowBlur=fs*.35;const X=cen?W/2:pad;
 ls.forEach((l,n)=>x.fillText(l,X,y+lh*n+fs*.98));
 try{x.letterSpacing='0px'}catch(e){}
 if(nm){x.font=`500 ${ns}px "IBM Plex Sans KR", sans-serif`;x.fillStyle='#ffd9a0';x.fillText(nm,X,y+bh+ns*1.55)}
 x.textAlign='left';x.font=`500 ${ns*.68}px "IBM Plex Sans KR", sans-serif`;x.fillStyle='#fff8eab3';x.fillText(T.title,pad,foot+ns*.3);x.shadowBlur=0;x.textAlign='left';
 history.replaceState(null,'',location.pathname+'?'+query())}
const query=()=>new URLSearchParams({bg:S.bg,t:S.t,by:S.by,ra:S.ra,st:S.st,ps:S.ps}).toString();
window.cardQuery=()=>'?'+query();
const press=()=>{bgs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.bg===S.bg));for(const k of ['ra','st','ps'])$$('#'+k+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S[k]))};
const up=()=>{press();draw()};
tx.oninput=()=>{S.t=tx.value;draw()};by.oninput=()=>{S.by=by.value;draw()};
bgs.forEach(b=>b.onclick=()=>{S.bg=b.dataset.bg;up()});for(const k of ['ra','st','ps'])$$('#'+k+' button').forEach(b=>b.onclick=()=>{S[k]=b.dataset.v;up()});
$('#rnd').onclick=()=>{const o=LINES.filter(l=>l!==S.t);S.t=tx.value=o[Math.random()*o.length|0];draw()};
const say=m=>{msg.textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>msg.textContent='',6000)};
const blob=async()=>{await draw();return new Promise(r=>cv.toBlob(r,'image/png'))};
const save=b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='dune-card.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
const link=()=>location.origin+location.pathname+'?'+query();
$('#dl').onclick=async()=>{save(await blob());say(T.saved)};
$('#sh').onclick=async()=>{const b=await blob(),f=new File([b],'dune-card.png',{type:'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:S.t})}catch(e){if(e.name!=='AbortError'){save(b);say(T.no)}}}else{save(b);say(T.no)}};
$('#cp').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob()})]);say(T.copied)}catch(e){say(T.nocopy)}};
$('#cl').onclick=async()=>{try{await navigator.clipboard.writeText(link());say(T.link)}catch(e){say(T.manual)}};
$$('.sns [data-n]').forEach(b=>b.onclick=()=>{const u=encodeURIComponent(link()),t=encodeURIComponent(S.t);const h={x:`https://twitter.com/intent/tweet?text=${t}&url=${u}`,threads:`https://www.threads.net/intent/post?text=${t}%20${u}`,fb:`https://www.facebook.com/sharer/sharer.php?u=${u}`}[b.dataset.n];window.open(h,'_blank','noopener')});
up();
})();
