const CACHE="hillview-v16-r1";
const CORE_FILES=[
  "./",
  "./index.html","./stay.html","./book.html","./walks.html","./wildlife.html","./nearby.html","./about.html",
  "./hv-pages.js","./hv-pages.css","./hv-polish.css","./hv-polish2.css","./hv-polish3.css","./hv-polish4.css","./hv-theme.css","./hv-finder.css","./hv-wave14.css",
  "./hv-polish.js","./hv-polish2.js","./hv-polish3.js","./hv-finder.js","./hv-rig-check.js","./hv-bush-pack.js",
  "./toons.js","./flora.js","./proto.js","./manifest.webmanifest",
  "./fonts/hv-fonts.css","./fonts/figtree-400-latin-2.woff2","./fonts/gloock-400-latin-4.woff2","./fonts/ibm-plex-mono-500-latin-6.woff2",
  "./data/qa.js","./data/species.js","./data/species-more.js","./data/nearby.js","./data/trails.json","./data/venues.json",
  "./cal/hillview-autumn.ics","./cal/hillview-winter.ics","./cal/hillview-spring.ics","./cal/hillview-summer.ics",
  "./photos/lookout.jpg","./photos/lookout-small.jpg","./photos/lookout-640.jpg",
  "./photos/land-3.jpg","./photos/land-9.jpg","./photos/land-10.jpg","./photos/land-11.jpg","./photos/land-18.jpg","./photos/land-19.jpg",
  "./photos/land-21.jpg","./photos/land-21-640.jpg","./photos/land-22.jpg","./photos/land-24.jpg","./photos/land-26.jpg","./photos/land-26-640.jpg",
  "./photos/land-27.jpg","./photos/land-28.jpg","./photos/land-29.jpg","./photos/land-30.jpg","./photos/land-31.jpg","./photos/land-31-640.jpg",
  "./photos/land-32.jpg","./photos/land-32-640.jpg",
  "./photos/kangaroo.jpg","./photos/wallaby.jpg","./photos/echidna.jpg","./photos/wombat.jpg","./photos/eagle.jpg","./photos/lyrebird.jpg","./photos/turquoise-parrot.jpg","./photos/fallow-deer.jpg","./photos/land-25.jpg",
  "./map/poster.jpg","./map/walks-hd.jpg","./map/camp-hd.jpg"
];

self.addEventListener("install",e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE_FILES.map(u=>new Request(u,{cache:"reload"})))));
});

self.addEventListener("activate",e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith("hillview-")&&k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("message",e=>{
  if(!e.data||e.data.type!=="HV_SAVE_OFFLINE_PACK")return;
  const urls=Array.isArray(e.data.urls)&&e.data.urls.length?e.data.urls:CORE_FILES;
  const port=e.ports&&e.ports[0];
  e.waitUntil(
    caches.open(CACHE).then(async cache=>{
      let cached=0,failed=0;
      await Promise.all(urls.map(async u=>{
        try{
          const res=await fetch(u,{cache:"reload"});
          if(res&&res.ok){await cache.put(u,res.clone());cached++;}
          else{failed++;}
        }catch(_){failed++;}
      }));
      const allOk=urls.length>0&&cached===urls.length&&failed===0;
      if(port)port.postMessage({type:"HV_OFFLINE_PACK_RESULT",ok:allOk,cached,total:urls.length,failed,reason:allOk?"":(failed+" of "+urls.length+" files failed to fetch")});
    })
  );
});

self.addEventListener("fetch",e=>{
  if("GET"!==e.request.method||e.request.url.includes("/videos/")||e.request.url.includes("/species-calls/")||e.request.headers.has("range"))return;
  e.respondWith(
    fetch(e.request).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
      return res;
    }).catch(()=>caches.match(e.request).then(m=>{
      if(m)return m;
      const u=new URL(e.request.url);
      const baseImg=u.pathname.replace(/-(?:hd|640)(\.(?:jpg|jpeg|webp|png))$/i,"$1");
      if(baseImg!==u.pathname)return caches.match(u.origin+baseImg);
      return m;
    }))
  );
});
