const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)');
$('#partners').append($('.marks').cloneNode(true));
$('#menu').onclick=e=>{let v=$('header').classList.toggle('open');e.target.setAttribute('aria-expanded',v);e.target.textContent=v?'Закрыть':'Меню'};
$('nav').onclick=()=>{if($('header').classList.contains('open'))$('#menu').click()};
$('.wave').innerHTML=[17,31,42,55,43,32,67,84,75,47,32,55,71,52,35,23,42,60,44,27,15,37,23,17,31,18,10].map((n,i)=>'<b style="height:'+n/85*100+'%;--d:-'+(i*.31)+'s"></b>').join('');
// The print and its reveal are separate masks: the texture is always at source resolution.
function setupBrushes(){
 const cards=all('.cards button');
 const active=new Map(),waiting=new Set(all('.paint'));
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 function draw(el,hover=false) {
   const card=el.closest('.cards button');
   const existing=active.get(el);
   if(existing){
     if(!hover || existing.currentTime < 450) return;
     existing.cancel()
   }
   waiting.delete(el);
   el.style.visibility='visible';
   if(reduce.matches||!el.animate)return;
   const index=cards.indexOf(card);
   const main=el.classList.contains('broad'),tail=el.classList.contains('tail');
   const duration=hover?705:main?1240:tail?640:card?850:1180;
   const delay=hover?0:tail?970:main?0:card&&innerWidth>1030?index*140:100;
   const opacity=Number(getComputedStyle(el).opacity);
   const keyframes=hover?[
    {maskPosition:'0% 50%',opacity,offset:0},
    {maskPosition:'0% 50%',opacity:0,offset:.155},
    {maskPosition:'100% 50%',opacity:0,offset:.157,easing:'cubic-bezier(.27,.1,.25,1)'},
    {maskPosition:'0% 50%',opacity,offset:1}
   ]:[
    {maskPosition:'100% 50%',easing:'cubic-bezier(.3,.03,.26,1)'},
    {maskPosition:'0% 50%'}
   ];
   // On replay restore full pigment quickly, while the bristles are still at the starting edge.
   if(hover){
     keyframes[2].easing='ease-in';
     keyframes.splice(3,0,{maskPosition:'86% 50%',opacity,offset:.32,easing:'cubic-bezier(.32,.54,.32,1)'})
   }
   const job=el.animate(keyframes,{duration,delay,fill:'backwards'});
   active.set(el,job);
   job.onfinish=job.oncancel=()=>{if(active.get(el)===job)active.delete(el)}
 }
 // Measure only the portion of a stroke that can actually be seen inside its clipped section.
 let scheduled=false,started=false;
 function check(){
   scheduled=false;
   if(!started||document.hidden)return;
   const h=innerHeight;
   for(const el of waiting){
     const block=el.closest('section'),art=el.closest('.art');
     const b=(art||block).getBoundingClientRect(),r=el.getBoundingClientRect();
     const top=Math.max(b.top,r.top),bottom=Math.min(b.bottom,r.bottom);
     const visible=Math.max(0,Math.min(bottom,h)-Math.max(0,top));
     const ratio=visible/Math.max(1,Math.min(h,bottom-top));
     const portion=(Math.min(h,b.bottom)-Math.max(0,b.top))/Math.min(h,b.height);
     if(block.classList.contains('hero') || (portion>=.56 && ratio>=.64) || reduce.matches)draw(el);
   }
 }
 function update(){
   if(!scheduled&&waiting.size){scheduled=true;requestAnimationFrame(check)}
 }
 for(const el of waiting)el.style.visibility='hidden';
 for(const button of cards){
   const el=button.querySelector('.paint');
   const replay=()=>{if(started&&!reduce.matches&&!waiting.has(el)&&!active.has(el))draw(el,true)};
   button.addEventListener('pointerenter',ev=>{if(fine.matches&&ev.pointerType!=='touch')replay()});
   button.addEventListener('focusin',()=>{if(button.matches(':focus-visible'))replay()})
 }
 document.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update);
 document.addEventListener('visibilitychange',update);
 reduce.addEventListener('change',()=>{if(reduce.matches){for(const a of active.values())a.cancel();update()}});
 window.heroReady.then(()=>{started=true;check()});
}
setupBrushes();
const dialog=$('dialog'),content=$('#content');
function show(name,body){content.innerHTML='<h2>'+name+'</h2>'+body;if(!dialog.open)dialog.showModal()}
$('.close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()};
const roles=['Исследователи','Инспекторы','Просветители'],stories=['Ведут полевые дневники, наблюдают за животными и следят за тем, как меняется природа заповедника.','Обходят заповедные территории, проверяют фотоловушки и по следам узнают, какие звери прошли по тропе.','Проводят экскурсии и помогают детям и взрослым научиться замечать жизнь леса.'];
function profile(i){return '<img src="a/'+['r','i','e'][i]+'.png" alt=""><p>'+stories[i]+'</p><a href="#quiz">Найти своего героя →</a>'}
const sections=[['Герои','heroes'],['Найти своего героя','quiz'],['Предложить героя','suggest'],['Подкаст','podcast'],['О проекте','about']];
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-show]');if(!b)return;let n=b.dataset.show,i=roles.indexOf(n);
 if(i>=0)return show(n,profile(i));
 if(n==='Весь каталог')return show(n,roles.map(r=>'<button class="btn" data-show="'+r+'">'+r+' ↗</button>').join(''));
 if(n==='Поиск'){show(n,'<input type="search" placeholder="Поиск по разделам" aria-label="Поиск по разделам"><div id="results"></div>');let s=$('input');s.oninput=()=>$('#results').innerHTML=sections.filter(([k])=>k.toLowerCase().includes(s.value.trim().toLowerCase())).map(([k,id])=>'<a href="#'+id+'">'+k+' ↗</a>').join('')||'Раздел не найден';s.oninput();s.focus();return}
 show(n,({Редакция:'<p>Редакция проекта «Герои Заповедного дела» собирает и проверяет истории о людях, которые сохраняют природу России.</p><a href="#suggest">Как предложить героя →</a>','О проекте':'<p>Проект фонда «Заповедное посольство» к 110-летию заповедной системы России.</p><a href="#heroes">Познакомиться с героями →</a>',Подкаст:'<img src="a/pod.png" alt=""><p>Герои Заповедного дела</p><p>Аудиозаписи выпусков пока не подключены.</p>',Войти:'<p>В демонстрационной версии вход в личный кабинет недоступен. Тест можно пройти без регистрации.</p><a href="#quiz">Найти своего героя →</a>','Предложить героя':'<p>Для отправки истории нужен вход в личный кабинет. Подготовьте рассказ, фотографии и источники.</p><button class="btn" data-show="Войти">Войти ↗</button>'})[n])
});
const questions=[
['Где вам хотелось бы провести рабочий день?','В лесу','В экспедиции','В лаборатории'],
['Что вы возьмёте на тропу?','Блокнот','Рацию','Путеводитель'],
['Чем займётесь на рассвете?','Подсчитаю птиц','Обойду участок','Покажу группе следы'],
['Что для вас интереснее?','Найти закономерность','Решить задачу на месте','Объяснить сложное'],
['Как сохраните впечатления?','Запишу наблюдения','Отмечу маршрут','Соберу фоторепортаж'],
['Куда отправитесь после дождя?','К ручью с пробирками','Проверить настил','К детям на занятие'],
['Какая работа вам ближе?','С данными','На местности','С людьми'],
['Как вы любите учиться?','Читаю исследования','Пробую на практике','Обсуждаю с другими'],
['Что изучите на карте?','Границы ареалов','Трудные участки','Места для экскурсий'],
['Что вас больше обрадует?','Новый вид в списке','Безопасная тропа','Интерес школьников'],
['Что снимете на камеру?','Цветение орхидеи','Звериную тропу','Жизнь команды'],
['Что покажете друзьям?','Гербарий','Полевой лагерь','Музей природы'],
['С чего начнёте новый проект?','Сформулирую вопрос','Соберу снаряжение','Позову единомышленников'],
['Какой навык хотите освоить?','Распознавать голоса птиц','Читать следы','Вести экскурсии'],
['Чем займётесь зимой?','Сравню данные за год','Пройду лыжный маршрут','Проведу встречу'],
['Что вам чаще поручают?','Проверять факты','Принимать решения','Обучать новичков'],
['Что привезёте из экспедиции?','Дневник наблюдений','Новую карту троп','Сюжет для фильма'],
['Каким будет ваш следующий день?','За микроскопом','В дозоре','С группой на тропе']];
let step=0,answers=[],started=false,choice=0;
function quiz(){
 $('.progress span').textContent=started?'Вопрос':'Пример вопроса';$('.progress b').textContent=(step+1)+' из 18';
 $('.track').innerHTML=questions.map((_,j)=>'<u class="'+(j<=step?'done':'')+'"></u>').join('');
 if(step)$('h3').textContent=questions[step][0];
 $('.options').innerHTML=questions[step].slice(1).map((a,i)=>'<button aria-pressed="'+(choice===i)+'">'+(step?'':'<img alt="" src="a/'+['forest','trip','lab'][i]+'.png">')+'<span>'+a+'</span></button>').join('');
 all('.options button').forEach((b,i)=>b.onclick=()=>{choice=i;all('.options button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(started)$('#next').disabled=false})
}
quiz();
const initial=$('.test').innerHTML;
$('#start').onclick=()=>{
 if(!started){
 started=true;quiz();$('.test').insertAdjacentHTML('beforeend','<button class="btn primary" id="next">Далее →</button>');
 $('#next').onclick=()=>{
 answers.push(step?choice:[1,2,0][choice]);step++;choice=-1;
 if(step===18){
 let scores=roles.map((_,j)=>answers.filter(a=>a===j).length),i=scores.indexOf(Math.max(...scores));show('Ваше направление — '+roles[i].toLowerCase(),profile(i));
 step=0;started=false;answers=[];choice=0;$('.test').innerHTML=initial;quiz();return
 }
 quiz();$('#next').disabled=true;if(step===17)$('#next').textContent='Результат →'
 }
 }$('.test').scrollIntoView({block:'center'})
}
// Use pre-rendered alpha frames. Leave the static photographs in place until decoded.
for(const photo of all('[data-loop]')){
 const still=photo.src,loop=new Image();
 loop.fetchPriority="low";
 async function swap(){
   if(reduce.matches){photo.src=still;return}
   loop.src='a/'+photo.dataset.loop+'.webp';
   try{await loop.decode();if(!reduce.matches)photo.src=loop.src}catch{}
 }
 reduce.addEventListener('change',swap);swap()
}
async function landscape(){
 const map=$('#about>img:last-child'),brush=new Image();brush.src='a/dry.png';
 if(reduce.matches)return;
 await Promise.all([map.decode(),brush.decode()]);
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.width=840;canvas.height=466;canvas.className='map-reveal';canvas.setAttribute('aria-hidden','true');
 map.insertAdjacentElement('beforebegin',canvas);map.style.opacity=0;
 const finish=()=>{map.style.opacity=1;canvas.remove()};
 const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   observer.disconnect();
   let start=performance.now();
   function render(now){
     let time=(now-start)/1000;
     if(time>2.65||reduce.matches){finish();return}
     ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,420,233);
     ctx.globalCompositeOperation='source-over';
     // Sloping swathes overlap at their dry edges, like the print behind the portrait.
     for(let j=0;j<5;j++){
       let u=Math.min(1,Math.max(0,(time-j*.435)/.61));
       if(!u)continue;
       let reverse=j%2===0;
       ctx.save();ctx.translate(reverse?420:0,26+j*47);ctx.scale(reverse?-1:1,1);
       ctx.rotate(reverse?.084:-.085);
       const edge=-24+501*(.5-.5*Math.cos(Math.PI*u));
       ctx.beginPath();ctx.moveTo(-90,-100);
       for(let y=-100;y<=100;y++){
         let bristle=6*Math.sin(y*1.7+j)+3*Math.cos(y*3.1)+4*Math.sin(y*.21+u*5);
         ctx.lineTo(edge+bristle-.004*y*y,y);
       }
       ctx.lineTo(-90,100);ctx.closePath();ctx.clip();
       ctx.drawImage(brush,-75,-66,575,124);ctx.restore()
     }
     if(time>2.27){ctx.globalAlpha=Math.min(1,(time-2.27)/.32);ctx.fillRect(0,0,420,233);ctx.globalAlpha=1}
     ctx.globalCompositeOperation='source-in';ctx.drawImage(map,0,0,420,233);
     requestAnimationFrame(render)
   }requestAnimationFrame(render)
 },{threshold:.7});
 observer.observe(map);
}
window.heroReady.then(landscape);
