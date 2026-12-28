/* Always asks for the newest version first; the saved copy is only for when there is no internet. */
var C='dopewars';
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r.url,{cache:'no-cache'}).then(function(x){if(x.ok){var y=x.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(r.url,y);}));}return x;})
    .catch(function(){return caches.match(r.url,{ignoreSearch:true}).then(function(m){return m||Response.error();});}));
});
