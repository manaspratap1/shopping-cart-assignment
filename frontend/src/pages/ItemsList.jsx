import React, { useState, useEffect, startTransition } from 'react';
import HeaderBar from '../components/HeaderBar';
import { listItems, addToCart, getCarts, createOrder, getOrders } from '../api';

export default function ItemsList({ token, userId, onLogout }) {
  const [items, setItems] = useState([]);
  const [cartId, setCartId] = useState(null);

  const fetchItems = async () => {
    try {
      const data = await listItems();
      if (Array.isArray(data)) {
        startTransition(() => {
          setItems(data);
        });
      }
    } catch (err) {
      console.error('fetchItems error', err);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await listItems();
      if (!mounted) return;
      if (Array.isArray(data)) {
        startTransition(() => {
          setItems(data);
        });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []); 

  async function handleAdd(itemId) {
    try {
      const res = await addToCart(token, itemId);
      if (res && res.cart_id) {
        setCartId(res.cart_id);
        window.alert('Item added to cart');
      } else {
        window.alert(res?.error || 'Could not add item');
      }
    } catch (err) {
      console.error('handleAdd error', err);
      window.alert('Could not add item');
    }
  }

  async function handleCart() {
    try {
      const res = await getCarts(token);
      if (!Array.isArray(res) || res.length === 0) {
        window.alert('No carts found');
        return;
      }
      const myCart = res.find(c => String(c.user_id) === String(userId)) || res[0];
      setCartId(myCart.id);
      const lines = (myCart.Items || myCart.items || []).map(ci => {
        const itemId = ci.item_id || (ci.Item && ci.Item.id);
        const name = (ci.Item && ci.Item.name) || `Item #${itemId}`;
        return `• ${name} (item_id: ${itemId})`;
      });
      window.alert(lines.length ? lines.join('\n') : 'Cart is empty');
    } catch (err) {
      console.error('handleCart error', err);
      window.alert('Could not fetch cart');
    }
  }

  async function handleCheckout() {
    try {
      if (!cartId) {
        const res = await getCarts(token);
        const myCart = Array.isArray(res) ? (res.find(c => String(c.user_id) === String(userId)) || res[0]) : null;
        if (myCart) setCartId(myCart.id);
      }
      if (!cartId) { window.alert('No cart to checkout'); return; }

      const res = await createOrder(token, cartId);
      if (res && res.id) {
        window.alert('Order placed successfully (order id: ' + res.id + ')');
        fetchItems();
        setCartId(null);
      } else {
        window.alert(res?.error || 'Checkout failed');
      }
    } catch (err) {
      console.error('handleCheckout error', err);
      window.alert('Checkout failed');
    }
  }

  async function handleOrders() {
    try {
      const res = await getOrders(token);
      if (!Array.isArray(res) || res.length === 0) { window.alert('No orders'); return; }
      const my = res.filter(o => String(o.user_id) === String(userId));
      if (my.length === 0) { window.alert('No orders for you yet'); return; }
      window.alert('Your orders: ' + my.map(o => `#${o.id}`).join(', '));
    } catch (err) {
      console.error('handleOrders error', err);
      window.alert('Could not fetch orders');
    }
  }

  return (
    <div className="app-shell">
      <HeaderBar
        onLogout={onLogout}
        onCart={handleCart}
        onOrders={handleOrders}
        onCheckout={handleCheckout}
      />

      <div className="panel">
        <h4>Available items</h4>
        <div className="grid">
          {items.map(it => (
            <div className="card" key={it.id} onClick={() => handleAdd(it.id)}>
              <h4>{it.name}</h4>
              <div className="meta">ID: {it.id}</div>
              <div className="small">Status: {it.status}</div>
            </div>
          ))}
        </div>
        {items.length === 0 && <div className="small">No items yet. Use POST /items to add sample items.</div>}
      </div>
    </div>
  );
}
