(() => {
  const params=new URLSearchParams(location.search);
  if(!['motherboards','all'].includes(params.get('catalog')))return;
  const allCatalog=params.get('catalog')==='all';
  const initialBrand=params.get('brand')?.trim()||'';
  const initialFamily=params.get('family')?.trim()||'';
  document.documentElement.classList.add('catalog-page-route');
  document.body.classList.add('is-catalog-search');
  document.body.classList.toggle('catalog-client',params.get('client')==='1');
  document.title=(initialFamily||initialBrand|| (allCatalog?'Produtos':'Motherboards'))+' | Catálogo Niposom';
  const module=document.querySelector('[data-products-module]');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const source=(window.NIPOSOM_PRODUCTS||[]).filter(p=>allCatalog||p.category==='Motherboards');
  const state={view:'grid',page:1,size:20,sort:'default',chip:'',stock:'',tech:{},image:'large',description:'long'};
  let result=[];
  const bar=module.querySelector('.catalog-feed-bar');bar.classList.add('catalog-old-bar');
  const controls=document.createElement('div');controls.className='catalog-display-controls';
  controls.innerHTML=`<fieldset><legend>Imagem:</legend>${[['none','Sem'],['small','Pequena'],['large','Grande']].map(([v,l])=>`<label><input type="radio" name="catalog-image" value="${v}" ${v==='large'?'checked':''}>${l}</label>`).join('')}</fieldset><fieldset><legend>Descrição:</legend><label><input type="radio" name="catalog-description" value="short">Curta</label><label><input type="radio" name="catalog-description" value="long" checked>Longa</label></fieldset><label>Artigos por página: <select data-page-size><option>20</option><option>10</option><option>40</option></select></label><span class="catalog-range" aria-live="polite"></span><button type="button" class="catalog-settings" aria-label="Opções de visualização e ordenação" aria-controls="catalog-order-options" aria-expanded="false">⚙</button><button type="button" class="catalog-download-excel" aria-label="Exportar catálogo para Excel (CSV)"></button><button type="button" class="catalog-download-pdf" aria-label="Imprimir catálogo ou guardar em PDF"></button>`;
  const views=document.createElement('div');views.className='catalog-view-controls';views.setAttribute('role','group');views.setAttribute('aria-label','Vista do catálogo');
  views.innerHTML='<button type="button" data-catalog-view="list" aria-label="Ver em filas" title="Vista em filas"><span class="list-view-icon" aria-hidden="true"></span></button><button type="button" data-catalog-view="grid" aria-label="Ver em mosaico" title="Vista em mosaico"><span class="grid-view-icon" aria-hidden="true"></span></button>';
  controls.querySelector('fieldset').after(views);
  views.addEventListener('click',e=>{const button=e.target.closest('[data-catalog-view]');if(!button)return;state.view=button.dataset.catalogView;render();});
  bar.before(controls);
  const order=document.createElement('div');order.id='catalog-order-options';order.hidden=true;order.innerHTML=`<span>Ordenar por:</span>${[['default','Default'],['brand','Marca'],['model','Modelo'],['ref','Ref.'],['price-asc','Preço crescente'],['price-desc','Preço decrescente']].map(([v,l])=>`<label><input type="radio" name="catalog-order" value="${v}" ${v==='default'?'checked':''}>${l}</label>`).join('')}`;controls.after(order);
  const guide=module.querySelector('[data-catalog-guide]');guide.innerHTML='<a href="./index.html">Início</a> / <a href="./index.html?catalog=motherboards">Catálogo</a> / <span>Informática</span> / <strong>Motherboards</strong>';
  const chips=document.createElement('nav');chips.className='catalog-family-chips';chips.setAttribute('aria-label','Tipos de motherboards');
  const chipNames=['LGA2066 & LGA2011','LGA1200 11 / 10 Geração','LGA1151 9 / 8 Geração','LGA1151 7 / 6 Geração','LGA1150','Lga1156 & Lga1155','LGA775','com CPU Integrado','Servidor','AM4','Am3 / 939 / 462','Manutenção','Socket 478','Socket Am1','Socket Fm2','Diversas','LGA1700 14 / 13 / 12 Geração','LGA1851','AM5'];
  chips.hidden=false;
  chips.innerHTML=chipNames.map(n=>`<button type="button" aria-pressed="false">${esc(n)}</button>`).join('');guide.after(chips);
  const sidebar=module.querySelector('.catalog-sidebar');
  ['family','type','brand'].forEach(key=>sidebar.append(sidebar.querySelector(`[data-catalog-options="${key}"]`).closest('details')));
  const stock=document.createElement('details');stock.className='catalog-filter-group';stock.open=true;stock.innerHTML='<summary>Disponibilidade</summary><div class="catalog-stock-options">'+[['','Todos'],['in','Em stock'],['last','Últimas unidades'],['out','Sem stock']].map(([v,l])=>`<label><input type="radio" name="catalog-stock" value="${v}" ${v===''?'checked':''}>${l}</label>`).join('')+'</div>';sidebar.insertBefore(stock,sidebar.querySelector('[data-catalog-options="brand"]').closest('details'));
  const tech=module.querySelector('[data-catalog-top-filters]');tech.classList.add('catalog-old-tech');
  const customTech=document.createElement('div');customTech.className='catalog-technical-fields';customTech.id='catalog-technical-fields';document.querySelector('[data-catalog-top-toggle]').setAttribute('aria-controls',customTech.id);
  const fields=[['cpu','Processador',['Intel','AMD']],['memory','Tipo de Memória',['DDR4','DDR5']],['disk','Disco Rígido',['SSD','HDD']],['chipset','Chipset',['H610','B760','Z890']],['video','Placa Gráfica de Vídeo',['HDMI','VGA','DisplayPort']],['slots','Slots',['PCI4.0','PCIE4.0','PCIE5.0']],['interface','Interface Disco',['M.2','SATA','NVMe']]];
  customTech.innerHTML=fields.map(([id,label,values])=>`<label class="sr-only" for="tech-${id}">${label}</label><select id="tech-${id}" data-tech="${id}" aria-label="${label}"><option value="">${label} (Todos)</option>${values.map(v=>`<option>${v}</option>`).join('')}</select>`).join('')+'<button type="button" class="catalog-tech-close">Fechar</button>';
  tech.after(customTech);
  const narrow=matchMedia('(max-width:680px)');
  const drawer=document.createElement('dialog');
  drawer.id='technical-drawer';
  drawer.setAttribute('aria-labelledby','technical-title');
  drawer.innerHTML='<header class="catalog-sidebar-header"><h3 id="technical-title">Filtros técnicos</h3><button type="button" data-tech-reset>Limpar</button><button type="button" class="technical-close" aria-label="Fechar filtros técnicos">×</button></header><div class="technical-options"><p>Selecione uma ou mais opções por atributo.</p></div><footer><button type="button">Fechar</button></footer>';
  document.body.append(drawer);
  const filterTitle=sidebar.querySelector('h3');
  const desktopTitle=filterTitle.textContent;
  const categoryFooter=document.createElement('footer');
  categoryFooter.className='mobile-filter-footer';
  categoryFooter.innerHTML='<button type="button">Ver resultados</button>';
  categoryFooter.querySelector('button').onclick=()=>setCatalogSidebar(false);
  const extra=document.createElement('details');
  extra.className='mobile-extra-filters';
  extra.innerHTML='<summary>Outros filtros</summary>';
  const searchForm=sidebar.querySelector('.catalog-sidebar-search');
  const stockCount=document.createElement('span');
  stockCount.className='mobile-active-count';
  stock.querySelector('summary').append(stockCount);
  sidebar.append(extra,categoryFooter);
  const counters=[sidebar,drawer].map(panel=>{
    const bar=panel.querySelector('.catalog-sidebar-header');
    bar.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 4h7m4 0h7M3 12h5m4 0h9M3 20h9m4 0h5M14 2v4M8 10v4m8 4v4"/></svg>');
    const count=document.createElement('span');
    count.className='mobile-active-count';
    bar.querySelector('h3').after(count);
    return count;
  });
  const choices=drawer.querySelector('.technical-options');
  fields.forEach(([key,label,values])=>{
    const group=document.createElement('details');
    group.innerHTML=`<summary>${label}<span>Todos</span></summary>`+values.map(value=>`<label><input type="checkbox" name="drawer-${key}" data-field="${key}" value="${value}"><span>${value||'Todos'}</span></label>`).join('');
    const row=document.createElement('div');
    row.className='technical-choice-row';
    row.append(...group.querySelectorAll('label'));
    group.append(row);
    choices.append(group);
  });
  const trigger=module.querySelector('[data-catalog-top-toggle]');
  function syncDrawer(){
    choices.querySelectorAll('input').forEach(input=>{
      input.checked=(state.tech[input.dataset.field]||[]).includes(input.value);
    });
    choices.querySelectorAll('details').forEach(group=>{
      const selected=Array.from(group.querySelectorAll('input:checked'),i=>i.value);
      group.querySelector('summary span').textContent=selected.length>1?selected.length+' opções':selected[0]||'Todos';
    });
    customTech.querySelectorAll('select').forEach(select=>{
      select.querySelector('[data-combined]')?.remove();
      const values=state.tech[select.dataset.tech]||[];
      if(values.length>1){
        const option=new Option(values.join(' / '),'combined');
        option.dataset.combined='';
        select.add(option);
      }
      select.value=values.length>1?'combined':values[0]||'';
    });
  }
  function adaptDrawer(){
    stock.open=!narrow.matches;
    if(narrow.matches)extra.append(searchForm);
    else sidebar.querySelector('.catalog-sidebar-header').after(searchForm);
    filterTitle.textContent=narrow.matches?'Filtros':desktopTitle;
    if(drawer.open)drawer.close();
    setCatalogTopFiltersCollapsed(true);
    trigger.setAttribute('aria-controls',narrow.matches?drawer.id:customTech.id);
  }
  narrow.addEventListener('change',adaptDrawer);adaptDrawer();
  trigger.addEventListener('click',event=>{
    if(!narrow.matches)return;
    event.stopImmediatePropagation();
    setCatalogSidebar(false);syncDrawer();drawer.showModal();
    trigger.setAttribute('aria-expanded','true');
  },true);
  choices.addEventListener('change',event=>{
    const group=event.target.closest('details');
    state.tech[event.target.dataset.field]=Array.from(group.querySelectorAll('input:checked'),i=>i.value);
    state.page=1;
    syncDrawer();
    render();
  });
  drawer.querySelector('[data-tech-reset]').onclick=()=>{
    state.tech={};state.page=1;customTech.querySelectorAll('select').forEach(select=>select.value='');syncDrawer();render();
  };
  drawer.querySelector('.technical-close').onclick=drawer.querySelector('footer button:last-child').onclick=()=>drawer.close();
  drawer.addEventListener('click',event=>{if(event.target===drawer && event.clientX<drawer.getBoundingClientRect().left)drawer.close();});
  drawer.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'));
  const pagination=document.createElement('nav');pagination.className='catalog-pagination';pagination.setAttribute('aria-label','Páginas do catálogo');productsGrid.after(pagination);
  function chipMatch(p){if(!state.chip)return true;const t=p.title.toUpperCase();if(state.chip.startsWith('LGA1700'))return /H610|B760|Z790/.test(t);if(state.chip==='com CPU Integrado')return /1215U|1235U/.test(t);return t.includes(state.chip.split(' ')[0].toUpperCase());}
  function filtered(){const query=productsSearchInput.value.trim().toLowerCase();return source.filter(p=>matchesCatalogSearch(p,query)&&matchesCatalogSidebarFilters(p)&&chipMatch(p)&&Object.values(state.tech).every(values=>!values.length||values.some(v=>[p.title,p.description,p.model].join(' ').toUpperCase().includes(v.toUpperCase())))&&(!state.stock||(state.stock==='in'?(p.stock>0||/Em Stock|Última/i.test(p.stockLabel||'')):state.stock==='last'?(p.stock>0&&p.stock<=3||/Última/i.test(p.stockLabel||'')):(p.stock===0||/Sem stock/i.test(p.stockLabel||'')))));}
  const wishlistKey='niposom-catalog-wishlist';
  let wishlist=new Set();
  try{wishlist=new Set(JSON.parse(localStorage.getItem(wishlistKey)||'[]'));}catch{}
  const newsSkus=new Set((window.NIPOSOM_PRODUCTS||[]).slice(Math.ceil(window.NIPOSOM_PRODUCTS.length/2)).map(p=>p.sku));
  function renderCards(items){
    const list=state.view==='list';
    for(const p of items){
      const card=createNiposomCard(p,{list,client:params.get('client')==='1',selected:listSelection.has(p.sku),
        short:state.description==='short',fresh:p.isNew??newsSkus.has(p.sku),favorite:wishlist.has(p.sku)});
      card.querySelector('.np-heart')?.addEventListener('click',e=>{
        wishlist.has(p.sku)?wishlist.delete(p.sku):wishlist.add(p.sku);
        try{localStorage.setItem(wishlistKey,JSON.stringify([...wishlist]));}catch{}
        e.currentTarget.setAttribute('aria-pressed',String(wishlist.has(p.sku)));
      });
      productsGrid.append(card);
    }
    if(list)arrangeList(items);
  }
  const listSelection=new Set();
  function arrangeList(items){
    const heading=document.createElement('div');heading.className='catalog-list-heading';
    heading.innerHTML=['','Img','Marca','Família','Designação','Preço','Compra','Stock'].map(t=>`<span>${t}</span>`).join('');
    const bulk=document.createElement('div');bulk.className='catalog-list-bulk';
    bulk.innerHTML='<button type="button" data-list-wishlist aria-label="Adicionar selecionados à wishlist">♡ Wishlist</button><button type="button" data-list-compare>⇆ Comparar</button><span role="status" aria-live="polite"></span>';
    const selected=()=>items.filter(p=>listSelection.has(p.sku));
    const syncBulk=()=>{bulk.querySelectorAll('button').forEach(b=>b.disabled=!selected().length);bulk.querySelector('span').textContent=selected().length?`${selected().length} selecionado(s)`:'';};
    bulk.querySelector('[data-list-wishlist]').addEventListener('click',()=>{selected().forEach(p=>wishlist.add(p.sku));try{localStorage.setItem(wishlistKey,JSON.stringify([...wishlist]));}catch{}bulk.querySelector('span').textContent='Adicionado à wishlist';});
    bulk.querySelector('[data-list-compare]').addEventListener('click',()=>document.dispatchEvent(new CustomEvent('niposom:compare-add',{detail:{skus:selected().map(p=>p.sku)}})));
    syncBulk();
    productsGrid.querySelectorAll('.np-check').forEach((input,i)=>{
      const sku=items[i].sku;
      input.addEventListener('change',()=>{input.checked?listSelection.add(sku):listSelection.delete(sku);syncBulk();});
    });
    if(items.length)productsGrid.prepend(bulk,heading);
  }
  function render(){
    stockCount.hidden=!state.stock;
    stockCount.textContent=state.stock?'1':'';
    const categoryCount=Object.values(activeCatalogFilters).reduce((sum,set)=>sum+set.size,0)+Number(Boolean(state.stock))+Number(Boolean(state.chip))+Number(Boolean(productsSearchInput.value.trim()));
    [categoryCount,Object.values(state.tech).flat().length].forEach((value,i)=>{
      counters[i].hidden=!value;
      counters[i].textContent=value;
      counters[i].setAttribute('aria-label',value+' filtros ativos');
    });
    result=filtered();const sorts={brand:p=>p.brand,model:p=>productModel(p),ref:p=>productInternalRef(p)};
    if(sorts[state.sort])result.sort((a,b)=>String(sorts[state.sort](a)).localeCompare(String(sorts[state.sort](b)),'pt',{numeric:true}));
    if(state.sort==='price-asc'||state.sort==='price-desc')result.sort((a,b)=>(productPriceNumber(a)-productPriceNumber(b))*(state.sort==='price-desc'?-1:1));
    const pages=Math.max(1,Math.ceil(result.length/state.size));state.page=Math.min(state.page,pages);const start=(state.page-1)*state.size;
    productsGrid.replaceChildren();productsGrid.classList.toggle('is-list-view',state.view==='list');productsGrid.classList.toggle('is-grid-view',state.view==='grid');renderCards(result.slice(start,start+state.size));
    if(!result.length)productsGrid.innerHTML='<p class="products-empty">'+(allCatalog?'Ainda não existem produtos carregados para esta seleção.':'Sem produtos para estes filtros.')+'</p>';
    module.dataset.catalogView=state.view;views.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.catalogView===state.view)));
    module.dataset.image=state.image;module.dataset.description=state.description;
    controls.querySelector('.catalog-range').textContent=`Artigos ${result.length?start+1:0} - ${Math.min(start+state.size,result.length)} de ${result.length}`;
    catalogResultsCount.textContent=`${result.length} produtos`;
    catalogResultsCount.dataset.range=`${result.length?start+1:0}–${Math.min(start+state.size,result.length)} de ${result.length} produtos`;
    pagination.replaceChildren();for(let i=1;i<=pages;i++){const b=document.createElement('button');b.type='button';b.textContent=i;if(i===state.page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{state.page=i;render();module.scrollIntoView();});pagination.append(b);}
  }
  window.catalogPage={render};
  controls.addEventListener('change',e=>{if(e.target.name==='catalog-image')state.image=e.target.value;if(e.target.name==='catalog-description')state.description=e.target.value;if(e.target.matches('[data-page-size]')){state.size=Number(e.target.value);state.page=1;}render();});
  controls.querySelector('.catalog-settings').addEventListener('click',e=>{order.hidden=!order.hidden;e.currentTarget.setAttribute('aria-expanded',String(!order.hidden));});
  order.addEventListener('change',e=>{
    module.querySelector('[data-catalog-sort]').value=state.sort=e.target.value;
    state.page=1;render();
  });
  module.querySelector('[data-catalog-sort]').innerHTML=[['default','Default'],['brand','Marca'],['model','Modelo'],['ref','Ref.'],['price-asc','Preço crescente'],['price-desc','Preço decrescente']].map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
  module.querySelector('[data-catalog-sort]').addEventListener('change',e=>{
    state.sort=e.target.value;order.querySelector('input[value="'+state.sort+'"]').checked=true;
    state.page=1;render();
  });
  chips.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.chip=state.chip===b.textContent?'':b.textContent;state.page=1;chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===state.chip)));render();}));
  stock.addEventListener('change',e=>{state.stock=e.target.value;state.page=1;render();});
  customTech.addEventListener('change',e=>{state.tech[e.target.dataset.tech]=e.target.value?[e.target.value]:[];syncDrawer();state.page=1;render();});
  customTech.querySelector('button').addEventListener('click',()=>setCatalogTopFiltersCollapsed(true));
  sidebar.querySelector('[data-catalog-clear]').addEventListener('click',()=>{state.stock='';state.tech={};syncDrawer();state.chip='';state.page=1;stock.querySelector('input').checked=true;customTech.querySelectorAll('select').forEach(s=>s.value='');chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));render();});
  // Reuse the same document icons as the home sections.
  controls.querySelector('.catalog-download-excel').innerHTML=document.querySelector('.feed-export')?.innerHTML||'Excel';
  controls.querySelector('.catalog-download-pdf').innerHTML=document.querySelector('.feed-pdf')?.innerHTML||'PDF';
  const rows=()=>[['Marca','Ref.','SKU','Modelo','EAN','Descrição','Preço'],...result.map(p=>[p.brand,productInternalRef(p),p.sku,productModel(p),p.ean,p.title,p.price])];
  controls.querySelector('.catalog-download-excel').addEventListener('click',()=>{const csv='\ufeff'+rows().map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='niposom-motherboards.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  controls.querySelector('.catalog-download-pdf').addEventListener('click',()=>{const frame=document.createElement('iframe');frame.style.cssText='position:fixed;width:0;height:0;border:0';frame.title='Imprimir catálogo';frame.onload=()=>{frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});frame.contentWindow.print();};frame.srcdoc=`<html><head><title>Catálogo Motherboards</title><style>@page{size:A4 landscape;margin:12mm}body{font:10px Arial}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px}tr{break-inside:avoid}</style></head><body><h1>Motherboards — Niposom</h1><table>${rows().map((r,i)=>`<tr>${r.map(v=>`<${i?'td':'th'}>${esc(v)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</table></body></html>`;document.body.append(frame);});
  if(allCatalog){
    guide.innerHTML='<a href="./index.html">Início</a> / <a href="./index.html?page=marcas">Marcas</a> / <strong>'+esc(initialFamily||initialBrand||'Catálogo')+'</strong>';
    const summary=document.createElement('div');summary.className='catalog-brand-summary';
    summary.innerHTML='<h1>'+esc(initialFamily||initialBrand||'Catálogo de produtos')+'</h1>'+(initialBrand?'<span class="catalog-brand-chip">Marca: '+esc(initialBrand)+'</span>':'')+'<a href="./index.html?page=marcas">← Todas as marcas</a>';
    controls.before(summary);
    if(initialBrand){activeCatalogFilters.brand.add(initialBrand);}
    if(initialFamily){activeCatalogFilters.family.add(initialFamily);}
    if(!initialBrand){guide.innerHTML='<a href="./index.html">Início</a> / <a href="./index.html?catalog=all">Catálogo</a> / <strong>'+esc(initialFamily||'Todos os produtos')+'</strong>';summary.querySelector('a').href='./index.html?catalog=all';summary.querySelector('a').textContent='← Todos os produtos';}
    buildCatalogSidebarFilters();

  }
  // Reading order: location, family navigation, optional campaign, display tools, filters, products.
  const layout=module.querySelector('.catalog-feed-layout');
  const summary=module.querySelector('.catalog-brand-summary');
  if(summary)guide.before(summary);
  if(allCatalog){
    const categoryItems=[...document.querySelectorAll('[data-category-nav] [data-mega-item]')];
    const context=initialFamily?categoryItems.find(item=>[...item.querySelectorAll('.mega-grid h2')].some(h=>cleanCatalogTaxonomyText(h.textContent)===initialFamily)):null;
    const families=[...new Set([...(context||document.querySelector('[data-category-nav]')).querySelectorAll('.mega-grid h2')].map(h=>cleanCatalogTaxonomyText(h.textContent)).filter(Boolean))];
    chips.hidden=false;chips.setAttribute('aria-label','Famílias do catálogo');chips.replaceChildren();
    families.forEach(name=>{const a=document.createElement('a');a.textContent=name;a.href=familyCatalogUrl(name);if(name===initialFamily)a.setAttribute('aria-current','page');chips.append(a);});
  }
  const navigationToggle=document.createElement('button');navigationToggle.type='button';navigationToggle.className='catalog-navigation-toggle';navigationToggle.textContent='Navegação de famílias';navigationToggle.setAttribute('aria-expanded','true');chips.id='catalog-family-navigation';navigationToggle.setAttribute('aria-controls',chips.id);guide.append(navigationToggle);
  navigationToggle.addEventListener('click',()=>{chips.hidden=!chips.hidden;navigationToggle.setAttribute('aria-expanded',String(!chips.hidden));});
  const banner=document.createElement('section');banner.className='catalog-campaign';banner.setAttribute('aria-label','Destaques do catálogo');
  const campaigns=params.get('banner')!=='1'?[]:(window.NIPOSOM_CATALOG_BANNERS||[]);
  campaigns.slice(0,3).forEach(item=>{const a=document.createElement('a');a.href=item.href;const img=document.createElement('img');img.src=item.image;img.alt=item.alt||'';const label=document.createElement('span');label.textContent=item.title||'';a.append(img,label);banner.append(a);});
  banner.hidden=!banner.children.length;
  chips.after(banner);banner.after(controls);controls.after(order);
  order.after(layout);
  if(params.get('q'))productsSearchInput.value=params.get('q');
  setCatalogTopFiltersCollapsed(true);render();
})();
