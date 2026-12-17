(() => {
  const mobile = matchMedia('(max-width: 700px)');
  const root = document.documentElement;
  let columns = '1';
  try { if (localStorage.getItem('niposom-columns') === '2') columns = '2'; } catch {}
  const groups = [];
  function apply() {
    if(groups.length) root.dataset.columns = columns;
    groups.forEach(group => group.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.value === columns))));
  }
  document.querySelectorAll('.catalog-view-controls').forEach(views => {
    const group = document.createElement('div');
    group.className = 'mobile-density';
    group.setAttribute('role','group');
    group.setAttribute('aria-label','Produtos por fila no mosaico');
    const grid = views.querySelector('[data-catalog-view="grid"]');
    for(const [value,label,path] of [['1','Um produto por fila','M3 3h18v8H3z M3 13h18v8H3z'],['2','Dois produtos por fila','M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z']]){
      const button=document.createElement('button');
      button.type='button';button.value=value;button.title=label;button.setAttribute('aria-label',label);
      button.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
      group.append(button);
    }
    const toolbar=views.parentElement;
    const options=document.createElement('div');options.className='phone-catalog-options';
    for(const field of toolbar.querySelectorAll('fieldset')){
      const label=document.createElement('label');
      label.textContent=field.querySelector('legend').textContent.replace(':','');
      const select=document.createElement('select');
      for(const radio of field.querySelectorAll('input')){
        select.add(new Option(radio.parentElement.textContent.trim(),radio.value,radio.checked,radio.checked));
        radio.addEventListener('change',()=>select.value=radio.value);
      }
      select.addEventListener('change',event=>{
        event.stopPropagation();
        field.querySelector('input[value="'+select.value+'"]').click();
      });
      label.append(select);options.append(label);
    }
    const size=toolbar.querySelector('[data-page-size]').parentElement;
    const original=size.firstChild.textContent;
    function resize(){size.firstChild.textContent=mobile.matches?'Por página':original;}
    resize();mobile.addEventListener('change',resize);
    toolbar.append(options);
    group.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      columns = button.value;
      try { localStorage.setItem('niposom-columns',columns); } catch {}
      apply();
      if (grid.getAttribute('aria-pressed') !== 'true') grid.click();
    });
    views.after(group);
    groups.push(group);
  });
  document.querySelectorAll('.feed-departments').forEach(departments=>{
    departments.addEventListener('click', event => {
      if (mobile.matches) event.target.closest('button')?.scrollIntoView({block:'nearest',inline:'nearest'});
    });
  });
  apply();
})();
(() => {
  const actions=document.querySelector('.commerce-actions');
  const panel=document.querySelector('#favorites-panel');
  if(!actions || !panel)return;
  const search=document.createElement('button');
  search.type='button';search.className='mobile-lookup';search.setAttribute('aria-label','Pesquisar produtos');
  actions.prepend(search);
  const compare=document.createElement('button');
  compare.type='button';
  compare.className='mobile-compare';
  compare.setAttribute('aria-label','Comparar produtos');
  compare.setAttribute('aria-controls','compare-bottom');
  compare.setAttribute('aria-expanded','false');
  actions.querySelector('.favorites-toggle').before(compare);
  const icons=[
    [search,'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>'],
    [actions.querySelector('.account-toggle'),'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'],
    [compare,'<path d="M3 8h18l-4-4M21 16H3l4 4"/>'],
    [actions.querySelector('.favorites-toggle'),'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>'],
    [actions.querySelector('.cart-toggle'),'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>']
  ];
  for(const [button,shape] of icons)button.insertAdjacentHTML('beforeend',`<svg class="phone-action" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`);
  const form=document.createElement('form');
  form.className='mobile-lookup-form';form.hidden=true;form.action='./index.html';
  form.innerHTML='<input type="hidden" name="catalog" value="all"><input type="search" name="q" placeholder="Produto, marca, SKU ou EAN" aria-label="Pesquisar produtos" required><button>Pesquisar</button>';
  if(document.body.classList.contains('catalog-client'))form.insertAdjacentHTML('beforeend','<input type="hidden" name="client" value="1">');
  document.body.append(form);
  function toggle(open){form.hidden=!open;search.setAttribute('aria-expanded',String(open));if(open)form.elements.q.focus();}
  search.onclick=()=>toggle(form.hidden);
  document.addEventListener('click',e=>{if(!form.contains(e.target)&&!search.contains(e.target))toggle(false);});
  form.onkeydown=e=>{if(e.key==='Escape'){toggle(false);search.focus();}};
  panel.addEventListener('beforetoggle',e=>{
    if(e.newState!=='open')return;
    panel.querySelectorAll('a').forEach(a=>a.remove());
    const products=[...(window.NIPOSOM_PRODUCTION_MOTHERBOARDS||[]),...window.NIPOSOM_PRODUCTS];
    let saved=[];try{saved=JSON.parse(localStorage.getItem('niposom-catalog-wishlist')||'[]');}catch{}
    for(const sku of saved){const product=products.find(p=>p.sku===sku);if(!product)continue;
      const link=document.createElement('a');link.textContent=product.title;link.href=productPageUrl(product);panel.append(link);}
    panel.querySelector('p').hidden=!!panel.querySelector('a');
  });
})();
