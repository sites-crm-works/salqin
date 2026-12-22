import Lenis from './lenis.js';
const $=s=>document.querySelector(s), nb='\u00a0', clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ramp=(t,a,b)=>clamp((t-a)/(b-a)), ease=k=>k*k*(3-2*k);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, portrait=matchMedia('(max-aspect-ratio:1/1)');
let lenis=null; if(!calm&&matchMedia('(pointer:fine)').matches)lenis=new Lenis({lerp:.11});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'); if(!a)return; const id=a.getAttribute('href'), el=$(id); if(!el)return; e.preventDefault(); let y=id==='#top'?0:el.getBoundingClientRect().top+scrollY; if(id==='#day')y+=innerHeight; if(lenis)lenis.scrollTo(y,{duration:1.4}); else scrollTo({top:y,behavior:calm?'auto':'smooth'}); history.replaceState(null,'',id)});

/* Последовательность кадров: сначала каждый восьмой, потом промежутки */
class Reel{
  constructor(cv,n,src,alpha){this.cv=cv;this.x=cv.getContext('2d',{alpha:!!alpha});this.n=n;this.src=src;this.im=[];this.ok=[];this.shown=-1;this.alpha=alpha;this.gen=0}
  load(){ if(this.started)return; this.started=true; const g=this.gen,order=[]; for(const s of[8,4,2,1])for(let i=0;i<this.n;i+=s)if(!order.includes(i))order.push(i);
    const next=()=>{const i=order.shift(); if(i===undefined||g!==this.gen)return; const im=new Image(); im.decoding='async'; im.onload=()=>{if(g===this.gen){this.im[i]=im;this.ok[i]=1;this.shown=-1;this.onframe&&this.onframe()} next()}; im.onerror=next; im.src=this.src(i)}; for(let k=0;k<6;k++)next() }
  reset(src){this.gen++;this.src=src;this.im=[];this.ok=[];this.shown=-1;this.started=false;this.load()}
  size(){ if(this.alpha)return; const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(this.cv.clientWidth*d),h=Math.round(this.cv.clientHeight*d); if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h;this.shown=-1} }
  near(i){for(let d=0;d<this.n;d++){if(this.ok[i-d])return i-d; if(this.ok[i+d])return i+d} return -1}
  draw(i){ i=this.near(clamp(Math.round(i),0,this.n-1)); if(i<0||i===this.shown)return; const m=this.im[i],W=this.cv.width,H=this.cv.height,s=Math.max(W/m.naturalWidth,H/m.naturalHeight),w=m.naturalWidth*s,h=m.naturalHeight*s; if(this.alpha)this.x.clearRect(0,0,W,H); this.x.drawImage(m,(W-w)/2,(H-h)/2,w,h); this.shown=i; }
}
const pad=(n,k)=>String(n).padStart(k,'0');

