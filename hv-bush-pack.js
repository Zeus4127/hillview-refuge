/* Hill View Refuge — Wave 14E Visitor Utilities:
   - Folded Trip Tools Strip (Rig Fit, 4-Season Planner + 4 static .ics, Offline Bush Pack + 000 Camp Safety Card)
   - IndexedDB 'My Walks & Species Log' (12 walks + wildlife sightings persisted offline across reload)
   Zero external CDNs, zero private gate codes/driveway numbers/GPS, bookings strictly closed, no pets. */
(function(){
'use strict';

var CACHE_NAME='hillview-v16-r1';
var OFFLINE_URLS=[
  './',
  './index.html','./stay.html','./book.html','./walks.html','./wildlife.html','./nearby.html','./about.html',
  './hv-pages.js','./hv-pages.css','./hv-polish.css','./hv-polish2.css','./hv-polish3.css','./hv-polish4.css','./hv-theme.css','./hv-finder.css','./hv-wave14.css',
  './hv-polish.js','./hv-polish2.js','./hv-polish3.js','./hv-finder.js','./hv-rig-check.js','./hv-bush-pack.js',
  './toons.js','./flora.js','./proto.js','./manifest.webmanifest',
  './fonts/hv-fonts.css','./fonts/figtree-400-latin-2.woff2','./fonts/gloock-400-latin-4.woff2','./fonts/ibm-plex-mono-500-latin-6.woff2',
  './data/qa.js','./data/species.js','./data/species-more.js','./data/nearby.js','./data/trails.json','./data/venues.json',
  './cal/hillview-autumn.ics','./cal/hillview-winter.ics','./cal/hillview-spring.ics','./cal/hillview-summer.ics',
  './photos/lookout.jpg','./photos/lookout-small.jpg','./photos/lookout-640.jpg',
  './photos/land-3.jpg','./photos/land-9.jpg','./photos/land-10.jpg','./photos/land-11.jpg','./photos/land-18.jpg','./photos/land-19.jpg',
  './photos/land-21.jpg','./photos/land-21-640.jpg','./photos/land-22.jpg','./photos/land-24.jpg','./photos/land-26.jpg','./photos/land-26-640.jpg',
  './photos/land-27.jpg','./photos/land-28.jpg','./photos/land-29.jpg','./photos/land-30.jpg','./photos/land-31.jpg','./photos/land-31-640.jpg',
  './photos/land-32.jpg','./photos/land-32-640.jpg',
  './photos/kangaroo.jpg','./photos/wallaby.jpg','./photos/echidna.jpg','./photos/wombat.jpg','./photos/eagle.jpg','./photos/lyrebird.jpg','./photos/turquoise-parrot.jpg','./photos/fallow-deer.jpg','./photos/land-25.jpg',
  './map/poster.jpg','./map/walks-hd.jpg','./map/camp-hd.jpg',
  './species/sheet-01.jpg','./species/sheet-02.jpg','./species/sheet-03.jpg','./species/sheet-04.jpg','./species/sheet-05.jpg','./species/sheet-06.jpg','./species/sheet-07.jpg','./species/sheet-08.jpg','./species/sheet-09.jpg','./species/sheet-10.jpg','./species/sheet-11.jpg','./species/sheet-12.jpg','./species/sheet-13.jpg','./species/sheet-14.jpg','./species/sheet-15.jpg','./species/sheet-16.jpg','./species/sheet-17.jpg','./species/sheet-18.jpg','./species/sheet-19.jpg'
];

var SEASONS={
  autumn:{
    label:'Autumn',
    months:'March – May · Crisp walking & harvest',
    temp:'Days ~19–24 °C · Nights ~7–12 °C',
    title:'Golden Granite Belt walking & cellar-door harvest',
    body:'Mild, clear days across all 12 marked tracks (22 km), turning orchard and vineyard foliage around Glen Aplin and Ballandean, and comfortable campfire evenings without peak summer heat.',
    tip:'Best season for longer summit loops (Summit Track & Boundary walks) and harvest cellar-door drives.',
    ics:'cal/hillview-autumn.ics',
    icsLabel:'Download Autumn reminder (.ics)'
  },
  winter:{
    label:'Winter',
    months:'June – August · Milky Way dark skies & frosts',
    temp:'Days ~13–16 °C · Nights ~-2 to 4 °C',
    title:'Zero-glare Milky Way stargazing, frosts & lyrebird calls',
    body:'Crystal-clear high-altitude winter nights deliver bright Milky Way views over the granite tors. Expect crisp white morning frosts, warm campfires with purchased firewood, and superb lyrebird calls in the gullies.',
    tip:'Pack thermals, beanies, and warm bedding; clear winter afternoons are ideal for Granite Knoll sunrise/sunset.',
    ics:'cal/hillview-winter.ics',
    icsLabel:'Download Winter reminder (.ics)'
  },
  spring:{
    label:'Spring',
    months:'September – November · Wildflowers & 2,184 species',
    temp:'Days ~20–26 °C · Nights ~6–12 °C',
    title:'Granite wildflowers & peak birding across 2,184 species',
    body:'Bushland bursts into golden wattles, native orchids, and heathland blooms while spring migrants lift bird activity across the 1,150-acre Queensland Nature Refuge.',
    tip:'Bring binoculars and use the offline 2,184-species guide & Walks Log to tick wildlife spotted along the trails.',
    ics:'cal/hillview-spring.ics',
    icsLabel:'Download Spring reminder (.ics)'
  },
  summer:{
    label:'Summer',
    months:'December – February · 976 m cool altitude escape',
    temp:'Days ~26–30 °C · Nights ~14–17 °C',
    title:'High-country 976 m altitude relief above coastal humidity',
    body:'Sitting between 830 m camp elevation and the 976 m granite summit keeps nights noticeably fresher than Brisbane or the coast. Start longer walks early and enjoy shady boulder gullies.',
    tip:'Carry 2 L+ water per hiker, start summit climbs early morning, and check QLD fire bans before lighting campfires.',
    ics:'cal/hillview-summer.ics',
    icsLabel:'Download Summer reminder (.ics)'
  }
};

function esc(s){
  return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});
}

