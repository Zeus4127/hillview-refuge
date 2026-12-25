/* 23 Dec round 3: short pages. Home is a hub; every other part of the site lives on its own page, with tabs where a page holds more than one part. All content is kept. */
(function(){
var P={
 stay:{keep:['stay','sites','cabins','know'],tabs:['Prices and the stay','The ten sites','Cabins coming','Know before you go'],photo:'land-21-hd.jpg',eb:'The stay',h1:'Ten caravan sites among the granite',lede:'Prices, the ten sites and what to know before you come. Self-contained vans only.'},
 book:{keep:['dates','book','faq'],tabs:['Pick your nights','Your details','Questions'],photo:'land-18-hd.jpg',eb:'Book',h1:'Book a site',lede:'Pick your nights and see your price.'},
 walks:{keep:['walks','explore'],tabs:['The twelve walks','Fly over in 3D'],photo:'land-32-hd.jpg',eb:'Walks on the property',h1:'Twelve walks on 23 km of tracks',lede:'From a 25 minute stroll to a half-day climb to the summit.'},
 wildlife:{keep:['species','clips'],tabs:['The species','Short clips'],eb:'Every living thing on record',h1:'Animals, plants & bugs',lede:'Over 2,000 species recorded on the refuge and within 10 km.',photo:'kangaroo-hd.jpg'},
 nearby:{keep:['eat','nearby'],tabs:['Places to go','Getting here'],eb:'Getting here and nearby',h1:'Close to town, far from everything',lede:'Places to go nearby, and how to get here.',photo:'land-26-hd.jpg'},
 about:{keep:['refuge','wildlife','seasons','granite','host-sec','ask'],tabs:['The refuge','Wildlife','Four seasons','The land','Your host','Ask the refuge'],photo:'land-30-hd.jpg',eb:'The refuge',h1:'Hillview Nature Refuge',lede:'The land, its animals, the four seasons and your host.'}
};
var ID={};Object.keys(P).forEach(function(k){P[k].keep.forEach(function(id){ID[id]=k})});
window.HV_PAGES=P;window.HV_ID2PAGE=ID;
var page=document.documentElement.getAttribute('data-page');
var main=document.querySelector('main');if(!main)return;
/* give the two unnamed bands ids so they can be linked */
var se=main.querySelector('section[aria-labelledby="seasonsH"]');if(se&&!se.id)se.id='seasons';
[].forEach.call(main.querySelectorAll(':scope>section.band:not([id])'),function(s){if(!s.id)s.id='granite'});
if(page==='stay'){var ct=main.querySelector('#stay .cabin-teaser');if(ct){var cs=document.createElement('section');cs.id='cabins';var cw=document.createElement('div');cw.className='wrap';cw.appendChild(ct);cs.appendChild(cw);var st=document.getElementById('stay');st.parentNode.insertBefore(cs,st.nextSibling)}}
if(page==='wildlife'){var vh=document.getElementById('vidsH'),vd=document.getElementById('vids'),sp=document.getElementById('species');if(vh&&vd&&sp){var c=document.createElement('section');c.id='clips';var w=document.createElement('div');w.className='wrap';var cr=document.querySelector('#species .credits');w.appendChild(vh);w.appendChild(vd);c.appendChild(w);sp.parentNode.insertBefore(c,sp.nextSibling)}}
if(page&&P[page]){
 P[page].keep.forEach(function(id){var s=document.getElementById(id);if(s)s.classList.add('hv-keep')});
 /* tabs (built once the other scripts have finished their own changes) */
 if(P[page].tabs){
  var build=function(){
   if(document.querySelector('.hv-tabs'))return;
   var ids=P[page].keep,names=P[page].tabs,secs=ids.map(function(i){return document.getElementById(i)}).filter(Boolean);
   if(secs.length<2)return;
   var bar=document.createElement('nav');bar.className='hv-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','On this page');
   var btns=[];
   /* the bar is sticky, so its on-screen place is no guide once it has stuck: measure where it sits in the page */
   function rest(){var p=bar.style.position;bar.style.position='static';var y=bar.getBoundingClientRect().top+scrollY;bar.style.position=p;var h=document.querySelector('header.top');return Math.max(0,y-(h?h.offsetHeight:64))}
   function show(i,scroll){secs.forEach(function(s,j){s.classList.toggle('hv-tabhide',j!==i)});btns.forEach(function(b,j){b.setAttribute('aria-selected',j===i?'true':'false')});var on=btns[i];if(on&&bar.scrollWidth>bar.clientWidth)requestAnimationFrame(function(){var r=on.getBoundingClientRect(),c=bar.getBoundingClientRect();bar.scrollLeft+=r.left-c.left-(c.width-r.width)/2});
    if(scroll){var up=function(){var y=rest();if(scrollY>y)scrollTo({top:y,behavior:'instant'})};up();requestAnimationFrame(function(){requestAnimationFrame(up)})}}
   secs.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=names[ids.indexOf(s.id)]||s.id;b.addEventListener('click',function(){show(i,true);history.replaceState(null,'','#'+s.id)});btns.push(b);bar.appendChild(b)});
   /* the tabs go above whichever part comes first in the page, which is not always the first tab */
   var top1=secs.reduce(function(a,b){return a.compareDocumentPosition(b)&2?b:a});top1.parentNode.insertBefore(bar,top1);
   window.HV_SHOWTAB=function(id){var i=secs.findIndex(function(s){return s.id===id||s.contains(document.getElementById(id))});if(i>=0)show(i,false);return i>=0};
   var start=location.hash.slice(1);if(!(start&&window.HV_SHOWTAB(start)))show(0,false);
   /* arriving on a link such as walks.html#explore: land on the tabs (or the exact spot), not where the longer page used to be */
   if(start&&document.getElementById(start)){var moved=false,tgt=document.getElementById(start),land=function(){if(moved)return;scrollTo({top:secs.indexOf(tgt)>=0?rest():Math.max(0,tgt.getBoundingClientRect().top+scrollY-140),behavior:'instant'})};
    ['wheel','touchstart','keydown','pointerdown'].forEach(function(v){addEventListener(v,function(){moved=true},{once:true,passive:true})});
    land();[80,300,700,1300].forEach(function(t){setTimeout(land,t)})}
   window.addEventListener('hashchange',function(){window.HV_SHOWTAB(location.hash.slice(1))});
   /* any in-page link or scroll target inside a hidden tab opens that tab first */
   document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href').slice(1);if(id)window.HV_SHOWTAB(id)},true);
   var siv=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){var t=this;secs.forEach(function(s,i){if(s.contains(t)&&s.classList.contains('hv-tabhide'))show(i,false)});return siv.apply(this,arguments)};
  };
  window.addEventListener('load',function(){setTimeout(build,50)});
 }
}else if(!page){
 /* home: a real preview of every page, made from the property's own photos, map and recordings */
 var hub=document.createElement('div');hub.id='hvHub';
 var calls=[['kangaroo',null,'Eastern grey kangaroo','Dawn and dusk'],['eagle','aquila-audax','Wedge-tailed eagle','Midday thermals'],['lyrebird','menura-novaehollandiae','Superb lyrebird','Listen in winter'],['turquoise-parrot','neophema-pulchella','Turquoise parrot','Grassy woodland'],['fallow-deer','dama-dama','Fallow deer','Early morning']];
 var icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
 hub.innerHTML=
 '<section class="hh-stay" aria-labelledby="hhStay"><a class="hh-pic" href="stay.html" tabindex="-1" aria-hidden="true"><img src="photos/land-21.jpg" srcset="photos/land-21-640.jpg 640w,photos/land-21.jpg 1280w,photos/land-21-hd.jpg 1920w" sizes="(max-width:700px) 100vw,58vw" alt="" loading="lazy"></a><div class="hh-txt"><p class="eyebrow">The stay</p><h2 id="hhStay">Pull in, switch off, and let the granite do the rest.</h2><p>Ten private caravan sites, each with a fire pit and drinking water. Self-contained vans only.</p><div class="hh-price"><div><b>$60</b><span>a night, Sun to Thu</span></div><div><b>$80</b><span>a night, Fri and Sat</span></div></div><div class="hh-links"><a class="btn dark" href="stay.html">See the stay</a><a class="hh-more" href="stay.html#sites">Pick from the ten sites</a></div></div></section>'+
 '<section class="hh-walks" aria-labelledby="hhWalks"><div class="hh-map wmap" id="hhMap" aria-hidden="true"></div><div class="wrap"><div class="hh-wtxt"><p class="eyebrow">Walks on the property</p><h2 id="hhWalks">Twelve walks on 23 km of tracks</h2><p>From a 25 minute stroll to the dam to a half-day climb to the 976 m summit. Every track is drawn over the real aerial photo.</p><div class="hh-links"><a class="btn hh-light" href="walks.html">See all twelve walks</a><a class="hh-more" href="walks.html#explore">Fly over it in 3D</a></div></div></div></section>'+
 '<section class="hh-wild" aria-labelledby="hhWild"><div class="wrap hh-whead"><div><p class="eyebrow">Wildlife</p><h2 id="hhWild">Hear who you’ll share it with</h2></div><p>Over 2,000 species are on record here and within 10 km. Tap a photo to hear the real animal. <a class="hh-more" href="wildlife.html">Search them all</a></p></div><div class="hh-row">'+
 calls.filter(function(c){return c[1]}).map(function(c){return '<button type="button" class="hh-an" data-call="'+c[1]+'" aria-label="Hear the '+c[2].toLowerCase()+'"><img src="photos/'+c[0]+'.jpg" srcset="photos/'+c[0]+'-640.jpg 640w,photos/'+c[0]+'.jpg 1280w" sizes="(max-width:700px) 78vw,30vw" alt="'+c[2]+'" loading="lazy"><span class="hh-ic">'+icon+'</span><span class="hh-nm"><b>'+c[2]+'</b><small>'+c[3]+'</small></span></button>'}).join('')+
 '</div><p class="wrap hh-cred">Recordings: Rob Gordon (CC0), JJ Harrison (CC BY-SA 4.0), Will Cornwell and Joseph Aubert (CC BY 4.0). Photos: JJ Harrison (CC BY-SA 3.0), John Manger, CSIRO (CC BY 3.0), Julian Herzog (CC BY 4.0).</p></section>'+
 '<section class="hh-duo"><a href="nearby.html"><img src="photos/land-26.jpg" srcset="photos/land-26-640.jpg 640w,photos/land-26.jpg 1280w,photos/land-26-hd.jpg 1920w" sizes="(max-width:700px) 100vw,50vw" alt="Morning mist in the valley below Hill View Mountains" loading="lazy"><span><b>162 places to go nearby</b><small>Cellar doors, national parks, farm gates and lookouts</small></span></a><a href="about.html"><img src="photos/land-31.jpg" srcset="photos/land-31-hd.jpg 1500w" sizes="100vw" alt="A balanced granite boulder on the refuge" loading="lazy"><span><b>A nature refuge since 2008</b><small>The land, the four seasons, your host and your questions</small></span></a></section><section class="hh-end"><h2>Pick your nights</h2><p>$60 Sun to Thu, $80 Fri and Sat</p><a class="btn" href="book.html#dates">Check dates</a></section>';
 var facts=main.querySelector(':scope>.facts'),hero=main.querySelector(':scope>.hero');
 var after=facts||hero;if(after)after.parentNode.insertBefore(hub,after.nextSibling);else main.insertBefore(hub,main.firstChild);
 /* the real track map, copied from the walks section */
 window.addEventListener('load',function(){setTimeout(function(){var s=document.getElementById('wmapSvg'),m=document.getElementById('hhMap');if(!s||!m)return;var c=s.cloneNode(true);c.removeAttribute('id');c.removeAttribute('role');
  c.setAttribute('viewBox','0 0 1170 620');c.setAttribute('preserveAspectRatio','xMidYMid slice');
  /* the whole property on its side, so every walk shows; labels are turned back upright */
  var G=document.createElementNS('http://www.w3.org/2000/svg','g');G.setAttribute('transform','translate(1420 -100) rotate(90)');while(c.firstChild)G.appendChild(c.firstChild);c.appendChild(G);
  G.querySelectorAll('g[transform]').forEach(function(x){x.setAttribute('transform',x.getAttribute('transform')+' rotate(-90)')});
  var i=c.querySelector('image');if(i){i.setAttribute('href','map/walks-hd.jpg')}
  c.querySelectorAll('[tabindex]').forEach(function(x){x.removeAttribute('tabindex')});m.appendChild(c)},300)});
 var au=null,on=null;
 function stop(){if(au){au.pause();au=null}if(on){on.classList.remove('on');on=null}}
 hub.addEventListener('click',function(e){var b=e.target.closest('.hh-an');if(!b)return;var same=b===on;stop();if(same)return;au=new Audio('species-calls/'+b.getAttribute('data-call')+'.mp3');on=b;b.classList.add('on');au.addEventListener('ended',stop);var q=au.play();if(q&&q.catch)q.catch(stop)});
}
/* say which camp site is picked */
(function(){var s=document.getElementById('sites'),list=null;if(!s)return;var sync=function(){[].forEach.call(s.querySelectorAll('g.pin[role=button]'),function(g){if(g.classList.contains('on'))g.setAttribute('aria-current','true');else g.removeAttribute('aria-current')});
  if(!list){var pins=s.querySelectorAll('g.pin[role=button]'),m=pins[0]&&pins[0].ownerSVGElement,card=s.querySelector('.mapgrid .card');if(!m||!card)return;
   list=document.createElement('div');list.className='hv-sitelist';list.setAttribute('role','group');list.setAttribute('aria-label','Pick a site');
   [].forEach.call(pins,function(g){var t=(g.getAttribute('aria-label')||'').match(/^Site (\d+), (.+)$/);if(!t)return;var b=document.createElement('button');b.type='button';b.innerHTML='<b>'+t[1]+'</b> ';b.appendChild(document.createTextNode(t[2]));b.hvPin=g;b.addEventListener('click',function(){g.dispatchEvent(new MouseEvent('click',{bubbles:true}));setTimeout(sync,30)});list.appendChild(b)});
   card.parentNode.insertBefore(list,card)}
  [].forEach.call(list.children,function(b){if(b.hvPin.classList.contains('on'))b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})};
 window.addEventListener('load',function(){setTimeout(sync,300)});s.addEventListener('click',function(){setTimeout(sync,30)});s.addEventListener('keyup',function(){setTimeout(sync,30)})})();
