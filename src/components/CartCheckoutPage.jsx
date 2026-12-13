import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import {
  ArrowLeft,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Store,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  CheckCircle,
  Check,
  Clock,
  ShieldCheck,
  Info,
  Utensils
} from 'lucide-react';
import { MENU_DATA } from '../data/menuData';

export function CartCheckoutPage() {
  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    itemCount,
    subtotal,
    getTotal,
    navigateTo,
    setSuccessOrder,
    showToast,
    setSelectedDishForModal
  } = useCart();

  // Checkout form state
  const [pickupTiming, setPickupTiming] = useState('asap'); // 'asap' | 'preorder'
  const [preorderTime, setPreorderTime] = useState('14:00');
  const [payment, setPayment] = useState('Готівка');
  const [comment, setComment] = useState('');
  const [cutleryCount, setCutleryCount] = useState(1);
  // Takeaway calculations (no discount)
  const total = getTotal();

  // Cross-sell items: stable top complementary recommendations (snacks, wok, drinks)
  const crossSellItems = useMemo(() => {
    const preferredIds = ['wok-chicken-cream', 'wok-pulled-beef', 'fry-fries', 'fry-mozzarella'];
    const candidates = preferredIds
      .map(id => MENU_DATA.items.find(item => item.id === id))
      .filter(Boolean);

    if (candidates.length === 4) return candidates;

    return MENU_DATA.items
      .filter(item => item.category === 'wok' || item.category === 'deepfry' || item.category === 'coffee')
      .slice(0, 4);
  }, []);

  // The portfolio demo never accepts contact details and has no order backend.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!items.length) {
      showToast('Додайте страву до кошика');
      return;
    }
    setSuccessOrder({
      orderId: 'ДЕМО', items, subtotal, total, payment, cutleryCount,
      address: MENU_DATA.info.address,
      timing: pickupTiming === 'preorder' ? preorderTime : 'Якнайшвидше'
    });
    setComment('');
    clearCart();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#09090B] text-zinc-950 dark:text-zinc-50 py-5 sm:py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb / Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-8 pb-3.5 sm:pb-4 border-b border-zinc-200 dark:border-[#23232E]">
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, x: -3 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => navigateTo('menu')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white dark:bg-[#121215] hover:bg-zinc-100 dark:hover:bg-[#1A1A22] border border-zinc-200 dark:border-[#23232E] text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm font-bold shadow-xs transition-colors group cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-600 dark:text-zinc-300 group-hover:-translate-x-1 transition-transform" />
              <span>Повернутися до меню</span>
            </motion.button>
            
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-zinc-400">
              <button
                type="button"
                onClick={() => navigateTo('menu')}
                className="hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer"
              >
                Головна
              </button>
              <span>/</span>
              <span className="text-zinc-900 dark:text-white font-bold">Кошик та оформлення</span>
            </div>
          </div>

          {/* Secure Checkout Badge */}
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Демо без надсилання даних</span>
          </div>
        </div>

        {/* Page Title & Status */}
        <div className="mb-8">
          <span className="text-xs font-black text-amber-500 uppercase tracking-wider block mb-1">
            Крок 2 з 2
          </span>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-black text-zinc-950 dark:text-white">
            Кошик та оформлення замовлення
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Перевірте обрані страви та вкажіть час для швидкого самовивозу
          </p>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#23232E] text-center shadow-lg my-12"
          >
            <div className="w-20 h-20 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="font-display font-black text-xl text-zinc-900 dark:text-white mb-2">
              У вашому кошику поки немає страв
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-8 max-w-sm mx-auto">
              Оберіть гарячі хрусткі чебуреки з м'ясом, сирні комбо або авторський WOK у нашому каталозі.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => navigateTo('menu')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-glovo-yellow hover:bg-glovo-yellow-hover text-zinc-950 font-display font-black text-sm shadow-md shadow-amber-400/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Перейти до каталогу меню</span>
            </motion.button>
          </motion.div>
        ) : (
          /* Main 2-Column Grid Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Cart Review & Takeaway Benefit (7 cols) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              
              {/* Fast Pickup Card */}
              <div className="p-3.5 sm:p-5 rounded-3xl bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#23232E] shadow-xs">
                <div className="flex items-center gap-3 sm:gap-3.5">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black shrink-0 border border-amber-500/20">
                    <Store className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-zinc-950 dark:text-white">
                      Швидкий самовивіз без черги
                    </h3>
                    <p className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Готуємо з-під ножа за 7–10 хвилин до вашого приходу • вул. Демо-Меню, 00
                    </p>
                  </div>
                </div>
              </div>

              {/* Cart Items List */}
              <div className="bg-white dark:bg-[#121215] rounded-3xl border border-zinc-200 dark:border-[#23232E] p-3.5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-zinc-100 dark:border-[#23232E] mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-glovo-yellow/20 text-amber-600 flex items-center justify-center font-bold">
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <h2 className="font-display font-black text-sm sm:text-lg text-zinc-900 dark:text-white">
                      Обрані страви
                    </h2>
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1A1A22] text-zinc-800 dark:text-zinc-200">
                      {itemCount}
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={clearCart}
                    className="text-xs text-zinc-400 hover:text-rose-500 transition-colors font-semibold flex items-center gap-1 cursor-pointer"
                    title="Очистити весь кошик"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Очистити</span>
                  </motion.button>
                </div>

                {/* Items */}
                <div className="divide-y divide-zinc-100 dark:divide-[#1A1A22]">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.cartItemId}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="py-3 sm:py-4 first:pt-0 last:pb-0 flex gap-2.5 sm:gap-4 items-center"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl object-cover bg-zinc-100 dark:bg-[#1A1A22] shrink-0 border border-zinc-100 dark:border-[#23232E]"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1.5">
                            <h3 className="font-display font-bold text-xs sm:text-sm text-zinc-900 dark:text-white truncate">
                              {item.name}
                            </h3>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.25, rotate: 12 }}
                              whileTap={{ scale: 0.85 }}
                              transition={{ type: "spring", stiffness: 400, damping: 20 }}
                              onClick={() => removeItem(item.cartItemId)}
                              className="text-zinc-400 hover:text-rose-500 p-1 sm:p-1.5 transition-colors rounded-lg cursor-pointer"
                              aria-label="Видалити"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>

                          {item.crust && (
                            <p className="text-[11px] text-amber-500 font-semibold mt-0.5">
                              {item.crust}
                            </p>
                          )}

                          {item.extras && item.extras.length > 0 && (
                            <p className="text-[11px] text-zinc-400 truncate">
                              + {item.extras.map((e) => e.name).join(', ')}
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-2">
                            <div className="font-display font-black text-xs sm:text-base text-zinc-950 dark:text-white">
                              {item.unitPrice * item.quantity} ₴
                              <span className="text-[10px] sm:text-[11px] text-zinc-400 font-normal ml-1 hidden sm:inline">
                                ({item.unitPrice} ₴/шт)
                              </span>
                            </div>

                            {/* Stepper */}
                            <div className="flex items-center bg-zinc-100 dark:bg-[#1A1A22] rounded-xl p-0.5 sm:p-1 gap-0.5 sm:gap-1 border border-zinc-200/50 dark:border-[#23232E] shadow-2xs">
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.8 }}
                                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white dark:bg-[#121215] hover:bg-zinc-200 text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                                aria-label="Зменшити кількість"
                              >
                                <Minus className="w-3 h-3" />
                              </motion.button>
                              <span key={item.quantity} className="animate-badge-pop px-1.5 sm:px-2.5 text-xs font-black text-zinc-950 dark:text-white min-w-[18px] sm:min-w-[20px] text-center inline-block">
                                {item.quantity}
                              </span>
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.8 }}
                                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white dark:bg-[#121215] hover:bg-zinc-200 text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                                aria-label="Збільшити кількість"
                              >
                                <Plus className="w-3 h-3" />
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Cross-Sell Block: Quick-Add Sauces & Drinks */}
              {crossSellItems.length > 0 && (
                <div className="bg-white dark:bg-[#121215] rounded-3xl border border-zinc-200 dark:border-[#23232E] p-3.5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div>
                      <h3 className="font-display font-bold text-xs sm:text-base text-zinc-900 dark:text-white">
                        Смакує разом із чебуреками
                      </h3>
                      <p className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400">
                        Додайте авторські соуси та освіжаючі напої до замовлення
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {crossSellItems.map((dish) => {
                      const hasExtras = dish.customizable || (dish.options && dish.options.extras && dish.options.extras.length > 0);
                      const inCartItem = items.find((i) => i.id === dish.id);
                      const inCartQty = inCartItem ? inCartItem.quantity : 0;

                      return (
                        <motion.div
                          whileHover={{ y: -3, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                          key={dish.id}
                          onClick={() => setSelectedDishForModal(dish)}
                          className={`p-2 sm:p-3 rounded-2xl bg-zinc-50 dark:bg-[#1A1A22]/50 border transition-all flex flex-col justify-between group card-interactive cursor-pointer relative ${
                            inCartQty > 0
                              ? 'border-emerald-500/40 dark:border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/10'
                              : 'border-zinc-200/70 dark:border-[#23232E] hover:border-amber-400/60'
                          }`}
                        >
                          {/* In-cart badge indicator */}
                          {inCartQty > 0 && (
                            <div className="absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black shadow-xs flex items-center gap-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                              <span>{inCartQty}</span>
                            </div>
                          )}

                          <div className="overflow-hidden rounded-xl mb-1.5 sm:mb-2 h-16 sm:h-20 relative">
                            <img
                              src={dish.image}
                              alt={dish.name}
                              className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
                            />
                          </div>

                          <div>
                            <p className="font-bold text-[11px] sm:text-xs text-zinc-900 dark:text-white line-clamp-1 leading-snug group-hover:text-amber-500 transition-colors">
                              {dish.name}
                            </p>
                            <span className="text-[10px] sm:text-[11px] text-zinc-400 block mb-1.5 sm:mb-2">{dish.weight}</span>
                          </div>

                          <div className="flex items-center justify-between mt-1 pt-1 border-t border-zinc-200/40 dark:border-[#23232E]">
                            <span className="font-display font-black text-xs text-zinc-900 dark:text-white">
                              {dish.price} ₴
                            </span>

                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.15 }}
                              whileTap={{ scale: 0.85 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (hasExtras) {
                                  setSelectedDishForModal(dish);
                                } else {
                                  addItem(dish);
                                }
                              }}
                              className={`h-6 sm:h-7 rounded-xl flex items-center justify-center font-black text-xs transition-all shadow-xs cursor-pointer ${
                                inCartQty > 0
                                  ? 'px-1.5 sm:px-2 bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
                                  : 'w-6 sm:w-7 bg-glovo-yellow hover:bg-glovo-yellow-hover text-zinc-950'
                              }`}
                              title={inCartQty > 0 ? `Вже у кошику (${inCartQty} шт). Натисніть, щоб додати ще` : (hasExtras ? "Обрати додатки та соуси" : "Додати до кошика")}
                            >
                              {inCartQty > 0 ? (
                                <span className="flex items-center gap-0.5 sm:gap-1">
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span className="text-[10px] sm:text-[11px] font-bold">+{inCartQty}</span>
                                </span>
                              ) : (
                                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              )}
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: Order Form & Summary (5 cols, sticky on desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              
              <form
                autoComplete="off"
                onSubmit={handleSubmit}
                className="bg-white dark:bg-[#121215] rounded-3xl border border-zinc-200 dark:border-[#23232E] p-3.5 sm:p-7 shadow-lg space-y-4 sm:space-y-5"
              >
                
                {/* Section Title */}
                <div className="border-b border-zinc-100 dark:border-[#23232E] pb-3 sm:pb-3.5">
                  <h2 className="font-display font-black text-base sm:text-lg text-zinc-950 dark:text-white">
                    Демонстраційне замовлення
                  </h2>
                  <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Особисті дані не потрібні. Замовлення нікуди не надсилається.
                  </p>
                </div>

                {/* Pickup Location Info */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs">
                  <div className="font-black flex items-center gap-1.5 mb-1 text-zinc-950 dark:text-white">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                    <span>Точка видачі замовлення:</span>
                  </div>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200">
                    {MENU_DATA.info.address}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 mt-1 font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                    <span>Готуємо свіже з-під ножа за 7–10 хвилин</span>
                  </p>
                </div>

                {/* Timing selector */}
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-white mb-1.5 sm:mb-2">
                    Час готовності:
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      onClick={() => setPickupTiming('asap')}
                      className={`p-2 sm:p-2.5 rounded-xl border text-[10px] min-[360px]:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                        pickupTiming === 'asap'
                          ? 'border-glovo-yellow bg-amber-500/10 dark:bg-amber-500/20 text-zinc-950 dark:text-white ring-1 ring-glovo-yellow shadow-xs'
                          : 'border-zinc-200 dark:border-[#23232E] text-zinc-500 bg-zinc-50 dark:bg-[#1A1A22]/40 hover:border-zinc-300'
                      }`}
                    >
                      <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">Якнайшвидше (~7-10 хв)</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      onClick={() => setPickupTiming('preorder')}
                      className={`p-2 sm:p-2.5 rounded-xl border text-[10px] min-[360px]:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                        pickupTiming === 'preorder'
                          ? 'border-glovo-yellow bg-amber-500/10 dark:bg-amber-500/20 text-zinc-950 dark:text-white ring-1 ring-glovo-yellow shadow-xs'
                          : 'border-zinc-200 dark:border-[#23232E] text-zinc-500 bg-zinc-50 dark:bg-[#1A1A22]/40 hover:border-zinc-300'
                      }`}
                    >
                      <span className="truncate">На обраний час</span>
                    </motion.button>
                  </div>

                  {pickupTiming === 'preorder' && (
                    <div className="mt-2 sm:mt-2.5">
                      <input
                        id="checkout-preorder-time"
                        name="preorderTime"
                        type="time"
                        value={preorderTime}
                        onChange={(e) => setPreorderTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-[#1A1A22] border border-zinc-200 dark:border-[#23232E] text-zinc-900 dark:text-white font-mono focus:ring-2 focus:ring-glovo-yellow focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Example contact information only, without form fields or autofill. */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Отримувач (демо)</p>
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1A1A22] border border-zinc-200 dark:border-[#23232E] text-xs">
                    <User className="w-4 h-4 text-zinc-400" />
                    Гість
                    <Phone className="w-4 h-4 ml-2 text-zinc-400" />
                    +380 (00) 000 00 00
                  </div>
                </div>

                {/* Payment Methods */}
                <div>
                  <label className="block text-xs font-bold text-zinc-900 dark:text-white mb-1.5 sm:mb-2">
                    Спосіб оплати:
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                    {[
                      { id: 'Готівка', label: 'Готівка', Icon: Banknote },
                      { id: 'Карткою в закладі', label: 'Термінал', Icon: CreditCard }
                    ].map((item) => (
                      <motion.button
                        type="button"
                        key={item.id}
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPayment(item.id)}
                        className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl border cursor-pointer text-center transition-all ${
                          payment === item.id
                            ? 'border-glovo-yellow bg-amber-500/10 dark:bg-amber-500/20 text-zinc-950 dark:text-white ring-2 ring-glovo-yellow shadow-xs'
                            : 'border-zinc-200 dark:border-[#23232E] bg-zinc-50 dark:bg-[#1A1A22]/40 text-zinc-500 hover:border-zinc-300'
                        }`}
                      >
                        <item.Icon className="w-4 h-4 mb-1" />
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Comment & Cutlery */}
                <div className="space-y-3">
                  <div>
                    <label htmlFor="checkout-order-comment" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                      Коментар до замовлення:
                    </label>
                    <input
                      id="checkout-order-comment"
                      autoComplete="off"
                      maxLength={240}
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Наприклад, без цибулі"
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-[#1A1A22] border border-zinc-200 dark:border-[#23232E] text-zinc-900 dark:text-white focus:ring-2 focus:ring-glovo-yellow focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-[#1A1A22]/40 border border-zinc-200 dark:border-[#23232E]">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      <Utensils className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Прибори та серветки:</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        onClick={() => setCutleryCount(Math.max(0, cutleryCount - 1))}
                        className="w-6 h-6 rounded-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#23232E] flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer shadow-2xs"
                      >
                        -
                      </motion.button>
                      <span key={cutleryCount} className="animate-badge-pop text-xs font-black min-w-[14px] text-center inline-block">
                        {cutleryCount}
                      </span>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        onClick={() => setCutleryCount(cutleryCount + 1)}
                        className="w-6 h-6 rounded-lg bg-white dark:bg-[#121215] border border-zinc-200 dark:border-[#23232E] flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer shadow-2xs"
                      >
                        +
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Final Bill Breakdown */}
                <div className="p-4 bg-zinc-50 dark:bg-[#1A1A22] rounded-2xl border border-zinc-200 dark:border-[#23232E] space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Страви ({itemCount} шт):</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{subtotal} ₴</span>
                  </div>

                  <div className="flex justify-between items-baseline text-base font-black pt-2.5 border-t border-zinc-200 dark:border-[#23232E] text-zinc-950 dark:text-white">
                    <span>Разом до сплати:</span>
                    <span className="text-xl text-amber-500 font-display">{total} ₴</span>
                  </div>
                </div>

                {/* Submit Order CTA */}
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="w-full h-12 sm:h-14 px-3 sm:px-6 rounded-2xl bg-glovo-yellow hover:bg-glovo-yellow-hover text-zinc-950 font-display font-black text-xs min-[360px]:text-sm sm:text-base flex items-center justify-center gap-2 sm:gap-2.5 btn-glow-yellow animate-shimmer disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group/submit select-none shadow-md shadow-amber-400/25"
                >
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-950 group-hover/submit:scale-120 group-hover/submit:rotate-6 transition-transform duration-300 shrink-0" />
                  <span className="truncate">
                    Переглянути демозамовлення • {total} ₴
                  </span>
                </motion.button>

                <p className="text-[11px] text-center text-zinc-400 leading-relaxed">
                  Це приклад для портфоліо. Оплата та передача замовлення до закладу не відбуваються.
                </p>

              </form>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
