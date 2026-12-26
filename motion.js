const canvas=document.querySelector('#emblem');
const scene=canvas.parentElement;
const model=OutframeBrand.mount(canvas);
const chapters=[...document.querySelectorAll('main > section')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');
// Center, scale, distance between halves, opacity.
const desktopPoses=[[82,71,1.48,0,1],[108,89,.84,.84,.88],[99,53,1.21,.97,1],[103,39,.72,.78,0],[27,60,.84,0,1]];
const phonePoses=[[77,74,1.06,0,1],[106,83,.57,.80,.6],[102,72,.62,1,.8],[105,40,.5,.7,0],[52,76,.61,0,1]];
let frame=0,previous=0,current=0,mx=0,my=0,x=0,y=0;
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(now){
 frame=0;
 const dt=Math.min(50,now-previous||16);previous=now;
 const decay=1-Math.exp(-dt/84);
 const n=Math.max(0,chapters.findLastIndex(c=>c.offsetTop<=scrollY+1));
 const next=chapters[n+1];
 const target=n+(next?Math.max(0,Math.min(1,(scrollY-chapters[n].offsetTop)/(next.offsetTop-chapters[n].offsetTop))):0);
 current+= (target-current)*(reduced.matches?1:decay);
 x+=(mx-x)*decay;y+=(my-y)*decay;
 const poses=mobile.matches?phonePoses:desktopPoses;
 const i=Math.floor(current),f=current-i;
 const ease=f*f*f*(f*(f*6-15)+10);
 const [cx,cy,scale,open,alpha]=poses[i].map((v,k)=>v+(poses[Math.min(i+1,4)][k]-v)*ease);
 const style=scene.style;
 style.setProperty('--cx',cx+'%');style.setProperty('--cy',cy+'%');style.setProperty('--scale',scale);
 style.setProperty('--open',open);style.setProperty('--alpha',alpha);
 style.setProperty('--ground',Math.max(0,(current-3.5)*2));
 model.render(reduced.matches?0:open,reduced.matches?0:x,reduced.matches?0:y);
 if(Math.abs(target-current)+Math.abs(mx-x)+Math.abs(my-y)>.0004)schedule();
}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=2*e.clientX/innerWidth-1;my=2*e.clientY/innerHeight-1;schedule()}});
document.addEventListener('pointerleave',()=>{mx=my=0;schedule()});
reduced.addEventListener('change',schedule);new ResizeObserver(schedule).observe(canvas);schedule();