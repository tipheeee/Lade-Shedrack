(function(){
  var stage=document.getElementById('stage'),vid=document.getElementById('vid');
  var skip=document.getElementById('skip');
  var finished=false;
  function finish(){ if(finished) return; finished=true; stage.classList.remove('waiting'); stage.classList.add('done'); try{vid.pause();}catch(e){} }
  vid.addEventListener('ended',finish);
  vid.addEventListener('error',finish);
  skip.addEventListener('click',function(e){ e.stopPropagation(); finish(); });

  /* Try to play WITH sound on arrival. If the browser blocks sound before the
     visitor has interacted (most do), hold the video on its first frame; a tap
     on the letter then starts it from the beginning with sound, so the audio
     lines up with the paper opening. Never play muted. */
  function waitForTap(){
    if(finished) return;
    vid.pause(); try{ vid.currentTime=0; }catch(e){}
    stage.classList.add('waiting');
  }
  stage.addEventListener('click',function(){
    if(finished || !vid.paused) return;
    stage.classList.remove('waiting');
    vid.muted=false; try{ vid.currentTime=0; }catch(e){}
    vid.play().catch(finish);
  });
  vid.muted=false;
  var p; try{ p=vid.play(); }catch(e){}
  if(p&&p.catch){ p.catch(waitForTap); } else if(vid.paused){ waitForTap(); }

  function openS(id){ document.getElementById(id).classList.add('open'); }
  function closeAll(){ document.querySelectorAll('.sheet').forEach(function(s){s.classList.remove('open');}); }
  document.querySelectorAll('[data-close]').forEach(function(b){ b.addEventListener('click',closeAll); });
  document.querySelectorAll('.sheet').forEach(function(s){ s.addEventListener('click',function(e){ if(e.target===s) closeAll(); }); });
  document.getElementById('openRsvp').addEventListener('click',function(){
    document.getElementById('formView').classList.remove('hide');
    document.getElementById('thanks').classList.add('hide');
    openS('rsvpSheet');
  });

  var f=document.getElementById('f'),err=document.getElementById('err'),sb=document.getElementById('sb');

  /* Answers go straight into your Google Form (and so into your Google Sheet). */
  var FORM_URL='https://docs.google.com/forms/d/e/1FAIpQLSdGjst90k8dQrlG0Nhm_-V9_PcKHFUmRTQ3VU4SBuGYSCkJBg/formResponse';
  var ENTRY={name:'entry.18217134',phone:'entry.253989321',attending:'entry.370142088',message:'entry.2026686958'};

  f.addEventListener('submit',function(e){
    e.preventDefault(); err.textContent='';
    var name=f.name.value.trim();
    if(!name){ err.textContent='Please enter your name.'; f.name.focus(); return; }
    if(f.website.value){ return; } /* honeypot: bots fill this hidden field */
    var att=f.attending.value;
    var body=new URLSearchParams();
    body.set(ENTRY.name,name);
    body.set(ENTRY.phone,f.phone.value.trim());
    body.set(ENTRY.attending,att==='yes'?'Yes':'No');
    body.set(ENTRY.message,f.message.value.trim());
    sb.disabled=true; sb.textContent='Sending…';
    var req=fetch(FORM_URL,{method:'POST',mode:'no-cors',body:body});
    req.then(function(){
      document.getElementById('thMsg').textContent= att==='yes' ? 'We can’t wait to celebrate with you, '+name+'! See you Sunday, 13 December at 12 PM in Lekki.' : 'We’re sorry you can’t make it, '+name+', but we’re grateful for your love and wishes.';
      document.getElementById('formView').classList.add('hide');
      document.getElementById('thanks').classList.remove('hide');
      f.reset();
    }).catch(function(){
      err.textContent='Sorry, we couldn’t send your RSVP. Please check your connection and try again.';
    }).then(function(){ sb.disabled=false; sb.textContent='Send RSVP'; });
  });
})();
