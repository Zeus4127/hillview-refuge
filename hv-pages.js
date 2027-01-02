/* 23 Dec round 3: short pages. Home is a hub; every other part of the site lives on its own page, with tabs where a page holds more than one part. All content is kept. */
(function(){
var P={
 stay:{keep:['stay','sites','cabins','know'],tabs:['Prices and the stay','The ten sites','Cabins coming','Know before you go'],photo:'land-21-hd.jpg',eb:'The stay',h1:'Ten caravan sites among the granite',lede:'Prices, the ten sites and what to know before you come. Self-contained vans only.'},
 book:{keep:['dates','book','faq'],tabs:['Pick your nights','Your details','Questions'],photo:'land-18-hd.jpg',eb:'Book',h1:'Preview dates',lede:'Preview your nights and guide rates. Bookings are not open yet.'},
 walks:{keep:['walks','explore'],tabs:['The planned walks','Fly over in 3D'],photo:'land-32-hd.jpg',eb:'Walks on the property',h1:'Twelve planned walks on 22\u00a0km of tracks',lede:'Not open yet and not marked on the ground. From a 25 minute stroll to a half-day climb to the summit.'},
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
 '<section class="hh-walks" aria-labelledby="hhWalks"><div class="hh-map wmap" id="hhMap" aria-hidden="true"></div><div class="wrap"><div class="hh-wtxt"><p class="eyebrow">Walks on the property</p><h2 id="hhWalks">Twelve planned walks on 22 km of tracks</h2><p>From a 25 minute stroll to the dam to a half-day climb to the 976 m summit. Not open yet and not marked on the ground.</p><div class="hh-links"><a class="btn hh-light" href="walks.html">See the planned walks</a><a class="hh-more" href="walks.html#explore">Fly over it in 3D</a></div></div></div></section>'+
 '<section class="hh-wild" aria-labelledby="hhWild"><div class="wrap hh-whead"><div><p class="eyebrow">Wildlife</p><h2 id="hhWild">Hear who you’ll share it with</h2></div><p>Over 2,000 species are on record here and within 10 km. Tap a photo to hear the real animal. <a class="hh-more" href="wildlife.html">Search them all</a></p></div><div class="hh-row">'+
 calls.filter(function(c){return c[1]}).map(function(c){return '<button type="button" class="hh-an" data-call="'+c[1]+'" aria-label="Hear the '+c[2].toLowerCase()+'"><img src="photos/'+c[0]+'.jpg" srcset="photos/'+c[0]+'-640.jpg 640w,photos/'+c[0]+'.jpg 1280w" sizes="(max-width:700px) 78vw,30vw" alt="'+c[2]+'" loading="lazy"><span class="hh-ic">'+icon+'</span><span class="hh-nm"><b>'+c[2]+'</b><small>'+c[3]+'</small></span></button>'}).join('')+
 '</div><p class="wrap hh-cred">Recordings: Rob Gordon (CC0), JJ Harrison (CC BY-SA 4.0), Will Cornwell and Joseph Aubert (CC BY 4.0). Photos: JJ Harrison (CC BY-SA 3.0), John Manger, CSIRO (CC BY 3.0), Julian Herzog (CC BY 4.0).</p></section>'+
 '<section class="hh-duo"><a href="nearby.html"><img src="photos/land-26.jpg" srcset="photos/land-26-640.jpg 640w,photos/land-26.jpg 1280w,photos/land-26-hd.jpg 1920w" sizes="(max-width:700px) 100vw,50vw" alt="Morning mist in the valley below Hill View Mountains" loading="lazy"><span><b>161 places to go nearby</b><small>Cellar doors, national parks, farm gates and lookouts</small></span></a><a href="about.html"><img src="photos/land-31.jpg" srcset="photos/land-31-hd.jpg 1500w" sizes="100vw" alt="A balanced granite boulder on the refuge" loading="lazy"><span><b>A nature refuge since 2008</b><small>The land, the four seasons, your host and your questions</small></span></a></section><section class="hh-end"><h2>Preview your nights</h2><p>$60 Sun to Thu, $80 Fri and Sat · Bookings not open yet</p><a class="btn" href="book.html#dates">Preview dates &amp; rates</a></section>';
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


/* Home "Preview dates": carry the choice to the booking page */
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

/* Wave 5 Upgraded Caravan & Rig Fit Quick-Check + Verified Granite Belt Drive Guide + On-Property 3D Showcase + Print Guest Info Sheet */
(function(){
  'use strict';
  var page=document.documentElement.getAttribute('data-page');

  /* 100% Verified distances & drive times straight from Hill View data/nearby.js (general Nundubbermere area — zero gate pins) */
  var DRIVES={
    wine:{
      label:'Wine Trail (38 wineries)',
      note:'Closest Granite Belt cellar doors along Glen Aplin & Ballandean. Always check trading days before driving out.',
      rows:[
        ['Mountview Wines (Glen Aplin)','under 5 km','under 10 min'],
        ['Kominos Wines (Glen Aplin)','5 km','~13 min'],
        ['Jester Hill Wines (Glen Aplin)','6 km','~14 min'],
        ['Art of Krupinski (Glen Aplin)','6 km','~15 min'],
        ['Bungawarra Wines (Ballandean)','8 km','~19 min'],
        ['Ballandean Estate Wines (Ballandean)','13 km','~29 min']
      ]
    },
    parks:{
      label:'National Parks & Walks',
      note:'Our own planned walks are not open yet; iconic Granite Belt & border national parks sit a short country drive away.',
      rows:[
        ['On-property planned walks (12, to the 976 m summit)','0 km','Not open yet'],
        ['Girraween National Park (The Pyramid & Granite Arch)','24 km','~31 min'],
        ['Storm King Dam (Stanthorpe)','24 km','~33 min'],
        ['Sundown National Park (Glenlyon — rugged bush/4WD)','25 km','~75 min'],
        ['Bald Rock National Park (Tenterfield)','60 km','~66 min'],
        ['Boonoo Boonoo National Park (Tenterfield)','70 km','~74 min']
      ]
    },
    town:{
      label:'Town & Essentials',
      note:'Stock up on groceries, fuel, and cold drinks in Stanthorpe or grab a counter meal at Ballandean Pub.',
      rows:[
        ['The Ballandean Pub (counter meals & cold drinks)','13 km','~23 min'],
        ['Ballandean village','14 km','~23 min'],
        ['Stanthorpe town centre (supermarket, fuel, cafes)','19 km','~29 min'],
        ['Donnellys Castle lookout (Pozieres)','37 km','~55 min']
      ]
    }
  };

  function printSheetHtml(){
    return '<aside class="hv-print-sheet" aria-label="Printable Guest Info Sheet">'+
      '<header class="hv-ps-head">'+
        '<div><p class="hv-ps-eyebrow">Hill View Mountains &middot; Granite Belt, Queensland</p><h1>Guest Quick-Reference Info Sheet</h1></div>'+
        '<div class="hv-ps-status"><strong>CLOSED UNTIL BOOKINGS OPEN</strong><span>Strictly NO PETS &middot; Declared QLD Nature Refuge</span></div>'+
      '</header>'+
      '<p class="hv-ps-loc"><strong>General Locality:</strong> Nundubbermere, QLD 4380 (about 19 km from Stanthorpe, ~3 hrs SW of Brisbane). Exact driveway directions and gate details are shared privately only after a confirmed booking once bookings open.</p>'+
      '<div class="hv-ps-grid">'+
        '<section><h2>Site &amp; Rig Requirements</h2><ul>'+
          '<li><strong>10 private unpowered bush sites</strong> across a 1,150-acre declared Queensland Nature Refuge (declared 29 August 2008).</li>'+
          '<li><strong>Self-contained caravans &amp; vans ONLY:</strong> onboard toilet and grey-water tank required (no toilets, showers, dump point, or mains power).</li>'+
          '<li><strong>Guide rates (when bookings open):</strong> $60/night Sun&ndash;Thu, $80/night Fri&ndash;Sat (up to 6 guests/site). Firewood packs $15.</li>'+
          '<li><strong>Strictly no pets:</strong> protects 2,184 recorded wildlife species (lyrebirds, wallabies, gliders). Zero exceptions.</li>'+
          '<li><strong>Large or tall rigs (8 m+ / 3.1 m+):</strong> note van type, length, and roof height on your request once bookings open so we can advise on access and best site match.</li>'+
        '</ul></section>'+
        '<section><h2>Off-Grid Bush Essentials &amp; Safety</h2><ul>'+
          '<li><strong>Water &amp; power:</strong> drinking water tap on site (please arrive with tanks topped up); bring solar or battery power (generators only with permission, never at night).</li>'+
          '<li><strong>Fires &amp; timber:</strong> every site has a fire pit. Use purchased firewood packs only (do not collect refuge fallen timber) and check QLD fire bans first.</li>'+
          '<li><strong>Rubbish &amp; weeds:</strong> take all rubbish and food scraps home; brush boots and check mats to avoid carrying weed seeds.</li>'+
          '<li><strong>Altitude &amp; weather:</strong> 830&ndash;850 m camp / 976 m summit &mdash; cold nights and winter frosts; pack warm layers year-round.</li>'+
          '<li><strong>Signal &amp; Emergency:</strong> mobile reception varies (higher ground better; download maps before arrival). Emergency: <strong>000</strong> (or <strong>112</strong> mobile).</li>'+
        '</ul></section>'+
      '</div>'+
      '<section class="hv-ps-drives"><h2>Planned Walks &amp; Verified Granite Belt Drives</h2>'+
        '<table><thead><tr><th>Destination</th><th>Distance</th><th>Typical Drive / Note</th></tr></thead><tbody>'+
          '<tr><td>Planned walks (Summit Track, Granite Knoll, Camp Dam &amp; 9 more)</td><td>On site</td><td>12 planned walks &middot; 22 km total &middot; not open or marked yet</td></tr>'+
          '<tr><td>Mountview Wines (Glen Aplin) / Kominos Wines / Jester Hill</td><td>under 5 km to about 6 km</td><td>under 15 min (38 Granite Belt wineries nearby)</td></tr>'+
          '<tr><td>The Ballandean Pub &amp; Ballandean Estate Wines</td><td>about 13 km</td><td>~23&ndash;29 min</td></tr>'+
          '<tr><td>Stanthorpe Town Centre (supermarket, fuel, cafes, markets)</td><td>19 km</td><td>~29 min</td></tr>'+
          '<tr><td>Girraween National Park (The Pyramid, Granite Arch, Castle Rock)</td><td>24 km</td><td>~31 min</td></tr>'+
          '<tr><td>Storm King Dam / Sundown National Park (4WD/bush)</td><td>24&ndash;25 km</td><td>~33 min / ~75 min</td></tr>'+
          '<tr><td>Bald Rock National Park / Boonoo Boonoo National Park</td><td>60&ndash;70 km</td><td>~66&ndash;74 min</td></tr>'+
        '</tbody></table>'+
      '</section>'+
    '</aside>';
  }

  function evalRigFit(st){
    if(st.pet==='yes'){
      return {
        tone:'no',
        badge:'Not suitable — Strictly no pets',
        msg:'Hill View Mountains is a gazetted Queensland Nature Refuge (declared 29 August 2008) protecting 2,184 recorded species including lyrebirds, wallabies and gliders. Strictly no dogs or other pets — zero exceptions, so please plan an alternative stay if travelling with a pet.'
      };
    }
    if(st.type==='tent'||st.self==='no'){
      return {
        tone:'no',
        badge:'Not suitable — Self-contained rigs only',
        msg:'There is no amenities block, toilet, shower, dump point, or mains power on site. Only self-contained caravans, campervans and motorhomes with their own onboard toilet and grey-water containment can camp here.'
      };
    }
    if(!st.len){
      return {
        tone:'warn',
        badge:'Pick your rig length first',
        msg:'We can\'t say whether your rig fits until you choose its length above.'
      };
    }
    if(st.len==='large'||st.height==='tall'){
      var reasons=[];
      if(st.len==='large')reasons.push('8 m+ overall length / fifth-wheeler / bus turning room');
      if(st.height==='tall')reasons.push('3.1 m+ roof height / overhanging granite-country eucalypts');
      return {
        tone:'warn',
        badge:'Check access & site match once bookings open',
        msg:'Self-contained vans are welcome across our 10 private unpowered pads, and the booking form includes a field for your van type and length. Because you selected '+reasons.join(' and ')+', include your exact length and roof height once bookings open so we can advise on country access and the best level site for your rig.'
      };
    }
    var kindLbl=st.type==='camper'?'Self-contained campervan / motorhome':'Self-contained caravan';
    return {
      tone:'ok',
      badge:'Likely fit once bookings open',
      msg:kindLbl+' ('+(st.len==='compact'?'under 6 m':'6–8 m')+', standard roof height, no pets) is a likely fit for our 10 private unpowered granite sites; access and the best site are confirmed once bookings open ($60 Sun–Thu · $80 Fri–Sat guide rates). Drinking water tap and fire pit at camp — arrive with tanks topped up and solar/battery power ready. Bookings are currently closed.'
    };
  }

  function renderDriveRows(cat){
    var d=DRIVES[cat]||DRIVES.wine;
    return '<p class="hv-drive-note">'+d.note+'</p>'+
      '<table class="hv-drive-tbl" aria-label="'+d.label+' distances">'+
        '<thead><tr><th>Place</th><th>Distance</th><th>Drive / Detail</th></tr></thead>'+
        '<tbody>'+d.rows.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>'}).join('')+'</tbody>'+
      '</table>';
  }

  function quickCheckHtml(){
    var init=evalRigFit({type:'van',len:'',height:'standard',self:'yes',pet:'no'});
    return '<section class="hv-qc" id="hvVanCheck" aria-labelledby="hvQcH"><div class="wrap"><div class="hv-qc-card">'+
      '<div class="hv-qc-top">'+
        '<div><p class="eyebrow">Caravan &amp; rig fit quick-check</p><h2 id="hvQcH">Check your rig before you plan a Granite Belt trip</h2>'+
        '<p class="hv-qc-loc">General area only: <b>Nundubbermere, QLD 4380 — 19 km from Stanthorpe</b>. Exact entry directions and gate details are sent privately only after a confirmed booking.</p></div>'+
        '<div class="hv-qc-pills" role="status"><span class="hv-qc-closed">Closed until bookings open</span><span class="hv-qc-nopet">Strictly no pets · QLD Nature Refuge</span></div>'+
      '</div>'+
      '<dl class="hv-qc-stats">'+
        '<div><dt>Sites</dt><dd>10 private unpowered</dd></div>'+
        '<div><dt>Guide rates</dt><dd>$60 Sun–Thu · $80 Fri–Sat</dd></div>'+
        '<div><dt>Planned walks</dt><dd>12 · 22 km · not open yet</dd></div>'+
        '<div><dt>Recorded wildlife</dt><dd>2,184 species</dd></div>'+
        '<div><dt>Pets policy</dt><dd>Strictly no pets</dd></div>'+
        '<div><dt>Rig requirement</dt><dd>Self-contained vans only</dd></div>'+
      '</dl>'+
      '<div class="hv-qc-check">'+
        '<span class="hv-qc-lbl">1. Quick preset (or fine-tune your exact rig below):</span>'+
        '<div class="hv-qc-btns" role="group" aria-label="Quick rig presets">'+
          '<button type="button" data-rig="van" aria-pressed="true">Self-contained caravan</button>'+
          '<button type="button" data-rig="camper" aria-pressed="false">Campervan / motorhome</button>'+
          '<button type="button" data-rig="tent" aria-pressed="false">Tent / non-self-contained</button>'+
          '<button type="button" data-rig="pet" aria-pressed="false">Travelling with a pet?</button>'+
        '</div>'+
        '<div class="hv-qc-grid">'+
          '<label class="hv-qc-field"><span>Rig length</span><select id="hvRigLen" class="hv-qc-select"><option value="" selected>Choose your length</option><option value="compact">Compact (under 6 m)</option><option value="standard">Standard (6–8 m)</option><option value="large">Large rig (8 m+ / fifth-wheeler / bus)</option></select></label>'+
          '<label class="hv-qc-field"><span>Roof height &amp; tree clearance</span><select id="hvRigHeight" class="hv-qc-select"><option value="standard" selected>Standard van height (under 3.1 m)</option><option value="tall">Tall rig / high A/C or racks (3.1 m+)</option></select></label>'+
          '<label class="hv-qc-field"><span>Onboard toilet &amp; grey water?</span><select id="hvRigSelf" class="hv-qc-select"><option value="yes" selected>Yes — fully self-contained</option><option value="no">No — need toilets/showers</option></select></label>'+
          '<label class="hv-qc-field"><span>Travelling with pets?</span><select id="hvRigPet" class="hv-qc-select"><option value="no" selected>No pets</option><option value="yes">Yes — bringing a dog / pet</option></select></label>'+
        '</div>'+
        '<div class="hv-qc-ans '+init.tone+'" id="hvQcAns" role="status" aria-live="polite"><b>'+init.badge+':</b> '+init.msg+'</div>'+
      '</div>'+
      '<div class="hv-drive-box" aria-labelledby="hvDriveH">'+
        '<div class="hv-drive-head"><div><span class="hv-qc-lbl" id="hvDriveH" style="margin:0">Stanthorpe / Granite Belt Wine-Trail &amp; National Park Drive Guide</span></div><a class="hv-3d-lnk" href="nearby.html">Explore all 161 nearby places</a></div>'+
        '<div class="hv-drive-tabs" role="tablist" aria-label="Nearby drive categories">'+
          '<button type="button" role="tab" data-drive="wine" aria-selected="true">Wine Trail (38)</button>'+
          '<button type="button" role="tab" data-drive="parks" aria-selected="false">National Parks</button>'+
          '<button type="button" role="tab" data-drive="town" aria-selected="false">Town &amp; Essentials</button>'+
        '</div>'+
        '<div id="hvDriveBody">'+renderDriveRows('wine')+'</div>'+
      '</div>'+
      '<div class="hv-qc-foot">'+
        '<p><b>Closed until bookings open:</b> Preview guide pricing and dates on the planning page — nothing is charged and no booking is placed. Save or print the 1-page Guest Info Sheet for offline reference.</p>'+
        '<div class="hv-qc-acts"><button type="button" class="btn hv-print-btn" id="hvPrintBtn">Print Guest Info Sheet</button><a class="btn dark" href="book.html#dates">Preview dates &amp; guide rates</a></div>'+
      '</div>'+
    '</div></div></section>';
  }

  function experience3dHtml(){
    return '<section class="hv-3d" id="hv3dShowcase" aria-labelledby="hv3dH"><div class="wrap">'+
      '<div class="hv-3d-head"><p class="eyebrow">On-property 3D experience</p><h2 id="hv3dH">Explore the granite refuge before you arrive</h2>'+
      '<p>Preview the real 976 m ridgeline, boulder fields and native wildlife in 3D right from your browser — plus a look at the interactive refuge game set across the property.</p></div>'+
      '<div class="hv-3d-grid">'+
      '<article class="hv-3d-card"><img src="map/poster.jpg" alt="3D terrain flyover of Hill View Mountains granite refuge" loading="lazy"><div class="hv-3d-body">'+
      '<span class="hv-3d-tag">Live in browser</span><h3>3D Aerial Terrain Flyover</h3>'+
      '<p>Real Granite Belt elevation draped with property aerial photography, day-to-night wildlife spotting, and a look at where the 12 planned walks go (22 km, not open yet).</p>'+
      '<div class="hv-3d-acts"><a class="btn dark" href="walks.html#explore">Open 3D flyover</a><a class="hv-3d-lnk" href="map3d/index.html">Direct full-screen map</a></div>'+
      '</div></article>'+
      '<article class="hv-3d-card"><img src="photos/land-32.jpg" srcset="photos/land-32-640.jpg 640w,photos/land-32.jpg 1280w" sizes="(max-width:760px) 100vw,46vw" alt="Granite tors and woodland setting for the on-property 3D game" loading="lazy"><div class="hv-3d-body">'+
      '<span class="hv-3d-tag">On-property showcase</span><h3>Refuge 3D Game Experience</h3>'+
      '<p>Try the playable browser preview of <em>Nightfall Siege</em> set among Hill View&rsquo;s boulders, alongside our dedicated next-gen on-property 3D wildlife &amp; refuge showcase currently in separate development.</p>'+
      '<div class="hv-3d-acts"><a class="btn dark" href="game/">Play browser preview</a><a class="hv-3d-lnk" href="wildlife.html">Explore 2,184 species</a></div>'+
      '</div></article>'+
      '</div></div></section>';
  }

  function wireQuickCheck(root){
    if(!root)return;
    var st={type:'van',len:'',height:'standard',self:'yes',pet:'no'};
    var selLen=root.querySelector('#hvRigLen');
    var selHeight=root.querySelector('#hvRigHeight');
    var selSelf=root.querySelector('#hvRigSelf');
    var selPet=root.querySelector('#hvRigPet');
    var ans=root.querySelector('#hvQcAns');
    var driveBody=root.querySelector('#hvDriveBody');

    function updateVerdict(){
      var res=evalRigFit(st);
      if(ans){ans.className='hv-qc-ans '+res.tone;ans.innerHTML='<b>'+res.badge+':</b> '+res.msg}
    }
    function syncSelects(){
      if(selLen)selLen.value=st.len;
      if(selHeight)selHeight.value=st.height;
      if(selSelf)selSelf.value=st.self;
      if(selPet)selPet.value=st.pet;
    }

    root.addEventListener('click',function(ev){
      var b=ev.target.closest&&ev.target.closest('button[data-rig]');
      if(b){
        var k=b.getAttribute('data-rig');
        [].forEach.call(root.querySelectorAll('button[data-rig]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
        if(k==='van'){st.type='van';st.self='yes';st.pet='no'}
        else if(k==='camper'){st.type='camper';st.self='yes';st.pet='no'}
        else if(k==='tent'){st.type='tent';st.self='no';st.pet='no'}
        else if(k==='pet'){st.pet='yes'}
        syncSelects();
        updateVerdict();
        return;
      }
      var dBtn=ev.target.closest&&ev.target.closest('button[data-drive]');
      if(dBtn){
        var dk=dBtn.getAttribute('data-drive');
        [].forEach.call(root.querySelectorAll('button[data-drive]'),function(x){x.setAttribute('aria-selected',String(x===dBtn))});
        if(driveBody)driveBody.innerHTML=renderDriveRows(dk);
        return;
      }
      if(ev.target.closest&&ev.target.closest('#hvPrintBtn')){
        window.print();
      }
    });

    root.addEventListener('change',function(ev){
      var t=ev.target;if(!t)return;
      if(t.id==='hvRigLen')st.len=t.value;
      else if(t.id==='hvRigHeight')st.height=t.value;
      else if(t.id==='hvRigSelf'){st.self=t.value;if(st.self==='yes'&&st.type==='tent')st.type='van'}
      else if(t.id==='hvRigPet')st.pet=t.value;
      else return;
      updateVerdict();
    });
  }

  function mount(){
    /* Mount printable Guest Info Sheet on every page (hidden on screen, shown only in @media print) */
    if(!document.querySelector('.hv-print-sheet')){
      document.body.insertAdjacentHTML('beforeend',printSheetHtml());
    }
    /* Wave 14E: Home stays compact (<=3.0 phone screens) using cleanly folded hv-bush-pack.js Trip Tools;
       mount the expanded 3D experience showcase only on stay.html. */
    if(page!=='stay')return;
    if(document.getElementById('hv3dShowcase'))return;
    var st=document.querySelector('#stay>.wrap');if(!st)return;
    st.insertAdjacentHTML('beforeend',experience3dHtml());
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(mount,120)});
  else setTimeout(mount,120);
})();