/* Пролёт */
const flySrc=()=>{const d=portrait.matches?'flyp':'fly'; return i=>`${d}/${pad(i*2+1,3)}.webp`};
const fly=new Reel($('#fly'),144,flySrc()); fly.load(); portrait.addEventListener('change',()=>fly.reset(flySrc()));
const caps=[...document.querySelectorAll('.cap')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b})), flight=$('.flight'), stage=$('.stage'), day=$('.day'), dayin=$('#dayin');
let pos=0;
/* Солнце по часам */
const sun=new Reel($('#sun'),37,i=>`day/${pad(i,2)}.webp`), hour=$('#hour'); let hk=0,hTouched=false,played=0;
const NOTES=[[10,'Утреннее солнце идёт сбоку: створки можно раздвинуть.'],[15.5,'Солнце высоко. Перекрытия и решётки держат стекло в тени.'],[18.3,'Лучи становятся косыми, и узор решёток ложится на стены лоджий.'],[20.2,'Закат уходит за чинары, кирпич отдаёт тепло улице.'],[24,'Свет из комнат рисует панджару на фасаде.']];
const setHour=k=>{const t=7+k*.4,x=k/36; $('#time').textContent=pad(Math.floor(t+1e-6),2)+':'+pad(Math.round((t%1)*60)%60,2); const n=NOTES.find(q=>t<q[0])[1]; if($('#note').textContent!==n)$('#note').textContent=n; const b=$('#ball'); b.style.left=x*100+'%'; b.style.top=((1-x)*(1-x)*140+2*x*(1-x)*-110+x*x*140)/150*100+'%'; b.classList.toggle('moon',t>20.5); hour.setAttribute('aria-valuetext',$('#time').textContent)};
hour.addEventListener('input',()=>{hTouched=true;setHour(+hour.value)}); setHour(12); hk=12;
/* Переход: восьмиконечная звезда раскрывается в следующий кадр */
const star=k=>{ if(k>=1)return'none'; const W=innerWidth,H=innerHeight,R=Math.hypot(W,H)*.78*k*k,r=R*.7654,a0=k*Math.PI/4,p=[]; for(let i=0;i<16;i++){const q=i%2?r:R,a=a0+i*Math.PI/8;p.push(`${(W/2+q*Math.cos(a)).toFixed(1)}px ${(H*.46+q*Math.sin(a)).toFixed(1)}px`)} return`polygon(${p.join(',')})`};
let lastY=scrollY; const head=$('#head');
const tick=()=>{ const vh=innerHeight, y=scrollY, run=flight.offsetHeight-2*vh, raw=clamp(y/run); pos+=(raw-pos)*(calm||Math.abs(raw-pos)<.0004?1:.16);
  if(y<flight.offsetHeight){ fly.size(); fly.draw(pos*143); $('#rail').style.transform=`scaleX(${pos})`;
    const off=1-ramp(y,run+vh*.05,run+vh*.3); let top=0; for(const c of caps){const o=off*Math.min(ramp(pos,c.a,c.a+.03),1-ramp(pos,c.b-.03,c.b)); c.e.style.opacity=o; top=Math.max(top,o); c.e.style.visibility=o>.01?'visible':'hidden'; if(!calm)c.e.style.transform=`translateY(${((1-ramp(pos,c.a,c.a+.03))*34-ramp(pos,c.b-.03,c.b)*34).toFixed(1)}px)`} stage.style.setProperty('--s',top.toFixed(2)) }
  const dr=day.getBoundingClientRect(); if(dr.top<vh*2.5)sun.load();
  if(dr.top<vh&&dr.bottom>0){ const k=clamp((y-run-vh*.02)/(vh*.9)); dayin.style.clipPath=calm?'none':star(k); dayin.style.visibility=k>0||calm?'visible':'hidden'; sun.size(); 
    if(k>=.98&&!hTouched&&!calm&&!played)played=performance.now(); if(played&&!hTouched){const q=clamp((performance.now()-played-300)/7000); const v=12+24*ease(q); hour.value=Math.round(v); hk=v; setHour(v)} else hk+=(+hour.value-hk)*(calm?1:.18); sun.draw(hk) } else if(dr.top>=vh)dayin.style.visibility='hidden';
  if(Math.abs(y-lastY)>4){head.classList.toggle('away',y>lastY&&y>vh*.5); lastY=y} head.classList.toggle('solid',$('#flats').getBoundingClientRect().top<60) };
const loop=t=>{lenis&&lenis.raf(t);tick();pano.frame();turn();requestAnimationFrame(loop)};

