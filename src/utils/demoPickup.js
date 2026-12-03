const kyivFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const dateLabel = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long',
});
export const OPEN_MINUTE = 9 * 60;
export const CLOSE_MINUTE = 20 * 60;
const PREP_MINUTE = 10;
const DAY_COUNT = 7;

const textTime = minute => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

export function kyivClock(date = new Date()) {
  const p = Object.fromEntries(kyivFormat.formatToParts(date).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minute: Number(p.hour) * 60 + Number(p.minute) };
}

export function pickupOptions(now = new Date()) {
  const clock = kyivClock(now);
  const asap = clock.minute >= OPEN_MINUTE && clock.minute + PREP_MINUTE < CLOSE_MINUTE;
  const days = Array.from({ length: DAY_COUNT }, (_, i) => {
    const date = new Date(`${clock.date}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + i);
    const min = i === 0 ? Math.max(OPEN_MINUTE, clock.minute + PREP_MINUTE) : OPEN_MINUTE;
    const slots = [];
    for (let t = Math.ceil(min / 15) * 15; t < CLOSE_MINUTE; t += 15) slots.push(textTime(t));
    return { id: date.toISOString().slice(0, 10), label: dateLabel.format(date), slots };
  }).filter(d => d.slots.length > 0);
  return { asap, days };
}

export function pickupSummary({ mode, date, time }, now = new Date()) {
  const { asap, days } = pickupOptions(now);
  if (mode === 'asap') return asap ? 'Якнайшвидше · орієнтовно за 7–10 хв' : null;
  const day = days.find(d => d.id === date);
  return day?.slots.includes(time) ? `${day.label} · ${time}` : null;
}
