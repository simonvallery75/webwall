// Browser sessions share the Wal account service with Windows.
window.WalAccount=(()=>{
 let user=null,busy=false,sessionGeneration=0;
 const el=s=>document.querySelector(s);
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 async function api(route,body){
  const session=sessionGeneration;let response;
  try{response=await fetch('/api/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(25000)});}catch{throw Error('Cannot reach the account server. Please try again.');}
  const value=await response.json();
  if(!response.ok){if(response.status===401&&user&&session===sessionGeneration)expire();throw Object.assign(Error(value.error||'Please try again.'),{status:response.status});}
  if(session!==sessionGeneration)throw Error('Your sign-in changed. Please try again.');
  return value;
 }
 function expire(){if(!user)return;user=null;sessionGeneration++;window.WalWallet?.clear();screen('login');document.dispatchEvent(new CustomEvent('wal:session-expired'));}
 function gate(){el('.app').hidden=true;el('.app').inert=true;el('#account-gate').hidden=false;window.WalWallet?.close();}
 function screen(mode='register',message=''){
  gate();const signup=mode==='register',recover=mode==='recover';
  el('#account-gate').innerHTML=`<div class="account-card"><div class="account-brand"><img class="account-logo" src="app-icon.ico" alt=""><span>EXODUS</span></div><h1>${signup?'Create your account':recover?'Reset your password':'Welcome back'}</h1><p>${signup?'One account for the web and Windows app.':recover?'Your saved words recover your account. Resetting replaces your words and signs out other devices.':'Sign in with your email or Wallet ID and existing password.'}</p><form id="account-form">${!recover?'<label for="account-email">'+(signup?'Email':'Email or Wallet ID')+'</label><input id="account-email" type="'+(signup?'email':'text')+'" autocomplete="'+(signup?'email':'username')+'" inputmode="'+(signup?'email':'text')+'" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="254" required>':'<label for="account-words">12 recovery words</label><textarea id="account-words" rows="4" autocomplete="off" spellcheck="false" required></textarea>'}<label for="account-password">${recover?'New password':'Password'}</label><input id="account-password" type="password" autocomplete="${signup||recover?'new-password':'current-password'}" minlength="${signup||recover?10:6}" maxlength="128" required>${signup||recover?'<label for="account-repeat">Repeat password</label><input id="account-repeat" type="password" autocomplete="new-password" minlength="10" maxlength="128" required>':''}<p id="account-error" class="account-error" role="alert">${escape(message)}</p><button class="pill primary" type="submit">${signup?'Create account':recover?'Reset password':'Sign in'}</button></form><button class="account-link" id="account-switch">${signup?'Already have an account? Sign in':'Create an account'}</button>${!signup?'<button class="account-link" id="account-recover">Forgot password?</button>':''}${!recover?(window.ExodusInstall?.card()||''):''}</div>`;
  window.ExodusInstall?.mount();
  el('#account-switch').onclick=()=>screen(signup?'login':'register');
  if(el('#account-recover'))el('#account-recover').onclick=()=>screen('recover');
  el('#account-form').onsubmit=async event=>{
   event.preventDefault();if(busy)return;
   const password=el('#account-password').value;
   if(el('#account-repeat')&&password!==el('#account-repeat').value)return el('#account-error').textContent='Passwords do not match.';
   const identity=recover?'':el('#account-email').value.trim();
   const body=recover?{phrase:el('#account-words').value,password}:signup||identity.includes('@')?{email:identity,password}:{walletId:identity.toUpperCase(),password};
   await submit(async()=>{
    if(signup){const status=await api('status');if(!status.webAccounts||!status.phraseConnect)throw Error('Web registration is waiting for the account server update. Please try again after the update.');}
    const result=await api(signup?'wallet-account':recover?'recover':'login',body);
    el('#account-password').value='';if(el('#account-repeat'))el('#account-repeat').value='';if(el('#account-words'))el('#account-words').value='';
    await accept(result.user,result.phrase);
   });
  };
  if(!window.ExodusApp?.isTouch())el(recover?'#account-words':'#account-email').focus();
 }
 async function submit(action){
  busy=true;const form=el('#account-gate form');form?.querySelectorAll('button,input,textarea').forEach(e=>e.disabled=true);el('#account-error').textContent='';
  try{await action();}catch(e){el('#account-error').textContent=e.message;}finally{busy=false;form?.querySelectorAll('button,input,textarea').forEach(e=>e.disabled=false);}
 }
 async function accept(account,phrase){
  if(account.role!=='player'){await api('logout',{});throw Error('Admin accounts use the CRM. Please sign in with a wallet account.');}
  sessionGeneration++;user=account;
  if(!user.recoveryConfirmed)return wordsScreen(phrase);
  await enter();
 }
 function wordsScreen(phrase){
  gate();const words=phrase?phrase.split(' '):[];
  el('#account-gate').innerHTML=`<div class="account-card"><div class="account-brand"><img class="account-logo" src="app-icon.ico" alt=""><span>EXODUS</span></div><h1>${phrase?'Your 12 recovery words':'Finish wallet setup'}</h1><p>${phrase?'Save these words privately. Use them in Windows → Connect existing wallet to open this same account. Anyone with these words can access your account.':'Your words were shown during setup. Confirm using your saved copy, or reset your password with all 12 words.'}</p><p class="account-wallet-id">Wallet ID: ${escape(user.walletId||'')}</p><ol class="account-word-grid">${words.map(w=>'<li>'+escape(w)+'</li>').join('')}</ol><form id="account-confirm"><label class="account-check"><input id="words-saved" type="checkbox" required> I saved my 12 words privately</label><div class="account-word-checks">${[2,6,10].map(n=>`<label>Word ${n}<input name="word${n}" type="text" autocomplete="off" spellcheck="false" required></label>`).join('')}</div><p id="account-error" class="account-error" role="alert"></p><button class="pill primary" type="submit">Open wallet</button></form><button id="words-reset" class="account-link">Reset password with my saved words</button></div>`;
  el('#words-reset').onclick=()=>screen('recover');
  el('#account-confirm').onsubmit=async event=>{event.preventDefault();if(busy)return;const confirmation=[2,6,10].map(n=>el(`[name="word${n}"]`).value).join(' ');await submit(async()=>{user=await api('confirm',{words:confirmation});el('.account-word-grid').replaceChildren();await enter();});};
 }
 async function enter(){
  const session=sessionGeneration;await window.WalWallet.load();if(session!==sessionGeneration||!user)return;
  el('#account-gate').replaceChildren();el('#account-gate').hidden=true;el('.app').hidden=false;el('.app').inert=false;

 }
 async function logout(){try{await api('logout',{});expire();}catch(e){window.alert(e.message);}}
 document.addEventListener('DOMContentLoaded',async()=>{try{const account=await api('me');await accept(account);}catch(e){screen('login',e.status===401?'':e.message);}});
 return {api,get user(){return user;},logout};
})();
