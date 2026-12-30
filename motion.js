const canvas=document.querySelector('#emblem');
const scene=canvas.parentElement;
const model=OutframeBrand.mount(canvas);
const chapters=[...document.querySelectorAll('main > section')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width:700px)');
// Scroll stops: open on Home, connect, travel left and open, cross right,
// leave for Studio, then return on the left at Contact.
const stops=[0,.36,1,2,2.75,3.42,4];
const desktopPoses=[[76,57,1.05,.07,1],[79,64,.70,0,1],[11,88,.45,.77,.48],[110,55,.72,.72,.84],[146,43,.76,.55,0],[-20,66,.71,.18,0],[23,53,.62,.04,1]];
const phonePoses=[[62,78,.71,.06,1],[74,72,.60,0,1],[13,87,.47,.91,.78],[96,76,.60,.94,.86],[150,67,.6,.55,0],[-30,75,.6,.18,0],[47,76,.47,.04,1]];
for(const chapter of chapters){
 const panel=document.createElement('div');
 panel.className='chapter-panel';
 panel.append(...chapter.childNodes);
 chapter.append(panel);
}
document.body.classList.add('storyboard');
let frame=0,previous=0,current=0,mx=0,my=0,x=0,y=0;
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(now){
 frame=0;
 const dt=Math.min(50,now-previous||16);previous=now;
 const decay=1-Math.exp(-dt/66);
 const n=Math.max(0,chapters.findLastIndex(c=>c.offsetTop<=scrollY+1));
 const next=chapters[n+1];
 const target=n+(next?Math.max(0,Math.min(1,(scrollY-chapters[n].offsetTop)/(next.offsetTop-chapters[n].offsetTop))):0);
 current+= (target-current)*(reduced.matches?1:decay);
 x+=(mx-x)*decay;y+=(my-y)*decay;
 const poses=mobile.matches?phonePoses:desktopPoses;
 const i=Math.max(0,stops.findLastIndex(stop=>stop<=current));
 const f=i===stops.length-1?0:(current-stops[i])/(stops[i+1]-stops[i]);
 chapters.forEach((chapter,index)=>{
  const distance=Math.abs(index-current);
  const t=Math.min(1,Math.max(0,(.50-distance)/.25));
  const visible=reduced.matches?Number(index===Math.round(current)):t*t*(3-2*t);
  chapter.style.setProperty('--page-alpha',visible);
  chapter.inert=index!==Math.round(current);
  chapter.style.visibility=visible>0?'visible':'hidden';
 });
 const ease=f*f*(3-2*f);
 const arc=Math.sin(Math.PI*f)**2;
 const [cx,cy,scale,open,alpha]=poses[i].map((v,k)=>v+(poses[Math.min(i+1,poses.length-1)][k]-v)*ease);
 const style=scene.style;
 style.setProperty('--cx',cx+'%');style.setProperty('--cy',(cy-(i===1?11:5)*arc)+'%');style.setProperty('--scale',scale);
 style.setProperty('--open',open);style.setProperty('--alpha',alpha);
 scene.parentElement.style.setProperty('--ground',Math.max(0,(current-3.5)*2));
 model.render(reduced.matches?0:open,reduced.matches?0:x,reduced.matches?0:y+arc*.55,reduced.matches?0:current);
 if(Math.abs(target-current)+Math.abs(mx-x)+Math.abs(my-y)>.0004)schedule();
}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=2*e.clientX/innerWidth-1;my=2*e.clientY/innerHeight-1;schedule()}});
document.addEventListener('pointerleave',()=>{mx=my=0;schedule()});
reduced.addEventListener('change',schedule);new ResizeObserver(schedule).observe(canvas);schedule();