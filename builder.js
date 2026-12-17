(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('page') !== 'builder') return;
  document.documentElement.classList.add('builder-route');
  document.title = 'PC Gaming Builder | Niposom';
  const page = document.createElement('section');
  page.className = 'pc-builder';
  document.querySelector('main').prepend(page);

  // Demonstration data: name, price, platform or power requirement.
  const groups = [
    ['Processador', [['Ryzen 5 5600',119,'AM4'],['Ryzen 5 7600',199,'AM5'],['Ryzen 7 7800X3D',379,'AM5'],['Core i5-12400F',139,'LGA1700']]],
    ['Motherboard', [['B550M · DDR4',99,'AM4'],['B650M · DDR5',159,'AM5'],['B650 Gaming Wi-Fi · DDR5',209,'AM5'],['B760M · DDR4',129,'LGA1700']]],
    ['Placa gráfica', [['Radeon RX 7600 · 8 GB',269,550],['GeForce RTX 4070 · 12 GB',549,650],['GeForce RTX 4080 SUPER · 16 GB',1099,850]]],
    ['Memória', [['16 GB DDR4',45,'DDR4'],['32 GB DDR4',79,'DDR4'],['32 GB DDR5',115,'DDR5'],['64 GB DDR5',215,'DDR5']]],
    ['Armazenamento', [['SSD NVMe · 1 TB',69],['SSD NVMe · 2 TB',125],['SSD NVMe · 4 TB',269]]],
    ['Fonte de alimentação', [['550 W Bronze',59,550],['750 W Gold',109,750],['850 W Gold',139,850],['1000 W Gold',189,1000]]],
    ['Caixa', [['Air Mesh · Preto',69],['Panorâmica · Preto',99],['Panorâmica · Branco',109]]],
    ['Refrigeração', [['Torre · 120 mm',35],['Torre dupla · 140 mm',59],['AIO · 240 mm',109]]]
  ];
  const presets = [
    ['Full HD','1080p',[0,0,0,0,0,0,0,0]],
    ['Quad HD','1440p',[1,1,1,2,1,1,1,1]],
    ['Ultra HD','4K',[2,2,2,3,2,2,2,2]]
  ];
  const euro = n => n.toLocaleString('pt-PT',{style:'currency',currency:'EUR',maximumFractionDigits:0,minimumFractionDigits:0});
  let config = [...presets[1][2]];
  const saved = params.get('build') || '';
  if (/^\d{8}$/.test(saved) && groups.every((g,i)=>g[1][saved[i]])) config = [...saved].map(Number);
  const parts = () => groups.map((g,i)=>g[1][config[i]]);
  const sum = () => parts().reduce((s,c)=>s+c[1],0);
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
  page.innerHTML = `<div class="pc-shell"><div class="pc-heading"><div><a href="./index.html">Início</a> / Gaming<h1>PC Gaming Builder</h1></div>
    <div class="pc-presets" aria-label="Perfis de jogo">${presets.map(([name,res],i)=>`<button data-profile="${i}">${name} <b>${res}</b></button>`).join('')}</div></div>
    <button class="pc-mini" data-summary><span>Total estimado</span><strong></strong><span>Resumo ↓</span></button><div class="pc-layout"><div class="pc-parts"><div class="pc-section"><h2>Componentes</h2><button data-reset>Repor perfil</button></div>
    ${groups.map(([label,options],i)=>`<details><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg><span><small>${label}</small><strong></strong></span><b></b></summary>
    <div class="pc-options">${options.map(([name],j)=>`<button data-group="${i}" data-item="${j}">${name}<span></span></button>`).join('')}</div></details>`).join('')}</div>
    <aside class="pc-panel" tabindex="-1"><div class="pc-photo"><span></span></div><div class="pc-estimate"><small>Total estimado</small><strong></strong></div>
    <div class="pc-status" role="status"></div>
    <button class="pc-save" data-download>Descarregar configuração ↓</button><button data-share>Copiar ligação</button>
    <output></output><p>Simulação com preços ilustrativos. Verificamos o socket, o tipo de memória e a potência da fonte para a gráfica. Confirme as dimensões antes da compra.</p></aside></div></div>`;
  const find = s=>page.querySelector(s);
  let profile = 1;
  function refresh(){
    const selected = parts();
    const active = presets.findIndex(p=>p[2].join('')===config.join(''));
    if(active>=0) profile=active;
    page.querySelectorAll('[data-profile]').forEach((b,i)=>b.setAttribute('aria-pressed',active===i));
    find('.pc-photo span').textContent=active<0?'Personalizado':presets[active][0]+' · '+presets[active][1];
    page.querySelectorAll('details').forEach((el,i)=>{
      const [name,price]=selected[i];
      el.querySelector('strong').textContent=name;
      el.querySelector('summary b').textContent=euro(price);
      el.querySelectorAll('button').forEach((button,j)=>{
        const diff=groups[i][1][j][1]-price;
        button.setAttribute('aria-pressed',config[i]===j);
        button.querySelector('span').textContent=config[i]===j?'✓':(diff>0?'+':'')+euro(diff);
      });
    });
    const issues=[];
    if(selected[0][2]!==selected[1][2])issues.push('Escolha uma motherboard '+selected[0][2]+' para este processador.');
    if(!selected[1][0].includes(selected[3][2]))issues.push('Esta motherboard requer memória '+selected[1][0].slice(-4)+'.');
    if(selected[5][2]<selected[2][2])issues.push('Selecione uma fonte de pelo menos '+selected[2][2]+' W para esta gráfica.');
    find('.pc-status').classList.toggle('pc-warning',!!issues.length);
    find('.pc-status').textContent=issues.join(' ')||'✓  Socket, memória e potência verificados';
    find('.pc-estimate strong').textContent=euro(sum());
    find('.pc-mini strong').textContent=euro(sum());
    find('.pc-mini span:last-child').textContent=issues.length?'Ver avisos ↓':'Resumo ↓';
    find('.pc-mini').classList.toggle('has-warning',!!issues.length);
    find('output').textContent='';
    find('[data-download]').disabled=!!issues.length;
    const url=new URL(location.href);
    url.searchParams.set('build',config.join(''));
    history.replaceState(null,'',url);
  }
  page.addEventListener('click',async e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const data=button.dataset;
    if('summary' in data){
      find('.pc-panel').focus({preventScroll:true});
      find('.pc-panel').scrollIntoView({block:'start'});
      return;
    }
    if('share' in data){
      try{await navigator.clipboard.writeText(location.href);find('output').textContent='Ligação copiada.'}
      catch{find('output').textContent=location.href}
      return;
    }
    if('download' in data){
      const lines=['Niposom · PC Gaming Builder',...parts().map(([name,price],i)=>groups[i][0]+': '+name+' — '+euro(price)),'Total estimado: '+euro(sum()),find('.pc-panel p').textContent,location.href];
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
      a.download='Niposom-PC.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
    }
    if('group' in data)config[+data.group]=+data.item;
    else config=[...presets[+(data.profile??profile)][2]];
    refresh();
  });
  document.querySelectorAll('form[role="search"]:not([data-products-search])').forEach(f=>f.addEventListener('submit',()=>{document.documentElement.classList.remove('builder-route');page.hidden=true}));
  refresh();
})();
