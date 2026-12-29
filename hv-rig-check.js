/* Hill View Rig Fit (<2 KB) */
(function(w){'use strict';
var R={
 caravan:['Self-contained Caravan','Good fit once bookings open','ok','10 unpowered pads ($60 Sun-Thu, $80 Fri-Sat). Needs toilet, grey water & off-grid power.'],
 campervan:['Campervan','Great fit once bookings open','ok','Easy fit on 10 unpowered pads ($60 Sun-Thu, $80 Fri-Sat). Toilet & grey water required.'],
 '2wd':['2WD','Self-contained van required','warn','Dry gravel suits 2WD, but only self-contained vans with toilet & grey water may stay.'],
 '4wd':['4WD','Great fit if self-contained','ok','4WD suits Granite Belt tracks; needs toilet, grey-water tank & off-grid power.']
};
w.HV_RIG_CHECK=function(el){
 if(!el||el.dataset.rc)return;el.dataset.rc='1';
 var s={r:'caravan',sc:1,np:1};
 el.innerHTML='<div class="hrc-btns" role="group" aria-label="Rig">'+Object.keys(R).map(function(k,i){return'<button type="button" data-r="'+k+'" aria-pressed="'+(!i)+'">'+R[k][0]+'</button>'}).join('')+'</div><div class="hrc-rules"><label><input type="checkbox" data-f="sc" checked><span>Self-contained (toilet &amp; grey water, unpowered)</span></label><label><input type="checkbox" data-f="np" checked><span>No pets (QLD Nature Refuge)</span></label></div><div class="hrc-out ok" role="status"></div>';
 var o=el.querySelector('.hrc-out');
 function go(){var a=!s.np?['no','Strictly No Pets','QLD Nature Refuge (2,184 species). No pets allowed.']:!s.sc?['no','Self-Contained Only','No amenities or mains power. Self-contained rigs only.']:[R[s.r][2],R[s.r][1],R[s.r][3]];o.className='hrc-out '+a[0];o.innerHTML='<strong>'+a[1]+':</strong> '+a[2]+' <em>(Bookings are not open yet.)</em>'}
 el.onclick=function(e){var b=e.target.closest('button[data-r]');if(!b)return;s.r=b.dataset.r;el.querySelectorAll('button[data-r]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});go()};
 el.onchange=function(e){var f=e.target.dataset.f;if(f){s[f]=e.target.checked?1:0;go()}};
 go();
};
})(window);
