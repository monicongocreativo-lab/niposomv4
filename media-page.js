(() => {
  document.querySelectorAll('a').forEach(a => {
    if (/^Catálogos(?: PDF)?$/i.test(a.textContent.trim())) {
      a.textContent = 'Media'; a.href = './index.html?page=media'; a.removeAttribute('target');
    }
  });
  if (new URLSearchParams(location.search).get('page') !== 'media') return;
  document.documentElement.classList.add('media-page-route');
  document.title = 'Media | Niposom';
  const publications = [
    ['Artemis Book4','Portáteis · Ntech','catalogo_artemis_book4','artemis_book4.png'],
    ['Back to School 2026','Seleção de produtos','catalogo-bst2026-s-precos','catalogo-bst2026-s-preos.png'],
    ['Caixas Mesh & Crystal','Hardware · Ntech','catalogo-caixas-ntech','cx_ntech.png'],
    ['RAID System BLR2H8TB','Armazenamento · Blueray','blr2h8tb-raid-system','raid-system.png'],
    ['Gama de Coolers','Refrigeração · Ntech','cooler-ntech','capa-cooler.png'],
    ['Stylewriters','Teclados · MKPLUS','catalogo-teclados-stylewriters','mkt---catalogo-teclados-stylewriters.png'],
    ['Teclados & Ratos','Periféricos · MKPLUS','teclados-mkplus','teclados_17.png','niposom'],
    ['All-in-One Tesla Series','Computadores · Ntech','catalogo-aios-2026','Catálogo--AIOS.png'],
    ['Smart UPS','Energia · Eurotech','smart-ups-eurotech','capa_ups.png'],
    ['Fontes de alimentação','Hardware · Ntech','catalogo-psu','catalogo-psuntech.png'],
    ['Mini PCs Minix','Computadores · Minix','niposom-catalogo_minix_minipcs','capa.png'],
    ['NUC Mini PC','Computadores · Ntech','catalogo-nuc-ntech','catalogo-nuc.png']
  ].map(([title,description,slug,cover,account='mkt'],i) => ({id:'catalog-'+i,type:'Catálogos',title,description,format:'Publicação digital',cover:'https://www.niposom.pt/images/stories/catalogos/'+encodeURIComponent(cover),url:`https://view.publitas.com/${account}/${slug}/`,kind:'publication'}));
  // Add approved manuals or PDF files here with kind:'pdf' and their file URL.
  const resources = [...publications,
    {type:'Manuais',title:'Guia do PC Gaming Builder',description:'Configuração e partilha',format:'Guia',cover:'./assets/business-gaming.webp',kind:'guide'},
    {type:'Outros',title:'Ficha de configuração',description:'Modelo para planear um PC',format:'TXT',cover:'./assets/hero-components.webp',kind:'sheet'},
    {id:'image-h610',type:'Imagens',title:'ASUS PRIME H610M-R',description:'Imagem de produto · Motherboard',format:'JPG',cover:'./assets/product-40170.jpg',url:'./assets/product-40170.jpg',kind:'image'},
    {id:'image-asus',type:'Imagens',title:'ASUS',description:'Logótipo da marca',format:'JPG',cover:'./assets/brand-logos/asus.jpg',url:'./assets/brand-logos/asus.jpg',kind:'image'},
    {id:'image-kingston',type:'Imagens',title:'Kingston',description:'Logótipo da marca',format:'JPG',cover:'./assets/brand-logos/kingston.jpg',url:'./assets/brand-logos/kingston.jpg',kind:'image'}
  ];
  const page=document.createElement('section'); page.className='media-page';
  page.innerHTML=`<div class="media-shell"><nav class="media-breadcrumb" aria-label="Localização"><a href="./index.html">Início</a><span>/</span>Media</nav>
    <div class="show-title"><h1>Media</h1><input type="search" placeholder="Pesquisar título ou marca…" aria-label="Pesquisar na biblioteca"></div>
    <section class="media-reader" hidden aria-labelledby="media-reader-title"><header><div><small data-reader-type></small><h2 id="media-reader-title" tabindex="-1"></h2></div><div class="media-reader-actions"><button type="button" data-expand aria-pressed="false">Expandir</button><button type="button" data-close>Fechar <span aria-hidden="true">×</span></button></div></header><div class="media-reader-content"></div><p class="media-reader-note" role="status"></p></section>
    <section class="media-library" aria-labelledby="media-library-title"><h2 class="sr-only" id="media-library-title">Biblioteca</h2><nav class="media-tabs" aria-label="Tipo de conteúdo"></nav><div class="media-results" role="status"></div><div class="media-grid"></div><div class="media-empty" hidden><h3></h3><p></p><button type="button">Ver catálogos</button></div></section></div>`;
  document.querySelector('main').prepend(page);
  const reader=page.querySelector('.media-reader'),content=page.querySelector('.media-reader-content'), note=page.querySelector('.media-reader-note');
  let returnFocus=null, activeType='Catálogos', query='';
  function closeReader(focus=true){reader.hidden=true;reader.classList.remove('is-expanded');document.body.classList.remove('media-reader-expanded');content.replaceChildren();page.querySelector('[data-expand]').setAttribute('aria-pressed','false');page.querySelector('[data-expand]').textContent='Expandir';if(focus&&returnFocus?.isConnected)returnFocus.focus();}
  function openResource(item,origin){
    closeReader(false);returnFocus=origin;reader.hidden=false;
    page.querySelector('#media-reader-title').textContent=item.title;
    page.querySelector('[data-reader-type]').textContent=item.type+' / '+item.format;
    note.textContent=item.kind==='publication'?'Use as setas do leitor para folhear e o zoom para ver os detalhes.':'Pré-visualização do ficheiro.';
    if(item.kind==='guide'){
      content.innerHTML=`<article><h3>Escolha o perfil de jogo</h3><p>Comece pela resolução do monitor. Escolha Full HD, Quad HD ou Ultra HD para carregar uma configuração inicial.</p>
      <h3>Personalize os componentes</h3><p>Abra cada linha para ver as alternativas e a diferença de preço. Ao trocar de processador, confirme o socket da motherboard e o tipo de memória. Verifique a potência da fonte indicada para a gráfica.</p>
      <h3>Guarde a seleção</h3><p>Resolva os avisos antes de descarregar a lista. Para continuar noutro dispositivo, copie a ligação. Os preços são ilustrativos.</p><a href="./index.html?page=builder">Abrir PC Gaming Builder →</a></article>`;
    }else if(item.kind==='sheet'){
      const text='Ficha de configuração · Niposom\n\nOrçamento:\nResolução:\nProcessador:\nMotherboard:\nPlaca gráfica:\nMemória:\nSSD:\nFonte:\nCaixa:\nRefrigeração:\nNotas:';
      content.innerHTML='<article><pre></pre><a download="Ficha-PC.txt">Descarregar ficha ↓</a></article>';
      content.querySelector('pre').textContent=text;
      content.querySelector('a').href='data:text/plain;charset=utf-8,'+encodeURIComponent(text);
    }else if(item.kind==='image'){const img=document.createElement('img');img.src=item.url;img.alt=item.title;content.append(img);}
    else {const frame=document.createElement('iframe');frame.title='Leitor — '+item.title;frame.src=item.url;frame.allow='fullscreen';frame.setAttribute('allowfullscreen','');frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');content.append(frame);}
    reader.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    page.querySelector('#media-reader-title').focus({preventScroll:true});
  }
  
  page.querySelector('[data-close]').addEventListener('click',()=>closeReader());
  page.querySelector('[data-expand]').addEventListener('click',e=>{const expanded=reader.classList.toggle('is-expanded');document.body.classList.toggle('media-reader-expanded',expanded);e.currentTarget.setAttribute('aria-pressed',String(expanded));e.currentTarget.textContent=expanded?'Reduzir':'Expandir';});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!reader.hidden)closeReader();});
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  ['Catálogos','Imagens','Manuais','Outros','Todos'].forEach(type=>{const b=document.createElement('button');b.type='button';b.textContent=type;const count=document.createElement('span');count.textContent=type==='Todos'?resources.length:resources.filter(r=>r.type===type).length;b.append(count);b.dataset.type=type;b.addEventListener('click',()=>{closeReader(false);activeType=type;query=page.querySelector('input').value='';render();});page.querySelector('.media-tabs').append(b);});
  function render(){
    page.querySelectorAll('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===activeType)));
    const matches=resources.filter(r=>(activeType==='Todos'||r.type===activeType)&&norm(r.title+' '+r.description).includes(norm(query)));
    page.querySelector('.media-results').textContent=matches.length+' '+(matches.length===1?'recurso':'recursos');
    const grid=page.querySelector('.media-grid');grid.replaceChildren();
    matches.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='media-card';b.setAttribute('aria-label','Abrir '+item.title);const visual=document.createElement('div');visual.className='media-card-cover '+(item.kind==='image'?'is-image':'');const img=document.createElement('img');img.src=item.cover;img.alt='';img.loading='lazy';img.addEventListener('error',()=>{img.hidden=true;visual.textContent=item.title;});visual.append(img);const body=document.createElement('div');body.className='media-card-body';const tag=document.createElement('small');tag.textContent=item.type+' / '+item.format;const title=document.createElement('h3');title.textContent=item.title;const desc=document.createElement('p');desc.textContent=item.description;const action=document.createElement('span');action.textContent=item.kind==='image'?'Ver imagem →':item.kind==='publication'?'Folhear catálogo →':'Consultar →';body.append(tag,title,desc,action);b.append(visual,body);b.addEventListener('click',()=>openResource(item,b));grid.append(b);});
    const empty=page.querySelector('.media-empty');empty.hidden=!!matches.length;
    empty.querySelector('h3').textContent=query?'Nenhum resultado encontrado.':'Ainda não há '+activeType.toLowerCase()+' disponíveis.';
    empty.querySelector('p').textContent=query?'Experimente outro título ou marca.':'Os novos ficheiros serão reunidos nesta secção.';
  }
  page.querySelector('input').addEventListener('input',e=>{closeReader(false);query=e.target.value.trim();render();});
  page.querySelector('.media-empty button').addEventListener('click',()=>{activeType='Catálogos';query='';page.querySelector('input').value='';render();});
  document.querySelectorAll('form[role="search"]:not([data-products-search])').forEach(f=>f.addEventListener('submit',()=>{closeReader(false);document.documentElement.classList.remove('media-page-route');page.hidden=true;}));
  render();
})();
