const Q={"A5":[1335,18,1580,-48,1580,83,1338,128],"A4":[1338,227,1580,174,1580,325,1338,358],"A3":[1338,438,1580,405,1580,567,1338,586],"A2":[1338,653,1580,635,1580,798,1338,813],"B5":[1006,148,1251,45,1251,159,1006,216],"B4":[1006,287,1255,234,1255,385,1006,423],"B3":[1006,481,1255,450,1255,607,1006,632],"B2":[1006,688,1255,669,1255,825,1006,837],"C5":[701,196,930,139,930,242,701,299],"C4":[691,370,935,320,935,446,691,487],"C3":[691,544,935,517,935,657,691,675],"C2":[691,730,935,710,935,846,691,860],"D5":[465,284,631,249,631,325,465,367],"D4":[454,441,631,403,631,518,454,541],"D3":[450,597,631,567,631,691,450,710],"D2":[450,766,631,751,631,869,450,879],"E5":[288,375,403,345,403,396,288,429],"E4":[286,491,403,462,403,568,286,588],"E3":[286,642,403,620,403,728,286,742],"E2":[286,789,403,777,403,884,286,893],"F4":[141,544,238,521,238,607,141,627],"F3":[141,675,238,657,238,756,141,769],"F2":[141,811,238,801,238,901,141,907]};
const $=s=>document.querySelector(s), nb='\u00a0';
/* Время суток: три кадра одного дома плавно сменяют друг друга */
const hour=$('#hour'), ramp=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const NOTES=[[10,'Утреннее солнце мягкое: решётки можно раздвинуть.'],[16,'Солнце высоко, лоджии целиком в тени.'],[18.5,'Чинары закрывают двор от боковых лучей.'],[20.75,'Стены отдают тепло на улицу, а не в комнаты.'],[24,'Свет из комнат рисует узор панджары на дворе.']];
let touched=false;
const setHour=t=>{ $('#time').textContent=String(Math.floor(t)).padStart(2,'0')+':'+String(Math.round(t%1*60)).padStart(2,'0');
  const night=ramp(t,20,21.75); $('#l-dusk').style.opacity=Math.max(ramp(t,16.5,19.25),1-ramp(t,6,9))*1; $('#l-night').style.opacity=night;
  const n=NOTES.find(x=>t<x[0])[1]; if($('#note').textContent!==n)$('#note').textContent=n; };
hour.addEventListener('input',()=>{touched=true;setHour(+hour.value)});
setHour(13);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('load',()=>{ /* один раз показать, что время можно двигать */
  const t0=performance.now()+1400; const step=n=>{ if(touched)return; const k=ramp(n,t0,t0+5200), e=k*k*(3-2*k); hour.value=13+8.5*e; setHour(+hour.value); if(k<1)requestAnimationFrame(step)}; requestAnimationFrame(step)});

