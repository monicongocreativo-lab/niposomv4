(()=>{
 const params=new URLSearchParams(location.search);
 const rows=window.prebuiltPCs;
 const bands=['Até 500 €','500 – 1 000 €','1 000 – 2 000 €','2 000 – 3 000 €','Mais de 3 000 €'];
 for(const r of rows){
  const n=Number(r.price.replace(/[^0-9,]/g,'').replace(',','.'));
  const specs=r.description.split(' | ');
  const [gpu,cpu,ram,disk]=[specs[0],specs.find(s=>/RYZEN|CORE|ULTRA|INTEL|^[IR][3579]/i.test(s)),specs.find(s=>s.includes('RAM')),specs.find(s=>s.includes('SSD'))];
  const m=ram?.match(/(?:(\d+) x )?RAM (\d+)GB/);
  Object.assign(r,{n,title:r.title||'Computer Gaming - '+r.sku,category:'PCs Pré-configurados',brand:'Eurosys',model:r.sku,url:'https://eurosys.pt/produto/'+encodeURIComponent(r.sku),
   attrs:{Computadores:r.type||'Gaming',Série:r.sku.split('-')[0],Preço:bands[[500,1000,2000,3000,Infinity].findIndex(v=>n<=v)],Disponibilidade:r.stockLabel==='Esgotado'?'Esgotado':'Em stock',CPU:cpu,GPU:r.type&&!/RTX|GT |RX |GTX/i.test(gpu)?null:gpu,RAM:m?Number(m[1]||1)*Number(m[2])+' GB':null,Disco:disk?.match(/\d+(?:GB|TB)/)?.[0],Marca:'Eurosys'}});
 }
 if(params.get('page')!=='prebuilt'&&!rows.some(r=>r.sku===params.get('product')))return;
 window.NIPOSOM_PRODUCTS.push(...rows);
 if(params.get('page')!=='prebuilt')return;
 document.addEventListener('DOMContentLoaded',()=>{
  const page=document.createElement('section');page.id='ready';
  document.querySelector('main').prepend(page);
  document.documentElement.classList.add('ready-page');
  document.title='PCs Pré-configurados | Niposom';
  const mobile=matchMedia('(max-width: 800px)');
  const favKey='niposom-catalog-wishlist';
  let saved=new Set(),offset=0;
  try{saved=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
  const fields=Object.keys(rows[0].attrs);
  const filters=fields.map((key,i)=>[...new Set(rows.map(r=>r.attrs[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt',{numeric:true})));
  filters[0]=['Gaming','Office','All-in-One','24 Polegadas','27 Polegadas','Mini PCs','Laptop | Portáteis','Workstations'];
  const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
  const link=r=>'./index.html?product='+encodeURIComponent(r.sku)+(params.get('client')==='1'?'&client=1':'');
  const img=r=>`<img loading="lazy" src="${r.image}" alt="">`;
  page.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.src.endsWith('business-gaming.webp'))e.target.src='./assets/business-gaming.webp'},true);
  page.innerHTML=`<div class="ready-banner"><h1>PCs Pré-configurados</h1></div><div class="ready-wrap"><nav><a href="./index.html">Início</a>　/　<span>Gaming</span></nav>
  <div class="ready-layout"><aside><div><strong>Filtros</strong><button data-clear>Limpar</button></div>
  ${fields.map((k,i)=>`<details ${i===0?'open':''}><summary>${k}</summary><div>${filters[i].map((v,j)=>`<label><input type="${i===0?'radio':'checkbox'}" name="filter-${i}" data-field="${i}" value="${j}" ${i===0&&j===0?'checked':''}>${v}</label>`).join('')}</div></details>`).join('')}</aside>
  <div class="ready-main"><div class="ready-intro"><h2>Gaming</h2><p>Escolha o seu PC por orçamento, processador e placa gráfica.</p><small>Preços e disponibilidade indicativos · IVA incluído</small></div>
  <div class="bands">${bands.map((v,i)=>`<button data-band="${i}">${v}</button>`).join('')}</div>
  <div class="ready-tools"><button data-toggle></button><strong aria-live="polite"></strong><select aria-label="Ordenar por"><option>Preço crescente</option><option>Preço decrescente</option><option>Nome A–Z</option></select></div>
  <div class="chips"></div><div class="ready-grid"></div><div class="pages"></div></div></div></div>`;
  const find=s=>page.querySelector(s),all=s=>[...page.querySelectorAll(s)];
  function toggle(hide){
   find('aside').hidden=hide;find('.ready-layout').classList.toggle('wide',hide);
   find('[data-toggle]').textContent=hide?'Mostrar filtros':'Esconder filtros';
   find('[data-toggle]').setAttribute('aria-expanded',!hide);
  }
  toggle(mobile.matches);mobile.onchange=()=>toggle(mobile.matches);
  function render(){
   const selected=fields.map((k,i)=>all('[data-field="'+i+'"]:checked').map(b=>filters[i][b.value]));
   const type=selected[0][0]||'Todos os computadores';
   const label=type.endsWith('Polegadas')?'All-in-One · '+type:type;
   find('.ready-intro h2').textContent=label;
   find('nav span').textContent=label;
   if(type==='All-in-One')selected[0].push('24 Polegadas','27 Polegadas');
   const result=rows.filter(r=>fields.every((k,i)=>!selected[i].length||selected[i].includes(r.attrs[k])));
   const sort=find('select').selectedIndex;
   result.sort((a,b)=>sort===2?a.sku.localeCompare(b.sku):sort?b.n-a.n:a.n-b.n);
   find('.ready-tools strong').textContent=result.length+' produtos encontrados';
   all('[data-band]').forEach((b,i)=>b.setAttribute('aria-pressed',selected[2].includes(bands[i])));
   find('.chips').innerHTML=all('input').map((b,i)=>b.checked?`<button data-remove="${i}">${b.parentNode.textContent} ×</button>`:'').join('');
   find('.ready-grid').innerHTML=result.slice(offset,offset+24).map(r=>`<article><div><button data-save="${attr(r.sku)}" aria-pressed="${saved.has(r.sku)}">${saved.has(r.sku)?'♥ Guardado':'♡ Guardar'}</button><button data-feed-compare="${attr(r.sku)}">⇆ Comparar</button></div>
   <a href="${link(r)}">${img(r)}<h3>${r.title}</h3><p>${r.description}</p><b>${r.price}</b><small>IVA incluído</small><strong class="${r.stockLabel==='Esgotado'?'sold':''}">${r.stockLabel}</strong></a></article>`).join('')||'<p>Sem resultados. <button data-clear>Limpar filtros</button></p>';
   find('.pages').innerHTML=Array.from({length:Math.ceil(result.length/24)},(_,i)=>`<button data-page="${i}" aria-pressed="${offset===24*i}">${i+1}</button>`).join('');
  }
  page.onchange=()=>{offset=0;render()};
  page.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if('toggle'in d){toggle(!find('aside').hidden);if(mobile.matches&&!find('aside').hidden)find('aside').scrollIntoView();return}
   if('save'in d){saved.has(d.save)?saved.delete(d.save):saved.add(d.save);localStorage.setItem(favKey,JSON.stringify([...saved]));b.setAttribute('aria-pressed',saved.has(d.save));b.textContent=saved.has(d.save)?'♥ Guardado':'♡ Guardar';return}
   if('clear'in d)all('input').forEach(v=>v.checked=false);
   else if('remove'in d)all('input')[d.remove].checked=false;
   else if('band'in d)all('[data-field="2"]').forEach(v=>v.checked=v.parentNode.textContent===bands[d.band]&&!v.checked);
   else if(!('page'in d))return;
   offset=Number(d.page||0)*24;render();
   if('page'in d)find('.ready-tools').scrollIntoView();
  };
  document.querySelectorAll('form[role=search]').forEach(f=>f.addEventListener('submit',()=>{document.documentElement.classList.remove('ready-page');page.hidden=true}));
  render();
 });
})();
