(function(){
  var D=window.PLAN_DATA||{};
  var $=function(s){return document.querySelector(s)};
  var form=$('#planForm'); if(!form) return;
  var KEY='th_plan_v1';
  var state=null;

  function today(){var d=new Date();d.setHours(0,0,0,0);return d}
  function iso(d){return d.toISOString().slice(0,10)}
  function fmt(n){var v=Math.round(n*10)/10;return (v%1===0?String(v):v.toFixed(1))}
  function daysBetween(a,b){return Math.round((b-a)/86400000)}

  function tracksFor(system){return (D.tracks||[]).filter(function(t){return t.system===system})}

  function fillTracks(){
    var sys=form.system.value;
    var list=tracksFor(sys);
    form.track.innerHTML=list.map(function(t){return '<option value="'+t.id+'">'+t.name+'</option>'}).join('');
    onTrackChange();
  }
  function onTrackChange(){
    var t=currentTrack(); if(!t) return;
    $('#trackHint').textContent=t.hint||'';
    $('#marksHint').textContent='مواد المجموع: '+t.subjects.map(function(s){return s.name}).join(' · ');
  }
  function currentTrack(){
    var list=tracksFor(form.system.value);
    return list.filter(function(t){return t.id===form.track.value})[0]||list[0];
  }

  function build(){
    var t=currentTrack(); if(!t) return;
    var exam=new Date(form.exam.value+'T00:00:00');
    var start=today();
    var hours=Math.max(1,Math.min(14,parseFloat(form.hours.value)||3));
    var rest=form.rest.value;
    var activeDays=rest==='none'?7:6;
    var total=daysBetween(start,exam);
    if(isNaN(exam.getTime())){alert('اكتب تاريخ الامتحان');return}
    if(total<1){alert('تاريخ الامتحان لازم يكون بعد النهارده');return}
    var weeks=Math.min(40,Math.ceil(total/7));
    var weeklyHours=hours*activeDays;
    var subs=t.subjects.slice();
    var sumW=subs.reduce(function(a,s){return a+(s.marks||100)},0);
    subs.forEach(function(s){s.w=(s.marks||100)/sumW});

    var phaseBoundary=Math.max(0,weeks-2);
    var plan=[];
    for(var w=0;w<weeks;w++){
      var d0=new Date(start.getTime()+w*7*86400000);
      var d1=new Date(d0.getTime()+6*86400000);
      var sprint=(weeks-w)<=3;
      var tasks=[];
      var subjBudget=weeklyHours*0.68;
      subs.forEach(function(s,i){
        var h=subjBudget*s.w;
        if(h<0.8) return;
        var round=Math.round(h*2)/2;
        var label;
        if(sprint){label='مراجعة نهائية + حل أسئلة قديمة'}
        else if(w===0){label='تأسيس: قراءة الوحدة الأولى وتلخيصها'}
        else if(w===1){label='الوحدة الثانية + حل 10 أسئلة عليها'}
        else if((w+i)%3===0){label='وحدة جديدة + تلخيص في صفحة واحدة'}
        else if((w+i)%3===1){label='حل أسئلة على الوحدتين الأخيرتين'}
        else {label='مراجعة سريعة (استرجاع نشط) + تصحيح الأخطاء'}
        tasks.push({id:'w'+w+'s'+i,t:s.name+' — '+label,d:round});
      });
      var practice=Math.max(1,Math.round(weeklyHours*0.18));
      tasks.push({id:'w'+w+'p',t:'حل 25 سؤال اختيار من متعدد + 3 أسئلة مقالية بتوقيت',d:practice});
      var review=Math.max(0.5,Math.round(weeklyHours*0.14*2)/2);
      tasks.push({id:'w'+w+'r',t:'مراجعة أخطاء الأسبوع + بطاقات استرجاع',d:review});
      if(!sprint && (w===Math.floor(weeks/2) || weeks-w===4)){
        tasks.push({id:'w'+w+'m',t:'امتحان تجريبي كامل بتوقيت الامتحان الرسمي',d:hours});
      }
      plan.push({n:w+1,from:d0,to:d1,sprint:sprint,tasks:tasks});
    }
    state={cfg:{system:form.system.value,track:t.id,exam:form.exam.value,hours:hours,rest:rest,weeks:weeks,weeklyHours:weeklyHours},checks:{},plan:plan,track:t};
    render();
    save();
  }

  function render(){
    if(!state) return;
    var p=state.plan;
    $('#planOut').hidden=false;
    $('#sumWeeks').textContent=fmt(p.length);
    $('#sumHours').textContent=fmt(state.cfg.weeklyHours);
    $('#sumDays').textContent=fmt(p.length*7);
    var html=p.map(function(wk){
      var MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
      var f=wk.from.getDate()+' '+MO[wk.from.getMonth()];
      var t=wk.to.getDate()+' '+MO[wk.to.getMonth()];
      var body=wk.tasks.map(function(tk){
        var done=state.checks[tk.id];
        return '<div class="task'+(done?' done':'')+'"><input type="checkbox" id="'+tk.id+'" '+(done?'checked':'')+'><label for="'+tk.id+'">'+tk.t+'<span class="dur">'+fmt(tk.d)+' س</span></label></div>';
      }).join('');
      return '<details class="week" '+(wk.n<=2?'open':'')+'><summary><span>الأسبوع '+wk.n+'</span><span class="tag">'+f+' — '+t+(wk.sprint?' · مراجعة':'')+'</span></summary><div class="body">'+body+'</div></details>';
    }).join('');
    $('#weeks').innerHTML=html;
    updateProgress();
    $('#weeks').querySelectorAll('input[type=checkbox]').forEach(function(cb){
      cb.addEventListener('change',function(){
        state.checks[cb.id]=cb.checked;
        cb.closest('.task').classList.toggle('done',cb.checked);
        updateProgress();save();
      });
    });
  }

  function updateProgress(){
    if(!state) return;
    var all=0,done=0;
    state.plan.forEach(function(w){w.tasks.forEach(function(t){all++;if(state.checks[t.id])done++})});
    var pct=all?(done?Math.max(1,Math.round(done/all*100)):0):0;
    $('#bar').style.width=pct+'%';
    $('#pct').textContent=pct+'%';
    $('#doneCount').textContent=fmt(done)+' / '+fmt(all);
  }

  function save(){try{localStorage.setItem(KEY,JSON.stringify({cfg:state.cfg,checks:state.checks}))}catch(e){}}
  function load(){
    try{
      var raw=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!raw) return false;
      form.system.value=raw.cfg.system||form.system.value;
      fillTracks();
      form.track.value=raw.cfg.track;
      form.exam.value=raw.cfg.exam;
      form.hours.value=raw.cfg.hours;
      form.rest.value=raw.cfg.rest;
      onTrackChange();
      build();
      state.checks=raw.checks||{};
      render();
      return true;
    }catch(e){return false}
  }

  form.system.addEventListener('change',fillTracks);
  form.track.addEventListener('change',onTrackChange);
  form.addEventListener('submit',function(e){e.preventDefault();build();$('#planOut').scrollIntoView({behavior:'smooth',block:'start'})});
  var reset=$('#planReset');
  if(reset) reset.addEventListener('click',function(){
    if(!confirm('تمسح الخطة المحفوظة؟')) return;
    localStorage.removeItem(KEY);state=null;$('#planOut').hidden=true;
  });
  var print=$('#planPrint');
  if(print) print.addEventListener('click',function(){window.print()});

  var qp=new URLSearchParams(location.search).get('track');
  if(qp){
    var all=(D.tracks||[]);
    var hit=all.filter(function(t){return t.id===qp})[0];
    if(hit){form.system.value=hit.system;fillTracks();form.track.value=hit.id;onTrackChange();}
    else if(!load()){fillTracks()}
  } else if(!load()){fillTracks()}
})();
