const rail=document.querySelector('.rail');
const cards=[...rail.children];
let active=0;
function positionCards(){
 const center=rail.getBoundingClientRect().left+rail.clientWidth/2;
 let nearest=Infinity;
 cards.forEach((card,i)=>{
  const box=card.getBoundingClientRect();
  const distance=Math.abs(box.left+box.width/2-center);
  const focus=Math.max(0,1-distance/(box.width+24));
  card.style.setProperty('--lift',(-18*focus)+'px');
  card.style.setProperty('--alpha',.59+.41*focus);
  if(distance<nearest){nearest=distance;active=i}
 });
 document.querySelector('#prev').disabled=active===0;
 document.querySelector('#next').disabled=active===cards.length-1;
}
function advance(step){
 const chosen=cards[Math.min(cards.length-1,Math.max(0,active+step))];
 const offset=chosen.getBoundingClientRect().left-rail.getBoundingClientRect().left+(chosen.offsetWidth-rail.clientWidth)/2;
 rail.scrollBy({left:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
rail.addEventListener('scroll',positionCards,{passive:true});
new ResizeObserver(positionCards).observe(rail);
if(innerWidth>700){rail.style.scrollSnapType='none';rail.scrollLeft=rail.scrollWidth/2-rail.clientWidth/2;rail.addEventListener('pointerdown',()=>rail.style.scrollSnapType='',{once:true});}
document.querySelector('#prev').onclick=()=>advance(-1);
document.querySelector('#next').onclick=()=>advance(1);
rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}};
document.querySelector('#copy').onclick=async function(){
 try{await navigator.clipboard.writeText('k.rajput05422@gmail.com');this.textContent='Copied'}
 catch{this.textContent='Select the email address to copy'}
};
const hobbyNames=["HIVAI","Synapse","Handsync","Animeverse","pong-game","Nexus-browsers-","-WebFusion","AI-Forge","AQ","BLUE-VIEL","Client1","CommunicationX","CommunicationX2","CommunicationX4","Communicationxlowlevel","Finance_drashboard","HANDSYNC-WEB","ironhold","Krishu04rajput","Learn-play-fun","Nexus-cloud","poketracker","project-x","Project-X-","ProjectX","Prototype","prx-logo","sign","subway-runner","Synapse-v3","Test-model","Testing","The_Hollow","VoxelCraft","Voxelcraft-browser","W","web","WebFusion-2.0","Website","Winter-Arc","Workout-plan"];
const hobbyList=document.querySelector('.hobbies');
function showHobbies(names){
 const links=names.filter(name=>!['website','webcore','harbor04','foxfy','icebergos'].includes(name.toLowerCase().replace(/[^a-z0-9]/g,''))).map(name=>{
 const link=document.createElement('a');link.textContent=name;link.href='https://github.com/Krishu04rajput/'+encodeURIComponent(name);return link;
 });
 hobbyList.replaceChildren(...links);
}
showHobbies(hobbyNames);
document.querySelector('details').addEventListener('toggle',async function refresh(){
 if(!this.open)return;
 try{
 const names=[];
 for(let page=1;;page++){
 const response=await fetch('https://api.github.com/users/Krishu04rajput/repos?per_page=100&page='+page);
 if(!response.ok)return;
 const repos=await response.json();names.push(...repos.map(repo=>repo.name));if(repos.length<100)break;
 }
 showHobbies(names);this.removeEventListener('toggle',refresh);
 }catch{}
});
