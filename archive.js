/* Public repository snapshot. The archive refreshes from GitHub when it is opened online. */
(() => {
  'use strict';

  const root = document.getElementById('archive');
  if (!root) return;

  const owner = 'Krishu04rajput';
  const snapshot = [
    ["HIVAI","main","AI interface","A browser HUD connected to an AI provider through a FastAPI gateway.","signal"],
    ["Synapse","main","Communication","An interface for real-time messaging, voice calls, and shared spaces.","link"],
    ["Handsync","main","Robotics","Webcam gestures translated into eight servo angles for two robotic arms.","arms"],
    ["Animeverse","main","Catalog API","A FastAPI service for searching and browsing anime with AniList metadata.","orbit"],
    ["pong-game","main","Browser game","An arcade study with mouse and keyboard controls.","pong"],
    ["Nexus-browsers-","main","Interface","A browser-style dashboard built with HTML, CSS, and JavaScript.","frame"],
    ["-WebFusion","main"],
    ["AI-Forge","main","Learning","A web project titled Python to AI.","signal"],
    ["AQ","main"],
    ["BLUE-VIEL","main"],
    ["Client1","main"],
    ["CommunicationX","main","Communication","A Flask communication platform built with Socket.IO and WebRTC.","link"],
    ["CommunicationX2","main"],
    ["CommunicationX4","main"],
    ["Communicationxlowlevel","main","Communication","A Flask communication platform built with Socket.IO and WebRTC.","link"],
    ["Finance_drashboard","main"],
    ["HANDSYNC-WEB","main","Robotics","A six-channel desktop controller for an ESP32-powered robotic arm.","arms"],
    ["ironhold","main"],
    ["Krishu04rajput","main","Profile","Krishu’s developer profile and introduction.","frame"],
    ["Learn-play-fun","main"],
    ["Nexus-cloud","main"],
    ["poketracker","main"],
    ["project-x","main"],
    ["Project-X-","main"],
    ["ProjectX","main"],
    ["Prototype","main","Fitness","A workout dashboard that stores progress and measurements in the browser.","orbit"],
    ["prx-logo","main"],
    ["sign","main"],
    ["subway-runner","main","Browser game","A minimal runner set in an abandoned city.","frame"],
    ["Synapse-v3","main","Repository","","link"],
    ["Test-model","main"],
    ["Testing","main"],
    ["The_Hollow","main","Browser game","A browser horror demo made for the creator’s portfolio.","frame"],
    ["VoxelCraft","main","Web viewer","A web-based viewer for servers and bots.","frame"],
    ["Voxelcraft-browser","main"],
    ["W","main","Study planner","A local-first, 90-day study planner for Class 10.","orbit"],
    ["web","main"],
    ["WebFusion-2.0","main"],
    ["Website","main","Portfolio","The source repository for OUTFRAME Studio.","frame"],
    ["Winter-Arc","main","Fitness","A local-first personal workout dashboard.","orbit"],
    ["Workout-plan","main"],
  ];
  const record = ([name, branch, category, description, art]) => ({
    name, branch, category: category || 'Repository', description: description || '', art
  });
  let projects = snapshot.map(record);
  let currentPage = 0;
  const pageSize = 6;

  root.classList.add('project-archive');
  root.setAttribute('aria-labelledby', 'archive-heading');
  root.innerHTML = `
    <div class="archive-inner">
      <div class="archive-heading">
        <div><p class="archive-kicker">GitHub portfolio</p>
          <h2 id="archive-heading">Project archive<span>.</span></h2></div>
        <label class="archive-search">
          <span class="archive-lens" aria-hidden="true"></span>
          <input type="search" placeholder="Search projects" aria-label="Search public repositories" autocomplete="off" />
        </label>
      </div>
      <div class="archive-grid"></div>
      <div class="archive-foot">
        <p class="archive-count" role="status" aria-live="polite" aria-atomic="true"></p>
        <nav class="archive-pager" aria-label="Project pages">
          <button type="button" data-step="-1">Previous</button>
          <button type="button" data-step="1">Next</button>
        </nav>
      </div>
    </div>`;

  const grid = root.querySelector('.archive-grid');
  const count = root.querySelector('.archive-count');
  const search = root.querySelector('input');
  const pager = root.querySelector('.archive-pager');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function createCard(repo) {
    const card = element('a', 'archive-card');
    card.href = 'https://github.com/' + owner + '/' + encodeURIComponent(repo.name);
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.setAttribute('aria-label', 'Open ' + repo.name + ' on GitHub (new tab)');
    const art = element('div', 'archive-art');
    art.setAttribute('aria-hidden', 'true');
    const canvas = element('canvas');
    canvas.width = 720;
    canvas.height = 352;
    drawStudy(canvas, repo);
    art.append(canvas);
    const copy = element('div', 'archive-copy');
    copy.append(element('span', 'archive-type', repo.category), element('h3', '', repo.name));
    copy.append(element('p', 'archive-description', repo.description || 'Default branch · ' + repo.branch));
    card.append(art, copy);
    return card;
  }

  function render() {
    const words = search.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);
    const matches = projects.filter(repo => {
      const text = [repo.name, repo.category, repo.description].join(' ').toLowerCase();
      return words.every(word => text.includes(word));
    });
    const pages = Math.ceil(matches.length / pageSize);
    currentPage = Math.max(0, Math.min(currentPage, pages - 1));
    const offset = currentPage * pageSize;
    grid.replaceChildren(...matches.slice(offset, offset + pageSize).map(createCard));
    if (!matches.length) {
      const message = element('div', 'archive-empty');
      message.append(element('p', '', 'No projects match your search.'));
      const reset = element('button', '', 'Clear search');
      reset.type = 'button';
      reset.onclick = () => { search.value = ''; render(); search.focus(); };
      message.append(reset);
      grid.append(message);
    }
    count.textContent = matches.length ?
      (offset + 1) + '–' + Math.min(offset + pageSize, matches.length) + ' of ' + matches.length +
      (words.length ? ' matching projects' : ' public repositories') : '0 matching projects';
    pager.hidden = pages < 2;
    pager.children[0].disabled = currentPage === 0;
    pager.children[1].disabled = currentPage >= pages - 1;
  }

  pager.addEventListener('click', event => {
    const step = event.target.closest('button');
    if (!step || step.disabled) return;
    const activeBefore = document.activeElement;
    currentPage += Number(step.dataset.step);
    render();
    if (activeBefore === step && step.disabled) pager.querySelector('button:enabled')?.focus({preventScroll:true});
    if (root.getBoundingClientRect().top < -100) {
      root.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
    }
  });
  search.addEventListener('input', () => { currentPage = 0; render(); });

  function drawStudy(canvas, repo) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const seed = Array.from(repo.name).reduce((s, ch) => (s * 31 + ch.codePointAt(0)) >>> 0, 17);
    const kind = repo.art || ['orbit','frame','wave'][seed % 3];
    const colors = {
      signal:['#201123','#35243b','#f1c4fc'], link:['#112425','#213737','#b2eee4'],
      arms:['#251a12','#39271d','#ffb878'], orbit:['#18221f','#2a3a30','#d3e3aa'],
      pong:['#1f1c26','#393044','#d8c6fd'], frame:['#191d25','#2b3340','#b4d9fa'],
      wave:['#24221c','#38342b','#f4dcaa']
    }[kind];
    const glow = c.createRadialGradient(372,166,8,372,166,410);
    glow.addColorStop(0, colors[1]); glow.addColorStop(1, colors[0]);
    c.fillStyle = glow; c.fillRect(0,0,720,352);
    c.strokeStyle = colors[2]; c.fillStyle = colors[2]; c.globalAlpha = .16;
    for(let x=12;x<720;x+=18) for(let y=8;y<352;y+=18) c.fillRect(x,y,1,1);
    c.globalAlpha=1; c.lineJoin='round'; c.lineCap='round';
    c.translate(360,176);
    const line = (points, close=false) => {
      c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p=>c.lineTo(...p));
      if(close)c.closePath(); c.stroke();
    };
    const curve = (steps, point) => line(Array.from({length:steps+1},(_,i)=>point(i/steps)));
    const ring = (x,y,rx,ry,tilt=0) => { c.beginPath(); c.ellipse(x,y,rx,ry,tilt,0,Math.PI*2); c.stroke(); };
    const tau=Math.PI*2;
    if (kind==='signal' || kind==='wave') {
      c.rotate(-.12);
      for (let j=-26;j<=26;j++) {
        c.globalAlpha=.2+.62*(1-Math.abs(j)/28); c.lineWidth=1.55;
        curve(110,t=>{
          const x=(t-.5)*540, edge=Math.sin(t*Math.PI);
          const ridge=94*Math.exp(-Math.pow(x/102,2)-Math.pow((j+5)/19,2));
          const wave=29*Math.sin(x/41+j*.15+seed%8)*edge;
          return [x, j*3.5-ridge+wave+23];
        });
      }
    } else if (kind==='link') {
      c.rotate(-.24);
      for(let obj=0;obj<2;obj++) {
        c.save(); c.translate(obj?68:-68,0); c.rotate(obj?-.65:.6);
        for(let j=0;j<48;j++){
          const u=j/48*tau;
          c.globalAlpha=.24+.65*(.5+.5*Math.cos(u)); c.lineWidth=1.6;
          curve(54,t=>{const v=t*tau, radius=87+24*Math.cos(v);
            return [radius*Math.cos(u),radius*.47*Math.sin(u)+20*Math.sin(v)];});
        } c.restore();
      }
    } else if (kind==='arms') {
      function joint(x,y,r){ c.fillStyle=colors[0]; c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.lineWidth=2;ring(x,y,r,r);ring(x,y,r*.57,r*.57); }
      for(const direction of [-1,1]){
        c.save();c.scale(direction,1);c.translate(0,direction===1?9:-9);
        c.globalAlpha=.35; c.setLineDash([3,6]);ring(-116,15,81,81);c.setLineDash([]);c.globalAlpha=1;
        c.lineWidth=2;line([[-165,103],[-126,-4],[-58,-78],[-20,-62]]);
        line([[-145,104],[-108,4],[-54,-60],[-27,-49]]);
        joint(-155,101,13);joint(-117,0,17);joint(-57,-69,14);joint(-24,-56,8);
        line([[-25,-52],[-12,-35],[-4,-36]]);line([[-22,-62],[-6,-53],[-3,-46]]);
        c.globalAlpha=.65;line([[-190,116],[-128,116],[-121,128],[-196,128]],true); c.restore();
      }
    } else if(kind==='pong'){
      c.rotate(-.1); c.lineWidth=2;c.globalAlpha=.8;c.strokeRect(-205,-100,410,200);
      c.setLineDash([5,9]);line([[0,-100],[0,100]]);c.setLineDash([]);
      c.fillRect(-184,-67,11,63); c.fillRect(173,13,11,63);
      for(let i=0;i<12;i++){c.globalAlpha=(i+1)/12;c.fillRect(-101+i*13,60-i*8,9,9);}
    } else if(kind==='frame'){
      c.rotate(-.19); const skew=seed%18-8;
      for(let i=0;i<28;i++){ const a=1-i*.019,dx=(i-14)*4;
        c.globalAlpha=.2+.63*i/28;c.lineWidth=1.8;
        line([[-144*a+dx,-74*a+skew],[87*a+dx,-92*a],[144*a+dx,66*a],[-87*a+dx,92*a]],true);
      }
    } else {
      c.rotate(-.31); const shift=(seed%41)/180;
      for(let j=0;j<65;j++){const t=j/64, u=t*tau;
        c.lineWidth=1.35;c.globalAlpha=.23+.58*(1-t);
        ring(Math.cos(u+shift)*55,Math.sin(u)*22,91+22*Math.cos(u),40+26*Math.sin(u),u*.54+shift);
      }
    }
    c.globalAlpha=1;
  }

  async function refresh() {
    const known = new Map(projects.map(repo=>[repo.name,repo]));
    const live=[];
    for(let page=1;;page++){
      const reply=await fetch('https://api.github.com/users/'+owner+'/repos?type=owner&per_page=100&page='+page, {credentials:'omit',referrerPolicy:'no-referrer'});
      if(!reply.ok)return;
      const batch=await reply.json();
      if(!Array.isArray(batch))return;
      for(const repo of batch){
        if(repo.private || repo.owner?.login?.toLowerCase()!==owner.toLowerCase())continue;
        const saved=known.get(repo.name);
        live.push({
          name:repo.name,branch:repo.default_branch,art:saved?.art,
          category:saved?.category && saved.category!=='Repository' ? saved.category : (repo.language || 'Repository'),
          description:saved?.description || repo.description || ''
        });
      }
      if(batch.length<100)break;
    }
    if(!live.length)return;
    const order=new Map(snapshot.map(([name],index)=>[name,index]));
    live.sort((a,b)=>(order.get(a.name)??Infinity)-(order.get(b.name)??Infinity)||a.name.localeCompare(b.name));
    projects=live;
    // Avoid replacing a link while a visitor is using it.
    if(!grid.contains(document.activeElement))render();
  }
  render();
  if(/^https?:$/.test(location.protocol)){
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();refresh().catch(()=>{});}
      },{rootMargin:'350px'});
      observer.observe(root);
    }else{refresh().catch(()=>{});}
  }
})();
