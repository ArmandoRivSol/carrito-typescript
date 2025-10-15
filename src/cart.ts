// src/cart.ts

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  stock: number;
}

const cartData: CartItem[] = [];

export const cart = {
  addToCart(product: CartItem, quantity: number = 1) {
    const existing = cartData.find(p => p.id === product.id);
    if (existing) {
      // Limitar la cantidad al stock
      existing.quantity = Math.min(existing.quantity + quantity, product.stock);
    } else {
      cartData.push({ ...product, quantity: Math.min(quantity, product.stock) });
    }
    this.saveCart();
  },

  updateQuantity(id: number, quantity: number) {
    const item = cartData.find(p => p.id === id);
    if (item) {
      // Limitar al stock y nunca menor a 1
      item.quantity = Math.min(Math.max(quantity, 1), item.stock);
    }
    this.saveCart();
  },

  removeFromCart(id: number) {
    const index = cartData.findIndex(p => p.id === id);
    if (index !== -1) {
      cartData.splice(index, 1);
    }
    this.saveCart();
  },

  clearCart() {
    cartData.length = 0;
    this.saveCart();
  },

  loadCart(): CartItem[] {
    const data = localStorage.getItem('cart');
    return data ? JSON.parse(data) : [];
  },

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(cartData));
    this.renderCart();
  },

  renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;

    const items = this.loadCart();
    container.innerHTML = '';

    if (items.length === 0) {
      container.innerHTML = `<p>El carrito está vacío.</p>`;
      return;
    }

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <span>${item.name}</span>
        <span>$${item.price} x ${item.quantity}</span>
      `;
      container.appendChild(div);
    });

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalDiv = document.createElement('div');
    totalDiv.className = 'cart-total';
    totalDiv.innerHTML = `<strong>Total: $${total.toFixed(2)}</strong>`;
    container.appendChild(totalDiv);
  }
};
