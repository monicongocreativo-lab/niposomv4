(()=>{const mode='d';
 const d=document;
 if(!d?.querySelector('.family-navigation')||d.querySelector('#npdemo'))return;
 const prev=d.querySelector('[data-corporate-nav]');
 const sections=[...d.querySelectorAll('[data-category-nav]>.category-inner>[data-mega-item]')];
 const icons=[...d.querySelectorAll('[data-explore-index]')].map(e=>e.querySelector('svg')?.outerHTML||'');
 const names=['Hardware','Computadores','Servidores','Periféricos','Redes','Electrónica','Equip. de teste','Soldadura'];
 const data=sections.map(el=>[...new Set([...el.querySelectorAll('.mega-grid h2')].map(e=>e.textContent.trim()))]);
 const company=d.querySelector('.mobile-company-links a:nth-child(2)');
 if(company)d.querySelector('.header-utility').append(company.cloneNode(true));
 const nav=d.createElement('nav');nav.id='npdemo';nav.setAttribute('aria-label','Produtos');prev.hidden=true;prev.style.setProperty('display','none','important');prev.after(nav);
 let active='',group=0;
 const toggle=(id,title,cls='')=>'<button class="'+cls+'" data-open="'+id+'" aria-controls="choices" aria-expanded="false">'+title+'</button>';
 const anchor=(url,title,cls='')=>'<a class="'+cls+'" href="'+url+'">'+title+'</a>';
 const builder=anchor('./index.html?page=builder','PC Builder <span>↗</span>','gaming');
 const brands=anchor('./index.html?page=marcas','Marcas');
 const family=name=>window.familyCatalogUrl(name);
 function show(){
  const panel=nav.querySelector('#choices');
  nav.querySelectorAll('[data-open]').forEach(e=>e.setAttribute('aria-expanded',e.dataset.open===active));
  panel.hidden=!active;
  if(!active)return;
  const rail=active==='all'||active==='more';
  const list=data[group].map(name=>anchor(family(name),name)).join('');
  const photo=['hardware','office','servers','gaming','ai','hardware','workstation','hardware'][group];
  const side=names.map((name,i)=>i<data.length&&(active!=='more'||i>=6)?'<button data-group="'+i+'" aria-pressed="'+(i===group)+'">'+icons[i]+name+'<span>›</span></button>':'').join('');
  const extras='<div class="more-links">'+anchor('./index.html?page=media','Media')+
    anchor('./index.html#destaques','Promoções')+anchor('./index.html#home-news','Novidades')+'</div>';
  const feature=anchor(family(data[group][0]),'<img alt="" src="./assets/business-'+photo+'.webp"><strong>'+data[group][0]+'　→</strong>','feature');
  if(mode==='d'&&!rail){
   const groups=group===0?[['Componentes',8,9,10,5,6],['Armazenamento',3,11,2],['Caixas e energia',0,1,4],['Imagem',7]]:Array.from({length:Math.min(4,Math.ceil(data[group].length/5))},(_,j)=>{
    const size=Math.ceil(data[group].length/4);
    return [j?'':names[group],...data[group].map((_,k)=>k).filter(k=>Math.floor(k/Math.max(5,size))===j)]
   });
   panel.innerHTML='<div class="inside">'+groups.map(([title,...ids])=>'<section><strong>'+title+'</strong>'+ids.map(k=>anchor(family(data[group][k]),data[group][k])).join('')+'</section>').join('')+(group===0?anchor(family('Motherboards'),'<img src="./assets/product-40170.jpg" alt="">Motherboards ASUS →','pick'):'')+'<button data-close aria-label="Fechar">×</button></div>';
   return;
  }
  panel.innerHTML='<div class="inside '+(rail?'rail':'')+'">'+(rail?'<div class="areas">'+side+extras+'</div>':'')+'<section><div class="line"><strong>'+names[group]+'</strong><button data-close aria-label="Fechar">×</button></div><div class="families">'+list+'</div></section>'+(mode==='b'?'':feature)+'</div>';
 }
 function render(){
  nav.className=mode;
  const top=names.slice(0,mode==='a'?4:6).map((name,i)=>toggle(String(i),(mode==='b'?icons[i]:'')+name,'dept')).join('');
  let items;
  if(mode==='d')items=top+toggle('more','Mais','dept')+brands+anchor('./index.html?page=prebuilt','PCs Pré-configurados')+builder;
  nav.innerHTML='<div class="bar">'+items+'</div><div id="choices" hidden></div>';
  active='';group=0;show();
 }
 let timer;
 const cancel=()=>clearTimeout(timer);
 function openGroup(id){
  active=id;group=id==='more'?6:Number(id);show();
 }
 function close(focus=false){
  cancel();
  if(focus)nav.querySelector('[aria-expanded=true]')?.focus();
  active='';show();
 }
 nav.onclick=e=>{
  cancel();if(e.target.closest('a')){close();return;}const btn=e.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-close'))return close(true);
  if(btn.hasAttribute('data-group')){group=+btn.dataset.group;show();nav.querySelector('[aria-pressed=true]').focus({preventScroll:true});return}
  const id=btn.dataset.open;
  if(active===id)return close();
  openGroup(id);
 };
 const mouse=e=>e.pointerType==='mouse'&&matchMedia('(any-hover:hover)').matches;
 nav.addEventListener('pointerenter',cancel);
 nav.addEventListener('pointerleave',e=>{
  cancel();
  if(mouse(e)&&active&&!nav.querySelector('#choices').contains(d.activeElement))timer=setTimeout(close,300);
 });
 d.addEventListener('click',e=>{if(!e.composedPath().includes(nav))close()});
 d.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)});
render();
 nav.querySelector('#choices').addEventListener('pointerenter',cancel);
 nav.querySelectorAll('.bar>*').forEach(item=>{
  item.addEventListener('pointerenter',e=>{
   if(!mouse(e))return;
   cancel();
   const id=item.dataset.open;
   if(id!==active)timer=setTimeout(()=>id?openGroup(id):close(),active?200:140);
  });
  item.addEventListener('pointerleave',cancel);
 });
 nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))close()});
})();