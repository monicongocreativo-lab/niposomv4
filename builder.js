(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('page') !== 'builder') return;
  document.documentElement.classList.add('builder-route');
  document.title = 'PC Builder | Niposom';
  const page = document.createElement('section');
  page.className = 'pc-builder';
  document.querySelector('main').prepend(page);

  // Demonstration data: name, price, platform or power requirement.
  const groups = [
    ['Processador', [['Ryzen 5 5600',119,'AM4'],['Ryzen 5 7600',199,'AM5'],['Ryzen 7 7800X3D',379,'AM5'],['Core i5-12400F',139,'LGA1700'],['Core i7-14700F',359,'LGA1700']]],
    ['Motherboard', [['B550M · DDR4',99,'AM4'],['B650M · DDR5',159,'AM5'],['B650 Gaming Wi-Fi · DDR5',209,'AM5'],['B760M · DDR4',129,'LGA1700'],['Z790 · DDR5',245,'LGA1700']]],
    ['Placa gráfica', [['Radeon RX 7600 · 8 GB',269,550],['GeForce RTX 4070 · 12 GB',549,650],['GeForce RTX 4080 SUPER · 16 GB',1099,850],['GeForce GT 1030 · 2 GB',85,300],['GeForce RTX 4090 · 24 GB',1799,1000]]],
    ['Memória', [['16 GB DDR4',45,'DDR4'],['32 GB DDR4',79,'DDR4'],['32 GB DDR5',115,'DDR5'],['64 GB DDR5',215,'DDR5']]],
    ['Armazenamento', [['SSD NVMe · 1 TB',69],['SSD NVMe · 2 TB',125],['SSD NVMe · 4 TB',269]]],
    ['Fonte de alimentação', [['550 W Bronze',59,550],['750 W Gold',109,750],['850 W Gold',139,850],['1000 W Gold',189,1000]]],
    ['Caixa', [['Air Mesh · Preto',69],['Panorâmica · Preto',99],['Panorâmica · Branco',109]]],
    ['Refrigeração', [['Torre · 120 mm',35],['Torre dupla · 140 mm',59],['AIO · 240 mm',109]]]
  ];
  const euro = n => n.toLocaleString('pt-PT',{style:'currency',currency:'EUR',maximumFractionDigits:0,minimumFractionDigits:0});
  let config = Array(8).fill(null);
  const saved = params.get("build") || "";
  if (/^\d{8}$/.test(saved) && groups.every((g,i)=>g[1][saved[i]])) config = [...saved].map(Number);
  const parts = () => groups.map((g,i)=>g[1][config[i]]);
  const sum = () => parts().reduce((s,c)=>s+(c?.[1]||0),0);
  const paths = [
    'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
    'M4 3h16v18H4z M7 6h6v6H7z M16 6v7M7 16h10m-10 2h7',
    'M2 5h20v12H2z M5 17v2h11v-2 M11 11a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 11a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'M2 7h20v10H2z M6 10v3m4-3v3m4-3v3m4-3v3 M5 17v2m4-2v2m6-2v2m4-2v2',
    'M3 6h18v12H3z M6 9h5v6H6z M15 10h3m-3 4h3',
    'M13 2 4 14h7l-1 8 10-13h-8z',
    'M5 2h14v20H5z M8 6h8m-8 3h8m-4 9h.1',
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 12Q4 5 12 4v8Q19 4 20 12h-8Q20 19 12 20v-8Q5 20 4 12z'
  ];
  const icon=i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
  let step=0,filter={};
  const title='<div class="build-banner"><div><h1>PC Builder</h1><p>Configure o seu computador, componente a componente.</p></div></div>';
  const btn=(key,value,label,on=false)=>`<button type="button" data-${key}="${value}" class="${on?'chosen':''}">${label}</button>`;
  function conflict(c){
    const [cpu,board,gpu,ram,,psu]=c.map((j,i)=>groups[i][1][j]);
    return [cpu&&board&&cpu[2]!==board[2]?'O socket do processador e o da motherboard não coincidem.':'',
      board&&ram&&!board[0].includes(ram[2])?'Escolha memória '+board[0].slice(-4)+'.':'',
      gpu&&psu&&psu[2]<gpu[2]?'Fonte mínima para a gráfica: '+gpu[2]+' W.':''].filter(Boolean);
  }
  const brand=s=>s.startsWith('Core')?'Intel':'AMD';
  function options(){
    let rows=groups[step][1].map(([name,price,spec],j)=>{
      const test=config.slice();test[step]=j;
      const issues=conflict(test);test[step]=null;
      return {j,name,price,spec,bad:issues.filter(x=>!conflict(test).includes(x)).join(' ')};
    }).filter(r=>(!filter.brand||brand(r.name)===filter.brand)&&(!filter.platform||r.spec===filter.platform)&&r.name.toLowerCase().includes((filter.q||'').toLowerCase()));
    rows.sort((a,b)=>filter.sort==='asc'?a.price-b.price:filter.sort==='desc'?b.price-a.price:!!a.bad-!!b.bad);
    page.querySelector('.build-results').innerHTML='<p>'+rows.length+' componentes disponíveis</p>'+rows.map(r=>btn('part',r.j,`${icon(step)}<span><strong>${r.name}</strong><small>${r.bad||[r.spec&&[2,5].includes(step)?r.spec+' W':r.spec,config[step]===r.j?'Selecionado':'Selecionar'].filter(Boolean).join(' · ')}</small></span><b>${euro(r.price)}</b>`,config[step]===r.j)).join('')+(!rows.length?'Sem resultados. Altere os filtros.':'');
  }
  function editor(){

    const items=parts(),count=items.filter(Boolean).length,issues=conflict(config);
    const url=new URL(location.href);
    if(count===8)url.searchParams.set('build',config.join(''));else url.searchParams.delete('build');
    history.replaceState(null,'',url);
    const filters=(k,label,values)=>'<div class="filters">'+label+['',...values].map(v=>btn(k,v,v||'Todos',(filter[k]||'')===v)).join('')+'</div>';
    page.innerHTML=title+`<div class="build-layout"><div><div class="build-tabs">${groups.map(([name],i)=>btn('step',i,icon(i)+name+(items[i]?' ✓':''),step===i)).join('')}</div>
    <div class="step-head"><div><h2>${groups[step][0]}</h2>Passo ${step+1} de 8</div>${step?btn('step',step-1,'‹'):''}${step<7?btn('step',step+1,'›'):''}</div>
    ${step===0?filters('brand','Marca',['Intel','AMD'])+filters('platform','Plataforma',['AM5','AM4','LGA1700']):''}
    <div class="build-search"><input type="search" aria-label="Pesquisar componente" placeholder="Pesquisar componente…"><select aria-label="Ordenar"><option value="">Compatibilidade</option><option value="asc">Preço crescente</option><option value="desc">Preço decrescente</option></select></div>
    <div class="build-results"></div></div>
    <aside><h2>A sua configuração (${count})</h2><p>${(!count?'Comece por escolher um processador.':'')}</p>
    ${items.map((r,i)=>r?btn('step',i,'<span>'+r[0]+'</span><b>'+euro(r[1])+'</b>'):'').join('')}
    <div class="build-total">Total estimado <b>${euro(sum())}</b></div>
    <p role="status">${issues.join(' ')||(count===8?'✓ Socket, memória e potência verificados.':'Selecione os oito componentes.')}</p>
    <button class="save-build" data-save>Descarregar configuração ↓</button><button data-copy>Copiar ligação</button><output></output>
    <small>Simulação com preços ilustrativos. Confirme as dimensões antes da compra.</small>
    <button data-reset>Recomeçar</button></aside></div>`;
    page.querySelectorAll('[data-save],[data-copy]').forEach(b=>b.disabled=count!==8||issues.length>0);
    const search=page.querySelector('input'),order=page.querySelector('select');
    search.value=filter.q||'';order.value=filter.sort||'';
    search.oninput=()=>{filter.q=search.value;options()};
    order.onchange=()=>{filter.sort=order.value;options()};
    options();
  }
  page.onclick=async e=>{
    const button=e.target.closest('button');if(!button)return;
    const d=button.dataset;
    if('reset'in d){filter={};step=0;config.fill(null);editor()}
    else if('step'in d){step=+d.step;filter={};editor()}
    else if('part'in d){config[step]=+d.part;const next=config.indexOf(null);if(next>=0)step=next;filter={};editor()}
    else if('brand'in d||'platform'in d){Object.assign(filter,d);editor();return}
    else if('copy'in d){try{await navigator.clipboard.writeText(location.href);page.querySelector('output').textContent='Ligação copiada.'}catch{page.querySelector('output').textContent=location.href}return}
    else if('save'in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['Niposom · PC Builder',...parts().map(([n,p],i)=>groups[i][0]+': '+n+' — '+euro(p)),'Total estimado: '+euro(sum()),'Preços ilustrativos',location.href].join('\n')],{type:'text/plain;charset=utf-8'}));a.download='Niposom-PC.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return}
    const target=page.querySelector('.build-layout');
    if(target)target.scrollIntoView({block:'start'});
  };
  document.querySelectorAll('form[role="search"]:not([data-products-search])').forEach(f=>f.addEventListener('submit',()=>{document.documentElement.classList.remove('builder-route');page.hidden=true}));
  editor();
})();
