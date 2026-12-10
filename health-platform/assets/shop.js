/* 健康嚴選商城：商品列表、商品詳情、分享、購物車（存在瀏覽器 localStorage）。
 * 網址：shop/#/ 列表；shop/#/p/<商品id> 商品詳情（可直接分享） */
(function () {
  const P = window.SHOP_PRODUCTS, CATS = window.SHOP_CATEGORIES;
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const money = n => 'NT$' + n.toLocaleString('zh-TW');
  const off = p => Math.round((1 - p.price / p.listPrice) * 100);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tile = p => `background:linear-gradient(145deg,hsl(${p.hue} 60% 93%),hsl(${p.hue} 45% 82%))`;
  const state = { cat: 'all', q: '', sort: 'rec' };

  /* ---------- 列表 ---------- */
  function renderList() {
    document.title = '健康嚴選商城｜永世健康科技';
    app.innerHTML = `
      <section class="shop-hero">
        <div><h1>健康嚴選商城</h1><p>只挑健康、好用、CP 值高的平價好物</p></div>
        <form class="search" id="searchForm"><input id="q" placeholder="搜尋商品，例如：魚油、按摩槍" value="${esc(state.q)}"><button>搜尋</button></form>
      </section>
      <div class="toolbar">
        ${CATS.map(c => `<button class="chip ${c.id === state.cat ? 'on' : ''}" data-cat="${c.id}">${c.name}</button>`).join('')}
        <select id="sort" aria-label="排序">
          <option value="rec">推薦排序</option><option value="cp">CP 值推薦優先</option>
          <option value="sold">熱銷</option><option value="low">價格低到高</option><option value="high">價格高到低</option>
        </select>
      </div>
      <div class="grid" id="grid"></div>`;
    $('#sort').value = state.sort;
    app.querySelectorAll('.chip').forEach(b => b.onclick = () => { state.cat = b.dataset.cat; renderList(); });
    $('#sort').onchange = e => { state.sort = e.target.value; drawGrid(); };
    $('#searchForm').onsubmit = e => { e.preventDefault(); state.q = $('#q').value.trim(); drawGrid(); };
    $('#q').oninput = e => { state.q = e.target.value.trim(); drawGrid(); };
    drawGrid();
  }

  function drawGrid() {
    const q = state.q.toLowerCase();
    let list = P.filter(p => (state.cat === 'all' || p.cat === state.cat) &&
      (!q || (p.name + p.summary + p.desc).toLowerCase().includes(q)));
    const sorters = {
      rec: (a, b) => (b.cp - a.cp) || (b.rating - a.rating),
      cp: (a, b) => (b.cp - a.cp) || (off(b) - off(a)),
      sold: (a, b) => b.sold - a.sold,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price
    };
    list = list.slice().sort(sorters[state.sort]);
    $('#grid').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">找不到符合的商品，換個關鍵字試試看。</div>';
  }

  const card = p => `
    <a class="card" href="#/p/${p.id}">
      <div class="thumb" style="${tile(p)}">${p.icon}
        <span class="ribbon">${off(p)}% OFF</span>${p.cp ? '<span class="cp">CP值推薦</span>' : ''}</div>
      <div class="body">
        <div class="name">${esc(p.name)}</div>
        <div class="sum">${esc(p.summary)}</div>
        <div class="price"><b>${money(p.price)}</b><s>${money(p.listPrice)}</s></div>
        <div class="meta">★ ${p.rating} · 已售 ${p.sold.toLocaleString('zh-TW')}</div>
      </div>
    </a>`;

  /* ---------- 詳情 ---------- */
  function renderDetail(id) {
    const p = P.find(x => x.id === id);
    if (!p) { app.innerHTML = '<div class="empty">這個商品不存在或已下架。<br><br><a href="#/">回商城首頁</a></div>'; return; }
    const cat = CATS.find(c => c.id === p.cat);
    document.title = p.name + '｜健康嚴選商城';
    let qty = 1;
    const related = P.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    app.innerHTML = `
      <div class="crumb"><a href="#/">健康嚴選</a> › ${cat.name} › ${esc(p.name)}</div>
      <div class="detail">
        <div class="thumb" style="${tile(p)}">${p.icon}${p.cp ? '<span class="cp">CP值推薦</span>' : ''}</div>
        <div>
          <div class="meta">${esc(p.brand)} · ★ ${p.rating} · 已售 ${p.sold.toLocaleString('zh-TW')}</div>
          <h1>${esc(p.name)}</h1>
          <p style="color:var(--muted);margin:0">${esc(p.summary)}</p>
          <div class="price" style="margin:16px 0 4px"><b>${money(p.price)}</b><s>${money(p.listPrice)}</s><span class="save">省 ${money(p.listPrice - p.price)}</span></div>
          <ul class="points">${p.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <div class="qty"><button id="minus" aria-label="減少">−</button><span id="qtyN">1</span><button id="plus" aria-label="增加">＋</button></div>
          <div class="actions">
            <button class="btn primary" id="addCart">加入購物車</button>
            <button class="btn accent" id="buyNow">直接購買</button>
            <button class="btn ghost" id="share">📤 分享給朋友</button>
          </div>
          <div class="demo-flag">此為示範商品，正式上架前會換成實際選品的照片、規格與價格。</div>
        </div>
      </div>
      <section class="section"><h2>商品說明</h2><p>${esc(p.desc)}</p></section>
      <section class="section"><h2>規格</h2><table class="specs">${Object.entries(p.specs).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></section>
      ${related.length ? `<h2 class="serif" style="margin-top:32px">同類好物</h2><div class="grid">${related.map(card).join('')}</div>` : ''}`;
    $('#minus').onclick = () => { qty = Math.max(1, qty - 1); $('#qtyN').textContent = qty; };
    $('#plus').onclick = () => { qty = Math.min(99, qty + 1); $('#qtyN').textContent = qty; };
    $('#addCart').onclick = () => { addToCart(p.id, qty); toast(`已加入購物車：${p.name} × ${qty}`); };
    $('#buyNow').onclick = () => { addToCart(p.id, qty); openCart(); };
    $('#share').onclick = () => openShare(p);
    window.scrollTo(0, 0);
  }

  /* ---------- 分享 ---------- */
  function shareUrl(p) { return location.origin + location.pathname + '#/p/' + p.id; }
  function openShare(p) {
    const url = shareUrl(p), text = `推薦你這個好物：${p.name}，只要 ${money(p.price)}`;
    $('#shareName').textContent = p.name;
    $('#shareUrl').value = url;
    $('#shareLine').href = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
    $('#shareFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    $('#shareNative').style.display = navigator.share ? '' : 'none';
    $('#shareNative').onclick = () => navigator.share({ title: p.name, text, url }).catch(() => {});
    $('#shareCopy').onclick = () => copy(text + '\n' + url);
    show('shareSheet');
  }
  function copy(s) {
    (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject())
      .then(() => toast('連結已複製，可以貼給朋友了'))
      .catch(() => { $('#shareUrl').select(); document.execCommand('copy'); toast('連結已複製'); });
  }

  /* ---------- 購物車 ---------- */
  const KEY = 'yongshi-cart';
  const getCart = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const setCart = c => { localStorage.setItem(KEY, JSON.stringify(c)); drawCart(); };
  function addToCart(id, n) { const c = getCart(); c[id] = Math.min(99, (c[id] || 0) + n); setCart(c); }
  function drawCart() {
    const c = getCart(), ids = Object.keys(c).filter(id => P.find(p => p.id === id));
    $('#cartCount').textContent = ids.reduce((s, id) => s + c[id], 0);
    $('#cartItems').innerHTML = ids.length ? ids.map(id => {
      const p = P.find(x => x.id === id);
      return `<div class="cart-item"><div class="mini" style="${tile(p)}">${p.icon}</div>
        <div class="info">${esc(p.name)}<br><span class="meta">${money(p.price)} × ${c[id]}</span></div>
        <button class="rm" data-rm="${id}" aria-label="移除">✕</button></div>`;
    }).join('') : '<div class="empty">購物車是空的</div>';
    $('#cartTotal').textContent = money(ids.reduce((s, id) => s + P.find(p => p.id === id).price * c[id], 0));
    $('#cartItems').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const c2 = getCart(); delete c2[b.dataset.rm]; setCart(c2); });
  }
  function openCart() { drawCart(); show('cart'); }

  /* ---------- 共用 ---------- */
  function show(id) { $('#overlay').classList.add('open'); $('#' + id).classList.add('open'); }
  function hideAll() { ['overlay', 'shareSheet', 'cart'].forEach(id => $('#' + id).classList.remove('open')); }
  let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200); }

  $('#overlay').onclick = hideAll;
  $('#shareClose').onclick = hideAll;
  $('#cartClose').onclick = hideAll;
  $('#cartBtn').onclick = openCart;
  $('#checkout').onclick = () => toast('金流串接中，敬請期待');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideAll(); });

  function route() {
    hideAll();
    const m = location.hash.match(/^#\/p\/([\w-]+)/);
    m ? renderDetail(m[1]) : renderList();
  }
  window.addEventListener('hashchange', route);
  drawCart();
  route();
})();
