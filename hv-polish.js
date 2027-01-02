// Hill View polish layer (15 Dec 2026). Look and reading only: never touches data, prices or bookings.
(function () {
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    // phone menu
    var head = document.querySelector('header.top .wrap'), nav = document.querySelector('nav.links');
    if (head && nav && !document.querySelector('.hv-menu')) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hv-menu'; b.setAttribute('aria-label', 'Menu'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      var cta = head.querySelector('.btn');
      head.insertBefore(b, cta);
      b.addEventListener('click', function () { var o = nav.classList.toggle('hv-open'); document.querySelector('header.top').classList.toggle('hv-navopen', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) { nav.classList.remove('hv-open'); document.querySelector('header.top').classList.remove('hv-navopen'); b.setAttribute('aria-expanded', 'false'); } });
    }
    // booking bar shows once you're past the hero
    var hero = document.querySelector('.hero');
    function onScroll() { var h = hero ? hero.getBoundingClientRect().bottom : 0; document.body.classList.toggle('hv-past-hero', h < 80); }
    window.addEventListener('scroll', onScroll, {passive: true}); onScroll();
    // wildlife: real photo shows, cartoon badge only as a fallback
    function photos() {
      document.querySelectorAll('.fauna .pic').forEach(function (p) {
        var img = p.querySelector('img');
        if (!img) return;
        var ok = function () { if (img.naturalWidth > 0) p.classList.add('has-photo'); };
        if (img.complete) ok(); else img.addEventListener('load', ok, {once: true});
      });
    }
    photos(); new MutationObserver(photos).observe(document.getElementById('fauna') || document.body, {childList: true, subtree: true});
    // walks: show four, then a button for the rest
    var wl = document.getElementById('wlist');
    function walks() {
      if (!wl || wl.dataset.hv) return;
      var n = wl.querySelectorAll('.walk').length;
      if (n <= 5) return;
      wl.dataset.hv = '1'; wl.classList.add('hv-short');
      var d = document.createElement('div'); d.className = 'hv-more';
      d.innerHTML = '<button type="button" class="btn line">Show all ' + n + ' planned walks</button>';
      wl.after(d);
      d.firstChild.addEventListener('click', function () { wl.classList.remove('hv-short'); d.remove(); });
    }
    walks(); if (wl) new MutationObserver(walks).observe(wl, {childList: true});
    // host: a photo of the land beside the quote
    var host = document.querySelector('#host-sec .host');
    if (host && !host.querySelector('img')) {
      var im = document.createElement('img');
      im.src = 'photos/land-30-640.jpg'; im.srcset = 'photos/land-30-640.jpg 640w, photos/land-30.jpg 1280w';
      im.sizes = '(max-width:760px) 92vw, 560px'; im.alt = 'Evening cloud over the ranges from a granite slab on Hill View Mountains'; im.loading = 'lazy';
      host.appendChild(im); host.classList.add('hv-photo');
    }
  });
})();
// ---- round 2 (15 Dec) ----
(function () {
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    // species: keep the videos and the highlights open, fold the full searchable list behind one button
    var q = document.getElementById('spQ'), sec = document.getElementById('species');
    if (q && sec && !document.documentElement.dataset.page) {
      var wrap = sec.querySelector('.wrap'), box = q;
      while (box && box.parentElement !== wrap) box = box.parentElement;
      if (box) {
        var hide = [], el = box;
        while (el) { if (!el.classList.contains('credits')) hide.push(el); el = el.nextElementSibling; }
        hide.forEach(function (h) { h.classList.add('hv-collapsed'); });
        var d = document.createElement('div'); d.className = 'hv-browse';
        d.innerHTML = '<button type="button" class="btn">Browse all species</button><small class="muted">Search over 2,000 animals, plants and bugs recorded on the refuge and within 10 km</small>';
        box.before(d);
        var lbl = function () { var c = document.getElementById('spCount'); var m = c && c.textContent.match(/[\d,]+/); if (m) d.firstChild.textContent = 'Browse all ' + m[0] + ' species'; };
        lbl(); var c = document.getElementById('spCount'); if (c) new MutationObserver(lbl).observe(c, {childList: true, characterData: true, subtree: true});
        d.firstChild.addEventListener('click', function () { hide.forEach(function (h) { h.classList.remove('hv-collapsed'); }); d.remove(); q.focus({preventScroll: true}); });
      }
    }
    // videos: one big play button over the poster
    function vids() { document.querySelectorAll('#vids video').forEach(function (v) {
      if (v.dataset.hv) return; v.dataset.hv = '1'; v.controls = false;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hv-play'; b.setAttribute('aria-label', 'Play ' + (v.getAttribute('aria-label') || 'video'));
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>';
      v.parentElement.appendChild(b);
      b.addEventListener('click', function () { v.controls = true; v.play(); b.remove(); });
    }); }
    vids(); var vb = document.getElementById('vids'); if (vb) new MutationObserver(vids).observe(vb, {childList: true, subtree: true});
    // nearby: six to start
    var vm = document.getElementById('venueMore'), vl = document.getElementById('venues');
    if (vm && vl) vm.addEventListener('click', function () { vl.classList.add('hv-all'); });
    // Q&A: a placeholder that fits a phone
    var aq = document.getElementById('askQ');
    if (aq && window.innerWidth < 520) aq.placeholder = 'e.g. Are there snakes?';
  });
})();
/* ---- round 3 (15 Dec) ---- */
(function(){
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    // 3D block: real land photo as the cover; the 3D view replaces it when started
    var m=document.getElementById('m3d'),p=m&&m.querySelector('img.poster');
    if(p){p.src='photos/land-10-hd.jpg';p.srcset='photos/land-10-640.jpg 640w, photos/land-10.jpg 1280w, photos/land-10-hd.jpg 2000w';p.sizes='(max-width:900px) 100vw, 80rem';
      p.alt='Granite and bush looking out over the Hill View Mountains ranges';p.classList.add('hv-real');
      var s=document.getElementById('m3dStart');if(s)s.addEventListener('click',function(){m.classList.add('hv-live')});}
    // drive-time widget: end labels sit inside the frame
    document.querySelectorAll('.drive svg text.lbl').forEach(function(t){
      if(t.getAttribute('x')==='40'){t.setAttribute('x','28');t.setAttribute('text-anchor','start')}
      if(t.getAttribute('x')==='360'){t.setAttribute('x','372');t.setAttribute('text-anchor','end')}});
    // wildlife: swipe hint on phones
    var f=document.getElementById('fauna');
    if(f&&!document.querySelector('.hv-swipe')){var h=document.createElement('p');h.className='hv-swipe';h.textContent='Swipe for more animals →';f.parentNode.insertBefore(h,f)}
    // photo credits fold into a disclosure
    var c=document.getElementById('credits');
    if(c&&!c.closest('details')){var d=document.createElement('details');d.className='hv-credits';var su=document.createElement('summary');su.textContent='Photo credits';d.appendChild(su);c.parentNode.insertBefore(d,c);d.appendChild(c)}
    // two full-width land photos between chapters
    [['refuge','photos/land-26-hd.jpg']].forEach(function(a){
      var el=document.getElementById(a[0]);if(!el||el.previousElementSibling&&el.previousElementSibling.classList.contains('hv-divider'))return;
      var dv=document.createElement('div');dv.className='hv-divider';dv.setAttribute('aria-hidden','true');
      dv.style.backgroundImage='image-set(url("'+a[1].replace('-hd','-640')+'") 1x, url("'+a[1]+'") 2x)';
      if(innerWidth>700)dv.style.backgroundImage='url("'+a[1]+'")';
      el.parentNode.insertBefore(dv,el)});
  });
})();
/* ---- round 4 (15 Dec) ---- */
(function(){
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  ready(function(){
    // booking request sits straight after the calendar
    var b=document.getElementById('book'),d=document.getElementById('dates');
    if(b&&d&&d.nextElementSibling!==b)d.parentNode.insertBefore(b,d.nextElementSibling);
  });
})();
/* ---- split (15 Dec): species and the nearby guide get their own pages ---- */
(function(){
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  var page=document.documentElement.getAttribute('data-page');
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
  function headText(sec){var h=sec&&sec.querySelector('.head');return h?{eb:(h.querySelector('.eyebrow')||{}).textContent||'',h2:(h.querySelector('h2')||{}).innerHTML||'',p:(h.querySelector('.muted')||{}).innerHTML||''}:null}
  ready(function(){
    var main=document.querySelector('main');if(!main)return;
    var sp=document.getElementById('species'),eat=document.getElementById('eat'),near=document.getElementById('nearby');
    // where each hidden section now lives
    var away={};
    if(!page){Object.keys(window.HV_ID2PAGE).forEach(function(id){away[id]=window.HV_ID2PAGE[id]+'.html#'+id});}
    else{main.querySelectorAll(':scope>section[id]').forEach(function(s){var keep=(window.HV_PAGES[page]||{keep:[]}).keep;if(keep.indexOf(s.id)<0)away[s.id]=window.HV_ID2PAGE[s.id]?window.HV_ID2PAGE[s.id]+'.html#'+s.id:'./'});away.top='./';away.wildlife='./#wildlife';}
    function fix(a){var h=a.getAttribute('href');if(!h||h.charAt(0)!=='#')return;var id=h.slice(1);if(away[id]){a.setAttribute('href',away[id]);a.dataset.hvOut='1'}}
    document.querySelectorAll('a[href^="#"]').forEach(fix);
    new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.matches&&n.matches('a[href^="#"]'))fix(n);n.querySelectorAll&&n.querySelectorAll('a[href^="#"]').forEach(fix)})})}).observe(document.body,{childList:true,subtree:true});
    // links that leave this page go there, even if the page's own script wants to scroll
    window.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-hv-out]');if(!a)return;e.stopImmediatePropagation();e.preventDefault();location.href=a.getAttribute('href')},true);
    if(!page){
      // homepage: one teaser for each new page, using the sections' own words
      function teaser(id,sec,pics,items,label,href,after){
        var t=headText(sec);if(!t||!after)return;
        var s=el('section','band hv-teaser');s.id=id;
        var w=el('div','wrap');
        var left=el('div','head');left.appendChild(el('p','eyebrow',t.eb));left.appendChild(el('h2','',t.h2));left.appendChild(el('p','muted',t.p));
        var ul=el('ul','hv-tlist');items.forEach(function(x){ul.appendChild(el('li','',x))});left.appendChild(ul);
        var b=el('a','btn',label);b.href=href;left.appendChild(b);
        var right=el('div','pics');pics.forEach(function(p){var i=el('img');i.src=p[0];i.alt=p[1];i.loading='lazy';right.appendChild(i)});
        w.appendChild(left);w.appendChild(right);s.appendChild(w);after.parentNode.insertBefore(s,after.nextSibling);
      }
      // species: a short invitation at the end of the wildlife section, no repeat photos
      (function(){var t=headText(sp),wl=document.getElementById('wildlife');if(!t||!wl)return;var w=wl.querySelector('.wrap');if(!w||w.querySelector('.hv-spmore'))return;
        var b=el('div','hv-spmore');var l=el('div');l.appendChild(el('h3','','Over 2,000 species on record'));l.appendChild(el('p','muted',t.p.replace(/ Search, or pick a group\.?/,'')));b.appendChild(l);
        var a=el('a','btn','Explore all the species →');a.href='wildlife.html';b.appendChild(a);
        var cr=w.querySelector('details.hv-credits');w.insertBefore(b,cr||null);})();
      (function(){var wk=document.getElementById('walks'),st=document.getElementById('stay');if(wk&&st)teaser('hvWalkTeaser',wk,[['photos/land-22-640.jpg','Granite boulders on the Summit Track'],['photos/land-10-640.jpg','Bush track through the gums'],['photos/lookout-640.jpg','View from the lookout'],['photos/land-30-640.jpg','Granite country at sunset']],['12 planned walks, not open yet','About 1½ km to about 12 km each','Real height data','3D fly-over of the property'],'See the walks and 3D map →','walks.html',st);})();
      teaser('hvEatTeaser',eat,[],
        ['Cellar doors','National parks','Lookouts','Farm gates &amp; markets','Towns'],'See all the places →','nearby.html',near);
      // homepage order: practical things near the prices and booking
      var know=document.getElementById('know'),sites=document.getElementById('sites'),faq=document.getElementById('faq'),book=document.getElementById('book');
      if(know&&sites)sites.parentNode.insertBefore(know,sites.nextSibling);
      if(faq&&book)book.parentNode.insertBefore(faq,book.nextSibling);
    }else{
      // sub-page: a header with a way home
      var PG=window.HV_PAGES[page]||{},sec=document.getElementById(PG.head||PG.keep&&PG.keep[0]),t=PG.h1?{eb:PG.eb,h2:PG.h1,p:PG.lede}:(headText(sec)||{eb:'',h2:'',p:''});
      var ph=el('section','hv-pagehead');ph.style.backgroundImage='url("photos/'+(PG.photo||'land-21-hd.jpg')+'")';
      var w=el('div','wrap');var back=el('a','hv-back','← Back to Hill View Mountains');back.href='./';w.appendChild(back);
      w.appendChild(el('p','eyebrow',t.eb));var h1=el('h1','',t.h2);w.appendChild(h1);w.appendChild(el('p','lede',t.p));ph.appendChild(w);
      main.insertBefore(ph,main.firstChild);
      if(page==='nearby'&&near&&eat){/* keep nearby (drive times) then the full guide */}
    }
  });
})();
/* ---- split round 2 (15 Dec) ---- */
(function(){
  function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
  var EMO=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B55}\u{1F000}-\u{1F2FF}]️?\s?/gu;
  function strip(root){if(!root)return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,l=[];while(n=w.nextNode()){EMO.lastIndex=0;if(EMO.test(n.nodeValue))l.push(n)}EMO.lastIndex=0;l.forEach(function(x){x.nodeValue=x.nodeValue.replace(EMO,'')})}
  ready(function(){
    // nearby guide and walk tips: plain text labels instead of emoji
    ['eat','walks','species','nearby'].forEach(function(id){var r=document.getElementById(id);if(!r)return;strip(r);var busy=false;new MutationObserver(function(){if(busy)return;busy=true;strip(r);busy=false}).observe(r,{childList:true,subtree:true,characterData:true})});
  });
})();
