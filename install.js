window.ExodusInstall=(()=>{
 let deferredPrompt=null,installedHere=false;
 const standalone=()=>installedHere||window.ExodusApp?.isInstalled()||window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const iphone=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 function card(){
  if(standalone())return '';
  return '<section class="install-card" aria-label="Install EXODUS"><div class="install-card-title"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg><h2>EXODUS on your phone</h2></div><p>Install on Android or iPhone and open your wallet from your Home Screen.</p><button type="button" class="install-app-button" id="install-app">'+(iphone()?'Add to Home Screen':'Install app')+'</button><span class="install-note">No app store needed. Internet connection required.</span></section>';
 }
 function update(){
  if(standalone()){document.querySelectorAll('.install-card').forEach(el=>el.remove());return;}
  const button=document.querySelector('#install-app');if(button)button.textContent=deferredPrompt?'Install app':iphone()?'Add to Home Screen':'Install app';
 }
 function showInstructions(){
  let dialog=document.querySelector('#install-instructions');
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='install-instructions';dialog.className='install-dialog';dialog.setAttribute('aria-labelledby','install-title');
   const ios='<section><h3>iPhone / iPad</h3><ol><li>Open this website in <strong>Safari</strong>.</li><li>Tap <strong>Share</strong> (or the page menu, then Share).</li><li>Tap <strong>View More</strong> if shown.</li><li>Choose <strong>Add to Home Screen</strong>.</li><li>Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li></ol></section>';
   const android='<section><h3>Android</h3><ol><li>Open this website in <strong>Chrome</strong>.</li><li>Tap the <strong>three-dot menu</strong>.</li><li>Choose <strong>Install app</strong>, or <strong>Install and create shortcut → Install</strong>. Some browsers show <strong>Add to Home screen</strong>.</li><li>Confirm <strong>Install</strong>.</li></ol></section>';
   dialog.innerHTML='<button type="button" class="install-dialog-close" aria-label="Close installation instructions">×</button><img src="pwa/icon-192.png" width="32" height="32" alt=""><h2 id="install-title">Install EXODUS</h2>'+(iphone()?ios+android:android+ios)+'<p class="install-dialog-foot">Sign in with your existing account after opening the installed app.</p>';
   dialog.querySelector('.install-dialog-close').onclick=()=>dialog.close();
   dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
   document.body.append(dialog);
  }
  dialog.showModal();
 }
 function mount(){
  update();const button=document.querySelector('#install-app');if(!button)return;
  button.onclick=async()=>{
   if(!deferredPrompt)return showInstructions();
   const prompt=deferredPrompt;deferredPrompt=null;button.disabled=true;
   try{await prompt.prompt();await prompt.userChoice;}catch{showInstructions();}finally{button.disabled=false;update();}
  };
 }
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;update();});
 window.addEventListener('appinstalled',()=>{installedHere=true;deferredPrompt=null;update();document.querySelector('#install-instructions')?.close();});
 window.matchMedia('(display-mode: standalone)').addEventListener?.('change',update);
 window.addEventListener('load',()=>{if('serviceWorker' in navigator&&(window.isSecureContext||location.hostname==='localhost'))navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});});
 return {card,mount};
})();
