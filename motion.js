const canvas = document.querySelector('#emblem');
const model = OutframeBrand.mount(canvas);
const chapters = [...document.querySelectorAll('main > section')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 700px)');
const poses = [
  // Horizontal center, vertical center, scale, plate separation, opacity.
  [74,53,1.12,0,1], [88,29,.74,.70,.53], [95,50,.96,1,.68],
  [81,21,.54,.54,.43], [28,53,.88,0,1]
];
const mobile = [[58,69,.76,0,1],[89,20,.42,.72,.36],[93,65,.63,1,.4],[83,18,.38,.55,.34],[50,73,.60,0,1]];
let progress = 0, px = 0, py = 0, mx = 0, my = 0, frame = 0;
function draw(){
  frame = 0;
  let index = chapters.findLastIndex(section => section.offsetTop <= scrollY + 1);
  index = Math.max(0,index);
  const next = chapters[index+1];
  const fraction = next ? Math.min(1,Math.max(0,(scrollY-chapters[index].offsetTop)/(next.offsetTop-chapters[index].offsetTop))) : 0;
  const target = index + fraction;
  progress += (target-progress)*(reduced.matches ? 1 : .17);
  const stage = Math.min(poses.length-1,Math.floor(progress));
  const t = progress-stage, eased = t*t*(3-2*t);
  const table = compact.matches ? mobile : poses;
  const [x,y,scale,open,opacity] = table[stage].map((v,i)=>v+(table[Math.min(stage+1,4)][i]-v)*eased);
  px+=(mx-px)*.16; py+=(my-py)*.16;
  canvas.style.left=x+'%';canvas.style.top=y+'%';
  canvas.style.transform='translate(-50%,-50%) scale('+scale+')';
  canvas.style.opacity=opacity;
  model.render(reduced.matches ? 0 : open,px,py,0);
  if(Math.abs(progress-target)+Math.abs(px-mx)+Math.abs(py-my)>.001) schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
reduced.addEventListener('change',schedule);
addEventListener('pointermove',event=>{
 if(event.pointerType==='mouse'&&!reduced.matches){mx=event.clientX/innerWidth*2-1;my=event.clientY/innerHeight*2-1;schedule()}
});
new ResizeObserver(schedule).observe(canvas);
schedule();