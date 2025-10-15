var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { cart } from './cart.js';
import { renderAuthArea, isLoggedIn } from './auth.js';
const catalogGrid = document.getElementById('catalog-grid');
const cartContainer = document.getElementById('cart-container');
const checkoutBtn = document.getElementById('checkoutBtn');
let productos = [];
function fetchProductos(url) {
    return __awaiter(this, void 0, void 0, function* () {
        const res = yield fetch(url);
        return res.json();
    });
}
function init() {
    return __awaiter(this, void 0, void 0, function* () {
        productos = yield fetchProductos('products.json');
        renderCatalog();
        renderCart();
        renderAuthArea();
        checkoutBtn.addEventListener('click', onCheckout);
    });
}
function renderCatalog() {
    var _a, _b;
    catalogGrid.innerHTML = '';
    for (const p of productos) {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
      <img src="${(_a = p.image) !== null && _a !== void 0 ? _a : ''}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>${(_b = p.description) !== null && _b !== void 0 ? _b : ''}</p>
      <div>Stock: ${p.stock}</div>
      <div>$${p.price.toFixed(2)}</div>
      <button class="addBtn" data-id="${p.id}" ${!isLoggedIn() ? 'disabled' : ''}>Agregar</button>
    `;
        catalogGrid.appendChild(card);
    }
    catalogGrid.querySelectorAll('.addBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!isLoggedIn()) {
                alert('Debes iniciar sesión para agregar productos al carrito.');
                return;
            }
            const id = Number(btn.dataset.id);
            const prod = productos.find(x => x.id === id);
            const item = {
                id: prod.id,
                name: prod.title,
                price: prod.price,
                stock: prod.stock,
                quantity: 1
            };
            cart.addToCart(item);
            renderCart();
        });
    });
}
function renderCart() {
    cartContainer.innerHTML = '';
    const items = cart.loadCart();
    if (items.length === 0) {
        cartContainer.innerHTML = '<p>El carrito está vacío</p>';
        return;
    }
    items.forEach(it => {
        const p = productos.find(x => x.id === it.id);
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
      <strong>${p.title}</strong> - $${p.price} x 
      <input type="number" value="${it.quantity}" min="1" max="${p.stock}" data-id="${p.id}" ${!isLoggedIn() ? 'disabled' : ''}>
      <button data-op="del" data-id="${p.id}" ${!isLoggedIn() ? 'disabled' : ''}>Eliminar</button>
    `;
        cartContainer.appendChild(div);
    });
    // total
    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const totalDiv = document.createElement('div');
    totalDiv.className = 'cart-total';
    totalDiv.innerHTML = `<strong>Total: $${total.toFixed(2)}</strong>`;
    cartContainer.appendChild(totalDiv);
    // listeners
    cartContainer.querySelectorAll('input[type=number]').forEach(input => {
        input.addEventListener('change', () => {
            const id = Number(input.dataset.id);
            const cantidad = Number(input.value);
            cart.updateQuantity(id, cantidad);
            renderCart();
        });
    });
    cartContainer.querySelectorAll('button[data-op]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            cart.updateQuantity(id, 0);
            renderCart();
        });
    });
}
function onCheckout() {
    if (!isLoggedIn()) {
        alert('Debes iniciar sesión para comprar.');
        return;
    }
    alert('Compra realizada con éxito!');
    cart.clearCart();
    renderCart();
}
init();
//# sourceMappingURL=main.js.map