// ecommerce.js
const CART_KEY = 'sneaker_store_cart_v1';
const cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];

/* Save and utility */
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function normalizeImg(img) {
  if (!img) return 'images/placeholder.png';
  // add protocol if starts with //
  if (/^\/\//.test(img)) return 'https:' + img;
  return img;
}

/* Add to cart (increase qty if same name) */
function addToCart(name, price, img) {
  img = normalizeImg(img);
  const found = cart.find(i => i.name === name);
  if (found) found.quantity = (found.quantity || 0) + 1;
  else cart.push({ name, price: Number(price) || 0, img, quantity: 1 });

  saveCart();
  // show small toast instead of alert
  showNotification(`${name} added to cart`);
}

/* Minimal notification (small floating) */
function showNotification(text) {
  let el = document.getElementById('toast-notice');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-notice';
    Object.assign(el.style, {
      position:'fixed', right:'18px', bottom:'28px', background:'#111', color:'#fff',
      padding:'10px 14px', borderRadius:'8px', zIndex:9999, opacity:0, transition:'all .25s'
    });
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = '1';
  setTimeout(()=> el.style.opacity = '0', 1400);
}

/* Update cart count badge */
function updateCartCount() {
  const count = cart.reduce((s,i)=> s + (i.quantity||0), 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = count;
}

/* Render cart page items */
function updateCart() {
  const cartBox = document.getElementById('cart-items');
  const totalBox = document.getElementById('total');
  if (!cartBox || !totalBox) return;

  cartBox.innerHTML = '';
  let total = 0;

  cart.forEach((item, index) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.quantity) || 1;
    total += price * qty;

    const img = normalizeImg(item.img);

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${img}" alt="${escapeHtml(item.name)}" onerror="this.onerror=null;this.src='images/placeholder.png'">
      <div class="details">
        <h3>${escapeHtml(item.name)}</h3>
        <p>Price: ₹${price}</p>
        <div class="cart-actions">
          <label>Qty:
            <input type="number" class="quantity" min="1" value="${qty}" onchange="changeQuantity(${index}, this.value)">
          </label>
          <button onclick="removeItem(${index})" style="background:#ff6b6b; padding:8px 12px; border-radius:8px; font-weight:700;">Remove</button>
        </div>
      </div>
    `;
    cartBox.appendChild(div);
  });

  totalBox.textContent = 'Total: ₹' + total;
}

/* helpers */
function changeQuantity(i, qty) {
  const n = parseInt(qty,10) || 1;
  if (!cart[i]) return;
  cart[i].quantity = n;
  saveCart();
  updateCart();
}

function removeItem(i) {
  if (i < 0 || i >= cart.length) return;
  cart.splice(i,1);
  saveCart();
  updateCart();
}

/* Escape text for safety in templates */
function escapeHtml(s='') {
  return String(s).replace(/[&<>"']/g, function(m){
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m];
  });
}

/* Expose functions to window for inline onclick handlers (safe) */
window.addToCart = addToCart;
window.updateCart = updateCart;
window.changeQuantity = changeQuantity;
window.removeItem = removeItem;

/* Attach event listeners to .add-btn buttons (data-* attributes) */
function attachAddButtonListeners() {
  document.querySelectorAll('.add-btn').forEach(btn => {
    // avoid adding duplicate listeners
    if (btn._hasAddListener) return;
    btn._hasAddListener = true;

    btn.addEventListener('click', (e) => {
      const b = e.currentTarget;
      const name = b.dataset.name;
      const price = Number(b.dataset.price) || 0;
      const img  = b.dataset.img;
      addToCart(name, price, img);
      // optional: redirect after add
      // window.location.href = 'cart.html';
    });
  });
}

/* When index or cart loads */
document.addEventListener('DOMContentLoaded', () => {
  // update cart UI on index (badge) or cart page
  updateCartCount();
  attachAddButtonListeners();
  if (document.getElementById('cart-items')) updateCart();
});