/* ---------- IndexedDB: HillViewBushLog (walks + sightings) ---------- */
var DB_NAME='HillViewBushLog',DB_VER=1;
var dbPromise=null;
function openLogDB(){
  if(dbPromise)return dbPromise;
  dbPromise=new Promise(function(resolve,reject){
    if(!('indexedDB' in window)){reject(new Error('no-idb'));return}
    var req=indexedDB.open(DB_NAME,DB_VER);
    req.onupgradeneeded=function(ev){
      var db=ev.target.result;
      if(!db.objectStoreNames.contains('walks'))db.createObjectStore('walks',{keyPath:'id'});
      if(!db.objectStoreNames.contains('sightings'))db.createObjectStore('sightings',{keyPath:'id'});
    };
    req.onsuccess=function(){resolve(req.result)};
    req.onerror=function(){reject(req.error||new Error('idb-error'))};
  });
  return dbPromise;
}
function idbGetAll(store){
  return openLogDB().then(function(db){
    return new Promise(function(resolve,reject){
      var tx=db.transaction(store,'readonly');
      var req=tx.objectStore(store).getAll();
      req.onsuccess=function(){resolve(req.result||[])};
      req.onerror=function(){reject(req.error)};
    });
  }).catch(function(){
    try{return JSON.parse(localStorage.getItem('hv_log_'+store)||'[]')}catch(_){return []}
  });
}
function idbPut(store,item){
  return openLogDB().then(function(db){
    return new Promise(function(resolve,reject){
      var tx=db.transaction(store,'readwrite');
      tx.objectStore(store).put(item);
      tx.oncomplete=function(){resolve(true)};
      tx.onerror=function(){reject(tx.error)};
    });
  }).catch(function(){
    try{
      var arr=JSON.parse(localStorage.getItem('hv_log_'+store)||'[]').filter(function(x){return x.id!==item.id});
      arr.push(item);localStorage.setItem('hv_log_'+store,JSON.stringify(arr));
    }catch(_){}
    return true;
  });
}
function idbDel(store,id){
  return openLogDB().then(function(db){
    return new Promise(function(resolve,reject){
      var tx=db.transaction(store,'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete=function(){resolve(true)};
      tx.onerror=function(){reject(tx.error)};
    });
  }).catch(function(){
    try{
      var arr=JSON.parse(localStorage.getItem('hv_log_'+store)||'[]').filter(function(x){return x.id!==id});
      localStorage.setItem('hv_log_'+store,JSON.stringify(arr));
    }catch(_){}
    return true;
  });
}

/* ---------- Printable 000 Camp Safety Card (general locality ONLY — zero gate codes/driveway pins) ---------- */
function mountCampSafetyCard(){
  if(document.querySelector('.hv-camp-card-print'))return;
  var html=
    '<aside class="hv-camp-card-print" aria-label="Printable 000 Camp Safety Card">'+
      '<h1>Hill View Mountains — 000 Camp Safety Card</h1>'+
      '<p><strong>General Locality:</strong> Nundubbermere, QLD 4380 (about 19 km from Stanthorpe, Granite Belt). <em>Exact driveway directions and gate details are provided privately only after a confirmed booking once bookings open.</em></p>'+
      '<p><strong>Refuge Status:</strong> Bookings are currently CLOSED. Self-contained caravans &amp; vans only. Strictly NO PETS (declared Queensland Nature Refuge protecting 2,184 recorded species).</p>'+
      '<h2>Emergency Contacts (Australia)</h2>'+
      '<ul>'+
        '<li><strong>Emergency (Police / Fire / Ambulance):</strong> Call <strong>000</strong> in an emergency.</li>'+
        '<li><strong>Nearest Hospital:</strong> Stanthorpe Hospital, in Stanthorpe (~19 km by road). In an emergency always call <strong>000</strong> first.</li>'+
        '<li><strong>Mobile Reception:</strong> Patchy in gullies; higher ridges and granite knolls hold better signal. Save this site offline before leaving Stanthorpe.</li>'+
      '</ul>'+
      '<h2>Bush &amp; Snakebite First Aid Basics</h2>'+
      '<ul>'+
        '<li><strong>Snakebite (AU PIT):</strong> Call 000, keep the person completely still and calm, apply a firm Pressure Immobilisation Bandage over the bite and up the whole limb, and splint. Never wash, cut, suck, or apply a tourniquet.</li>'+
        '<li><strong>Fire &amp; Water Safety:</strong> Check QLD Rural Fire Service bans before lighting campfires; use purchased firewood packs only (do not collect fallen refuge timber). Carry drinking water on every walk (830–976 m altitude).</li>'+
        '<li><strong>Weather:</strong> Granite Belt nights drop sharply (winter frosts below 0 °C). Pack warm layers year-round and check forecasts before driving out.</li>'+
      '</ul>'+
    '</aside>';
  document.body.insertAdjacentHTML('beforeend',html);
}

function triggerCampCardPrint(){
  mountCampSafetyCard();
  document.body.classList.add('hv-print-camp');
  var cleanup=function(){document.body.classList.remove('hv-print-camp')};
  window.addEventListener('afterprint',cleanup,{once:true});
  try{window.print()}catch(_){}
  setTimeout(cleanup,1200);
}

/* ---------- 1-Tap Offline Bush Pack Saver ---------- */
function saveOfflinePack(btn,statusEl){
  if(typeof navigator!=='undefined'&&navigator.onLine===false){
    if(statusEl){
      statusEl.className='hv-off-status';
      statusEl.textContent='Cannot save Offline Bush Pack while offline. Reconnect to the internet and try again.';
    }
    return;
  }
  if(btn)btn.disabled=true;
  if(statusEl){statusEl.className='hv-off-status';statusEl.textContent='Saving Offline Bush Pack (7 pages, 12 walks, 2,184 species & 161 nearby places — 3D aerial tiles need internet)…'}
  var cacheViaApi=function(){
    if(!('caches' in window))return Promise.resolve({ok:false,cached:0,total:OFFLINE_URLS.length,failed:OFFLINE_URLS.length,reason:'Cache API unavailable in this browser.'});
    return caches.open(CACHE_NAME).then(function(cache){
      var done=0,failed=0;
      return Promise.all(OFFLINE_URLS.map(function(u){
        return fetch(u,{cache:'reload'}).then(function(res){
          if(res&&res.ok){done++;return cache.put(u,res.clone())}
          failed++;
        }).catch(function(){failed++});
      })).then(function(){
        var allOk=OFFLINE_URLS.length>0&&done===OFFLINE_URLS.length&&failed===0;
        return {ok:allOk,cached:done,total:OFFLINE_URLS.length,failed:failed,reason:allOk?'':(failed+' of '+OFFLINE_URLS.length+' files could not be downloaded')};
      });
    });
  };
  var regSw=('serviceWorker' in navigator)
    ? navigator.serviceWorker.register('./sw.js').catch(function(){return null})
    : Promise.resolve(null);

  regSw.then(function(reg){
    var sw=reg&&(reg.active||navigator.serviceWorker.controller);
    if(sw&&typeof MessageChannel!=='undefined'){
      return new Promise(function(resolve){
        var settled=false;
        var ch=new MessageChannel();
        var timer=setTimeout(function(){if(!settled){settled=true;cacheViaApi().then(resolve)}},10000);
        ch.port1.onmessage=function(ev){
          if(settled)return;settled=true;clearTimeout(timer);
          if(ev.data&&typeof ev.data.cached==='number'&&typeof ev.data.total==='number')resolve(ev.data);
          else cacheViaApi().then(resolve);
        };
        try{sw.postMessage({type:'HV_SAVE_OFFLINE_PACK',urls:OFFLINE_URLS},[ch.port2])}
        catch(_){clearTimeout(timer);settled=true;cacheViaApi().then(resolve)}
      });
    }
    return cacheViaApi();
  }).then(function(res){
    var allOk=!!(res&&res.ok&&res.total>0&&res.cached===res.total);
    if(btn){btn.disabled=false;btn.textContent=allOk?'Offline Bush Pack Saved ✓':'Save Offline Before You Drive Out'}
    if(statusEl){
      if(allOk){
        statusEl.className='hv-off-status ok';
        statusEl.textContent='Ready offline: '+res.cached+' of '+res.total+' core bush files cached. Saves 7 pages, 12 walks, 2,184 species & 161 nearby places offline (3D aerial tiles need internet).';
        try{localStorage.setItem('hv_offline_saved',JSON.stringify({at:new Date().toISOString(),cached:res.cached,total:res.total}))}catch(_){}
      }else{
        statusEl.className='hv-off-status';
        var got=res&&typeof res.cached==='number'?res.cached:0;
        var tot=res&&typeof res.total==='number'?res.total:OFFLINE_URLS.length;
        statusEl.textContent='Offline save incomplete ('+got+' of '+tot+' files cached'+(res&&res.reason?' — '+res.reason:'')+'). Reconnect to the internet and try again.';
      }
    }
  });
}

/* ---------- 4-Season Planner Renderer ---------- */
function renderSeasonPanel(key){
  var s=SEASONS[key]||SEASONS.autumn;
  return '<h4>'+s.title+'</h4>'+
    '<div class="hv-s4-meta">'+s.months+' · '+s.temp+'</div>'+
    '<p>'+s.body+'</p>'+
    '<p class="muted"><strong>Refuge tip:</strong> '+s.tip+'</p>'+
    '<div class="hv-s4-acts">'+
      '<a class="hv-ics-btn" href="'+s.ics+'" download>'+s.icsLabel+'</a>'+
      '<span class="muted" style="font-size:.85rem">General locality only (Nundubbermere, QLD 4380) · Bookings closed</span>'+
    '</div>';
}

function buildToolsHtml(opts){
  opts=opts||{};
  var openRig=opts.openRig?' open':'';
  var openSeasons=opts.openSeasons?' open':'';
  var openOffline=opts.openOffline?' open':'';
  return '<section class="hv-util-strip" id="hvTripTools" aria-label="Granite Belt trip planning tools and offline bush pack"><div class="wrap"><div class="hv-util-grid">'+
    '<details class="hv-tool-fold" id="hvRigFold"'+openRig+'>'+
      '<summary><span>Can my rig fit? Quick self-contained &amp; No Pets checker</span><span class="hv-tbadge">Caravan · Van · 2WD · 4WD</span></summary>'+
      '<div class="hv-tool-body"><div class="hv-rig-slot" data-rig-checker></div></div>'+
    '</details>'+
    '<details class="hv-tool-fold" id="hvSeasonFold"'+openSeasons+'>'+
      '<summary><span>4-Season Granite Belt Planner &amp; Calendar Reminders (.ics)</span><span class="hv-tbadge">976 m High Country</span></summary>'+
      '<div class="hv-tool-body">'+
        '<div class="hv-s4-tabs" role="tablist" aria-label="Granite Belt seasons">'+
          Object.keys(SEASONS).map(function(k,i){
            return '<button type="button" role="tab" data-s4="'+k+'" aria-selected="'+(i===0?'true':'false')+'">'+SEASONS[k].label+'</button>';
          }).join('')+
        '</div>'+
        '<div class="hv-s4-panel" data-s4-panel>'+renderSeasonPanel('autumn')+'</div>'+
        '<div class="hv-ics-all" aria-label="All seasonal calendar reminders">'+
          '<a class="hv-ics-chip" href="cal/hillview-autumn.ics" download>Autumn .ics</a>'+
          '<a class="hv-ics-chip" href="cal/hillview-winter.ics" download>Winter .ics</a>'+
          '<a class="hv-ics-chip" href="cal/hillview-spring.ics" download>Spring .ics</a>'+
          '<a class="hv-ics-chip" href="cal/hillview-summer.ics" download>Summer .ics</a>'+
        '</div>'+
      '</div>'+
    '</details>'+
    '<details class="hv-tool-fold" id="hvOfflineFold"'+openOffline+'>'+
      '<summary><span>Offline Bush Pack &amp; Printable 000 Camp Safety Card</span><span class="hv-tbadge">Zero-signal ready</span></summary>'+
      '<div class="hv-tool-body">'+
        '<p class="muted">Mobile signal drops out in Granite Belt valleys. Saves 7 pages, 12 walks, 2,184 species &amp; 161 nearby places offline (3D aerial tiles need internet).</p>'+
        '<div class="hv-off-row">'+
          '<button type="button" class="hv-off-btn" data-save-offline>Save Offline Before You Drive Out</button>'+
          '<button type="button" class="btn line" data-print-camp>Print 000 Camp Safety Card</button>'+
        '</div>'+
        '<div class="hv-off-status" data-off-status role="status" aria-live="polite">Tap to cache the Offline Bush Pack into your browser for zero-reception camp use.</div>'+
        '<div class="hv-camp-card-preview">'+
          '<div><strong>Call 000 in an emergency</strong> · Nearest hospital: Stanthorpe Hospital (~19 km by road)</div>'+
          '<div>General locality only: <b>Nundubbermere, QLD 4380 — 19 km from Stanthorpe</b> (no private gate codes or driveway pins published). Strictly no pets; bookings currently closed.</div>'+
        '</div>'+
      '</div>'+
    '</details>'+
  '</div></div></section>';
}

function wireTools(root){
  if(!root)return;
  var rc=root.querySelector('[data-rig-checker]');
  if(rc&&window.HV_RIG_CHECK)window.HV_RIG_CHECK(rc);

  var panel=root.querySelector('[data-s4-panel]');
  root.addEventListener('click',function(ev){
    var sb=ev.target.closest&&ev.target.closest('button[data-s4]');
    if(sb){
      var k=sb.getAttribute('data-s4');
      [].forEach.call(root.querySelectorAll('button[data-s4]'),function(x){x.setAttribute('aria-selected',String(x===sb))});
      if(panel)panel.innerHTML=renderSeasonPanel(k);
      return;
    }
    var ob=ev.target.closest&&ev.target.closest('button[data-save-offline]');
    if(ob){
      saveOfflinePack(ob,root.querySelector('[data-off-status]'));
      return;
    }
    var pb=ev.target.closest&&ev.target.closest('button[data-print-camp]');
    if(pb){
      triggerCampCardPrint();
    }
  });

  try{
    var prev=JSON.parse(localStorage.getItem('hv_offline_saved')||'null');
    var stEl=root.querySelector('[data-off-status]');
    var ob=root.querySelector('button[data-save-offline]');
    if(prev&&prev.cached&&stEl){
      stEl.className='hv-off-status ok';
      stEl.textContent='Offline Bush Pack previously saved ('+prev.cached+' files cached). Tap again anytime to refresh.';
      if(ob)ob.textContent='Refresh Offline Bush Pack ✓';
    }
  }catch(_){}
}

/* ---------- IndexedDB 'My Walks & Species Log' ---------- */
function mountWalksLog(){
  var walksSec=document.getElementById('walks');
  var wlist=document.getElementById('wlist');
  if(!walksSec||!wlist||document.getElementById('hvWalksLog'))return;

  var box=document.createElement('section');
  box.id='hvWalksLog';
  box.className='hv-log-box';
  box.setAttribute('aria-labelledby','hvLogH');
  box.innerHTML=
    '<div class="hv-log-top">'+
      '<div><p class="eyebrow" style="margin:0 0 .2rem">Your walks log, saved on this device</p><h3 id="hvLogH" style="margin:0;font:400 1.45rem/1.15 var(--f-display)">My Walks &amp; Species Log</h3></div>'+
      '<strong id="hvLogCount" role="status" aria-live="polite" style="font:700 1rem/1.2 var(--f-mono);color:#2c4a34">0 of 12 walks completed</strong>'+
    '</div>'+
    '<div class="hv-log-bar" aria-hidden="true"><i id="hvLogFill"></i></div>'+
    '<details id="hvLogDetails">'+
      '<summary>Tick completed walks (12) &amp; record spotted wildlife notes</summary>'+
      '<div style="display:grid;gap:.85rem;padding-top:.55rem">'+
        '<div class="hv-log-walks" id="hvLogWalkChecks"></div>'+
        '<div style="border-top:1px solid #d3d2c9;padding-top:.75rem;display:grid;gap:.55rem">'+
          '<strong style="font-size:.95rem;color:#2c4a34">Spotted wildlife &amp; trail notes (saved offline on this device)</strong>'+
          '<form class="hv-sight-form" id="hvSightForm">'+
            '<input type="text" id="hvSightSpecies" placeholder="Species (e.g. Superb Lyrebird, Koala)" required maxlength="80" aria-label="Species spotted">'+
            '<input type="text" id="hvSightNote" placeholder="Walk / note (e.g. Heard near Granite Knoll at dawn)" maxlength="140" aria-label="Sighting note">'+
            '<button type="submit" class="btn dark" style="min-height:44px;padding:.5rem 1.1rem">Log sighting</button>'+
          '</form>'+
          '<ul class="hv-sight-list" id="hvSightList" aria-live="polite"></ul>'+
        '</div>'+
      '</div>'+
    '</details>';

  var wrap=walksSec.querySelector(':scope > .wrap');
  var walksGrid=walksSec.querySelector('.walks');
  if(wrap&&walksGrid)wrap.insertBefore(box,walksGrid);
  else if(wrap)wrap.appendChild(box);

  var checksWrap=box.querySelector('#hvLogWalkChecks');
  var countEl=box.querySelector('#hvLogCount');
  var fillEl=box.querySelector('#hvLogFill');
  var sightList=box.querySelector('#hvSightList');
  var sightForm=box.querySelector('#hvSightForm');

  var completed={};

  function getWalkCatalog(){
    var cards=[].slice.call(wlist.querySelectorAll('.walk'));
    if(!cards.length)return [];
    return cards.map(function(c,idx){
      var id=c.getAttribute('data-id')||('walk-'+(idx+1));
      var h=c.querySelector('h3');
      var name=h?h.textContent.replace(/\s+(Easy|Moderate|Hard)\s*$/i,'').replace(/\s*✓\s*Walked\s*$/i,'').trim():('Walk '+(idx+1));
      return {id:id,name:name,el:c};
    });
  }

  function syncBadgesAndCount(){
    var items=getWalkCatalog();
    var total=items.length||12;
    var doneCount=0;
    items.forEach(function(it){
      var isDone=!!completed[it.id];
      if(isDone)doneCount++;
      var h=it.el.querySelector('h3');
      if(h){
        var pill=h.querySelector('.hv-walk-done-pill');
        if(isDone&&!pill){
          pill=document.createElement('span');
          pill.className='hv-walk-done-pill';
          pill.textContent='✓ Walked';
          h.appendChild(pill);
        }else if(!isDone&&pill){
          pill.remove();
        }
      }
    });
    if(countEl)countEl.textContent=doneCount+' of '+total+' walks completed';
    if(fillEl)fillEl.style.width=Math.round((doneCount/Math.max(1,total))*100)+'%';
  }

  function renderCheckboxes(){
    var items=getWalkCatalog();
    if(!items.length||!checksWrap)return;
    checksWrap.innerHTML=items.map(function(it){
      var on=!!completed[it.id];
      return '<label class="'+(on?'done':'')+'"><input type="checkbox" data-walk-id="'+esc(it.id)+'"'+(on?' checked':'')+'><span>'+esc(it.name)+'</span></label>';
    }).join('');
    syncBadgesAndCount();
  }

  function renderSightings(rows){
    if(!sightList)return;
    if(!rows||!rows.length){
      sightList.innerHTML='<li class="muted">No wildlife sightings logged yet on this device.</li>';
      return;
    }
    rows.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
    sightList.innerHTML=rows.map(function(r){
      return '<li><span><strong>'+esc(r.species)+'</strong>'+(r.note?' — '+esc(r.note):'')+' <small class="muted">('+esc(r.date||'')+')</small></span><button type="button" class="hv-sight-del" data-del-sight="'+esc(r.id)+'">Remove</button></li>';
    }).join('');
  }

  function refreshAll(){
    Promise.all([idbGetAll('walks'),idbGetAll('sightings')]).then(function(res){
      completed={};
      (res[0]||[]).forEach(function(r){
        if(!r||!r.done)return;
        /* walk 4 was saved under an older id: carry the tick across */
        if(r.id==='gate'){r.id='lower';idbPut('walks',{id:'lower',done:true,ts:r.ts||Date.now()});idbDel('walks','gate')}
        completed[r.id]=true;
      });
      renderCheckboxes();
      renderSightings(res[1]||[]);
    });
  }

  checksWrap.addEventListener('change',function(ev){
    var cb=ev.target;
    if(!cb||!cb.dataset.walkId)return;
    var wid=cb.dataset.walkId;
    completed[wid]=cb.checked;
    if(cb.parentElement)cb.parentElement.classList.toggle('done',cb.checked);
    var op=cb.checked?idbPut('walks',{id:wid,done:true,ts:Date.now()}):idbDel('walks',wid);
    op.then(syncBadgesAndCount);
  });

  sightForm.addEventListener('submit',function(ev){
    ev.preventDefault();
    var spEl=box.querySelector('#hvSightSpecies');
    var ntEl=box.querySelector('#hvSightNote');
    var sp=(spEl&&spEl.value||'').trim();
    if(!sp)return;
    var item={
      id:'s-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),
      species:sp,
      note:(ntEl&&ntEl.value||'').trim(),
      date:new Date().toLocaleDateString('en-AU',{day:'numeric',month:'short'}),
      ts:Date.now()
    };
    idbPut('sightings',item).then(function(){
      if(spEl)spEl.value='';
      if(ntEl)ntEl.value='';
      return idbGetAll('sightings');
    }).then(renderSightings);
  });

  sightList.addEventListener('click',function(ev){
    var del=ev.target.closest&&ev.target.closest('button[data-del-sight]');
    if(!del)return;
    idbDel('sightings',del.getAttribute('data-del-sight')).then(function(){
      return idbGetAll('sightings');
    }).then(renderSightings);
  });

  refreshAll();
  /* Re-sync once inline walk list script populates all 12 walk buttons */
  new MutationObserver(function(){
    if(wlist.querySelectorAll('.walk').length&&!checksWrap.children.length)refreshAll();
    else syncBadgesAndCount();
  }).observe(wlist,{childList:true});
}

function mountWildlifeSightingDrawer(){
  var sp=document.getElementById('species');
  if(!sp||document.getElementById('hvWildSightBox'))return;
  var wrap=sp.querySelector(':scope > .wrap');
  if(!wrap)return;
  var box=document.createElement('details');
  box.id='hvWildSightBox';
  box.className='hv-tool-fold';
  box.style.marginBottom='1rem';
  box.innerHTML=
    '<summary><span>My Wildlife Sightings Log (offline IndexedDB)</span><span class="hv-tbadge" id="hvWildSightCount">0 logged</span></summary>'+
    '<div class="hv-tool-body">'+
      '<form class="hv-sight-form" id="hvWildSightForm">'+
        '<input type="text" id="hvWildSpIn" placeholder="Species spotted (e.g. Turquoise Parrot)" required maxlength="80" aria-label="Species spotted">'+
        '<input type="text" id="hvWildNoteIn" placeholder="Where / notes" maxlength="140" aria-label="Sighting note">'+
        '<button type="submit" class="btn dark" style="min-height:44px;padding:.5rem 1rem">Save sighting</button>'+
      '</form>'+
      '<ul class="hv-sight-list" id="hvWildSightList" aria-live="polite"></ul>'+
    '</div>';
  wrap.insertBefore(box,wrap.firstChild);

  var cnt=box.querySelector('#hvWildSightCount');
  var list=box.querySelector('#hvWildSightList');
  var form=box.querySelector('#hvWildSightForm');

  function draw(){
    idbGetAll('sightings').then(function(rows){
      rows=rows||[];
      if(cnt)cnt.textContent=rows.length+' logged';
      if(!rows.length){list.innerHTML='<li class="muted">No sightings saved on this device yet.</li>';return}
      rows.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
      list.innerHTML=rows.map(function(r){
        return '<li><span><strong>'+esc(r.species)+'</strong>'+(r.note?' — '+esc(r.note):'')+' <small class="muted">('+esc(r.date||'')+')</small></span><button type="button" class="hv-sight-del" data-del-sight="'+esc(r.id)+'">Remove</button></li>';
      }).join('');
    });
  }
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var sIn=box.querySelector('#hvWildSpIn'),nIn=box.querySelector('#hvWildNoteIn');
    var spName=(sIn&&sIn.value||'').trim();if(!spName)return;
    idbPut('sightings',{
      id:'s-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),
      species:spName,note:(nIn&&nIn.value||'').trim(),
      date:new Date().toLocaleDateString('en-AU',{day:'numeric',month:'short'}),ts:Date.now()
    }).then(function(){if(sIn)sIn.value='';if(nIn)nIn.value='';draw()});
  });
  list.addEventListener('click',function(ev){
    var d=ev.target.closest&&ev.target.closest('button[data-del-sight]');if(!d)return;
    idbDel('sightings',d.getAttribute('data-del-sight')).then(draw);
  });
  draw();
}

