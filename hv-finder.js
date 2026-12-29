/* 24 Dec: side filter for the animals page. It narrows the species list by type, place, rarity, month and name, then hands the result to the page's own list, which still draws the cards. No species is left out. */
(function(){
if(document.documentElement.getAttribute('data-page')!=='wildlife')return;
var $=function(id){return document.getElementById(id)};
var q=$('spQ'),grid=$('spGrid'),more=$('spMore'),chips=$('spChips'),here=$('spHere'),old=$('spCount'),hl=$('hlWrap');
var tools=q&&q.closest('.sp-tools');if(!tools||!grid||!more||!chips||!here||!hl)return;
var NAMES={'mammals':'Mammals','birds':'Birds','reptiles':'Reptiles','frogs':'Frogs','fish':'Fish','butterflies-moths':'Butterflies & moths','dragonflies':'Dragonflies','beetles':'Beetles','bees-wasps-ants':'Bees, wasps & ants','other-insects':'Other insects','spiders-invertebrates':'Spiders & others','wildflowers':'Wildflowers','trees-shrubs':'Trees & shrubs','grasses-ferns-other':'Grasses & ferns','fungi':'Mushrooms & fungi','mosses-lichens':'Mosses & lichens','pests':'Pests'};
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var RARE=1,NOT_ON_REFUGE=4;
var S=null,ALL=[],st={type:'mammals',here:false,rare:false,month:-1};

function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}
var box=el('div','fd');
var side=el('aside','fd-side');side.id='fdPanel';side.setAttribute('aria-label','Filter the species');
side.innerHTML='<h3>Type</h3><div class="fd-types" role="group" aria-label="Type"></div>'+
 '<fieldset><legend>Where</legend><label><input type="radio" name="fdWhere" value="" checked><span>Refuge and within 10 km</span></label><label><input type="radio" name="fdWhere" value="1"><span>On the refuge only</span><small id="fdHereN"></small></label></fieldset>'+
 '<fieldset><legend>Rare ones</legend><label><input type="checkbox" id="fdRare"><span>Rare and threatened only</span><small id="fdRareN"></small></label></fieldset>'+
 '<label class="fd-month"><b>Seen in</b><select id="fdMonth" disabled><option value="-1">Any month</option>'+MONTHS.map(function(m,i){return '<option value="'+i+'">'+m+'</option>'}).join('')+'</select></label><p class="fd-note" id="fdNote" hidden>From iNaturalist sightings within 30 km. Species with no month on record are not shown.</p>'+
 '<button type="button" class="btn line fd-clear" hidden>Clear filters</button><button type="button" class="btn dark fd-go">Show species</button>';
var main=el('div','fd-main'),bar=el('div','fd-bar'),open=el('button','btn dark fd-open','Filter');
open.type='button';open.setAttribute('aria-expanded','false');open.setAttribute('aria-controls','fdPanel');
var head=el('h3','fd-h'),count=el('p','fd-count','Loading…');count.setAttribute('role','status');
var none=el('p','fd-none','Nothing matches that. <button type="button" class="btn line">Clear filters</button>');none.hidden=true;
hl.parentNode.insertBefore(box,hl);
bar.appendChild(q);bar.appendChild(open);
box.appendChild(bar);box.appendChild(side);box.appendChild(main);
[head,count,none,grid,more].forEach(function(e){main.appendChild(e)});
tools.hidden=true;grid.classList.add('hv-all');head.textContent=NAMES[st.type];
var types=side.querySelector('.fd-types'),clear=side.querySelector('.fd-clear'),go=side.querySelector('.fd-go'),month=$('fdMonth'),rare=$('fdRare');

function words(){return q.value.trim().toLowerCase()}
/* does a species pass the filters? "skip" leaves one filter out, so its own count can be worked out */
function pass(r,skip){
 if(skip!=='type'&&st.type!=='all'&&S.groups[r[2]]!==st.type)return false;
 if(skip!=='here'&&st.here&&(r[5]&NOT_ON_REFUGE))return false;
 if(skip!=='rare'&&st.rare&&!(r[5]&RARE))return false;
 if(st.month>=0){var m=(window.HV_SPECIES_MORE||{})[r[1]];if(!m||!m[0]||!+m[0][st.month])return false}
 var w=words();return !w||(r[0]+' '+r[1]+' '+r[3]).toLowerCase().indexOf(w)>=0}
function num(n){return n.toLocaleString('en-AU')}
function apply(){
 if(!S)return;
 var list=ALL.filter(function(r){return pass(r)});
 /* the page's own list code reads S.rows as it draws, so lend it the short list for that moment only */
 S.rows=list;try{here.dispatchEvent(new Event('change'))}finally{S.rows=ALL}
 var byType={all:0};ALL.forEach(function(r){if(pass(r,'type')){var g=S.groups[r[2]];byType[g]=(byType[g]||0)+1;byType.all++}});
 [].forEach.call(types.children,function(b){var n=byType[b.dataset.g]||0,on=b.dataset.g===st.type;b.lastChild.textContent=num(n);b.setAttribute('aria-pressed',on?'true':'false');b.disabled=!n&&!on});
 $('fdHereN').textContent=num(ALL.filter(function(r){return !(r[5]&NOT_ON_REFUGE)&&pass(r,'here')}).length);
 $('fdRareN').textContent=num(ALL.filter(function(r){return (r[5]&RARE)&&pass(r,'rare')}).length);
 var w=q.value.trim(),name=st.type==='all'?'All species':NAMES[st.type];
 head.textContent=w?(st.type==='all'?'':name+': ')+'“'+w+'”':name;
 var bits=[num(list.length)+' species'];if(st.here)bits.push('on the refuge');if(st.rare)bits.push('rare and threatened');if(st.month>=0)bits.push('seen in '+MONTHS[st.month]);
 count.textContent=bits.join(' · ');
 go.textContent='Show '+num(list.length)+' species';go.disabled=!list.length;
 none.hidden=!!list.length;$('fdNote').hidden=st.month<0;
 clear.hidden=!(w||st.here||st.rare||st.month>=0)}
function reset(){st={type:'all',here:false,rare:false,month:-1};q.value='';had='';was='all';rare.checked=false;month.value='-1';side.querySelector('[name=fdWhere]').checked=true;apply()}
function panel(show){side.classList.toggle('is-open',show);open.setAttribute('aria-expanded',show?'true':'false');open.textContent=show?'Close':'Filter'}
/* bring the top of the results back into view if the reader has scrolled past it */
function toTop(e){var tabs=document.querySelector('.hv-tabs'),edge=tabs?tabs.getBoundingClientRect().height+72:140,y=e.getBoundingClientRect().top;if(y<edge)scrollTo({top:Math.max(0,y+scrollY-edge-12),behavior:'instant'})}

types.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.type=was=b.dataset.g;apply();if(!side.classList.contains('is-open'))toTop(box)});
side.addEventListener('change',function(e){if(e.target.name==='fdWhere')st.here=!!e.target.value;else if(e.target===rare)st.rare=rare.checked;else if(e.target===month)st.month=+month.value;else return;apply();if(!side.classList.contains('is-open'))toTop(box)});
clear.addEventListener('click',reset);none.querySelector('button').addEventListener('click',reset);
open.addEventListener('click',function(){panel(!side.classList.contains('is-open'))});
go.addEventListener('click',function(){panel(false);var tabs=document.querySelector('.hv-tabs');scrollTo({top:Math.max(0,head.getBoundingClientRect().top+scrollY-(tabs?tabs.getBoundingClientRect().height:0)-84),behavior:'instant'})});
/* a name search looks through every type, whichever one was showing */
var had='',was='all',t;
document.addEventListener('input',function(e){if(e.target!==q||!S)return;e.stopPropagation();clearTimeout(t);t=setTimeout(function(){var w=words();if(w&&!had){was=st.type;st.type='all'}else if(!w&&had&&st.type==='all')st.type=was;had=w;apply()},180)},true);

function start(){S=window.HV_SPECIES;ALL=S.rows;
 ['all'].concat(S.groups).forEach(function(g){var b=el('button');b.type='button';b.dataset.g=g;b.appendChild(el('span')).textContent=g==='all'?'All':(NAMES[g]||g);b.appendChild(el('small'));types.appendChild(b)});
 had=words();if(had)st.type='all';apply()}
var tries=0,wait=setInterval(function(){
 if(!S&&window.HV_SPECIES&&chips.children.length)start();
 if(S&&window.HV_SPECIES_MORE){month.disabled=false;clearInterval(wait);return}
 if(!S&&/could not/i.test(old.textContent)){count.textContent=old.textContent;clearInterval(wait)}
 if(++tries>600)clearInterval(wait)},100);
})();
