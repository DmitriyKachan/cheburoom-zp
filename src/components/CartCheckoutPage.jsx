import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { MENU_DATA } from '../data/menuData.js';
import { useCart } from '../context/DemoCartContext.jsx';
import { pickupOptions, pickupSummary } from '../utils/demoPickup.js';

const panel = 'rounded-3xl border border-zinc-200 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900';
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-glovo-yellow px-4 py-2 text-sm font-extrabold text-zinc-950 hover:bg-glovo-yellow-hover';
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 px-3 py-2 text-sm font-bold dark:border-zinc-700';
const field = 'block min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white';
const subdued = 'text-sm text-zinc-600 dark:text-zinc-300';

function CheckoutReview({ review, done, close, confirm }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node.open) node.showModal();
    closeButton.current?.focus();
  }, []);
  useEffect(() => { if (done) closeButton.current?.focus(); }, [done]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="demo-review-title"
      aria-describedby="demo-review-note"
      onClose={close}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-5 text-zinc-900 shadow-xl backdrop:bg-black/65 dark:bg-zinc-900 dark:text-white sm:p-7"
    >
      <h2 id="demo-review-title" className="font-display text-xl font-black sm:text-2xl">
        {done ? 'Демо завершено' : 'Перевірте демо-замовлення'}
      </h2>
      <p id="demo-review-note" className={`${subdued} mt-2`}>
        {done ? 'Нічого не надіслано до закладу. Оплату не стягнуто, особисті дані не збиралися.' : 'Це лише приклад оформлення. Замовлення не буде надіслано, оплати не буде.'}
      </p>
      <dl className="my-4 space-y-1 text-sm">
        <dt className="font-bold">Умовний час самовивозу · Київ</dt>
        <dd>{review.timing}</dd>
        <dt className="font-bold">Склад замовлення</dt>
        <dd><ul className="space-y-1">{review.items.map(i => <li key={i.cartItemId}>{i.name} × {i.quantity}{i.extras.length ? ` (${i.extras.map(e => e.name).join(', ')})` : ''}</li>)}</ul></dd>
        <dt className="font-bold">Демонстраційна сума</dt>
        <dd>{review.total} ₴</dd>
      </dl>
      <div className="flex flex-wrap gap-2">
        <button ref={closeButton} type="button" className={done ? primary : secondary} onClick={() => dialog.current.close()}>{done ? 'Готово' : 'Повернутися до кошика'}</button>
        {!done && <button type="button" className={primary} onClick={confirm}>Завершити демо</button>}
      </div>
    </dialog>
  );
}

