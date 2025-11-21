import React from 'react';

export default function HeaderBar({ onLogout, onCart, onOrders, onCheckout }) {
  return (
    <div className="header">
      <div className="brand">
        <div className="logo">SC</div>
        <div>
          <div className="title">Shopping Cart</div>
        </div>
      </div>

      <div className="controls">
        <button onClick={onCart}>Cart</button>
        <button onClick={onOrders}>Order History</button>
        <button className="primary" onClick={onCheckout}>Checkout</button>
        <button onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