/* Круговой обзор комнаты: сфера на шейдере, без библиотек */
const pano=(()=>{ const cv=$('#pano'),gl=cv.getContext('webgl',{antialias:false}); let yaw=.72,pitch=-.1,vy=0,vp=0,drag=null,touched=false,cur='closed',prev='closed',mixv=1,seen=false; const T={},want=innerWidth<800?'-m':'';
  if(!gl){cv.style.background='url(pano/closed-m.webp) center/cover';return{frame(){},set(){}}}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}, P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec2 f,r;uniform float m;
   void main(){vec3 d=normalize(vec3(v.x*f.x,v.y*f.y,-1.));float cp=cos(r.y),sp=sin(r.y);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);float cy=cos(r.x),sy=sin(r.x);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);
   vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265);
   vec2 g=fract(u*vec2(28.,14.))-.5;float s=min(max(abs(g.x),abs(g.y)),(abs(g.x)+abs(g.y))*.7071)*1.7;float k=smoothstep(s-.08,s+.08,m*1.16-.08);
   gl_FragColor=vec4(mix(texture2D(a,u).rgb,texture2D(b,u).rgb,k),1.);}`)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P,0,'p'); const L=gl.getAttribLocation(P,'p'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(P,n), uf=U('f'),ur=U('r'),um=U('m'); gl.uniform1i(U('a'),0); gl.uniform1i(U('b'),1);
  const tex=s=>{ if(T[s])return T[s]; const o=T[s]={ok:0,t:gl.createTexture()}, im=new Image(); im.onload=()=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);o.ok=1}; im.src=`pano/${s}${want}.webp`; return o };
  const down=e=>{drag=[e.clientX,e.clientY];touched=true;cv.setPointerCapture(e.pointerId)}, move=e=>{if(!drag)return; const k=1.5/cv.clientHeight; vy=-(e.clientX-drag[0])*k; vp=(e.clientY-drag[1])*k*(e.pointerType==='touch'?.4:1); yaw+=vy; pitch=clamp(pitch+vp,-.7,.7); drag=[e.clientX,e.clientY]};
  cv.addEventListener('pointerdown',down); cv.addEventListener('pointermove',move); for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
  cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key]; if(!d)return; e.preventDefault(); touched=true; yaw+=d[0]; pitch=clamp(pitch+d[1],-.7,.7)});
  return{ set(s){ if(s===cur)return; prev=cur;cur=s;mixv=0;tex(s) }, get dir(){return[yaw,pitch]},
   frame(){ const r=cv.getBoundingClientRect(); if(r.top>innerHeight*2||r.bottom<0)return; tex('closed'); if(!seen&&r.top<innerHeight*.5){seen=true;tex('open');tex('night')} if(r.top>innerHeight)return;
    const d=Math.min(devicePixelRatio||1,1.75),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d); if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    if(!drag){yaw+=vy;pitch=clamp(pitch+vp,-.7,.7);vy*=.93;vp*=.9; if(!touched&&!calm)yaw+=.0011}
    const B=tex(cur); if(B.ok&&mixv<1)mixv=calm?1:Math.min(1,mixv+.018); const A=T[prev]&&T[prev].ok?T[prev]:B; if(!B.ok&&!A.ok)return;
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(B.ok?B:A).t);
    const fy=w>h?.62:.86; gl.uniform2f(uf,fy*w/h,fy); gl.uniform2f(ur,yaw,pitch); gl.uniform1f(um,B.ok?ease(mixv):0); gl.drawArrays(gl.TRIANGLES,0,3)} } })();
$('#states').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; pano.set(b.dataset.s); document.querySelectorAll('#states button').forEach(x=>x.setAttribute('aria-pressed',x===b))});

/* Квартиры */
const POLY=/*POLY*/{"0-1":[[13.6,728.8],[164.2,727.0],[162.3,604.8],[11.4,605.7]],"1-1":[[194.0,726.6],[341.8,724.8],[340.3,603.7],[192.2,604.6]],"2-1":[[371.1,724.4],[516.1,722.6],[515.1,602.7],[369.7,603.5]],"3-1":[[544.9,722.3],[687.4,720.5],[686.7,601.6],[543.9,602.5]],"4-1":[[715.6,720.2],[855.5,718.5],[855.3,600.6],[715.0,601.5]],"5-1":[[883.2,718.1],[1020.7,716.4],[1020.8,599.6],[883.1,600.5]],"6-1":[[1047.9,716.1],[1183.0,714.4],[1183.5,598.7],[1048.1,599.5]],"7-1":[[1209.7,714.1],[1342.4,712.5],[1343.3,597.7],[1210.3,598.5]],"8-1":[[1368.7,712.1],[1499.1,710.5],[1500.3,596.8],[1369.6,597.5]],"9-1":[[1525.0,710.2],[1653.1,708.6],[1654.6,595.8],[1526.2,596.6]],"10-1":[[1678.5,708.3],[1804.5,706.8],[1806.4,594.9],[1680.1,595.7]],"0-2":[[11.1,588.3],[162.0,587.5],[160.1,464.7],[8.8,464.5]],"1-2":[[191.9,587.4],[340.1,586.6],[338.6,464.9],[190.1,464.7]],"2-2":[[369.5,586.5],[515.0,585.7],[513.9,465.1],[368.1,464.9]],"3-2":[[543.8,585.6],[686.6,584.8],[686.0,465.3],[542.8,465.1]],"4-2":[[714.9,584.7],[855.2,584.0],[855.0,465.5],[714.4,465.3]],"5-2":[[883.0,583.8],[1020.8,583.1],[1021.0,465.7],[882.9,465.6]],"6-2":[[1048.2,583.0],[1183.5,582.3],[1184.0,465.9],[1048.4,465.8]],"7-2":[[1210.4,582.2],[1343.4,581.5],[1344.2,466.1],[1210.9,466.0]],"8-2":[[1369.8,581.3],[1500.5,580.7],[1501.7,466.3],[1370.7,466.2]],"9-2":[[1526.4,580.5],[1654.9,579.9],[1656.4,466.5],[1527.6,466.4]],"10-2":[[1680.3,579.8],[1806.6,579.1],[1808.5,466.7],[1681.9,466.5]],"0-3":[[8.4,447.0],[159.8,447.3],[157.9,323.8],[6.2,322.5]],"1-3":[[189.8,447.4],[338.4,447.7],[337.0,325.3],[188.0,324.0]],"2-3":[[367.9,447.7],[513.8,448.1],[512.7,326.8],[366.5,325.5]],"3-3":[[542.7,448.1],[685.9,448.4],[685.3,328.3],[541.7,327.0]],"4-3":[[714.3,448.5],[855.0,448.8],[854.7,329.7],[713.7,328.5]],"5-3":[[882.8,448.8],[1021.0,449.1],[1021.1,331.1],[882.7,329.9]],"6-3":[[1048.4,449.2],[1184.1,449.5],[1184.6,332.5],[1048.6,331.4]],"7-3":[[1211.0,449.5],[1344.4,449.8],[1345.2,333.9],[1211.6,332.7]],"8-3":[[1370.8,449.9],[1501.8,450.2],[1503.0,335.2],[1371.7,334.1]],"9-3":[[1527.8,450.2],[1656.6,450.5],[1658.1,336.6],[1529.1,335.5]],"10-3":[[1682.1,450.6],[1808.7,450.8],[1810.6,337.9],[1683.7,336.8]],"0-4":[[5.8,304.9],[157.7,306.3],[155.7,182.1],[3.5,179.7]],"1-4":[[187.7,306.6],[336.8,308.0],[335.3,184.9],[185.9,182.6]],"2-4":[[366.3,308.3],[512.6,309.7],[511.5,187.7],[364.9,185.4]],"3-4":[[541.6,309.9],[685.2,311.3],[684.5,190.5],[540.6,188.2]],"4-4":[[713.6,311.5],[854.7,312.9],[854.4,193.2],[713.1,190.9]],"5-4":[[882.6,313.1],[1021.2,314.4],[1021.3,195.8],[882.5,193.6]],"6-4":[[1048.6,314.7],[1184.7,316.0],[1185.2,198.4],[1048.8,196.3]],"7-4":[[1211.7,316.2],[1345.3,317.5],[1346.2,201.0],[1212.2,198.8]],"8-4":[[1371.9,317.8],[1503.2,319.0],[1504.4,203.5],[1372.8,201.4]],"9-4":[[1529.3,319.2],[1658.4,320.5],[1659.9,205.9],[1530.5,203.9]],"10-4":[[1684.0,320.7],[1810.8,321.9],[1812.7,208.4],[1685.6,206.3]]}/*END*/;
const ROOMS={1:[['Кухня-гостиная',25.2],['Холл',7.5],['Санузел',5.7],['Лоджия',9]],2:[['Гостиная',22.1],['Спальня',16.6],['Кухня',9.6],['Холл',9],['Санузел',6.6],['Лоджия',12.6]],3:[['Гостиная',20.2],['Спальня',15.6],['Спальня',14.7],['Кухня',11.5],['Холл',12.8],['Гардероб',5.1],['Санузел',5.8],['Лоджия',16.5]]};
const COLS=[[0,2,3],[3,4,2],[5,5,1],[6,7,2],[8,10,3]], SOLD=['0-4','4-3','1-1','2-2'];
const f1=n=>n.toFixed(1).replace('.',','), mln=v=>v>=1000?(v/1000).toFixed(2).replace('.',',')+nb+'млрд сум':Math.round(v)+nb+'млн сум', rooms=w=>w===1?'1 комната':w+' комнаты';
const FL=[]; for(let f=1;f<5;f++)COLS.forEach(([a,b,t],c)=>{const A=POLY[a+'-'+f],B=POLY[b+'-'+f],S=ROOMS[t].reduce((s,r)=>s+r[1],0); FL.push({id:c+'-'+f,t,fl:f+1,a:S,n:(f-1)*5+c+1,price:Math.round(S*(14.2+(f-1)*.55)),sold:SOLD.includes(c+'-'+f),q:[A[0],B[1],B[2],A[3]]})});
const face=$('#face'); let cur=FL.find(f=>f.id==='3-2'), room=0;
FL.forEach(f=>{const g=document.createElementNS('http://www.w3.org/2000/svg','polygon'); g.setAttribute('points',f.q.map(p=>p.join()).join(' ')); g.setAttribute('class','f'); g.setAttribute('role','button'); g.setAttribute('aria-label',f.sold?`Квартира ${f.n}, продана`:`Квартира ${f.n}, ${rooms(f.t)}, ${f.fl} этаж, ${mln(f.price)}`); f.el=g; face.append(g);
  const go=()=>{ if(f.sold||f.el.classList.contains('off'))return; cur=f; draw(); }; g.addEventListener('click',go); g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
/* Поворот объёмной квартиры */
const dollCv=$('#doll'), doll=new Reel(dollCv,48,()=>'',true); let dt=0,ang=0,dv=0,dd=null,dTouched=false,dNear=false;
const setDoll=t=>{ if(t===dt)return; dt=t; if(dNear)doll.reset(i=>`doll/${t}-${pad(i,2)}.webp`); dollCv.setAttribute('aria-label',`Объёмная планировка: ${rooms(t)}. Поворачивается стрелками.`)};
dollCv.addEventListener('pointerdown',e=>{dd=e.clientX;dTouched=true;dollCv.setPointerCapture(e.pointerId)}); dollCv.addEventListener('pointermove',e=>{if(dd===null)return; dv=-(e.clientX-dd)/dollCv.clientWidth*40; ang+=dv; dd=e.clientX}); for(const n of['pointerup','pointercancel'])dollCv.addEventListener(n,()=>dd=null);
dollCv.addEventListener('keydown',e=>{const d={ArrowLeft:-2,ArrowRight:2}[e.key]; if(d){e.preventDefault();dTouched=true;ang+=d}});
const turn=()=>{const r=dollCv.getBoundingClientRect(); if(!dNear&&r.top<innerHeight*2.2){dNear=true;doll.reset(i=>`doll/${dt}-${pad(i,2)}.webp`)} if(r.top>innerHeight||r.bottom<0)return; if(dd===null){ang+=dv;dv*=.93;if(!dTouched&&!calm)ang+=.03} doll.draw(((Math.round(ang)%48)+48)%48)};
const draw=()=>{ const max=+$('#max').value; $('#maxv').textContent=mln(max); const ok=FL.filter(f=>!f.sold&&(!room||f.t===room)&&f.price<=max);
  FL.forEach(f=>{const y=ok.includes(f); f.el.classList.toggle('off',!y); f.el.setAttribute('tabindex',y?0:-1)}); if(!ok.includes(cur)&&ok.length)cur=ok[0]; FL.forEach(f=>f.el.classList.toggle('on',ok.length>0&&f===cur));
  $('#count').textContent=ok.length?`Подходит квартир: ${ok.length}. Затемнённые проданы или не подходят под фильтр.`:'Под такие условия квартир нет. Поднимите цену или выберите другое число комнат.';
  $('#flat').innerHTML=`<h3>Квартира ${cur.n}</h3><p class="meta">${rooms(cur.t)}, ${f1(cur.a)} м², ${cur.fl} этаж из 5</p><ul>${ROOMS[cur.t].map(r=>`<li><span>${r[0]}</span><span>${f1(r[1])} м²</span></li>`).join('')}</ul><p class="price">${mln(cur.price)}</p><a class="btn" href="#pay">Посчитать рассрочку</a>`; setDoll(cur.t); pay(); };
const pay=()=>{const p=+$('#p').value,m=+$('#m').value,first=cur.price*p/100,rest=cur.price-first; $('#payfor').textContent=`Квартира ${cur.n}: ${rooms(cur.t)}, ${f1(cur.a)} м², ${cur.fl} этаж.`; $('#pv').textContent=p+' %'; $('#mv').textContent=m+' мес.'; $('#month').textContent=(rest/m).toFixed(1).replace('.',',')+nb+'млн сум'; $('#first').textContent=mln(first); $('#rest').textContent=mln(rest); $('#price').textContent=mln(cur.price)};
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; room=+b.dataset.r; document.querySelectorAll('#rooms button').forEach(x=>x.setAttribute('aria-pressed',x===b)); draw()});
$('#max').addEventListener('input',draw); $('#p').addEventListener('input',pay); $('#m').addEventListener('input',pay); draw();
{const b=$('#facebox'); b.scrollLeft=(b.scrollWidth-b.clientWidth)*.55}
$('#form').addEventListener('submit',e=>{e.preventDefault(); const d=new FormData(e.target),n=d.get('name').trim(),t=d.get('phone').replace(/\D/g,''); $('#done').textContent=''; $('#err').textContent=!n?'Напишите имя.':t.length<9?'Проверьте телефон: нужно не меньше 9 цифр.':''; if($('#err').textContent)return;
  $('#done').textContent=`Так заявка выглядит в Telegram отдела продаж:\n${n}, +${t.length===9?'998'+t:t}\n${d.get('when')}\nКвартира ${cur.n}, ${rooms(cur.t)}, ${mln(cur.price)}\nЭто концепция, поэтому заявка не отправлена.`});
requestAnimationFrame(loop);
