var CACHE = "thanaweya-v2";
var SHELL = ["index.html","subjects.html","plan.html","bank.html","guidance.html","sources.html","about.html","credits.html","assets/style.css","assets/ds/ds.js","assets/app.js","assets/plan.js","assets/bank.js","manifest.webmanifest","assets/icon-192.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (/\.(mp4|jpg|png|ttf|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.match(req).then(function(hit){
      return hit || fetch(req).then(function(r){ var cp=r.clone(); caches.open(CACHE).then(function(c){c.put(req,cp);}); return r; });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function(r){
    var cp=r.clone(); caches.open(CACHE).then(function(c){c.put(req,cp);}); return r;
  }).catch(function(){
    return caches.match(req).then(function(hit){ return hit || caches.match("index.html"); });
  }));
});
