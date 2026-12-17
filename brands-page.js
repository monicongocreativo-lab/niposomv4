(() => {
 const params=new URLSearchParams(location.search);
 const urlFor=name=>'./index.html?catalog=all&brand='+encodeURIComponent(name)+(params.get('client')==='1'?'&client=1':'');
 // Make the existing brand navigation lead to the directory and filtered catalogue.
 const navItem=document.querySelector('[data-corporate-nav] [data-mega-item]');
 if(navItem){const a=document.createElement('a');a.href='./index.html?page=marcas';a.textContent='Marcas';navItem.replaceWith(a);}
 document.querySelectorAll('a[href*="manufacturer_id="]').forEach(a=>{const name=a.textContent.trim()||a.querySelector('img')?.alt;if(name)a.href=urlFor(name);});
 document.querySelectorAll('.mobile-category').forEach(group=>{if(group.querySelector('summary')?.textContent.trim()==='Marcas'){const link=document.createElement('a');link.href='./index.html?page=marcas';link.textContent='Ver todas as marcas';group.querySelector('summary').after(link);}});
 if(params.get('page')!=='marcas')return;
 document.documentElement.classList.add('brands-page-route');document.title='Marcas | Niposom';
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
 const brands=[...new Map([...(window.NIPOSOM_BRANDS||[]),...(window.NIPOSOM_PRODUCTS||[]).map(p=>({name:p.brand}))].map(b=>[b.name.trim().toUpperCase(),b])).values()].sort((a,b)=>a.name.localeCompare(b.name,'pt',{numeric:true}));
 const logoNames=['adata','aerocool','amd','aoc','asrock','asus','asustor','blueray','chieftec','crucial','ecs','fsp','gigabyte','gskill','hannspree','hp','inno3d','intel','kfa2','kingston','lexar','marsgaming','microsoft','minix','mkplus','msi','ntech','nzxt','pny','shuttle','toshiba','tplink'];
 const logos=new Map(logoNames.map(n=>[n,'./assets/brand-logos/'+n+(n==='msi'?'.png':'.jpg')]));
 const logoFor=n=>logos.get(n.toLowerCase().replace(/[^a-z0-9]/g,''));
 const page=document.createElement('section');page.className='brands-page';document.querySelector('main').prepend(page);
 page.innerHTML=`<div class="brands-shell">
   <nav class="brands-breadcrumb"><a href="./index.html">Início</a><span>/</span>Marcas</nav>
   <div class="show-title"><h1>Marcas</h1><input type="search" id="brand-search" aria-label="Pesquisar marca" placeholder="Pesquisar marca…"></div>
   <nav class="brands-alphabet" aria-label="Filtrar marcas por letra"></nav>
   <div class="brands-count" role="status"></div>
   <div class="brands-cards"></div>
   <div class="brands-empty" hidden><h3>Não encontrámos essa marca.</h3><button type="button">Ver todas as marcas</button></div>
   <button class="brands-more" type="button">Mostrar mais marcas</button></div>`;
 let letter='Todas',query='',limit=48;
 function card({name}){
   const a=document.createElement('a');
   a.href=urlFor(name);a.title=name;a.setAttribute('aria-label','Ver catálogo '+name);
   const logo=logoFor(name);
   if(logo){
     const img=new Image();img.loading='lazy';img.alt=name;
     img.onerror=()=>a.textContent=name;img.src=logo;a.append(img);
   }else a.textContent=name;
   return a;
 }
 const initial=b=>/^[0-9]/.test(b.name)?'0–9':normalize(b.name)[0];
 const letters=['Todas','0–9',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
 letters.forEach(l=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.disabled=l!=='Todas'&&!brands.some(x=>initial(x)===l);b.addEventListener('click',()=>{letter=l;query=search.value='';limit=48;render();});page.querySelector('.brands-alphabet').append(b);});
 function render(){const result=brands.filter(b=>(letter==='Todas'||initial(b)===letter)&&normalize(b.name).includes(normalize(query)));page.querySelectorAll('.brands-alphabet button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===letter)));page.querySelector('.brands-count').textContent=`${result.length} ${result.length===1?'marca':'marcas'}`;page.querySelector('.brands-cards').replaceChildren(...result.slice(0,limit).map(b=>card(b)));page.querySelector('.brands-empty').hidden=!!result.length;page.querySelector('.brands-more').hidden=result.length<=limit;page.querySelector('.brands-more').textContent=`Mostrar mais marcas (${Math.min(limit,result.length)} de ${result.length})`;}
 const search=page.querySelector('#brand-search');search.addEventListener('input',()=>{query=search.value.trim();letter='Todas';limit=48;render();});
 function reset(){search.value='';query='';letter='Todas';limit=48;render();search.focus();}
 page.querySelector('.brands-empty button').addEventListener('click',reset);page.querySelector('.brands-more').addEventListener('click',()=>{limit+=48;render();});render();
 document.querySelectorAll('form[role="search"]:not([data-products-search])').forEach(f=>f.addEventListener('submit',()=>{document.documentElement.classList.remove('brands-page-route');page.hidden=true;}));
})();
