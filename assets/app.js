(function(){
  document.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){
      var id=a.getAttribute('href').slice(1); var t=document.getElementById(id);
      if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});history.replaceState(null,'','#'+id)}
    });
  });
  var btn=document.getElementById('themeBtn');
  if(btn){
    var root=document.documentElement;
    var sync=function(){
      var dark=root.getAttribute('data-theme')==='dark';
      btn.setAttribute('aria-pressed',dark?'true':'false');
      btn.setAttribute('aria-label',dark?'الوضع النهاري':'الوضع الليلي');
      btn.setAttribute('title',dark?'الوضع النهاري':'الوضع الليلي');
      var m=document.querySelector('meta[name="theme-color"]');
      if(m)m.setAttribute('content',dark?'#0B111A':'#0A0F1A');
    };
    sync();
    btn.addEventListener('click',function(){
      var next=root.getAttribute('data-theme')==='dark'?'light':'dark';
      root.setAttribute('data-theme',next);
      try{localStorage.setItem('thm',next)}catch(e){}
      sync();
    });
    if(window.matchMedia){
      var mq=matchMedia('(prefers-color-scheme: dark)');
      var onChange=function(e){
        var saved=null; try{saved=localStorage.getItem('thm')}catch(err){}
        if(saved)return;
        root.setAttribute('data-theme',e.matches?'dark':'light'); sync();
      };
      mq.addEventListener?mq.addEventListener('change',onChange):mq.addListener(onChange);
    }
  }

  if('serviceWorker' in navigator && location.protocol!=='file:'){
    window.addEventListener('load',function(){try{navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}});
  }
  var ib=document.getElementById('installBtn'), deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;if(ib)ib.hidden=false;});
  if(ib)ib.addEventListener('click',function(){if(!deferred)return;deferred.prompt();deferred=null;ib.hidden=true;});
})();