/* Планировки в метрах: x, y, ширина, глубина; лоджия внизу */
const PLANS={1:{w:6,h:7.9,r:[['Холл',0,0,3.4,2.2],['Санузел',3.4,0,2.6,2.2],['Кухня-гостиная',0,2.2,6,4.2],['Лоджия',0,6.4,6,1.5]],d:[[1.2,2.2,'h'],[3.4,.7,'v'],[2.4,6.4,'w']],e:[1.2,0]},
2:{w:8.4,h:9.1,r:[['Кухня',0,0,3.2,3],['Холл',3.2,0,3,3],['Санузел',6.2,0,2.2,3],['Гостиная',0,3,4.8,4.6],['Спальня',4.8,3,3.6,4.6],['Лоджия',0,7.6,8.4,1.5]],d:[[3.2,1.6,'v'],[6.2,.5,'v'],[3.6,3,'h'],[5.1,3,'h'],[1.6,7.6,'w'],[5.8,7.6,'w']],e:[4.2,0]},
3:{w:11,h:9.3,r:[['Кухня',0,0,3.6,3.2],['Холл',3.6,0,4,3.2],['Гардероб',7.6,0,1.6,3.2],['Санузел',9.2,0,1.8,3.2],['Спальня',0,3.2,3.4,4.6],['Гостиная',3.4,3.2,4.4,4.6],['Спальня',7.8,3.2,3.2,4.6],['Лоджия',0,7.8,11,1.5]],d:[[3.6,1.3,'v'],[7.6,.4,'v'],[9.2,.4,'v'],[2.4,3.2,'h'],[5,3.2,'h'],[8,3.2,'h'],[.9,7.8,'w'],[4.6,7.8,'w'],[8.6,7.8,'w']],e:[5.2,0]}};
const f1=n=>n.toFixed(1).replace('.',',');
const areaOf=t=>PLANS[t].r.reduce((s,r)=>s+r[3]*r[4],0);
const plan=t=>{const p=PLANS[t]; let s=`<svg class="plan" viewBox="-.3 -.3 ${p.w+.6} ${p.h+.6}" role="img" aria-label="Планировка: ${t} комн."><defs><pattern id="pj" width=".5" height=".5" patternUnits="userSpaceOnUse"><path d="M.25 0L.5 .25 .25 .5 0 .25z" fill="none" stroke="#a8562f" stroke-width=".045"/></pattern></defs>`;
 p.r.forEach(([n,x,y,w,h])=>{const L=n==='Лоджия'; s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${L?'#c3d3d0':n==='Санузел'?'#d3dfe4':'#f3f6f5'}" stroke="#13211d" stroke-width="${L?.07:.16}"/>`});
 const lg=p.r.at(-1); s+=`<rect x="${lg[1]}" y="${lg[2]+lg[4]-.22}" width="${lg[3]}" height=".22" fill="url(#pj)"/>`;
 p.d.forEach(([x,y,k])=>{ if(k==='h')s+=`<path d="M${x} ${y}h.9" stroke="#f3f6f5" stroke-width=".2"/><path d="M${x} ${y}v.9a.9 .9 0 0 0 .9-.9" fill="none" stroke="#7d8d87" stroke-width=".035"/>`; else if(k==='v')s+=`<path d="M${x} ${y}v.9" stroke="#f3f6f5" stroke-width=".2"/><path d="M${x} ${y}h-.9a.9 .9 0 0 0 .9 .9" fill="none" stroke="#7d8d87" stroke-width=".035"/>`; else s+=`<path d="M${x} ${y}h1.6" stroke="#f3f6f5" stroke-width=".2"/><path d="M${x} ${y}h1.6" stroke="#1d5b7a" stroke-width=".06"/>`});
 s+=`<path d="M${p.e[0]} 0h1" stroke="#a8562f" stroke-width=".22"/>`;
 p.r.forEach(([n,x,y,w,h])=>{const L=n==='Лоджия',cx=x+w/2,cy=y+h/2+(L?-.05:.1); s+= w<2&&!L?`<text transform="translate(${cx+.1} ${cy+.45}) rotate(-90)">${n} <tspan class="a">${f1(w*h)}</tspan></text>`:`<text x="${cx}" y="${cy}">${n}</text><text class="a" x="${cx}" y="${cy+.48}">${f1(w*h)} м²</text>`});
 return s+'</svg>'};

/* Квартиры: столбец фасада задаёт тип, этаж — цену */
const TYPE={A:3,B:3,C:2,D:2,E:1,F:1}, SOLD=['A3','B4','C5','D3','E2','F4'];
const FL=Object.keys(Q).map(id=>{const t=TYPE[id[0]],fl=+id[1],a=areaOf(t); return{id,t,fl,a,n:(fl-2)*6+'ABCDEF'.indexOf(id[0])+1,price:Math.round(a*(14.2+(fl-2)*.55)),sold:SOLD.includes(id)}});
const mln=v=>v>=1000?(v/1000).toFixed(2).replace('.',',')+nb+'млрд сум':Math.round(v)+nb+'млн сум';
const face=$('#face'), rooms=w=>w===1?'1 комната':w+' комнаты'; let cur=FL.find(f=>f.id==='C3'), room=0;
FL.forEach(f=>{const g=document.createElementNS('http://www.w3.org/2000/svg','polygon'),q=Q[f.id]; g.setAttribute('points',q.join(' ')); g.setAttribute('class','f'); g.setAttribute('tabindex','0'); g.setAttribute('role','button'); g.setAttribute('aria-label',f.sold?`Квартира ${f.n}, продана`:`Квартира ${f.n}, ${rooms(f.t)}, ${f.fl} этаж, ${mln(f.price)}`); f.el=g; face.append(g);
 const go=()=>{ if(f.sold||f.el.classList.contains('off'))return; cur=f; draw(); }; g.addEventListener('click',go); g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
const draw=()=>{ const max=+$('#max').value; $('#maxv').textContent=mln(max); const ok=FL.filter(f=>!f.sold&&(!room||f.t===room)&&f.price<=max);
 FL.forEach(f=>{const y=ok.includes(f); f.el.classList.toggle('off',!y); f.el.setAttribute('tabindex',y?0:-1)}); if(!ok.includes(cur)&&ok.length)cur=ok[0]; FL.forEach(f=>f.el.classList.toggle('on',ok.length>0&&f===cur));
 $('#count').textContent=ok.length?`Подходит квартир: ${ok.length}. Затемнённые проданы или не подходят под фильтр.`:'Под такие условия квартир нет. Поднимите цену или выберите другое число комнат.';
 $('#flat').innerHTML=`${plan(cur.t)}<h3>Квартира ${cur.n}</h3><div class="meta"><span>${rooms(cur.t)}</span><span>${f1(cur.a)} м²</span><span>${cur.fl} этаж из 5</span></div><p class="price">${mln(cur.price)}</p><a class="btn" href="#pay">Посчитать рассрочку</a>`; pay(); };
const pay=()=>{const p=+$('#p').value,m=+$('#m').value,first=cur.price*p/100,rest=cur.price-first; $('#payfor').textContent=`Квартира ${cur.n}: ${rooms(cur.t)}, ${f1(cur.a)} м², ${cur.fl} этаж.`; $('#pv').textContent=p+' %'; $('#mv').textContent=m+' мес.'; $('#month').textContent=(rest/m).toFixed(1).replace('.',',')+nb+'млн сум'; $('#first').textContent=mln(first); $('#rest').textContent=mln(rest); $('#price').textContent=mln(cur.price)};
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; room=+b.dataset.r; document.querySelectorAll('#rooms button').forEach(x=>x.setAttribute('aria-pressed',x===b)); draw()});
$('#max').addEventListener('input',draw); $('#p').addEventListener('input',pay); $('#m').addEventListener('input',pay); draw();
$('#form').addEventListener('submit',e=>{e.preventDefault(); const d=new FormData(e.target),n=d.get('name').trim(),t=d.get('phone').replace(/\D/g,''); $('#done').textContent=''; $('#err').textContent=!n?'Напишите имя.':t.length<9?'Проверьте телефон: нужно не меньше 9 цифр.':''; if($('#err').textContent)return;
 $('#done').textContent=`Так заявка выглядит в Telegram отдела продаж:\n${n}, +${t.length===9?'998'+t:t}\n${d.get('when')}\nКвартира ${cur.n}, ${rooms(cur.t)}, ${mln(cur.price)}\nЭто концепция, поэтому заявка не отправлена.`});
