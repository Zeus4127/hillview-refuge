/* Hill View Rig Fit: asks the van length before it says anything about fit */
(function(w){'use strict';
var SITE='10 unpowered pads ($60 Sun-Thu, $80 Fri-Sat). ';
var R={
 caravan:['Self-contained Caravan','Likely fit once bookings open','caravan',SITE+'Needs toilet, grey water & off-grid power.'],
 campervan:['Campervan / Motorhome','Likely fit once bookings open','campervan or motorhome',SITE+'Toilet & grey water required.'],
 '2wd':['2WD','Self-contained van required','','Dry gravel suits 2WD, but only self-contained vans with toilet & grey water may stay.'],
 '4wd':['4WD','Likely fit if self-contained','4WD and van',SITE+'Needs toilet, grey-water tank & off-grid power.']
};
var BIG=8; /* metres: the guest info sheet already asks rigs of 8 m or more to check access */
w.HV_RIG_CHECK=function(el){
 if(!el||el.dataset.rc)return;el.dataset.rc='1';
 var s={r:'caravan',sc:1,np:1};
 el.innerHTML='<div class="hrc-btns" role="group" aria-label="Rig">'+Object.keys(R).map(function(k,i){return'<button type="button" data-r="'+k+'" aria-pressed="'+(!i)+'">'+R[k][0]+'</button>'}).join('')+'</div><label class="hrc-len"><span>How long is your <span data-kind>caravan</span>, in metres?</span><input type="number" inputmode="decimal" min="2" max="25" step="0.1" data-len></label><div class="hrc-rules"><label><input type="checkbox" data-f="sc" checked><span>Self-contained (toilet &amp; grey water, unpowered)</span></label><label><input type="checkbox" data-f="np" checked><span>No pets (QLD Nature Refuge)</span></label></div><div class="hrc-out warn" role="status"></div>';
 var o=el.querySelector('.hrc-out'),L=el.querySelector('[data-len]'),box=el.querySelector('.hrc-len');
 function fit(){
  var r=R[s.r],m=parseFloat(L.value);
  if(!r[2])return['warn',r[1],r[3]];
  if(!(m>=2&&m<=25))return['warn',L.value?'Check the length':'Length needed first',L.value?'Type the length in metres, between 2 and 25.':'Type the length of your '+r[2]+' above. We can\'t say if it fits without it.'];
  if(m>=BIG)return['warn','Check access first',m+' m is a big rig. Put the exact length on your request once bookings open, so we can tell you about access and the best site.'];
  return['ok',r[1],m+' m. '+r[3]+' We confirm access and the best site for your length once bookings open.'];
 }
 function go(){var a=!s.np?['no','Strictly No Pets','QLD Nature Refuge (2,184 species). No pets allowed.']:!s.sc?['no','Self-Contained Only','No amenities or mains power. Self-contained rigs only.']:fit();o.className='hrc-out '+a[0];o.innerHTML='<strong>'+a[1]+':</strong> '+a[2]+' <em>(Bookings are not open yet.)</em>'}
 el.onclick=function(e){var b=e.target.closest('button[data-r]');if(!b||b.dataset.r===s.r)return;s.r=b.dataset.r;L.value='';box.hidden=!R[s.r][2];el.querySelector('[data-kind]').textContent=R[s.r][2];el.querySelectorAll('button[data-r]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});go()};
 L.oninput=go;
 el.onchange=function(e){var f=e.target.dataset.f;if(f){s[f]=e.target.checked?1:0;go()}};
 go();
};
})(window);
