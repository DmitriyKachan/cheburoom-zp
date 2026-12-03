import React, { createContext, useContext, useEffect, useState } from 'react';
import { MENU_DATA } from '../data/menuData.js';

const Context = createContext(null);
const CART = 'cheburoom_demo_cart_v2';
const THEME = 'cheburoom_theme';
const menuItems = MENU_DATA.items;

const publicPage = () => /^#(?:checkout|cart|order)$/i.test(location.hash) ? 'checkout' : 'menu';

function makeItem(dish, options) {
  const crusts = dish.options?.crust || [];
  const crust = crusts.find(c => c.name === options.crust) || crusts[0];
  const extraIds = new Set((options.extras || []).map(e => e.id));
  const extras = (dish.options?.extras || []).filter(e => extraIds.has(e.id));
  const unitPrice = dish.price + (crust?.priceDelta || 0) + extras.reduce((sum, e) => sum + e.price, 0);
  return {
    cartItemId: JSON.stringify([dish.id, crust?.name || '', extras.map(e => e.id).sort()]),
    id: dish.id,
    name: dish.name,
    price: unitPrice,
    unitPrice,
    quantity: Math.max(1, Math.min(99, Math.floor(Number(options.quantity)) || 1)),
    crust: crust?.name,
    extras,
    image: dish.image,
    category: dish.category,
  };
}

function restoredCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART) ?? localStorage.getItem('cheburoom_react_cart_v1') ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 99).flatMap(line => {
      const dish = menuItems.find(d => d.id === line?.id && d.available !== false);
      return dish ? [makeItem(dish, line)] : [];
    });
  } catch { return []; }
}

export function DemoCartProvider({ children }) {
  const [items, setItems] = useState(restoredCart);
  const [selectedDishForModal, setSelectedDishForModal] = useState(null);
  const [currentPage, setCurrentPage] = useState(publicPage);
  const [toastMessage, showToast] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const value = localStorage.getItem(THEME);
      if (value) return value === 'dark';
    } catch { /* Preference can be blocked. */ }
    return matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const sync = () => setCurrentPage(publicPage());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART, JSON.stringify(items)); } catch { /* Cart still works in memory. */ }
  }, [items]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try { localStorage.setItem(THEME, darkMode ? 'dark' : 'light'); } catch { /* Theme still works in memory. */ }
  }, [darkMode]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => showToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  function navigateTo(page) {
    const hash = page === 'admin' ? '#admin' : page === 'checkout' ? '#checkout' : '#menu';
    if (window.location.hash !== hash) window.location.hash = hash;
    if (page !== 'admin') {
      setCurrentPage(page === 'checkout' ? 'checkout' : 'menu');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function addItem(candidate, options = {}) {
    const dish = menuItems.find(d => d.id === candidate.id && d.available !== false);
    if (!dish) return;
    const item = makeItem(dish, options);
    setItems(prev => prev.some(i => i.cartItemId === item.cartItemId)
      ? prev.map(i => i.cartItemId === item.cartItemId ? { ...i, quantity: Math.min(99, i.quantity + item.quantity) } : i)
      : [...prev, item]);
    showToast(`«${dish.name}» додано до кошика`);
  }

  function updateQuantity(id, quantity) {
    setItems(prev => quantity <= 0
      ? prev.filter(i => i.cartItemId !== id)
      : prev.map(i => i.cartItemId === id ? { ...i, quantity: Math.min(99, quantity) } : i));
  }

  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.quantity * i.unitPrice, 0);

  return <Context.Provider value={{
    items, itemCount, subtotal, menuItems, currentPage, navigateTo, toastMessage,
    selectedDishForModal, setSelectedDishForModal, darkMode,
    toggleTheme: () => setDarkMode(value => !value),
    addItem, updateQuantity, clearCart: () => setItems([]),
  }}>{children}</Context.Provider>;
}

export const useCart = () => useContext(Context);
