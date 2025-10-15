import { cart, CartItem } from './cart.js';
import { renderAuthArea, isLoggedIn } from './auth.js';

interface Producto {
  id: number;
  title: string;
  description?: string;
  price: number;
  stock: number;
  image?: string;
}

const catalogGrid = document.getElementById('catalog-grid')!;
const cartContainer = document.getElementById('cart-container')!;
const checkoutBtn = document.getElementById('checkoutBtn') as HTMLButtonElement;

let productos: Producto[] = [];

async function fetchProductos(url: string): Promise<Producto[]> {
  const res = await fetch(url);
  return res.json();
}

async function init() {
  productos = await fetchProductos('products.json');
  renderCatalog();
  renderCart();
  renderAuthArea();
  checkoutBtn.addEventListener('click', onCheckout);
}

function renderCatalog() {
  catalogGrid.innerHTML = '';
  for (const p of productos) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image ?? ''}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>${p.description ?? ''}</p>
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
      const id = Number((btn as HTMLElement).dataset.id);
      const prod = productos.find(x => x.id === id)!;
      const item: CartItem = {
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
    const p = productos.find(x => x.id === it.id)!;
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
      const id = Number((input as HTMLElement).dataset.id);
      const cantidad = Number((input as HTMLInputElement).value);
      cart.updateQuantity(id, cantidad);
      renderCart();
    });
  });

  cartContainer.querySelectorAll('button[data-op]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number((btn as HTMLElement).dataset.id);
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
