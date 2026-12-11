window.ExodusApp=(()=>{
 const root=document.documentElement,display=window.matchMedia('(display-mode: standalone)'),viewport=window.visualViewport;
 const preview=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('app-preview')==='1';
 let installed=preview||display.matches||navigator.standalone===true,frame=0,depth=0,ignorePop=false,handlingPop=false,observer;
 const isTouch=()=>preview||window.matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
 const editable=el=>el instanceof Element&&el.matches('input:not([type="checkbox"]):not([type="button"]),textarea,select,[contenteditable="true"]');
 function sizeViewport(){
  frame=0;
  if(viewport&&Math.abs(viewport.scale-1)>.01)return;
  const height=viewport?.height||window.innerHeight,offset=Math.max(0,window.innerHeight-height-(viewport?.offsetTop||0));
  const keyboard=installed&&editable(document.activeElement)&&offset>100;
  const justOpened=keyboard&&!root.classList.contains('keyboard-open');
  root.style.setProperty('--app-height',Math.round(height)+'px');root.style.setProperty('--keyboard-offset',keyboard?Math.round(offset)+'px':'0px');
  root.classList.toggle('keyboard-open',keyboard);
  if(justOpened)requestAnimationFrame(()=>document.activeElement?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'}));
 }
 function scheduleViewport(){if(!frame)frame=requestAnimationFrame(sizeViewport);}
 function configureInputs(parent=document){
  for(const input of parent.querySelectorAll('input,textarea')){
   if(input.type==='email'){input.setAttribute('autocapitalize','none');input.setAttribute('autocorrect','off');input.setAttribute('inputmode','email');}
   if(input.type==='password'||/phrase|words|address/.test(input.id)){input.setAttribute('autocapitalize','none');input.setAttribute('autocorrect','off');input.spellcheck=false;}
   if(input.type==='number'||/swap-input|send-fiat|buy-amount/.test(input.id))input.setAttribute('inputmode','decimal');
   if(!input.hasAttribute('enterkeyhint'))input.setAttribute('enterkeyhint',/search/.test(input.id)?'search':input.type==='password'?'go':'next');
  }
 }
 function panelDepth(){return Number(!!document.querySelector('.asset-layer:not([hidden])'))+Number(!!document.querySelector('#sheet:not([hidden])'));}
 function syncPanels(){
  if(!installed||handlingPop)return;
  const next=panelDepth();
  if(next>depth){for(let level=depth+1;level<=next;level++)history.pushState({...history.state,exodusDepth:level},'');depth=next;}
  else if(next<depth){const delta=next-depth;depth=next;ignorePop=true;history.go(delta);}
 }
 function setMode(){
  const wasInstalled=installed;installed=preview||display.matches||navigator.standalone===true;root.classList.toggle('app-mode',installed);
  if(installed&&!wasInstalled){depth=panelDepth();history.replaceState({...history.state,exodusDepth:depth},'');}
  scheduleViewport();
 }
 window.addEventListener('popstate',event=>{
  if(!installed)return;
  if(ignorePop){ignorePop=false;return;}
  const target=Math.max(0,Number(event.state?.exodusDepth)||0);
  if(window.ExodusPanels?.canClose()===false){ignorePop=true;history.forward();return;}
  handlingPop=true;
  try{window.ExodusPanels?.closeToDepth(target);depth=panelDepth();}
  finally{handlingPop=false;}
 });
 // Browsers retain normal page zoom. Home-Screen app chrome uses fixed app-style gestures.
 for(const name of ['gesturestart','gesturechange'])document.addEventListener(name,event=>{if(installed&&event.cancelable)event.preventDefault();},{passive:false});
 document.addEventListener('touchmove',event=>{if(installed&&event.touches.length>1&&event.cancelable)event.preventDefault();},{passive:false});
 document.addEventListener('focusin',scheduleViewport);document.addEventListener('focusout',scheduleViewport);
 window.addEventListener('resize',scheduleViewport);window.addEventListener('orientationchange',scheduleViewport);
 viewport?.addEventListener('resize',scheduleViewport);viewport?.addEventListener('scroll',scheduleViewport);display.addEventListener?.('change',setMode);
 document.addEventListener('DOMContentLoaded',()=>{
  configureInputs();
  if(installed)history.replaceState({...history.state,exodusDepth:0},'');
  observer=new MutationObserver(records=>{
   if(records.some(r=>r.type==='childList'))configureInputs();
   syncPanels();
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
  sizeViewport();
 });
 root.classList.toggle('app-mode',installed);scheduleViewport();
 return {isTouch,isInstalled:()=>installed,scrollToTop(){const main=document.querySelector('.app>main');if(installed&&window.matchMedia('(max-width:720px), (pointer:coarse)').matches&&main)main.scrollTo({top:0,behavior:'auto'});else window.scrollTo({top:0,behavior:'smooth'});}};
})();
