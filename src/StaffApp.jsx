import React from 'react';
import { AdminPage } from './components/admin/AdminPage.jsx';
import { CartProvider } from './context/CartContext.jsx';

export default function StaffApp() {
  return <CartProvider><AdminPage /></CartProvider>;
}
