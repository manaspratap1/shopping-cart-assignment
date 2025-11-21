const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

async function request(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, opts);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

export async function signup(username, password) {
  return request('/users', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ username, password })
  });
}

export async function login(username, password) {
  return request('/users/login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ username, password })
  });
}

export async function listItems() {
  return request('/items');
}

export async function createItem(name) {
  return request('/items', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name })
  });
}

export async function addToCart(token, itemId) {
  return request('/carts', {
    method: 'POST',
    headers: {'Content-Type':'application/json', 'X-Auth-Token': token},
    body: JSON.stringify({ item_id: itemId })
  });
}

export async function getCarts(token) {
  return request('/carts', { headers: { 'X-Auth-Token': token } });
}

export async function createOrder(token, cartId) {
  return request('/orders', {
    method: 'POST',
    headers: {'Content-Type':'application/json', 'X-Auth-Token': token},
    body: JSON.stringify({ cart_id: cartId })
  });
}

export async function getOrders(token) {
  return request('/orders', { headers: { 'X-Auth-Token': token } });
}
