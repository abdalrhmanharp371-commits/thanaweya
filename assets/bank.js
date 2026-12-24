(function(){
  var wrap=document.querySelector('#bankList'); if(!wrap) return;
  var chips=document.querySelectorAll('[data-filter]');
  var qs=Array.prototype.slice.call(wrap.querySelectorAll('.q'));
  function apply(f){
    chips.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-filter')===f?'true':'false')});
    qs.forEach(function(q){q.style.display=(f==='all'||q.getAttribute('data-subject')===f)?'':'none'});
    var n=qs.filter(function(q){return q.style.display!=='none'}).length;
    var cnt=document.querySelector('#bankCount'); if(cnt) cnt.textContent=n;
    var em=document.querySelector('#bankEmpty'); if(em) em.hidden=n>0;
  }
  var pre=null; try{pre=new URLSearchParams(location.search).get('subject')}catch(e){}
  if(pre){var hit=Array.prototype.some.call(chips,function(c){return c.getAttribute('data-filter')===pre});
    if(hit){apply(pre);var t=document.getElementById('bankList'); if(t) t.scrollIntoView({block:'start'})}}
  chips.forEach(function(c){
    c.addEventListener('click',function(){
      apply(c.getAttribute('data-filter'));
    });
  });
  wrap.addEventListener('click',function(e){
    var b=e.target.closest('.opt'); if(!b) return;
    var q=b.closest('.q'); if(q.dataset.done) return;
    q.dataset.done='1';
    var ans=q.querySelector('.ans');
    var correct=q.dataset.correct;
    q.querySelectorAll('.opt').forEach(function(o){
      if(o.dataset.k===correct) o.classList.add('correct');
      else if(o===b) o.classList.add('wrong');
    });
    ans.classList.add('show');
  });
})();
