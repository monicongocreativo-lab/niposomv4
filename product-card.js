// Shared layout for the catalogue and both home feeds.
function createNiposomCard(p, {feed='', list=false, client=false, selected=false, short=false, fresh=false, favorite=false}={}) {
  const card=document.createElement('article');
  card.className='np-card '+(list?'np-row':feed?'np-feature':'np-tile');
  card.dataset.sku=p.sku;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url=esc(productPageUrl(p));
  const title=short&&p.short?p.short:p.title;
  const desc=!short&&p.description!==title?p.description:'';
  const label=p.stockLabel||'';
  const qty=Number.isFinite(p.stock)?p.stock:Number(label.match(/Últimas?\s+(\d+)/i)?.[1]);
  const status=Number.isFinite(qty)?(qty<=0?'out':qty<=3?'low':'in'):
    /sem stock|esgotado/i.test(label)?'out':/última/i.test(label)?'low':/em stock/i.test(label)?'in':'unknown';
  const stock={in:'Em stock',low:qty>1?'Últimas '+qty:'Última',out:'Sem stock',unknown:'A confirmar'}[status];
  const restock=feed==='arrivals'||(!feed&&p.isRestocked);
  const badge=restock?'REPOSTO':feed==='news'||fresh?'✦ NOVO':'';
  const codes=[['Ref.',productInternalRef(p)],['SKU',p.sku],['Modelo',productModel(p)],['EAN',p.ean]];
  card.innerHTML=`
    ${list?'<input type="checkbox" class="np-check" aria-label="Selecionar '+esc(title)+'" '+(selected?'checked':'')+'>':''}
    ${feed&&!list?'<div class="np-band">'+esc(p.brand)+'</div>':''}
    <a class="np-photo" href="${url}" aria-label="${esc(title)}"><img loading="lazy" src="${esc(p.image)}" alt=""></a>
    ${badge&&!list?'<span class="np-badge '+(restock?'np-restock':'')+'">'+badge+'</span>':''}
    <div class="np-tags"><span class="np-brand">${esc(p.brand)}</span><span class="np-family">${esc(p.category)}</span></div>
    <h6 class="np-title"><a href="${url}">${esc(title)}</a></h6>
    ${desc&&!list?'<p class="np-description">'+esc(desc)+'</p>':''}
    <dl class="np-codes">${codes.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="np-commercial"><div class="np-price">${esc(p.price)}${p.price&&!client?'<small>PVP c/IVA</small>':''}</div>
    <span class="np-stock" data-status="${status}" title="${esc(label||stock)}">${stock}</span></div>
    ${list?'':`<div class="np-actions"><button type="button" class="np-heart" aria-label="Favoritos · ${esc(title)}" aria-pressed="${favorite}">♡</button><button type="button" data-feed-compare="${esc(p.sku)}" aria-pressed="false" aria-label="Comparar ${esc(title)}">⇆ Comparar</button></div>`}
    <div class="np-buy"></div>`;
  if(!list&&!feed){
    const price=card.querySelector('.np-price');
    if(price.firstChild?.nodeType===Node.TEXT_NODE)price.firstChild.data=price.firstChild.data.replace(/\s+€/,'€');
  }
  if(list&&feed)card.querySelector('.np-check').dataset.feedSelect=p.sku;
  if(!list&&feed)card.querySelector('.np-heart').dataset.feedFavorite=p.sku;
  card.querySelectorAll('dd,.np-title,.np-description,.np-tags span').forEach(el=>el.title=el.textContent);
  const buy=card.querySelector('.np-buy');
  if(client){
    const form=createProductPurchaseControls(p);
    if(status==='out')form.querySelectorAll('button,input').forEach(el=>el.disabled=true);
    buy.append(form);
  }else buy.innerHTML=`<a href="${url}">Ver detalhes →</a>`;
  return card;
}
