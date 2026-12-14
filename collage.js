(()=>{
const scene=document.querySelector('.scene'),get=s=>scene.querySelector(s),{sin,cos,PI,max,min,abs}=Math,turn=PI*2,reduce=matchMedia('(prefers-reduced-motion: reduce)');
function surface(el,w,h,scale=2){
 el.width=w*scale;el.height=h*scale;
 const c=el.getContext('2d');c.scale(scale,scale);return c
}
function overlay(parent,w,h,name){
 const el=document.createElement('canvas');el.className=name;get(parent).append(el);return surface(el,w,h)
}
let seed=5117;function random(){seed=seed*16807%2147483647;return seed/2147483647}
function meadow(front){
 const c=surface(get(front?'.front':'.back'),180,180,3);
 const blades=Array.from({length:front?50:84},(_,j)=>{
 const f=random(),x=front?56+f*62:55+f*43,y=front?144+f*26+random()*5:141+random()*9;
 const height=(front?18+random()*50:35+random()*76)*(1-.35*f);
 return {x,y,height,lean:(random()-.8)*height*.7,v:Math.floor(61+random()*119),weight:.52+random()*1.23,head:j%7===0,phase:random()*2}
 });
 return t=>{
 c.clearRect(0,0,180,180);
 for(let {x,y,height:h,lean,v,weight:w,head,phase:p} of blades){
 const wind=h*(.065*sin(t*1.65+p*.46)+.026*sin(t*3.1+p)+.019*sin(t*4.77-x*.08)),a=x+lean+wind,b=y-h;
 c.fillStyle='rgb('+v+','+(v-2)+','+(v-4)+')';c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x+lean*.24-w*.4,y-.69*h,a,b);c.quadraticCurveTo(x+lean*.28+w*.4,y-.62*h,x+w*.4,y);c.fill();
 if(head){c.save();c.translate(a,b);c.rotate(Math.atan2(lean*.95+wind,h*.61));for(let j=0;j<10;j++){c.beginPath();c.ellipse((j%2?1:-1)*.84,j*1.31,.64,2.4,j%2?.45:-.45,0,turn);c.fill()}c.restore()}
 }
 }
}
// Project a pair of articulated wings. Primary feathers follow the wrist with a lag.
function wing(c,phase,far){
 const q=phase+(far?.22:0),lift=cos(q),tip=cos(q-.44);
 const elbow=[far?-2:3,-15*lift],wrist=[far?-5:9+3*sin(q),-15*lift-13*tip];
 c.save();c.translate(0,-1);if(far)c.scale(.75,.73);
 const grad=c.createLinearGradient(-7,0,14,0);
 grad.addColorStop(0,far?'#c5c0ba':'#858486');grad.addColorStop(.59,far?'#908985':'#615d58');grad.addColorStop(1,'#383532');
 c.fillStyle=grad;c.beginPath();c.moveTo(-7,1);
 c.quadraticCurveTo(elbow[0]-8,elbow[1],wrist[0]-5,wrist[1]);c.lineTo(wrist[0]+6,wrist[1]);
 c.quadraticCurveTo(elbow[0]+9,elbow[1],7,1);c.closePath();c.fill();
 for(let j=0;j<7;j++){
 const u=j/6,x=wrist[0]-5+u*10,y=wrist[1],l=10+3*sin(PI*u);
 const X=x+(far?-1:1)*(u*8-1+2*sin(q)),Y=y-l*cos(q-.63);
 c.fillStyle=j%2?'#393735':'#474441';c.beginPath();c.moveTo(x-1.6,y+2*tip);
 c.quadraticCurveTo(x-1,y-4*tip,X,Y);c.quadraticCurveTo(X+1,Y+tip,x+1.6,y+2*tip);c.fill()
 }c.restore()
}
async function cranes(){
 const photo=get('.lake>img');await photo.decode();
 let bg=document.createElement('canvas'),s=surface(bg,200,112,1);s.drawImage(photo,90,20,200,112,0,0,200,112);
 const sky=s.getImageData(0,0,200,112),bodies=[];
 for(const [x,y,k] of [[51,57,1],[165,80,.815]]){
 let body=document.createElement('canvas'),g=surface(body,78,19,1);g.drawImage(bg,x-44,y-7,78,19,0,0,78,19);
 let data=g.getImageData(0,0,78,19);
 for(let j=0;j<19;j++)for(let i=0;i<78;i++){
 const a=(j*78+i)*4,D=data.data;
 if(j<1||D[a+2]-D[a]>46||i>44+31*k||i<44-43*k)D[a+3]=0
 }
 g.putImageData(data,0,0);bodies.push({body,x,y,k});
 const l=Math.round(x-45*k),r=Math.round(x+34*k);
 for(let j=Math.floor(y-43*k);j<y+12;j++)for(let i=l;i<=r;i++){
 let u=(i-l)/(r-l),a=(200*j+i)*4,m=min(1,(j-y+43*k)/3,(y+12-j)/3);
 for(let z=0;z<3;z++)sky.data[a+z]=sky.data[a+z]*(1-m)+m*((1-u)*sky.data[(200*j+l)*4+z]+u*sky.data[(200*j+r)*4+z])
 }
 }
 s.putImageData(sky,0,0);let c=overlay('.lake',200,112,'birds');
 return t=>{
 c.drawImage(bg,0,0);
 bodies.forEach(({body,x,y,k},i)=>{
 const period=i?8.3:7.6,u=(t+i*1.32)%period,ang=turn*2*min(u/4.2,1);
 c.save();c.translate(x+sin(t*.72+i)*1.8,y+1.4*sin(t*1.2+i)+.86*cos(ang));c.scale(k,k);
 wing(c,ang,true);c.strokeStyle='#696968';c.lineWidth=1.6;c.beginPath();c.moveTo(-32,-2.1);c.quadraticCurveTo(-20,-.5,-8,-1);c.stroke();c.drawImage(body,-44,-7);wing(c,ang,false);c.restore()
 })
 }
}
function blinking(selector,profile){
 const c=overlay(selector,profile?235:500,profile?287:669,'eyes');
 const eyes=profile?[[105.9,42,10.6,3,-2.5,2.1,97]]:[[196,156,34,-3,-9.6,2.4,97],[260,149,45,-3,-11,2.6,126]];
 let drawing=false;
 return t=>{
 const u=t%(profile?14.8:17.2);
 const dt=Math.min(...(profile?[5.1,12.4]:[3.32,9.76,14.45]).map(start=>u>=start?u-start:Infinity));
 if(dt>.213&&!drawing)return;
 c.clearRect(0,0,c.canvas.width,c.canvas.height);drawing=false;
 if(dt>.213)return;
 const q=dt<.075?sin(dt/.075*PI/2):dt<.102?1:cos((dt-.102)/.111*PI/2);
 drawing=true;
 for(let [x,y,w,s,h,b,tone] of eyes){
 c.save();c.translate(x,y);c.transform(1,s/w,0,1,0,0);
 const gray=n=>'rgb('+n+','+n+','+n+')',grad=c.createLinearGradient(0,h-2,0,b+2);
 grad.addColorStop(0,gray(tone-26));grad.addColorStop(.64,gray(tone+19));grad.addColorStop(1,gray(tone-15));
 c.fillStyle=grad;c.globalAlpha=min(1,q*2.7);c.beginPath();
 c.moveTo(0,0);c.bezierCurveTo(.23*w,1.24*h,.56*w,1.29*h,w,0);
 const lid=(1-q)*h+q*b;
 c.bezierCurveTo(.68*w,1.42*lid,.24*w,1.35*lid,0,0);c.fill();
 c.strokeStyle=gray(tone-63);c.lineWidth=profile?1.15:2.05;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.24*w,1.35*lid,.68*w,1.42*lid,w,0);c.stroke();c.restore()
 }
 }
}
async function run(){
 const grass=[meadow(false),meadow(true)];grass.forEach(fn=>fn(0));
 if(reduce.matches)return;
 const birds=await cranes(),loops=[...grass,birds,blinking('.woman',false),blinking('.note',true)];
 let playing=false,raf=0,start=0,time=0,prev=-100;
 function frame(now){
 if(!playing)return;
 raf=requestAnimationFrame(frame);if(now-prev<29)return;
 prev=now;time=(now-start)/1000;loops.forEach(f=>f(time))
 }
 function toggle(on){
 if(on===playing)return;playing=on;
 if(!on){cancelAnimationFrame(raf);return}
 start=performance.now()-1000*time;raf=requestAnimationFrame(frame)
 }
 let visible=false;const sync=()=>toggle(visible&&!document.hidden&&!reduce.matches);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(scene);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',()=>{sync();if(reduce.matches)loops.forEach(f=>f(0))})
}
window.heroReady.then(run)
})();
