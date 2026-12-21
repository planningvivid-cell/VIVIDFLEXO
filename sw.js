// VIVID FLEXO SYSTEM — يخلي التطبيق يفتح بسرعة ويشتغل حتى لو النت ضعيف (البيانات نفسها من السيرفر)
const C='vivid-v'+'202612211500';
const SHELL=['./','./index.html','./vivid.html','./config.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// مشاركة من واتساب أو أي تطبيق: الملفات بتتحفظ مؤقتًا والتطبيق بيفتح عشان تختار الأمر
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{const fd=await e.request.formData(),c=await caches.open('vivid-share');
  const files=fd.getAll('files').filter(f=>f&&f.size!=null),meta={title:fd.get('title')||'',text:fd.get('text')||'',url:fd.get('url')||'',files:[]};
  for(let i=0;i<files.length;i++){await c.put('./share-file/'+i,new Response(files[i]));meta.files.push({i,name:files[i].name,type:files[i].type})}
  await c.put('./share-meta',new Response(JSON.stringify(meta)));return Response.redirect('./?share=1',303)})());}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // الصفحة: من الشبكة أولًا عشان النسخة الجديدة توصل، ولو مفيش نت من النسخة المحفوظة
  // لو النت ضعيف ومفيش رد خلال 4 ثواني: افتح النسخة المحفوظة، والنسخة الجديدة تتحفظ في الخلفية للمرة الجاية
  const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
  e.respondWith(new Promise(res=>{let done=false;const fb=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./vivid.html'));
    const t=setTimeout(()=>fb().then(r=>{if(r&&!done){done=true;res(r)}}),4000);
    net.then(r=>{if(!done){done=true;clearTimeout(t);res(r)}}).catch(()=>fb().then(r=>{if(!done){done=true;clearTimeout(t);res(r||Response.error())}}))}));
  e.waitUntil(net.catch(()=>{}))});
