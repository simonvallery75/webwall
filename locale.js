window.ExodusLocale=(()=>{
 const languages=[{code:'en',name:'English',english:'English',locale:'en-US'},{code:'es',name:'Español',english:'Spanish',locale:'es-ES'},{code:'fr',name:'Français',english:'French',locale:'fr-FR'},{code:'de',name:'Deutsch',english:'German',locale:'de-DE'},{code:'ru',name:'Русский',english:'Russian',locale:'ru-RU'},{code:'tr',name:'Türkçe',english:'Turkish',locale:'tr-TR'}];
 let code='en';try{const saved=localStorage.getItem('exodus.language');if(languages.some(l=>l.code===saved))code=saved;}catch{}
 const tables=new Map((window.ExodusTranslations||[]).map(row=>[row[0],row]));
 const records=new WeakMap(),attributeRecords=new WeakMap();let queued=false;
 // Personal and financial data never enters the translation dictionary.
 const protectedNodes='script,style,svg,input,textarea,code,[data-no-translate],.account-word-grid,.settings-account dd,.address,.address-chip,.asset-name,.asset-label b,.coin,.brand,.account-brand';
 const patterns=[
  [/^Sending (.+)$/,['Sending $1','Enviando $1','Envoi de $1','$1 wird gesendet','Отправка $1','$1 gönderiliyor']],
  [/^To (.+)$/,['To $1','A $1','Vers $1','An $1','На адрес $1','Alıcı: $1']],
  [/^Word (\d+)$/,['Word $1','Palabra $1','Mot $1','Wort $1','Слово $1','Kelime $1']],
  [/^Wallet ID: (.+)$/,['Wallet ID: $1','ID de cartera: $1','Identifiant : $1','Wallet-ID: $1','ID кошелька: $1','Cüzdan kimliği: $1']],
  [/^(\d+) assets · ([A-Z]{3})$/,['$1 assets · $2','$1 activos · $2','$1 actifs · $2','$1 Assets · $2','$1 активов · $2','$1 varlık · $2']],
  [/^Available: (.+)$/,['Available: $1','Disponible: $1','Disponible : $1','Verfügbar: $1','Доступно: $1','Kullanılabilir: $1']],
  [/^(.+) Available$/,['$1 Available','$1 disponible','$1 disponible','$1 verfügbar','$1 доступно','$1 kullanılabilir']],
  [/^Send (.+)$/,['Send $1','Enviar $1','Envoyer $1','$1 senden','Отправить $1','$1 gönder']],
  [/^Receive (.+)$/,['Receive $1','Recibir $1','Recevoir $1','$1 empfangen','Получить $1','$1 al']],
  [/^Choose an asset$/,['Choose an asset','Elige un activo','Choisissez un actif','Asset wählen','Выберите актив','Varlık seçin']],
  [/^Receive an asset$/,['Receive an asset','Recibir un activo','Recevoir un actif','Asset empfangen','Получить актив','Varlık alın']],
  [/^Market data · (.+)$/,['Market data · $1','Datos de mercado · $1','Données du marché · $1','Marktdaten · $1','Рыночные данные · $1','Piyasa verileri · $1']],
  [/^Updated (.+)$/,['Updated $1','Actualizado $1','Mis à jour $1','Aktualisiert $1','Обновлено $1','Güncellendi: $1']],
  [/^CoinGecko · Updated (.+)$/,['CoinGecko · Updated $1','CoinGecko · Actualizado $1','CoinGecko · Mis à jour $1','CoinGecko · Aktualisiert $1','CoinGecko · Обновлено $1','CoinGecko · Güncellendi: $1']],
  [/^Display currency: (.+)$/,['Display currency: $1','Moneda de visualización: $1','Devise d’affichage : $1','Anzeigewährung: $1','Валюта отображения: $1','Görüntüleme para birimi: $1']],
  [/^Amount in (.+)$/,['Amount in $1','Importe en $1','Montant en $1','Betrag in $1','Сумма в $1','$1 cinsinden tutar']],
  [/^Enter or paste (.+) address$/,['Enter or paste $1 address','Introduce o pega la dirección de $1','Saisissez ou collez l’adresse $1','$1-Adresse eingeben oder einfügen','Введите или вставьте адрес $1','$1 adresini girin veya yapıştırın']]
 ];
 function index(){return languages.findIndex(l=>l.code===code);}
 function t(source){
  const value=String(source),row=tables.get(value);if(row)return row[index()]||row[0];
  for(const [pattern,forms] of patterns){const match=value.match(pattern);if(match)return (forms[index()]||forms[0]).replace(/\$(\d+)/g,(_,n)=>match[Number(n)]||'');}
  if(value.includes(' · '))return value.split(' · ').map(part=>t(part)).join(' · ');
  if(value==='Complete ✓')return t('Complete')+' ✓';
  return value;
 }
 function translateText(node){
  if(!node.parentElement||node.parentElement.closest(protectedNodes))return;
  const current=node.nodeValue;if(!current?.trim())return;
  const prior=records.get(node),source=prior&&current===prior.last?prior.source:current;
  const match=source.match(/^(\s*)([\s\S]*?)(\s*)$/),next=match[1]+t(match[2])+match[3];
  records.set(node,{source,last:next});if(current!==next)node.nodeValue=next;
 }
 function translate(root=document.body){
  if(!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())translateText(node);
  const elements=root.querySelectorAll('[placeholder],[title],[aria-label]');
  for(const el of elements){
   if(el.closest('[data-no-translate],svg,script,style'))continue;
   let map=attributeRecords.get(el);if(!map){map=new Map();attributeRecords.set(el,map);}
   for(const name of ['placeholder','title','aria-label']){
    if(!el.hasAttribute(name))continue;const current=el.getAttribute(name),prior=map.get(name),source=prior&&current===prior.last?prior.source:current,next=t(source);
    map.set(name,{source,last:next});if(current!==next)el.setAttribute(name,next);
   }
  }
 }
 function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;translate();});}
 function set(next){
  if(!languages.some(l=>l.code===next))return;
  code=next;try{localStorage.setItem('exodus.language',code);}catch{}
  document.documentElement.lang=code;document.documentElement.dir='ltr';
  document.dispatchEvent(new CustomEvent('exodus:language-change',{detail:{code}}));translate();
 }
 document.documentElement.lang=code;
 document.addEventListener('DOMContentLoaded',()=>{
  translate();new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
 });
 return {languages,t,set,translate,get code(){return code;},get locale(){return languages[index()].locale;},get name(){return languages[index()].name;}};
})();