function init(){
  mountCampSafetyCard();
  var page=document.documentElement.getAttribute('data-page');

  if(!page){
    /* Home: inject cleanly folded Trip Tools strip right after .hh-stay (keeps Home phone <=3.0 screens!) */
    var hub=document.getElementById('hvHub');
    var stay=hub&&hub.querySelector('.hh-stay');
    if(stay&&!document.getElementById('hvTripTools')){
      stay.insertAdjacentHTML('afterend',buildToolsHtml({openRig:false,openSeasons:false,openOffline:false}));
      wireTools(document.getElementById('hvTripTools'));
    }
  }else if(page==='stay'){
    var stWrap=document.querySelector('#stay > .wrap');
    if(stWrap&&!document.getElementById('hvTripTools')){
      stWrap.insertAdjacentHTML('beforeend',buildToolsHtml({openRig:true,openSeasons:false,openOffline:false}));
      wireTools(document.getElementById('hvTripTools'));
    }
  }else if(page==='walks'){
    mountWalksLog();
    var wkWrap=document.querySelector('#walks > .wrap');
    if(wkWrap&&!document.getElementById('hvTripTools')){
      wkWrap.insertAdjacentHTML('beforeend',buildToolsHtml({openRig:false,openSeasons:false,openOffline:false}));
      wireTools(document.getElementById('hvTripTools'));
    }
  }else if(page==='wildlife'){
    mountWildlifeSightingDrawer();
  }
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,160)});
else setTimeout(init,160);
})();
