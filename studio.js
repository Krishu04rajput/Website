(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const sequence = get('.sequence');
  const viewport = get('.viewport');
  const stage = get('.instrument');
  const brandCanvas = get('#emblem-canvas');
  const machineCanvas = get('#m1-canvas');
  const brand = OutframeBrand.mount(brandCanvas);
  const machine = OutframeMachine.mount(machineCanvas);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const slider = get('#separation');
  const toggle = get('#motion');
  const opening = get('.opening');
  const engineering = get('.engineering');
  const next = get('#continue');
  const clamp = (n, low=0, high=1) => Math.min(high, Math.max(low,n));
  let progress = 0;
  let manual = null;
  let paused = motion.matches;
  let active = true;
  let frame = 0;
  let clock = 0;
  let last = 0;
  let pointerX = 0, pointerY = 0, x = 0, y = 0;
  let lastState = null;

  function draw(now) {
    frame = 0;
    if (!active || document.hidden) { last = 0; return; }
    if (!paused && last) clock += Math.min(70, now - last) / 1000;
    last = now;
    x += ((paused ? 0 : pointerX) - x) * .16;
    y += ((paused ? 0 : pointerY) - y) * .16;
    const mix = paused ? Number(progress >= .43) : clamp((progress - .31) / .21);
    const isMachine = mix >= .5;
    const separation = manual ?? (paused ? 0 : clamp((progress - .54) / .44));
    sequence.style.setProperty('--mix',mix.toFixed(4));
    sequence.style.setProperty('--cycle',progress.toFixed(4));
    if (mix < 1) brand.render(paused ? 0 : clamp(progress / .46), x, y, clock);
    if (mix > 0) machine.render(separation,x,y);
    const percent = String(Math.round(separation * 100));
    if (slider.value !== percent) slider.value = percent;
    get('#percentage').value = percent + '%';
    if (lastState !== isMachine) {
      lastState = isMachine;
      opening.inert = isMachine;
      engineering.inert = !isMachine;
      brandCanvas.setAttribute('aria-hidden', String(isMachine));
      machineCanvas.setAttribute('aria-hidden', String(!isMachine));
      get('#art-name').textContent = isMachine ? 'M1 / Mechanical assembly' : 'OUTFRAME / Emblem study';
      next.href = isMachine ? '#studio' : '#machine';
      get('#scroll-label').textContent = isMachine ? 'Explore the studio' : 'Scroll to inspect';
    }
    if (!paused && (mix < 1 || Math.abs(x-pointerX)+Math.abs(y-pointerY)>.002)) requestDraw();
  }
  function requestDraw() {
    if (!frame && active && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function syncScroll() {
    const length = sequence.offsetHeight - viewport.offsetHeight;
    const nextProgress = clamp((parseFloat(getComputedStyle(viewport).top) - sequence.getBoundingClientRect().top) / Math.max(1,length));
    if (Math.abs(nextProgress-progress)>.0001) manual = null;
    progress = nextProgress;
    requestDraw();
  }
  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Enable motion' : 'Pause motion';
    toggle.setAttribute('aria-pressed',String(paused));
    if (paused) { x=0; y=0; }
    requestDraw();
  }
  toggle.addEventListener('click',()=>setPaused(!paused));
  slider.addEventListener('input',()=>{manual=Number(slider.value)/100;requestDraw();});
  stage.addEventListener('pointermove',event=>{
    const rect=stage.getBoundingClientRect();
    pointerX=clamp((event.clientX-rect.left)/rect.width*2-1,-1,1);
    pointerY=clamp((event.clientY-rect.top)/rect.height*2-1,-1,1);
    requestDraw();
  });
  stage.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;requestDraw();});
  window.addEventListener('scroll',syncScroll,{passive:true});
  window.addEventListener('resize',syncScroll);
  document.addEventListener('visibilitychange',()=>{last=0;requestDraw();});
  motion.addEventListener('change',event=>setPaused(event.matches));
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;last=0;requestDraw();}).observe(viewport);
  const shows = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      shows.unobserve(entry.target);
      if (paused || typeof anime !== 'function') continue;
      anime({targets:entry.target.children,translateY:[18,0],opacity:[.65,1],delay:anime.stagger(65),duration:640,easing:'easeOutCubic'});
    }
  },{threshold:.12});
  document.querySelectorAll('.studio-heading,.practice-list,.contact').forEach(node=>shows.observe(node));
  setPaused(paused);
  syncScroll();
})();