/* show-more buttons lift the short-list limit */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#spMore,#venueMore');if(!b)return;var g=document.getElementById(b.id==='spMore'?'spGrid':'venues');if(g)g.classList.add('hv-all')},true);
/* Choose site on the stay page carries the pick to the booking page */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||!/^Choose site/i.test(b.textContent.trim()))return;
 var f=document.getElementById('bookForm');if(f&&f.offsetParent!==null)return;
 setTimeout(function(){var s=f&&f.querySelector('[name=site]');try{sessionStorage.setItem('hvSite',s?s.value:'')}catch(x){}location.href='book.html#book'},120)},true);
if(page==='book'){window.addEventListener('load',function(){try{var v=sessionStorage.getItem('hvSite');if(v){sessionStorage.removeItem('hvSite');var s=document.querySelector('#bookForm [name=site]');if(s){s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}}}catch(x){}})}
})();


/* Home "Check dates": carry the choice to the booking page */
document.addEventListener('submit',function(e){
  if(!e.target||e.target.id!=='quick'||document.documentElement.getAttribute('data-page'))return;
  e.preventDefault();e.stopImmediatePropagation();
  var v=function(i){var x=document.getElementById(i);return x?x.value:''};
  try{sessionStorage.setItem('hvQuick',JSON.stringify({a:v('qArrive'),n:v('qNights'),g:v('qGuests')}))}catch(_){}
  location.href='book.html#book';
},true);
window.addEventListener('load',function(){setTimeout(function(){
  if(document.documentElement.getAttribute('data-page')!=='book')return;
  var q;try{q=JSON.parse(sessionStorage.getItem('hvQuick'));sessionStorage.removeItem('hvQuick')}catch(_){}
  if(!q||!q.a)return;
  var d=new Date(q.a+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+(+q.n||1));
  var set=function(i,val){var x=document.getElementById(i)||(document.getElementById('bookForm')||{elements:{}}).elements[i];if(!x||!val)return;x.value=val;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))};
  set('arrive',q.a);set('depart',d.toISOString().slice(0,10));set('adults',q.g);
},200)});
