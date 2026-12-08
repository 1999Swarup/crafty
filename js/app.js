(function () {
  const CFG = window.SHOP_CONFIG;
  const PRODUCTS = [
    { id: 'snow-white', name: 'Snowflake – White', img: 'images/snowflake-white.svg', mrp: 60, price: 40 },
    { id: 'snow-blue', name: 'Snowflake – Blue', img: 'images/snowflake-blue.svg', mrp: 60, price: 40 },
    { id: 'snow-green', name: 'Snowflake – Green', img: 'images/snowflake-green.svg', mrp: 60, price: 40 },
    { id: 'tree-green', name: 'Christmas Tree – Green', img: 'images/tree-green.svg', mrp: 80, price: 60 },
    { id: 'tree-gold', name: 'Christmas Tree – Golden Glitter', img: 'images/tree-golden-glitter.svg', mrp: 80, price: 60 }
  ];
  const cart = {};

  const grid = document.getElementById('products');
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="card">
      <img src="${p.img}" alt="${p.name} candle" loading="lazy" width="300" height="300">
      <h3>${p.name}</h3>
      <p class="price"><s>₹${p.mrp}</s><b>₹${p.price}</b></p>
      <div class="qty">
        <button type="button" data-id="${p.id}" data-d="-1" aria-label="Remove one ${p.name}">−</button>
        <span id="q-${p.id}">0</span>
        <button type="button" data-id="${p.id}" data-d="1" aria-label="Add one ${p.name}">+</button>
      </div>
    </article>`).join('');

  grid.addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const id = b.dataset.id;
    cart[id] = Math.max(0, Math.min(999, (cart[id] || 0) + Number(b.dataset.d)));
    document.getElementById('q-' + id).textContent = cart[id];
    renderCart();
  });

  function items() {
    return PRODUCTS.filter(p => cart[p.id] > 0).map(p => ({ ...p, qty: cart[p.id] }));
  }
  function total() { return items().reduce((s, i) => s + i.qty * i.price, 0); }
  function summary() { return items().map(i => `${i.name} x ${i.qty} = ₹${i.qty * i.price}`).join('\n'); }

  function renderCart() {
    const list = items();
    const el = document.getElementById('cart');
    if (!list.length) { el.innerHTML = '<p class="muted">Your cart is empty. Add candles above.</p>'; return; }
    el.innerHTML = `<table><tbody>${list.map(i =>
      `<tr><td>${i.name} × ${i.qty}</td><td>₹${i.qty * i.price}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>Total</td><td>₹${total()}</td></tr></tfoot></table>`;
  }

  async function send(form, payload, subject, body) {
    const status = form.querySelector('.status');
    const btn = form.querySelector('button[type=submit]');
    status.className = 'status full';
    if (form.website.value) return true; // bot
    if (!CFG.SCRIPT_URL) {
      location.href = `mailto:${CFG.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app has opened — please press Send to complete.';
      status.classList.add('ok');
      return true;
    }
    btn.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(CFG.SCRIPT_URL, { method: 'POST', body: new URLSearchParams(payload) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed');
      return true;
    } catch (err) {
      status.textContent = `Sorry, something went wrong. Please call ${CFG.PHONE} or email ${CFG.EMAIL}.`;
      status.classList.add('err');
      return false;
    } finally { btn.disabled = false; }
  }

  document.getElementById('orderForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const status = f.querySelector('.status');
    if (!items().length) {
      status.textContent = 'Please add at least one candle to your cart.';
      status.className = 'status full err';
      document.getElementById('shop').scrollIntoView();
      return;
    }
    const d = Object.fromEntries(new FormData(f));
    const payload = { type: 'order', name: d.name, phone: d.phone, email: d.email, address: d.address,
      notes: d.notes, items: summary(), total: total(), website: d.website };
    const body = `Name: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nAddress: ${d.address}\n\nOrder:\n${summary()}\nTotal: ₹${total()}\n\nNotes: ${d.notes}`;
    if (await send(f, payload, 'New candle order request', body) && CFG.SCRIPT_URL) {
      status.textContent = '🎉 Thank you! Your order request was sent. We will call you soon.';
      status.className = 'status full ok';
      f.reset();
      Object.keys(cart).forEach(k => { cart[k] = 0; document.getElementById('q-' + k).textContent = 0; });
      renderCart();
    }
  });

  document.getElementById('feedbackForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const d = Object.fromEntries(new FormData(f));
    const payload = { type: 'feedback', name: d.name, rating: d.rating, message: d.message, website: d.website };
    const body = `Name: ${d.name}\nRating: ${d.rating}/5\n\n${d.message}`;
    if (await send(f, payload, 'Candle feedback', body) && CFG.SCRIPT_URL) {
      const s = f.querySelector('.status');
      s.textContent = '💛 Thank you for your feedback!';
      s.className = 'status full ok';
      f.reset();
    }
  });
})();
