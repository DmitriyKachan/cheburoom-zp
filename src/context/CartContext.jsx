import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { MENU_DATA } from '../data/menuData';

const CartContext = createContext(null);
const STORAGE_KEY_CART = 'cheburoom_react_cart_v1';
const STORAGE_KEY_THEME = 'cheburoom_theme';

// All labels, prices, URLs and options come from the bundled menu, including
// when restoring a cart saved by an earlier version of the site.
function makeItem(id, selection = {}) {
  const dish = MENU_DATA.items.find(entry => entry.id === id);
  if (!dish) return null;
  const quantity = selection.quantity ?? 1;
  if (!Number.isSafeInteger(quantity) || quantity < 1) return null;
  const crusts = dish.options?.crust || [];
  const crust = crusts.find(option => option.name === selection.crust)?.name || crusts[0]?.name || null;
  const chosen = Array.isArray(selection.extras) ? selection.extras : [];
  const extras = (dish.options?.extras || []).filter(option =>
    chosen.some(entry => option.id === entry?.id)
  );
  const unitPrice = dish.price + extras.reduce((sum, extra) => sum + (extra.price || 0), 0);
  const extrasKey = extras.map(extra => extra.id).sort().join('_');
  return {
    cartItemId: dish.id + '_' + (crust || 'std') + '_' + extrasKey,
    id: dish.id, name: dish.name, price: unitPrice, unitPrice, basePrice: dish.price,
    quantity, crust, extras, image: dish.image, category: dish.category
  };
}

function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_CART) || '[]');
    if (Array.isArray(saved)) return saved.map(entry => makeItem(entry?.id, entry)).filter(Boolean);
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return [];
}

function pageFromHash() {
  return ['#checkout', '#cart', '#order'].includes(window.location.hash.toLowerCase())
    ? 'checkout' : 'menu';
}

export function CartProvider({ children }) {
  const menuItems = MENU_DATA.items;
  const [items, setItems] = useState(restoreCart);
  const [currentPage, setCurrentPage] = useState(pageFromHash);
  const [selectedDishForModal, setSelectedDishForModal] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  // This receipt is transient, never restored or written to storage.
  const [successOrder, setSuccessOrder] = useState(null);

  const navigateTo = (target) => {
    const page = target === 'checkout' ? 'checkout' : 'menu';
    setCurrentPage(page);
    setSuccessOrder(null);
    window.history.pushState({ page }, '', '#' + page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onNavigation = () => {
      setCurrentPage(pageFromHash());
      setSuccessOrder(null);
    };
    window.addEventListener('popstate', onNavigation);
    window.addEventListener('hashchange', onNavigation);
    return () => {
      window.removeEventListener('popstate', onNavigation);
      window.removeEventListener('hashchange', onNavigation);
    };
  }, []);

  useEffect(() => {
    try {
      if (items.length === 0) {
        localStorage.removeItem(STORAGE_KEY_CART);
      } else {
        const safeCart = items.map(({ id, quantity, crust, extras }) => ({
          id, quantity, crust, extras: extras.map(extra => ({ id: extra.id }))
        }));
        localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(safeCart));
      }
    } catch {
      // A cart in memory is sufficient.
    }
  }, [items]);

  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);
  const toggleTheme = () => setDarkMode(prev => !prev);

  const showToast = useCallback((msg) => setToastMessage({ msg }), []);
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addItem = (dish, options) => {
    const next = makeItem(dish.id, options);
    if (!next) return;
    setItems(prev => {
      const exists = prev.some(item => item.cartItemId === next.cartItemId);
      if (!exists) return [...prev, next];
      return prev.map(item => item.cartItemId === next.cartItemId
        ? { ...item, quantity: item.quantity + next.quantity } : item);
    });
    showToast('«' + next.name + '» додано до кошика!');
  };

  const removeItem = (cartItemId) => {
    setItems(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId, newQty) => {
    if (newQty <= 0) {
      removeItem(cartItemId);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY_CART);
    } catch {}
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + ((item.unitPrice || item.price) * item.quantity), 0);
  const itemCount = totalCount;
  const subtotal = totalPrice;
  const getDeliveryFee = () => 0;
  const getDiscount = () => 0;
  const getTotal = () => subtotal;

  return (
    <CartContext.Provider value={{
      items, totalCount, totalPrice, itemCount, subtotal, getDeliveryFee, getDiscount, getTotal,
      addItem, removeItem, updateQuantity, clearCart, currentPage, navigateTo, menuItems,
      selectedDishForModal, setSelectedDishForModal, successOrder, setSuccessOrder,
      showToast, toastMessage: toastMessage?.msg, darkMode, toggleTheme
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
