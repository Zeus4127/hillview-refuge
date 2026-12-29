(function(){
function ready(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)}
ready(function(){
 setTimeout(function(){
  var page=document.documentElement.getAttribute('data-page');
  if(page){
   var c=document.createElement('section');c.className='hv-closing';
   c.innerHTML='<h2>A private bush refuge, from $60 a night</h2><p>Ten caravan sites in the Granite Belt, about 19 km from Stanthorpe.</p><div class="row"><a class="go" href="book.html">Preview dates</a><a class="back" href="index.html">Back to the homepage</a></div>';
   var f=document.querySelector('footer');if(f&&f.parentNode)f.parentNode.insertBefore(c,f);else document.body.appendChild(c);
  }
  var tri=document.querySelector('[class*=three-d] , #map3d, .stage3d');
 },600);
});
})();
