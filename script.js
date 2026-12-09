const menu=document.querySelector('.menu'),links=document.querySelector('.links');menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false')}));if('IntersectionObserver' in window){document.documentElement.classList.add('js');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}
const copyrightYear = document.getElementById('copyright-year');
function updateCopyrightYear(){ if(copyrightYear) copyrightYear.textContent = new Date().getFullYear(); }
updateCopyrightYear();
window.addEventListener('pageshow', updateCopyrightYear);
setInterval(updateCopyrightYear, 60000);

// Native details: animate both directions, including interrupted clicks.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const faqControls = [];
document.querySelectorAll('.faq-item').forEach(item => {
  const summary = item.querySelector('summary');
  const answer = item.querySelector('.faq-answer');
  let animation = null;
  let targetOpen = item.open;
  function setOpen(open) {
    if (targetOpen === open) return;
    if (reduceMotion.matches || !answer.animate) {
      if (animation) { animation.cancel(); animation = null; }
      targetOpen = open;
      item.open = open;
      item.classList.remove('is-animating','is-closing');
      return;
    }
    const currentHeight = item.open ? answer.getBoundingClientRect().height : 0;
    const currentPadding = item.open ? getComputedStyle(answer).paddingBottom : "0px";
    const currentOpacity = item.open ? Number(getComputedStyle(answer).opacity) : 0;
    if (animation) animation.cancel();
    targetOpen = open;
    item.open = true;
    item.classList.toggle('is-closing', !targetOpen);
    item.classList.add('is-animating');
    const fullHeight = answer.getBoundingClientRect().height;
    const fullPadding = getComputedStyle(answer).paddingBottom;
    const next = answer.animate([
      {height:currentHeight+'px',opacity:currentOpacity,paddingBottom:currentPadding,clipPath:`inset(0 0 ${currentHeight===0?'100%':'0'} 0)`},
      {height:(targetOpen?fullHeight:0)+'px',opacity:targetOpen?1:0,paddingBottom:targetOpen?fullPadding:"0px",clipPath:`inset(0 0 ${targetOpen?'0':'100%'} 0)`}
    ],{duration:550,easing:'cubic-bezier(.22,.75,.25,1)',fill:'both'});
    animation = next;
    next.onfinish = () => {
      if (animation !== next) return;
      item.open = targetOpen;
      next.cancel(); animation = null;
      item.classList.remove('is-animating','is-closing');
    };
  }
  const control = { close: () => setOpen(false) };
  faqControls.push(control);
  summary.addEventListener('click', event => {
    event.preventDefault();
    const open = !targetOpen;
    if (open) faqControls.forEach(other => { if (other !== control) other.close(); });
    setOpen(open);
  });
});

// Integration-ready, local event only; no personal data or external tracking.
document.querySelectorAll('[data-contact-location]').forEach(link=>link.addEventListener('click',()=>{window.dispatchEvent(new CustomEvent('coralcred:contact_click',{detail:{channel:'whatsapp',location:link.dataset.contactLocation}}));}));

// Smooth, interruptible navigation for all same-page anchors.
(() => {
  let frame = 0;
  const cancel = () => { cancelAnimationFrame(frame); frame = 0; };
  ['wheel','touchstart','pointerdown','keydown','popstate'].forEach(type => window.addEventListener(type,cancel,{passive:true}));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault(); cancel();
    const start = window.scrollY;
    const offset = (document.querySelector('header')?.getBoundingClientRect().height || 0) + 15;
    const end = hash === '#inicio' ? 0 : Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,start+target.getBoundingClientRect().top-offset));
    if (location.hash !== hash) history.pushState(null,'',hash);
    const finish = () => { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); };
    if (reduceMotion.matches || Math.abs(end-start)<2) { window.scrollTo({top:end,behavior:'instant'}); finish(); return; }
    const duration = Math.min(1250,Math.max(650,500+Math.abs(end-start)*0.14));
    const began = performance.now();
    const tick = now => {
      const t = Math.min(1,(now-began)/duration);
      const eased = t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
      window.scrollTo({top:start+(end-start)*eased,behavior:'instant'});
      if(t<1) frame=requestAnimationFrame(tick); else {frame=0;finish();}
    };
    frame=requestAnimationFrame(tick);
  });
})();
