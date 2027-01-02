(function(){
  var LINKS=[["How it works","/#how",""],["Features","/#features",""],["Guides","/guides/",""],["Blog","/blog/",""],["Free tools","/tools/",""],["Quick VA Links","/quick-va-links.html",""],["State benefits","/veteran-benefits/",""],["VA ratings","/va-ratings/",""],["Cheat sheet","/cheat-sheet/",""],["For offices","/#offices",""],["How-to videos","/how-to.html","hl"],["Paid features","/paid-features.html",""],["FAQ","/#faq",""],["Support","/support.html",""]];
  function init(){
    var hosts=document.querySelectorAll('[data-menu-host]');
    hosts.forEach(function(host,idx){
      var id='site-menu-'+idx;
      var btn=document.createElement('button');
      btn.type='button'; btn.className='menu-btn'; btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls',id); btn.setAttribute('aria-label','Menu');
      btn.innerHTML='<span class="bars" aria-hidden="true"><span></span><span></span><span></span></span><span>Menu</span>';
      var nav=document.createElement('nav');
      nav.className='site-menu'; nav.id=id; nav.setAttribute('aria-label','Site menu'); nav.hidden=true;
      LINKS.forEach(function(l){var a=document.createElement('a'); a.href=l[1]; a.textContent=l[0]; if(l[2]) a.className=l[2]; nav.appendChild(a);});
      host.classList.add('menu-host');
      var slot=host.querySelector('.menu-actions')||host.querySelector('.wrap')||host;
      slot.appendChild(btn); host.appendChild(nav);
      function open(o){nav.hidden=!o; btn.setAttribute('aria-expanded',o?'true':'false');}
      btn.addEventListener('click',function(e){e.stopPropagation(); open(nav.hidden);});
      nav.addEventListener('click',function(e){ if(e.target.closest('a')) open(false); });
      document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !nav.hidden){ open(false); btn.focus(); } });
      document.addEventListener('click',function(e){ if(!nav.hidden && !nav.contains(e.target) && e.target!==btn) open(false); });
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
