(() => {
 const header=document.querySelector('.site-header');
 const nav=document.querySelector('[data-corporate-nav]');
 const row=nav.querySelector('.category-inner');
 const explorer=row.querySelector('.explore-trigger');
 const company=document.querySelector('.mobile-company-links');
 const findLink=text=>[...company.querySelectorAll('a')].find(a=>a.textContent.trim()===text)?.getAttribute('href');
 const utility=[['Bolsa de Emprego',findLink('Bolsa de Emprego')],['Novos Clientes','./index.html#tornar-se-parceiro'],['Contactos',findLink('Contacte-nos')],['Media','./index.html?page=media'],['Notícias','./index.html?page=noticias']];
 const top=document.createElement('nav');top.className='header-utility';top.setAttribute('aria-label','Informação Niposom');
 const makeLink=(label,url)=>{const a=document.createElement('a');a.textContent=label;a.href=url||'./index.html';return a;};
 utility.forEach(([label,url])=>top.append(makeLink(label,url)));
 header.prepend(top);
 document.querySelector('#mobile-company-title').textContent='A Empresa';
 utility.forEach(([label,url])=>{const exists=[...company.querySelectorAll('a')].some(a=>a.getAttribute('href')===url);if(!exists)company.append(makeLink(label,url));});
 const previous=[...row.children].filter(e=>e!==explorer);previous.forEach(e=>e.remove());
 nav.classList.add('family-navigation');
 const panel=document.createElement('div');panel.className='family-pill-panel';panel.id='family-pill-panel';panel.hidden=true;nav.append(panel);
 let active=null;
 function close(){panel.hidden=true;active?.setAttribute('aria-expanded','false');active=null;}
 function dropdown(label,links){
  const button=document.createElement('button');button.type='button';button.className='family-nav-button';button.textContent=label;button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',panel.id);row.append(button);
  button.addEventListener('click',()=>{if(active===button){close();return;}close();if(explorer.getAttribute('aria-expanded')==='true')explorer.click();active=button;button.setAttribute('aria-expanded','true');panel.setAttribute('aria-label',label);panel.replaceChildren(...links.map(([name,url])=>makeLink(name,url)));panel.hidden=false;});
 }
 const items=[...document.querySelectorAll('[data-category-nav]>.category-inner>[data-mega-item]')];
 const labels=['Hardware','Computadores','Servidores','Periféricos','Redes','Electrónica'];
 items.slice(0,6).forEach((item,index)=>{const names=[...new Set([...item.querySelectorAll('.mega-grid h2')].map(h=>h.textContent.trim()))];dropdown(labels[index],names.map(name=>[name,familyCatalogUrl(name)]));});
 dropdown('Marcas',[['Todas as marcas','./index.html?page=marcas'],...['ASUS','MSI','Kingston','Intel','AMD','TP-Link'].map(name=>[name,'./index.html?catalog=all&brand='+encodeURIComponent(name)+(new URLSearchParams(location.search).get('client')==='1'?'&client=1':'')])]);
 row.append(makeLink('PCs Pré-configurados','./index.html?page=prebuilt'),makeLink('PC Builder','./index.html?page=builder'));
 document.querySelector("[data-mobile-category-menu]").append(makeLink('PCs Pré-configurados','./index.html?page=prebuilt'),makeLink("PC Builder","./index.html?page=builder"));
 dropdown('A Empresa',[...company.querySelectorAll('a')].map(a=>[a.textContent.trim(),a.href]));
 explorer.addEventListener('click',close);
 document.addEventListener('click',e=>{if(!nav.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const button=active;close();button.focus();}});
 matchMedia('(max-width:1040px)').addEventListener('change',close);
 // Use the rendered header height for anchors and menus on every viewport.
 new ResizeObserver(()=>document.documentElement.style.setProperty('--navigation-height',header.offsetHeight+'px')).observe(header);
 if(new URLSearchParams(location.search).get('page')==='noticias'){
  document.documentElement.classList.add('news-page-route');document.title='Notícias | Niposom';
  const page=document.createElement('section');page.className='news-page';page.innerHTML='<a href="./index.html">Início</a><h1>Notícias</h1><p>Ainda não existem notícias publicadas nesta maqueta.</p><a href="./index.html?page=media">Explorar Media →</a>';document.querySelector('main').prepend(page);
 }
})();