export function CartCheckoutPage() {
  const { items, subtotal, menuItems, addItem, updateQuantity, clearCart, navigateTo, setSelectedDishForModal } = useCart();
  const [now, setNow] = useState(() => new Date());
  const [mode, setMode] = useState('asap');
  const [dateState, setDate] = useState('');
  const [timeState, setTime] = useState('');
  const [review, setReview] = useState(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const title = useRef(null);
  const formStatus = useRef(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    const clock = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(clock);
  }, []);

  const availability = pickupOptions(now);
  const effectiveMode = availability.asap ? mode : 'scheduled';
  const day = availability.days.find(d => d.id === dateState) || availability.days[0];
  const selectedTime = day.slots.includes(timeState) ? timeState : day.slots[0];
  const cartIds = new Set(items.map(i => i.id));
  const recommendations = menuItems.filter(d => d.available !== false && !cartIds.has(d.id) && ['deepfry', 'coffee', 'wok'].includes(d.category))
    .sort((a, b) => Number(b.isHit === true) - Number(a.isHit === true)).slice(0, 4);
  const schedule = { mode: effectiveMode, date: day.id, time: selectedTime };

  function showTimingError() {
    setReview(null);
    setNow(new Date());
    setError('Цей час уже недоступний. Оберіть інший час самовивозу.');
    requestAnimationFrame(() => formStatus.current?.focus());
  }

  function openReview(e) {
    e.preventDefault();
    const timing = pickupSummary(schedule);
    if (!timing) return showTimingError();
    if (!items.length) return;
    setError('');
    setDone(false);
    setReview({ timing, schedule, items, total: subtotal });
  }

  function confirmReview() {
    const timing = pickupSummary(review.schedule);
    if (!timing) return showTimingError();
    clearCart();
    setDone(true);
  }

  function closeReview() {
    setReview(null);
    if (done) requestAnimationFrame(() => title.current?.focus());
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
      <button type="button" onClick={() => navigateTo('menu')} className={secondary}><ArrowLeft size={16} aria-hidden="true" /> Повернутися до меню</button>
      <p className="mt-5 text-xs font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">Демонстрація оформлення</p>
      <h1 ref={title} tabIndex={-1} className="mt-1 font-display text-2xl font-black sm:text-4xl">Кошик та оформлення замовлення</h1>
      <p className={`${subdued} mt-2`}>Це демо. Ми нічого не надішлемо до закладу, не збиратимемо особисті дані й не прийматимемо оплату.</p>
      {!items.length ? (
        <section aria-labelledby="demo-cart-empty" className={`${panel} mt-6 text-center`}>
          <ShoppingBag className="mx-auto mb-2" size={24} aria-hidden="true" />
          <h2 id="demo-cart-empty" className="text-lg font-extrabold">Ваш кошик порожній</h2>
          <p className={`${subdued} my-3`}>Оберіть страви з меню, щоб спробувати демо.</p>
          <button type="button" className={primary} onClick={() => navigateTo('menu')}>Переглянути меню</button>
        </section>
      ) : (
        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <section className={panel} aria-labelledby="demo-cart-items">
            <h2 id="demo-cart-items" className="font-display text-lg font-black">Обрані страви</h2>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {items.map(i => (
                <li key={i.cartItemId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <img src={i.image} alt="" loading="lazy" width="48" height="48" className="size-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold">{i.name}</p>
                      {i.extras.length > 0 && <p className={subdued}>{i.extras.map(e => e.name).join(', ')}</p>}
                      <p className={subdued}>{i.unitPrice} ₴ за од.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" className={secondary} onClick={() => updateQuantity(i.cartItemId, i.quantity - 1)} aria-label={`Зменшити кількість: ${i.name}`}><Minus size={16} aria-hidden="true" /></button>
                    <span className="min-w-6 text-center text-sm font-semibold" aria-live="polite">{i.quantity}</span>
                    <button type="button" className={secondary} onClick={() => updateQuantity(i.cartItemId, i.quantity + 1)} aria-label={`Збільшити кількість: ${i.name}`} disabled={i.quantity >= 99}><Plus size={16} aria-hidden="true" /></button>
                    <button type="button" className={secondary} onClick={() => updateQuantity(i.cartItemId, 0)} aria-label={`Видалити: ${i.name}`}><X size={16} aria-hidden="true" /></button>
                  </div>
                </li>
              ))}
            </ul>
            {recommendations.length > 0 && (
              <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <h3 className="font-bold">Ще з демонстраційного меню</h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {recommendations.map(d => <li key={d.id}>
                    <button type="button" className={`${secondary} w-full flex-wrap justify-between text-left`} onClick={() => d.customizable ? setSelectedDishForModal(d) : addItem(d)}>
                      <span>{d.name}</span><span>{d.price} ₴</span>
                    </button>
                  </li>)}
                </ul>
              </div>
            )}
          </section>
          <form className={panel} onSubmit={openReview} aria-labelledby="demo-pickup-title">
            <h2 id="demo-pickup-title" className="font-display text-lg font-black">Умовний самовивіз</h2>
            <p className={`${subdued} mt-2`}>{MENU_DATA.info.address} · вигадана точка видачі</p>
            <p id="demo-pickup-hours" className={`${subdued} mt-2`}>Демо-графік: 09:00–20:00 за Києвом.</p>
            {!availability.asap && <p className="mt-2 text-sm font-semibold text-amber-800 dark:text-amber-200">Самовивіз якнайшвидше зараз недоступний. Оберіть найближчу дату та час.</p>}
            <fieldset className="mt-4 space-y-2" aria-describedby="demo-pickup-hours">
              <legend className="mb-2 text-sm font-bold">Коли забрати?</legend>
              <label className={`flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 ${!availability.asap ? 'opacity-60' : ''}`}>
                <input type="radio" name="pickup-mode" disabled={!availability.asap} checked={effectiveMode === 'asap'} onChange={() => {setMode('asap'); setError('');}} /> Якнайшвидше (~7–10 хв)
              </label>
              <label className="flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700">
                <input type="radio" name="pickup-mode" checked={effectiveMode === 'scheduled'} onChange={() => {setMode('scheduled'); setError('');}} /> На обрані дату й час
              </label>
            </fieldset>
            {effectiveMode === 'scheduled' && <div className="mt-4 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="demo-pickup-date" className="mb-1 block text-sm font-bold">Дата самовивозу</label>
                <select id="demo-pickup-date" className={field} value={day.id} onChange={e => {setDate(e.target.value); setTime(''); setError('');}}>
                  {availability.days.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="demo-pickup-time" className="mb-1 block text-sm font-bold">Час самовивозу</label>
                <select id="demo-pickup-time" className={field} value={selectedTime} onChange={e => {setTime(e.target.value); setError('');}}>
                  {day.slots.map(time => <option key={time}>{time}</option>)}
                </select>
              </div>
            </div>}
            <div className="mt-5 flex justify-between border-t border-zinc-200 pt-3 text-base font-black dark:border-zinc-800">
              <span>Демо-сума</span><span>{subtotal} ₴</span>
            </div>
            {error && <p ref={formStatus} tabIndex={-1} role="alert" className="mt-2 font-semibold text-rose-700 dark:text-rose-300">{error}</p>}
            <button type="submit" className={`${primary} mt-3 w-full`}>Перевірити демо-замовлення</button>
          </form>
        </div>
      )}
      {review && <CheckoutReview review={review} done={done} close={closeReview} confirm={confirmReview} />}
    </div>
  );
}
