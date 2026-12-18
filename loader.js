(()=>{
 const loader=document.getElementById('loader');
 if(!loader||!document.documentElement.classList.contains('loading'))return;
 const canvas=loader.querySelector('canvas'),readout=loader.querySelector('b');
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const started=performance.now(),ctx=canvas.getContext('2d');
 const finish=window.openHero;
 try{
 // Build the impression once, with distinct dry bristles and a feathered tip.
 const ink=document.createElement('canvas');ink.width=ink.height=720;
 const g=ink.getContext('2d'),tau=2*Math.PI;
 let seed=1202;function rnd(){seed=(seed*48271)%2147483647;return seed/2147483647}
 g.translate(360,360);g.lineCap='round';
 for(let j=0;j<350;j++){
  const lane=(rnd()*2-1)*1.12,sparse=Math.abs(lane)>.76;
  const phase=rnd()*tau,freq=3+rnd()*6,from=rnd()*.125,to=tau+.092-rnd()*(sparse?.69:.20);
  g.lineWidth=sparse?.55+rnd()*1.7:1+rnd()*2.9;
  g.strokeStyle=['#173e2b','#234d33','#305c38','#2d5739','#315d42'][j%5];
  g.globalAlpha=sparse?.12+rnd()*.41:.35+rnd()*.6;
  g.beginPath();
  for(let a=from;a<to;a+=.009){
    const thick=38+7*Math.sin(a*2-.7)+3*Math.cos(a*4)-11*Math.pow(a/tau,7);
    const r=277+6*Math.cos(3*a+.3)+5*Math.sin(2*a)+lane*thick+3*Math.sin(phase+a*freq)+rnd()*1.6;
    const x=r*Math.sin(a),y=-r*Math.cos(a);
    if((sparse&&rnd()<.09)||rnd()<.003)g.moveTo(x,y);else g.lineTo(x,y)
  }g.stroke()
 }
 g.globalCompositeOperation="destination-out";
 for(let j=0;j<52;j++){
   const r=277+(rnd()-.5)*76,start=rnd()*tau,len=.12+rnd()*.86;
   g.beginPath();g.globalAlpha=.12+.52*rnd();g.lineWidth=.55+rnd()*2.2;
   for(let a=start;a<start+len;a+=.008){
    const R=r+6*Math.cos(3*a+.3)+5*Math.sin(2*a)+1.4*Math.sin(a*7);
    g.lineTo(R*Math.sin(a),-R*Math.cos(a))
   }g.stroke()
 }
 function paint(n){
  ctx.clearRect(0,0,720,720);
  if(n>0){
   ctx.save();ctx.translate(360,360);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-360);
   const angle=n*.01*tau;ctx.arc(0,0,360,-Math.PI/2,angle-Math.PI/2);
   if(n<100)for(let k=350;k>191;k-=1){
    let a=angle-Math.min(angle,.045+.024*Math.sin(k*1.77)+.013*Math.sin(k*.413)+.02*Math.cos(k*.10)+.014*Math.cos(k*2.23));
    ctx.lineTo(k*Math.sin(a),-k*Math.cos(a))
   }
   ctx.closePath();ctx.clip();ctx.drawImage(ink,-360,-360);ctx.restore()
  }
  readout.textContent=Math.floor(n)+'%';loader.setAttribute('aria-valuenow',Math.floor(n))
 }
 const items=[...document.querySelectorAll('header img, .hero img')].filter(el=>el.currentSrc||el.src);
 for(const src of ['a/dry.png','a/tip.png']){
   const sprite=new Image();sprite.src=src;items.push(sprite)
 }
 const jobs=items.map(img=>img.decode());

 jobs.push(document.fonts.load('600 18px Onest'),document.fonts.load('800 32px Cond'));
 let done=0,display=0,previous=started;
 for(const job of jobs)Promise.resolve(job).then(()=>done++,()=>done++);
 function step(now){
  if(!loader.isConnected)return;
  const dt=Math.min(60,now-previous);previous=now;
  let goal=100*done/jobs.length;
  if(still.matches)display=goal;
  else display=Math.min(goal,display+dt*.081,display+(goal-display)*Math.min(1,dt/84)+dt*.008);
  if(done===jobs.length&&display>99.84)display=100;
  paint(display);
  if(display<100)requestAnimationFrame(step);
  else{
   setTimeout(()=>{loader.classList.add('fading');setTimeout(finish,still.matches?0:280)},still.matches?0:175)
  }
 }
 paint(0);requestAnimationFrame(step)
 }catch(e){finish()}
})();

// Keep the full still visible until both photographic layers are ready.
// The motion below the fold should never hold up the opening collage.
window.heroReady.then(()=>{
 // Optional review version: compare still cards with the existing card loops.
 if(new URLSearchParams(location.search).get('motion')==='calm')return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cards=[...document.querySelectorAll('[data-story]')];
 const preload=new Map(),mount=new Map();
 const prepare=holder=>{
   if(reduced.matches || preload.has(holder))return;
   const base=new Image(),gif=new Image(),id=holder.dataset.story;
   base.alt=gif.alt='';
   base.fetchPriority=gif.fetchPriority='low';
   base.decoding=gif.decoding='async';
   base.src='a/'+id+'-still.png?v=7';
   gif.src='a/'+id+'-story.gif?v=7';
   const ready=Promise.all([base.decode(),gif.decode()]).then(()=>[base,gif]).catch(()=>{
     if(preload.get(holder)===ready)preload.delete(holder);
     return null;
   });
   preload.set(holder,ready);
 };
 // Start each loop with the card in view. GIFs have independent, non-equal cycles.
 const show=async holder=>{
   if(reduced.matches || mount.has(holder))return;
   prepare(holder);
   const original=holder.firstElementChild;
   mount.set(holder,original);
   const requested=preload.get(holder);
   const pair=await requested;
   if(pair && preload.get(holder)!==requested)return;
   if(!pair){if(!preload.has(holder))mount.delete(holder);return}
   if(!reduced.matches && mount.has(holder))holder.replaceChildren(...pair);
 };
 let near,visible;
 function watch(){
   if(reduced.matches){
     near?.disconnect();visible?.disconnect();
     for(const [holder,original] of mount)holder.replaceChildren(original);
     mount.clear();preload.clear();
     return;
   }
   if(!('IntersectionObserver' in window)){cards.forEach(show);return}
   near=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       prepare(entry.target);near.unobserve(entry.target);
     }
   },{rootMargin:matchMedia('(max-width:1030px)').matches?'200px 0px':'500px 0px'});
   visible=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.intersectionRatio>=.24){
       show(entry.target);visible.unobserve(entry.target);
     }
   },{threshold:.24});
   for(const holder of cards){near.observe(holder);visible.observe(holder)}
 }
 reduced.addEventListener('change',watch);
 watch();
});
