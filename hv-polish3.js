(function(){
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
var PROTOTYPE=false; /* false = bookings stay closed, as on the live site */
var BOOK_TO=''; 
function val(f,n){var e=f.elements[n];return e?(e.type==='checkbox'?(e.checked?'yes':'no'):(e.value||'').trim()):''}
function thanks(form,title,lines,mailto,fallback){
 form.classList.add('hv-sent');
 var old=form.parentNode.querySelector('.hv-thanks');if(old)old.remove();
 var d=document.createElement('div');d.className='hv-thanks';d.setAttribute('role','status');
 var h=document.createElement('h3');h.textContent=title;d.appendChild(h);
 lines.forEach(function(t){var p=document.createElement('p');p.textContent=t;d.appendChild(p)});
 var r=document.createElement('p');r.className='hv-copy';
 if(mailto){var a=document.createElement('a');a.href=mailto;a.textContent='Open the email again';r.appendChild(a);}
 var b=document.createElement('button');b.type='button';b.className='btn line';b.textContent='Edit my request';
 b.addEventListener('click',function(){form.classList.remove('hv-sent');d.remove()});r.appendChild(b);
 d.appendChild(r);
 form.parentNode.insertBefore(d,form.nextSibling);
 d.scrollIntoView({block:'center',behavior:'smooth'});
}
function openMail(url){var a=document.createElement('a');a.href=url;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
ready(function(){
 /* 23 Dec: Book buttons land on the form itself, not the section's top padding */
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#book"],a[href="index.html#book"]');if(!a||!document.getElementById('bookForm'))return;var h=document.querySelector('#book .head')||document.getElementById('book');e.preventDefault();var y=h.getBoundingClientRect().top+scrollY-84;scrollTo({top:y,behavior:'smooth'});history.replaceState(null,'','#book')},true);
 if(!PROTOTYPE){var bi=document.querySelector('#book .head .muted');if(bi)bi.textContent='Bookings aren\'t open yet. Try the form to see how it will work: it checks your details, but nothing is sent and no booking is made.'}
 /* 23 Dec: Choose site jumps to the booking form; phone menu "3D map" opens the full-screen map (its section is folded away on phones) */
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&/^Choose site/i.test(b.textContent.trim())){setTimeout(function(){var f=document.getElementById('bookForm');if(f){var d=f.closest('details');if(d)d.open=true;f.scrollIntoView({behavior:'smooth',block:'start'})}},150)}},true);
 if(window.matchMedia('(max-width:700px)').matches){document.querySelectorAll('header nav a[href="#explore"]').forEach(function(a){if(!document.documentElement.getAttribute('data-page'))a.setAttribute('href','walks.html#explore')})}
 /* ---- booking + waitlist: finished mailto + on-page thank-you ---- */
 document.addEventListener('submit',function(e){
  var f=e.target;
  if(f.id==='bookForm'){
   e.preventDefault();e.stopImmediatePropagation();
   if(!f.checkValidity()){f.reportValidity();return}
   var sum=function(id){var x=document.getElementById(id);return x?x.textContent.trim():''};
   var name=val(f,'name');
   var subj='Booking request: '+val(f,'arrive')+' to '+val(f,'depart')+' ('+name+')';
   var body=['Hi Hill View Mountains,','','I would like to request a caravan site.','',
    'Arrive: '+val(f,'arrive'),'Leave: '+val(f,'depart'),'Adults: '+val(f,'adults')+'   Children: '+val(f,'kids'),
    'Preferred site: '+val(f,'site'),'Firewood packs ($15 each): '+val(f,'firewood'),'My van: '+(val(f,'van')||'not given'),
    'Estimated total: '+sum('sTotal'),'','Self-contained van (own toilet): '+val(f,'self_contained'),'I understand no pets: '+val(f,'no_pets'),
    'Tell me when cabins open: '+val(f,'cabin_list'),'','Anything else: '+(val(f,'message')||'-'),'','Name: '+name,'Phone: '+val(f,'phone'),'Email: '+val(f,'email'),'','Thanks!'].join('\n');
   var m=document.getElementById('formMsg');if(m)m.textContent='';
   if(!PROTOTYPE){thanks(f,'Bookings aren\'t open yet',['Your dates and price are worked out above, but nothing was sent and no booking was made.'],null);return}
   var site=val(f,'site')||'Any site';
   var nice=function(s){var d=new Date(s+'T12:00');return isNaN(d)?s:d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'})};
   thanks(f,'Request received'+(name?', '+name:''),['Arriving '+nice(val(f,'arrive'))+', leaving '+nice(val(f,'depart'))+'. '+(site==='Any'?'Any free site':site)+'. Estimated total '+sum('sTotal')+'.','We\'ll check the site is free and email '+(val(f,'email')||'you')+' to confirm within a day. Nothing is paid until we confirm.'],null);
  }else if(f.id==='waitForm'){
   e.preventDefault();e.stopImmediatePropagation();
   if(!f.checkValidity()){f.reportValidity();return}
   var em=val(f,'email');
   var wm=document.getElementById('waitMsg');if(wm)wm.textContent='';
   if(!PROTOTYPE){thanks(f,'Cabins are still being planned',['The cabin list isn\'t open yet, so nothing was sent.'],null);return}
   thanks(f,'You\'re on the list',['We\'ll email '+em+' as soon as cabin bookings open.'],null);
  }
 },true);

 var isIndex=!document.documentElement.getAttribute('data-page');
 /* ---- phone homepage: fold the long extras into collapsed summaries ---- */
 if(isIndex){
  var small=window.matchMedia('(max-width:700px)');
  function fold(){
   if(!small.matches||document.body.dataset.hvFold)return;
   document.body.dataset.hvFold='1';
   var list=[['dates','Dates and prices'],['refuge','The nature refuge'],['ask','Ask the refuge'],['know','Know before you go'],['nearby','Getting here'],['seasons','Four seasons']];
   list.forEach(function(it){
    var s=it[0]==='seasons'?document.querySelector('section[aria-labelledby="seasonsH"]'):document.getElementById(it[0]);
    if(!s)return;var w=s.querySelector(':scope>.wrap');if(!w)return;
    var d=document.createElement('details');d.className='hv-fold';
    var sm=document.createElement('summary');sm.textContent=it[1];d.appendChild(sm);
    while(w.firstChild)d.appendChild(w.firstChild);
    w.appendChild(d);s.classList.add('hv-foldsec');
    if(s.id)window.addEventListener('hashchange',function(){if(location.hash==='#'+s.id)d.open=true});
    s.addEventListener('click',function(){});
   });
   /* link cards */
   var book=document.getElementById('book');
   if(book&&!document.querySelector('.hv-links')){
    var l=document.createElement('div');l.className='hv-links';
    l.innerHTML='<a href="wildlife.html"><span>Animals, plants and bugs<small>Over 2,000 species, with photos</small></span></a><a href="nearby.html"><span>Things to do nearby<small>Cellar doors, parks, farm gates</small></span></a><a href="walks.html"><span>Walks and 3D map<small>12 marked walks, fly over the property</small></span></a>';
    book.parentNode.insertBefore(l,book);
   }
  }
  small.addEventListener&&small.addEventListener('change',fold);fold();

  /* 23 Dec: wide screens were ~20 screens long; fold the reference sections the same way the phone does */
  var wide=window.matchMedia('(min-width:701px)');
  function foldDesk(){
   if(!wide.matches||document.body.dataset.hvFoldD)return;
   document.body.dataset.hvFoldD='1';
   [['refuge','The nature refuge','Protected land, by agreement'],['ask','Questions and answers','Ask the refuge anything'],['know','Know before you go','Off-grid, and proud of it'],['seasons','Four seasons','What each time of year is like']].forEach(function(it){
    var s=it[0]==='seasons'?document.querySelector('section[aria-labelledby="seasonsH"]'):document.getElementById(it[0]);
    if(!s)return;var w=s.querySelector(':scope>.wrap');if(!w)return;
    var d=document.createElement('details');d.className='hv-fold';
    var sm=document.createElement('summary');sm.innerHTML='<span><small></small></span>';sm.querySelector('small').textContent=it[2];sm.firstChild.appendChild(document.createTextNode(it[1]));d.appendChild(sm);
    while(w.firstChild)d.appendChild(w.firstChild);
    w.appendChild(d);s.classList.add('hv-foldsec','hv-foldd');
    if(s.id)window.addEventListener('hashchange',function(){if(location.hash==='#'+s.id)d.open=true});
   });
  }
  wide.addEventListener&&wide.addEventListener('change',foldDesk);foldDesk();
 }
 /* ---- sample photo tags (stock/library photos only, never the owner's land photos) ---- */
 function tag(host){if(!host||host.querySelector(':scope>.hv-samp'))return;
  var cs=getComputedStyle(host);if(cs.position==='static')host.style.position='relative';
  var t=document.createElement('span');t.className='hv-samp';t.textContent='Sample photo';host.appendChild(t)}
 function tags(){
  document.querySelectorAll('.sp-img[style*="background-image"],.fauna .pic.has-photo,.vids>*').forEach(tag);
 }
 /* sample-photo tags removed 23 Dec: real species photos with credits, not placeholders */
});
/* 25 Dec: booking form limits, all from rules already on the site: no past dates, 1 to 7 nights, up to 6 people a site, 0 to 20 firewood packs */
ready(function(){
 var f=document.getElementById('bookForm');if(!f)return;
 var $=function(i){return document.getElementById(i)},a=$('arrive'),d=$('depart'),ad=$('adults'),k=$('kids'),w=$('wood');
 if(!a||!d||!ad||!k||!w||!$('sTotal'))return;
 var note=function(par,before){var p=document.createElement('p');p.className='hv-limit';p.setAttribute('role','status');p.hidden=true;par.insertBefore(p,before);return p};
 var sum=f.parentNode.querySelector('aside.summary'),n1=note(sum,sum.querySelector('.row')),cal=document.querySelector('.calbar'),n2=cal?note(cal.parentNode,cal):null;
 var iso=function(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
 var day=function(v){return /^\d{4}-\d\d-\d\d$/.test(v)?new Date(v+'T12:00:00'):null};
 var whole=function(x){return x.value.trim()!==''&&/^\d+$/.test(x.value.trim())?+x.value:NaN};
 var nice=function(x){return x.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',year:'numeric'})};
 var busy=false;
 function check(){
  if(busy)return;
  busy=true;try{w.dispatchEvent(new Event('change',{bubbles:false}))}finally{busy=false}
  [a,d,ad,k,w].forEach(function(x){x.setCustomValidity('')});
  var s=day(a.value),e=day(d.value),n=s&&e?Math.round((e-s)/864e5):0,A=whole(ad),K=k.value.trim()===''?0:whole(k),W=w.value.trim()===''?0:whole(w),bad='',date=false;
  var fail=function(x,t,isDate){x.setCustomValidity(t);if(!bad){bad=t;date=!!isDate}};
  if(s&&a.value<iso(new Date()))fail(a,'That arrival date has already passed. Please pick today or later.',true);
  if(s&&e&&n<1)fail(d,'Your leave date needs to be after your arrive date.',true);
  if(n>7)fail(d,'Stays are 1 to 7 nights. Please pick an earlier leave date.',true);
  if(!(A>=1))fail(ad,'Please put in at least 1 adult.');
  else if(!(K>=0))fail(k,'Please put in the number of children, or 0.');
  else if(A+K>6)fail(A>6?ad:k,'Each site takes up to 6 people, adults and children together.');
  if(!(W>=0&&W<=20))fail(w,'You can add 0 to 20 firewood packs.');
  if(bad){
   $('sNights').textContent='No price yet';$('sSite').textContent='–';$('sWood').textContent='–';$('sTotal').textContent='–';$('estimate').value='';
   if(date)$('sDates').textContent='Check your dates';
  }
  if(!date&&s&&e&&n>0)$('sDates').textContent=nice(s)+' to '+nice(e);
  n1.textContent=bad;n1.hidden=!bad;
  if(n2){n2.textContent=date?bad:'';n2.hidden=!date}
 }
 ['input','change','click'].forEach(function(t){document.addEventListener(t,function(){if(!busy)setTimeout(check,0)})});
 window.addEventListener('load',function(){setTimeout(check,400)});
 check();
});
})();
/* walks map: readable labels, the tapped walk in view, and a photo of its own for each walk */
(function(){
 var svg=document.getElementById('wmapSvg'),list=document.getElementById('wlist');if(!svg||!list)return;
 function fit(){var r=svg.getBoundingClientRect();if(!r.width)return;var s=Math.min(r.width/620,r.height/1170);svg.style.setProperty('--wk',Math.max(1,.86/s).toFixed(3))}
 if('ResizeObserver' in window)new ResizeObserver(fit).observe(svg);else addEventListener('resize',fit);fit();
 list.addEventListener('click',function(e){
  if(!e.target.closest('.walk')||innerWidth<861)return;
  setTimeout(function(){var r=svg.getBoundingClientRect(),by=r.top<136?r.top-144:Math.max(0,r.bottom+12-innerHeight);if(by)scrollBy({top:by,behavior:'smooth'})},60);
 });
 function photo(){[].forEach.call(list.querySelectorAll('.walk'),function(w){
  var h=w.querySelector('h3,h4,b'),i=w.querySelector('img');
  if(!i||!h||h.textContent.indexOf('Lower Track Walk')<0||i.src.indexOf('land-9')<0)return;
  i.removeAttribute('srcset');i.src='photos/land-25.jpg';
 })}
 photo();new MutationObserver(photo).observe(list,{childList:true});
})();
/* the photo across the top of the wildlife page: who took it */
(function(){
 function go(){
  var h=document.querySelector('html[data-page="wildlife"] .hv-pagehead');if(!h||h.querySelector('.hv-headcred'))return;
  var p=document.createElement('p');p.className='hv-headcred';
  p.innerHTML='Photo: <a href="https://commons.wikimedia.org/wiki/File:Eastern_Grey_kangaroo,_Majura_Nature_Reserve_ACT_02.jpg" target="_blank" rel="noopener">Thennicke</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, cropped';
  h.appendChild(p);
 }
 go();document.addEventListener('DOMContentLoaded',go);addEventListener('load',go);
})();
/* Escape closes the menu */
document.addEventListener('keydown',function(e){
 if(e.key!=='Escape')return;var n=document.querySelector('nav.links.hv-open'),b=document.querySelector('.hv-menu');
 if(n&&b){b.click();b.focus()}
});
